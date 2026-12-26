/**
 * The draft "how to" lessons behind "Show me how", against the test database. The lesson may
 * change; what must not: it counts as help, it belongs to this child only, a round without hints
 * stays without, the child's own answer never appears, and with drafts off nothing is different.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { howToAf } from "@/i18n/how-to-af";
import { howToEn } from "@/i18n/how-to-en";
import type { Prisma } from "@/generated/prisma/client";
import { actsFor } from "./how-to/act";
import { seededRng } from "./numbers";
import { scriptedAnswer, startPractice, submitAnswer, submitHelp, tutorExample } from "./session";
import { ownQuestionSteps, showMeHow } from "./show-me-how";

const db = testDb();
type Item = {
  templateKey?: string;
  level?: number;
  variants?: { prompt: string; answer: string; choices?: string[] }[];
};
type Plan = { items: Item[]; exampleBefore?: number[]; noHints?: boolean };
const planOf = async (id: string) =>
  (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as unknown as Plan;

const makeChild = (gradeNumber: number, nickname = "Lindi") =>
  db.learnerProfile.create({ data: { nickname, gradeNumber, avatarKey: "lion", pinHash: "x" } });

/** A round whose first question puts numbers in order. */
async function orderRound(grade: number, language = "en") {
  const child = await makeChild(grade);
  const questions = await db.question.findMany({
    where: {
      templateKey: "order-numbers",
      objective: { topic: { grade: { number: grade } } },
    },
    select: { objective: { select: { topicId: true } } },
  });
  for (let seed = 1; seed < 400; seed++) {
    const topicId = questions[seed % questions.length].objective.topicId;
    const id = (await startPractice(db, { id: child.id, gradeNumber: grade, language }, topicId, {
      allowDraftContent: true,
      rng: seededRng(seed),
    }))!;
    const first = (await planOf(id)).items[0];
    if (first.templateKey === "order-numbers" && first.variants)
      return { child, id, own: first.variants[(first.level ?? 1) - 1] };
    await db.practiceSession.delete({ where: { id } });
  }
  throw new Error("No round starts with numbers to put in order");
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 240_000);
afterAll(() => db.$disconnect());

describe("showMeHow", () => {
  it.each([
    ["en", howToEn],
    ["af", howToAf],
  ])(
    "teaches how, in the child's language, and never shows the answer (%s)",
    async (lang, words) => {
      const { child, id, own } = await orderRound(6, lang);
      const ex = (await showMeHow(db, child.id, id, { drafts: true, rng: seededRng(3) }))!;
      expect(ex.steps[0].say).toContain(words.order.shorter("|", "|").split("|")[0]);
      expect(ex.another![0].say).toContain(words.order.lineBetween("|", "|").split("|")[0]);
      expect(JSON.stringify(ex)).not.toContain(own.answer);
    },
  );

  it("counts as help: the first answer is then supported, not independent", async () => {
    const { child, id } = await orderRound(6);
    await showMeHow(db, child.id, id, { drafts: true, rng: seededRng(3) });
    expect((await planOf(id)).exampleBefore).toEqual([0]);
    const answer = await scriptedAnswer(db, id, 0, true);
    expect((await submitAnswer(db, child.id, { sessionId: id, index: 0, answer })).ok).toBe(true);
    const a = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: id } });
    expect(a).toMatchObject({ exampleShown: true, isCorrect: true });
    const m = await db.mastery.findFirstOrThrow({
      where: { learnerProfileId: child.id, objectiveId: a.objectiveId },
    });
    expect(m).toMatchObject({ attemptsCount: 0, correctCount: 0 });
  });

  it("lets the child do the steps; the child's own answer is never an option", async () => {
    const { child, id, own } = await orderRound(6);
    const ex = (await showMeHow(db, child.id, id, { drafts: true, rng: seededRng(3) }))!;
    expect(ex.handsOn).toEqual({ grade: 6, ask: true });
    const acts = actsFor(ex.steps, 6, { ask: true, yours: true });
    expect(acts.some((a) => a && a.kind !== "look")).toBe(true);
    expect(JSON.stringify([ex, acts])).not.toContain(own.answer);
    const off = await showMeHow(db, child.id, id, { drafts: false, rng: seededRng(3) });
    expect(off).not.toHaveProperty("handsOn");
  });

  it("another child gets nothing, and nothing is stored", async () => {
    const { id } = await orderRound(6);
    const other = await makeChild(6, "Sam");
    const before = await planOf(id);
    expect(await showMeHow(db, other.id, id, { drafts: true })).toBeNull();
    expect(await planOf(id)).toEqual(before);
  });

  it("a round without hints stays without", async () => {
    const { child, id } = await orderRound(6);
    const plan = { ...(await planOf(id)), noHints: true };
    await db.practiceSession.update({
      where: { id },
      data: { plan: plan as unknown as Prisma.InputJsonValue },
    });
    expect(await showMeHow(db, child.id, id, { drafts: true })).toBeNull();
    expect((await planOf(id)).exampleBefore).toBeUndefined();
  });

  it("where draft content is off, the lesson is exactly the one from before", async () => {
    const { child, id } = await orderRound(6);
    const now = await showMeHow(db, child.id, id, { drafts: false, rng: seededRng(9) });
    expect(now).toEqual(await tutorExample(db, child.id, id, seededRng(9)));
    expect(now).not.toHaveProperty("another");
  });
});

describe("ownQuestionSteps: after the second mistake", () => {
  /** A first question answered wrong, and wrong again: the answer is on the screen. */
  async function wrongTwice(grade: number) {
    const { child, id } = await orderRound(grade);
    const wrong = async () => {
      const p = (await planOf(id)).items[0];
      const q = p.variants![(p.level ?? 1) - 1];
      return q.choices!.findIndex((c) => c !== q.answer);
    };
    const answer = String(await wrong());
    const first = await submitAnswer(db, child.id, { sessionId: id, index: 0, answer });
    if (!first.ok) throw new Error(first.reason);
    expect(first.tutor).toBeNull(); // still a secret after the first mistake
    const second = await submitHelp(db, child.id, {
      sessionId: id,
      index: 0,
      step: "again",
      answer,
    });
    if (!second.ok) throw new Error(second.reason);
    const shown = second.help?.step === "twin" ? second.help.first : second.explained;
    return { child, id, shown };
  }

  it.each([2, 6])("uses the new method on the child's own numbers (Grade %i)", async (grade) => {
    const { child, id, shown } = await wrongTwice(grade);
    const at = { sessionId: id, index: 0 };
    const before = JSON.stringify(await planOf(id));
    const now = await ownQuestionSteps(db, child.id, at, shown, { drafts: true });
    expect(now.tutor).not.toEqual(shown.tutor);
    expect([howToEn.order.count, howToEn.order.sayAll]).toContain(now.tutor![0].say);
    expect(now.onesHeading).toBe(grade <= 3 ? "O" : undefined);
    expect(now.handsOn).toEqual({ grade, ask: false }); // the answer is known: act out, no guessing
    expect(now.correctAnswer).toBe(shown.correctAnswer);
    expect(JSON.stringify(await planOf(id))).toBe(before); // nothing stored
    // Drafts off, another child, or no steps to show: exactly as before.
    expect(await ownQuestionSteps(db, child.id, at, shown, { drafts: false })).toBe(shown);
    const other = await makeChild(grade, "Sam");
    expect(await ownQuestionSteps(db, other.id, at, shown, { drafts: true })).toBe(shown);
    const secret = { correctAnswer: "", tutor: null };
    expect(await ownQuestionSteps(db, child.id, at, secret, { drafts: true })).toBe(secret);
  });
});
