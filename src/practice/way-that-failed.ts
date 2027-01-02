/**
 * Which ways of explaining a kind of question have not helped this child today (founder directive,
 * 26 December 2026, gap 3). A way failed when it was the one on the lesson's screen last and a wrong
 * answer of that kind followed: the child may have chosen the other way, or gone back, so the screen
 * says which it was with the answer (`ways` in the plan). A lesson without that word (an older
 * round, or a page opened again) says nothing about either way. "Show me how" then starts with the second, different way, also in a later round of the
 * same day; the first is the other button. Opening a lesson again, by itself, says nothing about it.
 *
 * The two ways have the planner's names for them ("lesson", "second_way"), and a round that begins
 * with the second way says so in its plan (`helpWay`, `secondWay`), so that the planner and the end
 * of a round read the same record. The rounds themselves are the record, and tomorrow starts afresh (DRAFT rule, open question 566). This module only reads.
 */
import type { Db } from "@/db/client";
import { usable } from "@/evidence/corrections";
import { startOfSaDay } from "./xp";

export type Way = "lesson" | "second_way";
type Item = { questionId: string; templateKey?: string | null };
type Plan<I> = { items?: I[]; exampleBefore?: number[]; ways?: Record<string, Way> };
/** Where the plan keeps the way of a try: "2:again" is the second try at the third question. */
export const wayKey = (index: number, step: string) => `${index}:${step}`;
/** Where a question was asked: hand-written questions have a kind only within subject and grade. */
export type Place = { subject: string; grade: number };

/** `lesson`: one was opened just before; `way`: the one on its screen last, where that is known. */
type Try = { step: "first" | "again" | "twin"; lesson: boolean; way?: Way; wrong: boolean };
/** Where in the round: the child's first try, the try again, the new question after help. */
const STEPS = ["first", "again", "twin"];

/** What the shared list of corrections needs to know of an answer (#117). */
const asked = {
  questionId: true,
  shown: true,
  answeredAt: true,
  question: { select: { authoredKey: true } },
} as const;
type Asked = Parameters<typeof usable>[0] & { question: Parameters<typeof usable>[1] };
/** May a wrong try after help be used? A second try is at the same question as the first. */
const counts = (first: Asked, t: Asked & { step: string }) =>
  (t.step === "twin"
    ? usable(t, t.question)
    : usable({ ...first, answeredAt: t.answeredAt }, first.question)
  ).mark;

/** What the ways did in these rounds, in the order things happened. */
export function failedWays(
  rounds: readonly { questions: readonly { index: number; tries: Try[] }[] }[],
): Set<Way> {
  const failed = new Set<Way>();
  for (const round of rounds) {
    let seen: Way | null = null;
    for (const { tries } of [...round.questions].sort((a, b) => a.index - b.index)) {
      const inTurn = [...tries].sort((a, b) => STEPS.indexOf(a.step) - STEPS.indexOf(b.step));
      for (const t of inTurn) {
        if (t.lesson || t.way) seen = t.way ?? null;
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
          ...asked,
          helpTries: {
            select: { step: true, help: true, isCorrect: true, gaveUp: true, ...asked },
          },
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
          {
            step: "first",
            lesson: opened,
            way: plan.ways?.[wayKey(index, "first")],
            wrong: !!a && !a.isCorrect && usable(a, a.question).mark,
          },
          // "Show me the answer" is not a wrong answer.
          ...(a?.helpTries ?? []).map((t) => ({
            step: t.step,
            lesson: t.help === "example",
            way: plan.ways?.[wayKey(index, t.step)],
            wrong: !t.isCorrect && !t.gaveUp && counts(a!, t),
          })),
        ];
        return [{ index, tries }];
      });
      return { questions };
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
/** Which way such a lesson begins with. */
export const beginsWith = (lesson: { another?: unknown[] }, other: boolean): Way =>
  other && lesson.another?.length ? "second_way" : "lesson";
