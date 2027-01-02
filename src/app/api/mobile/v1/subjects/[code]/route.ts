import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import { mobileSubject } from "@/lib/mobile-curriculum";

const Code = z.string().regex(/^[A-Z0-9_]{2,20}$/);

/** One subject's terms and topics for the signed-in child (the website's subject page). */
export async function GET(request: Request, ctx: RouteContext<"/api/mobile/v1/subjects/[code]">) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const code = Code.safeParse((await ctx.params).code);
  if (!code.success) return mobileJson({ error: "not_found" }, 404);
  const body = await mobileSubject(
    getLearnerDb(),
    auth.session.learner,
    code.data,
    getConfig().allowDraftContent,
    auth.session.deviceId,
    auth.session.keeps,
  );
  return body ? mobileJson(body) : mobileJson({ error: "not_found" }, 404);
}
