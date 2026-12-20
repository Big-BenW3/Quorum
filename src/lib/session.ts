import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/server/auth";
import { logger } from "@/server/log";

export async function currentUser() {
  try {
    return await getSessionUser(await headers());
  } catch (e) {
    // The session probe on public pages (sign-in/up) must never 500 them: a broken
    // or unreachable auth/DB config reads as "signed out". Protected pages still
    // fail closed, because requireUser only proceeds on a non-null user.
    logger.warn("session.probe_failed", { error: e instanceof Error ? e.name : "unknown" });
    return null;
  }
}
/** For pages: send signed-out visitors to sign-in and bring them back afterwards. */
export async function requireUser(next?: string) {
  const user = await currentUser();
  if (!user) redirect(`/sign-in${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  return user;
}
/** Only same-site relative paths are accepted as redirect targets. */
export const safeNext = (n: string | string[] | undefined) => (typeof n === "string" && /^\/(?!\/)[A-Za-z0-9/_\-?=&%.]*$/.test(n) ? n : "/app");
