/**
 * Native app Priority 2 (adaptive teaching), end to end through the real route handlers with
 * real phone sessions and made-up families only:
 *  - a topic's check-up and next steps, as the website's child topic panel shows them (no
 *    labels, scores or parent findings);
 *  - check-ups say nothing about right or wrong; practice explains only after the child has
 *    finished with a question; no question ever reaches the phone with its answer;
 *  - the help ladder cannot be skipped from the phone; a hint opened before the first try is
 *    recorded (never independent evidence);
 *  - lost replies: the same answer or "lesson finished" sent again records nothing twice;
 *  - teaching journeys only with the TEACHING_ENGINE switch, lesson first, only the explanation
 *    the engine asked for, a skill in a journey has no separate steps;
 *  - Afrikaans children get Afrikaans names; with drafts off (production rule) nothing is offered;
 *  - another family's child, and a brother or sister, cannot see or change any of it;
 *  - the parent insights adapter answers only for the parent's own child.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  allowDraft: true,
  engine: false,
  production: false,
  /** Engines v4.4 and v4.5 (off by default, FD-0069); on only in the v4.5 replay test below. */
  v45: false,
}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/config", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/config")>();
  return {
    ...real,
    getConfig: () => ({
      ...real.getConfig(),
      isProduction: state.production,
      allowDraftContent: state.allowDraft,
      teachingEngine: state.engine,
      ...(state.v45 && { reteachV44: true, teachingV45: true }),
    }),
  };
});

import {
  GET as stepsRoute,
  POST as stepRoute,
} from "@/app/api/mobile/v1/topics/[topicId]/steps/route";
import { POST as checkupStart } from "@/app/api/mobile/v1/checkups/route";
import { GET as checkupView } from "@/app/api/mobile/v1/checkups/[sessionId]/route";
import { POST as checkupAnswer } from "@/app/api/mobile/v1/checkups/[sessionId]/answer/route";
import { POST as checkupHelp } from "@/app/api/mobile/v1/checkups/[sessionId]/help/route";
import { GET as lessonRoute } from "@/app/api/mobile/v1/lessons/[skillId]/route";
import { POST as lessonDone } from "@/app/api/mobile/v1/lessons/[skillId]/complete/route";
import { POST as journeyStart } from "@/app/api/mobile/v1/journeys/route";
import { POST as journeyExtra } from "@/app/api/mobile/v1/journeys/extra/route";
import { GET as journeyView } from "@/app/api/mobile/v1/journeys/[sessionId]/route";
import { POST as journeyAnswer } from "@/app/api/mobile/v1/journeys/[sessionId]/answer/route";
import { POST as journeyHelp } from "@/app/api/mobile/v1/journeys/[sessionId]/help/route";
import { POST as journeyLesson } from "@/app/api/mobile/v1/journeys/[sessionId]/lesson-done/route";
import { POST as journeyScene } from "@/app/api/mobile/v1/journeys/[sessionId]/scene/route";
import { GET as nextRoute } from "@/app/api/mobile/v1/next/route";
import { scriptedDxAnswer } from "@/diagnosis/checkup";
import type { DxQuestion } from "@/diagnosis/generators";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { setClassTopic } from "@/lib/class-topics";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild } from "@/lib/learners";
import { parentLearningInsights } from "@/lib/mobile-parent-insights";
import { allScenes } from "@/teaching/scenes";

const db = testDb();
state.db = db;
let made = 0;

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => {
  state.allowDraft = true;
  state.engine = false;
  state.production = false;
  state.v45 = false;
});
afterAll(() => db.$disconnect());

async function phoneChild(language: "en" | "af" = "en") {
  const parent = await db.user.create({
    data: { email: `mobile-p2-${++made}@example.com`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 6,
    avatarKey: "lion",
    language,
    homeLanguage: language,
    pin: "1234",
    consent: true,
  });
  const { token: device } = await createFamilyDevice(db, parent.id);
  const login = await childLogin(db, device, child.id, "1234");
  if (!login.ok) throw new Error("login failed");
  return { parentId: parent.id, childId: child.id, token: login.sessionToken };
}

async function siblingOf(parentId: string) {
  const child = await createChild(db, parentId, {
    nickname: "Sipho",
    gradeNumber: 6,
    avatarKey: "lion",
    language: "en",
    homeLanguage: "en",
    pin: "4321",
    consent: true,
  });
  const { token: device } = await createFamilyDevice(db, parentId);
  const login = await childLogin(db, device, child.id, "4321");
  if (!login.ok) throw new Error("login failed");
  return { childId: child.id, token: login.sessionToken };
}

const URL_ = "https://example.test/api/mobile/v1/x";
const get = (token: string, url = URL_) =>
  new Request(url, { headers: { authorization: `Bearer ${token}` } });
const post = (token: string, body: unknown) =>
  new Request(URL_, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
const sp = (sessionId: string) => ({ params: Promise.resolve({ sessionId }) });
const tp = (topicId: string) => ({ params: Promise.resolve({ topicId }) });
const kp = (skillId: string) => ({ params: Promise.resolve({ skillId }) });

/** Every key anywhere in a JSON value. */
function keys(v: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(v)) v.forEach((x) => keys(x, out));
  else if (v && typeof v === "object")
    for (const [k, x] of Object.entries(v)) {
      out.add(k);
      keys(x, out);
    }
  return out;
}
/** Keys that would give an answer, the marking or the parent's findings away. */
const SECRET_KEYS = [
  "answer",
  "correctAnswer",
  "workedStep",
  "wrong",
  "plan",
  "findings",
  "evidence",
  "overall",
  "parentText",
];
const noSecrets = (v: unknown) => {
  for (const k of SECRET_KEYS) expect(keys(v).has(k), k).toBe(false);
};

/** The Grade 6 fractions check-up topic and one of its target skills. */
async function fractions(code = "FR6-ADDSUB") {
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code },
    orderBy: { createdAt: "desc" },
    select: { id: true, topicId: true, childName: true, childNameAf: true },
  });
  return skill;
}

async function planItem(sessionId: string, index: number): Promise<DxQuestion> {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return (s.plan as unknown as { items: { q: DxQuestion }[] }).items[index].q;
}

/** A whole check-up through the phone, every answer wrong (so next steps open). */
async function wrongCheckup(token: string, topicId: string) {
  const start = await checkupStart(post(token, { topicId }));
  expect(start.status).toBe(201);
  const { sessionId } = await start.json();
  for (let guard = 0; guard < 60; guard++) {
    const v = await (await checkupView(get(token), sp(sessionId))).json();
    if (!v.current) return sessionId as string;
    const raw = await scriptedDxAnswer(db, sessionId, v.index, "wrong");
    const r = await checkupAnswer(post(token, { index: v.index, answer: raw }), sp(sessionId));
    expect(r.status).toBe(200);
  }
  throw new Error("check-up did not end");
}

/** Moves a finished session back `days` days (made-up history on an earlier day). */
async function moveBack(sessionId: string, days: number) {
  const ms = days * 86_400_000;
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  await db.practiceSession.update({
    where: { id: sessionId },
    data: {
      startedAt: new Date(s.startedAt.getTime() - ms),
      completedAt: s.completedAt ? new Date(s.completedAt.getTime() - ms) : null,
    },
  });
  for (const a of await db.attempt.findMany({ where: { practiceSessionId: sessionId } }))
    await db.attempt.update({
      where: { id: a.id },
      data: { answeredAt: new Date(a.answeredAt.getTime() - ms) },
    });
}

/**
 * Three days of check-ups, every answer wrong: enough evidence for next steps (never one day).
 * Two days give a skill only 4 sure answers of the 5 the rule needs; the rest was follow-ups,
 * which come by chance.
 */
async function wrongCheckups(token: string, topicId: string) {
  for (const days of [2, 1]) await moveBack(await wrongCheckup(token, topicId), days);
  return wrongCheckup(token, topicId);
}

describe("phone check-ups", () => {
  it("shows the topic's check-up, finds out without marking, and keeps answers on the server", async () => {
    const kid = await phoneChild();
    const skill = await fractions();
    const steps = await (await stepsRoute(get(kid.token), tp(skill.topicId))).json();
    expect(steps).toMatchObject({
      version: 1,
      topicId: skill.topicId,
      showsDraft: true,
      checkup: { firstTime: true, unfinished: false, doneToday: false },
      journeys: [],
      steps: [],
    });
    noSecrets(steps);

    const first = await checkupStart(post(kid.token, { topicId: skill.topicId }));
    expect(first.status).toBe(201);
    const { sessionId, resumed } = await first.json();
    expect(resumed).toBe(false);
    // Started again (a lost reply): the same unfinished check-up, not a second one.
    const again = await checkupStart(post(kid.token, { topicId: skill.topicId }));
    expect(again.status).toBe(200);
    expect(await again.json()).toMatchObject({ sessionId, resumed: true });

    const v = await (await checkupView(get(kid.token), sp(sessionId))).json();
    expect(v).toMatchObject({ kind: "checkup", index: 0, completed: false, help: null });
    expect(v.current.prompt).toEqual(expect.any(String));
    expect(v.current.hint).toBeNull(); // hints only in "practise with hints"
    expect("visualText" in v.current).toBe(true);
    noSecrets(v);

    // A check-up finds out: nothing about right or wrong.
    const q = await planItem(sessionId, 0);
    const raw = await scriptedDxAnswer(db, sessionId, 0, "right");
    const res = await checkupAnswer(post(kid.token, { index: 0, answer: raw }), sp(sessionId));
    expect(res.status).toBe(200);
    const answered = await res.json();
    expect(answered).toEqual({
      version: 1,
      replayed: false,
      finished: false,
      feedback: null,
      help: null,
      xp: null,
      sticker: null,
      // Decision 271: maybe "How did you choose your answer?" (never right or wrong).
      reasonAsk:
        answered.reasonAsk === null
          ? null
          : { choices: expect.arrayContaining([expect.any(Object)]) },
    });
    // The same answer sent again (the first reply was lost): recorded once, still no marking.
    const replay = await checkupAnswer(post(kid.token, { index: 0, answer: raw }), sp(sessionId));
    expect(await replay.json()).toMatchObject({ replayed: true, feedback: null, help: null });
    expect(await db.attempt.count({ where: { practiceSessionId: sessionId } })).toBe(1);
    // A different answer for the same question is refused.
    const other = q.type === "multiple_choice" ? q.choices.find((c) => c.key !== raw)!.key : "999";
    const diff = await checkupAnswer(post(kid.token, { index: 0, answer: other }), sp(sessionId));
    expect(diff.status).toBe(409);
    // Free text and oversized bodies never reach the engine.
    const bad = await checkupAnswer(
      post(kid.token, { index: 1, answer: "x".repeat(51) }),
      sp(sessionId),
    );
    expect(bad.status).toBe(400);
    const extra = await checkupAnswer(
      post(kid.token, { index: 1, answer: "1", note: "hi" }),
      sp(sessionId),
    );
    expect(extra.status).toBe(400);
  });

  it("opens next steps in order: lesson first, then practice with the help ladder", async () => {
    const kid = await phoneChild();
    const skill = await fractions();
    const checkupId = await wrongCheckups(kid.token, skill.topicId);
    // Finished: the last answer earned XP; tomorrow for another check-up.
    const done = await (await checkupView(get(kid.token), sp(checkupId))).json();
    expect(done).toMatchObject({ completed: true, current: null });
    expect(done.xpEarned).toBeGreaterThan(0);
    const today = await checkupStart(post(kid.token, { topicId: skill.topicId }));
    expect(today.status).toBe(409);
    expect(await today.json()).toEqual({ error: "done_today" });

    const steps = await (await stepsRoute(get(kid.token), tp(skill.topicId))).json();
    expect(steps.checkup).toMatchObject({ doneToday: true, firstTime: false });
    noSecrets(steps);
    const plan = steps.steps[0];
    expect(plan.steps.map((s: { kind: string }) => s.kind)).toEqual([
      "lesson",
      "guided",
      "independent",
      "retest",
    ]);
    expect(plan.steps[0].status).toBe("next");
    // A later step cannot be started before its turn.
    const early = await stepRoute(
      post(kid.token, { skillId: plan.skillId, kind: "independent" }),
      tp(skill.topicId),
    );
    expect(early.status).toBe(409);
    expect(await early.json()).toEqual({ error: "not_next" });

    const lessonStep = await stepRoute(
      post(kid.token, { skillId: plan.skillId, kind: "lesson" }),
      tp(skill.topicId),
    );
    expect(await lessonStep.json()).toMatchObject({ kind: "lesson", explanation: 1 });
    const lesson = await (
      await lessonRoute(get(kid.token, `${URL_}?way=1`), kp(plan.skillId))
    ).json();
    expect(lesson).toMatchObject({ skillId: plan.skillId, explanation: 1, english: false });
    expect(lesson.steps.length).toBeGreaterThan(0);
    for (const s of lesson.steps) expect("visualText" in s).toBe(true);
    // MIF1.2: opening the lesson is recorded at once (not finished yet), so answers later that
    // day count as straight after teaching even if the child never taps "I've read it".
    const opened = await db.practiceSession.findMany({
      where: { learnerProfileId: kid.childId, skillId: plan.skillId, kind: "lesson" },
      select: { completedAt: true },
    });
    expect(opened).toEqual([{ completedAt: null }]);

    // "I've read it" sent twice: one lesson recorded (the opened one, now finished).
    const read = await lessonDone(post(kid.token, { explanation: 1 }), kp(plan.skillId));
    expect(await read.json()).toEqual({ version: 1, done: true, replayed: false });
    const twice = await lessonDone(post(kid.token, { explanation: 1 }), kp(plan.skillId));
    expect(await twice.json()).toEqual({ version: 1, done: true, replayed: true });
    expect(
      await db.practiceSession.count({
        where: { learnerProfileId: kid.childId, skillId: plan.skillId, kind: "lesson" },
      }),
    ).toBe(1);
    // The other explanation read straight after is a real second reading, recorded once.
    if (lesson.hasOtherWay) {
      const other = await lessonDone(post(kid.token, { explanation: 2 }), kp(plan.skillId));
      expect(await other.json()).toEqual({ version: 1, done: true, replayed: false });
      expect(
        await db.practiceSession.count({
          where: { learnerProfileId: kid.childId, skillId: plan.skillId, kind: "lesson" },
        }),
      ).toBe(2);
    }

    // "Practise with hints": a wrong first try opens help; the answer stays secret meanwhile.
    const guided = await stepRoute(
      post(kid.token, { skillId: plan.skillId, kind: "guided" }),
      tp(skill.topicId),
    );
    expect(guided.status).toBe(201);
    const { sessionId } = await guided.json();
    const v = await (await checkupView(get(kid.token), sp(sessionId))).json();
    expect(v.kind).toBe("guided");
    noSecrets(v);
    const wrong = await scriptedDxAnswer(db, sessionId, v.index, "wrong");
    const first = await (
      await checkupAnswer(
        post(kid.token, { index: v.index, answer: wrong, hintShown: true }),
        sp(sessionId),
      )
    ).json();
    expect(first.feedback).toEqual({
      correct: false,
      correctAnswer: "",
      workedStep: "",
      mixUp: null,
    });
    expect(first.help?.step).toMatch(/again|twin/);
    // The hint opened before the first try is recorded (that answer is never independent).
    const attempt = await db.attempt.findFirstOrThrow({
      where: { practiceSessionId: sessionId, questionIndex: v.index },
    });
    const hadHint = (await planItem(sessionId, v.index)).hint;
    expect(attempt.hintShown).toBe(!!hadHint);
    // The help cannot be skipped from the phone.
    const skip = await checkupAnswer(
      post(kid.token, { index: v.index + 1, answer: "1" }),
      sp(sessionId),
    );
    expect(skip.status).toBe(409);
    expect(await skip.json()).toEqual({ error: "help_open" });
    // The lost reply again: the same help, still no answer.
    const replay = await (
      await checkupAnswer(post(kid.token, { index: v.index, answer: wrong }), sp(sessionId))
    ).json();
    expect(replay).toMatchObject({ replayed: true, feedback: { correctAnswer: "" } });
    expect(replay.help.step).toBe(first.help.step);
    // "Show me the answer": now it is explained.
    const shown = await checkupHelp(
      post(kid.token, { index: v.index, step: first.help.step, gaveUp: true }),
      sp(sessionId),
    );
    expect(shown.status).toBe(200);
    const body = await shown.json();
    expect(body.explained.correctAnswer).not.toBe("");
    // Sent again: refused, nothing recorded twice.
    const again = await checkupHelp(
      post(kid.token, { index: v.index, step: first.help.step, gaveUp: true }),
      sp(sessionId),
    );
    expect(again.status).toBe(409);
    // After help, the replay of the first answer now explains it.
    const later = await (
      await checkupAnswer(post(kid.token, { index: v.index, answer: wrong }), sp(sessionId))
    ).json();
    // Whichever help step came ("again" or "twin"), once it is over the replay explains.
    expect(later).toMatchObject({ replayed: true, help: null, feedback: { correct: false } });
    expect(later.feedback.correctAnswer).not.toBe("");
  });

  it("another family's child and a brother or sister cannot see or change a check-up", async () => {
    const kid = await phoneChild();
    const other = await phoneChild();
    const sib = await siblingOf(kid.parentId);
    const skill = await fractions();
    const { sessionId } = await (
      await checkupStart(post(kid.token, { topicId: skill.topicId }))
    ).json();
    const raw = await scriptedDxAnswer(db, sessionId, 0, "right");
    for (const token of [other.token, sib.token]) {
      expect((await checkupView(get(token), sp(sessionId))).status).toBe(404);
      const a = await checkupAnswer(post(token, { index: 0, answer: raw }), sp(sessionId));
      expect(a.status).toBe(404);
      const h = await checkupHelp(
        post(token, { index: 0, step: "again", gaveUp: true }),
        sp(sessionId),
      );
      expect(h.status).toBe(404);
    }
    expect(await db.attempt.count({ where: { practiceSessionId: sessionId } })).toBe(0);
    // No session token, or a made-up one.
    expect((await checkupView(new Request(URL_), sp(sessionId))).status).toBe(401);
    expect((await checkupView(get("x".repeat(40)), sp(sessionId))).status).toBe(401);
  });

  it("a skill with one explanation: 'another way' shows it again and a resend records nothing", async () => {
    const kid = await phoneChild();
    // Every skill has two explanations today: take the second one away from a skill no other
    // test here uses (retired content is never shown), and put it back afterwards.
    const skill = await db.diagnosticSkill.findFirstOrThrow({
      where: { topic: { grade: { number: 6 } }, code: { not: "FR6-ADDSUB" } },
      orderBy: { code: "asc" },
      select: { id: true },
    });
    const second = await db.skillLesson.findMany({
      where: { skillId: skill.id, explanation: 2 },
      select: { id: true, status: true },
    });
    await db.skillLesson.updateMany({
      where: { id: { in: second.map((l) => l.id) } },
      data: { status: "retired" },
    });
    onTestFinished(async () => {
      for (const l of second)
        await db.skillLesson.update({ where: { id: l.id }, data: { status: l.status } });
    });
    const way2 = await (await lessonRoute(get(kid.token, `${URL_}?way=2`), kp(skill.id))).json();
    expect(way2).toMatchObject({ explanation: 1, hasOtherWay: false });
    const read = await lessonDone(post(kid.token, { explanation: 2 }), kp(skill.id));
    expect(await read.json()).toEqual({ version: 1, done: true, replayed: false });
    const resent = await lessonDone(post(kid.token, { explanation: 2 }), kp(skill.id));
    expect(await resent.json()).toEqual({ version: 1, done: true, replayed: true });
    const rows = await db.practiceSession.findMany({
      where: { learnerProfileId: kid.childId, skillId: skill.id, kind: "lesson" },
      select: { plan: true },
    });
    expect(rows.map((r) => r.plan)).toEqual([{ explanation: 1 }]);
  });

  it("Priority 2 routes work in production too (founder directive, 22 December 2026)", async () => {
    // One application: no production-only 404. A signed-in child still needs a real token.
    const kid = await phoneChild();
    const skill = await fractions();
    state.production = true;
    state.engine = true;
    expect((await stepsRoute(get(kid.token), tp(skill.topicId))).status).toBe(200);
    expect((await checkupStart(post(kid.token, { topicId: skill.topicId }))).status).toBe(201);
    expect(await db.practiceSession.count({ where: { learnerProfileId: kid.childId } })).toBe(1);
    expect((await stepsRoute(get("x".repeat(43)), tp(skill.topicId))).status).toBe(401);
  });

  it("in production with drafts off (the real setting), unapproved content is never offered", async () => {
    const kid = await phoneChild();
    const skill = await fractions();
    state.production = true;
    state.engine = true;
    state.allowDraft = false;
    // The test database has no founder approval applied: the check-up content is still draft.
    expect((await stepsRoute(get(kid.token), tp(skill.topicId))).status).toBe(404);
    expect((await checkupStart(post(kid.token, { topicId: skill.topicId }))).status).toBe(404);
    expect((await lessonRoute(get(kid.token), kp(skill.id))).status).toBe(404);
    expect(await db.practiceSession.count({ where: { learnerProfileId: kid.childId } })).toBe(0);
    expect(await db.skillJourney.count({ where: { learnerProfileId: kid.childId } })).toBe(0);
  });

  it("Afrikaans children get Afrikaans names; drafts off offers nothing", async () => {
    const kid = await phoneChild("af");
    const skill = await fractions();
    await wrongCheckups(kid.token, skill.topicId);
    const steps = await (await stepsRoute(get(kid.token), tp(skill.topicId))).json();
    const names = steps.steps.map((p: { name: string }) => p.name);
    const af = await db.diagnosticSkill.findMany({
      where: { id: { in: steps.steps.map((p: { skillId: string }) => p.skillId) } },
      select: { childNameAf: true },
    });
    expect(names.sort()).toEqual(af.map((s) => s.childNameAf).sort());
    const lesson = await (await lessonRoute(get(kid.token), kp(steps.steps[0].skillId))).json();
    expect(lesson.title).toBe(steps.steps[0].name);

    // The check-up content is still a draft: with drafts off (production) none of it is offered.
    state.allowDraft = false;
    expect((await stepsRoute(get(kid.token), tp(skill.topicId))).status).toBe(404);
    expect((await checkupStart(post(kid.token, { topicId: skill.topicId }))).status).toBe(404);
    expect((await lessonRoute(get(kid.token), kp(skill.id))).status).toBe(404);
  });
});

/** Made-up check-up answers that make `code` "likely" on a skill (3 times, 2 days, 3 kinds). */
async function likelyMixUp(learnerId: string, skillCode: string, code: string) {
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: skillCode },
    orderBy: { createdAt: "desc" },
  });
  const items = await db.diagnosticItem.findMany({
    where: { skillId: skill.id },
    orderBy: { generatorKey: "asc" },
  });
  const day = (n: number) => new Date(Date.now() + n * 86_400_000);
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learnerId,
      topicId: skill.topicId,
      kind: "checkup",
      completedAt: day(-2),
    },
  });
  for (const [k, d] of [-3, -3, -2].entries())
    await db.attempt.create({
      data: {
        practiceSessionId: session.id,
        learnerProfileId: learnerId,
        objectiveId: items[k % items.length].objectiveId,
        questionIndex: k,
        shown: {},
        answerGiven: "1",
        isCorrect: false,
        diagnosticItemId: items[k % items.length].id,
        skillId: skill.id,
        category: items[k % items.length].category,
        misconceptionCode: code,
        answeredAt: day(d),
      },
    });
  return skill;
}

describe("phone teaching journeys", () => {
  it("are off without the TEACHING_ENGINE switch", async () => {
    const kid = await phoneChild();
    const skill = await likelyMixUp(kid.childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS");
    const r = await journeyStart(post(kid.token, { skillId: skill.id }));
    expect(r.status).toBe(404);
    expect((await journeyExtra(post(kid.token, { skillId: skill.id }))).status).toBe(404);
    const steps = await (await stepsRoute(get(kid.token), tp(skill.topicId))).json();
    expect(steps.journeys).toEqual([]);
  });

  it("start with the lesson the engine asks for, then ask without marking; resume and replay safely", async () => {
    state.engine = true;
    const kid = await phoneChild();
    const skill = await likelyMixUp(kid.childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS");
    const steps = await (await stepsRoute(get(kid.token), tp(skill.topicId))).json();
    expect(steps.journeys).toEqual([
      expect.objectContaining({ skillId: skill.id, name: skill.childName, state: "start" }),
    ]);
    // A skill the journey teaches has no separate steps.
    expect(steps.steps.some((p: { skillId: string }) => p.skillId === skill.id)).toBe(false);
    const step = await stepRoute(
      post(kid.token, { skillId: skill.id, kind: "lesson" }),
      tp(skill.topicId),
    );
    expect(step.status).toBe(409);
    expect(await step.json()).toEqual({ error: "in_journey" });
    // Its lessons come from the journey alone: the engine decides when explanation 2 comes.
    for (const way of [1, 2]) {
      const l = await lessonRoute(get(kid.token, `${URL_}?way=${way}`), kp(skill.id));
      expect(l.status).toBe(409);
      expect(await l.json()).toEqual({ error: "in_journey" });
      const d = await lessonDone(post(kid.token, { explanation: way }), kp(skill.id));
      expect(d.status).toBe(409);
    }
    expect(
      await db.practiceSession.count({
        where: { learnerProfileId: kid.childId, skillId: skill.id, kind: "lesson" },
      }),
    ).toBe(0);

    const start = await journeyStart(post(kid.token, { skillId: skill.id }));
    expect(start.status).toBe(200);
    const { sessionId } = await start.json();
    // Tapped again: the same sitting carries on.
    expect(await (await journeyStart(post(kid.token, { skillId: skill.id }))).json()).toMatchObject(
      {
        sessionId,
      },
    );

    // Explanation 1 is the teaching scene for the child's own mix-up (FR-005), one frame at a
    // time from the server (trusted delivery, 19 December 2026).
    let v = await (await journeyView(get(kid.token), sp(sessionId))).json();
    expect(v).toMatchObject({ lessonExplanation: 1, current: null, mode: null, showsDraft: true });
    expect(v.lesson).toBeNull();
    expect(v.scene).toMatchObject({ why: "lesson", step: 1 });
    const lib = allScenes().find((l) => l.difficultyId === "FR-005")!;
    expect(v.scene.frame.frameId).toBe(lib.entryFrame);
    noSecrets(v);
    expect(JSON.stringify(v)).not.toMatch(
      /"(route|correct|correctOptionId|onCorrect|onOther|frames)":/,
    );
    // No answers before the lesson is read.
    const tooSoon = await journeyAnswer(post(kid.token, { index: 0, answer: "1" }), sp(sessionId));
    expect(tooSoon.status).toBe(409);
    expect(await tooSoon.json()).toEqual({ error: "lesson_first" });
    // "Lesson finished" cannot skip the scene, whichever explanation it names.
    expect((await journeyLesson(post(kid.token, { explanation: 2 }), sp(sessionId))).status).toBe(
      409,
    );
    const skip = await journeyLesson(post(kid.token, { explanation: 1 }), sp(sessionId));
    expect(skip.status).toBe(409);
    expect(await skip.json()).toEqual({ error: "scene_first" });
    // Later frames, made-up choices and bad input are refused.
    const later = Object.keys(lib.frames).find((f) => f !== lib.entryFrame)!;
    const ahead = await journeyScene(
      post(kid.token, { frameId: later, choiceId: null }),
      sp(sessionId),
    );
    expect(ahead.status).toBe(409);
    expect(await ahead.json()).toEqual({ error: "not_current" });
    for (const body of [{ frameId: "x y" }, { frameId: lib.entryFrame, choiceId: "1; drop" }, {}])
      expect((await journeyScene(post(kid.token, body), sp(sessionId))).status).toBe(400);
    // Another family, and a brother or sister, cannot move the scene.
    for (const token of [(await phoneChild()).token, (await siblingOf(kid.parentId)).token])
      expect(
        (
          await journeyScene(
            post(token, { frameId: lib.entryFrame, choiceId: null }),
            sp(sessionId),
          )
        ).status,
      ).toBe(404);
    // The child works through it, still mixed up: each answer brings only the next frame.
    const shown = new Set<string>();
    for (let i = 0; i < 80 && v.scene; i++) {
      const frame = v.scene.frame;
      shown.add(frame.frameId);
      const route = lib.frames[frame.frameId].route;
      const choiceId =
        route.kind === "choice"
          ? (frame.action.choices
              .map((c: { id: string }) => c.id)
              .find((c: string) => c !== route.correct) ?? route.correct)
          : null;
      const r = await journeyScene(
        post(kid.token, { frameId: frame.frameId, choiceId }),
        sp(sessionId),
      );
      expect(r.status).toBe(200);
      const next = await r.json();
      expect(next.replayed).toBe(false);
      noSecrets(next);
      expect(JSON.stringify(next)).not.toMatch(
        /"(route|correct|correctOptionId|onCorrect|onOther|frames)":/,
      );
      if (i === 0) {
        // A tap sent twice (a weak connection) changes nothing.
        const again = await journeyScene(
          post(kid.token, { frameId: frame.frameId, choiceId }),
          sp(sessionId),
        );
        expect(await again.json()).toMatchObject({ replayed: true });
      }
      v = next;
    }
    expect(v.scene).toBeNull();
    expect(shown.size).toBeGreaterThan(3);
    // The scene is teaching, not marking: it wrote no answers.
    expect(await db.attempt.count({ where: { practiceSessionId: sessionId } })).toBe(0);
    const readAgain = await journeyLesson(post(kid.token, { explanation: 1 }), sp(sessionId));
    expect(await readAgain.json()).toEqual({ version: 1, done: true, replayed: true });

    v = await (await journeyView(get(kid.token), sp(sessionId))).json();
    expect(v).toMatchObject({ lesson: null, mode: "lesson-check", feedback: false, index: 0 });
    expect(v.current.hint).toBeNull();
    noSecrets(v);

    // An "another way" scene open in a sitting: its questions wait until the scene is done.
    {
      const row = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
      const plan = row.plan as Record<string, unknown>;
      const other = allScenes().find((l) => l.difficultyId === "FR-006")!;
      const scene = {
        difficultyId: other.difficultyId,
        lessonId: other.lessonId,
        revision: other.revision,
        why: "another-way",
        frameId: other.entryFrame,
        steps: [],
        done: false,
      };
      await db.practiceSession.update({
        where: { id: sessionId },
        data: { plan: { ...plan, scene } },
      });
      const wait = await journeyAnswer(post(kid.token, { index: 0, answer: "1" }), sp(sessionId));
      expect(wait.status).toBe(409);
      expect(await wait.json()).toEqual({ error: "scene_first" });
      await db.practiceSession.update({ where: { id: sessionId }, data: { plan: plan as object } });
    }

    // A question that finds out says nothing about right or wrong; replay is safe.
    const q = await planItem(sessionId, 0);
    const res = await journeyAnswer(post(kid.token, { index: 0, answer: q.answer }), sp(sessionId));
    expect(await res.json()).toMatchObject({ replayed: false, feedback: null, help: null });
    const replay = await journeyAnswer(
      post(kid.token, { index: 0, answer: q.answer }),
      sp(sessionId),
    );
    expect(await replay.json()).toMatchObject({
      replayed: true,
      feedback: null,
      help: null,
      xp: null,
    });
    expect(await db.attempt.count({ where: { practiceSessionId: sessionId } })).toBe(1);

    // Another family, and a brother or sister, cannot see or change the sitting.
    const other = await phoneChild();
    const sib = await siblingOf(kid.parentId);
    for (const token of [other.token, sib.token]) {
      expect((await journeyView(get(token), sp(sessionId))).status).toBe(404);
      expect(
        (await journeyAnswer(post(token, { index: 1, answer: "1" }), sp(sessionId))).status,
      ).toBe(404);
      expect(
        (await journeyHelp(post(token, { index: 1, step: "again", gaveUp: true }), sp(sessionId)))
          .status,
      ).toBe(404);
      expect((await journeyLesson(post(token, { explanation: 1 }), sp(sessionId))).status).toBe(
        404,
      );
    }
    expect(await db.attempt.count({ where: { practiceSessionId: sessionId } })).toBe(1);

    // "Lesson finished" for a sitting that never had a lesson: refused, not "already done".
    const row = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    const plan = row.plan as { items: { purpose: string }[] };
    await db.practiceSession.update({
      where: { id: sessionId },
      data: { plan: { ...plan, items: plan.items.map((i) => ({ ...i, purpose: "check" })) } },
    });
    const noLesson = await journeyLesson(post(kid.token, { explanation: 1 }), sp(sessionId));
    expect(noLesson.status).toBe(409);
    expect(await noLesson.json()).toEqual({ error: "no_lesson" });

    // Switched off again: the journey routes are gone, the record stays.
    state.engine = false;
    expect((await journeyView(get(kid.token), sp(sessionId))).status).toBe(404);
  });
});

describe("phone teaching journeys under engine v4.5 (synthetic testing, FD-0067)", () => {
  it("lesson-done sent again after the lesson is a replay, though v4.5 asks practice first (correction d)", async () => {
    state.engine = true;
    state.v45 = true;
    const kid = await phoneChild();
    const skill = await likelyMixUp(kid.childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS");
    const start = await journeyStart(post(kid.token, { skillId: skill.id }));
    expect(start.status).toBe(200);
    const { sessionId } = await start.json();
    const journey = await db.skillJourney.findFirstOrThrow({
      where: { learnerProfileId: kid.childId },
    });
    expect(journey.rulesVersion).toBe("v4.5");
    let v = await (await journeyView(get(kid.token), sp(sessionId))).json();
    expect(v.lessonExplanation).toBe(1);
    if (v.scene) {
      const lib =
        allScenes().find((l) => l.difficultyId === v.scene.difficultyId) ??
        allScenes().find((l) => l.difficultyId === "FR-005")!;
      for (let i = 0; i < 80 && v.scene; i++) {
        const frame = v.scene.frame;
        const route = lib.frames[frame.frameId].route;
        const choiceId = route.kind === "choice" ? route.correct : null;
        const r = await journeyScene(
          post(kid.token, { frameId: frame.frameId, choiceId }),
          sp(sessionId),
        );
        expect(r.status).toBe(200);
        v = await r.json();
      }
      expect(v.scene).toBeNull();
    } else {
      const done = await journeyLesson(post(kid.token, { explanation: 1 }), sp(sessionId));
      expect(await done.json()).toEqual({ version: 1, done: true, replayed: false });
    }
    // v4.5: the first question after the lesson is guided practice, not "after the lesson".
    const row = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    const plan = row.plan as { taught?: boolean; items: { purpose: string }[] };
    expect(plan.taught).toBe(true);
    expect(plan.items[0]?.purpose).toBe("practice");
    // The phone lost the reply and sends "lesson finished" again: already done, nothing new.
    const again = await journeyLesson(post(kid.token, { explanation: 1 }), sp(sessionId));
    expect(again.status).toBe(200);
    expect(await again.json()).toEqual({ version: 1, done: true, replayed: true });
    expect(await db.attempt.count({ where: { practiceSessionId: sessionId } })).toBe(0);
    // A sitting that never had a lesson is still refused.
    await db.practiceSession.update({
      where: { id: sessionId },
      data: {
        plan: {
          ...plan,
          taught: undefined,
          items: plan.items.map((i) => ({ ...i, purpose: "check" })),
        },
      },
    });
    const noLesson = await journeyLesson(post(kid.token, { explanation: 1 }), sp(sessionId));
    expect(noLesson.status).toBe(409);
    expect(await noLesson.json()).toEqual({ error: "no_lesson" });
  });
});

describe("parent insights adapter (no phone route until parent sign-in, D2)", () => {
  it("answers only for the parent's own child", async () => {
    state.engine = true;
    const kid = await phoneChild();
    const other = await phoneChild();
    const skill = await fractions();
    await wrongCheckups(kid.token, skill.topicId);
    await likelyMixUp(kid.childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS");
    await journeyStart(post(kid.token, { skillId: (await fractions()).id }));
    const opts = { allowDraftContent: true, teachingEngine: true };
    const mine = await parentLearningInsights(db, kid.parentId, kid.childId, opts);
    expect(mine).toMatchObject({ version: 1, child: { id: kid.childId, gradeNumber: 6 } });
    // The fractions check-up the child answered (other Grade 6 topics are listed too, unanswered).
    const found = mine!.checkups.find((c) => c.topicId === skill.topicId);
    expect(found).toBeDefined();
    const fr = found!;
    expect(fr.topicId).toBe(skill.topicId);
    // How thin the evidence is, "not sure yet" answers, and the next steps, as the website shows.
    expect(fr.notSure).toEqual(expect.any(Number));
    expect(fr.plans.length).toBeGreaterThan(0);
    expect(fr.plans[0].steps[0]).toEqual({
      kind: expect.any(String),
      status: expect.any(String),
    });
    for (const s of fr.skills)
      expect(s.evidence).toEqual({ answers: expect.any(Number), days: expect.any(Number) });
    expect(fr.skills.some((s) => s.evidence.days >= 2)).toBe(true);
    expect(mine!.learningBrain[0].skills.length).toBeGreaterThan(0);
    expect(mine!.journeys[0].view.status).toEqual(expect.any(String));
    // Never the Brain's internal input.
    expect(keys(mine).has("input")).toBe(false);
    // Another parent's child: nothing at all.
    expect(await parentLearningInsights(db, other.parentId, kid.childId, opts)).toBeNull();
    expect(await parentLearningInsights(db, kid.parentId, other.childId, opts)).toBeNull();
    // Switched off: no journeys.
    const off = await parentLearningInsights(db, kid.parentId, kid.childId, {
      ...opts,
      teachingEngine: false,
    });
    expect(off!.journeys).toEqual([]);
  });
});

describe("phone 'Start learning' button (GET next)", () => {
  it("names one activity from the child's own evidence, then follows the check-up it started", async () => {
    const kid = await phoneChild();
    const skill = await fractions();
    // The child's class is on fractions ("What I'm doing in class now"): that check-up comes
    // first, before Grade 6 topics earlier in the year (22 December 2026).
    expect(
      await setClassTopic(db, kid.childId, skill.topicId, {
        gradeNumber: 6,
        allowDraftContent: true,
      }),
    ).toBe(true);
    const first = await nextRoute(get(kid.token));
    expect(first.status).toBe(200);
    const a = await first.json();
    noSecrets(a);
    expect(a.next).toMatchObject({ kind: "checkup", topicId: skill.topicId, why: "discover" });
    expect(a.showsDraft).toBe(true);

    // Opening it through the existing check-up route; the button then carries on with it.
    expect((await checkupStart(post(kid.token, { topicId: skill.topicId }))).status).toBe(201);
    const b = await (await nextRoute(get(kid.token))).json();
    expect(b.next).toMatchObject({ kind: "checkup", resume: true });

    // A brother or sister's button is about their own evidence only.
    const sib = await siblingOf(kid.parentId);
    const c = await (await nextRoute(get(sib.token))).json();
    expect(c.next).toMatchObject({ kind: "checkup", why: "discover" });
  });

  it("needs a signed-in child, offers nothing with drafts off, also in production", async () => {
    expect((await nextRoute(new Request(URL_))).status).toBe(401);
    const kid = await phoneChild();
    state.allowDraft = false;
    const off = await (await nextRoute(get(kid.token))).json();
    expect(off).toMatchObject({ next: { kind: "none" }, skillName: null, showsDraft: false });
    state.production = true;
    const prod = await (await nextRoute(get(kid.token))).json();
    expect(prod).toMatchObject({ next: { kind: "none" }, showsDraft: false });
    expect((await nextRoute(new Request(URL_))).status).toBe(401);
  });
});
