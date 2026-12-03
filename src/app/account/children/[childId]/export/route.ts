/**
 * Download one child's data as a JSON file. POST only (from the button on the progress page),
 * from our own site only, for the signed-in parent's own child only, and rate-limited.
 */
import type { NextRequest } from "next/server";
import { getDb } from "@/db/client";
import { exportChildData } from "@/lib/child-data";
import { getConfig } from "@/lib/config";
import { hasCurrentConsent } from "@/lib/consent";
import { ChildNotFoundError } from "@/lib/learners";
import { hitRateLimit, LIMITS } from "@/lib/rate-limit";
import { getParentSession } from "@/lib/session";

export async function POST(
  request: NextRequest,
  ctx: RouteContext<"/account/children/[childId]/export">,
) {
  // Only our own pages may ask for a download (protects against other sites submitting forms).
  if (request.headers.get("origin") !== new URL(getConfig().appUrl).origin) {
    return new Response("Forbidden", { status: 403 });
  }
  const db = getDb();
  const parent = await getParentSession();
  if (!parent || !(await hasCurrentConsent(db, parent.userId))) {
    return Response.redirect(new URL("/login", getConfig().appUrl), 303);
  }
  if (!(await hitRateLimit(db, `export:${parent.userId}`, LIMITS.exportPerParent))) {
    return new Response("Too many downloads. Please try again in an hour.", { status: 429 });
  }
  const { childId } = await ctx.params;
  try {
    const data = await exportChildData(db, parent.userId, childId);
    const date = data.exportedAt.slice(0, 10);
    const safeName = data.profile.nickname.replace(/[^A-Za-z-]/g, "") || "child";
    return new Response(JSON.stringify(data, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="learners-${safeName}-${date}.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    if (e instanceof ChildNotFoundError) return new Response("Not found", { status: 404 });
    throw e;
  }
}
