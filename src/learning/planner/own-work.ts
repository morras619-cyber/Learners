/**
 * What the planner counts as the child's OWN work: the one place for it, so that the shared rule of
 * the evidence branch (src/evidence/child.ts) can take its place here without touching the planner.
 * Until then: no hint and no example (independent-answer.ts), and never an answer from a help round.
 * A help round opens with its lesson, so it can say whether that way helped, but not that the child
 * can do it alone. It is one also when the child chose it: "Show me first" (practice/lesson-first.ts).
 */
import type { Db } from "@/db/client";
import { independentAnswer } from "../independent-answer";
import type { HelpWay } from "./plan";

type Answer = { hintShown: boolean; exampleShown: boolean };

/** Given without a hint or an example in that same question. */
export const isUnaided = (a: Answer) =>
  a.hintShown === independentAnswer.hintShown && a.exampleShown === independentAnswer.exampleShown;

/** The way a round helped, from its stored plan; null: an ordinary round, without a lesson first. */
export function helpWayOf(plan: unknown): HelpWay | null {
  const p = plan as { helpWay?: HelpWay; lessonFirst?: boolean; secondWay?: boolean } | null;
  if (p?.helpWay) return p.helpWay;
  if (!p?.lessonFirst) return null;
  return p.secondWay ? "second_way" : "lesson";
}

/** The child's practice answers, newest first, at most `take` back. `own`: their own work. */
export async function practiceAnswers(db: Db, learnerId: string, take: number) {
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
  return rows.map(({ practiceSession, ...a }) => ({
    ...a,
    own: isUnaided(a) && !helpWayOf(practiceSession.plan),
  }));
}
