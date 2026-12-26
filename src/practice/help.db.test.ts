/**
 * Help, then try again (Stage 49a) against the test database. What must always hold:
 * - after a wrong first answer the answer stays secret until the child is done trying;
 * - only the first try is evidence: mastery, the round's score and XP never change with help;
 * - a twin is a different question (never one this round still asks);
 * - every try after help is stored for this child only, once per step;
 * - memory and mastery challenges give no help.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import type { ContentStatus } from "@/generated/prisma/client";
import { resetDb, testDb } from "@/db/test-helpers";
import { seededRng } from "./numbers";
import {
  answeredResult,
  helpedResult,
  practiceView,
  scriptedAnswer,
  scriptedHelpAnswer,
  startPractice,
  submitAnswer,
  submitHelp,
  tutorExample,
  createSession,
  questionsForTopics,
} from "./session";

const db = testDb();
const DRAFTS = { allowDraftContent: true };
let multiplicationId = "";
let nstTopicIds: string[] = [];

async function makeChild(gradeNumber = 4, nickname = "Lindi") {
  return db.learnerProfile.create({
    data: { nickname, gradeNumber, avatarKey: "lion", pinHash: "x" },
  });
}

type Item = {
  questionId: string;
  objectiveId: string;
  authoredKey?: string;
  type?: string;
  answer?: string;
  tap?: { format: string; options: unknown[] };
  variants?: { type: string; answer: string; prompt: string; choices?: string[] }[];
  level?: number;
};
type StoredPlan = { items: Item[]; pending?: { step: string; twin?: Item & { prompt: string } } };

async function storedPlan(id: string) {
  return (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as StoredPlan;
}

/**
 * A Grade 4 maths round at level 3 whose first question is typed (a number), answered wrong.
 * Seeds from `seed` up are tried until the first question is a typed one.
 */
async function mathsWrongFirst(seed = 1) {
  const child = await makeChild();
  const objectives = await db.objective.findMany({ where: { topicId: multiplicationId } });
  for (const o of objectives) {
    await db.mastery.create({
      data: { learnerProfileId: child.id, objectiveId: o.id, difficultyLevel: 3 },
    });
  }
  const learner = { id: child.id, gradeNumber: 4 };
  let id = "";
  for (; ; seed += 100) {
    id = (await startPractice(db, learner, multiplicationId, {
      ...DRAFTS,
      rng: seededRng(seed),
    }))!;
    const first = (await storedPlan(id)).items[0];
    if (first.level === 3 && first.variants?.[2].type === "numeric") break;
    await db.practiceSession.delete({ where: { id } });
  }
  const answer = await scriptedAnswer(db, id, 0, false);
  const r = await submitAnswer(
    db,
    child.id,
    { sessionId: id, index: 0, answer },
    new Date(),
    seededRng(seed),
  );
  return { child, id, r, answer };
}

/** Mastery and the round as the first tries left them. */
async function evidence(childId: string, sessionId: string) {
  const m = await db.mastery.findMany({
    where: { learnerProfileId: childId },
    orderBy: { objectiveId: "asc" },
    select: { attemptsCount: true, correctCount: true, level: true, needsPractice: true },
  });
  const s = await db.practiceSession.findUniqueOrThrow({
    where: { id: sessionId },
    select: { correctCount: true, questionCount: true },
  });
  const xp = await db.xpLedger.count({ where: { learnerProfileId: childId } });
  const attempts = await db.attempt.count({ where: { learnerProfileId: childId } });
  return { m, s, xp, attempts };
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db); // imports data/questions too
  multiplicationId = (await db.topic.findFirstOrThrow({ where: { code: "G4-T1-05" } })).id;
  nstTopicIds = (
    await db.topic.findMany({
      where: { code: { startsWith: "NST-G6-" } },
      orderBy: { code: "asc" },
      select: { id: true },
    })
  ).map((t) => t.id);
});

afterAll(async () => {
  await db.$disconnect();
});

describe("a wrong first answer in maths", () => {
  it("opens help, keeps the answer secret, and lets the child try the same question again", async () => {
    const { child, id, r, answer } = await mathsWrongFirst();
    expect(r).toMatchObject({
      ok: true,
      correct: false,
      correctAnswer: "",
      workedStep: "",
      tutor: null,
    });
    if (!r.ok) throw new Error();
    expect(r.help).toMatchObject({ step: "again", canShowExample: true, ruledOut: [] });
    // The typed number is shown back ("You said ..."), never the right one.
    const item = (await storedPlan(id)).items[0];
    const right = item.variants![2].answer;
    expect(r.help!.step === "again" && r.help!.given?.replace(/\s/g, "")).toBe(answer);
    const view = (await practiceView(db, child.id, id))!;
    expect(view).toMatchObject({ index: 0, help: { step: "again" } });
    const shown = JSON.stringify({ r, view });
    expect(shown).not.toContain('"answer"');
    expect(shown).not.toContain('workedStep":"' + "x"); // no worked step text before the end
    expect(view.current).not.toHaveProperty("answer");
    expect(right).not.toBe(answer);
  });

  it("right after help: 'got it', stored as help, and the first-try evidence is unchanged", async () => {
    const { child, id } = await mathsWrongFirst(2);
    const before = await evidence(child.id, id);
    const again = (await scriptedHelpAnswer(db, id, true))!;
    const h = await submitHelp(db, child.id, { sessionId: id, ...again });
    expect(h).toMatchObject({ ok: true, outcome: "got_it", help: null, finished: false });
    if (!h.ok) throw new Error();
    expect(h.explained.correctAnswer.length).toBeGreaterThan(0);
    expect(h.explained.tutor?.length).toBeGreaterThan(0);
    expect(await evidence(child.id, id)).toEqual(before);
    const tries = await db.helpTry.findMany({ where: { learnerProfileId: child.id } });
    expect(tries).toEqual([
      expect.objectContaining({
        step: "again",
        help: "none",
        isCorrect: true,
        gaveUp: false,
        questionId: null,
      }),
    ]);
    // Help is closed: the screen moves to question 2, and the round counts it with help.
    expect(await practiceView(db, child.id, id)).toMatchObject({
      index: 1,
      help: null,
      rightWithHelp: 1,
    });
  });

  it("'Show me how' during help works through a different example, and is recorded", async () => {
    const { child, id } = await mathsWrongFirst(3);
    const ex = (await tutorExample(db, child.id, id))!;
    const original = (await storedPlan(id)).items[0].variants![2];
    expect(ex.prompt).not.toBe(original.prompt);
    expect(ex.steps.length).toBeGreaterThan(0);
    const again = (await scriptedHelpAnswer(db, id, true))!;
    await submitHelp(db, child.id, { sessionId: id, ...again });
    expect(
      await db.helpTry.findFirstOrThrow({ where: { learnerProfileId: child.id } }),
    ).toMatchObject({
      help: "example",
    });
  });

  it("wrong again: the question is explained and a twin follows; the twin is a new question", async () => {
    const { child, id } = await mathsWrongFirst(4);
    const before = await evidence(child.id, id);
    const again = (await scriptedHelpAnswer(db, id, false))!;
    const h = await submitHelp(db, child.id, { sessionId: id, ...again });
    expect(h).toMatchObject({ ok: true, outcome: "twin", help: { step: "twin" } });
    if (!h.ok || h.help?.step !== "twin") throw new Error();
    const original = (await storedPlan(id)).items[0].variants![2];
    expect(h.help.first.correctAnswer.replace(/\s/g, "")).toBe(original.answer);
    expect(h.help.twin.prompt === original.prompt && h.help.twin.visual === null).toBe(false);
    // The twin's own answer is not sent.
    expect(JSON.stringify(h.help.twin)).not.toContain('"answer"');
    const twin = (await storedPlan(id)).pending!.twin!;
    expect(twin.answer).not.toBe(original.answer);

    // The view after a reload shows the twin.
    expect(await practiceView(db, child.id, id)).toMatchObject({
      index: 0,
      help: { step: "twin" },
    });
    const t = (await scriptedHelpAnswer(db, id, true))!;
    expect(t.step).toBe("twin");
    const done = await submitHelp(db, child.id, { sessionId: id, ...t });
    expect(done).toMatchObject({ ok: true, outcome: "twin_right", help: null });
    expect(await evidence(child.id, id)).toEqual(before);
    const tries = await db.helpTry.findMany({
      where: { learnerProfileId: child.id },
      orderBy: { step: "asc" },
    });
    expect(tries.map((x) => [x.step, x.help, x.isCorrect])).toEqual([
      ["again", "none", false],
      ["twin", "explanation", true],
    ]);
    expect(tries[1].shown).toMatchObject({ correctAnswer: twin.answer, prompt: twin.prompt });
    expect(tries[1].questionId).toBe((await storedPlan(id)).items[0].questionId);
  });

  it("a wrong twin ends kindly with its answer; then the round goes on", async () => {
    const { child, id } = await mathsWrongFirst(5);
    await submitHelp(db, child.id, {
      sessionId: id,
      ...(await scriptedHelpAnswer(db, id, false))!,
    });
    const t = (await scriptedHelpAnswer(db, id, false))!;
    const h = await submitHelp(db, child.id, { sessionId: id, ...t });
    expect(h).toMatchObject({ ok: true, outcome: "twin_wrong", help: null });
    if (!h.ok) throw new Error();
    expect(h.explained.correctAnswer.length).toBeGreaterThan(0);
    expect(await practiceView(db, child.id, id)).toMatchObject({
      index: 1,
      help: null,
      rightWithHelp: 0,
    });
    const next = await scriptedAnswer(db, id, 1, true);
    expect(
      await submitAnswer(db, child.id, { sessionId: id, index: 1, answer: next }),
    ).toMatchObject({
      ok: true,
      correct: true,
    });
  });

  it("'Show me the answer' ends the help at once and is stored as such", async () => {
    const { child, id } = await mathsWrongFirst(6);
    const h = await submitHelp(db, child.id, {
      sessionId: id,
      index: 0,
      step: "again",
      gaveUp: true,
    });
    expect(h).toMatchObject({ ok: true, outcome: "shown", help: null });
    expect(
      await db.helpTry.findFirstOrThrow({ where: { learnerProfileId: child.id } }),
    ).toMatchObject({
      gaveUp: true,
      answerGiven: "",
      isCorrect: false,
    });
  });
});

describe("a reply that was lost on the way (LE9.26)", () => {
  /** Everything stored for this child: giving a result back must change none of it. */
  const stored = async (childId: string, id: string) =>
    JSON.stringify([
      await evidence(childId, id),
      await storedPlan(id),
      await db.attempt.findMany({ where: { learnerProfileId: childId } }),
      await db.helpTry.findMany({ where: { learnerProfileId: childId }, orderBy: { step: "asc" } }),
    ]);

  it("gives back every kind of help result exactly as first said, and records nothing", async () => {
    const seen = new Set<string>();
    const ways: { seed: number; gaveUp?: boolean; again?: boolean; twin?: boolean }[] = [
      { seed: 21, gaveUp: true },
      { seed: 22, again: true },
      { seed: 23, again: false, twin: true },
      { seed: 24, again: false, twin: false },
    ];
    for (const w of ways) {
      const { child, id } = await mathsWrongFirst(w.seed);
      const other = await makeChild(4, "Ben");
      const send = async (input: Parameters<typeof helpedResult>[2]) => {
        const first = await submitHelp(db, child.id, input);
        if (!first.ok) throw new Error(first.reason);
        const was = await stored(child.id, id);
        const back = await helpedResult(db, child.id, input);
        // A twin's tutor steps are not stored; everything else is the same.
        const tutor = input.step === "twin" ? null : first.explained.tutor;
        expect(back).toEqual({ ...first, explained: { ...first.explained, tutor } });
        expect(await stored(child.id, id)).toBe(was);
        expect(await helpedResult(db, other.id, input)).toEqual({ ok: false, reason: "not_found" });
        if (!input.gaveUp)
          // Another answer than the one on record is never given a result.
          expect(await helpedResult(db, child.id, { ...input, answer: "987654" })).toEqual({
            ok: false,
            reason: "already_answered",
          });
        seen.add(first.outcome);
      };
      if (w.gaveUp) await send({ sessionId: id, index: 0, step: "again", gaveUp: true });
      else await send({ sessionId: id, ...(await scriptedHelpAnswer(db, id, w.again!))! });
      if (w.twin !== undefined)
        await send({ sessionId: id, ...(await scriptedHelpAnswer(db, id, w.twin))! });
      // Once the child has answered the next question, nothing old comes back.
      const next = await scriptedAnswer(db, id, 1, true);
      await submitAnswer(db, child.id, { sessionId: id, index: 1, answer: next });
      expect(
        await helpedResult(db, child.id, { sessionId: id, index: 0, step: "again", gaveUp: true }),
      ).toEqual({ ok: false, reason: "already_answered" });
    }
    expect([...seen].sort()).toEqual(["got_it", "shown", "twin", "twin_right", "twin_wrong"]);
  });

  it("says nothing about a try that is not on record", async () => {
    const { child, id, answer } = await mathsWrongFirst(25);
    const again = (await scriptedHelpAnswer(db, id, true))!;
    const none = { ok: false, reason: "already_answered" };
    expect(await helpedResult(db, child.id, { sessionId: id, ...again })).toEqual(none);
    expect(await helpedResult(db, child.id, { sessionId: id, ...again, gaveUp: true })).toEqual(
      none,
    );
    // The first answer comes back with its help, and still without the right answer.
    expect(await answeredResult(db, child.id, id, 0, answer)).toMatchObject({
      ok: true,
      correct: false,
      correctAnswer: "",
      workedStep: "",
      help: { step: "again" },
    });
  });
});

describe("safety", () => {
  it("only the open step can be answered, once; another child gets nothing", async () => {
    const { child, id } = await mathsWrongFirst(7);
    const other = await makeChild(4, "Ben");
    const again = (await scriptedHelpAnswer(db, id, true))!;
    expect(await submitHelp(db, other.id, { sessionId: id, ...again })).toEqual({
      ok: false,
      reason: "not_found",
    });
    expect(await tutorExample(db, other.id, id)).toBeNull();
    expect(await practiceView(db, other.id, id)).toBeNull();
    // Not the open step (twin), not another question.
    expect(
      await submitHelp(db, child.id, {
        sessionId: id,
        index: 0,
        step: "twin",
        answer: again.answer,
      }),
    ).toEqual({ ok: false, reason: "already_answered" });
    expect(
      await submitHelp(db, child.id, {
        sessionId: id,
        index: 1,
        step: "again",
        answer: again.answer,
      }),
    ).toEqual({ ok: false, reason: "already_answered" });
    // The question itself cannot be answered a second time as a "first try".
    expect(
      await submitAnswer(db, child.id, { sessionId: id, index: 0, answer: again.answer }),
    ).toEqual({ ok: false, reason: "already_answered" });
    // Two taps at once: one is stored.
    const both = await Promise.all([
      submitHelp(db, child.id, { sessionId: id, ...again }),
      submitHelp(db, child.id, { sessionId: id, ...again }),
    ]);
    expect(both.filter((b) => b.ok)).toHaveLength(1);
    expect(await db.helpTry.count({ where: { learnerProfileId: child.id } })).toBe(1);
    expect(await db.helpTry.count({ where: { learnerProfileId: other.id } })).toBe(0);
  });

  it("answers the code cannot read are refused and never stored", async () => {
    const { child, id } = await mathsWrongFirst(8);
    expect(
      await submitHelp(db, child.id, { sessionId: id, index: 0, step: "again", answer: "twelve" }),
    ).toEqual({ ok: false, reason: "not_a_number" });
    expect(await db.helpTry.count({ where: { learnerProfileId: child.id } })).toBe(0);
  });

  it("a mastery challenge gives no help: the answer is explained straight away", async () => {
    const child = await makeChild();
    const learner = { id: child.id, gradeNumber: 4 };
    // A mastery challenge as Stage 34 makes one: no hints, the ATP's own numbers.
    const questions = await questionsForTopics(db, learner, [multiplicationId], true);
    const id = (await createSession(db, learner, multiplicationId, questions, {
      rng: seededRng(1),
      size: 8,
      activity: "mastery",
      noHints: true,
      fixedLevel: 3,
      allowDraftContent: true,
    }))!;
    expect(id).toBeTruthy();
    const answer = await scriptedAnswer(db, id, 0, false);
    const r = await submitAnswer(db, child.id, { sessionId: id, index: 0, answer });
    expect(r).toMatchObject({ ok: true, correct: false, help: null });
    if (!r.ok) throw new Error();
    expect(r.correctAnswer.length).toBeGreaterThan(0);
    expect(
      await submitHelp(db, child.id, { sessionId: id, index: 0, step: "again", gaveUp: true }),
    ).toEqual({
      ok: false,
      reason: "already_answered",
    });
  });

  it("help on the last question comes before the results, and XP is given once", async () => {
    const child = await makeChild();
    const learner = { id: child.id, gradeNumber: 4 };
    const id = (await startPractice(db, learner, multiplicationId, {
      ...DRAFTS,
      rng: seededRng(9),
    }))!;
    const n = (await storedPlan(id)).items.length;
    for (let i = 0; i < n; i++) {
      const answer = await scriptedAnswer(db, id, i, i < n - 1);
      await submitAnswer(db, child.id, { sessionId: id, index: i, answer });
    }
    const xp = await db.xpLedger.count({ where: { learnerProfileId: child.id } });
    expect(xp).toBe(1);
    const view = (await practiceView(db, child.id, id))!;
    expect(view).toMatchObject({ completed: true, index: n - 1, lastQuestion: true });
    expect(view.current).not.toBeNull();
    const h = await submitHelp(db, child.id, {
      sessionId: id,
      ...(await scriptedHelpAnswer(db, id, true))!,
    });
    expect(h).toMatchObject({ ok: true, finished: true });
    expect(await practiceView(db, child.id, id)).toMatchObject({ current: null, help: null });
    expect(await db.xpLedger.count({ where: { learnerProfileId: child.id } })).toBe(1);
  });
});

describe("tap questions (every other subject)", () => {
  /** Questions retired by tapWrong for a "no twin left" test, with their earlier status. */
  const retired: { id: string; status: ContentStatus }[] = [];
  async function restoreRetired() {
    for (const o of retired.splice(0)) {
      await db.question.update({ where: { id: o.id }, data: { status: o.status } });
    }
  }

  /** A Grade 6 science round with a wrong first answer on a question of these formats. */
  async function tapWrong(formats: string[], needTwin: boolean, minOptions = 2) {
    for (let seed = 1; seed < 200; seed++) {
      for (const topicId of nstTopicIds) {
        const child = await makeChild(6, "Thabo");
        const id = (await startPractice(db, { id: child.id, gradeNumber: 6 }, topicId, {
          ...DRAFTS,
          rng: seededRng(seed),
        }))!;
        if (!id) continue;
        const plan = await storedPlan(id);
        const first = plan.items[0];
        if (
          !first.tap ||
          !formats.includes(first.tap.format) ||
          first.tap.options.length < minOptions
        ) {
          await db.learnerProfile.delete({ where: { id: child.id } });
          continue;
        }
        const inRound = new Set(plan.items.map((i) => i.questionId));
        const siblings = await db.question.count({
          where: {
            objectiveId: first.objectiveId,
            source: "authored",
            id: { notIn: [...inRound] },
            type: { notIn: ["written", "type_word", "type_short", "on_paper"] },
          },
        });
        if (needTwin && siblings === 0) {
          await db.learnerProfile.delete({ where: { id: child.id } });
          continue;
        }
        // Every objective now has 8 or more questions (CF-5), so "no twin left" no longer
        // happens on its own: retire the other questions here, in the test database only, and
        // put them back with restoreRetired() when the test ends.
        if (!needTwin && siblings > 0) {
          const others = await db.question.findMany({
            where: {
              objectiveId: first.objectiveId,
              source: "authored",
              id: { notIn: [...inRound] },
              type: { notIn: ["written", "type_word", "type_short", "on_paper"] },
            },
            select: { id: true, status: true },
          });
          for (const o of others) {
            retired.push(o);
            await db.question.update({ where: { id: o.id }, data: { status: "retired" } });
          }
        }
        const answer = await scriptedAnswer(db, id, 0, false);
        const r = await submitAnswer(
          db,
          child.id,
          { sessionId: id, index: 0, answer },
          new Date(),
          seededRng(seed),
        );
        return { child, id, r, answer, first, inRound };
      }
    }
    throw new Error(`no round found for ${formats}`);
  }

  it("gives a tap question's help results again after a lost reply, the twin's too", async () => {
    for (const format of ["choose_one", "choose_all", "match"]) {
      const { child, id } = await tapWrong([format], true, 3);
      for (;;) {
        const s = await scriptedHelpAnswer(db, id, false);
        if (!s) break;
        const input = { sessionId: id, ...s };
        const first = await submitHelp(db, child.id, input);
        if (!first.ok) throw new Error(first.reason);
        expect(await helpedResult(db, child.id, input), format).toEqual(first);
      }
    }
  });

  it("choose one: the wrong choice is greyed out and the hint is shown", async () => {
    const { child, id, r, answer } = await tapWrong(["choose_one"], true, 3);
    if (!r.ok) throw new Error();
    expect(r.help).toMatchObject({ step: "again", ruledOut: [answer], canShowExample: false });
    expect(r.help?.step === "again" && r.help.hint?.length).toBeGreaterThan(0);
    expect(r.correctAnswer).toBe("");
    const again = (await scriptedHelpAnswer(db, id, false))!;
    expect(again.answer).not.toBe(answer); // a choice not greyed out
    const h = await submitHelp(db, child.id, { sessionId: id, ...again });
    expect(h.ok && (h.outcome === "twin" || h.outcome === "explained")).toBe(true);
    expect(
      await db.helpTry.findFirstOrThrow({ where: { learnerProfileId: child.id } }),
    ).toMatchObject({
      help: "hint",
      isCorrect: false,
    });
  });

  it("true or false: no guessing a second time; straight to the explanation and a twin", async () => {
    const { child, id, r, inRound } = await tapWrong(["true_false"], true);
    if (!r.ok || r.help?.step !== "twin") throw new Error("expected a twin");
    expect(r.help.first.correctAnswer.length).toBeGreaterThan(0);
    const twin = (await storedPlan(id)).pending!.twin!;
    expect(inRound.has(twin.questionId)).toBe(false);
    const t = (await scriptedHelpAnswer(db, id, true))!;
    expect(await submitHelp(db, child.id, { sessionId: id, ...t })).toMatchObject({
      ok: true,
      outcome: "twin_right",
    });
    const row = await db.helpTry.findFirstOrThrow({ where: { learnerProfileId: child.id } });
    expect(row).toMatchObject({ step: "twin", help: "explanation", questionId: twin.questionId });
  });

  it("no twin left on the objective: help ends with the explanation", async () => {
    try {
      const { child, id, r } = await tapWrong(
        ["choose_one", "best_explanation", "word_bank"],
        false,
        3,
      );
      if (!r.ok) throw new Error();
      expect(r.help?.step).toBe("again");
      const again = (await scriptedHelpAnswer(db, id, false))!;
      const h = await submitHelp(db, child.id, { sessionId: id, ...again });
      expect(h).toMatchObject({ ok: true, outcome: "explained", help: null });
      if (!h.ok) throw new Error();
      expect(h.explained.correctAnswer.length).toBeGreaterThan(0);
    } finally {
      await restoreRetired();
    }
  });
});

describe("help BEFORE the first answer: supported, never punished (Stage 49a fix)", () => {
  /** A Grade 4 maths round at level 3 whose first question has worked examples. */
  async function roundAtLevel3(seed: number) {
    const child = await makeChild();
    const objectives = await db.objective.findMany({ where: { topicId: multiplicationId } });
    for (const o of objectives) {
      await db.mastery.create({
        data: { learnerProfileId: child.id, objectiveId: o.id, difficultyLevel: 3 },
      });
    }
    for (; ; seed += 100) {
      const id = (await startPractice(db, { id: child.id, gradeNumber: 4 }, multiplicationId, {
        ...DRAFTS,
        rng: seededRng(seed),
      }))!;
      const first = (await storedPlan(id)).items[0];
      if (first.level === 3 && first.variants) return { child, id };
      await db.practiceSession.delete({ where: { id } });
    }
  }
  const levelOf = async (id: string) =>
    ((await storedPlan(id)) as unknown as { level: { level: number } }).level.level;

  it("'Show me how' before answering: recorded, and a wrong answer does not lower the level", async () => {
    const { child, id } = await roundAtLevel3(7);
    const ex = await tutorExample(db, child.id, id, seededRng(1));
    expect(ex).not.toBeNull();
    expect(((await storedPlan(id)) as { exampleBefore?: number[] }).exampleBefore).toEqual([0]);
    // Opening it twice records it once.
    await tutorExample(db, child.id, id, seededRng(2));
    expect(((await storedPlan(id)) as { exampleBefore?: number[] }).exampleBefore).toEqual([0]);

    const wrong = await scriptedAnswer(db, id, 0, false);
    const r = await submitAnswer(db, child.id, { sessionId: id, index: 0, answer: wrong });
    expect(r.ok).toBe(true);
    const a = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: id } });
    expect(a).toMatchObject({ exampleShown: true, hintShown: false, isCorrect: false });
    // Supported: no drop for having asked for help.
    expect(await levelOf(id)).toBe(3);
    // Nor does it count towards mastery (founder decision 1, 18 December 2026).
    const m = await db.mastery.findFirstOrThrow({
      where: { learnerProfileId: child.id, objectiveId: a.objectiveId },
    });
    expect(m).toMatchObject({ attemptsCount: 0, correctCount: 0 });
  });

  it("without help, the same wrong answer does lower the level (as before)", async () => {
    const { child, id } = await roundAtLevel3(7);
    const wrong = await scriptedAnswer(db, id, 0, false);
    await submitAnswer(db, child.id, { sessionId: id, index: 0, answer: wrong });
    const a = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: id } });
    expect(a).toMatchObject({ exampleShown: false, hintShown: false });
    expect(await levelOf(id)).toBe(2);
  });

  it("a hint flag is only kept where there was a hint to open (maths has none)", async () => {
    const { child, id } = await roundAtLevel3(7);
    const right = await scriptedAnswer(db, id, 0, true);
    await submitAnswer(db, child.id, { sessionId: id, index: 0, answer: right, hintShown: true });
    const a = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: id } });
    expect(a.hintShown).toBe(false);
  });

  it("a tap question answered after opening its hint is recorded as supported", async () => {
    const child = await makeChild(6);
    const learner = { id: child.id, gradeNumber: 6 };
    for (let seed = 1; seed < 200; seed++) {
      const id = (await startPractice(db, learner, nstTopicIds[0], {
        ...DRAFTS,
        rng: seededRng(seed),
      }))!;
      const first = (await storedPlan(id)).items[0] as Item & { tap?: { hint?: string } };
      if (!first.tap?.hint) {
        await db.practiceSession.delete({ where: { id } });
        continue;
      }
      const right = await scriptedAnswer(db, id, 0, true);
      const r = await submitAnswer(db, child.id, {
        sessionId: id,
        index: 0,
        answer: right,
        hintShown: true,
      });
      expect(r.ok && r.correct).toBe(true);
      const a = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: id } });
      expect(a).toMatchObject({ hintShown: true, isCorrect: true });
      // Kept as learning activity, not counted as the child's own work.
      const m = await db.mastery.findFirstOrThrow({
        where: { learnerProfileId: child.id, objectiveId: a.objectiveId },
      });
      expect(m).toMatchObject({ attemptsCount: 0, correctCount: 0 });
      return;
    }
    throw new Error("no tap question with a hint came up");
  });

  it("rewards are the same with or without help: finishing a round earns the same XP", async () => {
    const totals: number[] = [];
    for (const useHelp of [false, true]) {
      const { child, id } = await roundAtLevel3(7);
      const n = (await storedPlan(id)).items.length;
      for (let i = 0; i < n; i++) {
        if (useHelp) await tutorExample(db, child.id, id, seededRng(i));
        const answer = await scriptedAnswer(db, id, i, true);
        const r = await submitAnswer(db, child.id, {
          sessionId: id,
          index: i,
          answer,
          hintShown: useHelp,
        });
        expect(r.ok).toBe(true);
      }
      const xp = await db.xpLedger.aggregate({
        where: { learnerProfileId: child.id },
        _sum: { amount: true },
      });
      totals.push(xp._sum.amount ?? 0);
    }
    expect(totals[1]).toBe(totals[0]);
    expect(totals[0]).toBeGreaterThan(0);
  });
});
