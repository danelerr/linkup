import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { createServer } from "node:net";
import { Pool } from "pg";
import { startup, opportunity } from "./fixtures";
import { startTestDatabase } from "./postgres";

const secret = crypto.randomUUID() + crypto.randomUUID();
const database = await startTestDatabase();
const db = new Pool({ connectionString: database.url });
const one = async <T>(text: string, values: unknown[] = []) =>
  (await db.query(text, values)).rows[0] as T;
const portProbe = createServer();
await new Promise<void>((resolve) => portProbe.listen(0, "127.0.0.1", resolve));
const address = portProbe.address();
assert(address && typeof address === "object");
const port = address.port;
await new Promise<void>((resolve) => portProbe.close(() => resolve()));
const origin = `http://127.0.0.1:${port}`;
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    String(port),
  ],
  {
    env: {
      ...process.env,
      NEXT_TELEMETRY_DISABLED: "1",
      DATABASE_URL: database.url,
      LINKUP_SEED_DEMO: "false",
      BETTER_AUTH_URL: origin,
      BETTER_AUTH_SECRET: secret,
      // Defined but empty, so Next does not take a real key from .env.local:
      // these scenarios run without email (integration-email.ts covers it).
      RESEND_API_KEY: "",
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
let logs = "";
server.stdout.on("data", (data) => {
  logs = (logs + data.toString()).slice(-8000);
});
server.stderr.on("data", (data) => {
  logs = (logs + data.toString()).slice(-8000);
});
let checks = 0;
const check = (label: string) => {
  checks++;
  console.log(`✓ ${label}`);
};
async function api(
  path: string,
  method = "GET",
  body?: unknown,
  cookie = "",
  extra: Record<string, string> = {},
) {
  const response = await fetch(origin + path, {
    method,
    headers: {
      "content-type": "application/json",
      origin,
      ...(cookie ? { cookie } : {}),
      ...extra,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: "manual",
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}
try {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(origin);
      if (response.ok) break;
    } catch {
      /* startup */
    }
    if (attempt > 100) throw new Error("Server did not become ready. " + logs);
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  assert.equal((await api("/api/profile")).response.status, 401);
  assert.equal(
    (
      await api("/api/profile", "GET", undefined, "", {
        "oai-user-id": "forged",
        "oai-user-email": "admin@example.test",
      })
    ).response.status,
    401,
  );
  check("anonymous and forged-header requests cannot access private data");
  const forYou = await fetch(`${origin}/para-ti`);
  assert.equal(forYou.status, 200);
  const forYouHtml = await forYou.text();
  assert.match(forYouHtml, /Sigue tu camino en LinkUp/);
  assert.match(forYouHtml, /ingresar\?return_to=%2Fpara-ti"/);
  assert.doesNotMatch(forYouHtml, /Cerrar sesión/);
  // A redirect after streaming starts arrives as a refresh, not a 307.
  assert.match(
    await (await fetch(`${origin}/para-ti/guardados`)).text(),
    /url=\/ingresar\?return_to=%2Fpara-ti%2Fguardados/,
  );
  check("Para ti explains itself without a session; its sections ask to sign in");
  const signupHtml = await (await fetch(`${origin}/ingresar?cuenta=nueva`)).text();
  const signupPassword = signupHtml.match(/<input\b[^>]*name="password"[^>]*>/)?.[0];
  assert(signupPassword);
  assert.match(signupPassword, /minlength="4"/i);
  assert.doesNotMatch(signupHtml, /12 caracteres/);
  const tooShort = await api("/api/auth/sign-up/email", "POST", {
    email: "too-short@example.test",
    password: "abc",
    name: "Short Password",
  });
  assert.equal(tooShort.response.status, 400);
  assert.equal(tooShort.data.code, "PASSWORD_TOO_SHORT");
  const password = "test";
  const registered = await api("/api/auth/sign-up/email", "POST", {
    email: "operator@example.test",
    password,
    name: "Test Operator",
  });
  assert.equal(
    registered.response.status,
    200,
    JSON.stringify(registered.data),
  );
  const adminCookie = registered.response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  assert(adminCookie.includes("session_token"));
  await api("/api/profile", "GET", undefined, adminCookie);
  await db.query("UPDATE users SET role='admin' WHERE email=$1", [
    "operator@example.test",
  ]);
  check("registration accepts four lowercase characters, rejects three and matches the form");
  const wrongLogin = await api("/api/auth/sign-in/email", "POST", {
    email: "operator@example.test",
    password: "Incorrect-passphrase-2026",
  });
  assert.equal(wrongLogin.response.status, 401);
  const login = await api("/api/auth/sign-in/email", "POST", {
    email: "operator@example.test",
    password,
  });
  assert.equal(login.response.status, 200);
  const loginCookie = login.response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  assert.equal(
    (await api("/api/profile", "GET", undefined, loginCookie)).response.status,
    200,
  );
  assert.equal(
    (await api("/api/auth/sign-out", "POST", {}, loginCookie)).response.status,
    200,
  );
  assert.equal(
    (await api("/api/profile", "GET", undefined, loginCookie)).response.status,
    401,
  );
  check(
    "password sign-in rejects wrong credentials and signing out revokes the session",
  );
  const external = {
    kind: "opportunity",
    organizationName: "Estudio estudio",
    websiteUrl: "https://estudio.example.com",
    startupDescription: "Herramientas para equipos que construyen productos.",
    opportunityType: "Empleo",
    opportunityTitle: "Desarrollo de producto",
    sourceUrl: "https://jobs.example.com/desarrollo",
    contactEmail: "contributor@example.test",
    notes: "Fuente pendiente de revisión",
  };
  assert.equal(
    (
      await api(
        "/api/submissions",
        "POST",
        { ...external, startupDescription: "" },
        adminCookie,
      )
    ).data.error,
    "Cuenta en una línea qué hace la organización.",
  );
  assert.equal(
    (await api("/api/submissions", "POST", external)).response.status,
    401,
  );
  const submitted = await api(
    "/api/submissions",
    "POST",
    external,
    adminCookie,
  );
  assert.equal(submitted.response.status, 201);
  assert.equal(
    (
      await one<{ contact_email: string }>(
        "SELECT contact_email FROM submissions WHERE id=$1",
        [submitted.data.id],
      )
    ).contact_email,
    "operator@example.test",
  );
  assert.equal(
    (await api("/api/submissions", "POST", external, adminCookie)).response
      .status,
    409,
  );
  for (let index = 1; index <= 5; index++) {
    const proposal = await api(
      "/api/submissions",
      "POST",
      {
        kind: "startup",
        organizationName: `Límite ${index}`,
        websiteUrl: `https://limite-${index}.example.com`,
        startupDescription: "Una startup de prueba para el límite diario.",
      },
      adminCookie,
    );
    assert.equal(proposal.response.status, index < 5 ? 201 : 429);
  }
  assert.equal(
    (
      await api(
        "/api/admin/submissions",
        "PATCH",
        { id: submitted.data.id, status: "approved", reason: "Revisado" },
        adminCookie,
      )
    ).response.status,
    400,
  );
  check(
    "intake requires an account, explains what is missing, deduplicates, limits volume and cannot approve without publishing",
  );
  let result = await api(
    "/api/admin/catalog",
    "POST",
    {
      kind: "startup",
      data: startup(),
      submissionId: submitted.data.id,
      reason: "Fuente comprobada",
    },
    adminCookie,
  );
  assert.equal(result.response.status, 200, JSON.stringify(result.data));
  assert.equal(
    result.data.next,
    `/admin/catalogo/editar?tipo=opportunity&envio=${submitted.data.id}`,
  );
  assert.deepEqual(
    await one<{ status: string; slug: string }>(
      "SELECT status, payload->>'organizationSlug' AS slug FROM submissions WHERE id=$1",
      [submitted.data.id],
    ),
    { status: "pending", slug: "estudio" },
  );
  result = await api(
    "/api/admin/catalog",
    "POST",
    {
      kind: "opportunity",
      data: opportunity(),
      submissionId: submitted.data.id,
      reason: "Fuente comprobada",
    },
    adminCookie,
  );
  assert.equal(result.response.status, 200, JSON.stringify(result.data));
  assert.equal(
    (
      await one<{ status: string }>(
        "SELECT status FROM submissions WHERE id=$1",
        [submitted.data.id],
      )
    ).status,
    "approved",
  );
  const page = await fetch(origin + "/organizaciones?q=Python&modalidad=Remoto");
  const html = await page.text();
  assert.equal(page.status, 200);
  assert(html.includes("Desarrollo de producto"));
  const detail = await fetch(
    origin +
      "/oportunidades/desarrollo?from=" +
      encodeURIComponent("/organizaciones?q=Python&modalidad=Remoto"),
  );
  assert(
    (await detail.text()).includes("https://jobs.example.com/desarrollo/apply"),
  );
  const closingFile = () =>
    fetch(origin + "/oportunidades/desarrollo/cierre.ics");
  const setClosing = (date: string) =>
    db.query(
      "UPDATE catalog_opportunities SET data = jsonb_set(data, '{closesAt}', to_jsonb($1::text)) WHERE slug = 'desarrollo'",
      [date],
    );
  assert.equal((await closingFile()).status, 404);
  await setClosing("2099-01-10");
  const closing = await closingFile();
  assert.equal(closing.status, 200);
  assert.match(closing.headers.get("content-type") ?? "", /^text\/calendar/);
  assert.match(await closing.text(), /DTSTART;VALUE=DATE:20990110/);
  await setClosing("");
  const shareImage = await fetch(
    origin + "/oportunidades/desarrollo/opengraph-image",
  );
  assert.equal(shareImage.status, 200);
  assert.equal(shareImage.headers.get("content-type"), "image/png");
  assert((await shareImage.arrayBuffer()).byteLength > 5000);
  for (const file of ["cierre.ics", "opengraph-image"])
    assert.equal(
      (await fetch(`${origin}/oportunidades/no-existe/${file}`)).status,
      404,
    );
  check("an opportunity has a calendar file, when it closes, and a share image");
  check(
    "a proposal with a new startup creates it first and publishing the opportunity approves it",
  );
  const registeredTalent = await api("/api/auth/sign-up/email", "POST", {
    email: "talent@example.test",
    password,
    name: "Test Talent",
  });
  assert.equal(registeredTalent.response.status, 200);
  let cookie = registeredTalent.response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  assert.equal(
    (
      await api(
        "/api/admin/catalog",
        "POST",
        { kind: "startup", data: startup("denied"), reason: "Denegado" },
        cookie,
      )
    ).response.status,
    403,
  );
  assert.equal(
    (
      await api(
        "/api/saved-opportunities",
        "POST",
        { opportunitySlug: "desarrollo", save: true },
        cookie,
        { origin: "https://outside.example" },
      )
    ).response.status,
    403,
  );
  assert.equal(
    (
      await api(
        "/api/saved-opportunities",
        "POST",
        { opportunitySlug: "desarrollo", save: true },
        cookie,
      )
    ).response.status,
    200,
  );
  assert.equal(
    (
      await api(
        "/api/saved-opportunities",
        "POST",
        { opportunitySlug: "desarrollo", save: false },
        cookie,
      )
    ).response.status,
    200,
  );
  check("operator permissions, cross-origin protection, save and unsave work");
  assert.equal(
    (
      await api(
        "/api/applications",
        "POST",
        { opportunitySlug: "desarrollo", answers: [] },
        cookie,
      )
    ).response.status,
    201,
  );
  const native = {
    ...opportunity("native"),
    applicationMode: "native",
    applicationUrl: "",
  };
  assert.equal(
    (
      await api(
        "/api/admin/catalog",
        "POST",
        { kind: "opportunity", data: native, reason: "Proceso interno" },
        adminCookie,
      )
    ).response.status,
    200,
  );
  assert.equal(
    (
      await api(
        "/api/applications",
        "POST",
        { opportunitySlug: "native", answers: ["Me interesa", "Mi proyecto"] },
        cookie,
      )
    ).response.status,
    400,
  );
  assert.equal(
    (
      await api(
        "/api/applications",
        "POST",
        {
          opportunitySlug: "native",
          answers: ["Me interesa", "Mi proyecto"],
          consent: true,
        },
        cookie,
      )
    ).response.status,
    409,
  );
  // Under 18: the profile is saved, but nothing goes to an organization.
  const underAge = {
    objective: "Primera beca",
    city: "Ciudad",
    country: "País",
    modality: "Remoto",
    availability: "Tardes",
    skills: ["Dibujo"],
    bio: "",
    portfolioUrl: "",
    privacy: "private",
    isAdult: false,
  };
  assert.equal(
    (await api("/api/profile", "PUT", underAge, cookie)).response.status,
    200,
  );
  const refused = await api(
    "/api/applications",
    "POST",
    {
      opportunitySlug: "native",
      answers: ["Me interesa", "Mi proyecto"],
      consent: true,
    },
    cookie,
  );
  assert.equal(refused.response.status, 409);
  assert.match(refused.data.error, /mayores de 18/);
  assert.match(
    await (
      await fetch(`${origin}/oportunidades/native/postular`, {
        headers: { cookie },
      })
    ).text(),
    /Postular dentro de LinkUp es para mayores de 18/,
  );
  const project = {
    title: "Feria de ciencias",
    type: "Proyecto",
    place: "Colegio",
    year: 2025,
    url: "",
  };
  assert.equal(
    (await api("/api/achievements", "POST", project, cookie)).response.status,
    201,
  );
  assert.equal(
    (await api("/api/achievements", "POST", { ...project, year: 2999 }, cookie))
      .response.status,
    400,
  );
  assert.equal(
    (await api("/api/achievements", "POST", project)).response.status,
    401,
  );
  check(
    "people under 18 keep a profile and achievements, and cannot send them to an organization",
  );
  assert.equal(
    (
      await api(
        "/api/profile",
        "PUT",
        {
          objective: "Primer empleo",
          city: "Ciudad",
          country: "País",
          modality: "Remoto",
          availability: "Inmediata",
          skills: ["Python"],
          bio: "",
          portfolioUrl: "",
          privacy: "private",
          isAdult: true,
        },
        cookie,
      )
    ).response.status,
    200,
  );
  assert.equal(
    (
      await api(
        "/api/applications",
        "POST",
        {
          opportunitySlug: "native",
          answers: ["Me interesa", "Mi proyecto"],
          consent: true,
        },
        cookie,
      )
    ).response.status,
    201,
  );
  assert.equal(
    (
      await api(
        "/api/applications",
        "POST",
        {
          opportunitySlug: "native",
          answers: ["Me interesa", "Mi proyecto"],
          consent: true,
        },
        cookie,
      )
    ).response.status,
    200,
  );
  check(
    "external tracking needs no full profile; native applications enforce profile, consent and idempotency",
  );
  const alert = {
    label: "Python remoto",
    query: {
      q: "Python",
      modalidad: "Remoto",
      area: "Ingeniería",
      tipo: "Empleo",
      nivel: "Junior",
    },
    frequency: "diaria",
  };
  assert.equal(
    (await api("/api/alerts", "POST", alert, cookie)).response.status,
    201,
  );
  assert.equal(
    (await api("/api/alerts", "POST", alert, cookie)).response.status,
    409,
  );
  const saved = await api("/api/alerts", "GET", undefined, cookie);
  assert.equal(saved.data.alerts[0].query.modalidad, "Remoto");
  await db.query(
    "UPDATE saved_searches SET updated_at='2020-01-01', created_at='2020-01-01'",
  );
  const notified = await api("/api/alerts", "GET", undefined, cookie);
  assert.equal(notified.data.notifications.length, 2);
  assert.equal(
    (await api("/api/alerts", "PATCH", undefined, cookie)).response.status,
    200,
  );
  assert(
    (
      await api("/api/alerts", "GET", undefined, cookie)
    ).data.notifications.every((item: { read_at: string }) =>
      Boolean(item.read_at),
    ),
  );
  check(
    "saved searches retain filters and deliver deduplicated in-app notifications",
  );
  const { data: stored } = await one<{
    data: { updatedAt: string; [key: string]: unknown };
  }>("SELECT data FROM catalog_opportunities WHERE slug='desarrollo'");
  assert.equal(
    (
      await api(
        "/api/admin/catalog",
        "POST",
        {
          kind: "opportunity",
          data: { ...stored, status: "closed" },
          existingSlug: stored.slug,
          expectedUpdatedAt: "outdated",
          reason: "Cambios simultáneos",
        },
        adminCookie,
      )
    ).response.status,
    409,
  );
  assert.equal(
    (
      await api(
        "/api/admin/catalog",
        "POST",
        {
          kind: "opportunity",
          data: { ...stored, status: "closed" },
          existingSlug: stored.slug,
          expectedUpdatedAt: stored.updatedAt,
          reason: "Vacante cerrada",
        },
        adminCookie,
      )
    ).response.status,
    200,
  );
  assert.equal(
    (
      await api(
        "/api/applications",
        "POST",
        { opportunitySlug: "desarrollo" },
        adminCookie,
      )
    ).response.status,
    409,
  );
  check(
    "stale edits are rejected and closed opportunities cannot receive applications",
  );
  const imported = await api(
    "/api/admin/import",
    "POST",
    {
      rows: [
        external,
        {
          kind: "startup",
          organizationName: "Nuevo equipo",
          sourceUrl: "https://nuevo.example.com",
        },
        {
          kind: "startup",
          organizationName: "Bad",
          sourceUrl: "javascript:alert(1)",
        },
      ],
    },
    adminCookie,
  );
  assert.deepEqual(
    imported.data.results.map((item: { status: string }) => item.status),
    ["duplicate", "created", "error"],
  );
  check(
    "batch imports report duplicates and validation errors without auto-publication",
  );
  const template = await fetch(
    origin + "/api/admin/catalog-import?plantilla=oportunidades",
    { headers: { cookie: adminCookie } },
  );
  assert.equal(template.status, 200);
  const templateBytes = Buffer.from(await template.arrayBuffer());
  // UTF-8 BOM so Excel keeps accents; fetch's text() would strip it.
  assert.deepEqual([...templateBytes.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
  assert.ok(templateBytes.toString("utf8", 3).startsWith("organizacion,titulo,"));
  const startupsImport = await api(
    "/api/admin/catalog-import",
    "POST",
    {
      kind: "startup",
      rows: [
        {
          Nombre: "Importada Uno",
          "Descripción corta": "Herramientas de cobro para ferias y mercados.",
          Descripción:
            "Permite a vendedores de mercados cobrar y llevar su caja.",
          Industria: "Fintech",
          "Sitio web": "https://importada.example.com",
          Comprobado: "20/09/2026",
        },
        { Nombre: "Sin datos" },
      ],
    },
    adminCookie,
  );
  assert.deepEqual(
    startupsImport.data.results.map((item: { row: number; status: string }) => [
      item.row,
      item.status,
    ]),
    [
      [2, "created"],
      [3, "error"],
    ],
  );
  assert.match(startupsImport.data.results[1].message, /descripcion_corta/);
  const opportunitiesImport = await api(
    "/api/admin/catalog-import",
    "POST",
    {
      kind: "opportunity",
      rows: [
        {
          organizacion: "importada uno",
          titulo: "Pasantía de operaciones",
          resumen: "Acompaña a vendedores en su primera semana con la app.",
          descripcion: "Visitarás mercados con el equipo y documentarás dudas.",
          tipo: "pasantia",
          area: "Operaciones",
          nivel: "Estudiante",
          modalidad: "presencial",
          dedicacion: "Medio tiempo",
          compensacion: "Beca USD 250 / mes",
          tipo_compensacion: "Beca",
          comprobado: new Date(Date.now() - 40 * 86400000).toISOString().slice(0, 10),
        },
      ],
    },
    adminCookie,
  );
  assert.equal(opportunitiesImport.data.results[0].status, "created");
  const draftRow = await one<{ status: string }>(
    "SELECT status FROM catalog_opportunities WHERE slug=$1",
    [opportunitiesImport.data.results[0].slug],
  );
  assert.equal(draftRow.status, "draft");
  const catalogDrafts = await fetch(
    origin + "/admin/catalogo?registro=opportunity&estado=draft&revision=pendiente&q=operaciones",
    { headers: { cookie: adminCookie } },
  );
  assert.equal(catalogDrafts.status, 200);
  assert.match(await catalogDrafts.text(), /Pasantía de operaciones/);
  assert.ok(
    !(await (await fetch(origin + "/organizaciones?q=Importada")).text()).includes(
      "Pasantía de operaciones",
    ),
  );
  const repeated = await api(
    "/api/admin/catalog-import",
    "POST",
    {
      kind: "startup",
      rows: [
        {
          nombre: "Importada Uno",
          descripcion_corta: "Herramientas de cobro para ferias y mercados.",
          descripcion:
            "Permite a vendedores de mercados cobrar y llevar su caja.",
          industria: "Fintech",
        },
      ],
    },
    adminCookie,
  );
  assert.equal(repeated.data.results[0].status, "duplicate");
  assert.equal(
    (
      await api(
        "/api/admin/catalog-import",
        "POST",
        { kind: "startup", rows: [{ nombre: "X" }] },
        cookie,
      )
    ).response.status,
    403,
  );
  check(
    "complete spreadsheet imports create drafts, explain row errors in Spanish and skip duplicates",
  );
  assert.equal(
    (await api("/api/submissions", "POST", { ...external, kind: "claim" }))
      .response.status,
    401,
  );
  const claimBody = {
    kind: "claim",
    organizationSlug: "estudio",
    roleUrl: "https://linkedin.example.com/in/test-talent",
  };
  assert.equal(
    (
      await api(
        "/api/submissions",
        "POST",
        { ...claimBody, roleUrl: "" },
        cookie,
      )
    ).data.error,
    "Falta un enlace que muestre tu rol en la organización.",
  );
  const claim = await api("/api/submissions", "POST", claimBody, cookie);
  assert.equal(claim.response.status, 201);
  assert.equal(
    (
      await api(
        "/api/admin/submissions",
        "PATCH",
        {
          id: claim.data.id,
          status: "approved",
          organizationSlug: "estudio",
          reason: "Representación comprobada para prueba",
        },
        cookie,
      )
    ).response.status,
    403,
  );
  assert.equal(
    (
      await api(
        "/api/admin/submissions",
        "PATCH",
        {
          id: claim.data.id,
          status: "approved",
          organizationSlug: "estudio",
          reason: "Representación comprobada para prueba",
        },
        adminCookie,
      )
    ).response.status,
    200,
  );
  assert.equal(
    (
      await api(
        "/api/admin/submissions",
        "PATCH",
        {
          id: claim.data.id,
          status: "approved",
          organizationSlug: "estudio",
          reason: "Segunda revisión",
        },
        adminCookie,
      )
    ).response.status,
    409,
  );
  check(
    "organization claims require a session, explicit admin approval and cannot be approved twice",
  );
  assert.equal(
    (
      await api(
        "/api/admin/catalog",
        "POST",
        { kind: "startup", data: startup("otra"), reason: "Fuente comprobada" },
        adminCookie,
      )
    ).response.status,
    200,
  );
  const represented = await api(
    "/api/submissions",
    "POST",
    {
      kind: "opportunity",
      organizationSlug: "otra",
      opportunityType: "Beca",
      opportunityTitle: "Beca de formación",
      sourceUrl: "https://otra.example.com/beca",
      represents: true,
      roleUrl: "https://linkedin.example.com/in/test-talent",
    },
    cookie,
  );
  assert.equal(
    represented.response.status,
    201,
    JSON.stringify(represented.data),
  );
  assert.deepEqual(
    await one<{ name: string; payload: Record<string, unknown> }>(
      "SELECT organization_name AS name, payload FROM submissions WHERE id=$1",
      [represented.data.id],
    ),
    {
      name: "Estudio otra",
      payload: {
        organizationSlug: "otra",
        opportunityType: "Beca",
        represents: true,
        roleUrl: "https://linkedin.example.com/in/test-talent",
      },
    },
  );
  assert.equal(
    (
      await api(
        "/api/admin/catalog",
        "POST",
        {
          kind: "opportunity",
          data: {
            ...opportunity("beca-otra", "otra"),
            title: "Beca de formación",
            type: "Beca",
            sourceUrl: "https://otra.example.com/beca",
            applicationUrl: "https://otra.example.com/beca/postular",
          },
          submissionId: represented.data.id,
          grantAccess: true,
          reason: "Beca y rol comprobados",
        },
        adminCookie,
      )
    ).response.status,
    200,
  );
  assert.equal(
    (
      await one<{ role: string }>(
        "SELECT m.member_role AS role FROM organization_members m JOIN auth_user a ON a.id = m.user_id WHERE m.organization_slug = 'otra' AND a.email = $1",
        ["talent@example.test"],
      )
    ).role,
    "owner",
  );
  // The account deletion checks below expect a single startup to hand over.
  await db.query("DELETE FROM organization_members WHERE organization_slug = 'otra'");
  check(
    "publishing a proposal from someone who represents the startup makes them its owner",
  );
  const { data: nativeStored } = await one<{
    data: { updatedAt: string; [key: string]: unknown };
  }>("SELECT data FROM catalog_opportunities WHERE slug='native'");
  assert.equal(
    (
      await api(
        "/api/admin/catalog",
        "POST",
        {
          kind: "opportunity",
          data: { ...nativeStored, status: "closed" },
          existingSlug: nativeStored.slug,
          expectedUpdatedAt: nativeStored.updatedAt,
          reason: "Convocatoria cerrada",
        },
        adminCookie,
      )
    ).response.status,
    200,
  );
  const candidatesPage = await fetch(
    origin + "/organizacion/estudio/candidatos",
    { headers: { cookie: adminCookie }, redirect: "manual" },
  );
  assert.equal(candidatesPage.status, 200);
  assert((await candidatesPage.text()).includes("Test Talent"));
  const nativeApplication = await one<{ id: string }>(
    "SELECT id FROM applications WHERE opportunity_slug='native'",
  );
  const review = (status: string) =>
    api(
      "/api/organization/applications",
      "PATCH",
      {
        applicationId: nativeApplication.id,
        organizationSlug: "estudio",
        status,
      },
      adminCookie,
    );
  assert.equal((await review("entrevista")).response.status, 200);
  assert.equal(
    (
      await api(
        "/api/applications",
        "PATCH",
        { applicationId: nativeApplication.id, status: "retirada" },
        cookie,
      )
    ).response.status,
    200,
  );
  assert.equal((await review("oferta")).response.status, 409);
  check(
    "organizations keep reviewing candidates after closing and cannot reopen withdrawn processes",
  );
  const step = (body: unknown) => api("/api/recorrido", "POST", body);
  assert.equal((await step({ step: "ficha", kind: "beca" })).response.status, 204);
  assert.equal((await step({ step: "ficha", kind: "beca" })).response.status, 204);
  assert.equal((await step({ step: "busqueda", kind: "" })).response.status, 204);
  assert.equal((await step({ step: "ficha", kind: "otra" })).response.status, 400);
  assert.equal((await step({ step: "correo", kind: "" })).response.status, 400);
  assert.deepEqual(
    (await db.query("SELECT step, kind, total FROM step_counts ORDER BY step")).rows,
    [
      { step: "busqueda", kind: "", total: 1 },
      { step: "ficha", kind: "beca", total: 2 },
    ],
  );
  // One application moved by its organization, another only by the person.
  await db.query(
    `INSERT INTO applications (id, user_id, opportunity_slug, mode)
     SELECT 'resultado-' || n, 'persona-' || n, p.slug, 'external'
     FROM generate_series(1, 2) n,
       (SELECT slug FROM catalog_opportunities ORDER BY slug LIMIT 1) p`,
  );
  await db.query(
    `INSERT INTO application_events (id, application_id, status, actor)
     VALUES ('e1', 'resultado-1', 'entrevista', 'organizacion'),
       ('e2', 'resultado-1', 'oferta', 'organizacion'),
       ('e3', 'resultado-1', 'seleccionada', 'persona-1'),
       ('e4', 'resultado-2', 'entrevista', 'persona-2')`,
  );
  process.env.DATABASE_URL = database.url;
  const { getMonthResults } = await import("../lib/results");
  const { closeDb } = await import("../db");
  const { todayIso } = await import("../lib/dates");
  const month = await getMonthResults(todayIso().slice(0, 7));
  await closeDb();
  assert.equal(month.totals.ficha, 2);
  assert.equal(month.confirmed.seleccionada, 0);
  assert(month.confirmed.oferta >= 1);
  assert.equal(month.declared.entrevista, 1);
  await db.query("DELETE FROM application_events WHERE application_id LIKE 'resultado-%'");
  await db.query("DELETE FROM applications WHERE id LIKE 'resultado-%'");
  const resultsPage = (session: string) =>
    fetch(`${origin}/admin/resultados`, {
      headers: { cookie: session },
      redirect: "manual",
    });
  assert.match(await (await resultsPage(adminCookie)).text(), /Resultados confirmados/);
  assert.doesNotMatch(await (await resultsPage(cookie)).text(), /Resultados confirmados/);
  check(
    "steps are counted without identifying anyone, and results separate what the organization confirmed",
  );
  const tracked = await one<{ id: string; status: string }>(
    "SELECT a.id, a.status FROM applications a JOIN auth_user u ON u.id = a.user_id WHERE a.opportunity_slug = 'desarrollo' AND u.email = 'talent@example.test'",
  );
  await db.query("UPDATE applications SET status = 'enviada' WHERE id = $1", [
    tracked.id,
  ]);
  const evidence = {
    applicationId: tracked.id,
    evidence: "Publicaron la lista en su página",
    url: "https://example.com/lista",
  };
  const askCheck = (session: string) =>
    api("/api/applications/resultado", "POST", evidence, session);
  const decide = (decision: string, session: string) =>
    api(
      "/api/admin/results",
      "PATCH",
      {
        applicationId: tracked.id,
        status: "oferta",
        decision,
        reason: "Lista publicada",
      },
      session,
    );
  // Nothing to confirm until there is a result, and only for its owner.
  assert.equal((await askCheck(cookie)).response.status, 409);
  assert.equal(
    (
      await api(
        "/api/applications",
        "PATCH",
        { applicationId: tracked.id, status: "oferta" },
        cookie,
      )
    ).response.status,
    200,
  );
  assert.equal((await askCheck(adminCookie)).response.status, 409);
  assert.equal((await askCheck(cookie)).response.status, 201);
  assert.equal((await askCheck(cookie)).response.status, 409);
  assert.match(
    await (await resultsPage(adminCookie)).text(),
    /Publicaron la lista en su página/,
  );
  assert.equal((await decide("confirmed", cookie)).response.status, 403);
  assert.equal((await decide("rejected", adminCookie)).response.status, 200);
  assert.equal((await askCheck(cookie)).response.status, 201);
  const profilePage = async () =>
    (
      await fetch(`${origin}/para-ti/perfil`, { headers: { cookie } })
    ).text();
  assert.doesNotMatch(await profilePage(), /Confirmado por LinkUp/);
  // Nobody confirms their own result, whatever their role.
  await db.query(
    "UPDATE users SET role = 'curator' WHERE email = 'talent@example.test'",
  );
  assert.equal((await decide("confirmed", cookie)).response.status, 409);
  await db.query(
    "UPDATE users SET role = 'talent' WHERE email = 'talent@example.test'",
  );
  assert.equal((await decide("confirmed", adminCookie)).response.status, 200);
  assert.equal((await decide("rejected", adminCookie)).response.status, 409);
  assert.match(await profilePage(), /Confirmado por LinkUp/);
  const checkedMonth = await getMonthResults(todayIso().slice(0, 7));
  await closeDb();
  assert.equal(checkedMonth.confirmed.oferta, 1);
  assert.equal(checkedMonth.declared.total, 0);
  const candidates = await fetch(origin + "/organizacion/estudio/candidatos", {
    headers: { cookie: adminCookie },
  });
  assert((await candidates.text()).includes("Feria de ciencias"));
  check(
    "a result reached elsewhere counts once LinkUp's team confirms it, and never by its owner",
  );
  // Run tsx through Node: node_modules/.bin/tsx is a .cmd shim on Windows.
  const resetOutput = execFileSync(
    process.execPath,
    [
      "node_modules/tsx/dist/cli.mjs",
      "scripts/password.ts",
      "--email",
      "talent@example.test",
    ],
    {
      encoding: "utf8",
      env: {
        ...process.env,
        DATABASE_URL: database.url,
        BETTER_AUTH_URL: origin,
        BETTER_AUTH_SECRET: secret,
      },
    },
  );
  const temporaryPassword = resetOutput.match(
    /Contraseña temporal: (\S+)/,
  )?.[1];
  assert(temporaryPassword, resetOutput);
  assert.equal(
    (await api("/api/profile", "GET", undefined, cookie)).response.status,
    401,
  );
  const temporaryLogin = await api("/api/auth/sign-in/email", "POST", {
    email: "talent@example.test",
    password: temporaryPassword,
  });
  assert.equal(temporaryLogin.response.status, 200);
  const temporaryCookie = temporaryLogin.response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  const profileHtml = await (await fetch(`${origin}/para-ti/perfil`, {
    headers: { cookie: temporaryCookie },
  })).text();
  const newPasswordInput = profileHtml.match(/<input\b[^>]*name="newPassword"[^>]*>/)?.[0];
  assert(newPasswordInput);
  assert.match(newPasswordInput, /minlength="4"/i);
  const shortChange = await api(
    "/api/auth/change-password",
    "POST",
    { currentPassword: temporaryPassword, newPassword: "abc" },
    temporaryCookie,
  );
  assert.equal(shortChange.response.status, 400);
  assert.equal(shortChange.data.code, "PASSWORD_TOO_SHORT");
  const changed = await api(
    "/api/auth/change-password",
    "POST",
    {
      currentPassword: temporaryPassword,
      newPassword: "next",
      revokeOtherSessions: true,
    },
    temporaryCookie,
  );
  assert.equal(changed.response.status, 200, JSON.stringify(changed.data));
  // Changing the password closes the other sessions and opens a new one.
  // (Signing in again here would trip Better Auth's sign-in rate limit.)
  cookie = changed.response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  assert.equal(
    (await api("/api/profile", "GET", undefined, cookie)).response.status,
    200,
  );
  assert.equal(
    (await api("/api/profile", "GET", undefined, temporaryCookie)).response
      .status,
    401,
  );
  check(
    "password reset and change accept four characters, reject three and match the form",
  );
  const member = (method: string, body: unknown, as = cookie) =>
    api("/api/organization/members", method, body, as);
  const operatorAccount = await one<{ id: string }>(
    "SELECT id FROM auth_user WHERE email='operator@example.test'",
  );
  const talentAccount = await one<{ id: string }>(
    "SELECT id FROM auth_user WHERE email='talent@example.test'",
  );
  const team = { organizationSlug: "estudio" };
  assert.equal(
    (
      await member("POST", {
        ...team,
        email: "operator@example.test",
        memberRole: "recruiter",
      })
    ).response.status,
    201,
  );
  assert.equal(
    (
      await member("POST", {
        ...team,
        email: "operator@example.test",
        memberRole: "viewer",
      })
    ).response.status,
    200,
  );
  assert.equal(
    (
      await member("POST", {
        ...team,
        email: "talent@example.test",
        memberRole: "viewer",
      })
    ).response.status,
    409,
  );
  assert.equal(
    (
      await member("POST", {
        ...team,
        email: "nadie@example.test",
        memberRole: "viewer",
      })
    ).response.status,
    404,
  );
  assert.equal(
    (await member("DELETE", { ...team, userId: operatorAccount.id })).response
      .status,
    200,
  );
  assert.equal(
    (await member("DELETE", { ...team, userId: operatorAccount.id })).response
      .status,
    404,
  );
  assert.equal(
    (await member("DELETE", { ...team, userId: talentAccount.id })).response
      .status,
    409,
  );
  assert.equal(
    (
      await member(
        "POST",
        { ...team, email: "operator@example.test", memberRole: "viewer" },
        "",
      )
    ).response.status,
    401,
  );
  check("startup owners manage their team and a startup always keeps an owner");
  const assignRole = (email: string, value: string, as: string) =>
    api("/api/admin/roles", "PATCH", { email, role: value }, as);
  // Denied pages render the not-found view; with the root loading.tsx the
  // response may already be streaming, so check content rather than status.
  const pageText = async (path: string, as: string) =>
    (await fetch(origin + path, { headers: { cookie: as } })).text();
  assert.equal(
    (await assignRole("operator@example.test", "talent", cookie)).response
      .status,
    403,
  );
  assert.equal(
    (await assignRole("talent@example.test", "curator", adminCookie)).response
      .status,
    200,
  );
  assert.ok(
    (await pageText("/admin", cookie)).includes("Todo cambio queda asociado"),
  );
  assert.ok(
    !(await pageText("/admin/personas", cookie)).includes("Asignar rol"),
  );
  assert.ok(
    (await pageText("/admin/personas", adminCookie)).includes("Asignar rol"),
  );
  assert.equal(
    (await assignRole("operator@example.test", "talent", adminCookie)).response
      .status,
    409,
  );
  assert.equal(
    (await assignRole("talent@example.test", "talent", adminCookie)).response
      .status,
    200,
  );
  assert.ok(
    !(await pageText("/admin", cookie)).includes("Todo cambio queda asociado"),
  );
  check(
    "only administrators assign roles, never their own, and curators cannot manage people",
  );
  assert.equal(
    (await api("/api/account/export", "GET", undefined, cookie)).response
      .status,
    200,
  );
  assert.equal(
    (await api("/api/account", "DELETE", { confirmation: "no" }, cookie))
      .response.status,
    400,
  );
  assert.equal(
    (await api("/api/account", "DELETE", { confirmation: "ELIMINAR" }))
      .response.status,
    401,
  );
  const beforeBlockedDeletion = await api(
    "/api/account/export",
    "GET",
    undefined,
    cookie,
  );
  const blockedDeletion = await api(
    "/api/account",
    "DELETE",
    { confirmation: "ELIMINAR" },
    cookie,
  );
  assert.equal(blockedDeletion.response.status, 409);
  assert.equal(blockedDeletion.data.code, "LAST_ORGANIZATION_OWNER");
  assert.deepEqual(blockedDeletion.data.organizations, [
    { slug: "estudio", name: "Estudio estudio" },
  ]);
  assert.match(blockedDeletion.data.error, /asigna a otra persona/);
  assert.equal(
    (await api("/api/profile", "GET", undefined, cookie)).response.status,
    200,
  );
  const afterBlockedDeletion = await api(
    "/api/account/export",
    "GET",
    undefined,
    cookie,
  );
  for (const key of [
    "account",
    "profile",
    "savedOpportunities",
    "alerts",
    "notifications",
    "applications",
    "applicationEvents",
    "organizationMemberships",
    "auditEvents",
  ])
    assert.deepEqual(
      afterBlockedDeletion.data[key],
      beforeBlockedDeletion.data[key],
      key,
    );
  // The owner explicitly chooses a successor. Closing the account must not
  // promote a recruiter or viewer automatically.
  assert.equal(
    (
      await member("POST", {
        ...team,
        email: "operator@example.test",
        memberRole: "owner",
      })
    ).response.status,
    201,
  );
  check(
    "account deletion preserves data and sessions until another active owner is assigned",
  );
  assert.equal(
    (await api("/api/account", "DELETE", { confirmation: "ELIMINAR" }, cookie))
      .response.status,
    200,
  );
  assert.equal(
    (await api("/api/profile", "GET", undefined, cookie)).response.status,
    401,
  );
  assert.deepEqual(
    (
      await db.query(
        "SELECT user_id FROM organization_members WHERE organization_slug=$1 AND member_role='owner' AND status='active'",
        ["estudio"],
      )
    ).rows,
    [{ user_id: operatorAccount.id }],
  );
  assert.equal(
    (
      await one<{ value: number }>(
        "SELECT ((SELECT count(*) FROM alert_notifications) + (SELECT count(*) FROM achievements) + (SELECT count(*) FROM result_checks))::int AS value",
      )
    ).value,
    0,
  );
  check(
    "data export and atomic account deletion also revoke sessions and clear notifications",
  );
  console.log(
    `${checks} integration scenarios passed against the production server.`,
  );
} catch (error) {
  console.error(logs);
  throw error;
} finally {
  await db.end();
  server.kill("SIGTERM");
  await new Promise<void>((resolve) => {
    if (server.exitCode !== null) resolve();
    else server.once("exit", () => resolve());
  });
  await database.stop();
}
