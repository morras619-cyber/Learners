/**
 * Superseded questions (founder, 13 December 2026). Four Grade 5 NST questions had their marking
 * corrected after the hosted database already held them, so the import (rightly) refused them.
 * The corrections now have new ids, and the file lists the old ids as superseded:
 *  - a database that still holds the originals retires them (never chosen again) and keeps
 *    their rows and every answer children gave, so learning history stays;
 *  - a fresh database never creates the originals;
 *  - importing again changes nothing;
 *  - a reviewed question, or another subject's or grade's question, is never retired by an
 *    import, and a refused import changes nothing.
 */
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import { questionsForTopics } from "@/practice/session";
import type { QuestionDef, QuestionFile } from "./formats";
import { importQuestionFile, QuestionImportError, readQuestionFile } from "./import";

const db = testDb();
// Curriculum is read-only to the website role: fixtures and imports go through the privileged test connection.
const fixtures = adminDb();
const FILE = "data/questions/nst/grade5.json";
const ORIGINALS = (
  JSON.parse(readFileSync("src/questions/fixtures/nst-g5-superseded-originals.json", "utf8")) as {
    questions: QuestionDef[];
  }
).questions;
const OLD = ORIGINALS.map((q) => q.id);
const NEW = OLD.map((id) => `${id}v2`);

const current = () => readQuestionFile(FILE);
/** The file as it was before the fix: the originals under their old ids, nothing superseded. */
function before(): QuestionFile {
  const file = current();
  return {
    ...file,
    questions: file.questions.map((q) => ORIGINALS.find((o) => `${o.id}v2` === q.id) ?? q),
    superseded: [],
  };
}
const rows = (keys: string[]) =>
  db.question.findMany({
    where: { authoredKey: { in: keys } },
    select: { id: true, authoredKey: true, status: true, content: true, objectiveId: true },
  });
const supersededLog = () => db.auditLog.count({ where: { action: "content.question_superseded" } });

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
}, 600_000);
afterAll(() => db.$disconnect());

describe("superseded questions", () => {
  it("a fresh database gets only the corrected questions", async () => {
    expect((await rows(OLD)).length).toBe(0);
    const fresh = await rows(NEW);
    expect(fresh.map((r) => r.status)).toEqual(["draft", "draft", "draft", "draft"]);
    expect(await supersededLog()).toBe(0);
  });

  it("a database holding the originals keeps them and their answers, retires them, adds the corrections", async () => {
    // Rebuild the hosted database's situation: the originals stored, the corrections not yet.
    await fixtures.question.deleteMany({ where: { authoredKey: { in: NEW } } });
    await importQuestionFile(fixtures, before());
    const originals = await rows(OLD);
    expect(originals.map((r) => r.status)).toEqual(["draft", "draft", "draft", "draft"]);

    // A child answered each original question once.
    const child = await db.learnerProfile.create({
      data: { nickname: "Lindi", gradeNumber: 5, avatarKey: "lion", pinHash: "x" },
    });
    const topic = await db.objective.findUniqueOrThrow({
      where: { id: originals[0].objectiveId },
      select: { topicId: true },
    });
    const session = await db.practiceSession.create({
      data: { learnerProfileId: child.id, topicId: topic.topicId },
    });
    await db.attempt.createMany({
      data: originals.map((q, i) => ({
        practiceSessionId: session.id,
        learnerProfileId: child.id,
        objectiveId: q.objectiveId,
        questionId: q.id,
        questionIndex: i,
        shown: { authoredKey: q.authoredKey },
        answerGiven: "a",
        isCorrect: true,
      })),
    });

    // The pre-fix check: the corrected file under the OLD ids is refused, nothing changes.
    const unfixed: QuestionFile = {
      ...current(),
      questions: current().questions.map((q) =>
        NEW.includes(q.id) ? { ...q, id: q.id.replace(/v2$/, "") } : q,
      ),
      superseded: [],
    };
    await expect(importQuestionFile(fixtures, unfixed)).rejects.toThrow(/differ from the stored/);

    // The fix.
    const result = await importQuestionFile(fixtures, current());
    expect(result).toEqual({ created: 4, reworded: 0, retired: 4 });

    const after = await rows(OLD);
    expect(after.map((r) => r.status)).toEqual(["retired", "retired", "retired", "retired"]);
    // The originals are unchanged apart from their status: same row, same marking.
    for (const r of after) {
      const was = originals.find((o) => o.id === r.id)!;
      expect(r.content).toEqual(was.content);
      expect(r.objectiveId).toBe(was.objectiveId);
    }
    // Every answer the child gave is still there and still points at its original question.
    const answers = await db.attempt.findMany({
      where: { learnerProfileId: child.id },
      select: { questionId: true, isCorrect: true },
    });
    expect(answers.map((a) => a.questionId).sort()).toEqual(originals.map((o) => o.id).sort());
    expect((await rows(NEW)).map((r) => r.status)).toEqual(["draft", "draft", "draft", "draft"]);

    // Recorded in the audit log, once per question.
    const log = await db.auditLog.findMany({
      where: { action: "content.question_superseded" },
      select: { actorType: true, targetId: true, metadata: true },
    });
    expect(log.length).toBe(4);
    expect(log.every((l) => l.actorType === "system")).toBe(true);
    expect(log.map((l) => l.targetId).sort()).toEqual(originals.map((o) => o.id).sort());

    // Retired questions are never chosen for practice again; the corrections are.
    const objectiveIds = [...new Set(after.map((r) => r.objectiveId))];
    const topics = await db.objective.findMany({
      where: { id: { in: objectiveIds } },
      select: { topicId: true },
    });
    const learner = await db.learnerProfile.findUniqueOrThrow({ where: { id: child.id } });
    const offered = await questionsForTopics(
      db,
      learner,
      [...new Set(topics.map((t) => t.topicId))],
      true,
    );
    const offeredKeys = offered.map((q) => q.authoredKey);
    for (const id of OLD) expect(offeredKeys).not.toContain(id);
    for (const id of NEW) expect(offeredKeys).toContain(id);
  });

  it("importing again changes nothing", async () => {
    const logBefore = await supersededLog();
    expect(await importQuestionFile(fixtures, current())).toEqual({
      created: 0,
      reworded: 0,
      retired: 0,
    });
    expect(await importQuestionFile(fixtures, current())).toEqual({
      created: 0,
      reworded: 0,
      retired: 0,
    });
    expect(await supersededLog()).toBe(logBefore);
    expect((await rows(OLD)).every((r) => r.status === "retired")).toBe(true);
  });

  it("never retires a reviewed question; the refused import changes nothing", async () => {
    // Bring the originals back to how the hosted database has them, one reviewed by a teacher.
    await fixtures.question.updateMany({
      where: { authoredKey: { in: OLD } },
      data: { status: "draft" },
    });
    await fixtures.question.updateMany({
      where: { authoredKey: OLD[3] },
      data: { status: "in_review" },
    });
    const logBefore = await supersededLog();
    await expect(importQuestionFile(fixtures, current())).rejects.toThrow(QuestionImportError);
    await expect(importQuestionFile(fixtures, current())).rejects.toThrow(/has been reviewed/);
    const still = await rows(OLD);
    expect(still.filter((r) => r.status === "draft").length).toBe(3);
    expect(still.find((r) => r.authoredKey === OLD[3])!.status).toBe("in_review");
    expect(await supersededLog()).toBe(logBefore);
  });

  it("never retires another subject's or grade's question", async () => {
    const grade6 = readQuestionFile("data/questions/nst/grade6.json");
    const crafted: QuestionFile = {
      ...grade6,
      superseded: [{ id: OLD[0], by: grade6.questions[0].id, why: "test" }],
    };
    await expect(importQuestionFile(fixtures, crafted)).rejects.toThrow(
      /not a NST Grade 6 question/,
    );
    expect((await rows([OLD[0]]))[0].status).toBe("draft");
  });
});

/**
 * Grade 6 (founder, 12 December 2026): four NST questions whose misconception labels were
 * corrected (a3bfe7d) after the hosted preview database stored them. Same mechanism: the old
 * rows, their old labels and every answer stay exactly as they were; only new ids carry the
 * corrected labels.
 */
describe("superseded Grade 6 questions (corrected misconception labels)", () => {
  const G6 = "data/questions/nst/grade6.json";
  const g6Originals = (
    JSON.parse(readFileSync("src/questions/fixtures/nst-g6-superseded-originals.json", "utf8")) as {
      questions: QuestionDef[];
    }
  ).questions;
  const G6_OLD = g6Originals.map((q) => q.id);
  const G6_NEW = G6_OLD.map((id) => `${id}v2`);
  const g6Now = () => readQuestionFile(G6);
  const g6Before = (): QuestionFile => ({
    ...g6Now(),
    questions: g6Now().questions.map((q) => g6Originals.find((o) => `${o.id}v2` === q.id) ?? q),
    superseded: [],
  });

  it("the file lists exactly the four corrected questions, each replaced by its v2", () => {
    expect(g6Now().superseded.map((s) => [s.id, s.by])).toEqual(
      G6_OLD.map((id) => [id, `${id}v2`]),
    );
    // Only the labels (and two hints) changed: same prompt, options and answer.
    for (const o of g6Originals) {
      const n = g6Now().questions.find((q) => q.id === `${o.id}v2`)!;
      expect(n.answer).toBe(o.answer);
      expect(n.en!.prompt).toBe(o.en!.prompt);
      expect(n.en!.options).toEqual(o.en!.options);
      expect(n.af!.options).toEqual(o.af!.options);
      expect(n.mixUps).not.toEqual(o.mixUps);
    }
  });

  it("retires the stored originals, keeps their answers and old labels, adds the corrections", async () => {
    await fixtures.question.deleteMany({ where: { authoredKey: { in: [...G6_OLD, ...G6_NEW] } } });
    await importQuestionFile(fixtures, g6Before());
    const originals = await rows(G6_OLD);
    expect(originals.map((r) => r.status)).toEqual(["draft", "draft", "draft", "draft"]);

    const child = await db.learnerProfile.create({
      data: { nickname: "Sipho", gradeNumber: 6, avatarKey: "lion", pinHash: "x" },
    });
    const topic = await db.objective.findUniqueOrThrow({
      where: { id: originals[0].objectiveId },
      select: { topicId: true },
    });
    const session = await db.practiceSession.create({
      data: { learnerProfileId: child.id, topicId: topic.topicId },
    });
    // A wrong answer to each, recorded with the label the question had at the time.
    await db.attempt.createMany({
      data: originals.map((q, i) => ({
        practiceSessionId: session.id,
        learnerProfileId: child.id,
        objectiveId: q.objectiveId,
        questionId: q.id,
        questionIndex: i,
        shown: { authoredKey: q.authoredKey },
        answerGiven: "b",
        isCorrect: false,
        misconceptionCode: g6Originals.find((o) => o.id === q.authoredKey)!.mixUps!.b,
      })),
    });
    const logBefore = await supersededLog();

    expect(await importQuestionFile(fixtures, g6Now())).toEqual({
      created: 4,
      reworded: 0,
      retired: 4,
    });

    const after = await rows(G6_OLD);
    expect(after.map((r) => r.status)).toEqual(["retired", "retired", "retired", "retired"]);
    for (const r of after) expect(r.content).toEqual(originals.find((o) => o.id === r.id)!.content);
    // History is never rewritten: the answers keep their question and the label of that time.
    const answers = await db.attempt.findMany({
      where: { learnerProfileId: child.id },
      select: { questionId: true, misconceptionCode: true },
    });
    expect(answers.map((a) => a.questionId).sort()).toEqual(originals.map((o) => o.id).sort());
    expect(answers.map((a) => a.misconceptionCode).sort()).toEqual(
      g6Originals.map((o) => o.mixUps!.b).sort(),
    );
    const fresh = await db.question.findMany({
      where: { authoredKey: { in: G6_NEW } },
      select: { status: true },
    });
    expect(fresh.map((r) => r.status)).toEqual(["draft", "draft", "draft", "draft"]);
    expect(await supersededLog()).toBe(logBefore + 4);

    // And again: nothing more changes.
    expect(await importQuestionFile(fixtures, g6Now())).toEqual({
      created: 0,
      reworded: 0,
      retired: 0,
    });

    // The made-up learner goes again (its session and answers go with it).
    await db.learnerProfile.delete({ where: { id: child.id } });
  });
});
