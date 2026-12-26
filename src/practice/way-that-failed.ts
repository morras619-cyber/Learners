/**
 * Which ways of explaining a kind of question have not helped this child today (founder directive,
 * 26 December 2026, gap 3). A way failed when the lesson was opened and a wrong answer of that kind
 * followed. "Show me how" then starts with the second, different way, also in a later round of the
 * same day; the first is the other button. Opening a lesson again, by itself, says nothing about it.
 *
 * The two ways have the planner's names for them ("lesson", "second_way"), and a round that begins
 * with the second way says so in its plan (`helpWay`, `secondWay`), so that the planner and the end
 * of a round read the same record. Nothing new is stored: the rounds themselves are the record, and
 * tomorrow starts afresh (DRAFT rule, open question 566). This module only reads.
 */
import type { Db } from "@/db/client";
import { startOfSaDay } from "./xp";

export type Way = "lesson" | "second_way";
type Item = { questionId: string; templateKey?: string | null };
type Plan<I> = { items?: I[]; exampleBefore?: number[]; secondWay?: boolean };
/** Where a question was asked: hand-written questions have a kind only within subject and grade. */
export type Place = { subject: string; grade: number };

type Try = { step: "first" | "again" | "twin"; lesson: boolean; wrong: boolean };
/** Where in the round: the child's first try, the try again, the new question after help. */
const STEPS = ["first", "again", "twin"];

/** What the ways did in these rounds, in the order things happened. */
export function failedWays(
  rounds: readonly { secondWay: boolean; questions: readonly { index: number; tries: Try[] }[] }[],
): Set<Way> {
  const failed = new Set<Way>();
  for (const round of rounds) {
    let seen: Way | null = null;
    for (const { index, tries } of [...round.questions].sort((a, b) => a.index - b.index)) {
      const inTurn = [...tries].sort((a, b) => STEPS.indexOf(a.step) - STEPS.indexOf(b.step));
      for (const t of inTurn) {
        // The same choice as the lesson itself makes (startsWithSecondWay).
        if (t.lesson)
          seen = failed.has("lesson") || (round.secondWay && index === 0) ? "second_way" : "lesson";
        if (t.wrong && seen) failed.add(seen);
      }
    }
  }
  return failed;
}

type Wanted<I> = {
  /** Is this question of the kind it is about? */
  same: (item: I, place: Place, at: { sessionId: string; index: number }) => boolean;
  /** The round on the screen: read also when it began on an earlier day. */
  sessionId?: string;
  now?: Date;
};

export async function waysThatFailed<I extends Item>(
  db: Db,
  learnerId: string,
  { same, sessionId, now = new Date() }: Wanted<I>,
): Promise<Set<Way>> {
  const rows = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learnerId,
      kind: "practice",
      OR: [{ startedAt: { gte: startOfSaDay(now) } }, ...(sessionId ? [{ id: sessionId }] : [])],
    },
    orderBy: { startedAt: "asc" },
    select: {
      id: true,
      plan: true,
      topic: {
        select: { subject: { select: { code: true } }, grade: { select: { number: true } } },
      },
      attempts: {
        select: {
          questionIndex: true,
          isCorrect: true,
          helpTries: { select: { step: true, help: true, isCorrect: true, gaveUp: true } },
        },
      },
    },
  });
  return failedWays(
    rows.map(({ id, plan: stored, topic, attempts }) => {
      const plan = (stored ?? {}) as unknown as Plan<I>;
      const place = { subject: topic.subject.code, grade: topic.grade.number };
      const questions = (plan.items ?? []).flatMap((item, index) => {
        const a = attempts.find((x) => x.questionIndex === index);
        const opened = !!plan.exampleBefore?.includes(index);
        if ((!a && !opened) || !same(item, place, { sessionId: id, index })) return [];
        const tries: Try[] = [
          { step: "first", lesson: opened, wrong: !!a && !a.isCorrect },
          // "Show me the answer" is not a wrong answer.
          ...(a?.helpTries ?? []).map((t) => ({
            step: t.step,
            lesson: t.help === "example",
            wrong: !t.isCorrect && !t.gaveUp,
          })),
        ];
        return [{ index, tries }];
      });
      return { secondWay: !!plan.secondWay, questions };
    }),
  );
}

/** Does the lesson about the question on the screen start with its second way? */
export async function startsWithSecondWay<I extends Item>(
  db: Db,
  learnerId: string,
  wanted: Wanted<I> & { sessionId: string },
): Promise<boolean> {
  const s = await db.practiceSession.findFirst({
    where: { id: wanted.sessionId, learnerProfileId: learnerId, kind: "practice" },
    select: { plan: true, _count: { select: { attempts: true } } },
  });
  if (!s) return false;
  if (s._count.attempts === 0 && (s.plan as { secondWay?: boolean } | null)?.secondWay) return true;
  return (await waysThatFailed(db, learnerId, wanted)).has("lesson");
}

/** The second way first, where there is one. */
export function secondWayFirst<S, L extends { steps: S[]; another?: S[] }>(lesson: L): L {
  if (!lesson.another?.length) return lesson;
  return { ...lesson, steps: lesson.another, another: lesson.steps };
}
