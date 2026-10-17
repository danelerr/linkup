import "./scripts/env";
import { defineConfig } from "drizzle-kit";

// `npm run db:generate` writes migrations to drizzle/; `npm run db:migrate`
// applies them. `npm run db:studio` opens the database in DATABASE_URL
// (.env.local points at production) to browse and edit it.
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

export default defineConfig({
  out: "./drizzle",
  schema: "./db/schema.ts",
  dialect: "postgresql",
  ...(url && { dbCredentials: { url } }),
});
