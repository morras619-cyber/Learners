/**
 * What a child DID, for the parent (walk review of 26 December 2026, H1 and M6): how many questions,
 * in which subjects, and which check-ups. Counts only, never a judgement: after a busy first day
 * "We don't know yet" alone read as if nothing had been done.
 *
 * Call after getChild (family scope). Read-only, and only this child's own rows.
 */
import type { Db } from "@/db/client";
import { saDayStart, todayInSA } from "@/lib/calendar";

/** Questions answered today, or all of them so far when there were none today. */
export type Activity = { today: boolean; questions: number; subjects: string[] };

/** The finished check-ups on one topic. */
export type CheckupsDone = {
  topicId: string;
  title: string;
  times: number;
  questions: number;
  last: Date;
};

const subject = {
  select: { name: true, names: { where: { language: "af" }, select: { name: true } } },
} as const;

export async function activityOf(
  db: Db,
  childId: string,
  o: { language: "en" | "af"; now: Date },
): Promise<Activity | null> {
  const count = async (from: Date | null) => {
    const where = { ...(from && { answeredAt: { gte: from } }) };
    // Another try at a question after help is not a new question (help_tries), so it is not counted.
    const [practice, tests] = await Promise.all([
      db.attempt.groupBy({
        by: ["practiceSessionId"],
        where: { ...where, learnerProfileId: childId },
        _count: true,
      }),
      db.practiceTestAnswer.groupBy({
        by: ["practiceTestId"],
        where: { ...where, practiceTest: { learnerProfileId: childId } },
        _count: true,
      }),
    ]);
    const [rounds, papers] = await Promise.all([
      db.practiceSession.findMany({
        where: { learnerProfileId: childId, id: { in: practice.map((x) => x.practiceSessionId) } },
        select: { id: true, topic: { select: { subject } } },
      }),
      db.practiceTest.findMany({
        where: { learnerProfileId: childId, id: { in: tests.map((x) => x.practiceTestId) } },
        select: { id: true, subject },
      }),
    ]);
    const of = new Map([
      ...rounds.map((r) => [r.id, r.topic.subject] as const),
      ...papers.map((t) => [t.id, t.subject] as const),
    ]);
    const by = new Map<string, number>();
    for (const [id, n] of [
      ...practice.map((x) => [x.practiceSessionId, x._count] as const),
      ...tests.map((x) => [x.practiceTestId, x._count] as const),
    ]) {
      const s = of.get(id);
      if (!s) continue;
      const name = (o.language === "af" ? s.names[0]?.name : null) ?? s.name;
      by.set(name, (by.get(name) ?? 0) + n);
    }
    return {
      questions: [...by.values()].reduce((a, b) => a + b, 0),
      // The subject with the most questions first.
      subjects: [...by].sort((a, b) => b[1] - a[1]).map(([name]) => name),
    };
  };
  const today = await count(saDayStart(todayInSA(o.now)));
  if (today.questions > 0) return { today: true, ...today };
  const all = await count(null);
  return all.questions > 0 ? { today: false, ...all } : null;
}

/** Finished check-ups, the topic of the latest one first. Never how they went. */
export async function checkupsDone(
  db: Db,
  childId: string,
): Promise<Omit<CheckupsDone, "title">[]> {
  const rows = await db.practiceSession.findMany({
    where: { learnerProfileId: childId, kind: "checkup", completedAt: { not: null } },
    orderBy: { completedAt: "desc" },
    select: { topicId: true, completedAt: true, _count: { select: { attempts: true } } },
  });
  const by = new Map<string, Omit<CheckupsDone, "title">>();
  for (const r of rows) {
    const t = by.get(r.topicId) ?? {
      topicId: r.topicId,
      times: 0,
      questions: 0,
      last: r.completedAt!,
    };
    by.set(r.topicId, { ...t, times: t.times + 1, questions: t.questions + r._count.attempts });
  }
  return [...by.values()];
}

/** Every practice-test answer: when, in which subject, and right or not (null: not marked yet). */
export async function testAnswers(db: Db, childId: string) {
  const rows = await db.practiceTestAnswer.findMany({
    where: { practiceTest: { learnerProfileId: childId } },
    select: {
      practiceTestId: true,
      questionIndex: true,
      topicId: true,
      answeredAt: true,
      isCorrect: true,
      marksAwarded: true,
      practiceTest: { select: { subject: { select: { code: true } } } },
    },
  });
  return rows.map((r) => ({
    testId: r.practiceTestId,
    index: r.questionIndex,
    topicId: r.topicId,
    subject: r.practiceTest.subject.code,
    at: r.answeredAt,
    correct: r.marksAwarded === null ? null : r.isCorrect,
  }));
}

/**
 * When this child tried an everyday-practice question again after help, as "topic time". Such a try
 * is an answer, but not one more question (day-work.ts).
 */
export async function triesAfterHelp(db: Db, childId: string, topicIds: string[]) {
  const rows = await db.helpTry.findMany({
    where: {
      learnerProfileId: childId,
      gaveUp: false,
      attempt: {
        practiceSession: { kind: "practice" },
        objective: { topicId: { in: topicIds } },
      },
    },
    select: { answeredAt: true, attempt: { select: { objective: { select: { topicId: true } } } } },
  });
  return new Set(rows.map((t) => tryKey(t.attempt.objective.topicId, t.answeredAt)));
}
export const tryKey = (topicId: string, at: Date) => `${topicId} ${at.getTime()}`;
