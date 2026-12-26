/**
 * LE1.09 and LE7.18, with a real database and made-up children: with the intelligent homepage
 * switch the shop sends no stars and no star-funded decorations, while everything stays recorded,
 * and it says honestly how its check went. Switch off: exactly as before.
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
import { makeFamily, planItems, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { POST as phoneRoute } from "@/app/api/mobile/v1/pizza/route";
import { resetConfigForTests } from "@/lib/config";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { getChild } from "@/lib/learners";
import { scriptedAnswer, submitAnswer, submitHelp } from "@/practice/session";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import PracticePage from "@/app/kids/practice/[sessionId]/page";
import { pizzaAction } from "./actions";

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
