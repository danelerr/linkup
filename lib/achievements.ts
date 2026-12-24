import { and, count, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { achievements, applications, auditEvents, resultChecks } from "@/db/schema";
import type { AchievementType, Proof, TrajectoryItem } from "@/lib/achievement-types";

const MAX_ACHIEVEMENTS = 30;

/** What the person wrote plus what they reached with LinkUp, newest first. */
export async function getTrajectory(userId: string): Promise<TrajectoryItem[]> {
  const db = getDb();
  const [own, reached] = await Promise.all([
    db.select().from(achievements).where(eq(achievements.userId, userId)),
    db.execute<{
      id: string;
      title: string;
      type: string;
      place: string;
      year: number;
      proof: Proof;
    }>(sql`
      SELECT a.id, p.title, p.type, o.name AS place,
        extract(year FROM a.updated_at AT TIME ZONE 'America/La_Paz')::int AS year,
        CASE
          WHEN EXISTS (
            SELECT 1 FROM application_events e
            WHERE e.application_id = a.id AND e.status = a.status AND e.actor <> a.user_id
          ) THEN 'organization'
          WHEN EXISTS (
            SELECT 1 FROM result_checks c
            WHERE c.application_id = a.id AND c.status = a.status AND c.state = 'confirmed'
          ) THEN 'linkup'
          ELSE 'self'
        END AS proof
      FROM applications a
      JOIN catalog_opportunities p ON p.slug = a.opportunity_slug
      JOIN catalog_organizations o ON o.slug = p.organization_slug
      WHERE a.user_id = ${userId} AND a.status IN ('oferta', 'seleccionada')`),
  ]);
  return [
    ...reached.rows.map((row) => ({ ...row, url: "", manual: false })),
    ...own.map((row) => ({
      id: row.id,
      title: row.title,
      type: row.type,
      place: row.place,
      year: row.year,
      url: row.url,
      proof: "self" as const,
      manual: true,
    })),
  ].sort((a, b) => b.year - a.year || a.title.localeCompare(b.title, "es"));
}

export async function addAchievement(
  userId: string,
  input: {
    title: string;
    type: AchievementType;
    place: string;
    year: number;
    url: string;
  },
) {
  const db = getDb();
  const [total] = await db
    .select({ value: count() })
    .from(achievements)
    .where(eq(achievements.userId, userId));
  if ((total?.value ?? 0) >= MAX_ACHIEVEMENTS) return null;
  const id = crypto.randomUUID();
  await db.insert(achievements).values({ id, userId, ...input });
  return id;
}

export async function deleteAchievement(userId: string, id: string) {
  const removed = await getDb()
    .delete(achievements)
    .where(and(eq(achievements.id, id), eq(achievements.userId, userId)))
    .returning({ id: achievements.id });
  return removed.length > 0;
}

/** The checks of a person's applications, by application and milestone. */
export async function listResultChecks(userId: string) {
  return getDb()
    .select({
      applicationId: resultChecks.applicationId,
      status: resultChecks.status,
      state: resultChecks.state,
      reason: resultChecks.reason,
    })
    .from(resultChecks)
    .innerJoin(applications, eq(applications.id, resultChecks.applicationId))
    .where(eq(applications.userId, userId));
}

/**
 * Asks the team to confirm the milestone an external application is at. One
 * that was not confirmed can be sent again; one confirmed or waiting cannot.
 */
export async function requestResultCheck(
  userId: string,
  input: { applicationId: string; evidence: string; url: string },
) {
  const { rows } = await getDb().execute<{ status: string }>(sql`
    INSERT INTO result_checks (application_id, status, evidence, url)
    SELECT id, status, ${input.evidence}, ${input.url} FROM applications
    WHERE id = ${input.applicationId} AND user_id = ${userId} AND mode = 'external'
      AND status IN ('entrevista', 'oferta', 'seleccionada')
    ON CONFLICT (application_id, status) DO UPDATE
      SET evidence = excluded.evidence, url = excluded.url, state = 'pending',
        reason = '', decided_by = NULL, decided_at = NULL, created_at = now()
      WHERE result_checks.state = 'rejected'
    RETURNING status`);
  return rows.length > 0;
}

/** Oldest first. The reader is recorded: these are people's processes. */
export async function listPendingResults(actorId: string) {
  const db = getDb();
  const { rows } = await db.execute<{
    application_id: string;
    status: string;
    evidence: string;
    url: string;
    created_at: string;
    person: string;
    title: string;
    slug: string;
    type: string;
    organization: string;
    own: boolean;
  }>(sql`
    SELECT c.application_id, c.status, c.evidence, c.url,
      to_char(c.created_at AT TIME ZONE 'America/La_Paz', 'YYYY-MM-DD') AS created_at,
      u.display_name AS person, p.title, p.slug, p.type, o.name AS organization,
      a.user_id = ${actorId} AS own
    FROM result_checks c
    JOIN applications a ON a.id = c.application_id
    JOIN users u ON u.id = a.user_id
    JOIN catalog_opportunities p ON p.slug = a.opportunity_slug
    JOIN catalog_organizations o ON o.slug = p.organization_slug
    WHERE c.state = 'pending'
    ORDER BY c.created_at LIMIT 100`);
  if (rows.length)
    await db.insert(auditEvents).values({
      id: crypto.randomUUID(),
      actorId,
      action: "admin.result_queue_viewed",
      entityType: "system",
      entityId: "result_queue",
      detail: { count: rows.length },
    });
  return rows;
}

export async function countPendingResults() {
  const [row] = await getDb()
    .select({ value: count() })
    .from(resultChecks)
    .where(eq(resultChecks.state, "pending"));
  return row?.value ?? 0;
}

/** Nobody decides about their own result. */
export async function decideResultCheck(
  actorId: string,
  input: {
    applicationId: string;
    status: string;
    decision: "confirmed" | "rejected";
    reason: string;
  },
) {
  return getDb().transaction(async (tx) => {
    const { rows } = await tx.execute(sql`
      UPDATE result_checks c
      SET state = ${input.decision}, reason = ${input.reason},
        decided_by = ${actorId}, decided_at = now()
      FROM applications a
      WHERE a.id = c.application_id AND a.user_id <> ${actorId}
        AND c.application_id = ${input.applicationId} AND c.status = ${input.status}
        AND c.state = 'pending'
      RETURNING c.application_id`);
    if (!rows.length) return false;
    await tx.insert(auditEvents).values({
      id: crypto.randomUUID(),
      actorId,
      action: `result.${input.decision}`,
      entityType: "application",
      entityId: input.applicationId,
      detail: { status: input.status, reason: input.reason },
    });
    return true;
  });
}
