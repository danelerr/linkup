import { existsSync } from "node:fs";

// Next.js reads .env.local on its own; tsx scripts do not. Values already set
// in the environment win, so a command can still point at another database.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

// Say it before anything runs: .env.local points at the published site's
// database. `npm run local -- <script>` uses the local one.
if (process.env.DATABASE_URL && !process.env.VERCEL) {
  const { hostname } = new URL(process.env.DATABASE_URL);
  if (hostname !== "127.0.0.1" && hostname !== "localhost")
    console.warn("Atención: este comando usa la base real de LinkUp.\n");
}
