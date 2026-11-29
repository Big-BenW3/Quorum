import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": r("./src"),
      // `server-only` throws outside React Server Components; tests run the same code in plain Node.
      "server-only": r("./tests/helpers/empty.ts"),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    setupFiles: ["tests/helpers/setup.ts"],
    globalSetup: ["tests/global-setup.ts"],
    pool: "forks", // one process (and one temporary database) per test file
    testTimeout: 30_000,
    hookTimeout: 30_000,
    // Stopping the embedded PostgreSQL (globalSetup teardown) can take a while on Windows.
    teardownTimeout: 60_000,
  },
});
