import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "@/generated/prisma/client";
import { env, isProduction } from "@/server/env";
import { configError } from "@/server/errors";

/**
 * Database access. PostgreSQL (Neon or any PostgreSQL) through the `pg` driver adapter.
 *
 * DATABASE_URL should be the POOLED connection (serverless-friendly); DIRECT_URL (non-pooled)
 * is only used by `prisma migrate` — see prisma.config.ts and docs/deployment.md.
 *
 * SQLite (the previous local-only wiring, `file:` URLs) is gone; the append-only guards are
 * triggers that ship with the Postgres migrations (prisma/postgres/append-only.sql).
 */

export type Db = PrismaClient;
export type Tx = Prisma.TransactionClient;
export type DbLike = Db | Tx;

const g = globalThis as unknown as { __quorumPrisma?: PrismaClient };

function create(): PrismaClient {
  const url = env().DATABASE_URL;
  if (!/^postgres(ql)?:\/\//.test(url)) {
    throw configError(
      isProduction()
        ? "DATABASE_URL must be a postgresql:// connection string in production."
        : "Only PostgreSQL is wired into this build. Set DATABASE_URL to a postgresql:// connection (see .env.local / docs/deployment.md).",
    );
  }
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }), log: ["warn", "error"] });
}

export const db: Db = new Proxy({} as PrismaClient, {
  get(_t, prop) {
    g.__quorumPrisma ??= create();
    return Reflect.get(g.__quorumPrisma, prop);
  },
});

export async function disconnectForTests() {
  await g.__quorumPrisma?.$disconnect();
  g.__quorumPrisma = undefined;
}

export function isUniqueViolation(e: unknown): boolean {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}

/**
 * PostgreSQL reports transaction/deadlock conflicts as P2034 (and serialization failures as
 * P40001); both are safe to retry by the callers' compare-and-swap loops.
 */
export function isRetryable(e: unknown): boolean {
  if (e instanceof Prisma.PrismaClientKnownRequestError) return e.code === "P2034" || e.code === "P1008" || e.code === "P40001";
  const code = (e as { code?: string } | null)?.code;
  return code === "40P01" || code === "40001"; // raw pg: deadlock_detected / serialization_failure
}

export { Prisma };