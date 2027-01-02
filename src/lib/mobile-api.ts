import { getLearnerDb } from "@/db/learner-db";
import { oneOrMore } from "@/i18n/one-or-more";
import { findLearnerSession } from "@/lib/family-device";

export function mobileJson(body: unknown, status = 200) {
  return new Response(oneOrMore(JSON.stringify(body)), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function mobileBearer(header: string | null): string | undefined {
  const match = /^Bearer ([A-Za-z0-9_-]{32,256})$/.exec(header ?? "");
  return match?.[1];
}

/**
 * What this build of the app can do, as it says itself (`CAN` in mobile/mobileApi.cjs). "kept": it
 * can go on after an answer without being told right or wrong, and shows the answers at the end. An
 * older build does not send it, and is never given a round that needs it.
 */
export const canKeep = (request: Request) =>
  (request.headers.get("x-wraggies-can") ?? "").split(/[\s,]+/).includes("kept");

/**
 * The signed-in child on the phone. Open in every environment, production included (founder
 * directive, 22 December 2026: one application, mobile and web); the security checks (device and
 * child tokens, family scoping, PIN limits, consent) are the same everywhere.
 */
export async function mobileLearner(request: Request) {
  const token = mobileBearer(request.headers.get("authorization"));
  if (!token) return { ok: false as const, response: mobileJson({ error: "unauthorized" }, 401) };
  const session = await findLearnerSession(getLearnerDb(), token);
  if (!session) return { ok: false as const, response: mobileJson({ error: "unauthorized" }, 401) };
  return { ok: true as const, session: { ...session, keeps: canKeep(request) } };
}
