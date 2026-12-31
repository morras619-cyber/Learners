/**
 * Test kit for teaching-journey db tests (made-up families only): a family with a Grade 6
 * child, check-up evidence written straight to the database, approval of a topic's content for
 * drafts-off runs, and a sitting driven to its end the way the phone does it.
 *
 * Simulated children only: nothing here is evidence that the app helps real children learn.
 */
import type { Db } from "@/db/client";
import type { Learner } from "@/diagnosis/checkup";
import { markCounts } from "@/evidence/corrections";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import {
  finishJourneyLesson,
  sittingView,
  submitJourneyAnswer,
  submitJourneyHelp,
} from "@/learning/engine/sitting";
import {
  syntheticChildren,
  type Child,
} from "../../../../scripts/test-environment/synthetic-child";

export const DAY = 86_400_000;

export async function makeFamily(db: Db, email: string, nickname = "Neo") {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  const learner: Learner = await db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  return { parentId: parent.id, childId: child.id, learner };
}

export const skillRow = (db: Db, code: string) =>
  db.diagnosticSkill.findFirstOrThrow({ where: { code }, orderBy: { createdAt: "desc" } });

/**
 * Made-up check-up answers on one skill, before `now`: `right` of `answers`, over `days` days
 * and the skill's kinds of question in turn. Wrong answers show `code` (or no mix-up).
 */
export async function checkupAnswers(
  db: Db,
  learnerId: string,
  skillCode: string,
  now: Date,
  o: { answers: number; right: number; days: number; code?: string },
) {
  const skill = await skillRow(db, skillCode);
  const bank = await db.diagnosticItem.findMany({
    where: { skillId: skill.id },
    orderBy: [{ category: "asc" }, { generatorKey: "asc" }],
  });
  // Only questions whose answers still count: one that was retired for a mistake is no evidence
  // (#117, corrections.ts; what happens to those is tested in corrected-answers.db.test.ts).
  const items = bank.filter((i) => markCounts(`${skillCode}/${i.generatorKey}`, now));
  const asked = Array.from({ length: o.answers }, (_, k) => items[k % items.length]);
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learnerId,
      topicId: skill.topicId,
      kind: "checkup",
      startedAt: new Date(now.getTime() - o.days * DAY),
      completedAt: now,
      plan: {
        items: asked.map((it) => ({
          generatorKey: it.generatorKey,
          q: { answer: "1", wrong: { "2": o.code ?? "NONE" } },
        })),
      },
    },
  });
  for (const [k, it] of asked.entries()) {
    const correct = k < o.right;
    await db.attempt.create({
      data: {
        practiceSessionId: session.id,
        learnerProfileId: learnerId,
        objectiveId: it.objectiveId,
        questionIndex: k,
        shown: {},
        answerGiven: correct ? "1" : "2",
        isCorrect: correct,
        diagnosticItemId: it.id,
        skillId: skill.id,
        category: it.category,
        misconceptionCode: correct ? null : (o.code ?? null),
        answeredAt: new Date(now.getTime() - ((k % o.days) + 1) * DAY + k * 60_000),
      },
    });
  }
  return skill;
}

/** Approves everything in the topic of `skillCode` (a throwaway test database only). */
export async function approveTopicOf(db: Db, skillCode: string) {
  const topicId = (await skillRow(db, skillCode)).topicId;
  const ids = (await db.diagnosticSkill.findMany({ where: { topicId } })).map((k) => k.id);
  const items = await db.diagnosticItem.findMany({ where: { skillId: { in: ids } } });
  await db.topic.update({ where: { id: topicId }, data: { status: "approved" } });
  await db.diagnosticSkill.updateMany({ where: { id: { in: ids } }, data: { status: "approved" } });
  await db.diagnosticItem.updateMany({
    where: { skillId: { in: ids } },
    data: { status: "approved" },
  });
  await db.objective.updateMany({
    where: { id: { in: items.map((i) => i.objectiveId) } },
    data: { status: "approved" },
  });
  await db.skillLesson.updateMany({
    where: { skillId: { in: ids } },
    data: { status: "approved" },
  });
  return topicId;
}

type PlanItem = {
  itemId: string;
  generatorKey: string;
  purpose: string;
  q: { answer: string; wrong: Record<string, unknown> };
};
export async function planItems(db: Db, sessionId: string) {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return (s.plan as unknown as { items: PlanItem[] }).items;
}

/**
 * Drives a journey sitting the way the phone does: scenes, lessons, help (given up), answers
 * (`answer` picks one for each question). Returns null when the sitting ended, or why the child
 * is stuck. `shown` collects the question records the child was shown.
 */
export async function driveSitting(
  db: Db,
  learner: Learner,
  sessionId: string,
  now: Date,
  o: {
    answer: (q: PlanItem["q"], kind: string) => string;
    shown?: string[];
    stopAtHelp?: boolean;
    stopBefore?: (item: PlanItem) => boolean;
  },
): Promise<string | null | "help" | "stopped"> {
  const { scene } = syntheticChildren(db, now, { allowDraftContent: false });
  const child: Child = {
    name: "kit",
    gap: {},
    learner,
    taught: new Set(),
    headsUp: new Set(),
    newPictures: new Set(),
    withHelp: new Set(),
    log: [],
  };
  for (let guard = 0; guard < 80; guard++) {
    const v = await sittingView(db, learner.id, sessionId);
    if (!v) return "the sitting cannot be shown";
    if (v.completed) return null;
    if (v.scene) {
      await scene(child, sessionId, now);
      continue;
    }
    if (v.lesson) {
      if (!(await finishJourneyLesson(db, learner, sessionId, v.lesson, now)))
        return "the lesson cannot be finished";
      continue;
    }
    if (v.help) {
      if (o.stopAtHelp) return "help";
      await submitJourneyHelp(
        db,
        learner,
        { sessionId, index: v.index, step: v.help.step, gaveUp: true },
        now,
      );
      continue;
    }
    const item = (await planItems(db, sessionId))[v.index];
    if (o.stopBefore?.(item)) return "stopped";
    o.shown?.push(item.itemId);
    const r = await submitJourneyAnswer(
      db,
      learner,
      { sessionId, index: v.index, answer: o.answer(item.q, item.generatorKey) },
      now,
    );
    if (!r.ok) return `the answer was refused (${r.reason})`;
  }
  return "the sitting did not end";
}

/** A wrong answer to a question (one of its listed wrong choices). */
export const wrongOf = (q: PlanItem["q"]) => Object.keys(q.wrong)[0] ?? `${q.answer}9`;
