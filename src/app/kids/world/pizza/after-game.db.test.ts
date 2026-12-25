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
import { withoutDecor } from "@/games/pizza/decor";
import { type Card, kitchenTarget } from "@/games/pizza/orders";
import { checkupAnswers, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { resetConfigForTests } from "@/lib/config";
import { createFamilyDevice } from "@/lib/family-device";
import { getChild } from "@/lib/learners";
import { pizzaAction, practiseAfterGameAction } from "./actions";

const db = testDb();
state.db = db;

function switchTo(on: boolean) {
  for (const [k, v] of [
    ["TEACHING_ENGINE", "true"],
    ["ALLOW_DRAFT_CONTENT", "true"],
    ["PIZZA_SHOP", "true"],
    ["INTELLIGENT_HOME", String(on)],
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
  const { device } = await createFamilyDevice(db, f.parentId);
  state.learner = await getChild(db, f.parentId, f.childId);
  state.deviceId = device.id;
  return f;
}
type Body = {
  gameId: string;
  skin: string;
  skins: { key: string; unlocked: boolean }[];
  check: { kind: string; topicId?: string };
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

  it("the page's copy of the game hides the way into the Decor sheet, and nothing else", () => {
    const html = '<html><head><title>x</title></head><body data-skin="original"></body></html>';
    const calm = withoutDecor(html);
    expect(calm).toContain('[data-a="shop"]{display:none!important}');
    expect(calm.replace(/<style data-calm>.*?<\/style>/, "")).toBe(html);
  });
});
