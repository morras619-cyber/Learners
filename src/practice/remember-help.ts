/**
 * The memory challenge a week or more after help: did what was explained stay? Its size, its day and
 * the parts of the topic it asks are the challenge's own (activities.ts). Only this is added: where a
 * lesson was opened about one kind of question, that part is asked with a question of that kind, not
 * with any question of the part. Its answers are recorded as always; nothing is concluded here.
 */
import "@/practice/fair-draw";
import type { Db } from "@/db/client";
import type { Learner } from "@/diagnosis/checkup";
import { startMemory } from "./activities";
import { helpRounds } from "./help-round";
import { askedSkill } from "./lesson-first";
import type { PracticeQuestion } from "./session";

/** The questions about what this child's last opened lesson on each part explained, new to them. */
export async function aboutTheHelp(
  db: Db,
  learner: Learner,
  questions: readonly PracticeQuestion[],
): Promise<ReadonlySet<string>> {
  const none = new Set<string>();
  if (questions.length === 0) return none;
  const topics = new Set(questions.map((q) => q.objective.topicId));
  const byId = new Map(questions.map((q) => [q.id, q]));
  // Oldest first, so the last lesson on a part is the one that stays.
  const taught = new Map<string, PracticeQuestion>();
  for (const r of await helpRounds(db, learner.id)) {
    const first = topics.has(r.topicId) && r.opened && r.first && byId.get(r.first);
    if (first) taught.set(first.objectiveId, first);
  }
  if (taught.size === 0) return none;
  const { subject } = await db.topic.findUniqueOrThrow({
    where: { id: questions[0].objective.topicId },
    select: { subject: { select: { code: true } } },
  });
  const kind = (q: PracticeQuestion) => askedSkill(q, subject.code, learner);
  const same = questions.filter((q) => {
    const first = taught.get(q.objectiveId);
    const about = first && kind(first);
    return !!about && kind(q) === about;
  });
  // A sum made by code gets new numbers; a hand-written question the child had is no new question.
  const had = await db.attempt.findMany({
    where: {
      learnerProfileId: learner.id,
      questionId: { in: same.filter((q) => !q.templateKey).map((q) => q.id) },
    },
    select: { questionId: true },
  });
  const known = new Set(had.map((a) => a.questionId));
  return new Set(same.map((q) => q.id).filter((id) => !known.has(id)));
}

/** The memory challenge (activities.ts), which also looks back at what was explained. */
export const startMemoryCheck = (
  db: Db,
  learner: Parameters<typeof startMemory>[1],
  on: Parameters<typeof startMemory>[2],
  opts: Parameters<typeof startMemory>[3],
) =>
  startMemory(db, learner, on, {
    ...opts,
    first: (questions) => aboutTheHelp(db, learner, questions),
  });
