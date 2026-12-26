/**
 * Made-up children for the three DRAFT skill-gap teaching journeys (D1 Grade 2 tens and ones,
 * D2 Grade 6 decimals, D3 Grade 7 order of operations), for the temporary test environment
 * (founder, 22 December 2026: "experience struggling, receiving teaching, receiving an
 * alternative explanation and demonstrating improvement").
 *
 * Each journey has three children, parked at three points by playing their earlier days through
 * the real server functions (check-up, journey sittings) with back-dated times, as
 * playFirstDays does; no evidence row is written by hand:
 *   A: check-ups on three days showed the gap; the journey starts with explanation A.
 *   B: explanation A given and not yet working (clearly confused), so explanation B is next.
 *   C: explanation B given and the first questions after it right: fresh questions today.
 *   N (engine v4.5, 22 December 2026): no learning yet. With TEACHING_V45 on, the first check-up
 *     leads straight to teaching in the same session (src/learning/engine/same-day-rules.ts).
 * A, B and C are parked under engine v4.4 (their journeys keep it), so each point stays as
 * labelled. "Pretend a day has passed" (src/learning/engine/preview-day.ts) opens each next day.
 * Made-up children only: nothing here is evidence that the app helps real children learn.
 */
import type { Db } from "@/db/client";
import type { AVATAR_KEYS } from "@/lib/avatars";
import { dxView, startCheckup, submitDx, submitDxHelp, type Learner } from "@/diagnosis/checkup";
import type { DxQuestion } from "@/diagnosis/generators";
import {
  finishJourneyLesson,
  sittingView,
  startSkillSitting,
  submitJourneyAnswer,
  submitJourneyHelp,
} from "@/learning/engine/sitting";
import { resetConfigForTests } from "@/lib/config";
import { seeded, syntheticChildren, type Child } from "./synthetic-child";

export type JourneyPoint = "A" | "B" | "C" | "N";
export const JOURNEYS = {
  D1: { skill: "PV2-TENS", grade: 2, name: "Grade 2 tens and ones" },
  D2: { skill: "DEC6-COMPARE", grade: 6, name: "Grade 6 decimals" },
  D3: { skill: "OPS7-ORDER", grade: 7, name: "Grade 7 order of operations" },
} as const;
export type JourneyKey = keyof typeof JOURNEYS;

/** Nickname, grade, picture, language and a made-up PIN only (no other child data). */
export const JOURNEY_CHILDREN: readonly {
  nickname: string;
  journey: JourneyKey;
  point: JourneyPoint;
  language: "en" | "af";
  pin: string;
  avatarKey: (typeof AVATAR_KEYS)[number];
}[] = [
  { nickname: "Tens A", journey: "D1", point: "A", language: "en", pin: "2601", avatarKey: "lion" },
  { nickname: "Tens B", journey: "D1", point: "B", language: "en", pin: "2602", avatarKey: "lion" },
  { nickname: "Tens C", journey: "D1", point: "C", language: "en", pin: "2603", avatarKey: "lion" },
  {
    nickname: "Tens New",
    journey: "D1",
    point: "N",
    language: "en",
    pin: "2604",
    avatarKey: "lion",
  },
  {
    nickname: "Decimals New",
    journey: "D2",
    point: "N",
    language: "en",
    pin: "2615",
    avatarKey: "zebra",
  },
  {
    nickname: "Order New",
    journey: "D3",
    point: "N",
    language: "en",
    pin: "2624",
    avatarKey: "elephant",
  },
  {
    nickname: "Decimals A",
    journey: "D2",
    point: "A",
    language: "en",
    pin: "2611",
    avatarKey: "zebra",
  },
  {
    nickname: "Decimals B",
    journey: "D2",
    point: "B",
    language: "en",
    pin: "2612",
    avatarKey: "zebra",
  },
  {
    nickname: "Decimals C",
    journey: "D2",
    point: "C",
    language: "en",
    pin: "2613",
    avatarKey: "zebra",
  },
  {
    nickname: "Desimale A",
    journey: "D2",
    point: "A",
    language: "af",
    pin: "2614",
    avatarKey: "giraffe",
  },
  {
    nickname: "Order A",
    journey: "D3",
    point: "A",
    language: "en",
    pin: "2621",
    avatarKey: "elephant",
  },
  {
    nickname: "Order B",
    journey: "D3",
    point: "B",
    language: "en",
    pin: "2622",
    avatarKey: "elephant",
  },
  {
    nickname: "Order C",
    journey: "D3",
    point: "C",
    language: "en",
    pin: "2623",
    avatarKey: "elephant",
  },
];

/**
 * The made-up days behind each point, counted back from today: three check-up days, then one
 * journey sitting a day, answered wrong (W) or right (R).
 *   A: check-ups on days -3, -2, -1.
 *   B: check-ups -5..-3; A with 2 wrong (-2); 1 more wrong (-1): clearly confused, B next.
 *   C: check-ups -6..-4; A (-3), confused (-2); B with 2 right (-1).
 */
const PLAN: Record<
  JourneyPoint,
  { checkups: number[]; sittings: { day: number; right: boolean }[] }
> = {
  A: { checkups: [-3, -2, -1], sittings: [] },
  N: { checkups: [], sittings: [] },
  B: {
    checkups: [-5, -4, -3],
    sittings: [
      { day: -2, right: false },
      { day: -1, right: false },
    ],
  },
  C: {
    checkups: [-6, -5, -4],
    sittings: [
      { day: -3, right: false },
      { day: -2, right: false },
      { day: -1, right: true },
    ],
  },
};

type Item = { skillCode: string; q: DxQuestion };

/** A wrong answer that names no mix-up (a skill gap, cause unknown). */
export function wrongAnswer(q: DxQuestion): string {
  const coded = new Set(Object.keys(q.wrong ?? {}));
  if (q.type === "multiple_choice") {
    const keys = q.choices.map((c) => c.key).filter((k) => k !== q.answer);
    return keys.find((k) => !coded.has(k)) ?? keys[0];
  }
  for (const n of ["1", "2", "3", "4", "5", "6", "7", "8", "9"])
    if (n !== q.answer && !coded.has(n)) return n;
  return "0";
}

async function planItem(db: Db, sessionId: string, index: number): Promise<Item> {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return (s.plan as unknown as { items: Item[] }).items[index];
}

/** A check-up to its end: the journey's skill wrong except its first answer, the rest right. */
async function checkup(db: Db, learner: Learner, topicId: string, skill: string, now: Date) {
  const opts = { allowDraftContent: true, now, rng: seeded(now.getTime()) };
  const r = await startCheckup(db, learner, topicId, opts);
  if (!r.ok) throw new Error(`check-up refused: ${r.reason}`);
  let first = !(await db.attempt.count({
    where: { learnerProfileId: learner.id, skill: { code: skill } },
  }));
  for (let guard = 0; guard < 100; guard++) {
    const v = (await dxView(db, learner.id, r.sessionId))!;
    if (v.completed) return;
    if (v.help) {
      await submitDxHelp(
        db,
        learner.id,
        { sessionId: r.sessionId, index: v.index, step: v.help.step, gaveUp: true },
        opts,
      );
      continue;
    }
    const item = await planItem(db, r.sessionId, v.index);
    const right = item.skillCode !== skill || first;
    if (item.skillCode === skill) first = false;
    const answer = right ? item.q.answer : wrongAnswer(item.q);
    const a = await submitDx(
      db,
      learner.id,
      { sessionId: r.sessionId, index: v.index, answer },
      opts,
    );
    if (!a.ok) throw new Error("the server refused a made-up check-up answer");
  }
  throw new Error("check-up did not end");
}

/**
 * One journey sitting to its end (lesson read, every question right or wrong, help given up).
 * Returns the sitting's id.
 */
export async function sitting(
  db: Db,
  learner: Learner,
  skillId: string,
  right: boolean,
  now: Date,
): Promise<string> {
  const r = await startSkillSitting(db, learner, skillId, now);
  if (!r.ok) throw new Error(`sitting refused: ${r.reason}`);
  const sessionId = r.sessionId;
  for (let guard = 0; guard < 100; guard++) {
    const v = (await sittingView(db, learner.id, sessionId))!;
    if (v.completed) return sessionId;
    if (v.scene) {
      // Not expected for these packs (no teaching scenes); played as the 30-day walk does.
      const c: Child = {
        name: learner.id,
        gap: {},
        learner,
        taught: new Set(),
        headsUp: new Set(),
        newPictures: new Set(),
        withHelp: new Set(),
        log: [],
      };
      await syntheticChildren(db, now).scene(c, sessionId, now);
      continue;
    }
    if (v.lesson) {
      if (!(await finishJourneyLesson(db, learner, sessionId, v.lesson, now)))
        throw new Error("lesson not finished");
      continue;
    }
    if (v.help) {
      await submitJourneyHelp(
        db,
        learner,
        { sessionId, index: v.index, step: v.help.step, gaveUp: true },
        now,
      );
      continue;
    }
    const item = await planItem(db, sessionId, v.index);
    const answer = right ? item.q.answer : wrongAnswer(item.q);
    const a = await submitJourneyAnswer(db, learner, { sessionId, index: v.index, answer }, now);
    if (!a.ok) throw new Error("the server refused a made-up journey answer");
  }
  throw new Error("sitting did not end");
}

const DAY_MS = 86_400_000;

/**
 * Plays a made-up child's earlier days so the journey is at `point` today. Run once, on a child
 * with no learning yet (the caller creates the child and skips this when it exists).
 */
export async function parkJourneyChild(
  db: Db,
  learnerId: string,
  journey: JourneyKey,
  point: JourneyPoint,
  now = new Date(),
) {
  const learner = await db.learnerProfile.findUniqueOrThrow({
    where: { id: learnerId },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  const { skill } = JOURNEYS[journey];
  const s = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: skill },
    orderBy: { createdAt: "desc" },
    select: { id: true, topicId: true },
  });
  // Day k at 09:00 in South Africa (07:00 UTC), k days from today; sittings an hour later.
  const sa = new Date(now.getTime() + 2 * 3_600_000);
  const today = Date.UTC(sa.getUTCFullYear(), sa.getUTCMonth(), sa.getUTCDate(), 7);
  const at = (k: number, hour = 0) => new Date(today + k * DAY_MS + hour * 3_600_000);
  const plan = PLAN[point];
  // Parked under engine v4.4, so the point is as labelled (one sitting a day, as it was planned).
  const was = process.env.TEACHING_V45;
  process.env.TEACHING_V45 = "false";
  resetConfigForTests();
  try {
    for (const d of plan.checkups) await checkup(db, learner, s.topicId, skill, at(d));
    for (const x of plan.sittings) await sitting(db, learner, s.id, x.right, at(x.day, 1));
  } finally {
    if (was === undefined) delete process.env.TEACHING_V45;
    else process.env.TEACHING_V45 = was;
    resetConfigForTests();
  }
}
