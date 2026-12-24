import { createHmac, timingSafeEqual } from "node:crypto";
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  alertNotifications,
  applications,
  authUser,
  closingReminders,
  users,
} from "@/db/schema";
import { generateNotifications } from "@/lib/alerts";
import { authSecret } from "@/lib/auth";
import { opportunityBySlug, organizationForOpportunity } from "@/lib/catalog";
import { todayIso } from "@/lib/dates";
import { EmailRejected, emailEnabled, sendEmail } from "@/lib/email";
import { digestEmail, statusEmail, type NoticeItem } from "@/lib/notice-email";
import { siteOrigin } from "@/lib/site";

/** Days before the closing date when a saved opportunity is announced. */
export const REMINDER_DAYS = 3;
// Sign-in codes leave from the same Resend account, whose free plan allows
// 100 emails a day: notices never use more than this, so people can always
// get in. Whoever is left out is first in line the next day.
const DAILY_LIMIT = 60;
// Resend accepts two requests per second.
const PAUSE = 600;

/** Closing dates are only announced where the daily run is configured. */
export function remindersEnabled() {
  return emailEnabled() && Boolean(process.env.CRON_SECRET);
}

function offToken(userId: string) {
  return createHmac("sha256", authSecret())
    .update(`email-notices-off:${userId}`)
    .digest("base64url");
}

/** The link in every notice works without signing in, only for that account. */
export function isOffToken(userId: string, token: string) {
  const expected = Buffer.from(offToken(userId));
  const received = Buffer.from(token);
  return (
    expected.length === received.length && timingSafeEqual(expected, received)
  );
}

function recipient(user: { id: string; email: string; name: string }, site: string) {
  const query = new URLSearchParams({ u: user.id, t: offToken(user.id) });
  return {
    email: user.email,
    name: user.name,
    offUrl: `${site}/avisos/baja?${query}`,
    offRequestUrl: `${site}/api/avisos/baja?${query}`,
  };
}

const site = () => siteOrigin("http://localhost:3000");

export async function getEmailNotices(userId: string) {
  const [row] = await getDb()
    .select({ enabled: users.emailNotices })
    .from(users)
    .where(eq(users.id, userId));
  return row?.enabled ?? true;
}

export async function setEmailNotices(userId: string, enabled: boolean) {
  const changed = await getDb()
    .update(users)
    .set({ emailNotices: enabled, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning({ id: users.id });
  return changed.length > 0;
}

type DueRow = {
  user_id: string;
  email: string;
  name: string;
  /** Empty for a saved opportunity that is about to close. */
  notification_id: string | null;
  slug: string;
  title: string;
  type: string;
  organization: string;
  closes_at: string | null;
};

/** Everything that has to be announced today, nothing sent before. */
async function dueRows(today: string) {
  const { rows } = await getDb().execute<DueRow>(sql`
    WITH reachable AS (
      SELECT u.id, a.email, a.name
      FROM users u JOIN auth_user a ON a.id = u.id
      WHERE u.email_notices AND a.email_verified
    ), open AS (
      SELECT p.slug, p.title, p.type, p.closes_at, o.name AS organization
      FROM catalog_opportunities p
      JOIN catalog_organizations o ON o.slug = p.organization_slug
      WHERE p.status = 'published' AND o.status = 'published'
        AND (p.closes_at IS NULL OR p.closes_at >= ${today}::date)
        AND NOT coalesce((p.data ->> 'isDemo')::boolean, false)
    )
    SELECT r.id AS user_id, r.email, r.name, NULL AS notification_id,
      p.slug, p.title, p.type, p.organization, p.closes_at::text
    FROM saved_opportunities s
    JOIN reachable r ON r.id = s.user_id
    JOIN open p ON p.slug = s.opportunity_slug
    WHERE p.closes_at <= ${today}::date + ${REMINDER_DAYS}::int
      AND NOT EXISTS (
        SELECT 1 FROM applications a
        WHERE a.user_id = s.user_id AND a.opportunity_slug = s.opportunity_slug)
      AND NOT EXISTS (
        SELECT 1 FROM closing_reminders c
        WHERE c.user_id = s.user_id AND c.opportunity_slug = s.opportunity_slug
          AND c.closes_at = p.closes_at)
    UNION ALL
    SELECT r.id, r.email, r.name, n.id,
      p.slug, p.title, p.type, p.organization, p.closes_at::text
    FROM alert_notifications n
    JOIN reachable r ON r.id = n.user_id
    JOIN open p ON p.slug = n.opportunity_slug
    WHERE n.emailed_at IS NULL AND n.read_at IS NULL
      -- Old matches stay in the app; an email about them would be late news.
      AND n.created_at > now() - interval '2 days'
    ORDER BY closes_at NULLS LAST, title`);
  return rows;
}

/** Marks rows as announced before sending, so two runs never send twice. */
async function claim(userId: string, rows: DueRow[]) {
  const closing = rows.filter((row) => !row.notification_id);
  const matches = rows.filter((row) => row.notification_id);
  return getDb().transaction(async (tx) => {
    const reminders = closing.length
      ? await tx
          .insert(closingReminders)
          .values(
            closing.map((row) => ({
              userId,
              opportunitySlug: row.slug,
              closesAt: row.closes_at!,
            })),
          )
          .onConflictDoNothing()
          .returning({ slug: closingReminders.opportunitySlug })
      : [];
    const notifications = matches.length
      ? await tx
          .update(alertNotifications)
          .set({ emailedAt: new Date() })
          .where(
            and(
              inArray(
                alertNotifications.id,
                matches.map((row) => row.notification_id!),
              ),
              isNull(alertNotifications.emailedAt),
            ),
          )
          .returning({ id: alertNotifications.id })
      : [];
    const slugs = new Set(reminders.map((row) => row.slug));
    const ids = new Set(notifications.map((row) => row.id));
    return {
      closing: closing.filter((row) => slugs.has(row.slug)),
      matches: matches.filter((row) => ids.has(row.notification_id!)),
    };
  });
}

/** Undoes a claim whose email did not leave, to try again the next day. */
async function release(
  userId: string,
  claimed: { closing: DueRow[]; matches: DueRow[] },
) {
  const db = getDb();
  for (const row of claimed.closing)
    await db
      .delete(closingReminders)
      .where(
        and(
          eq(closingReminders.userId, userId),
          eq(closingReminders.opportunitySlug, row.slug),
          eq(closingReminders.closesAt, row.closes_at!),
        ),
      );
  if (claimed.matches.length)
    await db
      .update(alertNotifications)
      .set({ emailedAt: null })
      .where(
        inArray(
          alertNotifications.id,
          claimed.matches.map((row) => row.notification_id!),
        ),
      );
}

const item = (row: DueRow): NoticeItem => ({
  slug: row.slug,
  title: row.title,
  type: row.type,
  organization: row.organization,
  closesAt: row.closes_at,
});

/**
 * The daily run: at most one email per person with what they saved that is
 * about to close and what is new for their alerts.
 */
export async function sendDueNotices(today = todayIso()) {
  await generateNotifications();
  const people = new Map<string, DueRow[]>();
  for (const row of await dueRows(today))
    people.set(row.user_id, [...(people.get(row.user_id) ?? []), row]);
  let sent = 0;
  let failed = 0;
  // Rows come sorted by closing date, so the most urgent people go first.
  for (const [userId, rows] of people) {
    if (sent + failed >= DAILY_LIMIT) break;
    const claimed = await claim(userId, rows);
    // The same opportunity can match several alerts, or be saved as well.
    const seen = new Set(claimed.closing.map((row) => row.slug));
    const matches = claimed.matches.filter(
      (row) => !seen.has(row.slug) && seen.add(row.slug),
    );
    if (!claimed.closing.length && !matches.length) continue;
    if (sent + failed) await new Promise((done) => setTimeout(done, PAUSE));
    try {
      await sendEmail(
        digestEmail({
          to: recipient({ ...rows[0], id: userId }, site()),
          site: site(),
          today,
          closing: claimed.closing.map(item),
          matches: matches.map(item),
        }),
      );
      sent++;
    } catch (error) {
      failed++;
      await release(userId, claimed);
      console.error(error instanceof Error ? error.message : error);
      if (error instanceof EmailRejected && error.status === 429) break;
    }
  }
  return { people: people.size, sent, failed };
}

/** Tells the person that the organization moved their application. */
export async function sendStatusNotice(applicationId: string) {
  if (!emailEnabled()) return;
  const [row] = await getDb()
    .select({
      id: users.id,
      email: authUser.email,
      name: authUser.name,
      status: applications.status,
      slug: applications.opportunitySlug,
    })
    .from(applications)
    .innerJoin(users, eq(users.id, applications.userId))
    .innerJoin(authUser, eq(authUser.id, users.id))
    .where(
      and(
        eq(applications.id, applicationId),
        eq(users.emailNotices, true),
        eq(authUser.emailVerified, true),
      ),
    );
  const opportunity = row && (await opportunityBySlug(row.slug));
  const organization =
    opportunity && (await organizationForOpportunity(opportunity));
  if (!row || !opportunity || !organization) return;
  const email = statusEmail({
    to: recipient(row, site()),
    site: site(),
    today: todayIso(),
    status: row.status,
    title: opportunity.title,
    organization: organization.name,
  });
  if (email) await sendEmail(email);
}
