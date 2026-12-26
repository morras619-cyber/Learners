/**
 * A view of the database for one request in which some learning content is simply not there: held
 * content (curriculum/held-content.ts), or what a child does not do today (practice/todays-holds.ts).
 * Every query that LOOKS FOR a question, a check-up skill or a lesson then leaves it out, so the
 * existing choosing code needs no second rule. Nothing is written or changed in the database.
 *
 * Reading ONE question by its id (`question.findUnique`) still works: a round the child already
 * answered must show what was asked. What may still be ASKED is decided where rounds are opened.
 */
import type { Db } from "@/db/client";

export type LeaveOut = {
  /** Hand-written questions, by their authored key. */
  questionKeys?: readonly string[];
  /** Everything on these objectives. */
  objectiveIds?: readonly string[];
  /** Whole check-up skills. */
  skillIds?: readonly string[];
  /** Lessons of a check-up skill: its code and which explanation. */
  lessons?: readonly { skill: string; explanation: number }[];
};

type Args = Record<string, unknown> | undefined;
type Next = { args: unknown; query: (args: never) => Promise<unknown> };

const and = (args: Args, more: object[]): Args =>
  more.length === 0
    ? args
    : { ...args, where: { AND: [...(args?.where ? [args.where as object] : []), ...more] } };

export function leaveOut(db: Db, out: LeaveOut): Db {
  const { questionKeys = [], objectiveIds = [], skillIds = [], lessons = [] } = out;
  if (!questionKeys.length && !objectiveIds.length && !skillIds.length && !lessons.length)
    return db;
  const questions = [
    // Questions made by code have no key: in SQL "not in" would drop those too.
    ...(questionKeys.length
      ? [{ OR: [{ authoredKey: null }, { authoredKey: { notIn: [...questionKeys] } }] }]
      : []),
    ...(objectiveIds.length ? [{ objectiveId: { notIn: [...objectiveIds] } }] : []),
  ];
  const skills = skillIds.length ? [{ id: { notIn: [...skillIds] } }] : [];
  const notHeld = lessons.map((l) => ({
    NOT: { explanation: l.explanation, skill: { code: l.skill } },
  }));
  /** `lessons: true` or `lessons: {where, ...}` inside a select or include. */
  const inside = (args: Args): Args => {
    if (notHeld.length === 0 || !args) return args;
    const next = { ...args };
    for (const part of ["select", "include"]) {
      const inner = next[part] as Record<string, unknown> | undefined;
      if (!inner?.lessons) continue;
      const own = inner.lessons === true ? {} : (inner.lessons as Record<string, unknown>);
      next[part] = { ...inner, lessons: and(own, notHeld) };
    }
    return next;
  };
  const run = (change: (a: Args) => Args) => (q: Next) =>
    q.query(change(q.args as Args) as unknown as never);
  const question = run((a) => and(a, questions));
  const many = run((a) => inside(and(a, skills)));
  return db.$extends({
    query: {
      question: { findFirst: question, findMany: question, count: question },
      diagnosticSkill: {
        findFirst: many,
        findFirstOrThrow: many,
        findMany: many,
        count: many,
        findUnique: run(inside),
        findUniqueOrThrow: run(inside),
      },
    },
  } as never) as unknown as Db;
}
