/**
 * The draft word lessons behind "Show me how" on hand-written questions, against the test
 * database: only this child's own round, help is recorded as help, never in a round without hints,
 * and nothing at all with drafts off.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import type { Prisma } from "@/generated/prisma/client";
import type { MarkKey, TapView } from "@/questions/formats";
import { seededRng } from "../numbers";
import { startPractice, submitAnswer, submitHelp, tapVariant } from "../session";
import { MAPS } from "../subjects";
import { ATTACHED } from "../subjects/attached";
import {
  openWordLesson,
  subjectLessonsOf,
  wordKindOf,
  wordLessonOffered,
  wordLessonsFor,
} from "./open";

const db = testDb();
type Item = { tap?: TapView; mark?: MarkKey };
type Plan = {
  items: Item[];
  exampleBefore?: number[];
  noHints?: boolean;
  pending?: { index: number; step: string; exampleShown?: boolean; twin?: Item };
};
const on = { drafts: true, rng: seededRng(5) };
const planOf = async (id: string) =>
  (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as unknown as Plan;
const store = (id: string, plan: Plan) =>
  db.practiceSession.update({
    where: { id },
    data: { plan: plan as unknown as Prisma.InputJsonValue },
  });
const makeChild = (gradeNumber: number, nickname = "Lindi") =>
  db.learnerProfile.create({ data: { nickname, gradeNumber, avatarKey: "lion", pinHash: "x" } });

/**
 * A round whose first question is a hand-written "choose one" with a lesson. `clueOnly`: one that no
 * written lesson covers, so its lesson is made from the question's own clue.
 */
async function wordRound(
  subject = "ENGHL",
  grade = 2,
  language = "en",
  format = "choose_one",
  clueOnly = false,
) {
  const child = await makeChild(grade);
  const topics = await db.topic.findMany({
    where: {
      subject: { code: subject },
      grade: { number: grade },
      objectives: { some: { questions: { some: { source: "authored" } } } },
    },
    orderBy: { code: "asc" },
    select: { id: true },
  });
  for (let seed = 1; seed < 60; seed++) {
    const id = await startPractice(
      db,
      { id: child.id, gradeNumber: grade, language },
      topics[seed % topics.length].id,
      { allowDraftContent: true, rng: seededRng(seed) },
    );
    if (!id) continue;
    const item = (await planOf(id)).items[0];
    const fits =
      item.tap?.format === format &&
      (!clueOnly ||
        (subjectLessonsOf(item, subject, grade).length === 0 &&
          wordLessonsFor(item, subject, grade).every((l) => l.kind === "clue")));
    if (fits && (await wordLessonOffered(db, child.id, id, on))) return { child, id };
    await db.practiceSession.delete({ where: { id } });
  }
  throw new Error("No round starts with a question that has a lesson");
}
/** The answer the plan has for its first question, right or wrong. */
async function answerFor(id: string, correct: boolean) {
  const { tap, mark } = (await planOf(id)).items[0];
  const right = String(mark!.answer);
  return correct ? right : tap!.options.find((o) => o.key !== right)!.key;
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 240_000);
afterAll(() => db.$disconnect());

describe("openWordLesson", () => {
  it("offering stores nothing; opening before the answer makes the answer supported", async () => {
    const { child, id } = await wordRound();
    expect((await planOf(id)).exampleBefore).toBeUndefined();
    expect(await openWordLesson(db, child.id, id, on)).toMatchObject({ language: "en" });
    await openWordLesson(db, child.id, id, on); // twice is still one record
    expect((await planOf(id)).exampleBefore).toEqual([0]);
    const r = await submitAnswer(db, child.id, {
      sessionId: id,
      index: 0,
      answer: await answerFor(id, true),
    });
    expect(r).toMatchObject({ ok: true });
    const a = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: id } });
    expect(a).toMatchObject({ exampleShown: true, isCorrect: true });
    const m = await db.mastery.findFirstOrThrow({
      where: { learnerProfileId: child.id, objectiveId: a.objectiveId },
    });
    expect(m).toMatchObject({ attemptsCount: 0, correctCount: 0 });
  });

  it("the second way comes first only after a wrong answer of that kind", async () => {
    // A lesson about an idea belongs to its question's key, so an earlier answer is read with it.
    const aboutAnIdea = (
      await db.question.findMany({
        where: { source: "authored", objective: { topic: { subject: { code: "NS" } } } },
        orderBy: { authoredKey: "asc" },
      })
    ).flatMap((q) => {
      const { id: questionId, authoredKey, objectiveId } = q;
      const item = {
        questionId,
        objectiveId,
        authoredKey: authoredKey!,
        ...tapVariant(authoredKey!, q.content, "en", seededRng(5)),
      };
      const fits =
        item.tap?.format === "choose_one" &&
        subjectLessonsOf(item, "NS", 7).length === 0 &&
        wordKindOf(item, "NS", 7)?.startsWith("idea-") &&
        wordLessonsFor(item, "NS", 7).some((l) => l.another?.length);
      return fits ? [item] : [];
    })[0];
    for (const [right, idea] of [
      [true, false],
      [false, false],
      [true, true],
      [false, true],
    ]) {
      const { child, id } = await (idea ? wordRound("NS", 7) : wordRound());
      const plan = await planOf(id);
      const item = idea ? { ...plan.items[0], ...aboutAnIdea } : plan.items[0];
      await store(id, { ...plan, items: [item, item] });
      let way: "lesson" | "second_way" | undefined;
      const says = async () => {
        const l = await openWordLesson(db, child.id, id, { drafts: true, rng: seededRng(5) });
        way = l!.way;
        return [l!.steps, l!.another!].map((steps) => steps.map((x) => x.say));
      };
      const [way1, way2] = await says();
      expect(await says()).toEqual([way1, way2]);
      const answer = await answerFor(id, right);
      await submitAnswer(db, child.id, { sessionId: id, index: 0, answer, way });
      expect(await says()).toEqual(right ? [way1, way2] : [way2, way1]);
    }
  });

  it("without it the same answer is the child's own", async () => {
    const { child, id } = await wordRound();
    await submitAnswer(db, child.id, {
      sessionId: id,
      index: 0,
      answer: await answerFor(id, true),
    });
    const a = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: id } });
    expect(a).toMatchObject({ exampleShown: false, isCorrect: true });
  });

  it("after a mistake it is recorded with the help step, and the next question stays clean", async () => {
    const { child, id } = await wordRound();
    const first = await submitAnswer(db, child.id, {
      sessionId: id,
      index: 0,
      answer: await answerFor(id, false),
    });
    if (!first.ok || first.help?.step !== "again") throw new Error("no second try");
    expect(await openWordLesson(db, child.id, id, on)).not.toBeNull();
    const plan = await planOf(id);
    expect(plan.pending).toMatchObject({ step: "again", exampleShown: true });
    expect(plan.exampleBefore).toBeUndefined();
    const again = await submitHelp(db, child.id, {
      sessionId: id,
      index: 0,
      step: "again",
      answer: await answerFor(id, true),
    });
    expect(again).toMatchObject({ ok: true });
    const tries = await db.attempt.findMany({ where: { practiceSessionId: id } });
    expect(tries.filter((t) => t.isCorrect && !t.exampleShown && !t.hintShown)).toEqual([]);
  });

  it("another child gets nothing, and nothing is stored", async () => {
    const { id } = await wordRound();
    const other = await makeChild(2, "Sam");
    const before = await planOf(id);
    expect(await wordLessonOffered(db, other.id, id, on)).toBe(false);
    expect(await openWordLesson(db, other.id, id, on)).toBeNull();
    expect(await openWordLesson(db, other.id, "not-an-id", on)).toBeNull();
    expect(await planOf(id)).toEqual(before);
  });

  it("never in a round without hints, and never with drafts off", async () => {
    const { child, id } = await wordRound();
    const before = await planOf(id);
    expect(await wordLessonOffered(db, child.id, id, { drafts: false })).toBe(false);
    expect(await openWordLesson(db, child.id, id, { drafts: false })).toBeNull();
    expect(await planOf(id)).toEqual(before);
    await store(id, { ...before, noHints: true });
    expect(await wordLessonOffered(db, child.id, id, on)).toBe(false);
    expect(await openWordLesson(db, child.id, id, on)).toBeNull();
    expect((await planOf(id)).exampleBefore).toBeUndefined();
  });

  it("a clue lesson is built from the child's own question, never says what is right, and is help", async () => {
    const { child, id } = await wordRound("LS", 3, "en", "choose_all", true);
    const lesson = await openWordLesson(db, child.id, id, on);
    expect(lesson).toMatchObject({ own: true, language: "en" });
    const { tap, mark } = (await planOf(id)).items[0];
    const acts = lesson!.steps.flatMap((s) => (s.act ? [s.act] : []));
    const judge = acts.find((a) => a.kind === "judge");
    if (judge?.kind !== "judge") throw new Error("nothing to weigh");
    expect(judge.items.map((i) => i.text).sort()).toEqual(tap!.options.map((o) => o.text).sort());
    // What leaves the server names no answer: no marks, no "fits", no answer keys.
    const sent = JSON.stringify(lesson);
    expect(sent).not.toMatch(/"(fits|right|answer|correct|mark)"/);
    expect(mark!.answer).toBeDefined();
    expect((await planOf(id)).exampleBefore).toEqual([0]);
  });

  it("an Afrikaans language subject is taught in Afrikaans, whatever the child's app is in", async () => {
    const { child, id } = await wordRound("AFRFAL", 2, "en");
    expect(await openWordLesson(db, child.id, id, on)).toMatchObject({ language: "af" });
  });

  it("every question with a drawn lesson has it as the app stores and shows it, in both languages", async () => {
    let found = 0;
    for (const [id, use] of Object.entries(ATTACHED)) {
      const q = await db.question.findFirstOrThrow({
        where: { authoredKey: id },
        include: { objective: { include: { topic: { include: { grade: true, subject: true } } } } },
      });
      const { grade, subject } = q.objective.topic;
      for (const language of ["en", "af"] as const) {
        const { tap, mark } = tapVariant(id, q.content, language, seededRng(found + 1));
        const item = { authoredKey: id, tap, mark };
        const lesson = wordLessonsFor(item, subject.code, grade.number)[0];
        // The phone gets no maps; every other one is there, of its own kind.
        if (!MAPS.includes(use.kind as (typeof MAPS)[number]))
          expect(lesson?.kind, `${id} ${language}`).toBe(use.kind);
        expect(
          subjectLessonsOf(item, subject.code, grade.number).length,
          `${id} ${language}`,
        ).toBeGreaterThan(0);
        found++;
      }
    }
    expect(found).toBe(2 * Object.keys(ATTACHED).length);
  });
});
