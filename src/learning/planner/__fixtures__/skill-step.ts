/**
 * For tests and the review script only: made-up children going through the shared skill step with
 * the app's own functions, by a clock that is given. Every answer goes through submitAnswer, and a
 * lesson is really opened. Nothing here runs in the app.
 */
import "@/practice/fair-draw";
import type { Db } from "@/db/client";
import { homeMessagesFor } from "@/i18n/home";
import { giveAccountConsent } from "@/lib/consent";
import { createChild, getChild } from "@/lib/learners";
import { seededRng } from "@/practice/numbers";
import {
  isPuzzle,
  questionsForTopics,
  scriptedAnswer,
  startPractice,
  submitAnswer,
} from "@/practice/session";
import { showMeHow } from "@/practice/show-me-how";
import { homeInvitation, subjectStep } from "../home";
import { skillOf } from "../plan";
import { startFreshQuestions } from "../skill-check";
import { startLessonRound } from "../start-help";

const DAY = 86_400_000;
const START = new Date("2027-03-01T08:00:00Z").getTime();
/** Day 1 is a Monday morning in the term; `minutes` after ten o'clock. */
export const day = (n: number, minutes = 0) => new Date(START + (n - 1) * DAY + minutes * 60_000);
const drafts = { allowDraftContent: true };

let made = 0;
export async function family(db: Db, gradeNumber: number, language: "en" | "af") {
  const parent = await db.user.create({
    data: { email: `skill-step-${++made}-${Date.now()}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const { id } = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber,
    avatarKey: "lion",
    language,
    homeLanguage: language,
    pin: "1234",
    consent: true,
  });
  const device = await db.familyDevice.create({
    data: { userId: parent.id, tokenHash: `hash-skill-${made}-${Date.now()}` },
  });
  return { parentId: parent.id, deviceId: device.id, child: await getChild(db, parent.id, id) };
}
export type Family = Awaited<ReturnType<typeof family>>;

export type Slot = { objectiveId: string; questionId: string; templateKey?: string };
export const planOf = async (db: Db, id: string) =>
  (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as Record<
    string,
    unknown
  > & { items: Slot[]; noHints?: boolean; skillCheck?: { kind: string; step: string } };

/** Answers the rest of a round, or only up to question `to`; `right` says which ones. */
export async function play(
  db: Db,
  f: Family,
  sessionId: string,
  right: (i: number, slot: Slot) => boolean,
  at: Date,
  to = Infinity,
) {
  let i = await db.attempt.count({ where: { practiceSessionId: sessionId } });
  for (let items = (await planOf(db, sessionId)).items; i < Math.min(items.length, to); i++) {
    const answer = await scriptedAnswer(db, sessionId, i, right(i, items[i]));
    const input = { sessionId, index: i, answer, hintShown: false };
    const now = new Date(at.getTime() + i * 20_000);
    const r = await submitAnswer(db, f.child.id, input, now, seededRng(i + 1));
    if (!r.ok) throw new Error(`answer ${i}: ${r.reason}`);
    items = (await planOf(db, sessionId)).items;
  }
}

/** An ordinary round on these parts of the topic only, chosen by the child. */
export async function round(
  db: Db,
  f: Family,
  topicId: string,
  parts: readonly string[] | null,
  right: (i: number, slot: Slot) => boolean,
  at: Date,
) {
  const all = await questionsForTopics(db, f.child, [topicId], true);
  const others = all.map((q) => q.objectiveId).filter((id) => parts && !parts.includes(id));
  const id = await startPractice(db, f.child, topicId, {
    ...drafts,
    now: at,
    size: 5,
    rng: seededRng(at.getTime() % 9973),
    heldObjectives: new Set(others),
  });
  if (id) await play(db, f, id, right, at);
  return id;
}

/** The planner's help on the topic, if it has any now: the lesson is opened, then answered. */
export async function lesson(
  db: Db,
  f: Family,
  topicId: string,
  right: (i: number, slot: Slot) => boolean,
  at: Date,
) {
  const id = await startLessonRound(db, f.deviceId, f.child, topicId, { ...drafts, now: at });
  if (!id) return null;
  await showMeHow(db, f.child.id, id, { drafts: true, rng: seededRng(3) });
  await play(db, f, id, right, at);
  return id;
}

/** What the home and the maths page offer now. */
export const home = (db: Db, f: Family, now: Date) =>
  homeInvitation(db, f.deviceId, f.child, homeMessagesFor(f.child.language), { ...drafts, now });
export const inMaths = (db: Db, f: Family, now: Date) =>
  subjectStep(db, f.deviceId, f.child, "MATH", homeMessagesFor(f.child.language), {
    ...drafts,
    now,
  });

/** The check the maths page offers on this topic now, started as the website starts it. */
export async function check(db: Db, f: Family, topicId: string, now: Date) {
  const step = await inMaths(db, f, now);
  const skill = step?.activity.topicId === topicId ? skillOf(step.activity) : null;
  if (!skill) return null;
  const id = await startFreshQuestions(db, f.child, topicId, { ...drafts, now });
  return id ? { id, skill } : null;
}

/** The parts of this topic that can be asked at all. */
export const askable = async (db: Db, f: Family, topicId: string) => [
  ...new Set(
    (await questionsForTopics(db, f.child, [topicId], true))
      .filter((q) => !isPuzzle(q))
      .map((q) => q.objectiveId),
  ),
];

/**
 * For one test database: multiplying in Grade 4 (G4-T1-05) without the sums that start no check. 1 × 7
 * needs no work, and 10 × 4 and 40 × 6 have the lesson of a short cut.
 */
export async function onlyRealWork(db: Db) {
  const rows = await db.question.findMany({
    where: {
      templateKey: { in: ["multiply", "times-table"] },
      objective: { topic: { code: "G4-T1-05" } },
    },
    select: { id: true, templateKey: true, params: true },
  });
  for (const { id, templateKey, params } of rows) {
    const p = params as { a?: { max: number }; b?: { max: number }; divide?: boolean };
    if (templateKey === "times-table" && p.divide !== false) continue;
    const from = (max = 0) => (max > 10 ? { min: 11, max: 19 } : { min: 2, max: 9 });
    await db.question.update({
      where: { id },
      data: { templateKey: "multiply", params: { a: from(p.a?.max), b: from(p.b?.max) } },
    });
  }
}
