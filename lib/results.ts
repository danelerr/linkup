import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { stepCounts } from "@/db/schema";
import { todayIso } from "@/lib/dates";
import { kindOf, type KindKey } from "@/lib/kinds";
import type { CountedStep } from "@/lib/steps";

export async function addStep(step: CountedStep, kind: KindKey | "") {
  await getDb()
    .insert(stepCounts)
    .values({ day: todayIso(), step, kind, total: 1 })
    .onConflictDoUpdate({
      target: [stepCounts.day, stepCounts.step, stepCounts.kind],
      set: { total: sql`${stepCounts.total} + 1` },
    });
}

/** "2026-12" for a valid month up to the current one; otherwise this month. */
export function parseMonth(value: unknown, today = todayIso()) {
  const current = today.slice(0, 7);
  return typeof value === "string" &&
    /^20\d{2}-(0[1-9]|1[0-2])$/.test(value) &&
    value <= current
    ? value
    : current;
}

export function shiftMonth(month: string, by: number) {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number - 1 + by, 1)).toISOString().slice(0, 7);
}

export type Milestone = "entrevista" | "oferta" | "seleccionada";
type Step = CountedStep | "guardada" | "postulacion";
export type StepTotals = Record<Step, number>;

const noSteps = (): StepTotals => ({
  busqueda: 0,
  ficha: 0,
  guardada: 0,
  sitio_oficial: 0,
  postulacion: 0,
});

/**
 * A month of LinkUp: what people did, and which applications got somewhere.
 *
 * A result is a person and an opportunity that reached an interview or more,
 * counted once in the month at its highest milestone (docs/producto.md). It
 * is confirmed when the organization moved it or LinkUp's team checked it
 * (result_checks); what the person only wrote down is reported apart.
 */
export async function getMonthResults(month: string) {
  // Months start at midnight in Bolivia.
  const from = `${month}-01 00:00:00-04`;
  const to = `${shiftMonth(month, 1)}-01 00:00:00-04`;
  const db = getDb();
  const [steps, saved, applied, results] = await Promise.all([
    db.execute<{ step: CountedStep; kind: string; total: number }>(sql`
      SELECT step, kind, sum(total)::int AS total FROM step_counts
      WHERE to_char(day, 'YYYY-MM') = ${month} GROUP BY step, kind`),
    db.execute<{ type: string; total: number }>(sql`
      SELECT p.type, count(*)::int AS total
      FROM saved_opportunities s
      JOIN catalog_opportunities p ON p.slug = s.opportunity_slug
      WHERE s.created_at >= ${from}::timestamptz AND s.created_at < ${to}::timestamptz
      GROUP BY p.type`),
    db.execute<{ type: string; total: number }>(sql`
      SELECT p.type, count(*)::int AS total
      FROM applications a
      JOIN catalog_opportunities p ON p.slug = a.opportunity_slug
      WHERE a.created_at >= ${from}::timestamptz AND a.created_at < ${to}::timestamptz
      GROUP BY p.type`),
    db.execute<{ confirmed: boolean; milestone: number; total: number }>(sql`
      SELECT confirmed, milestone, count(*)::int AS total FROM (
        SELECT bool_or(proven) AS confirmed,
          coalesce(max(step) FILTER (WHERE proven), max(step)) AS milestone
        FROM (
          SELECT a.id,
            (e.actor <> a.user_id OR EXISTS (
              SELECT 1 FROM result_checks c
              WHERE c.application_id = a.id AND c.status = e.status
                AND c.state = 'confirmed'
            )) AS proven,
            array_position(ARRAY['entrevista', 'oferta', 'seleccionada'], e.status) AS step
          FROM application_events e
          JOIN applications a ON a.id = e.application_id
          WHERE e.status IN ('entrevista', 'oferta', 'seleccionada')
            AND e.created_at >= ${from}::timestamptz AND e.created_at < ${to}::timestamptz
        ) moves GROUP BY id
      ) pairs GROUP BY confirmed, milestone`),
  ]);

  const totals = noSteps();
  const byKind = new Map<KindKey, StepTotals>();
  const add = (step: Step, kind: KindKey | "", total: number) => {
    totals[step] += total;
    if (!kind) return;
    const row = byKind.get(kind) ?? noSteps();
    row[step] += total;
    byKind.set(kind, row);
  };
  for (const row of steps.rows)
    add(row.step, row.kind as KindKey | "", row.total);
  for (const row of saved.rows)
    add("guardada", kindOf(row.type).key, row.total);
  for (const row of applied.rows)
    add("postulacion", kindOf(row.type).key, row.total);

  const milestones: Milestone[] = ["entrevista", "oferta", "seleccionada"];
  const tally = (confirmed: boolean) => {
    const counts = Object.fromEntries(
      milestones.map((name, index) => [
        name,
        results.rows
          .filter(
            (row) => row.confirmed === confirmed && row.milestone === index + 1,
          )
          .reduce((sum, row) => sum + row.total, 0),
      ]),
    ) as Record<Milestone, number>;
    return {
      ...counts,
      total: milestones.reduce((sum, name) => sum + counts[name], 0),
    };
  };
  return {
    totals,
    byKind: [...byKind].sort((a, b) => b[1].ficha - a[1].ficha),
    confirmed: tally(true),
    declared: tally(false),
  };
}
