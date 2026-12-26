/**
 * Smart Teaching Board against the test database (founder decisions, 17 December 2026):
 * - marking alone is the child's own work: nothing is recorded and no step is given;
 * - a step is recorded on the server before it is sent, and the answer is then supported
 *   (the existing hint-shown mark, no new column); removing marks never erases that record,
 *   and it survives a fresh view of the round (a restart or another device);
 * - a fresh question with new numbers follows, with the board off;
 * - the board is off where help is off, for other children, and for a stale question.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { seededRng } from "./numbers";
import { boardHelp, createSession, practiceView, scriptedAnswer, submitAnswer } from "./session";

const db = testDb();

async function makeChild(language: "en" | "af" = "en") {
  return db.learnerProfile.create({
    data: { nickname: "Lindi", gradeNumber: 6, avatarKey: "lion", pinHash: "x", language },
  });
}

async function questionFor(objectiveCode: string) {
  const templateKey = objectiveCode === fractionObjective ? "fraction-of" : "ratio-rate";
  const q = await db.question.findFirstOrThrow({
    where: { objective: { code: objectiveCode }, source: "template", templateKey },
    include: {
      objective: { select: { status: true, topicId: true, topic: { select: { status: true } } } },
    },
  });
  return q;
}

/** A one-question round (plus room for the fresh check) of a template with a board. */
async function round(
  objectiveCode: string,
  opts: { language?: "en" | "af"; activity?: "round" | "memory"; seed?: number } = {},
) {
  const child = await makeChild(opts.language);
  const q = await questionFor(objectiveCode);
  const learner = { id: child.id, gradeNumber: 6, language: opts.language ?? "en" };
  const memory = opts.activity === "memory";
  const id = (await createSession(db, learner, q.objective.topicId, [q], {
    rng: seededRng(opts.seed ?? 7),
    size: 1,
    activity: opts.activity ?? "round",
    ...(memory && { noHints: true }),
    allowDraftContent: true,
  }))!;
  return { child, id };
}

const plan = async (id: string) =>
  (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as {
    board?: Record<string, number>;
    items: {
      freshCheck?: boolean;
      level?: number;
      variants?: { answer: string; board?: { family: string } }[];
    }[];
  };

/** The rate prompt's own numbers: "4 pens cost R116. How many rand do 7 pens cost?" */
function rateNumbers(prompt: string) {
  const digits = prompt
    .replace(/[\u00a0\u202f]/g, "")
    .match(/\d+/g)!
    .map(Number);
  const [k, cost, want] = digits;
  return { k, cost, want, each: cost / k };
}

let rateObjective = "";
let fractionObjective = "";

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  // An objective with the rate question (Grade 4), and one with "3/4 of 20" (Grade 6).
  rateObjective = "G4-T1-05-08";
  fractionObjective = "G6-T2-05-04";
});

afterAll(async () => {
  await db.$disconnect();
});

describe("Demonstration A on the server", () => {
  it("the view shows quantity places and labels only", async () => {
    const { child, id } = await round(rateObjective);
    const v = (await practiceView(db, child.id, id))!;
    const board = v.current!.board!;
    expect(board.quantities.map((q) => q.id)).toEqual(["q1", "q2", "q3"]);
    expect(board.quantities[0].label).toMatch(/^\d+ pens$/);
    expect(board.quantities[1].label).toMatch(/^R\d/);
    expect(board.words.ready).toBe("Tap to work it out");
    const text = JSON.stringify(v);
    expect(text).not.toContain("÷");
    expect(text).not.toContain("steps");
  });

  it("marking one number records nothing and gives no step", async () => {
    const { child, id } = await round(rateObjective);
    const r = await boardHelp(db, child.id, { sessionId: id, index: 0, marks: ["q1"], next: 0 });
    expect(r).toMatchObject({ ok: true, steps: [], notEnough: false });
    expect((await plan(id)).board).toBeUndefined();
  });

  it("marks that fit no step get the neutral prompt and record nothing", async () => {
    const { child, id } = await round(rateObjective);
    const r = await boardHelp(db, child.id, {
      sessionId: id,
      index: 0,
      marks: ["q3", "q1"],
      next: 0,
    });
    expect(r).toMatchObject({ ok: true, steps: [], notEnough: true });
    expect((await plan(id)).board).toBeUndefined();
  });

  it("steps are recorded before they are given; removing marks never erases it", async () => {
    const { child, id } = await round(rateObjective);
    const v = (await practiceView(db, child.id, id))!;
    const n = rateNumbers(v.current!.prompt);
    const first = await boardHelp(db, child.id, {
      sessionId: id,
      index: 0,
      marks: ["q2", "q1"], // reversed order
      next: 0,
    });
    expect(first.ok && first.steps.map((s) => s.text)).toEqual([`${n.cost} ÷ ${n.k} = ${n.each}`]);
    expect((await plan(id)).board).toEqual({ "0": 1 });
    const both = await boardHelp(db, child.id, {
      sessionId: id,
      index: 0,
      marks: ["q3", "q2", "q1"],
      next: 0,
    });
    expect(both.ok && both.steps[1].text).toBe(`${n.each} × ${n.want} = ${n.each * n.want}`);
    expect((await plan(id)).board).toEqual({ "0": 2 });
    // Clear the board: no steps any more, but the help stays recorded.
    const cleared = await boardHelp(db, child.id, { sessionId: id, index: 0, marks: [], next: 0 });
    expect(cleared.ok && cleared.steps).toEqual([]);
    expect((await plan(id)).board).toEqual({ "0": 2 });
  });

  it("the answer is supported (hint shown), then a fresh question follows with the board off", async () => {
    const { child, id } = await round(rateObjective);
    await boardHelp(db, child.id, {
      sessionId: id,
      index: 0,
      marks: ["q1", "q2"],
      next: 0,
    });
    // A new view, as after a restart or on another device: the record is still there.
    expect((await practiceView(db, child.id, id))!.index).toBe(0);
    const answer = await scriptedAnswer(db, id, 0, true);
    const r = await submitAnswer(db, child.id, { sessionId: id, index: 0, answer });
    expect(r).toMatchObject({ ok: true, correct: true, levelUp: false, finished: false });
    const attempt = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: id } });
    expect(attempt.hintShown).toBe(true);
    expect((attempt.shown as { boardSteps?: number }).boardSteps).toBe(1);
    const p = await plan(id);
    expect(p.items).toHaveLength(2);
    expect(p.items[1].freshCheck).toBe(true);
    const next = (await practiceView(db, child.id, id))!;
    expect(next.index).toBe(1);
    expect(next.current!.board).toBeNull();
    expect(
      await boardHelp(db, child.id, { sessionId: id, index: 1, marks: ["q1", "q2"], next: 0 }),
    ).toEqual({ ok: false, reason: "not_available" });
    // The fresh question is the child's own work.
    const fresh = await scriptedAnswer(db, id, 1, true);
    await submitAnswer(db, child.id, { sessionId: id, index: 1, answer: fresh });
    const second = await db.attempt.findFirstOrThrow({
      where: { practiceSessionId: id, questionIndex: 1 },
    });
    expect(second.hintShown).toBe(false);
  });

  it("only the child's own answers count towards mastery (founder decision 1, 18 Dec 2026)", async () => {
    const { child, id } = await round(rateObjective);
    const objectiveId = (await db.attempt.findFirst({ where: { practiceSessionId: id } }))
      ?.objectiveId;
    expect(objectiveId).toBeUndefined();
    await boardHelp(db, child.id, { sessionId: id, index: 0, marks: ["q1", "q2"], next: 0 });
    await submitAnswer(db, child.id, {
      sessionId: id,
      index: 0,
      answer: await scriptedAnswer(db, id, 0, true),
    });
    const helped = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: id } });
    // Kept in the history as learning activity...
    expect(helped.hintShown).toBe(true);
    // ...but not evidence of what the child can do alone.
    const after = await db.mastery.findUniqueOrThrow({
      where: {
        learnerProfileId_objectiveId: {
          learnerProfileId: child.id,
          objectiveId: helped.objectiveId,
        },
      },
    });
    expect(after).toMatchObject({ attemptsCount: 0, correctCount: 0, level: "not_started" });
    // The fresh question, answered alone, is the first evidence.
    await submitAnswer(db, child.id, {
      sessionId: id,
      index: 1,
      answer: await scriptedAnswer(db, id, 1, true),
    });
    const own = await db.mastery.findUniqueOrThrow({
      where: {
        learnerProfileId_objectiveId: {
          learnerProfileId: child.id,
          objectiveId: helped.objectiveId,
        },
      },
    });
    expect(own).toMatchObject({ attemptsCount: 1, correctCount: 1, sessionsCount: 1 });
  });

  it('a helped answer never earns the weak-topic "improved" XP', async () => {
    const { child, id } = await round(rateObjective);
    const q = await questionFor(rateObjective);
    // Flagged "needs practice" before (e.g. from older records); no answers alone since.
    await db.mastery.create({
      data: {
        learnerProfileId: child.id,
        objectiveId: q.objectiveId,
        attemptsCount: 6,
        correctCount: 1,
        sessionsCount: 2,
        level: "getting_started",
        needsPractice: true,
      },
    });
    await boardHelp(db, child.id, { sessionId: id, index: 0, marks: ["q1", "q2"], next: 0 });
    await submitAnswer(db, child.id, {
      sessionId: id,
      index: 0,
      answer: await scriptedAnswer(db, id, 0, true),
    });
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    expect((s.plan as { improvedObjectiveIds: string[] }).improvedObjectiveIds).toEqual([]);
  });

  it("the fresh question asks the same kind of problem the board helped with", async () => {
    // The rate template also makes share-in-a-ratio questions; the check must stay a rate.
    for (let i = 0; i < 6; i++) {
      const { child, id } = await round(rateObjective);
      await boardHelp(db, child.id, { sessionId: id, index: 0, marks: ["q1", "q2"], next: 0 });
      const answer = await scriptedAnswer(db, id, 0, true);
      await submitAnswer(db, child.id, { sessionId: id, index: 0, answer });
      const fresh = (await plan(id)).items[1];
      expect(fresh.freshCheck).toBe(true);
      expect(fresh.variants![(fresh.level ?? 1) - 1].board?.family).toBe("rate");
      const helped = (await plan(id)).items[0];
      // Never the answer the board has just shown.
      expect(fresh.variants![(fresh.level ?? 1) - 1].answer).not.toBe(
        helped.variants![(helped.level ?? 1) - 1].answer,
      );
    }
  });

  it("board help breaks a run of right answers, so the fresh check alone cannot raise the level", async () => {
    const { child, id } = await round(rateObjective);
    // One right answer already in the run: one more would normally climb.
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    const start = s.plan as { level: { level: number; streak: number } };
    const level = start.level.level;
    await db.practiceSession.update({
      where: { id },
      data: { plan: { ...(s.plan as object), level: { level, streak: 1 } } },
    });
    await boardHelp(db, child.id, { sessionId: id, index: 0, marks: ["q1", "q2"], next: 0 });
    const helped = await submitAnswer(db, child.id, {
      sessionId: id,
      index: 0,
      answer: await scriptedAnswer(db, id, 0, true),
    });
    expect(helped).toMatchObject({ ok: true, levelUp: false });
    const fresh = await submitAnswer(db, child.id, {
      sessionId: id,
      index: 1,
      answer: await scriptedAnswer(db, id, 1, true),
    });
    expect(fresh).toMatchObject({ ok: true, levelUp: false });
    const second = await db.attempt.findFirstOrThrow({
      where: { practiceSessionId: id, questionIndex: 1 },
    });
    expect(second.hintShown).toBe(false);
  });

  it("without board help the answer stays independent and no extra question is added", async () => {
    const { child, id } = await round(rateObjective);
    await boardHelp(db, child.id, { sessionId: id, index: 0, marks: ["q1"], next: 0 });
    const answer = await scriptedAnswer(db, id, 0, true);
    const r = await submitAnswer(db, child.id, { sessionId: id, index: 0, answer });
    expect(r).toMatchObject({ ok: true, finished: true });
    const attempt = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: id } });
    expect(attempt.hintShown).toBe(false);
    expect((await plan(id)).items).toHaveLength(1);
  });

  it("Afrikaans: labels and steps in the child's language", async () => {
    const { child, id } = await round(rateObjective, { language: "af" });
    const v = (await practiceView(db, child.id, id))!;
    expect(v.current!.board!.quantities[0].label).toMatch(/^\d+ penne$/);
    expect(v.current!.board!.words.ready).toBe("Tik om dit uit te werk");
    const r = await boardHelp(db, child.id, {
      sessionId: id,
      index: 0,
      marks: ["q1", "q2"],
      next: 0,
    });
    expect(r.ok && r.steps[0].say).toMatch(/^Ons deel R/);
  });
});

describe("where the board is off", () => {
  it("a memory challenge (no help) offers no board", async () => {
    const { child, id } = await round(rateObjective, { activity: "memory" });
    expect((await practiceView(db, child.id, id))!.current!.board).toBeNull();
    expect(
      await boardHelp(db, child.id, { sessionId: id, index: 0, marks: ["q1", "q2"], next: 0 }),
    ).toEqual({ ok: false, reason: "not_available" });
  });

  it("another child cannot use this child's board", async () => {
    const { id } = await round(rateObjective);
    const other = await makeChild();
    expect(
      await boardHelp(db, other.id, { sessionId: id, index: 0, marks: ["q1", "q2"], next: 0 }),
    ).toEqual({ ok: false, reason: "not_found" });
  });

  it("a screen still on an answered question gets nothing", async () => {
    const { child, id } = await round(rateObjective);
    expect(
      await boardHelp(db, child.id, { sessionId: id, index: 3, marks: ["q1", "q2"], next: 0 }),
    ).toEqual({ ok: false, reason: "stale" });
    expect((await plan(id)).board).toBeUndefined();
  });
});

describe("Demonstration B on the server", () => {
  it("fraction and whole give the denominator step, Next gives the numerator step", async () => {
    const { child, id } = await round(fractionObjective);
    const v = (await practiceView(db, child.id, id))!;
    const [, top, bottom, whole] = /(\d+)\/(\d+) of (\d+)/
      .exec(v.current!.prompt.replace(/[\u00a0\u202f]/g, ""))!
      .map(Number);
    const one = whole / bottom;
    const a = await boardHelp(db, child.id, {
      sessionId: id,
      index: 0,
      marks: ["q2", "q1"],
      next: 0,
    });
    expect(a).toMatchObject({ ok: true, more: true });
    expect(a.ok && a.steps.map((s) => s.text)).toEqual([`${whole} ÷ ${bottom} = ${one}`]);
    const b = await boardHelp(db, child.id, {
      sessionId: id,
      index: 0,
      marks: ["q1", "q2"],
      next: 1,
    });
    expect(b.ok && b.steps[1].text).toBe(`${one} × ${top} = ${one * top}`);
    expect((await plan(id)).board).toEqual({ "0": 2 });
  });
});
