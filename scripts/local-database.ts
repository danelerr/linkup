import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { createConnection } from "node:net";
import { join, resolve } from "node:path";
import EmbeddedPostgres from "embedded-postgres";
import Papa from "papaparse";
import { migrateDatabase } from "../db/migrate";

// LinkUp's database on a developer's machine: the same PostgreSQL version as
// Neon, kept in .data/postgres. Nothing done here reaches the published site.
const port = 54329;
const directory = resolve(".data/postgres");
export const localDatabaseUrl = `postgres://postgres:postgres@127.0.0.1:${port}/linkup`;

/** Variables that keep a command on this machine, whatever .env.local says. */
export const localEnvironment = {
  DATABASE_URL: localDatabaseUrl,
  DATABASE_URL_UNPOOLED: localDatabaseUrl,
  // Without a key nothing is emailed: people sign in with a password.
  RESEND_API_KEY: "",
  CRON_SECRET: "",
};

export function isRunning() {
  return new Promise<boolean>((done) => {
    const socket = createConnection({ port, host: "127.0.0.1" });
    socket.once("connect", () => {
      socket.destroy();
      done(true);
    });
    socket.once("error", () => done(false));
  });
}

/** Starts the local database, creating it the first time. */
export async function startLocalDatabase() {
  if (await isRunning())
    throw new Error(
      `El puerto ${port} ya está en uso. ¿Tienes otro \`npm run dev\` abierto?`,
    );
  mkdirSync(resolve(".data"), { recursive: true });
  const server = new EmbeddedPostgres({
    databaseDir: directory,
    user: "postgres",
    password: "postgres",
    port,
    persistent: true,
    initdbFlags: ["--encoding=UTF8", "--no-locale"],
    onLog: () => {},
  });
  const isNew = !existsSync(join(directory, "PG_VERSION"));
  if (isNew) await server.initialise();
  await server.start();
  if (isNew) await server.createDatabase("linkup");
  await migrateDatabase(localDatabaseUrl);
  return { isNew, stop: () => server.stop() };
}

/**
 * Fills an empty local catalog with the reviewed batches in datos/catalogo,
 * already published, so the pages show real opportunities. The database URL
 * must already be the local one.
 */
export async function loadLocalCatalog() {
  const { closeDb, getPool } = await import("../db/index");
  const { importCatalogRows } = await import("../lib/catalog-import");
  const pool = getPool();
  const count = async () =>
    (
      await pool.query<{ total: number }>(
        "SELECT count(*)::int AS total FROM catalog_opportunities",
      )
    ).rows[0].total;
  try {
    if (await count()) return 0;
    const root = resolve("datos/catalogo");
    const batches = readdirSync(root)
      .filter((name) => /^\d{4}-\d{2}-\d{2}$/.test(name))
      .sort();
    for (const kind of ["startup", "opportunity"] as const)
      for (const batch of batches) {
        const file = join(
          root,
          batch,
          kind === "startup" ? "organizaciones.csv" : "oportunidades.csv",
        );
        if (!existsSync(file)) continue;
        const { data } = Papa.parse<Record<string, unknown>>(
          readFileSync(file, "utf8"),
          { header: true, skipEmptyLines: "greedy" },
        );
        for (const result of await importCatalogRows("system", kind, data))
          if (result.status === "error")
            console.warn(`${file}, fila ${result.row}: ${result.message}`);
      }
    // The record in `data` repeats the status (db/schema.ts).
    await pool.query(
      `UPDATE catalog_organizations
       SET status = 'published', data = jsonb_set(data, '{status}', '"published"')`,
    );
    await pool.query(
      `UPDATE catalog_opportunities
       SET status = 'published', published_at = now(),
         data = data || jsonb_build_object('status', 'published', 'publishedAt', now())`,
    );
    return await count();
  } finally {
    await closeDb();
  }
}
