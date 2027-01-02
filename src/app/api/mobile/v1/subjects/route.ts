import { getLearnerDb } from "@/db/learner-db";
import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import { mobileSubjects } from "@/lib/mobile-curriculum";

/** The signed-in child's subjects (the same list as the website's home page). */
export async function GET(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  return mobileJson(
    await mobileSubjects(getLearnerDb(), auth.session.learner, getConfig().allowDraftContent),
  );
}
