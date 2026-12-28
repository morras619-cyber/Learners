/** Practice tests, rounds and families: no question twice, with the real questions. Made-up children. */
import { afterAll, beforeAll, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { startChosenTest } from "@/exams/practice-test";
import type { Prisma } from "@/generated/prisma/client";
import { openRound } from "./open-round";
import { freshRound, freshTest, questionKey, type Asked } from "./no-repeats";
import { seededRng } from "./numbers";
import {
  practiceView,
  scriptedAnswer,
  scriptedHelpAnswer,
  startPractice,
  submitAnswer,
  submitHelp,
} from "./session";

const db = testDb();
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
afterAll(() => db.$disconnect());

type Slot = { questionId: string; variant?: Asked; variants?: Asked[]; written?: { view: Asked } };
type Plan = { items: Slot[] };
const kid = (nickname: string, gradeNumber: number) =>
  db.learnerProfile.create({
    data: { nickname, gradeNumber, avatarKey: "lion", pinHash: "x", homeLanguage: "en" },
  });
const testPlan = async (id: string) =>
  (await db.practiceTest.findUniqueOrThrow({ where: { id } })).plan as unknown as Plan;
const keys = (p: Plan) =>
  p.items.map((s) => questionKey(s.variant ?? s.written?.view ?? (s as Asked)));

it("a Grade 6 practice test on time never asks the same twice (third walk)", async () => {
  const child = await kid("Mia", 6);
  const topics = await db.topic.findMany({
    where: {
      grade: { number: 6 },
      subject: { code: "MATH" },
      objectives: { some: { questions: { some: { templateKey: { not: null } } } } },
    },
    orderBy: { sortOrder: "asc" },
    select: { id: true, title: true },
  });
  let repeated = 0;
  for (const [i, t] of topics.entries())
    for (const seed of [1, 2]) {
      const id = await startChosenTest(
        db,
        child,
        { subjectCode: "MATH", topicIds: [t.id] },
        { allowDraftContent: true, rng: seededRng(seed * 100 + i) },
      );
      if (!id) continue;
      const before = await testPlan(id);
      if (new Set(keys(before)).size < before.items.length) repeated++;
      await freshTest(db, child.id, id, seededRng(i));
      const after = await testPlan(id);
      expect(new Set(keys(after)).size, t.title).toBe(after.items.length);
      expect(after.items[0]).toMatchObject({ questionId: before.items[0].questionId });
      // Opened again: nothing more to change.
      expect(await freshTest(db, child.id, id)).toBe(false);
      await db.practiceTest.delete({ where: { id } });
    }
  // Control: without it some tests ask something twice.
  expect(repeated).toBeGreaterThan(0);
}, 300_000);

it("another child's round or test is never changed", async () => {
  const [a, b] = [await kid("Neo", 7), await kid("Elna", 7)];
  const t = await db.topic.findFirstOrThrow({
    where: {
      grade: { number: 7 },
      title: { contains: "function", mode: "insensitive" },
      objectives: { some: { questions: { some: { templateKey: { not: null } } } } },
    },
    select: { id: true },
  });
  const id = (await startPractice(db, a, t.id, { allowDraftContent: true, rng: seededRng(3) }))!;
  // Every question the same one, as the walk saw it.
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  const plan = s.plan as unknown as Plan;
  for (const slot of plan.items) slot.variants = plan.items[0].variants;
  await db.practiceSession.update({
    where: { id },
    data: { plan: plan as unknown as Prisma.InputJsonValue },
  });
  expect(await freshRound(db, b.id, id)).toBe(false);
  expect(await freshRound(db, a.id, "no")).toBe(false);
  expect(await freshTest(db, b.id, id)).toBe(false);
  const first = (await practiceView(db, a.id, id))!.current;
  expect(await openRound(db, a.id, id)).toBe(true);
  expect((await practiceView(db, a.id, id))!.current).toEqual(first);
  // Worked through, wrong and right by turns: what is on the screen is always new.
  const asked: string[] = [];
  for (let index = 0; index < 30; index++) {
    await openRound(db, a.id, id);
    const q = (await practiceView(db, a.id, id))?.current;
    if (!q) break;
    asked.push(questionKey(q as Asked));
    const answer = await scriptedAnswer(db, id, index, index % 2 === 1);
    await submitAnswer(db, a.id, { sessionId: id, index, answer });
    for (let h; (h = await scriptedHelpAnswer(db, id, true));)
      await submitHelp(db, a.id, { sessionId: id, ...h });
  }
  expect(new Set(asked).size).toBe(asked.length);
  expect(asked.length).toBeGreaterThan(5);
});
