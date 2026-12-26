/**
 * What the planner counts as the child's OWN work: the one place for it, so that the shared rule of
 * the evidence branch (src/evidence/child.ts) can take its place here without touching the planner.
 * Until then: no hint and no example (independent-answer.ts), and never an answer from a help round.
 * A help round opens with its lesson, so it can say whether that way helped, but not that the child
 * can do it alone.
 */
import type { Db } from "@/db/client";
import { independentAnswer } from "../independent-answer";

type Answer = { hintShown: boolean; exampleShown: boolean };

/** Given without a hint or an example in that same question. */
export const isUnaided = (a: Answer) =>
  a.hintShown === independentAnswer.hintShown && a.exampleShown === independentAnswer.exampleShown;

/** The child's own practice answers, newest first, at most `take` answers back. */
export async function ownAnswers(db: Db, learnerId: string, take: number) {
  const rows = await db.attempt.findMany({
    where: { learnerProfileId: learnerId, practiceSession: { kind: "practice" } },
    orderBy: [{ answeredAt: "desc" }, { questionIndex: "desc" }],
    take,
    select: {
      objectiveId: true,
      practiceSessionId: true,
      isCorrect: true,
      misconceptionCode: true,
      answeredAt: true,
      hintShown: true,
      exampleShown: true,
      objective: { select: { topicId: true } },
      practiceSession: { select: { plan: true } },
    },
  });
  return rows.filter(
    (a) => isUnaided(a) && !(a.practiceSession.plan as { helpWay?: string } | null)?.helpWay,
  );
}
