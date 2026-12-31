/**
 * #67, WP02, Q06: when there are no more different questions, a round gets shorter. The child is
 * told, on the website and the phone, and a challenge keeps the pass mark it was made with: a
 * shorter one never passes as the whole one.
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

import { GET as viewRoute } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { renderWholePage } from "@/app/kids/__fixtures__/render-page";
import PracticePage from "@/app/kids/practice/[sessionId]/page";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { evidenceOf, testAnswerId } from "@/evidence/child";
import { freshTest, questionKey, type Asked } from "./no-repeats";
import { startChosenTest } from "@/exams/practice-test";
import { roundLengthLine } from "@/i18n/round-length";
import { childOnSkill, phoneOf, stopSwitches } from "@/learning/planner/__fixtures__/stopped";
import { resetConfigForTests } from "@/lib/config";
import { masteryStars } from "./activities";
import { takeOut } from "./open-work";
import { createSession, questionsForTopics, submitAnswer } from "./session";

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

const ask = (prompt: string) =>
  ({ type: "numeric", prompt, answer: "1", workedStep: "1" }) as Asked;
const planOf = async (id: string) =>
  (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as unknown as {
    items: { questionId: string; variants?: Asked[] }[];
    leftOut?: number;
  };

/** A child, and a round of these questions: hand-written, so there is nothing else to ask. */
async function child(email: string, language = "en") {
  const k = await childOnSkill(db, email);
  await db.learnerProfile.update({ where: { id: k.learner.id }, data: { language } });
  const learner = { ...k.learner, language } as Child;
  state.learner = learner;
  const phone = await phoneOf(db, k.parentId, learner.id);
  const bank = await questionsForTopics(db, learner, [k.topicId], true);
  const hand = await db.question.findFirstOrThrow({ where: { source: "authored" } });
  const make = async (activity: "round" | "mastery", prompts: string[]) => {
    const id = (await createSession(db, learner, k.topicId, bank, {
      size: prompts.length,
      activity,
      allowDraftContent: true,
      ...(activity === "mastery" && { noHints: true, fixedLevel: 3 as const }),
    }))!;
    const plan = await planOf(id);
    const { objectiveId } = bank[0];
    const items = prompts.map((p) => ({ questionId: hand.id, objectiveId, ...ask(p) }));
    await db.practiceSession.update({ where: { id }, data: { plan: { ...plan, items } as never } });
    return id;
  };
  return {
    learner,
    topicId: k.topicId,
    make,
    web: (id: string) =>
      renderWholePage(
        PracticePage({
          params: Promise.resolve({ sessionId: id }),
          searchParams: Promise.resolve({}),
        }),
      ),
    app: async (id: string) =>
      (
        await viewRoute(phone(`practice/${id}`), { params: Promise.resolve({ sessionId: id }) })
      ).json(),
    answer: (id: string, index: number, answer = "1") =>
      submitAnswer(db, learner.id, { sessionId: id, index, answer }),
  };
}
const line = (language: string, total: number, planned: number, completed: boolean, star = false) =>
  roundLengthLine(language, {
    ...{ total, planned, completed, shorter: total < planned },
    activity: star ? "mastery" : "round",
  })!;

it.each(["en", "af"])(
  "a shorter round says so, on the website and the phone (%s)",
  async (lang) => {
    const c = await child(`shorter-${lang}@example.test`, lang);
    const now = line(lang, 3, 5, false);
    for (const door of ["web", "app"] as const) {
      const id = await c.make("round", ["One?", "Two?", "One?", "Two?", "Three?"]);
      if (door === "web") expect(await c.web(id)).toContain(now);
      else expect(await c.app(id)).toMatchObject({ total: 3, planned: 5, lengthNote: now });
      // Opened again: the same words, and nothing more is taken out.
      expect((await c.app(id)).lengthNote).toBe(now);
      expect((await planOf(id)).leftOut).toBe(2);
      for (const i of [0, 1, 2]) await c.answer(id, i);
      const ended = line(lang, 3, 5, true);
      expect(await c.web(id)).toContain(ended);
      expect(await c.app(id)).toMatchObject({ completed: true, lengthNote: ended });
    }
    // Control: a whole round says nothing.
    const whole = await c.make("round", ["One?", "Two?"]);
    expect(await c.web(whole)).not.toContain('data-testid="round-length"');
    expect(await c.app(whole)).toMatchObject({ total: 2, planned: 2, lengthNote: null });
  },
);

it("runs out halfway: the round stops, and says it was shorter", async () => {
  const c = await child("halfway@example.test");
  /** The second question after help was one the round still had to ask. */
  const second = async (id: string, prompt: string) => {
    const a = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: id } });
    await db.helpTry.create({
      data: {
        ...{ attemptId: a.id, learnerProfileId: c.learner.id },
        ...{ step: "twin", help: "explanation", answerGiven: "1", isCorrect: true },
        shown: { prompt, correctAnswer: "1", visual: null },
      },
    });
  };
  for (const door of ["web", "app"] as const) {
    const id = await c.make("round", ["One?", "Two?"]);
    await c.answer(id, 0);
    await second(id, "Two?");
    const ended = line("en", 1, 2, true);
    if (door === "web") expect(await c.web(id)).toContain(ended);
    else expect(await c.app(id)).toMatchObject({ completed: true, total: 1, lengthNote: ended });
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    expect(s).toMatchObject({ questionCount: 1, correctCount: 1 });
    expect(s.completedAt).not.toBeNull();
  }
  // One of three goes: the round carries on, and says so while it does.
  const id = await c.make("round", ["One?", "Two?", "Three?"]);
  await c.answer(id, 0);
  await second(id, "Two?");
  expect(await c.app(id)).toMatchObject({
    ...{ completed: false, index: 1, total: 2, planned: 3 },
    lengthNote: line("en", 2, 3, false),
  });
});

it("a shorter mastery challenge keeps its pass mark and gives no star; a whole one does", async () => {
  const c = await child("mastery@example.test");
  const eight = ["1?", "2?", "3?", "4?", "5?", "6?", "7?", "8?"];
  const star = async () => (await masteryStars(db, c.learner.id, [c.topicId])).size;
  const play = async (id: string, n: number) => {
    for (let i = 0; i < n; i++) await c.answer(id, i);
  };
  const short = await c.make("mastery", [...eight.slice(0, 5), "1?", "2?", "3?"]);
  // It says so before the first answer.
  expect(await c.app(short)).toMatchObject({
    ...{ total: 5, planned: 8, passMark: 7, shorter: true },
    lengthNote: line("en", 5, 8, false, true),
  });
  await play(short, 5);
  expect(await c.app(short)).toMatchObject({ completed: true, correctCount: 5, passMark: 7 });
  const page = await c.web(short);
  expect(page).toContain(line("en", 5, 8, true, true));
  expect(page).not.toContain('data-testid="mastery-star"');
  expect(await star()).toBe(0);
  // Seven right out of seven is not the whole challenge either.
  const seven = await c.make("mastery", [...eight.slice(0, 7), "1?"]);
  await c.app(seven);
  await play(seven, 7);
  expect(await c.web(seven)).not.toContain('data-testid="mastery-star"');
  expect(await star()).toBe(0);
  // One that ended because a question was withdrawn: one right answer is no star.
  const cut = await c.make("mastery", eight);
  await play(cut, 1);
  expect(await takeOut(db, c.learner.id, "session", cut, () => true)).toBe("ended");
  expect(await star()).toBe(0);
  // Control: all eight asked, seven right.
  const whole = await c.make("mastery", eight);
  expect(await c.app(whole)).toMatchObject({ total: 8, passMark: 7, lengthNote: null });
  await play(whole, 7);
  await c.answer(whole, 7, "2");
  expect(await c.web(whole)).toContain('data-testid="mastery-star"');
  expect(await star()).toBe(1);
});

it.each([
  // Shapes are drawn turned, small and in other ways (#30), so a whole round of different ones.
  ["Grade 1 shapes", "name-shape", 1, false],
  // Only so many solids to name, each with one picture.
  ["Grade 2 solids", "name-solid", 2, true],
  ["Grade 5 moves", "transformation", 5, true],
])("%s: a short round says so, a whole one does not", async (_, templateKey, grade, shorter) => {
  const q = await db.question.findFirstOrThrow({
    where: { templateKey, objective: { topic: { grade: { number: grade } } } },
    select: { id: true, objective: { select: { topicId: true } } },
  });
  const c = await child(`${templateKey}@example.test`);
  const { topicId } = q.objective;
  const of = { ...c.learner, gradeNumber: grade } as Child;
  const all = await questionsForTopics(db, of, [topicId], true);
  const id = (await createSession(
    db,
    of,
    topicId,
    all.filter((x) => x.id === q.id),
    { size: 10, activity: "round", allowDraftContent: true },
  ))!;
  const view = await c.app(id);
  const { items } = await planOf(id);
  expect(view).toMatchObject({ total: items.length, planned: 10, shorter });
  expect(items.length < 10).toBe(shorter);
  expect(view.lengthNote).toBe(shorter ? line("en", items.length, 10, false) : null);
  // Only this kind of question: nothing else fills the places.
  expect(new Set(items.map((x) => x.questionId))).toEqual(new Set([q.id]));
  expect(items.length).toBeGreaterThan(0);
});

it("a test under way keeps a repeated question, and it is not the child's own again", async () => {
  const c = await child("kept@example.test");
  const choice = { subjectCode: "MATH", topicIds: [c.topicId] };
  const id = (await startChosenTest(db, c.learner as never, choice, { allowDraftContent: true }))!;
  const plan = (await db.practiceTest.findUniqueOrThrow({ where: { id } })).plan as {
    items: { questionId: string }[];
  };
  // Hand-written: it has no other numbers to give.
  const q = await db.question.findFirstOrThrow({ where: { source: "authored" } });
  const say = (prompt: string) => ({
    ...plan.items[0],
    ...{ questionId: q.id, templateKey: undefined, written: undefined, variant: ask(prompt) },
  });
  const items = ["One?", "Two?", "One?"].map(say);
  await db.practiceTest.update({
    where: { id },
    data: { plan: JSON.parse(JSON.stringify({ ...plan, items })) },
  });
  const answer = (questionIndex: number) =>
    db.practiceTestAnswer.create({
      data: {
        ...{ practiceTestId: id, questionIndex, topicId: c.topicId, questionId: q.id },
        ...{ answerGiven: "1", isCorrect: true, marksAwarded: 1 },
        shown: { prompt: items[questionIndex].variant.prompt! },
        answeredAt: new Date(Date.now() + questionIndex * 1000),
      },
    });
  await answer(0);
  await freshTest(db, c.learner.id, id);
  const kept = (await db.practiceTest.findUniqueOrThrow({ where: { id } })).plan as {
    items: { variant: Asked }[];
  };
  expect(kept.items.map((x) => questionKey(x.variant))).toEqual(
    items.map((x) => questionKey(x.variant)),
  );
  await answer(1);
  await answer(2);
  const how = new Map((await evidenceOf(db, c.learner.id)).map((a) => [a.id, a.how]));
  const of = (i: number) => how.get(testAnswerId(id, i));
  expect([of(0), of(1), of(2)]).toEqual([of(0), of(0), "supported"]);
  expect(of(0)).not.toBe("supported");
});
