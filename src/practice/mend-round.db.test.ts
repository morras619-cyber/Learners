/** A round stored before fair-draw.ts, opened now: one true choice each, the rest untouched. */
import { afterAll, beforeAll, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import type { Prisma } from "@/generated/prisma/client";
import { mendRound } from "./mend-round";
import { seededRng } from "./numbers";
import { practiceView, startPractice, submitAnswer } from "./session";

const db = testDb();
type Q = { prompt: string; type: string; answer: string; choices?: string[] };
type Plan = { items: { templateKey?: string; level?: number; variants?: Q[] }[] };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 300_000);
afterAll(() => db.$disconnect());

const old: Q = {
  type: "multiple_choice",
  prompt: "What is the value of the 4 in 4,4?",
  choices: ["0,004", "4", "0,4", "40"],
  answer: "0,4",
};

async function oldRound(nickname: string) {
  const child = await db.learnerProfile.create({
    data: { nickname, gradeNumber: 6, avatarKey: "lion", pinHash: "x" },
  });
  const row = await db.question.findFirstOrThrow({
    where: { templateKey: "decimal-place-value", objective: { topic: { grade: { number: 6 } } } },
    select: { objective: { select: { topicId: true } } },
  });
  const id = (await startPractice(
    db,
    { id: child.id, gradeNumber: 6, language: "en" },
    row.objective.topicId,
    { allowDraftContent: true, rng: seededRng(5) },
  ))!;
  // As a round from before the fix holds it: the first two questions, at every level.
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  const plan = s.plan as unknown as Plan;
  for (const slot of plan.items.slice(0, 2)) {
    slot.templateKey = "decimal-place-value";
    slot.variants = slot.variants!.map((v) => ({ ...v, ...old, visual: undefined }));
  }
  await db.practiceSession.update({
    where: { id },
    data: { plan: plan as unknown as Prisma.InputJsonValue },
  });
  return { child, id };
}
const planOf = async (id: string) =>
  (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as unknown as Plan;

it("leaves one true choice, in the same place, and marks as before", async () => {
  const { child, id } = await oldRound("Sipho");
  expect(await mendRound(db, child.id, id)).toBe(true);
  const plan = await planOf(id);
  for (const v of plan.items[0].variants!) {
    expect(v.choices).toEqual(["0,004", "0,04", "0,4", "40"]);
    expect(v.answer).toBe("0,4");
  }
  // The second one was the same question: it is another one now (no-repeats.ts).
  for (const v of plan.items[1].variants!) expect(v.prompt).not.toBe(old.prompt);
  expect((await practiceView(db, child.id, id))!.current).toMatchObject({ prompt: old.prompt });
  // Opened again: nothing more to change.
  expect(await mendRound(db, child.id, id)).toBe(false);
  const r = await submitAnswer(db, child.id, { sessionId: id, index: 0, answer: "2" });
  expect(r).toMatchObject({ ok: true, correct: true });
});

it("does not touch an answered question, or another child's round", async () => {
  const { child, id } = await oldRound("Ayesha");
  const other = await oldRound("Pieter");
  const before = await planOf(id);
  expect(await mendRound(db, other.child.id, id)).toBe(false);
  expect(await planOf(id)).toEqual(before);
  await submitAnswer(db, child.id, { sessionId: id, index: 0, answer: "2" });
  expect(await mendRound(db, child.id, id)).toBe(true);
  const after = await planOf(id);
  expect(after.items[0].variants![0].choices).toEqual(old.choices);
  expect(after.items[1].variants![0].choices).toEqual(["0,004", "0,04", "0,4", "40"]);
});

it("a square beside 'rectangle': as many choices, in the same places, one of them true", async () => {
  const { child, id } = await oldRound("Lerato");
  const plan = await planOf(id);
  const square = {
    type: "multiple_choice",
    prompt: "What is the name of this shape?",
    choices: ["triangle", "rectangle", "circle", "square"],
    answer: "square",
    visual: { kind: "shape", shape: "square" },
  };
  plan.items[0].templateKey = "name-shape";
  plan.items[0].variants = plan.items[0].variants!.map((v) => ({ ...v, ...square }));
  await db.practiceSession.update({
    where: { id },
    data: { plan: plan as unknown as Prisma.InputJsonValue },
  });
  expect(await mendRound(db, child.id, id)).toBe(true);
  const { choices } = (await planOf(id)).items[0].variants![0];
  expect(choices).toEqual(["triangle", "pentagon", "circle", "square"]);
  const r = await submitAnswer(db, child.id, { sessionId: id, index: 0, answer: "3" });
  expect(r).toMatchObject({ ok: true, correct: true });
});
