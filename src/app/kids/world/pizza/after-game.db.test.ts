/**
 * LE7.09 and LE7.18, with a real database and made-up children: "Practise with help" after a hard
 * Pizza Shop game asks the shared planner first, never opens a topic that rests, and never a
 * topic the game did not suggest; and with the intelligent homepage switch the shop sends no
 * star-funded decorations while the stored choice stays. Switch off: exactly as before.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  learner: undefined as unknown,
  deviceId: "none",
}));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/child-session")>()),
  requireChild: async () => ({ learner: state.learner, deviceId: state.deviceId }),
}));

import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { type Card, kitchenTarget } from "@/games/pizza/orders";
import {
  checkupAnswers,
  DAY,
  driveSitting,
  makeFamily,
  planItems,
  skillRow,
} from "@/learning/engine/__fixtures__/journeys";
import { startSkillSitting, stopJourneySitting } from "@/learning/engine/sitting";
import { heldObjectives } from "@/learning/planner/held-objectives";
import { POST as phoneRoute } from "@/app/api/mobile/v1/pizza/route";
import * as home from "@/learning/planner/home";
import { homeEn } from "@/i18n/home-en";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { resetConfigForTests } from "@/lib/config";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { getChild } from "@/lib/learners";
import {
  hasPracticeQuestions,
  scriptedAnswer,
  startPractice,
  submitAnswer,
  submitHelp,
} from "@/practice/session";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import PracticePage from "@/app/kids/practice/[sessionId]/page";
import { pizzaAction, practiseAfterGameAction, practiseAgainAfterGameAction } from "./actions";

const db = testDb();
state.db = db;

function switchTo(on: boolean, slice1 = false) {
  for (const [k, v] of [
    ["TEACHING_ENGINE", "true"],
    ["ALLOW_DRAFT_CONTENT", "true"],
    ["PIZZA_SHOP", "true"],
    ["INTELLIGENT_HOME", String(on)],
    ["B51_SLICE1", String(slice1)],
  ])
    vi.stubEnv(k, v);
  resetConfigForTests();
}
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => switchTo(true));
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function child() {
  const f = await makeFamily(db, `after-game-${++made}@example.test`);
  const { device, token } = await createFamilyDevice(db, f.parentId);
  state.learner = await getChild(db, f.parentId, f.childId);
  state.deviceId = device.id;
  return { ...f, deviceToken: token };
}
type Body = {
  gameId: string;
  skin: string;
  skins: { key: string; unlocked: boolean }[];
  check: { kind: string; topicId?: string; bonus?: number | null; passed?: boolean };
  stars: { total: number };
  result?: { stars?: number };
  previous?: { correct: number; bonus: number; passed?: boolean };
  sessionId: string;
};
const call = async (raw: unknown) => {
  const r = await pizzaAction(raw);
  return { status: r.status, body: r.body as unknown as Body };
};
/** The same child on the phone, through its own route. */
async function phoneOf(f: { deviceToken: string; childId: string }) {
  const login = await childLogin(db, f.deviceToken, f.childId, "1234");
  if (!login.ok) throw new Error("login failed");
  return async (body: object) => {
    const request = new Request("https://example.test/api", {
      method: "POST",
      headers: {
        authorization: `Bearer ${login.sessionToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(body),
    });
    return (await (await phoneRoute(request)).json()) as Body;
  };
}
/** A finished game where the child needed help with every order. */
async function hardGame(topicId: string) {
  const { gameId } = (await call({ op: "start", topicId })).body;
  for (let slot = 0; slot < 5; slot++) {
    await call({ op: "help", gameId, slot });
    const g = await db.gameSession.findUniqueOrThrow({ where: { id: gameId } });
    const card = (g.orders as unknown as Card[])[slot];
    const target = kitchenTarget(card.kitchen);
    const answer = target === null ? { choiceId: card.answerId } : { value: target };
    await call({ op: "answer", gameId, slot, ...answer });
    expect((await call({ op: "served", gameId, slot })).status).toBe(200);
  }
  const { check } = (await call({ op: "view", gameId })).body;
  expect(check).toEqual({ kind: "practice", topicId });
  return gameId;
}
/** Every order right at the first try, without help: the check is offered. */
async function goodOrders(gameId: string) {
  const served = [];
  for (let slot = 0; slot < 5; slot++) {
    const g = await db.gameSession.findUniqueOrThrow({ where: { id: gameId } });
    const card = (g.orders as unknown as Card[])[slot];
    const target = kitchenTarget(card.kitchen);
    const answer = target === null ? { choiceId: card.answerId } : { value: target };
    await call({ op: "answer", gameId, slot, ...answer });
    served.push(await call({ op: "served", gameId, slot }));
  }
  return served;
}
/** Where the tap leads (redirect() throws its target). */
const tap = async (topicId: string, action = practiseAfterGameAction) => {
  const e = await action(topicId).then(
    () => null,
    (error: { digest?: string }) => error,
  );
  const url = e?.digest?.split(";")[2];
  if (!url) throw e;
  return url;
};
const sessions = (learnerProfileId: string) =>
  db.practiceSession.findMany({ where: { learnerProfileId, completedAt: null } });

describe("practise after a hard game", () => {
  it("opens the Brain's own step where it leads on that topic", async () => {
    const f = await child();
    const skill = await checkupAnswers(db, f.childId, "FR6-ADDSUB", new Date(), {
      answers: 6,
      right: 0,
      days: 3,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    await hardGame(skill.topicId);
    expect(await tap(skill.topicId)).toMatch(/^\/kids\/journey\//);
    // Switch off: ordinary practice, as before.
    switchTo(false);
    expect(await tap(skill.topicId)).toMatch(/^\/kids\/practice\//);
  }, 120_000);

  it("ordinary practice on that topic when the planner has no step for it", async () => {
    const f = await child();
    const { topicId } = await skillRow(db, "FR6-ADDSUB");
    await hardGame(topicId);
    // Suggestions switched off by the parent: the planner says nothing.
    await db.learnerProfile.update({ where: { id: f.childId }, data: { missionsOn: false } });
    const url = await tap(topicId);
    const [s] = await sessions(f.childId);
    expect(url).toBe(`/kids/practice/${s.id}`);
    expect(s).toMatchObject({ topicId, activity: "round" });
  }, 120_000);

  it("a screen left open while the topic began to rest starts nothing", async () => {
    const f = await child();
    const { topicId } = await skillRow(db, "FR6-ADDSUB");
    await hardGame(topicId);
    await referredJourney(db, f.childId, new Date());
    expect(await tap(topicId)).toBe(`/kids/topics/${topicId}`);
    expect(await sessions(f.childId)).toEqual([]);
  }, 120_000);

  // Independent review of 11333ac (H1): an ordinary round has no filter for held objectives.
  it("a topic with one skill stopped for today starts nothing by itself", async () => {
    switchTo(true, true);
    const f = await child();
    const now = new Date();
    const start = new Date(now.getTime() - DAY);
    await checkupAnswers(db, f.childId, "FR6-ADDSUB", start, {
      answers: 6,
      right: 0,
      days: 3,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    await checkupAnswers(db, f.childId, "FR5-EQUIV", start, { answers: 5, right: 5, days: 3 });
    const { id: skillId, topicId } = await skillRow(db, "FR6-ADDSUB");
    const s = await startSkillSitting(db, f.learner, skillId, now);
    if (!s.ok) throw new Error(s.reason);
    expect((await stopJourneySitting(db, f.childId, s.sessionId, now)).ok).toBe(true);
    const held = await heldObjectives(db, f.learner, [topicId], now);
    expect(held.size).toBeGreaterThan(0);

    // Only part of what was played is held, so the game still suggests practising the topic.
    const gameId = await hardGame(topicId);
    const g = await db.gameSession.findUniqueOrThrow({ where: { id: gameId } });
    const objectives = await db.objective.findMany({ where: { id: { in: [...held] } } });
    const codes = (g.orders as unknown as Card[]).map((c) => c.objectiveCode);
    expect(codes.some((c) => !objectives.some((o) => o.code === c))).toBe(true);
    const before = await sessions(f.childId);
    expect(before.map((x) => x.id)).toEqual([s.sessionId]); // the one stopped above
    // No step from the planner either way: suggestions off, or the topic's own answer.
    for (const missionsOn of [false, true]) {
      await db.learnerProfile.update({ where: { id: f.childId }, data: { missionsOn } });
      expect(await tap(topicId)).toBe(`/kids/topics/${topicId}`);
    }
    expect(await sessions(f.childId)).toEqual(before);

    // The phone opens ordinary practice by itself, so there the offer is not made at all.
    const phone = await phoneOf(f);
    expect((await phone({ op: "view", gameId })).check).toEqual({ kind: "none" });

    // Without the hold (its switch off) the same tap is ordinary practice again.
    await db.learnerProfile.update({ where: { id: f.childId }, data: { missionsOn: false } });
    switchTo(true, false);
    expect((await phone({ op: "view", gameId })).check).toEqual({ kind: "practice", topicId });
    expect(await tap(topicId)).toMatch(/^\/kids\/practice\//);
  }, 120_000);

  // M4: help was asked for, so a check opens through the topic's page, where its name says so.
  it("a check-up the Brain would begin is not started by the tap", async () => {
    const f = await child();
    const { topicId } = await skillRow(db, "FR6-ADDSUB");
    await hardGame(topicId);
    // Nothing known yet: the Brain's own step here is a first check-up.
    expect(await tap(topicId)).toBe(`/kids/topics/${topicId}`);
    expect(await sessions(f.childId)).toEqual([]);
  }, 120_000);

  it.each(["independent_check", "retention_check", "transfer_check", "diagnose", "resume"])(
    "a step whose purpose is %s is not started either",
    async (purpose) => {
      const f = await child();
      const skill = await checkupAnswers(db, f.childId, "FR6-ADDSUB", new Date(), {
        answers: 6,
        right: 0,
        days: 3,
        code: "ADDS_TOPS_AND_BOTTOMS",
      });
      await hardGame(skill.topicId);
      const real = home.subjectStep;
      const spy = vi.spyOn(home, "subjectStep").mockImplementation(async (...args) => {
        const found = (await real(...args))!;
        return { ...found, activity: { ...found.activity, purpose: purpose as never } };
      });
      try {
        expect(await tap(skill.topicId)).toBe(`/kids/topics/${skill.topicId}`);
        expect(spy).toHaveBeenCalledOnce();
      } finally {
        spy.mockRestore();
      }
      expect(await sessions(f.childId)).toEqual([]);
    },
    120_000,
  );

  // Independent re-check of ad0acc6 (N1): the planner calls every next sitting "teach", but a
  // journey's day can open with questions to do alone. Real sittings, nothing about them mocked.
  const B51 = { B51_SLICE1: "true", RETEACH_V44: "false", TEACHING_V45: "false" };
  const V45 = { B51_SLICE1: "false", RETEACH_V44: "true", TEACHING_V45: "true" };
  it.each([
    ["v4.3-b51, the day after the lesson", B51, "ADDS_TOPS_AND_BOTTOMS", 1, "after-explain"],
    ["v4.5, an unfamiliar question on day 4", V45, "NO_COMMON_DENOMINATOR", 4, "transfer"],
    // The same planner answer, but this day begins with guided practice: that is help.
    ["v4.5, guided practice the next day", V45, "ADDS_TOPS_AND_BOTTOMS", 1, "practice"],
  ] as const)(
    "what the sitting begins with decides: %s",
    async (_, rules, mixUp, days, first) => {
      for (const [k, v] of Object.entries(rules)) vi.stubEnv(k, v);
      resetConfigForTests();
      const f = await child();
      const now = new Date();
      const at = (d: number) => new Date(now.getTime() - (days - d) * DAY);
      const skill = await checkupAnswers(db, f.childId, "FR6-ADDSUB", at(0), {
        answers: 6,
        right: 0,
        days: 3,
        code: mixUp,
      });
      // The ideas it builds on are known, so the Brain teaches this skill and looks back at none.
      const others = await db.diagnosticSkill.findMany({
        where: { topicId: skill.topicId, code: { not: "FR6-ADDSUB" } },
      });
      for (const { code } of others)
        await checkupAnswers(db, f.childId, code, at(0), { answers: 5, right: 5, days: 3 });
      for (let d = 0; d < days; d++) {
        const s = await startSkillSitting(db, f.learner, skill.id, at(d));
        if (!s.ok) throw new Error(s.reason);
        expect(
          await driveSitting(db, f.learner, s.sessionId, at(d), { answer: (q) => q.answer }),
        ).toBeNull();
      }
      await hardGame(skill.topicId);
      const step = await home.subjectStep(db, state.deviceId, f.learner as never, "MATH", homeEn, {
        allowDraftContent: true,
        topicIds: [skill.topicId],
      });
      expect(step!.activity).toMatchObject({
        purpose: "teach",
        detail: { kind: "journey", skillId: skill.id, why: "next_sitting" },
      });
      const journeys = () => db.skillJourney.findMany({ where: { learnerProfileId: f.childId } });
      const before = await journeys();
      const url = await tap(skill.topicId);
      if (first === "practice") expect(url).toMatch(/^\/kids\/journey\//);
      else {
        expect(url).toBe(`/kids/topics/${skill.topicId}`);
        // Looking left nothing behind: no sitting, and the journey's record is as it was.
        expect(await sessions(f.childId)).toEqual([]);
        expect(await journeys()).toEqual(before);
      }
      // And this is what the child's own tap on the topic's page begins with.
      const s = await startSkillSitting(db, f.learner, skill.id, now);
      if (!s.ok) throw new Error(s.reason);
      const [q] = await planItems(db, s.sessionId);
      expect((q as unknown as { purpose: string }).purpose).toBe(first);
    },
    120_000,
  );

  it("a topic no game suggested, another child's game, or a made-up id starts nothing", async () => {
    const { topicId } = await skillRow(db, "FR6-ADDSUB");
    await child();
    await hardGame(topicId);
    const f = await child();
    expect(await tap(topicId)).toBe(`/kids/topics/${topicId}`);
    expect(await tap("not-an-id")).toBe("/kids/home");
    expect(await sessions(f.childId)).toEqual([]);
  }, 120_000);
});

describe("no star-funded decorations", () => {
  it("none sent or accepted with the switch on; the stored choice comes back with it off", async () => {
    const f = await child();
    await db.xpLedger.create({
      data: { learnerProfileId: f.childId, reason: "session_completed", amount: 40 },
    });
    switchTo(false);
    const { topicId } = await skillRow(db, "FR6-ADDSUB");
    const { gameId } = (await call({ op: "start", topicId })).body;
    expect((await call({ op: "skin", gameId, skin: "lavender" })).body.skin).toBe("lavender");
    switchTo(true);
    expect((await call({ op: "view", gameId })).body).toMatchObject({
      skin: "original",
      skins: [],
    });
    expect((await call({ op: "skin", gameId, skin: "original" })).status).toBe(409);
    switchTo(false);
    const before = (await call({ op: "view", gameId })).body;
    expect(before.skin).toBe("lavender");
    expect(before.skins).toHaveLength(5);
  });
});

describe("no stars (LE1.09)", () => {
  it("no totals, no stars for an order, no double stars; all of it is still recorded", async () => {
    const f = await child();
    const { topicId } = await skillRow(db, "FR6-ADDSUB");
    const { gameId } = (await call({ op: "start", topicId })).body;
    for (const { body } of await goodOrders(gameId))
      expect(body.result).toMatchObject({ stars: 0, reachedDailyCap: false });
    const none = { total: 0, today: 0, dailyCap: 0, game: 0 };
    expect((await call({ op: "view", gameId })).body.stars).toEqual(none);
    // The check, all right: its result is said, its double stars are not.
    const { sessionId } = (await call({ op: "check", gameId })).body;
    const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    for (let index = 0; index < (plan as { items: unknown[] }).items.length; index++)
      await submitAnswer(db, f.childId, {
        sessionId,
        index,
        answer: await scriptedAnswer(db, sessionId, index, true),
      });
    const done = (await call({ op: "view", gameId })).body;
    expect(done.check).toMatchObject({ kind: "done", correct: 5, bonus: null });
    expect((await call({ op: "start" })).body.previous).toEqual({
      correct: 5,
      bonus: 0,
      passed: true,
    });
    // Kept as before: hidden, never taken away.
    const kept = await db.xpLedger.count({ where: { gameSessionId: gameId } });
    expect(kept).toBe(6);
    switchTo(false);
    const before = (await call({ op: "view", gameId })).body;
    expect(before.stars.total).toBeGreaterThan(0);
    expect(before.check.bonus).toBeGreaterThan(0);
  }, 120_000);
});

const finish = async (childId: string, sessionId: string, right = 99) => {
  const count = (await planItems(db, sessionId)).length;
  for (let index = 0; index < count; index++) {
    const answer = await scriptedAnswer(db, sessionId, index, index < right);
    await submitAnswer(db, childId, { sessionId, index, answer });
    // Help after a wrong answer: given up, so the round goes on.
    for (const step of ["again", "twin"] as const)
      await submitHelp(db, childId, { sessionId, index, step, gaveUp: true });
  }
  const done = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  expect(done.completedAt).not.toBeNull();
};
const endOf = (sessionId: string) =>
  renderPage(PracticePage({ params: Promise.resolve({ sessionId }) } as never));

// Independent re-check of ad0acc6 (N2): the round after the game kept no hold.
describe("practise again after a round from the game", () => {
  it("leaves out what is held today, and is not offered when nothing is left", async () => {
    switchTo(true, true);
    const f = await child();
    const { id: skillId, topicId } = await skillRow(db, "FR6-ADDSUB");
    await hardGame(topicId);
    await db.learnerProfile.update({ where: { id: f.childId }, data: { missionsOn: false } });
    const round = (await tap(topicId)).split("/").at(-1)!;
    await finish(f.childId, round);
    expect(await endOf(round)).toContain("Practise again");

    // Now one skill of the topic is stopped for today.
    const now = new Date();
    const start = new Date(now.getTime() - DAY);
    await checkupAnswers(db, f.childId, "FR6-ADDSUB", start, {
      answers: 6,
      right: 0,
      days: 3,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    await checkupAnswers(db, f.childId, "FR5-EQUIV", start, { answers: 5, right: 5, days: 3 });
    const s = await startSkillSitting(db, f.learner, skillId, now);
    if (!s.ok) throw new Error(s.reason);
    await stopJourneySitting(db, f.childId, s.sessionId, now);
    const held = await heldObjectives(db, f.learner, [topicId], now);
    expect(held.size).toBeGreaterThan(0);
    const asked = async (id: string) =>
      (await planItems(db, id)).map((x) => (x as unknown as { objectiveId: string }).objectiveId);
    // Without the filter those are asked (the round above had them), so this means something.
    expect((await asked(round)).some((o) => held.has(o))).toBe(true);

    let last = round;
    for (let i = 0; i < 3; i++) {
      expect(await endOf(last)).toContain("Practise again");
      last = (await tap(topicId, practiseAgainAfterGameAction)).split("/").at(-1)!;
      expect((await asked(last)).filter((o) => held.has(o))).toEqual([]);
      await finish(f.childId, last); // and the round after it remembers where it came from
    }

    // Every objective held: nothing is left to ask.
    const all = await db.objective.findMany({ where: { topicId }, select: { id: true } });
    const every = new Set(all.map((o) => o.id));
    expect(await hasPracticeQuestions(db, f.learner, topicId, true, every)).toBe(false);
    expect(
      await startPractice(db, f.learner, topicId, {
        allowDraftContent: true,
        heldObjectives: every,
      }),
    ).toBeNull();
  }, 120_000);

  it("is not offered when the topic rests, and an old screen's tap starts nothing", async () => {
    const f = await child();
    const { topicId } = await skillRow(db, "FR6-ADDSUB");
    await hardGame(topicId);
    await db.learnerProfile.update({ where: { id: f.childId }, data: { missionsOn: false } });
    const last = (await tap(topicId)).split("/").at(-1)!;
    await finish(f.childId, last);
    expect(await endOf(last)).toContain("Practise again");
    await referredJourney(db, f.childId, new Date());
    const open = await sessions(f.childId);
    expect(await endOf(last)).not.toContain("Practise again");
    expect(await tap(topicId, practiseAgainAfterGameAction)).toBe(`/kids/topics/${topicId}`);
    expect(await sessions(f.childId)).toEqual(open);
  }, 120_000);
});

// Independent re-check of ad0acc6 (N3): with no bonus sent, 5 out of 5 read "Keep practising".
describe("what the shop says after its check", () => {
  it.each([
    [5, true],
    [4, true],
    [2, false],
  ])(
    "%i out of 5: passed is %s, on the website and the phone",
    async (right, passed) => {
      const f = await child();
      const { topicId } = await skillRow(db, "FR6-ADDSUB");
      const { gameId } = (await call({ op: "start", topicId })).body;
      await goodOrders(gameId);
      const { sessionId } = (await call({ op: "check", gameId })).body;
      await finish(f.childId, sessionId, right);
      // The check came from the game too: its end offers one thing more, the planner's step or
      // practice through the same filter.
      expect(await endOf(sessionId)).toMatch(/Practise again|data-testid="next-step"/);
      const { check } = (await call({ op: "view", gameId })).body;
      expect(check).toEqual({ kind: "done", sessionId, correct: right, bonus: null, passed });
      // The packed game turns "no bonus" into "Keep practising. You are getting there!". That is
      // only sent where it is true; after a good check its shop says "Well done!".
      const phone = await phoneOf(f);
      const said = await phone({ op: "view", gameId });
      if (passed) expect(said.check).toEqual({ kind: "none" });
      else expect(said.check).toMatchObject({ kind: "done", correct: right, passed: false });
      // Opening the shop again tells the last result once, then a new game is the latest: each
      // look below starts from the same place.
      const opened = async (start: () => Promise<Body>) => {
        const body = await start();
        await db.gameSession.delete({ where: { id: body.gameId } });
        return body.previous;
      };
      const web = async () => (await call({ op: "start" })).body;
      const result = { correct: right, bonus: 0, passed };
      expect(await opened(() => phone({ op: "start" }))).toEqual(passed ? undefined : result);
      expect(await opened(web)).toEqual(result);
      // Switch off: exactly the reply of before, with no new field.
      switchTo(false);
      expect((await call({ op: "view", gameId })).body.check).not.toHaveProperty("passed");
      expect(Object.keys((await opened(web))!).sort()).toEqual(["bonus", "correct"]);
    },
    120_000,
  );
});
