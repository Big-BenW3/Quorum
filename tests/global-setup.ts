/**
 * Vitest globalSetup: starts one local PostgreSQL instance for the whole test run and hands its
 * address to the per-file setup via node_modules/.cache/quorum-test-pg.json. Real PostgreSQL
 * semantics (compare-and-swap ordering, unique constraints, triggers) against a database that is
 * local, fast and hermetic — no network dependency and no shared remote state.
 *
 * Set TEST_DATABASE_URL in the environment to run the suite against a server of your own instead
 * (e.g. Neon) — then this file starts nothing and just records that URL.
 *
 * The server is spawned directly with stdio pointing at a log file rather than using
 * EmbeddedPostgres.start(): that library pipes the server's stderr into this process, and those
 * open handles keep vitest's vite servers from closing after the run.
 */
import { execSync, spawn } from "node:child_process";
import { createServer } from "node:net";
import { existsSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import EmbeddedPostgres from "embedded-postgres";
import pg from "pg";

const cacheDir = join(process.cwd(), "node_modules/.cache");
const handshake = join(cacheDir, "quorum-test-pg.json");
const pidRegistry = join(cacheDir, "quorum-test-pg-pids.json");
const PLATFORM_DIRS: Record<string, string> = {
  "win32-x64": "windows-x64",
  "linux-x64": "linux-x64",
  "linux-arm64": "linux-arm64",
  "darwin-x64": "darwin-x64",
  "darwin-arm64": "darwin-arm64",
};

/** Kill servers left behind by runs that were terminated before their teardown (e.g. Ctrl-C). */
function reapStaleServers() {
  let pids: number[] = [];
  try { pids = JSON.parse(readFileSync(pidRegistry, "utf8")) as number[]; } catch { return; }
  for (const pid of pids) {
    try { execSync(process.platform === "win32" ? `taskkill /pid ${pid} /f /t` : `kill -9 ${pid}`, { stdio: "ignore" }); } catch { /* already gone */ }
  }
  try { rmSync(pidRegistry, { force: true }); } catch { /* nothing to clean */ }
}

function rememberPid(pid: number) {
  let pids: number[] = [];
  try { pids = JSON.parse(readFileSync(pidRegistry, "utf8")) as number[]; } catch { /* first run */ }
  pids.push(pid);
  writeFileSync(pidRegistry, JSON.stringify(pids), "utf8");
}

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.once("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address() as { port: number };
      srv.close(() => resolve(port));
    });
  });
}

export async function setup() {
  reapStaleServers();

  const override = process.env.TEST_DATABASE_URL;
  if (override) {
    writeFileSync(handshake, JSON.stringify({ url: override, owned: false }), "utf8");
    return;
  }

  const dataDir = mkdtempSync(join(tmpdir(), "quorum-pg-"));
  const port = await freePort();
  const cluster = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: "postgres",
    password: "postgres",
    port,
    persistent: false,
  });
  await cluster.initialise();

  const platformDir = PLATFORM_DIRS[`${process.platform}-${process.arch}`];
  const binDir = join(process.cwd(), "node_modules/@embedded-postgres", platformDir, "native", "bin");
  const postgresBin = join(binDir, process.platform === "win32" ? "postgres.exe" : "postgres");
  if (!existsSync(postgresBin)) {
    await removeDirWithRetry(dataDir);
    throw new Error(`Postgres binaries not found at ${binDir}. Run npm install for this platform.`);
  }

  // stdio goes to a log file: diagnostics without holding pipes open in this process.
  const logFile = join(dataDir, "server.log");
  const logFd = openSync(logFile, "w");
  const child = spawn(postgresBin, ["-D", dataDir, "-p", String(port)], {
    stdio: ["ignore", logFd, logFd],
    env: { ...process.env, LC_MESSAGES: process.platform === "win32" ? "C" : "C.UTF-8" },
  });

  const probeConfig = { user: "postgres", password: "postgres", host: "127.0.0.1", port, database: "postgres" };
  let ready = false;
  let lastError = "";
  for (let attempt = 0; attempt < 150 && !ready; attempt++) {
    // A fresh client per attempt: a pg Client that failed to connect cannot be reused.
    const probe = new pg.Client(probeConfig);
    try { await probe.connect(); await probe.end(); ready = true; } catch (e) { lastError = (e as Error).message; try { await probe.end(); } catch { /* never connected */ } await new Promise((r) => setTimeout(r, 200)); }
  }
  if (!ready) {
    try { execSync(process.platform === "win32" ? `taskkill /pid ${child.pid} /f /t` : `kill -9 ${child.pid}`, { stdio: "ignore" }); } catch { /* already gone */ }
    await removeDirWithRetry(dataDir);
    throw new Error(`The local test PostgreSQL did not become ready (last probe error: ${lastError}).`);
  }

  rememberPid(child.pid!);
  writeFileSync(
    handshake,
    JSON.stringify({ url: `postgres://postgres:postgres@127.0.0.1:${port}/postgres`, owned: true, dataDir, pid: child.pid }),
    "utf8",
  );
}

/** Windows keeps the data directory locked for a moment after the server dies; retry briefly. */
async function removeDirWithRetry(dir: string) {
  for (let attempt = 0; attempt < 10; attempt++) {
    try { rmSync(dir, { recursive: true, force: true }); return; } catch { await new Promise((r) => setTimeout(r, 300)); }
  }
}

export async function teardown() {
  let owned = false, dataDir: string | undefined, pid: number | undefined;
  try {
    const d = JSON.parse(readFileSync(handshake, "utf8")) as { owned?: boolean; dataDir?: string; pid?: number };
    owned = d.owned === true;
    dataDir = d.dataDir;
    pid = d.pid;
  } catch { /* never started */ }
  try { rmSync(handshake, { force: true }); } catch { /* nothing to clean */ }
  if (!owned) return;

  try {
    if (pid) {
      if (process.platform === "win32") execSync(`taskkill /pid ${pid} /f /t`, { stdio: "ignore" });
      else process.kill(pid, "SIGINT");
    }
  } catch { /* already gone */ }
  if (dataDir) await removeDirWithRetry(dataDir);
}