/**
 * Practice-test answers beside the Brain (LE1.05, LE4.03; question 361). COMPARE ONLY.
 *
 * Practice tests have their own evidence today; the Brain does not read them. Whether it should,
 * and which answers would count, is a teacher's and the founder's decision. This report gives
 * them facts to decide with: for each topic, what the child's own test answers were and what the
 * Brain says about the same topic. It writes nothing, no screen calls it, no decision reads it,
 * and it holds no threshold: only "every answer right" and "at least one wrong" are named.
 *
 * What it cannot say: a test question names a topic, not one of the Brain's skills, and a test
 * mixes topics and has a clock. So a difference is a reason to look, never a cause.
 */
import type { Db } from "@/db/client";
import { correctedInTests } from "@/evidence/corrections";
import { repeatedInTests } from "@/exams/own-work";
import { todayInSA } from "@/lib/calendar";
import { getChild } from "@/lib/learners";
import { brainStudyNeed } from "@/practice/brain-states";

export type TestBesideBrain = {
  topicId: string;
  /** The child's own marked answers to questions they had not met before. */
  right: number;
  wrong: number;
  /** On how many different days those answers were given. */
  days: number;
  /** Not counted above: still waiting for the parent, or met before the test. */
  waiting: number;
  metBefore: number;
  /** What the Brain says, or null where it does not know the topic. */
  brain: "difficult" | "in_progress" | "strong" | null;
  /**
   * "test_lower": something was wrong in a test where the Brain says the child can do every skill
   * alone. "test_higher": all right in a test where the Brain sees a difficulty. "no_brain": the
   * Brain has nothing on the topic, so the test is all there is. Null: nothing to compare, or no
   * clear difference.
   */
  difference: "test_lower" | "test_higher" | "no_brain" | null;
};

/** Only the parent's own child (`getChild` throws otherwise). */
export async function testAnswersBesideBrain(
  db: Db,
  parentId: string,
  childId: string,
  opts: { allowDraftContent: boolean; now?: Date },
): Promise<TestBesideBrain[]> {
  const child = await getChild(db, parentId, childId);
  const tests = await db.practiceTest.findMany({
    where: { learnerProfileId: child.id, completedAt: { not: null } },
    select: {
      id: true,
      answers: {
        select: {
          questionIndex: true,
          topicId: true,
          isCorrect: true,
          markedBy: true,
          answeredAt: true,
        },
      },
    },
  });
  const ids = tests.map((t) => t.id);
  const [met, corrected] = await Promise.all([
    repeatedInTests(db, child.id, ids),
    correctedInTests(db, child.id, ids),
  ]);
  const byTopic = new Map<string, TestBesideBrain & { on: Set<string> }>();
  for (const t of tests)
    for (const a of t.answers) {
      // The question had a mistake: its mark says nothing about the child (#117, WP01).
      if (corrected.get(t.id)?.mark.has(a.questionIndex)) continue;
      const row = byTopic.get(a.topicId) ?? {
        topicId: a.topicId,
        right: 0,
        wrong: 0,
        days: 0,
        waiting: 0,
        metBefore: 0,
        brain: null,
        difference: null,
        on: new Set<string>(),
      };
      byTopic.set(a.topicId, row);
      if (a.markedBy === "waiting") row.waiting++;
      else if (met.get(t.id)?.has(a.questionIndex)) row.metBefore++;
      else {
        if (a.isCorrect) row.right++;
        else row.wrong++;
        row.on.add(todayInSA(a.answeredAt));
      }
    }
  const brain = await brainStudyNeed(db, child, [...byTopic.keys()], opts);
  return [...byTopic.values()].map(({ on, ...row }) => {
    const says = brain.get(row.topicId)?.evidence ?? null;
    const counted = row.right + row.wrong > 0;
    return {
      ...row,
      days: on.size,
      brain: says,
      difference: !counted
        ? null
        : says === null
          ? "no_brain"
          : says === "strong" && row.wrong > 0
            ? "test_lower"
            : says === "difficult" && row.wrong === 0
              ? "test_higher"
              : null,
    };
  });
}
