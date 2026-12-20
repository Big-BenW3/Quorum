#!/usr/bin/env node
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

// Applies prisma/migrations/*/migration.sql to the configured database.
//   node scripts/migrate.mjs            apply pending migrations (delegates to `prisma migrate deploy`)
//   node scripts/migrate.mjs --reset    not supported: reset your development database by hand
//
// PostgreSQL only: the connection comes from DIRECT_URL (preferred, non-pooled — migrations and
// advisory locks do not work through a transaction pooler) or DATABASE_URL. Set it in .env.local.
// SQLite support was removed when the app moved to Neon; see docs/deployment.md.

for (const f of [".env.local", ".env"]) {
  if (existsSync(f)) {
    try { process.loadEnvFile(f); } catch {}
  }
}

const url = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (process.argv.includes("--reset")) {
  console.error("The --reset shortcut relied on the local SQLite file and was removed with it. Drop and recreate your development database by hand (Neon: a branch makes this cheap), then run: npm run db:seed");
  process.exit(1);
}

if (!url) {
  console.error("Set DATABASE_URL (and DIRECT_URL for migrations) in .env.local.");
  process.exit(1);
}
if (url.startsWith("file:")) {
  console.error("SQLite is no longer supported. Point DATABASE_URL at a postgresql:// connection (docs/deployment.md).");
  process.exit(1);
}

const r = spawnSync("npx", ["prisma", "migrate", "deploy"], { stdio: "inherit", env: process.env, shell: true });
process.exit(r.status ?? 1);