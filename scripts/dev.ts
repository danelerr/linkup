import { spawn } from "node:child_process";
import {
  loadLocalCatalog,
  localEnvironment,
  startLocalDatabase,
} from "./local-database";

// `npm run dev`: LinkUp on this machine with its own database. The published
// site's database is only reached with `npm run dev:real`.
Object.assign(process.env, localEnvironment);
const args = process.argv.slice(2);
const portAt = args.findIndex((value) => value === "--port" || value === "-p");
const port = portAt === -1 ? "3000" : args[portAt + 1];

const database = await startLocalDatabase();
const loaded = await loadLocalCatalog();
if (loaded) console.log(`Catálogo de prueba: ${loaded} oportunidades.`);
console.log("Base local en .data/postgres. La página publicada no se toca.\n");

const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1", ...args],
  {
    env: { ...process.env, BETTER_AUTH_URL: `http://localhost:${port}` },
    stdio: "inherit",
  },
);
// Ctrl+C reaches Next.js too: wait for it, then stop the database.
for (const signal of ["SIGINT", "SIGTERM"] as const)
  process.on(signal, () => server.kill(signal));
server.once("exit", async (code) => {
  await database.stop();
  process.exit(code ?? 0);
});
