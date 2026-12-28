/**
 * #67, WP02, Q07: which way of explaining was on the screen when the child answered. The child may
 * change to the second way, or go back; only that way can be said not to have helped, and only after
 * a wrong answer. By both real doors: the website's actions and the phone's routes.
 */
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, learner: undefined as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", () => ({
  requireChild: async () => ({ learner: state.learner, deviceId: "d" }),
}));

import { POST as answerRoute } from "@/app/api/mobile/v1/practice/[sessionId]/answer/route";
import { POST as exampleRoute } from "@/app/api/mobile/v1/practice/[sessionId]/example/route";
import { answerAction, tutorExampleAction } from "@/app/kids/practice/actions";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { childOnSkill, phoneOf, stopSwitches } from "@/learning/planner/__fixtures__/stopped";
import { resetConfigForTests } from "@/lib/config";
import { createSession, questionsForTopics, scriptedAnswer } from "./session";
import { waysThatFailed, type Way } from "./way-that-failed";

const db = testDb();
state.db = db;
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => {
  for (const [k, v] of stopSwitches) vi.stubEnv(k, v);
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());
type Child = Parameters<typeof createSession>[1];

type Door = {
  open: (id: string) => Promise<Way>;
  answer: (id: string, right: boolean, way?: Way) => Promise<void>;
};
let n = 0;
/** A child, one door, and rounds of one kind of sum that has two ways. */
async function at(door: "website" | "phone") {
  const k = await childOnSkill(db, `ways-${door}-${n++}@example.test`);
  const learner = k.learner as Child;
  state.learner = learner;
  const all = await questionsForTopics(db, learner, [k.topicId], true);
  const q = all.find((x) => x.templateKey && !x.templateKey.startsWith("puzzle."))!;
  const phone = await phoneOf(db, k.parentId, learner.id);
  const post = async (route: typeof answerRoute, id: string, path: string, body: object) => {
    const r = await route(phone(`practice/${id}/${path}`, body), {
      params: Promise.resolve({ sessionId: id }),
    });
    expect(r.status).toBe(200);
    return r.json();
  };
  const doors: Record<typeof door, Door> = {
    website: {
      open: async (id) => (await tutorExampleAction(id))!.way!,
      answer: async (id, right, way) => {
        const answer = await scriptedAnswer(db, id, 0, right);
        expect(await answerAction({ sessionId: id, index: 0, answer, way })).toMatchObject({
          ok: true,
          correct: right,
        });
      },
    },
    phone: {
      open: async (id) => (await post(exampleRoute, id, "example", {})).way,
      answer: async (id, right, way) => {
        const answer = await scriptedAnswer(db, id, 0, right);
        const sent = { index: 0, answer, hintShown: false, ...(way && { way }) };
        expect(await post(answerRoute, id, "answer", sent)).toMatchObject({ correct: right });
      },
    },
  };
  return {
    ...doors[door],
    learner,
    round: async () =>
      (await createSession(db, learner, k.topicId, [q], {
        ...{ size: 1, activity: "round" as const, allowDraftContent: true },
      }))!,
    failed: async () => [
      ...(await waysThatFailed<{ questionId: string }>(db, learner.id, {
        same: (item) => item.questionId === q.id,
      })),
    ],
    plan: async (id: string) =>
      (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as {
        exampleBefore?: number[];
        ways?: Record<string, Way>;
      },
  };
}

it.each(["website", "phone"] as const)(
  "the second way chosen by hand, then wrong: that way failed, not the first (%s)",
  async (door) => {
    const c = await at(door);
    const id = await c.round();
    expect(await c.open(id)).toBe("lesson");
    // Opening it says nothing yet, and neither does opening it again.
    await c.open(id);
    expect(await c.plan(id)).toMatchObject({ exampleBefore: [0] });
    expect(await c.failed()).toEqual([]);
    await c.answer(id, false, "second_way");
    expect((await c.plan(id)).ways).toEqual({ "0:first": "second_way" });
    expect(await c.failed()).toEqual(["second_way"]);
    // So the next lesson of the day starts with the first way.
    expect(await c.open(await c.round())).toBe("lesson");
  },
);

it.each(["website", "phone"] as const)(
  "the first way, then wrong: the next lesson starts with the second by itself (%s)",
  async (door) => {
    const c = await at(door);
    // Opened only because the child wanted to, and right: no way failed.
    const chosen = await c.round();
    await c.open(chosen);
    await c.answer(chosen, true, "lesson");
    expect(await c.failed()).toEqual([]);
    const id = await c.round();
    expect(await c.open(id)).toBe("lesson");
    // Changed to the second way and back again: the first was on the screen last.
    await c.answer(id, false, "lesson");
    expect(await c.failed()).toEqual(["lesson"]);
    const next = await c.round();
    expect(await c.open(next)).toBe("second_way");
    await c.answer(next, false, "second_way");
    expect((await c.failed()).sort()).toEqual(["lesson", "second_way"]);
  },
);

it("not told, or told without a lesson: nothing is said to have failed", async () => {
  const c = await at("phone");
  // An older round, or a page opened again after the lesson.
  const old = await c.round();
  await c.open(old);
  await c.answer(old, false);
  expect((await c.plan(old)).ways).toBeUndefined();
  // A way without any lesson opened is not believed.
  const none = await c.round();
  await c.answer(none, false, "second_way");
  expect((await c.plan(none)).ways).toBeUndefined();
  expect(await c.failed()).toEqual([]);
});
