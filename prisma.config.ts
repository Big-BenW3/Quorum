import { defineConfig } from "prisma/config";

// The URL is only needed by `prisma migrate` / `db push`. `prisma generate` does not read it.
// On Neon, DATABASE_URL is the pooled connection the app uses; migrations need the DIRECT (non-pooled) URL.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL,
    // Only for `prisma migrate diff --from-migrations`, which replays the migrations into a
    // throw-away database: set SHADOW_DATABASE_URL to a connection Prisma can CREATE DATABASE on
    // that is NOT the main database. Left unset, no shadow is configured (deploy/dev don't use one).
    ...(process.env.SHADOW_DATABASE_URL ? { shadowDatabaseUrl: process.env.SHADOW_DATABASE_URL } : {}),
  },
});
