/**
 * A round that says nothing between its questions: not what was right, not what was wrong and not how
 * it is done. All of that is shown after the last answer, as the check-ups do. The mark is set by the
 * server when it makes such a round (planner/skill-check.ts), it stays with the round whatever a
 * switch says later, and every door that answers a question of a child asks here first.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { formatNumber } from "@/practice/numbers";

/** The mark, inside the plan's `skillCheck`. */
export const AT_END = "at_end";
const Marked = z.object({ skillCheck: z.object({ explained: z.literal(AT_END) }) });
export const explainsAtEnd = (plan: unknown) => Marked.safeParse(plan).success;

/** What the child's screen gets in the meantime: the answer is kept, and nothing else. */
export type Kept = { ok: true; kept: true; correct?: undefined };
export const KEPT: Kept = { ok: true, kept: true };

const own = (learnerId: string, id: string) => ({
  id,
  learnerProfileId: learnerId,
  kind: "practice" as const,
});
const isId = (id: string) => z.uuid().safeParse(id).success;

/** Is this child's round such a round? */
export async function saysNothingYet(db: Db, learnerId: string, sessionId: string) {
  if (!isId(sessionId)) return false;
  const s = await db.practiceSession.findFirst({
    where: own(learnerId, sessionId),
    select: { plan: true },
  });
  return explainsAtEnd(s?.plan);
}

const Shown = z.object({
  prompt: z.string(),
  correctAnswer: z.string(),
  /** Both are kept only for a question with choices, or one that is tapped. */
  choices: z.array(z.string()).nullish(),
  format: z.string().nullish(),
  workedStep: z.string().default(""),
});

/** After the last answer: every question again, as it was asked. Empty for any other round. */
export async function explainedNow(db: Db, learnerId: string, sessionId: string) {
  if (!isId(sessionId)) return [];
  const s = await db.practiceSession.findFirst({
    where: { ...own(learnerId, sessionId), completedAt: { not: null } },
    select: {
      plan: true,
      attempts: {
        orderBy: { questionIndex: "asc" },
        select: { questionIndex: true, shown: true, answerGiven: true, isCorrect: true },
      },
    },
  });
  if (!explainsAtEnd(s?.plan)) return [];
  return s!.attempts.flatMap((a) => {
    const x = Shown.safeParse(a.shown);
    if (!x.success) return [];
    const { prompt, correctAnswer, workedStep, choices, format } = x.data;
    // A typed number as the child sees it everywhere else ("87 000", as in session.ts).
    const say = (v: string) =>
      choices || format || !/^\d+$/.test(v) ? v : formatNumber(Number(v));
    return [
      {
        index: a.questionIndex,
        prompt,
        given: say(a.answerGiven),
        correct: a.isCorrect,
        correctAnswer: say(correctAnswer),
        workedStep,
      },
    ];
  });
}
