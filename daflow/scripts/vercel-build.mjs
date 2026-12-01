/**
 * Vercel build: migrate → (optional) demo data → next build.
 * Vercel runs `npm run vercel-build` automatically when the script exists.
 *
 *  - Migrations use a direct (unpooled) connection when one is provided — the Vercel × Neon
 *    integration sets DATABASE_URL_UNPOOLED; otherwise DATABASE_URL is used.
 *  - SEED_DEMO=true loads the demo merchant (demo@daflow.sa) with 3 months of data on every deploy.
 */
import { execSync } from "node:child_process";

const run = (cmd, env = {}) => execSync(cmd, { stdio: "inherit", env: { ...process.env, ...env } });
const direct = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL;

for (const name of ["AUTH_SECRET", "ENCRYPTION_KEY"]) {
  if (!process.env[name]) { console.error(`✖ ${name} is not set — add it in Vercel › Settings › Environment Variables`); process.exit(1); }
}
if (!direct) { console.error("✖ DATABASE_URL is not set — connect a Postgres database (e.g. Neon) to the project"); process.exit(1); }

run("npx prisma migrate deploy", { DATABASE_URL: direct });
if (process.env.SEED_DEMO === "true") run("npx tsx prisma/seed.ts", { DATABASE_URL: direct });
run("npx next build");
