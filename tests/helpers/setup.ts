/**
 * Runs before every test file (`pool: "forks"` — one process per file). Gives each file its own
 * throw-away PostgreSQL database, applies the real migrations (including the append-only
 * triggers), and points Prisma at it.
 *
 * The server comes from tests/global-setup.ts: a local embedded PostgreSQL for hermetic, fast
 * runs by default. Set TEST_DATABASE_URL in the environment to run the suite against a server of
 * your own (e.g. Neon) instead — then that role must be allowed CREATE/DROP DATABASE.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import pg from "pg";
import { afterAll } from "vitest";
import { disconnectForTests } from "@/server/db";

for (const f of [".env.local", ".env"]) { try { process.loadEnvFile(f); } catch { /* env is provided by the runner */ } }

const handshake = join(process.cwd(), "node_modules/.cache/quorum-test-pg.json");
let base = process.env.TEST_DATABASE_URL;
if (!base && existsSync(handshake)) {
  try { base = (JSON.parse(readFileSync(handshake, "utf8")) as { url?: string }).url; } catch { /* fall through to the error */ }
}
if (!base) {
  console.error(
    "No test PostgreSQL server available: the local handshake file is missing and TEST_DATABASE_URL is unset.\n" +
      "Run the suite through `npm test` (globalSetup starts the local instance), or set TEST_DATABASE_URL.",
  );
  process.exit(1);
}

// One database per test file: derived from the pool id so parallel files never share a database,
// and stable enough that reruns recycle it instead of accumulating.
const tag = (process.env.VITEST_POOL_ID ?? String(process.pid)).replace(/[^a-z0-9]/gi, "").slice(0, 12) || "x";
const dbName = `quorum_test_${tag}`;

const url = new URL(base);
// The Prisma pg driver adapter does not default a missing port: it must be explicit.
if (!url.port) url.port = "5432";
url.pathname = `/${dbName}`;
const testUrl = url.toString();

const admin = new pg.Client({ connectionString: base });
await admin.connect();
await admin.query(`DROP DATABASE IF EXISTS "${dbName}" WITH (FORCE)`);
await admin.query(`CREATE DATABASE "${dbName}"`);
await admin.end();

// Apply the real migrations in-process (one statement batch each — the dollar-quoted trigger
// function included). A throw-away database does not need Prisma's migration journal.
const fileDb = new pg.Client({ connectionString: testUrl });
await fileDb.connect();
const dir = resolve(process.cwd(), "prisma/migrations");
for (const name of readdirSync(dir).filter((n) => statSync(join(dir, n)).isDirectory()).sort()) {
  await fileDb.query(readFileSync(join(dir, name, "migration.sql"), "utf8"));
}
await fileDb.end();

Object.assign(process.env, {
  NODE_ENV: "test",
  APP_URL: "http://localhost:3000",
  DATABASE_URL: testUrl,
  BETTER_AUTH_SECRET: "test-auth-secret-0123456789abcdef0123456789",
  APP_SECRET: "test-app-secret-fedcba9876543210fedcba9876543210",
  CRON_SECRET: "test-cron-secret-0123456789",
  RATE_LIMIT_DRIVER: "memory",
  STORAGE_DRIVER: "local",
  STORAGE_LOCAL_DIR: join(tmpdir(), "quorum-test-uploads", tag),
  JOB_DRIVER: "inline",
  OCR_DRIVER: "none",
  MAIL_DRIVER: "none",
});

// Close this file's Prisma connection pool so the worker can exit cleanly.
afterAll(async () => { await disconnectForTests(); });