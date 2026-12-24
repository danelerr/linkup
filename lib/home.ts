import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { ensureCatalog } from "@/lib/catalog";
import { normalizeText, type Opportunity } from "@/lib/catalog-types";
import { todayIso } from "@/lib/dates";
import {
  sentenceCities,
  type HomeView,
  type Sentence,
  type SentenceItem,
} from "@/lib/sentence";

export type WallOrganization = {
  slug: string;
  name: string;
  logoUrl: string;
  open: number;
};

export type HomeData = {
  items: SentenceItem[];
  total: number;
  /** Earliest closing date in the whole result, not only on this page. */
  nearest?: string;
  page: number;
  pages: number;
  /** Organizations with the most open opportunities, for the sticker wall. */
  wall: WallOrganization[];
  /** Published organizations left off the wall. */
  moreOrganizations: number;
  today: string;
};

const WALL_SIZE = 12;
const PAGE_SIZE = 24;
// The calendar shows every closing date at once, so it does not page. The
// limit only protects the page from a catalog far larger than today's.
const CALENDAR_SIZE = 300;

export async function getHomeData(
  sentence: Sentence,
  requestedPage: number,
  view: HomeView = "tarjetas",
): Promise<HomeData> {
  await ensureCatalog();
  const db = getDb();
  const today = todayIso();
  const open = sql`p.status = 'published' AND (p.closes_at IS NULL OR p.closes_at >= ${today})`;
  const conditions = [open, sql`o.status = 'published'`];
  if (sentence.tipo) conditions.push(sql`p.type = ${sentence.tipo}`);
  if (sentence.edad !== null) {
    conditions.push(sql`
      coalesce((p.data->>'ageMin')::int, 0) <= ${sentence.edad}
      AND (coalesce((p.data->>'ageMax')::int, 0) = 0
        OR (p.data->>'ageMax')::int >= ${sentence.edad})`);
  }
  if (sentence.ciudad) {
    const city = normalizeText(sentence.ciudad);
    const marks = "[\u0300-\u036f]";
    // Marks come off before lower(): without a locale it only knows ASCII.
    const place = sql`lower(regexp_replace(normalize(coalesce(p.data->>'location', ''), NFD), ${marks}, '', 'g'))`;
    // Only what happens in another Bolivian city is left out. A scholarship
    // abroad, or a call for the whole country, is for whoever lives here too.
    const cities = sentenceCities.map(normalizeText).join("|");
    conditions.push(sql`(p.modality = 'Remoto' OR strpos(${place}, ${city}) > 0
      OR ${place} !~ ${cities})`);
  }
  const source = sql`
      FROM catalog_opportunities p
      JOIN catalog_organizations o ON o.slug = p.organization_slug
      WHERE ${sql.join(conditions, sql` AND `)}`;
  const [count, wall, organizations] = await Promise.all([
    db.execute<{ total: number; nearest: string | null }>(
      sql`SELECT count(*)::int AS total, min(p.closes_at)::text AS nearest ${source}`,
    ),
    db.execute<WallOrganization>(sql`
      SELECT o.slug, o.name, coalesce(o.data->>'logoUrl', '') AS "logoUrl",
        (SELECT count(*)::int FROM catalog_opportunities p
          WHERE p.organization_slug = o.slug AND ${open}) AS open
      FROM catalog_organizations o
      WHERE o.status = 'published'
      ORDER BY open DESC, lower(o.name), o.slug
      LIMIT ${WALL_SIZE}`),
    db.execute<{ total: number }>(
      sql`SELECT count(*)::int AS total FROM catalog_organizations WHERE status = 'published'`,
    ),
  ]);
  const { total, nearest } = count.rows[0];
  const pageSize = view === "calendario" ? CALENDAR_SIZE : PAGE_SIZE;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.max(1, Math.min(pages, requestedPage));
  const opportunities = total
    ? (await db.execute<{ data: Opportunity; organization: string }>(sql`
      SELECT p.data, o.name AS organization ${source}
      ORDER BY p.closes_at ASC NULLS LAST, p.published_at DESC, p.slug
      LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`)).rows
    : [];
  return {
    items: opportunities.map(({ data, organization }) => ({
      slug: data.slug,
      title: data.title,
      type: data.type,
      modality: data.modality,
      location: data.location,
      closesAt: data.closesAt || undefined,
      ageMin: data.ageMin || undefined,
      ageMax: data.ageMax || undefined,
      summary: data.summary,
      compensation: data.compensation,
      compensationType: data.compensationType,
      isDemo: data.isDemo,
      organization,
    })),
    total,
    nearest: nearest ?? undefined,
    page,
    pages,
    wall: wall.rows,
    moreOrganizations: Math.max(0, organizations.rows[0].total - wall.rows.length),
    today,
  };
}
