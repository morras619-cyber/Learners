/**
 * What a child did, topic by topic, for a parent who otherwise reads only "We don't know yet"
 * (third walk of 26 December 2026: a child with 11 of 16 answers not right read the same as every
 * other child). Facts from stored rows, each with its count: what was worked on, in which topics
 * most questions were not right at first, in which all were, and which lessons were opened. "Show
 * me how" is counted apart (what-i-did.ts), as on the week's page. Nothing is concluded: no
 * level, no cause, no threshold ("most" is only the highest count). A written test answer that
 * still waits for the parent is left out of what was right or not (exams/checked-answers.ts).
 *
 * Call after getChild (family scope). Read-only, and only this child's own rows.
 */
import type { Db } from "@/db/client";
import { testAnswerId } from "@/evidence/child";
import { isOwn, type EvidenceClass } from "@/evidence/classes";
import { checkedTestReport } from "@/exams/checked-answers";
import { mondayOf, saDayStart, todayInSA } from "@/lib/calendar";

/** At most this many topics in one line; the rest is counted. */
const NAMES = 2;

export type FactSpan = "today" | "week" | "soFar";
export type Facts = {
  /** Today, or else this week, or else all of it. `checkup`: every one of them in a check-up. */
  worked: {
    span: FactSpan;
    topics: { topicId: string; questions: number; checkup: boolean }[];
    more: number;
  };
  /** The topics with most questions not right at first; `helped`: of those, then right with help. */
  stuck: { topicId: string; notRight: number; of: number; helped: number; byParent?: true }[];
  /**
   * Every checked question right at first, each one the child's own work (src/evidence): right after
   * a hint, an example or teaching is not told as this, and is never told as "not right" either.
   * `byParent`, here and above: a parent marked some of these answers, and that is said (FD-0124).
   */
  right: { topicId: string; of: number; byParent?: true }[];
  /** Lessons opened, so far. Opened, never "learnt". */
  lessons: { topicId: string; times: number }[];
};

/**
 * More not right than right. Only for the choice of what is shown: such a count is never named as
 * something that went well, and a parent is never asked to have the child show it (question 477).
 */
export const mostlyNotRight = (right: number, of: number) => of - right > right;

type Row = {
  topicId: string;
  at: Date;
  /** Null: a written answer nobody has marked yet, or a question that had a mistake. */
  right: boolean | null;
  helped: boolean;
  /** The child's own new work: no hint or example before it, not straight after teaching. */
  own: boolean;
  checkup: boolean;
  byParent?: boolean;
};

const someByParent = (xs: readonly Row[]) =>
  xs.some((x) => x.byParent) && { byParent: true as const };

const group = <T extends { topicId: string }>(rows: readonly T[]) => {
  const by = new Map<string, T[]>();
  for (const r of rows) by.set(r.topicId, [...(by.get(r.topicId) ?? []), r]);
  return [...by].map(([topicId, xs]) => ({ topicId, xs }));
};

/** The facts of these answers. Pure, so the counting can be tested without a database. */
export function factsOf(rows: readonly Row[], opened: readonly string[], now: Date): Facts | null {
  if (rows.length === 0) return null;
  const today = todayInSA(now);
  const since = (day: string) => rows.filter((r) => r.at >= saDayStart(day));
  const [span, mine]: [FactSpan, readonly Row[]] =
    since(today).length > 0
      ? ["today", since(today)]
      : since(mondayOf(today)).length > 0
        ? ["week", since(mondayOf(today))]
        : ["soFar", rows];
  const worked = group(mine)
    .map(({ topicId, xs }) => ({
      topicId,
      questions: xs.length,
      checkup: xs.every((x) => x.checkup),
    }))
    .sort((a, b) => b.questions - a.questions);
  const checked = group(rows.filter((r) => r.right !== null));
  const right = checked
    .filter(({ xs }) => xs.every((x) => x.right && x.own))
    .map(({ topicId, xs }) => ({ topicId, of: xs.length, ...someByParent(xs) }))
    .sort((a, b) => b.of - a.of);
  const stuck = checked
    .map(({ topicId, xs }) => ({
      topicId,
      notRight: xs.filter((x) => !x.right).length,
      of: xs.length,
      helped: xs.filter((x) => !x.right && x.helped).length,
      ...someByParent(xs),
    }))
    .filter((x) => x.notRight > 0)
    // With the same number, the topic with fewer questions: more of it was not right.
    .sort((a, b) => b.notRight - a.notRight || a.of - b.of);
  const lessons = group(opened.map((topicId) => ({ topicId })))
    .map(({ topicId, xs }) => ({ topicId, times: xs.length }))
    .sort((a, b) => b.times - a.times);
  return {
    worked: {
      span,
      topics: worked.slice(0, NAMES),
      more: Math.max(0, worked.length - NAMES),
    },
    stuck: stuck.slice(0, NAMES),
    right: right.slice(0, NAMES),
    lessons: lessons.slice(0, NAMES),
  };
}

/** `tests`: this child's own finished practice tests. */
export async function factsFor(
  db: Db,
  parentId: string,
  childId: string,
  o: {
    allowDraftContent: boolean;
    now: Date;
    tests: { id: string; at: Date }[];
    /** The class of each answer (howsOf, src/evidence/child.ts). */
    hows: ReadonlyMap<string, EvidenceClass>;
    /** Answers to a question that had a mistake (withdrawnIn): done, but neither right nor not. */
    withdrawn?: ReadonlySet<string>;
  },
): Promise<Facts | null> {
  const own = (id: string) => isOwn(o.hows.get(id) ?? "not_known");
  const gone = (id: string) => o.withdrawn?.has(id) ?? false;
  const [attempts, sessions, tests] = await Promise.all([
    db.attempt.findMany({
      where: { learnerProfileId: childId },
      select: {
        id: true,
        answeredAt: true,
        isCorrect: true,
        objective: { select: { topicId: true } },
        practiceSession: { select: { kind: true, topicId: true } },
        helpTries: { select: { isCorrect: true, gaveUp: true } },
      },
    }),
    db.practiceSession.findMany({
      where: { learnerProfileId: childId, kind: "lesson" },
      select: { topicId: true },
    }),
    Promise.all(
      o.tests.map(async ({ id, at }) => {
        const r = await checkedTestReport(db, parentId, childId, id, {
          allowDraftContent: o.allowDraftContent,
        });
        return r
          ? r.answers.map((a) => ({
              topicId: a.topicId,
              at,
              right:
                a.marksAwarded === null || gone(testAnswerId(id, a.index))
                  ? null
                  : a.correct === true,
              helped: false,
              own: own(testAnswerId(id, a.index)),
              checkup: false,
              byParent: a.markedBy === "parent",
            }))
          : [];
      }),
    ),
  ]);
  const rows = [
    ...attempts.map((a) => ({
      // A check-up is about its own topic, also where a question looks one step back.
      topicId:
        a.practiceSession.kind === "checkup" ? a.practiceSession.topicId : a.objective.topicId,
      at: a.answeredAt,
      right: gone(a.id) ? null : a.isCorrect,
      helped: a.helpTries.some((t) => t.isCorrect && !t.gaveUp),
      own: own(a.id),
      checkup: a.practiceSession.kind === "checkup",
    })),
    ...tests.flat(),
  ];
  return factsOf(
    rows,
    sessions.map((s) => s.topicId),
    o.now,
  );
}
