/**
 * Founder decision #98: a child's own practice leaves out the skill they stopped for today, by
 * every door on the website and the phone; the rest of the topic and other topics stay open.
 * Real server actions, pages and phone routes; made-up children with a real stop.
 */
import { createRequire } from "node:module";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, learner: undefined as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", () => ({
  requireChild: async () => ({ learner: state.learner, deviceId: "d" }),
}));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
  notFound: () => {
    throw new Error("not found");
  },
}));

import { GET as openRoute } from "@/app/api/mobile/v1/practice/open/route";
import { POST as startRoute } from "@/app/api/mobile/v1/practice/route";
import { POST as puzzlesRoute } from "@/app/api/mobile/v1/practice/puzzles/route";
import { GET as viewRoute } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { POST as answerRoute } from "@/app/api/mobile/v1/practice/[sessionId]/answer/route";
import { POST as exampleRoute } from "@/app/api/mobile/v1/practice/[sessionId]/example/route";
import { GET as topicRoute } from "@/app/api/mobile/v1/topics/[topicId]/route";
import { renderWholePage } from "@/app/kids/__fixtures__/render-page";
import {
  answerAction,
  startPracticeAction,
  startPuzzlesAction,
  tutorExampleAction,
} from "@/app/kids/practice/actions";
import PracticePage from "@/app/kids/practice/[sessionId]/page";
import TopicPage from "@/app/kids/topics/[topicId]/page";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { childProgressMessagesFor } from "@/i18n/child-progress";
import { childOnSkill, phoneOf, stopSwitches } from "@/learning/planner/__fixtures__/stopped";
import { resetConfigForTests } from "@/lib/config";
import { waitsToday } from "./todays-holds";

const db = testDb();
state.db = db;
const LINE = childProgressMessagesFor("en").resting;

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => {
  for (const [k, v] of stopSwitches) vi.stubEnv(k, v);
  resetConfigForTests();
});
afterEach(async () => {
  vi.unstubAllEnvs();
  resetConfigForTests();
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

const went = (go: Promise<unknown>) =>
  go.then(
    () => "nowhere",
    (e: Error) => e.message,
  );
const roundId = (to: string) => {
  const id = /^to:\/kids\/practice\/(.+)$/.exec(to)?.[1];
  if (!id) throw new Error(`no round: ${to}`);
  return id;
};
async function asked(sessionId: string) {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return (s.plan as { items: { objectiveId: string }[] }).items.map((i) => i.objectiveId);
}
const asksOneOf = (ids: string[], held: Set<string>) => ids.some((i) => held.has(i));
/** Rounds are random: enough of them that a held skill would certainly show. */
async function askedInTen(topicId: string) {
  const out: string[] = [];
  for (let i = 0; i < 10; i++)
    out.push(...(await asked(roundId(await went(startPracticeAction(topicId))))));
  return out;
}
const topicHtml = (topicId: string, query = {}) =>
  renderWholePage(
    TopicPage({ params: Promise.resolve({ topicId }), searchParams: Promise.resolve(query) }),
  );
const at = <K extends string>(key: K, id: string) => ({
  params: Promise.resolve({ [key]: id } as Record<K, string>),
});
/** Another topic of the same subject, without check-up skills. */
const otherTopic = () =>
  db.topic.findFirstOrThrow({
    where: {
      subject: { code: "MATH" },
      grade: { number: 6 },
      kind: "topic",
      diagnosticSkills: { none: {} },
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });

describe("Start leaves out the skill the child stopped for today (#98)", () => {
  it("website: before the stop it is asked; after it only the rest of the topic, and other topics as always", async () => {
    const k = await childOnSkill(db, "start-web@example.test");
    state.learner = k.learner;
    expect(asksOneOf(await askedInTen(k.topicId), k.held)).toBe(true);
    await k.stop();
    const after = await askedInTen(k.topicId);
    expect(after.length).toBeGreaterThan(0);
    expect(asksOneOf(after, k.held)).toBe(false);
    // Nothing needs explaining while the rest of the topic is there.
    const html = await topicHtml(k.topicId);
    expect(html).toContain("Start");
    expect(html).not.toContain(LINE);
    expect(await went(startPracticeAction((await otherTopic()).id))).toMatch(/kids\/practice\//);
  });

  it("website: when only the stopped skill has questions, the page says it rests and nothing starts", async () => {
    const k = await childOnSkill(db, "only-web@example.test");
    state.learner = k.learner;
    const others = { objective: { topicId: k.topicId }, objectiveId: { notIn: [...k.held] } };
    const was = await db.question.findMany({ where: others, select: { id: true, status: true } });
    await db.question.updateMany({ where: others, data: { status: "retired" } });
    try {
      await k.stop();
      const before = await db.practiceSession.count();
      expect(await went(startPracticeAction(k.topicId))).toBe(`to:/kids/topics/${k.topicId}`);
      expect(await went(startPuzzlesAction(k.topicId))).toBe(`to:/kids/topics/${k.topicId}`);
      expect(await db.practiceSession.count()).toBe(before);
      const html = await topicHtml(k.topicId);
      expect(html).toContain(LINE);
      const phone = await phoneOf(db, k.parentId, k.learner.id);
      const topic = await (
        await topicRoute(phone(`topics/${k.topicId}`), at("topicId", k.topicId))
      ).json();
      expect(topic.activities).toMatchObject({ practice: false, puzzles: false });
      expect(topic.resting).toBe(LINE);
      const start = await startRoute(phone("practice", { topicId: k.topicId }));
      expect([start.status, await start.json()]).toEqual([404, { error: "not_available" }]);
      expect((await puzzlesRoute(phone("practice/puzzles", { topicId: k.topicId }))).status).toBe(
        404,
      );
    } finally {
      for (const q of was)
        await db.question.update({ where: { id: q.id }, data: { status: q.status } });
    }
  });

  it("a round opened before the stop waits by its own address too; one without the skill carries on", async () => {
    const k = await childOnSkill(db, "open@example.test");
    state.learner = k.learner;
    let withSkill = "";
    let without = "";
    for (let i = 0; i < 40 && !(withSkill && without); i++) {
      const id = roundId(await went(startPracticeAction(k.topicId)));
      if (asksOneOf(await asked(id), k.held)) withSkill ||= id;
    }
    await k.stop();
    without = roundId(await went(startPracticeAction(k.topicId)));
    const page = (id: string) =>
      renderWholePage(
        PracticePage({
          params: Promise.resolve({ sessionId: id }),
          searchParams: Promise.resolve({}),
        }),
      );
    expect(await went(page(withSkill))).toBe(`to:/kids/topics/${k.topicId}?resting=1`);
    expect(await topicHtml(k.topicId, { resting: "1" })).toContain(LINE);
    expect(await page(without)).toContain("Question 1");
    const answer = { index: 0, answer: "1" };
    expect(await answerAction({ sessionId: withSkill, ...answer })).toEqual({
      ok: false,
      reason: "not_found",
    });
    expect(await answerAction({ sessionId: withSkill, ...answer, resend: true })).toMatchObject({
      ok: false,
    });
    expect(await tutorExampleAction(withSkill)).toBeNull();
    // The phone says the same about the same rounds.
    const phone = await phoneOf(db, k.parentId, k.learner.id);
    const ctx = at("sessionId", withSkill);
    const path = `practice/${withSkill}`;
    for (const r of [
      await viewRoute(phone(path), ctx),
      await answerRoute(phone(`${path}/answer`, answer), ctx),
      await exampleRoute(phone(`${path}/example`, {}), ctx),
    ])
      expect([r.status, await r.json()]).toEqual([404, { error: "not_available" }]);
    expect((await viewRoute(phone(`practice/${without}`), at("sessionId", without))).status).toBe(
      200,
    );
    const { open } = await (await openRoute(phone("practice/open"))).json();
    const ids = open.map((o: { sessionId: string }) => o.sessionId);
    expect(ids).toContain(without);
    expect(ids).not.toContain(withSkill);
    // Nothing was marked or deleted: the round is there again tomorrow.
    expect(await db.attempt.count({ where: { practiceSessionId: withSkill } })).toBe(0);
    const tomorrow = new Date(Date.now() + 86_400_000);
    expect(await waitsToday(db, k.learner, withSkill, tomorrow)).toBeNull();
  });

  it("phone: Start leaves it out as well, also when the same start is sent again", async () => {
    const k = await childOnSkill(db, "start-phone@example.test");
    const phone = await phoneOf(db, k.parentId, k.learner.id);
    const start = async () => (await startRoute(phone("practice", { topicId: k.topicId }))).json();
    const before = await start();
    // The same start, sent again at once, is the same round (nothing is stopped yet) ...
    expect(await start()).toMatchObject({ sessionId: before.sessionId, resumed: true });
    await k.stop();
    // ... and after the stop a round without the skill.
    const after = await start();
    expect(asksOneOf(await asked(after.sessionId), k.held)).toBe(false);
  });

  it("only this child's own stop counts, never another family's; and nothing is held with the switch off", async () => {
    const a = await childOnSkill(db, "family-a@example.test");
    const b = await childOnSkill(db, "family-b@example.test");
    await a.stop();
    state.learner = b.learner;
    expect(asksOneOf(await askedInTen(b.topicId), b.held)).toBe(true);
    // Another child's round is "not found", and says nothing about resting.
    const mine = roundId(await went(startPracticeAction(b.topicId)));
    expect(await waitsToday(db, a.learner, mine)).toBeNull();
    const phoneA = await phoneOf(db, a.parentId, a.learner.id);
    const seen = await viewRoute(phoneA(`practice/${mine}`), at("sessionId", mine));
    expect([seen.status, await seen.json()]).toEqual([404, { error: "not_found" }]);
    vi.stubEnv("B51_SLICE1", "false");
    resetConfigForTests();
    state.learner = a.learner;
    expect(asksOneOf(await askedInTen(a.topicId), a.held)).toBe(true);
  });

  it("the phone's own copy of the words is the website's", () => {
    const { RESTING } = createRequire(import.meta.url)("../../mobile/restingWords.cjs");
    expect(RESTING).toEqual(["en", "af"].map((l) => childProgressMessagesFor(l).resting));
  });
});
