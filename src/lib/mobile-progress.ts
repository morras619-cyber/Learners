/**
 * GET /api/mobile/v1/progress: My Progress on the phone (LE2.14, #67 gap 10). The website's own
 * page data and words (src/practice/child-progress.ts, src/i18n/child-progress.ts): what the child
 * can do alone, is still learning, and what we do not know yet. No score, no reason, no number.
 * Only with the intelligent homepage switch, and only the signed-in child's own work.
 */
import { displayTitle } from "@/components/kids/title";
import { getDb } from "@/db/client";
import { childProgressMessagesFor } from "@/i18n/child-progress";
import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import { childProgress } from "@/practice/child-progress";

export async function mobileProgress(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome) return mobileJson({ error: "not_available" }, 404);
  const learner = auth.session.learner;
  const w = childProgressMessagesFor(learner.language);
  const { subjects, showsDraft } = await childProgress(getDb(), learner, { allowDraftContent });
  return mobileJson({
    version: 1,
    none: subjects.length === 0 ? w.none : null,
    subjects: subjects.map((s) => ({
      code: s.code,
      name: s.name,
      items: s.items.map((x) => ({
        id: x.id,
        topicId: x.topicId,
        title: displayTitle(x.title),
        state: x.state,
        says: w[x.state],
      })),
      note: s.items.some((x) => x.state === "unknown") ? `${w.unknown}: ${w.unknownWhy}` : null,
    })),
    showsDraft,
  });
}
