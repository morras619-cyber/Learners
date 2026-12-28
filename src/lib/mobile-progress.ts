/**
 * GET /api/mobile/v1/progress: My Progress on the phone (LE2.14, #67 gap 10). The website's own
 * page data and words (src/practice/child-progress.ts, src/i18n/child-progress.ts): what the child
 * can do alone, is still learning, and what we do not know yet. No score, no reason, no number.
 * Only with the intelligent homepage switch, and only the signed-in child's own work.
 */
import "@/practice/fair-draw";
import { childTopicName } from "./topic-name";
import { getLearnerDb } from "@/db/learner-db";
import { childProgressMessagesFor } from "@/i18n/child-progress";
import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import { childProgress } from "@/practice/child-progress";
import { restingInProgress } from "@/practice/progress-rests";
import { whatIDid } from "@/practice/what-i-did";

export async function mobileProgress(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome) return mobileJson({ error: "not_available" }, 404);
  const learner = auth.session.learner;
  const w = childProgressMessagesFor(learner.language);
  const db = getLearnerDb();
  const { subjects, showsDraft } = await childProgress(db, learner, { allowDraftContent });
  const resting = await restingInProgress(db, learner, subjects, { allowDraftContent });
  return mobileJson({
    version: 1,
    // What the child did lately (facts about trying); an older app does not show it.
    did: await whatIDid(db, learner, childTopicName(learner), { allowDraftContent }),
    none: subjects.length === 0 ? w.none : null,
    choose: w.choose,
    subjects: subjects.map((s) => ({
      code: s.code,
      name: s.name,
      items: s.items.map((x) => ({
        id: x.id,
        topicId: x.topicId,
        title: childTopicName(learner)(x.title),
        state: x.state,
        says: w[x.state],
        // Said in place of the "Practise" button, as on the website; only while the topic rests.
        ...(resting.has(x.topicId) && { resting: w.resting }),
      })),
      note: s.items.some((x) => x.state === "unknown") ? `${w.unknown}: ${w.unknownWhy}` : null,
    })),
    showsDraft,
  });
}
