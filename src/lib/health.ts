/**
 * The health check behind /api/health, for an uptime checker (docs/operations.md). It answers
 * whether the app is running and can reach its database, with one cheap query (SELECT 1) and a
 * short time limit. The reply never contains secrets, addresses, error details or personal data.
 */
import type { Db } from "@/db/client";
import { logServerError } from "./server-log";

export type Health = { status: "ok" | "error"; database: "ok" | "unreachable" };

export const DB_TIMEOUT_MS = 2000;

export async function checkHealth(db: Pick<Db, "$queryRaw">, timeoutMs = DB_TIMEOUT_MS) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      db.$queryRaw`SELECT 1`,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("database check timed out")), timeoutMs);
      }),
    ]);
    return { status: "ok", database: "ok" } satisfies Health;
  } catch (err) {
    logServerError(err, { event: "health_check_failed", route: "/api/health" });
    return { status: "error", database: "unreachable" } satisfies Health;
  } finally {
    clearTimeout(timer);
  }
}
