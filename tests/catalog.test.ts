import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, test } from "node:test";
import { startup, opportunity } from "./fixtures";
import { startTestDatabase } from "./postgres";
import { parseFilters, directoryHref } from "../lib/directory-filters";
import { isOpportunityOpen, normalizeText } from "../lib/catalog-types";
import { safeRelativeReturnPath } from "../lib/navigation";
import { parseSentence } from "../lib/sentence";
import { todayIso } from "../lib/dates";

const database = await startTestDatabase();
process.env.DATABASE_URL = database.url;
process.env.LINKUP_SEED_DEMO = "false";
const { closeDb, getPool } = await import("../db");
const { saveCatalogEntry } = await import("../lib/catalog-editor");
const {
  canonicalSource,
  opportunityBySlug,
  organizationBySlug,
  similarOpportunities,
} = await import("../lib/catalog");
const { getDirectory } = await import("../lib/directory");
const { getHomeData } = await import("../lib/home");

test("the home filters the complete catalog before paginating", async () => {
  await saveCatalogEntry("test-operator", {
    kind: "startup",
    data: startup("home-audit"),
    reason: "Prueba de la portada",
  });
  const pool = getPool();
  try {
    await pool.query(`
      INSERT INTO catalog_opportunities
        (id, slug, organization_slug, title, type, area, modality, level, status,
         closes_at, search_text, data, published_at, updated_at)
      SELECT 'home-job-' || i, 'home-job-' || i, 'home-audit', 'Empleo ' || i,
        'Empleo', 'Ingeniería', 'Remoto', 'Junior', 'published', $1::date,
        'empleo', jsonb_build_object('slug', 'home-job-' || i, 'title', 'Empleo ' || i,
          'type', 'Empleo', 'modality', 'Remoto', 'location', ''), now(), now()
      FROM generate_series(1, 300) i
    `, [todayIso()]);
    await saveCatalogEntry("test-operator", {
      kind: "opportunity",
      data: {
        ...opportunity("home-beca", "home-audit"),
        type: "Beca",
        // Capitals with accents: lower() alone would not match them here.
        location: "POTOSÍ, Bolivia",
        modality: "Presencial",
        ageMin: 16,
        ageMax: 24,
      },
      reason: "Prueba de filtros",
    });
    const all = await getHomeData(parseSentence({}), 99);
    assert.equal(all.total, 301);
    assert.equal(all.page, 13);
    assert.equal(all.items.at(-1)?.slug, "home-beca");
    // The nearest closing date comes from every page, not only this one.
    assert.equal(all.nearest, todayIso());
    const filtered = await getHomeData(
      parseSentence({ tipo: "Beca", ciudad: "potosi", edad: "24" }), 1,
    );
    assert.equal(filtered.total, 1);
    assert.equal(filtered.items[0].slug, "home-beca");
    assert.equal(filtered.nearest, undefined);
    for (const filters of [{ edad: "25" }, { edad: "15" }, { ciudad: "La Paz" }]) {
      assert.equal((await getHomeData(parseSentence({ tipo: "Beca", ...filters }), 1)).total, 0);
    }
    assert.equal((await getHomeData(parseSentence({ tipo: "Empleo", ciudad: "La Paz" }), 1)).total, 300);
    // Abroad or in the whole country: open to someone from any city.
    for (const [slug, location] of [["home-francia", "París, Francia"], ["home-pais", "Bolivia"]])
      await saveCatalogEntry("test-operator", {
        kind: "opportunity",
        data: { ...opportunity(slug, "home-audit"), type: "Beca", location, modality: "Presencial" },
        reason: "Prueba de filtros",
      });
    const fromLaPaz = await getHomeData(parseSentence({ tipo: "Beca", ciudad: "La Paz" }), 1);
    assert.deepEqual(fromLaPaz.items.map((item) => item.slug).sort(), ["home-francia", "home-pais"]);
    assert.equal((await getHomeData(parseSentence({ tipo: "Beca", ciudad: "Potosí" }), 1)).total, 3);
  } finally {
    await pool.query("DELETE FROM catalog_opportunities WHERE organization_slug = 'home-audit'");
    await pool.query("DELETE FROM catalog_organizations WHERE slug = 'home-audit'");
  }
});

test("saved alerts move to the current opportunity types", async () => {
  const pool = getPool();
  const query = { tipo: "Programa", abiertas: "1", area: "Ingeniería" };
  await pool.query("INSERT INTO saved_searches (id, user_id, label, query) VALUES ('old-search', 'test', 'Programas', $1)", [query]);
  try {
    const migration = await readFile(new URL("../drizzle/0003_saved_search_opportunity_types.sql", import.meta.url), "utf8");
    await pool.query(migration);
    const result = await pool.query("SELECT query FROM saved_searches WHERE id = 'old-search'");
    assert.deepEqual(result.rows[0].query, { ...query, tipo: "Curso" });
  } finally {
    await pool.query("DELETE FROM saved_searches WHERE id = 'old-search'");
  }
});
const { normalizedAlertQuery, generateNotifications, listNotifications } =
  await import("../lib/alerts");
after(async () => {
  await closeDb();
  await database.stop();
});

test("normalizes filters, pagination and safe return URLs", () => {
  assert.equal(parseFilters({ pagina: "-9", q: " Python " }).pagina, 1);
  assert.equal(parseFilters({ pagina: "Infinity" }).pagina, 10000);
  assert.equal(
    directoryHref(parseFilters({ q: "Python", modalidad: "Remoto" })),
    "/organizaciones?q=Python&modalidad=Remoto",
  );
  for (const path of [
    "https://outside.test",
    "//outside.test",
    "/\\outside.test",
    "/api/account",
    "/ingresar",
  ])
    assert.equal(safeRelativeReturnPath(path), "/");
  assert.equal(safeRelativeReturnPath("/?tipo=Empleo"), "/?tipo=Empleo");
  assert.equal(normalizeText("  Ingeniería  "), "ingenieria");
});

test("expiry is inclusive and drafts/closed entries are never active", () => {
  assert.equal(
    isOpportunityOpen(
      { status: "published", closesAt: "2026-09-24" },
      "2026-09-24",
    ),
    true,
  );
  assert.equal(
    isOpportunityOpen(
      { status: "published", closesAt: "2026-09-23" },
      "2026-09-24",
    ),
    false,
  );
  assert.equal(isOpportunityOpen({ status: "draft" }), false);
  assert.equal(isOpportunityOpen({ status: "closed" }), false);
});

test("canonical sources strip tracking but preserve identifying query parameters", () => {
  assert.equal(
    canonicalSource("https://jobs.example.com/role?id=42&utm_source=x#apply"),
    "https://jobs.example.com/role?id=42",
  );
});

test("catalog starts empty, publishes dynamically, searches requirements, filters and paginates", async () => {
  assert.equal((await getDirectory(parseFilters({}))).total, 0);
  await saveCatalogEntry("test-operator", {
    kind: "startup",
    data: startup(),
    reason: "Fuente comprobada",
  });
  await saveCatalogEntry("test-operator", {
    kind: "opportunity",
    data: opportunity(),
    reason: "Fuente comprobada",
  });
  const found = await getDirectory(
    parseFilters({ q: "Python", modalidad: "Remoto", area: "Ingeniería" }),
  );
  assert.equal(found.total, 1);
  assert.equal(found.opportunityCount, 1);
  assert.equal(found.rows[0].matchingOpportunities[0].slug, "desarrollo");
  assert.equal(
    (await getDirectory(parseFilters({ q: "%' OR 1=1 --" }))).total,
    0,
  );
  assert.equal(
    (await getDirectory(parseFilters({ modalidad: "Presencial" }))).total,
    0,
  );
  for (let index = 0; index < 14; index++)
    await saveCatalogEntry("test-operator", {
      kind: "startup",
      data: startup(`equipo-${index}`),
      reason: "Prueba de paginación",
    });
  const second = await getDirectory(parseFilters({ pagina: "2" }));
  assert.equal(second.total, 15);
  assert.equal(second.rows.length, 3);
  assert.equal(second.page, 2);
  assert.equal((await getDirectory(parseFilters({ pagina: "999" }))).page, 2);
});

test("deduplication, optimistic edits and atomic moderation preserve previous content", async () => {
  await assert.rejects(
    saveCatalogEntry("test", {
      kind: "startup",
      data: startup(),
      reason: "Duplicado",
    }),
    /Ya existe/,
  );
  await assert.rejects(
    saveCatalogEntry("test", {
      kind: "opportunity",
      data: {
        ...opportunity("otra"),
        sourceUrl: "https://jobs.example.com/desarrollo?utm_source=x",
      },
      reason: "Duplicado",
    }),
    /Ya existe/,
  );
  const existing = (await opportunityBySlug("desarrollo"))!;
  await assert.rejects(
    saveCatalogEntry("test", {
      kind: "opportunity",
      data: { ...existing, title: "Cambio incorrecto" },
      existingSlug: existing.slug,
      expectedUpdatedAt: "old",
      reason: "Desactualizado",
    }),
    /Otra persona/,
  );
  assert.equal((await opportunityBySlug(existing.slug))?.title, existing.title);
  await assert.rejects(
    saveCatalogEntry("test", {
      kind: "opportunity",
      data: { ...existing, closesAt: "2020-01-01" },
      existingSlug: existing.slug,
      expectedUpdatedAt: existing.updatedAt,
      reason: "Fecha pasada",
    }),
    /ya pasó/,
  );
  await assert.rejects(
    saveCatalogEntry("test", {
      kind: "startup",
      data: startup("atomic"),
      submissionId: crypto.randomUUID(),
      reason: "Sin envío",
    }),
    /ya fue revisado/,
  );
  assert.equal(await organizationBySlug("atomic"), undefined);
});

test("two editors saving the same version at once: one wins, the other is told to reload", async () => {
  const current = (await organizationBySlug("equipo-13"))!;
  const edit = (name: string) =>
    saveCatalogEntry("test", {
      kind: "startup",
      data: { ...current, name },
      existingSlug: current.slug,
      expectedUpdatedAt: current.updatedAt,
      reason: "Edición simultánea",
    });
  const results = await Promise.allSettled([edit("Primero"), edit("Segundo")]);
  assert.equal(
    results.filter((result) => result.status === "fulfilled").length,
    1,
  );
  const rejected = results.find((result) => result.status === "rejected");
  assert.match(String(rejected?.reason), /Otra persona/);
});

test("draft parent hides published children and closed offers leave active search", async () => {
  const old = (await opportunityBySlug("desarrollo"))!;
  await saveCatalogEntry("test", {
    kind: "opportunity",
    data: { ...old, status: "closed" },
    existingSlug: old.slug,
    expectedUpdatedAt: old.updatedAt,
    reason: "Cierre confirmado",
  });
  assert.equal(
    (await getDirectory(parseFilters({ abiertas: "1" }))).opportunityCount,
    0,
  );
  const org = (await organizationBySlug("estudio"))!;
  await saveCatalogEntry("test", {
    kind: "startup",
    data: { ...org, status: "draft" },
    existingSlug: org.slug,
    expectedUpdatedAt: org.updatedAt,
    reason: "Revisar startup",
  });
  assert.equal(await opportunityBySlug("desarrollo"), undefined);
});

test("notifications preserve every filter, select new matches and do not duplicate", async () => {
  const query = normalizedAlertQuery({
    q: "Python",
    tipo: "Empleo",
    modalidad: "Remoto",
    area: "Ingeniería",
    nivel: "Junior",
    industria: "Software",
    pagina: "3",
    arbitrary: "ignored",
  });
  assert.equal(Object.keys(query).length, 7);
  assert.equal(query.arbitrary, undefined);
  assert.equal(query.pagina, undefined);
  const pool = getPool();
  await pool.query(
    "INSERT INTO saved_searches(id,user_id,label,query,frequency,created_at,updated_at) VALUES ($1,$2,$3,$4,$5,$6,$7)",
    [
      "search",
      "user",
      "Python",
      JSON.stringify(query),
      "diaria",
      "2020-01-01",
      "2020-01-01",
    ],
  );
  await saveCatalogEntry("test", {
    kind: "opportunity",
    data: opportunity("nuevo", "equipo-0"),
    reason: "Nueva vacante",
  });
  assert.equal(await generateNotifications("user"), 1);
  assert.equal((await listNotifications("user"))[0].slug, "nuevo");
  await pool.query("UPDATE saved_searches SET updated_at='2020-01-01'");
  assert.equal(await generateNotifications("user"), 0);
});

test("startups someone can join come first, the summary ignores the search and similar roles skip the same startup", async () => {
  await saveCatalogEntry("test", {
    kind: "opportunity",
    data: opportunity("similar", "equipo-7"),
    reason: "Otra startup",
  });
  await saveCatalogEntry("test", {
    kind: "opportunity",
    data: opportunity("hermana", "equipo-0"),
    reason: "Misma startup",
  });
  // A–Z alone would put "equipo-1" second.
  const page = await getDirectory(parseFilters({ orden: "nombre" }));
  assert.deepEqual(
    page.rows.slice(0, 2).map((row) => row.organization.slug),
    ["equipo-0", "equipo-7"],
  );
  assert.equal(page.hiring, 2);
  assert.ok(page.rows.slice(2).every((row) => row.openingCount === 0));
  assert.deepEqual(page.catalog, { startups: 14, openings: 3, newThisWeek: 3 });
  assert.deepEqual(
    (await getDirectory(parseFilters({ q: "sin coincidencias" }))).catalog,
    page.catalog,
  );
  assert.deepEqual(
    (await similarOpportunities((await opportunityBySlug("nuevo"))!)).map(
      (item) => item.opportunity.slug,
    ),
    ["similar"],
  );
});

test("visits only write the account when something changed or an hour passed", async () => {
  const { syncUser } = await import("../lib/user-data");
  const pool = getPool();
  const person = {
    userId: "sync-user",
    displayName: "Ana",
    email: "ana@example.test",
    fullName: "Ana",
  };
  const row = async () => {
    const { rows } = await pool.query<{
      display_name: string;
      last_seen_at: Date;
    }>("SELECT display_name, last_seen_at FROM users WHERE id=$1", [
      person.userId,
    ]);
    return {
      displayName: rows[0].display_name,
      lastSeenAt: rows[0].last_seen_at.toISOString(),
    };
  };
  await syncUser(person);
  await pool.query("UPDATE users SET last_seen_at=$1 WHERE id=$2", [
    new Date(Date.now() - 5 * 60 * 1000),
    person.userId,
  ]);
  const recent = (await row()).lastSeenAt;
  await syncUser(person);
  assert.equal((await row()).lastSeenAt, recent);
  await syncUser({ ...person, fullName: "Ana María" });
  assert.equal((await row()).displayName, "Ana María");
  assert.notEqual((await row()).lastSeenAt, recent);
  await pool.query(
    "UPDATE users SET last_seen_at = now() - interval '2 hours' WHERE id=$1",
    [person.userId],
  );
  const stale = (await row()).lastSeenAt;
  await syncUser({ ...person, fullName: "Ana María" });
  assert.notEqual((await row()).lastSeenAt, stale);
});

test("similar opportunities require the same area and experience, not just employment type", async () => {
  const roles = [
    { slug: "match-reference", area: "Ingeniería", level: "Senior" },
    { slug: "match-same", area: "Ingeniería", level: "Senior" },
    { slug: "match-recruiting", area: "Reclutamiento", level: "Senior" },
    { slug: "match-junior", area: "Ingeniería", level: "Junior" },
    {
      slug: "match-project",
      area: "Ingeniería",
      level: "Senior",
      type: "Voluntariado" as const,
    },
    {
      slug: "match-onsite",
      area: "Ingeniería",
      level: "Senior",
      modality: "Presencial" as const,
    },
    {
      slug: "match-closed",
      area: "Ingeniería",
      level: "Senior",
      status: "closed" as const,
    },
    {
      slug: "match-draft",
      area: "Ingeniería",
      level: "Senior",
      status: "draft" as const,
    },
  ];
  for (const role of roles) {
    await saveCatalogEntry("test", {
      kind: "startup",
      data: startup(role.slug),
      reason: "Prueba de afinidad",
    });
    await saveCatalogEntry("test", {
      kind: "opportunity",
      data: { ...opportunity(role.slug, role.slug), ...role },
      reason: "Prueba de afinidad",
    });
  }
  const reference = (await opportunityBySlug("match-reference"))!;
  assert.deepEqual(
    (await similarOpportunities(reference)).map(
      (item) => item.opportunity.slug,
    ),
    ["match-same", "match-onsite", "match-project"],
  );
  assert.equal((await similarOpportunities(reference, 1)).length, 1);
  assert.deepEqual(
    await similarOpportunities((await opportunityBySlug("match-recruiting"))!),
    [],
  );
});
