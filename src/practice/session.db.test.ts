/**
 * The practice loop against the test database with the real Grade 4 curriculum and templates.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { seededRng } from "./numbers";
import {
  practiceView,
  SESSION_LENGTH,
  SHORT_SESSION_LENGTH,
  startPractice,
  submitAnswer,
  submitHelp,
  totalXp,
  tutorExample,
} from "./session";
import { XP_DAILY_CAP, XP_SESSION_COMPLETED } from "./xp";

const db = testDb();
const DRAFTS = { allowDraftContent: true };

let multiplicationId = "";
let timeId = "";

async function makeChild(gradeNumber = 4, nickname = "Lindi") {
  return db.learnerProfile.create({
    data: { nickname, gradeNumber, avatarKey: "lion", pinHash: "x" },
  });
}

type Served = { type: string; answer: string; choices?: string[]; prompt?: string };
type StoredItem = Served & {
  objectiveId: string;
  questionId: string;
  level?: number;
  variants?: Served[];
};

async function storedItems(sessionId: string) {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return (s.plan as { items: StoredItem[] }).items;
}

/** The questions as the child gets them, at the level set so far (level 1 if not reached). */
async function plan(sessionId: string): Promise<(Served & StoredItem)[]> {
  return (await storedItems(sessionId)).map((it) => ({
    ...it,
    ...(it.variants ? it.variants[(it.level ?? 1) - 1] : {}),
  }));
}

/** Put a child straight onto a level for every objective in a topic. */
async function setLevel(learnerId: string, topicId: string, level: number) {
  const objectives = await db.objective.findMany({ where: { topicId } });
  for (const o of objectives) {
    await db.mastery.create({
      data: { learnerProfileId: learnerId, objectiveId: o.id, difficultyLevel: level },
    });
  }
}

/** The answer a child would type/tap: right or wrong. */
function answerFor(item: { type: string; answer: string; choices?: string[] }, right: boolean) {
  if (item.type === "numeric") return right ? item.answer : String(Number(item.answer) + 1);
  const i = item.choices!.indexOf(item.answer);
  return String(right ? i : (i + 1) % item.choices!.length);
}

/** Play a whole session; `right(i)` decides each answer. */
async function playSession(
  learnerId: string,
  topicId: string,
  right: (i: number) => boolean,
  now = new Date(),
) {
  const id = (await startPractice(db, { id: learnerId, gradeNumber: 4 }, topicId, DRAFTS))!;
  let last;
  for (let i = 0; i < SESSION_LENGTH; i++) {
    const item = (await plan(id))[i]; // read again: the level can change after each answer
    last = await submitAnswer(
      db,
      learnerId,
      { sessionId: id, index: i, answer: answerFor(item, right(i)) },
      now,
    );
    expect(last.ok).toBe(true);
  }
  return { id, last };
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  multiplicationId = (await db.topic.findFirstOrThrow({ where: { code: "G4-T1-05" } })).id;
  // Transformations: every objective is done away from the screen, so no questions.
  timeId = (await db.topic.findFirstOrThrow({ where: { code: "G4-T3-05" } })).id;
  // The level and mastery tests need a topic where every answer lands on one objective:
  // retire every other Grade 4 fractions question in this test database (retired questions
  // are never practised; re-running the import leaves their status alone).
  await db.question.updateMany({
    where: { objective: { topic: { code: "G4-T3-02" } }, templateKey: { not: "add-fractions" } },
    data: { status: "retired" },
  });
});
beforeEach(async () => {
  await db.learnerProfile.deleteMany(); // cascades to sessions, attempts, mastery, XP
  await db.topic.updateMany({ data: { status: "draft" } });
  await db.objective.updateMany({ data: { status: "draft" } });
  await db.question.updateMany({
    where: { status: { not: "retired" } },
    data: { status: "draft" },
  });
});
afterAll(() => db.$disconnect());

describe("starting practice", () => {
  it("makes 10 questions from the topic's own templates, all marked draft", async () => {
    const child = await makeChild();
    const id = await startPractice(db, { id: child.id, gradeNumber: 4 }, multiplicationId, {
      ...DRAFTS,
      rng: seededRng(1),
    });
    const items = await plan(id!);
    expect(items).toHaveLength(SESSION_LENGTH);
    const topicObjectives = await db.objective.findMany({ where: { topicId: multiplicationId } });
    const ids = new Set(topicObjectives.map((o) => o.id));
    for (const it of items as unknown as { objectiveId: string }[]) {
      expect(ids.has(it.objectiveId)).toBe(true);
    }
    expect(await db.question.count({ where: { status: { notIn: ["draft", "retired"] } } })).toBe(0);
    expect((await practiceView(db, child.id, id!))!.showsDraft).toBe(true);
  });

  it("a short round (daily missions) has 5 questions and finishes after the fifth", async () => {
    const child = await makeChild();
    const id = (await startPractice(db, { id: child.id, gradeNumber: 4 }, multiplicationId, {
      ...DRAFTS,
      rng: seededRng(2),
      size: SHORT_SESSION_LENGTH,
    }))!;
    expect(await plan(id)).toHaveLength(SHORT_SESSION_LENGTH);
    let last;
    for (let i = 0; i < SHORT_SESSION_LENGTH; i++) {
      const item = (await plan(id))[i];
      last = await submitAnswer(db, child.id, {
        sessionId: id,
        index: i,
        answer: answerFor(item, true),
      });
    }
    expect(last).toMatchObject({ ok: true, finished: true });
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    expect(s.completedAt).not.toBeNull();
    expect(await db.xpLedger.count({ where: { practiceSessionId: id } })).toBeGreaterThan(0);
  });

  it("the screen never receives the answer", async () => {
    const child = await makeChild();
    const id = await startPractice(db, { id: child.id, gradeNumber: 4 }, multiplicationId, DRAFTS);
    const view = await practiceView(db, child.id, id!);
    expect(Object.keys(view!.current!).sort()).toEqual([
      "board", // Smart Teaching Board: number positions and button words only, checked below
      "choices",
      "level",
      "prompt",
      "tap", // null for maths; hand-written tap questions are checked in src/questions
      "type",
      "visual",
    ]);
    expect(view!.current!.tap).toBeNull();
    const board = view!.current!.board;
    if (board) {
      expect(Object.keys(board).sort()).toEqual(["quantities", "words"]);
      for (const q of board.quantities)
        expect(Object.keys(q).sort()).toEqual(["end", "id", "label", "start"]);
      expect(Object.keys(board.words).sort()).toEqual(["next", "notEnough", "ready"]);
    }
    expect(JSON.stringify(view)).not.toContain('"steps"');
    expect(JSON.stringify(view)).not.toContain('"answer"');
    expect(JSON.stringify(view)).not.toContain("workedStep");
  });

  it("topics without question templates have no practice", async () => {
    const child = await makeChild();
    expect(await startPractice(db, { id: child.id, gradeNumber: 4 }, timeId, DRAFTS)).toBeNull();
  });

  it("with drafts switched off, only approved questions on approved objectives and topics are used", async () => {
    const child = await makeChild();
    const learner = { id: child.id, gradeNumber: 4 };
    const off = { allowDraftContent: false };
    expect(await startPractice(db, learner, multiplicationId, off)).toBeNull();

    const q = await db.question.findFirstOrThrow({
      where: { objective: { topicId: multiplicationId } },
    });
    await db.question.update({ where: { id: q.id }, data: { status: "approved" } });
    await db.objective.update({ where: { id: q.objectiveId }, data: { status: "approved" } });
    expect(await startPractice(db, learner, multiplicationId, off)).toBeNull(); // topic still draft
    await db.topic.update({ where: { id: multiplicationId }, data: { status: "approved" } });

    const id = await startPractice(db, learner, multiplicationId, off);
    const items = (await plan(id!)) as unknown as { questionId: string }[];
    expect(new Set(items.map((i) => i.questionId))).toEqual(new Set([q.id]));
    expect((await practiceView(db, child.id, id!))!.showsDraft).toBe(false);
  });

  it("children cannot practise another grade's topics", async () => {
    const child = await makeChild(2);
    expect(
      await startPractice(db, { id: child.id, gradeNumber: 2 }, multiplicationId, DRAFTS),
    ).toBeNull();
  });
});

describe("answering", () => {
  it("marks answers on the server, stores every attempt, and accepts spaces in numbers", async () => {
    const child = await makeChild();
    await setLevel(child.id, multiplicationId, 3); // typed answers (level 1 is tap-only)
    const id = (await startPractice(
      db,
      { id: child.id, gradeNumber: 4 },
      multiplicationId,
      DRAFTS,
    ))!;
    const items = await plan(id);
    const first = items[0];
    const typed =
      first.type === "numeric"
        ? first.answer.replace(/\B(?=(\d{3})+(?!\d))/g, " ")
        : answerFor(first, true);
    const r = await submitAnswer(db, child.id, {
      sessionId: id,
      index: 0,
      answer: typed,
      timeTakenMs: 4200,
    });
    expect(r).toMatchObject({ ok: true, correct: true, finished: false });
    if (r.ok) expect(r.workedStep.length).toBeGreaterThan(10);

    // Read the plan again: a right answer can change the level, and so the form, of question 2.
    const second = (await plan(id))[1];
    const wrong = await submitAnswer(db, child.id, {
      sessionId: id,
      index: 1,
      answer: answerFor(second, false),
    });
    expect(wrong).toMatchObject({ ok: true, correct: false });

    const attempts = await db.attempt.findMany({
      where: { practiceSessionId: id },
      orderBy: { questionIndex: "asc" },
    });
    expect(attempts.map((a) => a.isCorrect)).toEqual([true, false]);
    expect(attempts[0].timeTakenMs).toBe(4200);
    expect(attempts[0].shown).toMatchObject({ correctAnswer: first.answer });
    // Stage 49a: after the wrong answer the screen stays on question 2 for help.
    const view = (await practiceView(db, child.id, id))!;
    expect(view.index).toBe(1);
    expect(view.help).not.toBeNull();
    // Moving on to question 3 closes the help (a script could; the screen finishes it first).
    const third = (await plan(id))[2];
    await submitAnswer(db, child.id, { sessionId: id, index: 2, answer: answerFor(third, true) });
    expect((await practiceView(db, child.id, id))!).toMatchObject({ index: 3, help: null });
  });

  it("a question can only be answered once, and in order", async () => {
    const child = await makeChild();
    const id = (await startPractice(
      db,
      { id: child.id, gradeNumber: 4 },
      multiplicationId,
      DRAFTS,
    ))!;
    const items = await plan(id);
    await submitAnswer(db, child.id, {
      sessionId: id,
      index: 0,
      answer: answerFor(items[0], false),
    });
    expect(
      await submitAnswer(db, child.id, {
        sessionId: id,
        index: 0,
        answer: answerFor(items[0], true),
      }),
    ).toEqual({ ok: false, reason: "already_answered" });
    expect(
      await submitAnswer(db, child.id, {
        sessionId: id,
        index: 5,
        answer: answerFor(items[5], true),
      }),
    ).toEqual({ ok: false, reason: "already_answered" });
    // Two taps at the same moment: only one is stored
    const both = await Promise.all([
      submitAnswer(db, child.id, { sessionId: id, index: 1, answer: answerFor(items[1], true) }),
      submitAnswer(db, child.id, { sessionId: id, index: 1, answer: answerFor(items[1], true) }),
    ]);
    expect(both.filter((r) => r.ok)).toHaveLength(1);
    expect(await db.attempt.count({ where: { practiceSessionId: id } })).toBe(2);
  });

  it("something that is not a number is not marked (the child can try again)", async () => {
    const child = await makeChild();
    await setLevel(child.id, multiplicationId, 3);
    const id = (await startPractice(
      db,
      { id: child.id, gradeNumber: 4 },
      multiplicationId,
      DRAFTS,
    ))!;
    // Answer (rightly) until a typed-number question comes up.
    let numericIndex = 0;
    while ((await plan(id))[numericIndex].type !== "numeric") {
      const item = (await plan(id))[numericIndex];
      await submitAnswer(db, child.id, {
        sessionId: id,
        index: numericIndex,
        answer: answerFor(item, true),
      });
      numericIndex++;
    }
    expect(
      await submitAnswer(db, child.id, { sessionId: id, index: numericIndex, answer: "twelve" }),
    ).toEqual({ ok: false, reason: "not_a_number" });
    expect(await db.attempt.count({ where: { practiceSessionId: id } })).toBe(numericIndex);
  });

  it("one child can never see or answer another child's session", async () => {
    const a = await makeChild(4, "Ana");
    const b = await makeChild(4, "Ben");
    const id = (await startPractice(db, { id: a.id, gradeNumber: 4 }, multiplicationId, DRAFTS))!;
    const items = await plan(id);
    expect(await practiceView(db, b.id, id)).toBeNull();
    expect(
      await submitAnswer(db, b.id, { sessionId: id, index: 0, answer: answerFor(items[0], true) }),
    ).toEqual({ ok: false, reason: "not_found" });
  });
});

describe("difficulty levels: start small, climb", () => {
  async function fractionsTopic() {
    // One objective only, so every answer moves the same level.
    return (await db.topic.findFirstOrThrow({ where: { code: "G4-T3-02" } })).id;
  }

  it("a new child starts at level 1, where answers are tapped, not typed", async () => {
    const child = await makeChild();
    const id = (await startPractice(
      db,
      { id: child.id, gradeNumber: 4 },
      multiplicationId,
      DRAFTS,
    ))!;
    const view = await practiceView(db, child.id, id);
    expect(view!.current).toMatchObject({ level: 1, type: "multiple_choice" });
  });

  it("2 right in a row climbs a level; a mistake steps down", async () => {
    const child = await makeChild();
    const topicId = await fractionsTopic();
    const id = (await startPractice(db, { id: child.id, gradeNumber: 4 }, topicId, DRAFTS))!;
    const answer = async (i: number, right: boolean) =>
      submitAnswer(db, child.id, {
        sessionId: id,
        index: i,
        answer: answerFor((await plan(id))[i], right),
      });

    expect(await answer(0, true)).toMatchObject({ levelUp: false });
    expect(await answer(1, true)).toMatchObject({ levelUp: true });
    expect((await practiceView(db, child.id, id))!.current!.level).toBe(2);
    await answer(2, false);
    // Help stays on the question just missed (level 2); the next question is set to level 1.
    expect((await practiceView(db, child.id, id))!.current!.level).toBe(2);
    expect((await storedItems(id))[3].level).toBe(1);
  });

  it("the level is remembered for the next session", async () => {
    const child = await makeChild();
    const topicId = await fractionsTopic();
    await playSession(child.id, topicId, () => true);
    const m = await db.mastery.findFirstOrThrow({ where: { learnerProfileId: child.id } });
    expect(m.difficultyLevel).toBe(3);
    const id = (await startPractice(db, { id: child.id, gradeNumber: 4 }, topicId, DRAFTS))!;
    expect((await practiceView(db, child.id, id))!.current!.level).toBe(3);
  });

  it("doing well on easy levels alone never shows 'Strong'", async () => {
    const child = await makeChild();
    const topicId = await fractionsTopic();
    // Right, wrong, right, wrong...: never 2 in a row, so the child stays on level 1.
    for (let k = 0; k < 2; k++) await playSession(child.id, topicId, (i) => i % 2 === 0);
    let m = await db.mastery.findFirstOrThrow({ where: { learnerProfileId: child.id } });
    expect(m.difficultyLevel).toBe(1);
    expect(m.level).not.toBe("strong");

    for (let k = 0; k < 2; k++) await playSession(child.id, topicId, () => true);
    m = await db.mastery.findFirstOrThrow({ where: { learnerProfileId: child.id } });
    expect(m).toMatchObject({ difficultyLevel: 3, level: "strong" });
  });
});

describe("the tutor", () => {
  it("opens with an example the first time a child practises a topic, not after", async () => {
    const child = await makeChild();
    const learner = { id: child.id, gradeNumber: 4 };
    const first = (await startPractice(db, learner, multiplicationId, DRAFTS))!;
    expect((await practiceView(db, child.id, first))!.startWithTutor).toBe(true);
    await submitAnswer(db, child.id, {
      sessionId: first,
      index: 0,
      answer: answerFor((await plan(first))[0], true),
    });
    expect((await practiceView(db, child.id, first))!.startWithTutor).toBe(false);
    const second = (await startPractice(db, learner, multiplicationId, DRAFTS))!;
    expect((await practiceView(db, child.id, second))!.startWithTutor).toBe(false);
  });

  it("explains the child's own question after they answer", async () => {
    const child = await makeChild();
    const id = (await startPractice(
      db,
      { id: child.id, gradeNumber: 4 },
      multiplicationId,
      DRAFTS,
    ))!;
    const r = await submitAnswer(db, child.id, {
      sessionId: id,
      index: 0,
      answer: answerFor((await plan(id))[0], false),
    });
    // Stage 49a: first help and another try; the explanation comes when the child is done.
    expect(r).toMatchObject({ ok: true, correct: false, tutor: null, correctAnswer: "" });
    const h = await submitHelp(db, child.id, {
      sessionId: id,
      index: 0,
      step: "again",
      gaveUp: true,
    });
    expect(h.ok && h.explained.tutor && h.explained.tutor.length).toBeGreaterThan(0);
  });

  it("'Show me how' explains a different question at the same level", async () => {
    const child = await makeChild();
    const id = (await startPractice(
      db,
      { id: child.id, gradeNumber: 4 },
      multiplicationId,
      DRAFTS,
    ))!;
    const current = (await plan(id))[0];
    const rng = seededRng(5);
    for (let i = 0; i < 30; i++) {
      const ex = (await tutorExample(db, child.id, id, rng))!;
      expect(ex.steps.length).toBeGreaterThan(0);
      if (current.type === "numeric")
        expect(ex.prompt).not.toBe((current as { prompt?: string }).prompt);
    }
  });

  it("another child cannot get an example from someone else's session", async () => {
    const owner = await makeChild(4, "Lindi");
    const other = await makeChild(4, "Kabelo");
    const id = (await startPractice(
      db,
      { id: owner.id, gradeNumber: 4 },
      multiplicationId,
      DRAFTS,
    ))!;
    expect(await tutorExample(db, other.id, id)).toBeNull();
    expect(await tutorExample(db, owner.id, "not-a-uuid")).toBeNull();
  });
});

describe("practising in Afrikaans", () => {
  it("makes the questions, worked steps and tutor in the child's language", async () => {
    const child = await db.learnerProfile.create({
      data: { nickname: "Anri", gradeNumber: 4, avatarKey: "zebra", pinHash: "x", language: "af" },
    });
    const learner = { id: child.id, gradeNumber: 4, language: "af" };
    const id = (await startPractice(db, learner, multiplicationId, DRAFTS))!;
    const view = (await practiceView(db, child.id, id))!;
    const prompts = (await storedItems(id)).flatMap((it) =>
      (it.variants ?? []).map((v) => v.prompt ?? ""),
    );
    // Multiplication questions are sums ("6 × 7 = □") or worded in Afrikaans (stories too).
    for (const p of prompts) expect(p).toMatch(/= □$|Watter getal|Hoeveel/);
    expect(prompts.join(" ")).not.toMatch(/Which number/);
    expect(view.current).not.toBeNull();

    const r = await submitAnswer(db, child.id, {
      sessionId: id,
      index: 0,
      answer: answerFor((await plan(id))[0], false),
    });
    if (!r.ok) throw new Error("answer failed");
    // "Show me how" during help (Stage 49a) speaks Afrikaans too.
    const ex = (await tutorExample(db, child.id, id))!;
    const h = await submitHelp(db, child.id, {
      sessionId: id,
      index: 0,
      step: "again",
      gaveUp: true,
    });
    if (!h.ok) throw new Error("help failed");
    expect(h.explained.tutor!.map((s) => s.say).join(" ")).toMatch(
      /Kontroleer|beteken|Slim truuk|Breek|Veelvoude|Kan |Tel in|Skryf dit|Een kos|dus maal|dus deel/,
    );
    expect(h.explained.workedStep).not.toMatch(/\b(Check|Break|Add)\b/);

    expect(ex.steps.map((s) => s.say).join(" ")).not.toMatch(/\b(Check|Break|Smart trick)\b/);
  });
});

describe("finishing, mastery and XP", () => {
  it("finishing gives XP and a summary", async () => {
    const child = await makeChild();
    const { id, last } = await playSession(child.id, multiplicationId, (i) => i % 2 === 0);
    expect(last).toMatchObject({ ok: true, finished: true, xp: { earned: XP_SESSION_COMPLETED } });
    // The last answer was wrong: its help comes before the results (Stage 49a).
    let view = await practiceView(db, child.id, id);
    expect(view).toMatchObject({ completed: true, correctCount: 5, xpEarned: 10, index: 9 });
    expect(view!.help).not.toBeNull();
    const h = await submitHelp(db, child.id, {
      sessionId: id,
      index: 9,
      step: view!.help!.step,
      gaveUp: true,
    });
    expect(h).toMatchObject({ ok: true, outcome: "shown", finished: true });
    view = await practiceView(db, child.id, id);
    expect(view).toMatchObject({ completed: true, correctCount: 5, xpEarned: 10, current: null });
    expect(await totalXp(db, child.id)).toBe(10);
  });

  it("one bad session never marks anything 'needs practice'", async () => {
    const child = await makeChild();
    await playSession(child.id, multiplicationId, () => false);
    expect(await db.mastery.count({ where: { learnerProfileId: child.id } })).toBeGreaterThan(0);
    expect(
      await db.mastery.count({ where: { learnerProfileId: child.id, needsPractice: true } }),
    ).toBe(0);
  });

  it("struggling across sessions raises the flag; improving clears it and earns bonus XP", async () => {
    const child = await makeChild();
    const fractions = await db.topic.findFirstOrThrow({ where: { code: "G4-T3-02" } });
    // Only one template in this topic, so all 10 answers are on the same objective.
    await playSession(child.id, fractions.id, () => false);
    let m = await db.mastery.findFirstOrThrow({ where: { learnerProfileId: child.id } });
    expect(m).toMatchObject({ attemptsCount: 10, sessionsCount: 1, needsPractice: false });

    await playSession(child.id, fractions.id, () => false);
    m = await db.mastery.findFirstOrThrow({ where: { learnerProfileId: child.id } });
    expect(m).toMatchObject({ attemptsCount: 20, sessionsCount: 2, needsPractice: true });

    const { last } = await playSession(child.id, fractions.id, () => true);
    m = await db.mastery.findFirstOrThrow({ where: { learnerProfileId: child.id } });
    expect(m.needsPractice).toBe(false);
    expect(last).toMatchObject({ xp: { earned: 15 } });
    expect(await db.xpLedger.count({ where: { reason: "weak_topic_improved" } })).toBe(1);
  });

  it("answers to a question that was marked wrongly never make a topic weak (#117)", async () => {
    const child = await makeChild();
    const fractions = await db.topic.findFirstOrThrow({ where: { code: "G4-T3-02" } });
    const { id } = await playSession(child.id, fractions.id, () => false);
    // As if that whole round had been on a question whose answer key was wrong.
    await db.attempt.updateMany({
      where: { practiceSessionId: id },
      data: { questionId: null, shown: { authoredKey: "AFRHL-G7-T2-04-01-Q4" } },
    });
    await playSession(child.id, fractions.id, () => false);
    let m = await db.mastery.findFirstOrThrow({ where: { learnerProfileId: child.id } });
    // What the child did stays counted; only one round says anything, so no flag yet.
    expect(m).toMatchObject({ attemptsCount: 20, sessionsCount: 2, needsPractice: false });

    await playSession(child.id, fractions.id, () => false);
    m = await db.mastery.findFirstOrThrow({ where: { learnerProfileId: child.id } });
    expect(m).toMatchObject({ attemptsCount: 30, sessionsCount: 3, needsPractice: true });
  });

  it("XP stops at the daily cap and starts again the next day", async () => {
    const child = await makeChild();
    const day1 = new Date("2026-12-03T08:00:00Z");
    for (let i = 0; i < 6; i++) await playSession(child.id, multiplicationId, () => true, day1);
    expect(await totalXp(db, child.id)).toBe(XP_DAILY_CAP);
    const { last } = await playSession(child.id, multiplicationId, () => true, day1);
    expect(last).toMatchObject({ xp: { earned: 0, reachedDailyCap: true } });

    const day2 = new Date("2026-12-04T06:00:00Z"); // 08:00 in South Africa
    await playSession(child.id, multiplicationId, () => true, day2);
    expect(await totalXp(db, child.id)).toBe(XP_DAILY_CAP + XP_SESSION_COMPLETED);
  });
});

describe("loading question templates", () => {
  it("can be run again without changing anything", async () => {
    const before = await db.question.count();
    await seedCurriculum(db);
    expect(await db.question.count()).toBe(before);
  });

  it("refuses to overwrite settings that were changed, instead of silently replacing them", async () => {
    const q = await db.question.findFirstOrThrow({ where: { templateKey: "multiply" } });
    await db.question.update({
      where: { id: q.id },
      data: { params: { ...(q.params as object), max: 1 } },
    });
    await expect(seedCurriculum(db)).rejects.toThrow(/settings differ/);
    await db.question.update({ where: { id: q.id }, data: { params: q.params as object } });
  });
});
