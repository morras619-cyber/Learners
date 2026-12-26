import { connection } from "next/server";
import { getDb } from "@/db/client";
import { checkHealth } from "@/lib/health";

/**
 * Health check for tests, the hosting platform and a free uptime checker (docs/operations.md).
 * 200 {"status":"ok","database":"ok"} when the app can reach its database; otherwise 503.
 */
export async function GET() {
  await connection(); // checked on every request, never prerendered or cached
  const health = await checkHealth(getDb());
  return Response.json(health, {
    status: health.status === "ok" ? 200 : 503,
    headers: { "cache-control": "no-store" },
  });
}
