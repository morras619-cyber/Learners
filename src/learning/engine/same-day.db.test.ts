/**
 * Engine v4.5, teaching on the same day (founder, 22 December 2026), through the real server
 * functions (check-up, journey cards, sittings) with made-up children only. The founder's case
 * first: a Grade 2 child answers the tens-and-ones questions wrong. Under v4.4 the first
 * explanation came only on the third day of check-ups; under v4.5 it comes in the first session.
 * Then the personas: repeatedly struggles, guesses, makes an occasional mistake, improves quickly,
 * needs another way, and stops and comes back. These tests show the rules hold; they say nothing
 * about whether real children learn better.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { resetConfigForTests } from "@/lib/config";
import { seededRng } from "@/practice/numbers";
import { dxView, startCheckup, submitDx, submitDxHelp, type Learner } from "@/diagnosis/checkup";
import { GENERATORS, isGeneratorKey, type DxQuestion } from "@/diagnosis/generators";
import { isRetiredForm } from "@/diagnosis/retired-forms";
import {
  finishJourneyLesson,
  journeyCards,
  sittingView,
  startExtraPractice,
  startSkillSitting,
  submitJourneyAnswer,
  submitJourneyHelp,
} from "./sitting";
import { parentJourneys } from "./store";
import { questionsLeftToday } from "./daily-limit";
import { topicDiagnosis } from "@/diagnosis/report";
import { childTopicSteps } from "@/lib/mobile-checkups";
import { journeyForParent } from "./parent-words";
import { wrongAnswer } from "../../../scripts/test-environment/journey-children";
import { syntheticChildren, type Child } from "../../../scripts/test-environment/synthetic-child";

const db = testDb();
const T0 = new Date("2027-03-01T07:00:00Z"); // 09:00 in South Africa
const DAY = 86_400_000;
const at = (d: number, min = 0) => new Date(T0.getTime() + d * DAY + min * 60_000);

const SWITCHES = [
  "TEACHING_ENGINE",
  "ALLOW_DRAFT_CONTENT",
  "RETEACH_V44",
  "TEACHING_V45",
  "APP_ENV",
  "TEST_ENVIRONMENT",
] as const;
function set(on: Partial<Record<(typeof SWITCHES)[number], string>>) {
  for (const k of SWITCHES) delete process.env[k];
  Object.assign(process.env, on);
  resetConfigForTests();
}
// v4.3 is the default (FD-0069); v4.4 and v4.5 are off by default until issue #51 is resolved and are
// switched on here for controlled synthetic testing.
const V44 = {
  TEACHING_ENGINE: "true",
  ALLOW_DRAFT_CONTENT: "true",
  RETEACH_V44: "true",
};
const V45 = { ...V44, TEACHING_V45: "true" };

async function makeChild(email: string, gradeNumber: number) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: "Tens",
    gradeNumber,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  const learner: Learner = await db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  return { learner, parentId: parent.id };
}

/** Where the question is, its skill (check-up) or purpose (journey), and the lesson read. */
type Ctx = {
  where: "checkup" | "journey";
  skill: string;
  purpose?: string;
  lesson: number | null;
};
/** What the child answers: right, wrong, "not sure" (null), or a tap of its own. */
type Answerer = (c: Ctx, q: DxQuestion) => "right" | "wrong" | null | { tap: string };
type Item = { skillCode?: string; generatorKey: string; purpose?: string; q: DxQuestion };
const toAnswer = (a: ReturnType<Answerer>, q: DxQuestion) =>
  a === "right" ? q.answer : a === "wrong" ? wrongAnswer(q) : a === null ? "" : a.tap;
const word = (a: ReturnType<Answerer>) =>
  a === null ? "not sure" : typeof a === "string" ? a : "tap";

async function planItem(sessionId: string, index: number): Promise<Item> {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return (s.plan as unknown as { items: Item[] }).items[index];
}

type Log = { day: number; what: string }[];

async function checkup(
  learner: Learner,
  topicId: string,
  now: Date,
  ans: Answerer,
  log: Log,
  d: number,
) {
  const opts = { allowDraftContent: true, now, rng: seededRng(d + 11) };
  const r = await startCheckup(db, learner, topicId, opts);
  if (!r.ok) return;
  for (let g = 0; g < 80; g++) {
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
    const it = await planItem(r.sessionId, v.index);
    const a = ans({ where: "checkup", skill: it.skillCode!, lesson: null }, it.q);
    log.push({ day: d, what: `check-up ${it.skillCode} ${it.generatorKey}: ${word(a)}` });
    await submitDx(
      db,
      learner.id,
      { sessionId: r.sessionId, index: v.index, answer: toAnswer(a, it.q), notSure: a === null },
      opts,
    );
  }
  throw new Error("check-up did not end");
}

/** One sitting; `stopAfter`: leave after this many answers (the sitting stays open). */
async function sitting(
  learner: Learner,
  skillId: string,
  skill: string,
  now: Date,
  ans: Answerer,
  log: Log,
  d: number,
  stopAfter = Infinity,
) {
  const r = await startSkillSitting(db, learner, skillId, now);
  if (!r.ok) return null;
  let lesson: number | null = null;
  let n = 0;
  for (let g = 0; g < 100; g++) {
    const v = (await sittingView(db, learner.id, r.sessionId))!;
    if (v.completed || n >= stopAfter) return { sessionId: r.sessionId, view: v };
    if (v.scene) {
      const c = {
        name: "Tens",
        gap: {},
        learner,
        taught: new Set(),
        headsUp: new Set(),
        newPictures: new Set(),
        withHelp: new Set(),
        log: [],
      } as unknown as Child;
      // Grade 6 fractions teaches explanation A as a teaching scene (the lesson's place).
      if (!log.some((l) => l.day === d && l.what === "LESSON scene"))
        log.push({ day: d, what: "LESSON scene" });
      await syntheticChildren(db, now).scene(c, r.sessionId, now);
      continue;
    }
    if (v.lesson) {
      lesson = v.lesson;
      log.push({ day: d, what: `LESSON ${v.lesson}` });
      await finishJourneyLesson(db, learner, r.sessionId, v.lesson, now);
      continue;
    }
    if (v.help) {
      await submitJourneyHelp(
        db,
        learner,
        { sessionId: r.sessionId, index: v.index, step: v.help.step, gaveUp: true },
        now,
      );
      continue;
    }
    const it = await planItem(r.sessionId, v.index);
    const a = ans({ where: "journey", skill, purpose: it.purpose, lesson }, it.q);
    log.push({ day: d, what: `${it.purpose}: ${word(a)}` });
    const res = await submitJourneyAnswer(
      db,
      learner,
      { sessionId: r.sessionId, index: v.index, answer: toAnswer(a, it.q), notSure: a === null },
      now,
    );
    if (!res.ok) throw new Error(`answer refused: ${res.reason}`);
    n++;
  }
  throw new Error("sitting did not end");
}

const skillRow = (code: string) =>
  db.diagnosticSkill.findFirstOrThrow({ where: { code }, orderBy: { createdAt: "desc" } });

/**
 * The child's days, as the topic screen offers them: a journey sitting whenever the card offers
 * one (start, resume, ready), otherwise that day's check-up; 20 minutes between sittings.
 */
async function walk(learner: Learner, skillCode: string, days: number, ans: Answerer) {
  const skill = await skillRow(skillCode);
  const log: Log = [];
  for (let d = 0; d < days; d++) {
    let min = 0;
    let checked = false;
    for (let k = 0; k < 8; k++) {
      const card = (await journeyCards(db, learner, skill.topicId, at(d, min))).find(
        (c) => c.skillId === skill.id,
      );
      if (card && ["start", "resume", "ready"].includes(card.state)) {
        await sitting(learner, skill.id, skillCode, at(d, min), ans, log, d);
      } else if (!checked) {
        checked = true;
        await checkup(learner, skill.topicId, at(d, min), ans, log, d);
      } else break;
      min += 20;
    }
  }
  return { log, skill };
}

const decisionsOf = async (learnerId: string) =>
  (
    await db.learningDecision.findMany({
      where: { learnerProfileId: learnerId },
      orderBy: { seq: "asc" },
    })
  ).map((d) => `${d.kind}@${d.day}`);
const firstLesson = (log: Log) => log.findIndex((l) => l.what.startsWith("LESSON"));
const lessonsOf = (log: Log) =>
  log.filter((l) => l.what.startsWith("LESSON")).map((l) => `${l.what}@${l.day}`);

/** Wrong on the journey's skill in the check-up; in the journey, `journey` decides. */
const gapChild =
  (skill: string, journey: (c: Ctx) => "right" | "wrong" | null): Answerer =>
  (c) =>
    c.where === "checkup" ? (c.skill === skill ? "wrong" : "right") : journey(c);

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
});
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterEach(() => set({}));
afterAll(() => db.$disconnect());

describe("the founder's case: tens and ones answered wrong (D1, Grade 2)", () => {
  const ans = gapChild("PV2-TENS", () => "right");

  it("before (v4.4): three days of check-ups, and only then the first explanation", async () => {
    set(V44);
    const { learner } = await makeChild("before@example.com", 2);
    const { log } = await walk(learner, "PV2-TENS", 4, ans);
    const i = firstLesson(log);
    expect(log[i].day).toBe(2);
    // Each check-up asks the tens skill twice; the follow-up after a wrong tens answer goes to
    // the EARLIER skill (counting), at the end.
    const day0 = log.filter((l) => l.day === 0).map((l) => l.what);
    expect(day0.filter((w) => w.includes("PV2-TENS"))).toHaveLength(2);
    expect(day0.at(-1)).toMatch(/CNT2-COUNT/);
    expect(log.slice(0, i).filter((l) => l.what.startsWith("check-up")).length).toBe(9);
  });

  it("after (v4.5): same-skill follow-ups, then the explanation in the first session", async () => {
    set(V45);
    const { learner, parentId } = await makeChild("after@example.com", 2);
    const { log, skill } = await walk(learner, "PV2-TENS", 1, ans);
    const i = firstLesson(log);
    expect(log[i].day).toBe(0);
    // Each wrong tens answer is followed straight away by another tens question in a different
    // form (Foundation Phase: two), then the earlier skill.
    const before = log.slice(0, i).map((l) => l.what);
    expect(before.filter((w) => w.includes("PV2-TENS"))).toHaveLength(4);
    expect(new Set(before.map((w) => w.split(" ")[2])).size).toBe(before.length);
    expect(before.length).toBeLessThanOrEqual(6);
    // Guided practice straight after the lesson, then the short check after teaching.
    expect(log.slice(i + 1, i + 6).map((l) => l.what.split(":")[0])).toEqual([
      "practice",
      "practice",
      "after-explain",
      "after-explain",
      "after-explain",
    ]);
    expect(await decisionsOf(learner.id)).toEqual(["explanation_worked@0"]);
    // Nothing more today (no long session): the card says "come back tomorrow".
    const card = (await journeyCards(db, learner, skill.topicId, at(0, 120))).find(
      (c) => c.skillId === skill.id,
    )!;
    expect(card.state).toBe("wait");
    // The parent's four lines: observed, taught, first sign (not "learnt"), lasting not yet.
    const [j] = await parentJourneys(db, parentId, learner.id);
    const v = journeyForParent(j, "Tens", "2027-03-01");
    expect(v.steps!.observed).toMatch(
      /^Seen on 1 Mar: in the check-up, Tens got 0 of \d+ questions on this right/,
    );
    expect(v.steps!.taught).toMatch(/^Teaching given on 1 Mar: a short lesson/);
    expect(v.steps!.initial).toMatch(
      /^First sign of improvement after the teaching on 1 Mar: .* not yet learnt/,
    );
    expect(v.steps!.lasting).toMatch(/not checked yet/);
    expect(JSON.stringify(v)).not.toMatch(/struggl|master|needs help/i);
  });
});

describe("v4.5 personas through the real sittings", () => {
  it("quick improver: short first session; 'can do it alone' only on later days", async () => {
    set(V45);
    const { learner } = await makeChild("quick@example.com", 2);
    const { log } = await walk(
      learner,
      "PV2-TENS",
      5,
      gapChild("PV2-TENS", () => "right"),
    );
    const day0 = log.filter((l) => l.day === 0 && !l.what.startsWith("check-up"));
    expect(day0.length).toBeLessThanOrEqual(7); // the lesson and at most 6 questions
    expect(log.some((l) => l.day === 0 && l.what.startsWith("check:"))).toBe(false);
    const k = await decisionsOf(learner.id);
    expect(k[0]).toBe("explanation_worked@0");
    const alone = k.find((x) => x.startsWith("independent_confirmed"));
    expect(Number(alone!.split("@")[1])).toBeGreaterThanOrEqual(2);
  });

  it("needs another way: A does not help, B the same day after a break, B helps", async () => {
    set(V45);
    const { learner } = await makeChild("other@example.com", 2);
    const { log } = await walk(
      learner,
      "PV2-TENS",
      1,
      gapChild("PV2-TENS", (c) =>
        c.purpose === "after-explain" && c.lesson === 1 ? "wrong" : "right",
      ),
    );
    expect(lessonsOf(log)).toEqual(["LESSON 1@0", "LESSON 2@0"]);
    expect(await decisionsOf(learner.id)).toEqual(["switched_method@0", "b_helped@0"]);
  });

  it("repeatedly struggles: A and B on day 0; the parent is told only after a later day", async () => {
    set(V45);
    const { learner, parentId } = await makeChild("hard@example.com", 2);
    const { log } = await walk(
      learner,
      "PV2-TENS",
      3,
      gapChild("PV2-TENS", (c) => (c.purpose === "practice" ? "right" : "wrong")),
    );
    expect(lessonsOf(log)).toEqual(["LESSON 1@0", "LESSON 2@0"]);
    expect(await decisionsOf(learner.id)).toEqual(["switched_method@0", "parent_suggested@1"]);
    // No third explanation, and no new journey the next day (the full evidence rule again).
    expect(await db.skillJourney.count({ where: { learnerProfileId: learner.id } })).toBe(1);
    const [j] = await parentJourneys(db, parentId, learner.id);
    const v = journeyForParent(j, "Tens", "2027-03-03");
    expect(v.steps!.initial).toMatch(/hadn't clicked yet/);
    expect(JSON.stringify(v)).not.toMatch(/struggl|master/i);
  });

  it("occasional mistake: one wrong check-up answer is followed up once, no teaching", async () => {
    set(V45);
    const { learner } = await makeChild("slip@example.com", 2);
    let first = true;
    const { log } = await walk(learner, "PV2-TENS", 1, (c) => {
      if (c.where === "checkup" && c.skill === "PV2-TENS" && first) {
        first = false;
        return "wrong";
      }
      return "right";
    });
    expect(firstLesson(log)).toBe(-1);
    expect(log.filter((l) => l.what.includes("PV2-TENS"))).toHaveLength(3);
    expect(await db.skillJourney.count({ where: { learnerProfileId: learner.id } })).toBe(0);
  });

  it("guesser: random taps never reach 'can do it alone' or a memory check", async () => {
    set(V45);
    const { learner } = await makeChild("tap@example.com", 2);
    const rng = seededRng(42);
    const guess: Answerer = (_c, q) =>
      q.type === "multiple_choice"
        ? { tap: q.choices[Math.floor(rng() * q.choices.length)].key }
        : { tap: String(Math.floor(rng() * 60)) };
    await walk(learner, "PV2-TENS", 10, guess);
    const k = await decisionsOf(learner.id);
    expect(k.some((x) => /independent_confirmed|remembered|alone_while/.test(x))).toBe(false);
  });

  it("stops mid-session and comes back later the same day: carries on where it stopped", async () => {
    set(V45);
    const { learner } = await makeChild("stop@example.com", 2);
    const ans = gapChild("PV2-TENS", () => "right");
    const skill = await skillRow("PV2-TENS");
    const log: Log = [];
    await checkup(learner, skill.topicId, at(0), ans, log, 0);
    const first = await sitting(learner, skill.id, "PV2-TENS", at(0, 10), ans, log, 0, 2);
    expect(first!.view.completed).toBe(false);
    const before = await db.skillJourney.findFirstOrThrow({
      where: { learnerProfileId: learner.id },
    });
    // A break: nothing is lost or counted against the child.
    const back = await sitting(learner, skill.id, "PV2-TENS", at(0, 90), ans, log, 0);
    expect(back!.sessionId).toBe(first!.sessionId);
    const after = await db.skillJourney.findFirstOrThrow({ where: { id: before.id } });
    expect(after.eventCount).toBeGreaterThan(before.eventCount);
    expect(await decisionsOf(learner.id)).toEqual(["explanation_worked@0"]);
    expect(lessonsOf(log)).toEqual(["LESSON 1@0"]);
  });

  it("the end screen offers 'carry on today' only when another sitting can start today", async () => {
    set(V45);
    const { learner } = await makeChild("again@example.com", 2);
    const ans = gapChild("PV2-TENS", (c) => (c.purpose === "after-explain" ? "wrong" : "right"));
    const skill = await skillRow("PV2-TENS");
    const log: Log = [];
    await checkup(learner, skill.topicId, at(0), ans, log, 0);
    const a = await sitting(learner, skill.id, "PV2-TENS", at(0, 10), ans, log, 0);
    expect(a!.view.end).toMatchObject({ again: true, howItWent: "another-way" });
    const b = await sitting(learner, skill.id, "PV2-TENS", at(0, 40), ans, log, 0);
    expect(b!.view.end).not.toHaveProperty("again");
  });
});

describe("v4.5 on D2, D3 and Grade 6 fractions (skill gaps)", () => {
  for (const [skill, grade] of [
    ["DEC6-COMPARE", 6],
    ["OPS7-ORDER", 7],
    ["FR6-COMPARE", 6],
  ] as const) {
    it(`${skill}: taught in the first session; under v4.4 not yet started`, async () => {
      set(V45);
      const { learner } = await makeChild(`${skill.toLowerCase()}@example.com`, grade);
      const { log } = await walk(
        learner,
        skill,
        1,
        gapChild(skill, () => "right"),
      );
      const i = firstLesson(log);
      expect(i).toBeGreaterThan(-1);
      expect(log[i].day).toBe(0);
      const j = await db.skillJourney.findFirstOrThrow({
        where: { learnerProfileId: learner.id },
      });
      expect(j).toMatchObject({ rulesVersion: "v4.5", basis: "skill_gap", mixUp: null });
      // Observed, not labelled: the evidence rules still say "not enough evidence yet".
      expect((j.observed as { state: string }).state).toBe("not_enough_evidence");
      set(V44);
      const { learner: other } = await makeChild(`${skill.toLowerCase()}-v44@example.com`, grade);
      const before = await walk(
        other,
        skill,
        1,
        gapChild(skill, () => "right"),
      );
      expect(firstLesson(before.log)).toBe(-1);
    });
  }

  it("without TEACHING_V45 nothing changes: new journeys stay v4.4", async () => {
    set(V44);
    const { learner } = await makeChild("off@example.com", 2);
    await walk(
      learner,
      "PV2-TENS",
      3,
      gapChild("PV2-TENS", () => "right"),
    );
    const j = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: learner.id } });
    expect(j.rulesVersion).toBe("v4.4");
  });
});

describe("v4.5 review fixes (22 December 2026)", () => {
  it("a lesson at 23:50 and a visit at 00:10: no practice or check is offered", async () => {
    set(V45);
    const { learner } = await makeChild("late@example.com", 2);
    const skill = await skillRow("PV2-TENS");
    const ans = gapChild("PV2-TENS", () => "right");
    const log: Log = [];
    // 23:20 and 23:50 in South Africa (09:00 + 14h20 / + 14h50).
    await checkup(learner, skill.topicId, at(0, 860), ans, log, 0);
    const card = async (t: Date) =>
      (await journeyCards(db, learner, skill.topicId, t)).find((c) => c.skillId === skill.id)!;
    expect((await card(at(0, 890))).state).toBe("start");
    await sitting(learner, skill.id, "PV2-TENS", at(0, 890), ans, log, 0);
    expect(lessonsOf(log)).toEqual(["LESSON 1@0"]);
    const after = await card(at(0, 910)); // 00:10, the next South African day
    expect(after.state).toBe("wait");
    expect(after.pause).toBe("rest");
    // No extra practice during the rest either.
    expect((await startExtraPractice(db, learner, skill.id, at(0, 910))).ok).toBe(false);
    expect((await startSkillSitting(db, learner, skill.id, at(0, 910))).ok).toBe(false);
    // Six hours after the lesson, practice is offered again.
    expect((await card(at(0, 890 + 6 * 60 + 5))).state).toBe("ready");
  });

  it("daily limit: Grade 2 stops at 25 questions, check-up questions included", async () => {
    set(V45);
    const { learner } = await makeChild("limit@example.com", 2);
    const skill = await skillRow("PV2-TENS");
    const log: Log = [];
    await checkup(
      learner,
      skill.topicId,
      at(0),
      gapChild("PV2-TENS", () => "right"),
      log,
      0,
    );
    const asked = await db.attempt.count({ where: { learnerProfileId: learner.id } });
    expect(await questionsLeftToday(db, learner.id, at(0, 5))).toBe(25 - asked);
    // Made-up answers from earlier today, up to the limit.
    const a = await db.attempt.findFirstOrThrow({ where: { learnerProfileId: learner.id } });
    const ses = await db.practiceSession.findUniqueOrThrow({ where: { id: a.practiceSessionId } });
    for (let n = 0; n < 25 - asked; n++) {
      const { id: _s, ...copy } = ses;
      void _s;
      const extra = await db.practiceSession.create({
        data: { ...copy, plan: copy.plan as object, startedAt: at(0, 1) } as never,
      });
      const { id: _a, ...row } = a;
      void _a;
      await db.attempt.create({
        data: {
          ...row,
          practiceSessionId: extra.id,
          shown: row.shown as object,
          answeredAt: at(0, 1),
        } as never,
      });
    }
    expect(await questionsLeftToday(db, learner.id, at(0, 5))).toBe(0);
    const c = (await journeyCards(db, learner, skill.topicId, at(0, 5))).find(
      (k) => k.skillId === skill.id,
    )!;
    expect(c.state).toBe("wait");
    expect(c.pause).toBe("daily-limit");
    // The check-up panel shows "carry on tomorrow" instead of its button, and none starts.
    const panel = await topicDiagnosis(db, learner, skill.topicId, {
      allowDraftContent: true,
      now: at(0, 5),
    });
    expect(panel!.checkups.dailyLimit).toBe(true);
    // The phone's topic page is told the same, so it offers nothing more here; not tomorrow.
    const phone = async (now: Date) =>
      (await childTopicSteps(db, learner as never, skill.topicId, true, now))!.checkup;
    expect(await phone(at(0, 5))).toMatchObject({ doneToday: true, dailyLimit: true });
    expect(await phone(at(1))).not.toHaveProperty("dailyLimit");
    const other = await startCheckup(db, learner, skill.topicId, {
      allowDraftContent: true,
      now: at(0, 5),
    });
    expect(other).toEqual({ ok: false, reason: "done_today" });
    expect((await startExtraPractice(db, learner, skill.id, at(0, 5))).ok).toBe(false);
    // Tomorrow is a fresh day.
    expect(await questionsLeftToday(db, learner.id, at(1))).toBe(25);
    set(V44);
    expect(await questionsLeftToday(db, learner.id, at(0, 5))).toBeNull();
  });

  it("check-up: after the same-skill follow-ups, the earlier-skill probe is really asked", async () => {
    set(V45);
    const { learner } = await makeChild("probe@example.com", 2);
    const skill = await skillRow("PV2-TENS");
    const log: Log = [];
    await checkup(
      learner,
      skill.topicId,
      at(0),
      gapChild("PV2-TENS", () => "right"),
      log,
      0,
    );
    // Foundation Phase: a wrong tens answer, two more tens questions wrong, then counting.
    const asked = log.map((l) => l.what);
    const firstProbe = asked.findIndex((w) => w.includes("CNT2-COUNT"));
    expect(firstProbe).toBeGreaterThan(0);
    expect(
      asked.slice(0, firstProbe).filter((w) => /PV2-TENS .*: wrong/.test(w)).length,
    ).toBeGreaterThanOrEqual(3);
  });

  it("'not sure' alone never starts a journey; one real wrong answer is needed", async () => {
    set(V45);
    const skill = await skillRow("PV2-TENS");
    const unsure = await makeChild("unsure@example.com", 2);
    const log: Log = [];
    const onlyUnsure: Answerer = (c) => (c.skill === "PV2-TENS" ? null : "right");
    await checkup(unsure.learner, skill.topicId, at(0), onlyUnsure, log, 0);
    const card = (await journeyCards(db, unsure.learner, skill.topicId, at(0, 20))).find(
      (c) => c.skillId === skill.id,
    );
    expect(card?.state).not.toBe("start");
    const mixed = await makeChild("mixed@example.com", 2);
    let first = true;
    const oneWrong: Answerer = (c) => {
      if (c.skill !== "PV2-TENS") return "right";
      if (first) return ((first = false), "wrong");
      return null;
    };
    await checkup(mixed.learner, skill.topicId, at(0), oneWrong, log, 0);
    const card2 = (await journeyCards(db, mixed.learner, skill.topicId, at(0, 20))).find(
      (c) => c.skillId === skill.id,
    );
    expect(card2?.state).toBe("start");
  });

  it("check-up: a wrong answer showing a mix-up is followed by a question that can show it; every weak skill gets a follow-up", async () => {
    set(V45);
    const { learner } = await makeChild("mixup@example.com", 6);
    const topic = (await skillRow("FR6-EQUIV")).topicId;
    const opts = { allowDraftContent: true, now: at(0), rng: seededRng(5) };
    const r = await startCheckup(db, learner, topic, opts);
    if (!r.ok) throw new Error(r.reason);
    type P = Item & { skillId: string; followUp?: boolean; sameSkill?: true; forSkill?: string };
    const coded: { code: string; asked: string[]; next: P | undefined }[] = [];
    for (let g = 0; g < 80; g++) {
      const v = (await dxView(db, learner.id, r.sessionId))!;
      if (v.completed) break;
      if (v.help) {
        await submitDxHelp(
          db,
          learner.id,
          { sessionId: r.sessionId, index: v.index, step: v.help.step, gaveUp: true },
          opts,
        );
        continue;
      }
      const it = (await planItem(r.sessionId, v.index)) as P;
      // Wrong on every target question; a wrong answer that shows a mix-up where there is one.
      const codedTap = Object.entries(it.q.wrong ?? {}).find(([, c]) => c)?.[0];
      const answer = it.skillCode?.startsWith("FR6")
        ? (codedTap ?? wrongAnswer(it.q))
        : it.q.answer;
      const before = (
        (await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } }))
          .plan as unknown as { items: (P & { itemId: string })[] }
      ).items.map((i) => i.itemId);
      await submitDx(
        db,
        learner.id,
        { sessionId: r.sessionId, index: v.index, answer, notSure: false },
        opts,
      );
      if (codedTap && it.skillCode?.startsWith("FR6") && !it.followUp)
        coded.push({
          code: it.q.wrong[codedTap]!,
          asked: before,
          next: (await planItem(r.sessionId, v.index + 1)) as P | undefined,
        });
    }
    expect(coded.length).toBeGreaterThan(0);
    // Where the skill has another practice question whose kind can show the mix-up, the
    // same-skill follow-up is one of those (not asked in this check-up), and can show it.
    const showsIt = async (c: (typeof coded)[number]) => {
      const items = await db.diagnosticItem.findMany({
        where: { skillId: c.next!.skillId, use: "practice" },
      });
      return items.some(
        (i) =>
          !c.asked.includes(i.id) &&
          !isRetiredForm(i.generatorKey) &&
          isGeneratorKey(i.generatorKey) &&
          (GENERATORS[i.generatorKey].reveals as readonly string[]).includes(c.code),
      );
    };
    let checked = 0;
    for (const c of coded.filter((k) => k.next?.sameSkill))
      if (await showsIt(c)) {
        checked++;
        expect(Object.values(c.next!.q.wrong)).toContain(c.code);
      }
    expect(checked).toBeGreaterThan(0);
    const plan = (await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } }))
      .plan as unknown as { items: P[] };
    const targets = new Set(
      plan.items.filter((i) => !i.followUp && i.skillCode?.startsWith("FR6")).map((i) => i.skillId),
    );
    for (const id of targets)
      expect(plan.items.some((i) => i.followUp && i.forSkill === id)).toBe(true);
  });
});
