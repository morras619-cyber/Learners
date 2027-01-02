/**
 * With how many questions would today's check-up start? Only so that the home board says what is
 * true ("One question first", not "A few questions"). Counted from the same content and the same
 * sizes as startCheckup, which alone decides; a wrong answer may still add a follow-up question.
 * Read-only. Null: not known, so nothing is claimed.
 */
import type { Db } from "@/db/client";
import {
  askNow,
  laterRecheckStatus,
  LOOK_BACK_QUESTIONS,
  QUESTIONS_PER_SKILL,
  topicContent,
} from "@/diagnosis/checkup";
import { questionsLeftToday } from "@/learning/engine/daily-limit";
import { checkupFocus } from "@/learning/tutor";

export async function checkupSize(
  db: Db,
  learner: Parameters<typeof checkupFocus>[1],
  topicId: string,
  opts: { allowDraftContent: boolean; now?: Date },
): Promise<number | null> {
  const content = await topicContent(db, learner, topicId, opts.allowDraftContent);
  if (!content) return null;
  const now = opts.now ?? new Date();
  const ids = content.skills.map((s) => s.id);
  // A re-check a week after learning is mixed in: then it is not counted out here.
  if (askNow(await laterRecheckStatus(db, learner.id, ids, now), now).length > 0) return null;
  const usable = content.skills.map((s) => ({
    id: s.id,
    kind: s.kind,
    questions: s.items.filter((i) => i.use === "practice").length,
  }));
  const focus = await checkupFocus(db, learner, topicId, opts);
  const back = usable.filter((s) => focus.includes(s.id) && s.questions > 0);
  const [skills, each] = back.length
    ? [back, LOOK_BACK_QUESTIONS]
    : [usable.filter((s) => s.kind === "target"), QUESTIONS_PER_SKILL];
  const count = skills.reduce((n, s) => n + Math.min(each, s.questions), 0);
  const left = await questionsLeftToday(db, learner.id, now);
  return left === null ? count : Math.min(count, left);
}
