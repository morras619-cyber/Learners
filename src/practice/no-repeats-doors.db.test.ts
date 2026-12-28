/** Both doors to a practice test (the page and the phone) take a repeated question out first. */
import { afterAll, beforeAll, beforeEach, afterEach, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, learner: undefined as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", () => ({
  requireChild: async () => ({ learner: state.learner, deviceId: "d" }),
}));

import { GET as phoneTest } from "@/app/api/mobile/v1/tests/[testId]/route";
import { renderWholePage } from "@/app/kids/__fixtures__/render-page";
import TestPage from "@/app/kids/test/[testId]/page";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { startChosenTest } from "@/exams/practice-test";
import { childOnSkill, phoneOf, stopSwitches } from "@/learning/planner/__fixtures__/stopped";
import { resetConfigForTests } from "@/lib/config";
import { questionKey, type Asked } from "./no-repeats";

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

type Plan = { items: { variant?: Asked }[] };
const planOf = async (id: string) =>
  (await db.practiceTest.findUniqueOrThrow({ where: { id } })).plan as unknown as Plan;
const different = (p: Plan) =>
  new Set(p.items.map((x) => questionKey(x.variant ?? (x as Asked)))).size;

it("opens with no question twice, on the website and on the phone", async () => {
  const k = await childOnSkill(db, "doors@example.test");
  state.learner = k.learner;
  const phone = await phoneOf(db, k.parentId, k.learner.id);
  const t = await db.topic.findFirstOrThrow({
    where: {
      grade: { number: 6 },
      subject: { code: "MATH" },
      objectives: { some: { questions: { some: { templateKey: "decimal-calc" } } } },
    },
    select: { id: true },
  });
  for (const door of ["website", "phone"]) {
    const choice = { subjectCode: "MATH", topicIds: [t.id] };
    const id = (await startChosenTest(db, k.learner, choice, { allowDraftContent: true }))!;
    const plan = await planOf(id);
    plan.items[plan.items.length - 1] = plan.items[0];
    await db.practiceTest.update({ where: { id }, data: { plan: plan as never } });
    expect(different(await planOf(id))).toBeLessThan(plan.items.length);
    const params = Promise.resolve({ testId: id });
    if (door === "phone")
      expect((await phoneTest(phone(`tests/${id}`), { params })).status).toBe(200);
    else await renderWholePage(TestPage({ params, searchParams: Promise.resolve({}) }));
    const after = await planOf(id);
    expect(different(after), door).toBe(after.items.length);
    await db.practiceTest.delete({ where: { id } });
  }
});

it("a test under way keeps its number of questions; a new one is as short as it says", async () => {
  const k = await childOnSkill(db, "length@example.test");
  state.learner = k.learner;
  const phone = await phoneOf(db, k.parentId, k.learner.id);
  const topicId = k.topicId;
  // One hand-written question three times: there is nothing else to ask in its place.
  const make = async () => {
    const choice = { subjectCode: "MATH", topicIds: [topicId] };
    const id = (await startChosenTest(db, k.learner, choice, { allowDraftContent: true }))!;
    const plan = await planOf(id);
    const say = (prompt: string) => ({
      ...plan.items[0],
      questionId: "00000000-0000-4000-8000-000000000001",
      templateKey: undefined,
      written: undefined,
      variant: { type: "numeric", prompt, answer: "1", workedStep: "1" } as Asked,
    });
    const items = ["One?", "Two?", "One?", "Two?", "One?", "Three?"].map(say);
    await db.practiceTest.update({
      where: { id },
      data: { plan: JSON.parse(JSON.stringify({ ...plan, items })), minutes: 40 },
    });
    return id;
  };
  const open = async (door: string, id: string) => {
    const params = Promise.resolve({ testId: id });
    if (door === "phone")
      return JSON.stringify(await (await phoneTest(phone(`tests/${id}`), { params })).json());
    return renderWholePage(TestPage({ params, searchParams: Promise.resolve({}) }));
  };
  for (const door of ["website", "phone"]) {
    const fresh = await make();
    const seen = await open(door, fresh);
    expect((await planOf(fresh)).items).toHaveLength(3);
    // Its time goes with it.
    const { minutes } = await db.practiceTest.findUniqueOrThrow({ where: { id: fresh } });
    expect(minutes).toBeLessThan(40);
    if (door === "website") expect(seen).toContain("This test has 3 questions.");
    else expect(JSON.parse(seen)).toMatchObject({ total: 3, length: "This test has 3 questions." });

    const begun = await make();
    const question = await db.question.findFirstOrThrow({ where: { objective: { topicId } } });
    await db.practiceTestAnswer.create({
      data: {
        practiceTestId: begun,
        questionIndex: 0,
        topicId,
        questionId: question.id,
        shown: {},
        answerGiven: "1",
        isCorrect: true,
        marksAwarded: 1,
      },
    });
    await open(door, begun);
    const left = await db.practiceTest.findUniqueOrThrow({ where: { id: begun } });
    expect((await planOf(begun)).items, door).toHaveLength(6);
    expect(left.minutes).toBe(40);
  }
});
