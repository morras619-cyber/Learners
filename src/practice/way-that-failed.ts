/**
 * "Show me how" when the first explanation did not help (founder directive, 26 December 2026, gap
 * 3): the child saw the first way for this kind of question in this round and then got one of that
 * kind wrong. The lesson then starts with the second, different way; the first is the other button.
 * Opening a lesson again, by itself, says nothing about it: then the first way stays first. A kind
 * without an honest second way keeps the one it has. This module only reads.
 */
import type { Db } from "@/db/client";

/** Where in the round: the child's first try, the try again, the new question after help. */
const at = (index: number, step: "first" | "again" | "twin") =>
  index * 3 + ["first", "again", "twin"].indexOf(step);

export async function firstWayFailed(
  db: Db,
  learnerId: string,
  sessionId: string,
  plan: { exampleBefore?: number[] },
  /** Is the question at this place of the round of the kind the child is asking about? */
  sameKind: (index: number) => boolean,
): Promise<boolean> {
  const [attempts, tries] = await Promise.all([
    db.attempt.findMany({
      where: { practiceSessionId: sessionId, learnerProfileId: learnerId, isCorrect: false },
      select: { questionIndex: true },
    }),
    db.helpTry.findMany({
      where: { learnerProfileId: learnerId, attempt: { practiceSessionId: sessionId } },
      select: {
        step: true,
        help: true,
        isCorrect: true,
        gaveUp: true,
        attempt: { select: { questionIndex: true } },
      },
    }),
  ]);
  const seen = [
    ...(plan.exampleBefore ?? []).filter(sameKind).map((i) => at(i, "first")),
    ...tries
      .filter((t) => t.help === "example" && sameKind(t.attempt.questionIndex))
      .map((t) => at(t.attempt.questionIndex, t.step)),
  ];
  // "Show me the answer" is not a wrong answer.
  const wrong = [
    ...attempts.filter((a) => sameKind(a.questionIndex)).map((a) => at(a.questionIndex, "first")),
    ...tries
      .filter((t) => !t.isCorrect && !t.gaveUp && sameKind(t.attempt.questionIndex))
      .map((t) => at(t.attempt.questionIndex, t.step)),
  ];
  return seen.length > 0 && Math.max(...wrong, -1) >= Math.min(...seen);
}

/** The second way first, where there is one. */
export function secondWayFirst<S, L extends { steps: S[]; another?: S[] }>(lesson: L): L {
  if (!lesson.another?.length) return lesson;
  return { ...lesson, steps: lesson.another, another: lesson.steps };
}
