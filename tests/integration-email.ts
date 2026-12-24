import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer as createHttpServer } from "node:http";
import { createServer } from "node:net";
import { Pool } from "pg";
import { opportunity, startup } from "./fixtures";
import { startTestDatabase } from "./postgres";

// A local stand-in for Resend's POST /emails. It keeps every message and,
// like Resend before a domain is verified, rejects some recipients.
type SentEmail = {
  from: string;
  to: string[];
  subject: string;
  text: string;
  html?: string;
  headers?: Record<string, string>;
};
const outbox: SentEmail[] = [];
const authorizations: string[] = [];
// When set, the stand-in answers every message with this status.
let refuseWith = 0;
const resend = createHttpServer((request, response) => {
  let body = "";
  request.on("data", (chunk) => (body += chunk));
  request.on("end", () => {
    if (request.method !== "POST" || request.url !== "/emails") {
      response.writeHead(404).end();
      return;
    }
    const email = JSON.parse(body) as SentEmail;
    authorizations.push(request.headers.authorization ?? "");
    if (refuseWith) {
      response.writeHead(refuseWith).end("{}");
      return;
    }
    if (email.to.some((to) => to.endsWith("@rechazado.test"))) {
      response.writeHead(403, { "content-type": "application/json" }).end(
        JSON.stringify({
          message: "You can only send testing emails to your own email address",
        }),
      );
      return;
    }
    outbox.push(email);
    response
      .writeHead(200, { "content-type": "application/json" })
      .end(JSON.stringify({ id: crypto.randomUUID() }));
  });
});
await new Promise<void>((resolve) => resend.listen(0, "127.0.0.1", resolve));
const resendAddress = resend.address();
assert(resendAddress && typeof resendAddress === "object");

const cronSecret = crypto.randomUUID();
const database = await startTestDatabase();
process.env.DATABASE_URL = database.url;
process.env.LINKUP_SEED_DEMO = "false";
const { closeDb } = await import("../db");
const { saveCatalogEntry } = await import("../lib/catalog-editor");
const { daysBetween, todayIso } = await import("../lib/dates");
const db = new Pool({ connectionString: database.url });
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
      BETTER_AUTH_SECRET: crypto.randomUUID() + crypto.randomUUID(),
      CRON_SECRET: cronSecret,
      RESEND_API_KEY: "re_test_key",
      RESEND_BASE_URL: `http://127.0.0.1:${resendAddress.port}`,
      LINKUP_EMAIL_FROM: "LinkUp <pruebas@example.test>",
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
async function api(path: string, method = "GET", body?: unknown, cookie = "") {
  const response = await fetch(origin + path, {
    method,
    headers: {
      "content-type": "application/json",
      origin,
      ...(cookie ? { cookie } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: "manual",
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}
const sessionCookie = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
function latestCode(email: string) {
  const message = outbox.findLast((item) => item.to.includes(email));
  assert(message, `No email reached ${email}`);
  const code = message.text.match(/^(\d{6})$/m)?.[1];
  assert(code, message.text);
  return code;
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

  const signInPage = await (await fetch(`${origin}/ingresar`)).text();
  assert.match(signInPage, />Continuar</);
  assert.match(signInPage, /Ingresar con contraseña/);
  assert.doesNotMatch(signInPage, /name="password"/);
  assert.doesNotMatch(signInPage, /Crear cuenta/);
  check("the sign-in page asks only for the email; the password is an option");

  const sentBeforeSignUp = outbox.length;
  const passwordSignUp = await api("/api/auth/sign-up/email", "POST", {
    email: "eva@example.test",
    password: "clave",
    name: "Eva",
  });
  assert.equal(passwordSignUp.response.status, 400);
  assert.equal(outbox.length, sentBeforeSignUp);
  check("accounts are not created with a password while codes are available");

  const ana = "ana@example.test";
  assert.equal(
    (
      await api("/api/auth/email-otp/send-verification-otp", "POST", {
        email: ana,
        type: "sign-in",
      })
    ).response.status,
    200,
  );
  const welcome = outbox.at(-1);
  assert(welcome);
  assert.deepEqual(welcome.to, [ana]);
  assert.equal(welcome.from, "LinkUp <pruebas@example.test>");
  assert.match(welcome.subject, /^\d{6} es tu código de LinkUp$/);
  assert.match(welcome.text, /ingresar a LinkUp/);
  assert.equal(authorizations.at(-1), "Bearer re_test_key");
  const code = latestCode(ana);
  const wrong = await api("/api/auth/sign-in/email-otp", "POST", {
    email: ana,
    otp: code === "000000" ? "111111" : "000000",
  });
  assert.equal(wrong.response.status, 400);
  const created = await api("/api/auth/sign-in/email-otp", "POST", {
    email: ana,
    otp: code,
  });
  assert.equal(created.response.status, 200, JSON.stringify(created.data));
  assert.equal(created.data.user.name, "");
  const createdCookie = sessionCookie(created.response);
  assert.equal(
    (await api("/api/profile", "GET", undefined, createdCookie)).response
      .status,
    200,
  );
  const displayName = async () =>
    (await db.query("SELECT display_name FROM users WHERE email=$1", [ana]))
      .rows[0]?.display_name;
  assert.equal(await displayName(), "ana");
  const named = await api(
    "/api/auth/update-user",
    "POST",
    { name: "Ana Pérez" },
    createdCookie,
  );
  assert.equal(named.response.status, 200, JSON.stringify(named.data));
  await api("/api/profile", "GET", undefined, createdCookie);
  assert.equal(await displayName(), "Ana Pérez");
  check("a code creates the account the first time; the name comes right after");

  await api("/api/auth/email-otp/request-password-reset", "POST", {
    email: ana,
  });
  assert.match(outbox.at(-1)?.text ?? "", /elegir una contraseña nueva/);
  const firstPassword = await api(
    "/api/auth/email-otp/reset-password",
    "POST",
    { email: ana, otp: latestCode(ana), password: "clave" },
  );
  assert.equal(
    firstPassword.response.status,
    200,
    JSON.stringify(firstPassword.data),
  );
  const { rows: providers } = await db.query<{ provider: string }>(
    "SELECT a.provider_id AS provider FROM auth_account a JOIN auth_user u ON u.id = a.user_id WHERE u.email = $1",
    [ana],
  );
  assert.deepEqual(
    providers.map((row) => row.provider),
    ["credential"],
  );
  const withPassword = await api("/api/auth/sign-in/email", "POST", {
    email: ana,
    password: "clave",
  });
  assert.equal(withPassword.response.status, 200);
  check("an account created with a code can add a password with another code");

  await api("/api/auth/email-otp/send-verification-otp", "POST", {
    email: ana,
    type: "sign-in",
  });
  const codeAgain = await api("/api/auth/sign-in/email-otp", "POST", {
    email: ana,
    otp: latestCode(ana),
  });
  assert.equal(codeAgain.response.status, 200, JSON.stringify(codeAgain.data));
  const passwordAgain = await api("/api/auth/sign-in/email", "POST", {
    email: ana,
    password: "clave",
  });
  assert.equal(passwordAgain.response.status, 200);
  check("signing in with a code keeps the password");

  const anaSession = sessionCookie(passwordAgain.response);
  await api("/api/auth/email-otp/request-password-reset", "POST", {
    email: ana,
  });
  const reset = await api("/api/auth/email-otp/reset-password", "POST", {
    email: ana,
    otp: latestCode(ana),
    password: "nueva",
  });
  assert.equal(reset.response.status, 200, JSON.stringify(reset.data));
  assert.equal(
    (await api("/api/profile", "GET", undefined, anaSession)).response.status,
    401,
  );
  const newPassword = await api("/api/auth/sign-in/email", "POST", {
    email: ana,
    password: "nueva",
  });
  assert.equal(newPassword.response.status, 200);
  check(
    "a forgotten password is replaced with an email code, closing open sessions",
  );

  const rejected = await api(
    "/api/auth/email-otp/send-verification-otp",
    "POST",
    { email: "nadie@rechazado.test", type: "sign-in" },
  );
  assert.equal(rejected.response.status, 200);
  await new Promise((resolve) => setTimeout(resolve, 300));
  assert.match(
    logs,
    /Resend rechazó el correo a nadie@rechazado\.test \(403\)/,
  );
  check("a message Resend refuses is logged with Resend's reason");

  const { rows: anaRows } = await db.query<{ id: string }>(
    "SELECT id FROM users WHERE email = $1",
    [ana],
  );
  const anaId = anaRows[0].id;
  const anaCookie = sessionCookie(newPassword.response);
  const inDays = (days: number) =>
    todayIso(new Date(Date.now() + days * 86_400_000));
  await saveCatalogEntry("test", {
    kind: "startup",
    data: startup("fundacion-abierta"),
    reason: "Prueba de avisos",
  });
  for (const [slug, days] of [
    ["cierra-pronto", 2],
    ["ya-postulada", 2],
    ["con-tiempo", 20],
  ] as const) {
    await saveCatalogEntry("test", {
      kind: "opportunity",
      data: {
        ...opportunity(slug, "fundacion-abierta"),
        closesAt: inDays(days),
      },
      reason: "Prueba de avisos",
    });
    const saved = await api(
      "/api/saved-opportunities",
      "POST",
      { opportunitySlug: slug, save: true },
      anaCookie,
    );
    assert.equal(saved.response.status, 200, JSON.stringify(saved.data));
  }
  await db.query(
    `INSERT INTO applications (id, user_id, opportunity_slug, mode, status, answers, profile_snapshot)
     VALUES (gen_random_uuid()::text, $1, 'ya-postulada', 'native', 'enviada', '[]', '{}')`,
    [anaId],
  );
  const runNotices = async (secret = cronSecret) => {
    const before = outbox.length;
    const response = await fetch(`${origin}/api/cron/avisos`, {
      headers: { authorization: `Bearer ${secret}` },
    });
    return {
      status: response.status,
      data: await response.json(),
      emails: outbox.slice(before),
    };
  };
  const stranger = await runNotices("otra-clave");
  assert.equal(stranger.status, 401);
  assert.equal(stranger.emails.length, 0);
  assert.equal((await fetch(`${origin}/api/cron/avisos`)).status, 401);
  check("only the scheduler, with its secret, can start the daily notices");

  refuseWith = 500;
  const failedRun = await runNotices();
  refuseWith = 0;
  assert.deepEqual(failedRun.data, { people: 1, sent: 0, failed: 1 });
  const firstRun = await runNotices();
  assert.deepEqual(firstRun.data, { people: 1, sent: 1, failed: 0 });
  const [reminder] = firstRun.emails;
  assert.deepEqual(reminder.to, [ana]);
  assert.match(reminder.subject, /^Cierra el .+: /);
  assert.match(reminder.text, /^Hola, Ana:/);
  assert.match(reminder.text, /oportunidades\/cierra-pronto/);
  assert.doesNotMatch(reminder.text, /ya-postulada|con-tiempo/);
  assert.match(reminder.html ?? "", /oportunidades\/cierra-pronto/);
  assert.equal(
    reminder.headers?.["List-Unsubscribe-Post"],
    "List-Unsubscribe=One-Click",
  );
  assert.equal((await runNotices()).emails.length, 0);
  check(
    "a saved opportunity about to close is announced once, unless it was applied to",
  );

  await db.query(
    `UPDATE catalog_opportunities SET closes_at = $1 WHERE slug = 'cierra-pronto'`,
    [inDays(3)],
  );
  assert.equal(daysBetween(todayIso(), inDays(3)), 3);
  assert.equal((await runNotices()).emails.length, 1);
  check("an extended closing date gets its own reminder");

  await db.query(
    `INSERT INTO saved_searches (id, user_id, label, query, frequency, created_at, updated_at)
     VALUES ('alerta', $1, 'Todo', '{"abiertas":"1"}', 'diaria', now() - interval '3 days', now() - interval '3 days')`,
    [anaId],
  );
  const matchRun = await runNotices();
  assert.equal(matchRun.emails.length, 1, JSON.stringify(matchRun.data));
  assert.match(matchRun.emails[0].text, /Nuevo para tus alertas/);
  assert.match(matchRun.emails[0].text, /oportunidades\/con-tiempo/);
  assert.equal((await runNotices()).emails.length, 0);
  check("new matches for an alert arrive in the daily email, once");

  // The scenarios above already used up this minute's sign-in codes.
  await db.query("DELETE FROM auth_rate_limit");
  await api("/api/auth/email-otp/send-verification-otp", "POST", {
    email: "berta@example.test",
    type: "sign-in",
  });
  const berta = await api("/api/auth/sign-in/email-otp", "POST", {
    email: "berta@example.test",
    otp: latestCode("berta@example.test"),
  });
  const bertaCookie = sessionCookie(berta.response);
  await api("/api/profile", "GET", undefined, bertaCookie);
  await db.query(
    `INSERT INTO organization_members (organization_slug, user_id, member_role, approved_by)
     SELECT 'fundacion-abierta', id, 'owner', 'test'
     FROM users WHERE email = 'berta@example.test'`,
  );
  const { rows: applicationRows } = await db.query<{ id: string }>(
    "SELECT id FROM applications WHERE user_id = $1",
    [anaId],
  );
  const moveTo = async (status: string) => {
    const before = outbox.length;
    const moved = await api(
      "/api/organization/applications",
      "PATCH",
      {
        applicationId: applicationRows[0].id,
        organizationSlug: "fundacion-abierta",
        status,
      },
      bertaCookie,
    );
    assert.equal(moved.response.status, 200, JSON.stringify(moved.data));
    await new Promise((resolve) => setTimeout(resolve, 400));
    return outbox.slice(before);
  };
  assert.equal((await moveTo("vista")).length, 0);
  const [interview] = await moveTo("entrevista");
  assert.deepEqual(interview.to, [ana]);
  assert.match(interview.subject, /^Pasaste a entrevista: /);
  check("the person hears by email when the organization moves their application");

  const offUrl = new URL(
    reminder.headers?.["List-Unsubscribe"].slice(1, -1) ?? "",
  );
  const forged = new URL(offUrl);
  forged.searchParams.set("t", "x".repeat(43));
  assert.equal((await fetch(forged, { method: "POST" })).status, 400);
  const pageUrl = reminder.text.match(/https?:\S+avisos\/baja\S+/)?.[0] ?? "";
  assert.match(await (await fetch(pageUrl)).text(), /Dejar de recibirlos/);
  const byForm = await fetch(offUrl, {
    method: "POST",
    body: new URLSearchParams({ volver: "1" }),
    redirect: "manual",
  });
  assert.equal(byForm.status, 303);
  assert.equal((await moveTo("oferta")).length, 0);
  await api("/api/avisos", "PATCH", { enabled: true }, anaCookie);
  assert.equal((await moveTo("contactada")).length, 1);
  const oneClick = await fetch(offUrl, {
    method: "POST",
    body: new URLSearchParams({ "List-Unsubscribe": "One-Click" }),
  });
  assert.equal(oneClick.status, 200);
  await db.query("DELETE FROM closing_reminders");
  assert.equal((await runNotices()).emails.length, 0);
  check("the link in every notice turns them off without signing in");

  console.log(
    `${checks} email scenarios passed against the production server.`,
  );
} catch (error) {
  console.error(logs);
  throw error;
} finally {
  server.kill("SIGTERM");
  await new Promise<void>((resolve) => {
    if (server.exitCode !== null) resolve();
    else server.once("exit", () => resolve());
  });
  await new Promise<void>((resolve) => resend.close(() => resolve()));
  await db.end();
  await closeDb();
  await database.stop();
}
