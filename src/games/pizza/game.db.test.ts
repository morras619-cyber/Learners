/**
 * Pizza Shop games (founder, 18 December 2026): the server chooses grade and term, keeps the
 * answers, teaches with a free help ladder, gives stars once per order within the daily cap,
 * never lets play stop at the cap, keeps each family's games to itself, and offers a fresh
 * no-hints check whose good result doubles the game's stars once.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, production: false, off: false }));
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
      pizzaShop: !state.off,
      allowDraftContent: true,
    }),
  };
});

import { POST as pizzaRoute } from "@/app/api/mobile/v1/pizza/route";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { exportChildData } from "@/lib/child-data";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild } from "@/lib/learners";
import { scriptedAnswer, submitAnswer } from "@/practice/session";
import { XP_DAILY_CAP } from "@/practice/xp";
import { cellEntries, kitchenTarget, makeCard, type Card } from "./orders";

const db = testDb();
state.db = db;
let made = 0;

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => {
  state.production = false;
});
afterAll(() => db.$disconnect());

async function phoneChild(gradeNumber = 4) {
  const parent = await db.user.create({
    data: { email: `pizza-${++made}@example.com`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: "Lerato",
    gradeNumber,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  const { token: device } = await createFamilyDevice(db, parent.id);
  const login = await childLogin(db, device, child.id, "1234");
  if (!login.ok) throw new Error("login failed");
  return { token: login.sessionToken, id: child.id, parentId: parent.id };
}

type View = {
  gameId: string;
  profile: { grade: number; term: number; af: boolean };
  orders: {
    slot: number;
    choices: { id: string }[];
    solved: boolean;
    served: boolean;
    answerId?: string;
  }[];
  finished: boolean;
  resumed?: boolean;
  previous?: { correct: number; bonus: number };
  stars: { total: number; today: number; game: number };
  check: { kind: string; topicId?: string; sessionId?: string; bonus?: number | null };
  result?: Record<string, unknown>;
  error?: string;
};

async function call(token: string, body: unknown) {
  const res = await pizzaRoute(
    new Request("http://localhost/api/mobile/v1/pizza", {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
  return { status: res.status, body: (await res.json()) as View };
}

/**
 * The server's own answer for an order (the test reads the database, as only the server can):
 * a choice for a question card, or the number made in the kitchen for a kitchen-step order.
 */
async function cardOf(gameId: string, slot: number) {
  const g = await db.gameSession.findUniqueOrThrow({ where: { id: gameId } });
  return (g.orders as unknown as Card[])[slot];
}
async function answerOf(gameId: string, slot: number) {
  const c = await cardOf(gameId, slot);
  const target = kitchenTarget(c.kitchen);
  return target === null ? { choiceId: c.answerId } : { value: target };
}
async function wrongOf(gameId: string, slot: number) {
  const c = await cardOf(gameId, slot);
  const target = kitchenTarget(c.kitchen);
  if (target !== null) return { value: target + 1 };
  return { choiceId: c.choices.find((x) => x.id !== c.answerId)!.id };
}

async function topicByCode(code: string) {
  return db.topic.findFirstOrThrow({
    where: { code, curriculumVersion: { isActive: true }, subject: { code: "MATH" } },
    select: { id: true },
  });
}

/** Play the whole game, each order answered right first time, and serve it. */
async function playAll(token: string, gameId: string) {
  let v: View | undefined;
  for (let slot = 0; slot < 5; slot++) {
    const a = await call(token, {
      op: "answer",
      gameId,
      slot,
      ...(await answerOf(gameId, slot)),
    });
    expect(a.status).toBe(200);
    v = (await call(token, { op: "served", gameId, slot })).body;
  }
  return v!;
}

describe("Pizza Shop on the server", () => {
  it("chooses grade and term itself and never shows an answer before it is earned", async () => {
    const kid = await phoneChild(4);
    const topic = await topicByCode("G4-T3-02");
    const { status, body } = await call(kid.token, { op: "start", topicId: topic.id });
    expect(status).toBe(200);
    expect(body.profile).toMatchObject({ grade: 4, term: 3 });
    expect(body.orders).toHaveLength(1);
    expect(JSON.stringify(body.orders)).not.toMatch(/answerId|hints|solution/);
    // Opening again the same day carries on with the same game.
    const again = await call(kid.token, { op: "start" });
    expect(again.body.gameId).toBe(body.gameId);
    expect(again.body.resumed).toBe(true);
    // No topic and no history: Term 1.
    const fresh = await phoneChild(5);
    expect((await call(fresh.token, { op: "start" })).body.profile).toMatchObject({
      grade: 5,
      term: 1,
    });
  });

  it("teaches with hints, then the worked solution, without taking anything away", async () => {
    const kid = await phoneChild(4);
    const { body } = await call(kid.token, { op: "start" });
    const wrong = await wrongOf(body.gameId, 0);
    const one = await call(kid.token, {
      op: "answer",
      gameId: body.gameId,
      slot: 0,
      ...wrong,
    });
    expect(one.body.result).toMatchObject({ correct: false, step: 1 });
    expect(one.body.result!.hint).toBeTruthy();
    const two = await call(kid.token, {
      op: "answer",
      gameId: body.gameId,
      slot: 0,
      ...wrong,
    });
    expect(two.body.result).toMatchObject({ correct: false, step: 2 });
    const three = await call(kid.token, {
      op: "answer",
      gameId: body.gameId,
      slot: 0,
      ...wrong,
    });
    expect(three.body.result).toMatchObject({ correct: false, step: 3 });
    expect(three.body.result!.solution).toBeTruthy();
    // Serving needs the maths answered.
    expect((await call(kid.token, { op: "served", gameId: body.gameId, slot: 0 })).status).toBe(
      409,
    );
    const right = await call(kid.token, {
      op: "answer",
      gameId: body.gameId,
      slot: 0,
      ...(await answerOf(body.gameId, 0)),
    });
    expect(right.body.result).toMatchObject({ correct: true, firstTry: false });
    // Help still gives the full stars: nothing is taken away.
    const served = await call(kid.token, { op: "served", gameId: body.gameId, slot: 0 });
    expect(served.body.result).toMatchObject({ stars: 2 });
  });

  it("marks the maths done in the kitchen: a number, not a choice", async () => {
    const kid = await phoneChild(4);
    const { body } = await call(kid.token, { op: "start" });
    // Make the first order a change order (the customer pays with a note).
    const entry = [1, 2, 3, 4].flatMap((t) => cellEntries(4, t)).find((e) => e.kind === "change")!;
    const card = { ...makeCard(entry, 4, 0, 7), seed: 7 };
    const g = await db.gameSession.findUniqueOrThrow({ where: { id: body.gameId } });
    const orders = g.orders as unknown as Card[];
    orders[0] = card;
    await db.gameSession.update({ where: { id: g.id }, data: { orders: orders as object[] } });
    const target = kitchenTarget(card.kitchen)!;
    expect(card.kitchen.step).toBe("change");
    // The order comes up front (it is the question), but no answer or solution does.
    const v = await call(kid.token, { op: "view", gameId: body.gameId });
    expect(JSON.stringify(v.body.orders[0])).toMatch(/"step":"change"/);
    expect(JSON.stringify(v.body.orders[0])).not.toMatch(/answerId|solution|hints/);
    // A choice is refused for a kitchen order; a wrong number teaches; the right one solves it.
    const choice = { op: "answer", gameId: body.gameId, slot: 0, choiceId: card.answerId };
    expect((await call(kid.token, choice)).status).toBe(409);
    const wrong = await call(kid.token, {
      op: "answer",
      gameId: body.gameId,
      slot: 0,
      value: target + 100,
    });
    expect(wrong.body.result).toMatchObject({ correct: false, step: 1 });
    const right = await call(kid.token, {
      op: "answer",
      gameId: body.gameId,
      slot: 0,
      value: target,
    });
    expect(right.body.result).toMatchObject({ correct: true, firstTry: false });
    const served = await call(kid.token, { op: "served", gameId: body.gameId, slot: 0 });
    expect(served.body.result).toMatchObject({ stars: 2 });
    // A question card is not answered with a number.
    const next = await cardOf(body.gameId, 1);
    if (kitchenTarget(next.kitchen) === null)
      expect(
        (await call(kid.token, { op: "answer", gameId: body.gameId, slot: 1, value: 1 })).status,
      ).toBe(409);
  });

  it("gives an order's stars once, however often it is sent", async () => {
    const kid = await phoneChild(6);
    const { body } = await call(kid.token, { op: "start" });
    await call(kid.token, {
      op: "answer",
      gameId: body.gameId,
      slot: 0,
      ...(await answerOf(body.gameId, 0)),
    });
    const sends = await Promise.all(
      [0, 1, 2].map(() => call(kid.token, { op: "served", gameId: body.gameId, slot: 0 })),
    );
    expect(sends.every((s) => s.status === 200)).toBe(true);
    const rows = await db.xpLedger.findMany({ where: { learnerProfileId: kid.id } });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ amount: 2, reason: "game_order", gameSlot: "order-0" });
    // Answering again after it was solved changes nothing either.
    await call(kid.token, {
      op: "answer",
      gameId: body.gameId,
      slot: 0,
      ...(await answerOf(body.gameId, 0)),
    });
    expect(await db.xpLedger.count({ where: { learnerProfileId: kid.id } })).toBe(1);
  });

  it("keeps to the daily cap of 50, and play carries on after it", async () => {
    const kid = await phoneChild(5);
    await db.xpLedger.create({
      data: { learnerProfileId: kid.id, amount: XP_DAILY_CAP - 1, reason: "session_completed" },
    });
    const { body } = await call(kid.token, { op: "start" });
    const v = await playAll(kid.token, body.gameId);
    expect(v.finished).toBe(true);
    expect(v.orders).toHaveLength(5);
    expect(v.stars.today).toBe(XP_DAILY_CAP);
    // A new game still starts and plays at the cap.
    const next = await call(kid.token, { op: "start" });
    expect(next.status).toBe(200);
    expect(next.body.gameId).not.toBe(body.gameId);
  });

  it("keeps each child's game to that child", async () => {
    const a = await phoneChild(4);
    const b = await phoneChild(4);
    const { body } = await call(a.token, { op: "start" });
    expect((await call(b.token, { op: "view", gameId: body.gameId })).status).toBe(404);
    expect(
      (await call(b.token, { op: "answer", gameId: body.gameId, slot: 0, choiceId: "a" })).status,
    ).toBe(404);
    expect((await call(b.token, { op: "served", gameId: body.gameId, slot: 0 })).status).toBe(404);
    expect((await call(b.token, { op: "check", gameId: body.gameId })).status).toBe(409);
    // Not reachable without a phone session.
    const res = await pizzaRoute(
      new Request("http://localhost/api/mobile/v1/pizza", { method: "POST" }),
    );
    expect(res.status).toBe(401);
    // Switched off (PIZZA_SHOP not set): the game is simply not there.
    state.off = true;
    expect((await call(a.token, { op: "view", gameId: body.gameId })).status).toBe(404);
    state.off = false;
    // One application (founder directive, 22 December 2026): the same game in production.
    state.production = true;
    expect((await call(a.token, { op: "view", gameId: body.gameId })).status).toBe(200);
    state.production = false;
  });

  it("refuses anything but the game's own small messages", async () => {
    const kid = await phoneChild(4);
    const { body } = await call(kid.token, { op: "start" });
    for (const bad of [
      { op: "served", gameId: body.gameId, slot: 0, stars: 50 },
      { op: "answer", gameId: body.gameId, slot: 9, choiceId: "a" },
      { op: "answer", gameId: body.gameId, slot: 0, choiceId: "z" },
      { op: "grant", gameId: body.gameId },
      { op: "start", grade: 7 },
    ])
      expect((await call(kid.token, bad)).status).toBe(400);
  });

  it("offers a fresh no-hints check after a good game; a good check doubles the stars once", async () => {
    const kid = await phoneChild(4);
    const topic = await topicByCode("G4-T3-02");
    const { body } = await call(kid.token, { op: "start", topicId: topic.id });
    const v = await playAll(kid.token, body.gameId);
    expect(v.stars.game).toBe(10);
    expect(v.check.kind).toBe("offered");
    // Playing itself recorded no answers anywhere: the game is never mastery evidence.
    expect(await db.attempt.count({ where: { learnerProfileId: kid.id } })).toBe(0);
    const check = await call(kid.token, { op: "check", gameId: body.gameId });
    expect(check.status).toBe(200);
    const sessionId = (check.body as unknown as { sessionId: string }).sessionId;
    const again = await call(kid.token, { op: "check", gameId: body.gameId });
    expect((again.body as unknown as { sessionId: string }).sessionId).toBe(sessionId);
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    expect(s).toMatchObject({ activity: "game_check", kind: "practice", topicId: topic.id });
    expect((s.plan as { noHints?: boolean }).noHints).toBe(true);
    const n = (s.plan as { items: unknown[] }).items.length;
    expect(n).toBe(5);
    for (let i = 0; i < n; i++)
      await submitAnswer(db, kid.id, {
        sessionId,
        index: i,
        answer: await scriptedAnswer(db, sessionId, i, true),
      });
    const after = await call(kid.token, { op: "view", gameId: body.gameId });
    expect(after.body.check).toMatchObject({ kind: "done", bonus: 10 });
    await call(kid.token, { op: "view", gameId: body.gameId });
    const bonus = await db.xpLedger.findMany({
      where: { learnerProfileId: kid.id, reason: "game_bonus" },
    });
    expect(bonus).toHaveLength(1);
    // Back in the shop: a new game starts and says how the check went, without a second bonus.
    const reopened = await call(kid.token, { op: "start" });
    expect(reopened.body.gameId).not.toBe(body.gameId);
    expect(reopened.body.previous).toEqual({ correct: 5, bonus: 10 });
    expect(
      await db.xpLedger.count({ where: { learnerProfileId: kid.id, reason: "game_bonus" } }),
    ).toBe(1);
    expect((await call(kid.token, { op: "start" })).body.previous).toBeUndefined();
  });

  it("recommends ordinary practice, not a check, after a hard game", async () => {
    const kid = await phoneChild(4);
    const topic = await topicByCode("G4-T3-02");
    const { body } = await call(kid.token, { op: "start", topicId: topic.id });
    for (let slot = 0; slot < 5; slot++) {
      await call(kid.token, { op: "help", gameId: body.gameId, slot });
      await call(kid.token, {
        op: "answer",
        gameId: body.gameId,
        slot,
        ...(await answerOf(body.gameId, slot)),
      });
      await call(kid.token, { op: "served", gameId: body.gameId, slot });
    }
    const v = await call(kid.token, { op: "view", gameId: body.gameId });
    expect(v.body.check).toMatchObject({ kind: "practice", topicId: topic.id });
    expect((await call(kid.token, { op: "check", gameId: body.gameId })).status).toBe(409);
  });

  it("is in the child's data download and removed with the child", async () => {
    const kid = await phoneChild(4);
    await call(kid.token, { op: "start" });
    const data = (await exportChildData(db, kid.parentId, kid.id)) as unknown as {
      gameSessions?: unknown[];
    };
    expect(data.gameSessions).toHaveLength(1);
    expect(JSON.stringify(data.gameSessions)).not.toMatch(/learnerProfileId/);
    await db.learnerProfile.delete({ where: { id: kid.id } });
    expect(await db.gameSession.count({ where: { learnerProfileId: kid.id } })).toBe(0);
  });
});
