/**
 * Practice-test answers beside the Brain (LE1.05, LE4.03): facts only, and nothing changes.
 * Made-up children only.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { checkupAnswers, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { testAnswersBesideBrain } from "./test-answers-shadow";

const db = testDb();
const NOW = new Date("2027-06-07T08:00:00Z");
const opts = { allowDraftContent: true, now: NOW };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

/** A finished practice test on one topic: R right, W wrong, ? waiting for the parent. */
async function test(childId: string, topicId: string, answers: string, on = NOW) {
  const topic = await db.topic.findUniqueOrThrow({
    where: { id: topicId },
    include: { objectives: { include: { questions: { take: 40 } } } },
  });
  const questions = topic.objectives.flatMap((o) => o.questions);
  expect(questions.length).toBeGreaterThanOrEqual(answers.length);
  const used = await db.practiceTestAnswer.count({
    where: { topicId, practiceTest: { learnerProfileId: childId } },
  });
  await db.practiceTest.create({
    data: {
      learnerProfileId: childId,
      subjectId: topic.subjectId,
      minutes: 20,
      plan: {},
      startedAt: on,
      completedAt: on,
      answers: {
        create: [...answers].map((c, i) => ({
          questionIndex: i,
          topicId,
          questionId: questions[used + i].id,
          shown: { prompt: `Question ${used + i}` },
          answerGiven: "1",
          isCorrect: c === "R",
          answeredAt: on,
          markedBy: c === "?" ? ("waiting" as const) : ("app" as const),
          marksAwarded: c === "?" ? null : c === "R" ? 1 : 0,
        })),
      },
    },
  });
}

describe("practice-test answers beside the Brain", () => {
  it("counts the child's own marked answers and days, and names a clear difference", async () => {
    const f = await makeFamily(db, "beside@example.test");
    const { topicId } = await skillRow(db, "FR6-ADDSUB");
    await checkupAnswers(db, f.childId, "FR6-ADDSUB", NOW, {
      answers: 6,
      right: 0,
      days: 3,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    await test(f.childId, topicId, "RR?");
    expect(await testAnswersBesideBrain(db, f.parentId, f.childId, opts)).toEqual([
      {
        topicId,
        right: 2,
        wrong: 0,
        days: 1,
        waiting: 1,
        metBefore: 0,
        brain: "difficult",
        difference: "test_higher",
      },
    ]);
    // Something wrong too, on another day: both say there is work to do, so no difference.
    await test(f.childId, topicId, "W", new Date(NOW.getTime() + 86_400_000));
    const [row] = await testAnswersBesideBrain(db, f.parentId, f.childId, opts);
    expect(row).toMatchObject({ right: 2, wrong: 1, days: 2, difference: null });
  });

  it("a topic the Brain does not know is said to be so, never filled in", async () => {
    const f = await makeFamily(db, "nobrain@example.test");
    const other = await db.topic.findFirstOrThrow({
      where: {
        code: { startsWith: "G6-T1" },
        subject: { code: "MATH" },
        objectives: { some: { questions: { some: {} } } },
      },
    });
    await test(f.childId, other.id, "W");
    const [row] = await testAnswersBesideBrain(db, f.parentId, f.childId, opts);
    expect(row).toMatchObject({ brain: null, difference: "no_brain" });
  });

  it("another family's child cannot be read, and nothing is written", async () => {
    const a = await makeFamily(db, "a@example.test");
    const b = await makeFamily(db, "b@example.test");
    await expect(testAnswersBesideBrain(db, a.parentId, b.childId, opts)).rejects.toThrow();
    const count = () =>
      Promise.all([db.attempt.count(), db.skillJourney.count(), db.learningDecision.count()]);
    const before = await count();
    await testAnswersBesideBrain(db, b.parentId, b.childId, opts);
    expect(await count()).toEqual(before);
  });

  it("no screen, route or decision uses it", () => {
    const all = readdirSync("src", { recursive: true, encoding: "utf8" }).filter(
      (f) => /\.tsx?$/.test(f) && !/\.test\./.test(f) && !f.includes("generated"),
    );
    expect(all.length).toBeGreaterThan(300);
    expect(
      all.filter((f) => readFileSync(path.join("src", f), "utf8").includes("test-answers-shadow")),
    ).toEqual([]);
  });
});
