/**
 * Which test and practice answers were the child's OWN work (#67 Q6-c), for "Ready for the test?"
 * and the study plan. The rule is the one rule, src/learning/independence.ts (unchanged):
 *
 * - an answer to a question the child had already met (in practice, in a practice test, or as the
 *   second question after help) is "familiar": it may only show that they remember the answer;
 * - answers with a hint or an example were already left out of mastery (session.ts).
 *
 * What counted as a mark stays a mark: a practice test's own score never changes. Only what we
 * CONCLUDE from it does. "Met before" is worked out by the Brain's own function (familiarFlags).
 * Nothing is stored. Every query is one child's.
 */
import type { Db } from "@/db/client";
import { familiarFlags } from "@/learning/brain";
import { independence } from "@/learning/independence";
import { independentAnswer } from "@/learning/independent-answer";
import { computeMastery, RECENT_WINDOW, type MasteryResult } from "@/practice/mastery";

/**
 * The same question: the same words, right answer and explanation. One question made by code comes
 * with other numbers each time, and some keep the same words ("Which list goes from biggest to
 * smallest?"), so the words alone are not enough. The order of the choices does not matter.
 */
export function sameQuestionKey(questionId: string, shown: unknown) {
  const s = (shown ?? {}) as {
    prompt?: unknown;
    choices?: unknown[] | null;
    correctAnswer?: unknown;
    workedStep?: unknown;
  };
  // For a list of choices the right answer is stored as a position: read the choice itself.
  const right = s.choices?.[Number(s.correctAnswer)] ?? s.correctAnswer;
  return JSON.stringify([questionId, s.prompt ?? null, right ?? null, s.workedStep ?? null]);
}
const key = (questionId: string | null, shown: unknown, id: string) =>
  questionId ? sameQuestionKey(questionId, shown) : `unknown:${id}`;

type Seen = { at: Date; questionKey: string };

/** Every time this child was shown one of these questions, anywhere. */
async function timesShown(db: Db, learnerId: string, questionIds: string[]): Promise<Seen[]> {
  const where = { questionId: { in: questionIds } };
  const select = { questionId: true, shown: true, answeredAt: true } as const;
  const [practice, helped, tests] = await Promise.all([
    db.attempt.findMany({ where: { ...where, learnerProfileId: learnerId }, select }),
    db.helpTry.findMany({ where: { ...where, learnerProfileId: learnerId }, select }),
    db.practiceTestAnswer.findMany({
      where: { ...where, practiceTest: { learnerProfileId: learnerId } },
      select,
    }),
  ]);
  return [...practice, ...helped, ...tests].map((r) => ({
    at: r.answeredAt,
    questionKey: key(r.questionId, r.shown, ""),
  }));
}

/** For each of these first answers: was it the child's own, on a question new to them? */
async function independentFlags(
  db: Db,
  learnerId: string,
  answers: { id: string; questionId: string | null; shown: unknown; answeredAt: Date }[],
) {
  if (answers.length === 0) return [];
  const ids = [...new Set(answers.flatMap((a) => (a.questionId ? [a.questionId] : [])))];
  const familiar = familiarFlags(
    answers.map((a) => ({ at: a.answeredAt, questionKey: key(a.questionId, a.shown, a.id) })),
    await timesShown(db, learnerId, ids),
  );
  return familiar.map((f) => independence({ attempt: "first", familiar: f }).independent);
}

/** Per practice test, the positions of the answers that were NOT the child's own new work. */
export async function repeatedInTests(db: Db, learnerId: string, testIds: string[]) {
  const answers = await db.practiceTestAnswer.findMany({
    where: { practiceTestId: { in: testIds }, practiceTest: { learnerProfileId: learnerId } },
    select: {
      practiceTestId: true,
      questionIndex: true,
      questionId: true,
      shown: true,
      answeredAt: true,
    },
  });
  const own = await independentFlags(
    db,
    learnerId,
    answers.map((a) => ({ ...a, id: `${a.practiceTestId}:${a.questionIndex}` })),
  );
  const out = new Map<string, Set<number>>(testIds.map((id) => [id, new Set()]));
  answers.forEach((a, i) => {
    if (!own[i]) out.get(a.practiceTestId)!.add(a.questionIndex);
  });
  return out;
}

const LEVELS: MasteryResult["level"][] = [
  "not_started",
  "getting_started",
  "building_confidence",
  "strong",
];

export type OwnProgress = {
  topicId: string;
  level: MasteryResult["level"];
  needsPractice: boolean;
  sessions: number;
  lastPractisedAt: Date | null;
};

/**
 * The stored progress per objective, never higher than the answers to new questions alone would
 * give (the same mastery rules and numbers, src/practice/mastery.ts). It can only lower a level:
 * the cautious "needs practice" flag and the date last practised stay as stored.
 */
export async function ownProgress(
  db: Db,
  learnerId: string,
  topicIds: string[],
): Promise<OwnProgress[]> {
  const inTopics = { objective: { topicId: { in: topicIds } } };
  const [rows, attempts] = await Promise.all([
    db.mastery.findMany({
      where: { learnerProfileId: learnerId, ...inTopics },
      select: {
        objectiveId: true,
        level: true,
        needsPractice: true,
        sessionsCount: true,
        lastPractisedAt: true,
        objective: { select: { topicId: true } },
      },
    }),
    // The answers mastery itself counts: everyday practice, no hint and no example.
    db.attempt.findMany({
      where: {
        learnerProfileId: learnerId,
        practiceSession: { kind: "practice" },
        ...independentAnswer,
        ...inTopics,
      },
      orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
      select: {
        id: true,
        objectiveId: true,
        practiceSessionId: true,
        questionId: true,
        shown: true,
        isCorrect: true,
        answeredAt: true,
      },
    }),
  ]);
  const own = await independentFlags(db, learnerId, attempts);
  return rows.map((r) => {
    const mine = attempts
      .map((a, i) => ({ ...a, own: own[i] }))
      .filter((a) => a.objectiveId === r.objectiveId);
    const fresh = mine.filter((a) => a.own);
    const stored = {
      topicId: r.objective.topicId,
      level: r.level,
      needsPractice: r.needsPractice,
      sessions: r.sessionsCount,
      lastPractisedAt: r.lastPractisedAt,
    };
    if (fresh.length === mine.length) return stored;
    const sessions = new Set(fresh.map((a) => a.practiceSessionId)).size;
    const { level } = computeMastery({
      attempts: fresh.length,
      sessions,
      recent: fresh.slice(-RECENT_WINDOW).map((a) => a.isCorrect),
    });
    // Practised, but only on questions met before: started, and too early to tell.
    const atMost = level === "not_started" ? "getting_started" : level;
    return {
      ...stored,
      level: LEVELS.indexOf(atMost) < LEVELS.indexOf(r.level) ? atMost : r.level,
      sessions: Math.min(r.sessionsCount, Math.max(1, sessions)),
    };
  });
}

export type PracticeAnswer = { topicId: string; at: Date; correct: boolean; own: boolean };

/**
 * Every everyday-practice answer in these topics, each marked as the child's own work or not, by
 * the same rule as above. "Not own" is a hint, an example, a try after help, or a question they
 * had met before. For the parent's page, which shows the two apart. "Show me the answer" is not a try.
 */
export async function practiceAnswers(
  db: Db,
  learnerId: string,
  topicIds: string[],
): Promise<PracticeAnswer[]> {
  const inTopics = {
    practiceSession: { kind: "practice" as const },
    objective: { topicId: { in: topicIds } },
  };
  const [attempts, tries] = await Promise.all([
    db.attempt.findMany({
      where: { learnerProfileId: learnerId, ...inTopics },
      orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
      select: {
        id: true,
        questionId: true,
        shown: true,
        isCorrect: true,
        answeredAt: true,
        hintShown: true,
        exampleShown: true,
        objective: { select: { topicId: true } },
      },
    }),
    db.helpTry.findMany({
      where: { learnerProfileId: learnerId, gaveUp: false, attempt: inTopics },
      select: {
        isCorrect: true,
        answeredAt: true,
        attempt: { select: { objective: { select: { topicId: true } } } },
      },
    }),
  ]);
  const own = await independentFlags(db, learnerId, attempts);
  return [
    ...attempts.map((a, i) => ({
      topicId: a.objective.topicId,
      at: a.answeredAt,
      correct: a.isCorrect,
      own:
        own[i] &&
        a.hintShown === independentAnswer.hintShown &&
        a.exampleShown === independentAnswer.exampleShown,
    })),
    ...tries.map((t) => ({
      topicId: t.attempt.objective.topicId,
      at: t.answeredAt,
      correct: t.isCorrect,
      own: false,
    })),
  ];
}
