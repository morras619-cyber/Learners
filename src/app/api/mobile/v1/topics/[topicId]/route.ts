import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import { mobileTopic } from "@/lib/mobile-curriculum";

/** One topic's objectives and activities for the signed-in child (the website's topic page). */
export async function GET(request: Request, ctx: RouteContext<"/api/mobile/v1/topics/[topicId]">) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const topicId = z.uuid().safeParse((await ctx.params).topicId);
  if (!topicId.success) return mobileJson({ error: "not_found" }, 404);
  const body = await mobileTopic(
    getLearnerDb(),
    auth.session.learner,
    topicId.data,
    getConfig().allowDraftContent,
    auth.session,
  );
  return body ? mobileJson(body) : mobileJson({ error: "not_found" }, 404);
}
