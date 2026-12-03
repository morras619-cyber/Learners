/**
 * A practice session: about 10 questions on one topic.
 *
 * - The questions (and their correct answers) are generated when the session starts and kept
 *   on the server. The child's device only ever receives the question, never the answer.
 * - Each question can be answered once, in order.
 * - Every answer is stored, mastery is updated, and XP is given when the session is finished.
 * - Every function checks that the session belongs to the signed-in child.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { topicFilter } from "@/curriculum/browse";
import { visibleStatuses } from "@/curriculum/status";
import { Prisma } from "@/generated/prisma/client";
import { computeMastery, RECENT_WINDOW } from "./mastery";
import { formatNumber, parseWholeNumber, shuffle, type Rng } from "./numbers";
import { generateQuestion } from "./templates";
import { awardXp, XP_SESSION_COMPLETED, XP_WEAK_TOPIC_IMPROVED } from "./xp";

export const SESSION_LENGTH = 10;

type PlanItem = {
  questionId: string;
  objectiveId: string;
  templateKey: string;
  type: "numeric" | "multiple_choice";
  prompt: string;
  choices?: string[];
  answer: string; // the number as digits, or the right choice
  workedStep: string;
};

type Plan = { items: PlanItem[]; showsDraft: boolean; improvedObjectiveIds: string[] };

type Learner = { id: string; gradeNumber: number };

const readPlan = (json: Prisma.JsonValue) => json as unknown as Plan;

/** Questions this child may practise for a topic (visible status, own grade, active version). */
async function practiceQuestions(db: Db, learner: Learner, topicId: string, allowDraft: boolean) {
  const statuses = visibleStatuses(allowDraft);
  return db.question.findMany({
    where: {
      source: "template",
      status: { in: statuses },
      objective: {
        status: { in: statuses },
        topic: {
          id: topicId,
          ...topicFilter({ gradeNumber: learner.gradeNumber, allowDraftContent: allowDraft }),
        },
      },
    },
    include: { objective: { select: { status: true, topic: { select: { status: true } } } } },
  });
}

export async function hasPracticeQuestions(
  db: Db,
  learner: Learner,
  topicId: string,
  allowDraft: boolean,
) {
  if (!z.uuid().safeParse(topicId).success) return false;
  return (await practiceQuestions(db, learner, topicId, allowDraft)).length > 0;
}

/** Start a session; returns its id, or null if there is nothing to practise. */
export async function startPractice(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: { allowDraftContent: boolean; rng?: Rng; now?: Date },
) {
  if (!z.uuid().safeParse(topicId).success) return null;
  const rng = opts.rng ?? Math.random;
  const questions = await practiceQuestions(db, learner, topicId, opts.allowDraftContent);
  if (questions.length === 0) return null;

  // Spread the 10 questions evenly over the available templates, in a random order.
  const items: PlanItem[] = [];
  while (items.length < SESSION_LENGTH) {
    for (const q of shuffle(rng, questions)) {
      if (items.length === SESSION_LENGTH) break;
      const g = generateQuestion(q.templateKey!, q.params, rng);
      items.push({
        questionId: q.id,
        objectiveId: q.objectiveId,
        templateKey: q.templateKey!,
        type: g.type,
        prompt: g.prompt,
        choices: g.type === "multiple_choice" ? g.choices : undefined,
        answer: g.type === "numeric" ? String(g.answer) : g.answer,
        workedStep: g.workedStep,
      });
    }
  }
  const showsDraft = questions.some(
    (q) =>
      q.status !== "approved" ||
      q.objective.status !== "approved" ||
      q.objective.topic.status !== "approved",
  );
  const plan: Plan = { items, showsDraft, improvedObjectiveIds: [] };
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learner.id,
      topicId,
      ...(opts.now && { startedAt: opts.now }),
      plan: plan as unknown as Prisma.InputJsonValue,
    },
  });
  return session.id;
}

async function ownSession(db: Db, learnerId: string, sessionId: string) {
  if (!z.uuid().safeParse(sessionId).success) return null;
  return db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learnerId },
    include: {
      topic: { select: { id: true, title: true, subject: { select: { code: true } } } },
      _count: { select: { attempts: true } },
      xpEntries: { select: { amount: true } },
    },
  });
}

/** What the practice screen shows. Never includes the answer to the current question. */
export async function practiceView(db: Db, learnerId: string, sessionId: string) {
  const s = await ownSession(db, learnerId, sessionId);
  if (!s) return null;
  const plan = readPlan(s.plan);
  const index = s._count.attempts;
  const item = s.completedAt ? undefined : plan.items[index];
  return {
    sessionId: s.id,
    topic: s.topic,
    showsDraft: plan.showsDraft,
    total: plan.items.length,
    index,
    completed: !!s.completedAt,
    correctCount: s.correctCount,
    xpEarned: s.xpEntries.reduce((n, x) => n + x.amount, 0),
    current: item ? { type: item.type, prompt: item.prompt, choices: item.choices } : null,
  };
}

export type AnswerResult =
  | {
      ok: true;
      correct: boolean;
      correctAnswer: string;
      workedStep: string;
      finished: boolean;
      xp?: { earned: number; reachedDailyCap: boolean };
    }
  | { ok: false; reason: "not_found" | "already_answered" | "not_a_number" | "bad_choice" };

export async function submitAnswer(
  db: Db,
  learnerId: string,
  input: { sessionId: string; index: number; answer: string; timeTakenMs?: number },
  now = new Date(),
): Promise<AnswerResult> {
  const s = await ownSession(db, learnerId, input.sessionId);
  if (!s || s.completedAt) return { ok: false, reason: "not_found" };
  const plan = readPlan(s.plan);
  if (input.index !== s._count.attempts || input.index >= plan.items.length) {
    return { ok: false, reason: "already_answered" };
  }
  const item = plan.items[input.index];

  let answerGiven: string;
  let correct: boolean;
  if (item.type === "numeric") {
    const n = parseWholeNumber(input.answer);
    if (n === null) return { ok: false, reason: "not_a_number" };
    answerGiven = String(n);
    correct = answerGiven === item.answer;
  } else {
    const i = Number(input.answer);
    const choice = Number.isInteger(i) ? item.choices?.[i] : undefined;
    if (choice === undefined) return { ok: false, reason: "bad_choice" };
    answerGiven = choice;
    correct = choice === item.answer;
  }
  const finished = input.index === plan.items.length - 1;
  const timeTakenMs =
    input.timeTakenMs === undefined
      ? null
      : Math.max(0, Math.min(Math.round(input.timeTakenMs), 30 * 60_000));

  try {
    const xp = await db.$transaction(async (tx) => {
      await tx.attempt.create({
        data: {
          practiceSessionId: s.id,
          questionIndex: input.index,
          learnerProfileId: learnerId,
          objectiveId: item.objectiveId,
          questionId: item.questionId,
          shown: {
            prompt: item.prompt,
            choices: item.choices ?? null,
            correctAnswer: item.answer,
            workedStep: item.workedStep,
            templateKey: item.templateKey,
          },
          answerGiven,
          isCorrect: correct,
          timeTakenMs,
          answeredAt: now,
        },
      });

      // Mastery for this objective, from all of this child's answers on it.
      const [attempts, sessions, recent, before] = await Promise.all([
        tx.attempt.count({ where: { learnerProfileId: learnerId, objectiveId: item.objectiveId } }),
        tx.attempt.groupBy({
          by: ["practiceSessionId"],
          where: { learnerProfileId: learnerId, objectiveId: item.objectiveId },
        }),
        tx.attempt.findMany({
          where: { learnerProfileId: learnerId, objectiveId: item.objectiveId },
          orderBy: [{ answeredAt: "desc" }, { questionIndex: "desc" }],
          take: RECENT_WINDOW,
          select: { isCorrect: true },
        }),
        tx.mastery.findUnique({
          where: {
            learnerProfileId_objectiveId: {
              learnerProfileId: learnerId,
              objectiveId: item.objectiveId,
            },
          },
        }),
      ]);
      const correctTotal = await tx.attempt.count({
        where: { learnerProfileId: learnerId, objectiveId: item.objectiveId, isCorrect: true },
      });
      const m = computeMastery({
        attempts,
        sessions: sessions.length,
        recent: recent.map((r) => r.isCorrect).reverse(),
      });
      const data = {
        attemptsCount: attempts,
        correctCount: correctTotal,
        sessionsCount: sessions.length,
        level: m.level,
        needsPractice: m.needsPractice,
        lastPractisedAt: now,
      };
      await tx.mastery.upsert({
        where: {
          learnerProfileId_objectiveId: {
            learnerProfileId: learnerId,
            objectiveId: item.objectiveId,
          },
        },
        create: { learnerProfileId: learnerId, objectiveId: item.objectiveId, ...data },
        update: data,
      });
      if (before?.needsPractice && !m.needsPractice) {
        plan.improvedObjectiveIds = [...new Set([...plan.improvedObjectiveIds, item.objectiveId])];
      }

      await tx.practiceSession.update({
        where: { id: s.id },
        data: {
          questionCount: { increment: 1 },
          correctCount: { increment: correct ? 1 : 0 },
          completedAt: finished ? now : undefined,
          plan: plan as unknown as Prisma.InputJsonValue,
        },
      });

      if (!finished) return undefined;
      const awards: Parameters<typeof awardXp>[3] = [
        { reason: "session_completed", amount: XP_SESSION_COMPLETED },
      ];
      if (plan.improvedObjectiveIds.length > 0) {
        awards.push({ reason: "weak_topic_improved", amount: XP_WEAK_TOPIC_IMPROVED });
      }
      return awardXp(tx, learnerId, s.id, awards, now);
    });

    return {
      ok: true,
      correct,
      correctAnswer: item.type === "numeric" ? formatNumber(Number(item.answer)) : item.answer,
      workedStep: item.workedStep,
      finished,
      xp,
    };
  } catch (e) {
    // Two taps on "Check" at once: the database allows only one answer per question.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { ok: false, reason: "already_answered" };
    }
    throw e;
  }
}

export async function totalXp(db: Db, learnerId: string) {
  const r = await db.xpLedger.aggregate({
    where: { learnerProfileId: learnerId },
    _sum: { amount: true },
  });
  return r._sum.amount ?? 0;
}
