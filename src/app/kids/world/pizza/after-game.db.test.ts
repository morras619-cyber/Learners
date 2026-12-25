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
import { checkupAnswers, DAY, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { startSkillSitting, stopJourneySitting } from "@/learning/engine/sitting";
import { heldObjectives } from "@/learning/planner/held-objectives";
import { POST as phoneRoute } from "@/app/api/mobile/v1/pizza/route";
import * as home from "@/learning/planner/home";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { resetConfigForTests } from "@/lib/config";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { getChild } from "@/lib/learners";
import { scriptedAnswer, submitAnswer } from "@/practice/session";
import { pizzaAction, practiseAfterGameAction } from "./actions";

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
  check: { kind: string; topicId?: string; bonus?: number | null };
  stars: { total: number };
  result?: { stars?: number };
  previous?: { correct: number; bonus: number };
  sessionId: string;
};
const call = async (raw: unknown) => {
  const r = await pizzaAction(raw);
  return { status: r.status, body: r.body as unknown as Body };
};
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
/** Where the tap leads (redirect() throws its target). */
const tap = async (topicId: string) => {
  const e = await practiseAfterGameAction(topicId).then(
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
    const login = await childLogin(db, f.deviceToken, f.childId, "1234");
    if (!login.ok) throw new Error("login failed");
    const phone = async () =>
      (await (
        await phoneRoute(
          new Request("https://example.test/api", {
            method: "POST",
            headers: {
              authorization: `Bearer ${login.sessionToken}`,
              "content-type": "application/json",
            },
            body: JSON.stringify({ op: "view", gameId }),
          }),
        )
      ).json()) as Body;
    expect((await phone()).check).toEqual({ kind: "none" });

    // Without the hold (its switch off) the same tap is ordinary practice again.
    await db.learnerProfile.update({ where: { id: f.childId }, data: { missionsOn: false } });
    switchTo(true, false);
    expect((await phone()).check).toEqual({ kind: "practice", topicId });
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
    for (let slot = 0; slot < 5; slot++) {
      const g = await db.gameSession.findUniqueOrThrow({ where: { id: gameId } });
      const card = (g.orders as unknown as Card[])[slot];
      const target = kitchenTarget(card.kitchen);
      const answer = target === null ? { choiceId: card.answerId } : { value: target };
      await call({ op: "answer", gameId, slot, ...answer });
      const { body } = await call({ op: "served", gameId, slot });
      expect(body.result).toMatchObject({ stars: 0, reachedDailyCap: false });
    }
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
    expect((await call({ op: "start" })).body.previous).toEqual({ correct: 5, bonus: 0 });
    // Kept as before: hidden, never taken away.
    const kept = await db.xpLedger.count({ where: { gameSessionId: gameId } });
    expect(kept).toBe(6);
    switchTo(false);
    const before = (await call({ op: "view", gameId })).body;
    expect(before.stars.total).toBeGreaterThan(0);
    expect(before.check.bonus).toBeGreaterThan(0);
  }, 120_000);
});
