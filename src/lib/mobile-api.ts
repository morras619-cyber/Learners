import { getConfig } from "@/lib/config";
import { getDb } from "@/db/client";
import { findLearnerSession } from "@/lib/family-device";

export function mobileJson(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}

export function mobileBearer(header: string | null): string | undefined {
  const match = /^Bearer ([A-Za-z0-9_-]{32,256})$/.exec(header ?? "");
  return match?.[1];
}

export async function mobileLearner(request: Request) {
  const cfg = getConfig();
  if (cfg.isProduction)
    return { ok: false as const, response: mobileJson({ error: "not_found" }, 404) };
  const token = mobileBearer(request.headers.get("authorization"));
  if (!token) return { ok: false as const, response: mobileJson({ error: "unauthorized" }, 401) };
  const session = await findLearnerSession(getDb(), token);
  if (!session) return { ok: false as const, response: mobileJson({ error: "unauthorized" }, 401) };
  return { ok: true as const, session };
}
