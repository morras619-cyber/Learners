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
import { messagesFor } from "@/i18n";
import type { Prisma } from "@/generated/prisma/client";
import { actsFor } from "./how-to/act";
import { RIGHT_IN_A_ROW_TO_CLIMB } from "./levels";
import { seededRng } from "./numbers";
import {
  helpedResult,
  scriptedAnswer,
  startPractice,
  submitAnswer,
  submitHelp,
  tutorExample,
} from "./session";
import { ownQuestionSteps, showMeHow } from "./show-me-how";
import type { Way } from "./way-that-failed";
import { lawOf } from "./why/kinds";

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

/** ... that puts numbers in order. */
async function orderRound(grade: number, language = "en") {
  return roundWith("order-numbers", grade, language);
}
/** A round whose first question is of this kind. */
async function roundWith(templateKey: string, grade: number, language = "en") {
  const child = await makeChild(grade);
  const questions = await db.question.findMany({
    where: {
      templateKey,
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
    if (first.templateKey === templateKey && first.variants)
      return { child, id, own: first.variants[(first.level ?? 1) - 1] };
    await db.practiceSession.delete({ where: { id } });
  }
  throw new Error(`No round starts with ${templateKey}`);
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
      expect(ex.steps[0].say).toContain(words.order.shorter("|").split("|")[0]);
      expect(ex.another![0].say).toContain(words.order.lineBetween("|", "|").split("|")[0]);
      expect(JSON.stringify(ex)).not.toContain(own.answer);
    },
  );

  /** A round of only this kind, and its two buttons. */
  async function sameKindRound(kind: string, grade: number) {
    const r = await roundWith(kind, grade);
    const plan = await planOf(r.id);
    plan.items = Array.from({ length: 4 }, () => plan.items[0]);
    await db.practiceSession.update({
      where: { id: r.id },
      data: { plan: plan as unknown as Prisma.InputJsonValue },
    });
    const at = (index: number) => ({ sessionId: r.id, index });
    // As the screens do: the answer says which way was open last (way-that-failed.ts).
    let way: Way | undefined;
    const told = () => {
      const now = way;
      way = undefined;
      return now;
    };
    return {
      ...r,
      says: async () => {
        const x = await showMeHow(db, r.child.id, r.id, { drafts: true, rng: seededRng(3) });
        way = x!.way;
        return [x!.steps, x!.another!].map((way) => way.map((step) => step.say));
      },
      answer: async (index: number, right: boolean) =>
        submitAnswer(db, r.child.id, {
          ...at(index),
          answer: await scriptedAnswer(db, r.id, index, right),
          way: told(),
        }),
      help: async (index: number, answer?: string) =>
        submitHelp(db, r.child.id, {
          ...at(index),
          step: "again",
          answer,
          gaveUp: !answer,
          way: told(),
        }),
    };
  }

  it("opened again without a wrong answer after it: the same first way", async () => {
    const r = await sameKindRound("order-numbers", 6);
    const first = await r.says();
    expect(await r.says()).toEqual(first); // twice on one question
    await r.answer(0, true);
    expect(await r.says()).toEqual(first); // the next one of this kind
    // Wrong BEFORE any lesson says nothing about the lesson either.
    const late = await sameKindRound("order-numbers", 6);
    await late.answer(0, false);
    expect(await late.says()).toEqual(first);
    // "Show me the answer" is not a wrong answer.
    await late.help(0);
    expect(await late.says()).toEqual(first);
  });

  it("a wrong answer of that kind after the first way: the second way comes first", async () => {
    const r = await sameKindRound("order-numbers", 6);
    const [way1, way2] = await r.says();
    expect(way1).not.toEqual(way2);
    await r.answer(0, false);
    expect(await r.says()).toEqual([way2, way1]);
    // Recorded as before, and only for this child.
    const plan = await planOf(r.id);
    expect(plan.exampleBefore).toEqual([0]);
    expect(await showMeHow(db, (await makeChild(6)).id, r.id, { drafts: true })).toBeNull();
    // Seen during the second try, which went wrong: also at the next question.
    const again = await sameKindRound("order-numbers", 6);
    await again.answer(0, false);
    expect(await again.says()).toEqual([way1, way2]);
    const { choices, answer } = again.own;
    const tried = (await db.attempt.findFirstOrThrow({ where: { practiceSessionId: again.id } }))
      .answerGiven;
    const other = choices!.findIndex((c) => c !== answer && c !== tried);
    expect(await again.help(0, String(other))).toMatchObject({ ok: true });
    await db.practiceSession.update({
      where: { id: again.id },
      data: { plan: { ...(await planOf(again.id)), pending: undefined } as never },
    });
    expect(await again.says()).toEqual([way2, way1]);
    // A new round starts afresh.
    expect(await (await sameKindRound("order-numbers", 6)).says()).toEqual([way1, way2]);
  });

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
    const secret = { correctAnswer: "", workedStep: "", tutor: null };
    expect(await ownQuestionSteps(db, child.id, at, secret, { drafts: true })).toBe(secret);
  });
});

describe("why the answer is right (src/practice/why)", () => {
  type Hold = { child: { id: string }; id: string };
  /** The question, then the same words as the screen gets them. */
  const told = (h: Hold, shown: Parameters<typeof ownQuestionSteps>[3], drafts = true) =>
    ownQuestionSteps(db, h.child.id, { sessionId: h.id, index: 0 }, shown, { drafts });

  // A kind without a worked solution of its own question (../own-solution).
  it("after a right answer: the reason with the child's own numbers; drafts off: as stored", async () => {
    const h = await roundWith("powers-mixed", 7);
    const answer = await scriptedAnswer(db, h.id, 0, true);
    const r = await submitAnswer(db, h.child.id, { sessionId: h.id, index: 0, answer });
    if (!r.ok) throw new Error(r.reason);
    const before = JSON.stringify(await planOf(h.id));
    const now = await told(h, r);
    expect(now.workedStep).not.toBe(r.workedStep);
    expect(now.workedStep).not.toMatch(/the answer is/);
    expect(now.workedStep).toContain(r.correctAnswer);
    expect(now.tutor!.map((s) => s.say).join(" ")).toBe(now.workedStep);
    expect(now.correctAnswer).toBe(r.correctAnswer);
    expect(await told(h, r, false)).toBe(r);
    const other = await makeChild(5, "Sam");
    expect(await told({ ...h, child: other }, r)).toBe(r);
    expect(JSON.stringify(await planOf(h.id))).toBe(before);
  });

  it("a kind with a worked solution: the reason stays under the answer, the steps work it out", async () => {
    const h = await roundWith("order-of-operations", 6);
    const answer = await scriptedAnswer(db, h.id, 0, true);
    const r = await submitAnswer(db, h.child.id, { sessionId: h.id, index: 0, answer });
    if (!r.ok) throw new Error(r.reason);
    const before = JSON.stringify(await planOf(h.id));
    const now = await told(h, r);
    expect(now.workedStep).toContain(r.correctAnswer);
    expect(now.solved).toBe(true);
    expect(now.tutor!.length).toBeGreaterThan(1);
    expect(now.tutor!.map((s) => s.say).join(" ")).not.toBe(now.workedStep);
    expect(now.correctAnswer).toBe(r.correctAnswer);
    expect(await told(h, r, false)).toBe(r);
    expect(JSON.stringify(await planOf(h.id))).toBe(before);
  });

  // The stored line of a decimal sum has no numbers: it is the same for both questions.
  it.each([
    ["add", 4],
    ["decimal-calc", 7],
  ])(
    "the second question after help (%s) is explained from its own numbers",
    async (kind, grade) => {
      const h = await roundWith(kind, grade);
      const at = { sessionId: h.id, index: 0 };
      const wrong = String(Number(h.own.answer) + 1);
      const pick = h.own.choices
        ? String(h.own.choices.findIndex((c) => c !== h.own.answer))
        : wrong;
      await submitAnswer(db, h.child.id, { ...at, answer: pick });
      const again = await submitHelp(db, h.child.id, { ...at, step: "again", answer: pick });
      if (!again.ok || again.help?.step !== "twin") throw new Error("no second question");
      const last = await submitHelp(db, h.child.id, { ...at, step: "twin", gaveUp: true });
      if (!last.ok) throw new Error(last.reason);
      const live = await told(h, last.explained);
      expect(live.workedStep).toContain(last.explained.correctAnswer);
      expect(live.workedStep).not.toBe(last.explained.workedStep);
      // Never the first question's numbers under the second one.
      if (last.explained.correctAnswer !== h.own.answer)
        expect(live.workedStep).not.toContain(`= ${h.own.answer}.`);
      const reloaded = await helpedResult(db, h.child.id, { ...at, step: "twin" });
      if (!reloaded.ok) throw new Error(reloaded.reason);
      expect(reloaded.explained.tutor).toBeNull();
      const later = await told(h, reloaded.explained);
      expect(later.workedStep).toBe(live.workedStep);
      // Both kinds have a worked solution: after a reload the child gets the same steps again.
      expect(later.tutor).toEqual(live.tutor);
      expect(JSON.stringify(later.tutor)).toContain(last.explained.correctAnswer);
    },
  );

  it("the example for a number law is about the same law, and still counts as help", async () => {
    const h = await roundWith("number-properties", 5);
    const ex = (await showMeHow(db, h.child.id, h.id, { drafts: true, rng: seededRng(4) }))!;
    const law = (prompt: string, answer: string) =>
      lawOf({ templateKey: "number-properties", prompt, answer }, messagesFor("en").mq)?.law;
    const own = law(h.own.prompt, h.own.answer);
    expect(own).toBeDefined();
    // The last step goes back to the child's question; the one before it ends in the example's own
    // answer: "a + b = b + a."
    expect(ex.steps.at(-1)!.say).toMatch(/^Now your/);
    const shown = ex.steps.at(-2)!.say.split(" = ").at(-1)!.replace(/\.$/, "");
    expect(law(ex.prompt, shown)).toBe(own);
    expect((await planOf(h.id)).exampleBefore).toEqual([0]);
  });

  it("no safe example: the first steps of the child's own question, never its answer, and still help", async () => {
    const h = await roundWith("ordinal", 1);
    // Every example would count from the 1st: so the first in the row gets no example.
    const plan = await planOf(h.id);
    const item = plan.items[0];
    const own = item.variants![(item.level ?? 1) - 1];
    Object.assign(own, {
      prompt: "Which place is the circled one in the row?",
      answer: "1st",
      visual: { kind: "row", things: Array(7).fill("flower"), marked: 1 },
    });
    await db.practiceSession.update({
      where: { id: h.id },
      data: { plan: plan as unknown as Prisma.InputJsonValue },
    });
    const ex = (await showMeHow(db, h.child.id, h.id, { drafts: true, rng: seededRng(5) }))!;
    expect(ex.heading).toBe(messagesFor("en").tutorUi.yourQuestion);
    expect(ex.steps.length).toBeGreaterThan(0);
    expect(ex.steps.map((s) => s.say).join(" ")).not.toMatch(/\b1(st)?\b/);
    expect((await planOf(h.id)).exampleBefore).toEqual([0]);
  });
});

describe("the worked solution of the child's own question (src/practice/own-solution)", () => {
  /** A round whose first question asks for the prime factors of this number. */
  async function primeRound(n: number, answer: string, grade = 7, language = "en") {
    const { child, id } = await roundWith("prime-factors", grade, language);
    const plan = await planOf(id);
    const m = messagesFor(language);
    const q = {
      prompt: m.mq.primeFactorsOf(String(n)),
      answer,
      choices: [`${answer} × 2`, answer, `1 × ${n}`],
      workedStep: m.mq.primeFactorsStep(String(n), answer),
    };
    for (const v of plan.items[0].variants!) Object.assign(v, q);
    await db.practiceSession.update({
      where: { id },
      data: { plan: plan as unknown as Prisma.InputJsonValue },
    });
    return { child, id, at: { sessionId: id, index: 0 } };
  }
  /** Everything that is on record about this child and this round. */
  const record = async (learnerProfileId: string, id: string) =>
    JSON.stringify({
      plan: await planOf(id),
      attempts: await db.attempt.findMany({ where: { learnerProfileId } }),
      tries: await db.helpTry.findMany({ where: { learnerProfileId } }),
      mastery: await db.mastery.findMany({ where: { learnerProfileId } }),
      xp: await db.xpLedger.findMany({ where: { learnerProfileId } }),
      reviews: await db.practiceSession.findMany({ where: { learnerProfileId } }),
    });

  it.each([
    [278, "2 × 139", 7, "en", "13 × 13 = 169 is already more than 139"],
    [121, "11 × 11", 7, "af", "11 × 11 = 121, dus pas 11 presies"],
    [36, "2 × 2 × 3 × 3", 6, "en", "9 is odd: 2 does not fit"],
  ])(
    "after “Show me the answer” for %i: every reason, two ways, and nothing counted",
    async (n, answer, grade, lang, reason) => {
      const { child, id, at } = await primeRound(n, answer, grade, lang);
      const wrong = await submitAnswer(db, child.id, { ...at, answer: "0" });
      if (!wrong.ok) throw new Error(wrong.reason);
      // Still a secret: no steps and no answer, whoever asks.
      const secret = await ownQuestionSteps(db, child.id, at, wrong, { drafts: true });
      expect(secret).toBe(wrong);
      expect(JSON.stringify(secret)).not.toContain(answer);
      const up = await submitHelp(db, child.id, { ...at, step: "again", gaveUp: true });
      if (!up.ok) throw new Error(up.reason);
      const before = await record(child.id, id);
      const now = await ownQuestionSteps(db, child.id, at, up.explained, { drafts: true });
      const said = now.tutor!.map((s) => s.say.replace(/\u00a0/g, " ")).join("\n");
      expect(said).toContain(reason);
      expect(said).toContain(`${answer} = ${n}`);
      expect(now.another!.length).toBeGreaterThan(3);
      expect(now.wayFrom).toBe(2);
      expect(now.solved).toBe(true);
      expect(now.handsOn).toEqual({ grade, ask: false });
      expect(now.correctAnswer).toBe(up.explained.correctAnswer);
      // Looking at it changes nothing on record, and the question stays one the child gave up on.
      expect(await record(child.id, id)).toBe(before);
      const attempt = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: id } });
      expect(attempt.isCorrect).toBe(false);
      const tries = await db.helpTry.findMany({ where: { attemptId: attempt.id } });
      expect(tries).toMatchObject([{ step: "again", gaveUp: true, isCorrect: false }]);
      // A lost reply that is asked for again: the same steps.
      const again = await helpedResult(db, child.id, { ...at, step: "again", gaveUp: true });
      if (!again.ok) throw new Error(again.reason);
      expect(await ownQuestionSteps(db, child.id, at, again.explained, { drafts: true })).toEqual(
        now,
      );
      // Drafts off, or another child: exactly as before.
      const shown = up.explained;
      expect(await ownQuestionSteps(db, child.id, at, shown, { drafts: false })).toBe(shown);
      const other = await makeChild(grade, "Sam");
      expect(await ownQuestionSteps(db, other.id, at, shown, { drafts: true })).toBe(shown);
    },
  );

  it("not in a round without hints, and not in another kind of session: as it was there", async () => {
    for (const change of ["noHints", "checkup"] as const) {
      const { child, id, at } = await primeRound(278, "2 × 139");
      const plan = await planOf(id);
      if (change === "noHints") plan.noHints = true;
      await db.practiceSession.update({
        where: { id },
        data: {
          plan: plan as unknown as Prisma.InputJsonValue,
          ...(change === "checkup" && { kind: "checkup" as const }),
        },
      });
      const shown = { correctAnswer: "2 × 139", workedStep: "278 = 2 × 139.", tutor: [] };
      const now = await ownQuestionSteps(db, child.id, at, shown, { drafts: true });
      expect(now).not.toHaveProperty("another");
      // So no step comes with the answer by itself.
      expect(now).not.toHaveProperty("solved");
      expect(now.tutor!.length).toBe(2); // the short "why"
    }
  });

  it("the second question after help is solved with its own number", async () => {
    const { child, at } = await primeRound(278, "2 × 139");
    await submitAnswer(db, child.id, { ...at, answer: "0" });
    const again = await submitHelp(db, child.id, { ...at, step: "again", answer: "2" });
    if (!again.ok || again.help?.step !== "twin") throw new Error("no second question");
    const first = await ownQuestionSteps(db, child.id, at, again.help.first, { drafts: true });
    expect(first.tutor![0].say).toContain("278");
    // The open one is not answered yet: nothing of it is in what the screen gets.
    const open = JSON.stringify(again.help.twin);
    const last = await submitHelp(db, child.id, { ...at, step: "twin", gaveUp: true });
    if (!last.ok) throw new Error(last.reason);
    expect(open).not.toContain("workedStep");
    const now = await ownQuestionSteps(db, child.id, at, last.explained, { drafts: true });
    const said = now.tutor!.map((s) => s.say.replace(/\u00a0/g, " ")).join("\n");
    expect(said).toContain(last.explained.correctAnswer);
    expect(said).not.toContain("278");
  });

  it("open question 632, as it is today: the steps opened after a right answer are not recorded", async () => {
    const { child, id, at } = await primeRound(278, "2 × 139");
    // Two more right answers in a row make the round harder.
    const plan = await planOf(id);
    plan.items = [0, 1, 2].map(() => structuredClone(plan.items[0]));
    plan.items.forEach((x) => (x.level = 1));
    Object.assign(plan, { level: { level: 1, streak: RIGHT_IN_A_ROW_TO_CLIMB - 2 } });
    await db.practiceSession.update({
      where: { id },
      data: { plan: plan as unknown as Prisma.InputJsonValue },
    });
    const right = await submitAnswer(db, child.id, { ...at, answer: "1" });
    if (!right.ok || !right.correct) throw new Error("not right");
    const before = await record(child.id, id);
    const steps = await ownQuestionSteps(db, child.id, at, right, { drafts: true });
    expect(steps.tutor!.length).toBeGreaterThan(10);
    // Nothing says that the child saw them ...
    expect(await record(child.id, id)).toBe(before);
    await submitAnswer(db, child.id, { sessionId: id, index: 1, answer: "1" });
    // ... so the next answer of this kind counts as the child's own.
    const next = await db.attempt.findFirstOrThrow({
      where: { practiceSessionId: id, questionIndex: 1 },
    });
    expect(next).toMatchObject({ isCorrect: true, hintShown: false, exampleShown: false });
    expect((await planOf(id)) as object).toMatchObject({ level: { level: 2 } });
  });
});
