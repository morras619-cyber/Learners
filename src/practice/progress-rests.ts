/**
 * My Progress, website and phone: the topics the Brain rests today, so a resting piece of work says
 * so instead of inviting the child to practise it. The rests are the challenges' own
 * (challengeRests); no rule is added, and why it rests is never said.
 */
import type { Db } from "@/db/client";
import { challengeRests } from "@/learning/planner/practice-rests";

export async function restingInProgress(
  db: Db,
  learner: Parameters<typeof challengeRests>[1],
  subjects: readonly { code: string }[],
  opts: { allowDraftContent: boolean },
): Promise<ReadonlySet<string>> {
  const all = await Promise.all(
    subjects.map((s) => challengeRests(db, learner, { subjectCode: s.code }, opts)),
  );
  return new Set(all.flatMap((r) => [...r.resting]));
}
