/**
 * FD-0124 with a real database and a made-up child: a label about conduct or belief is not kept with
 * a new answer, and one an older answer kept reaches no page, note, report or plan. Each reader is
 * also shown naming an ordinary mix-up, so an empty result here is the rule and not the setup.
 */
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { itemParts } from "@/dashboard/parent-parts";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { helpTonight } from "@/exams/help-tonight";
import {
  practiceTestReport,
  scriptedTestAnswer,
  startChosenTest,
  submitTestAnswer,
} from "@/exams/practice-test";
import { makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { helpFacts } from "@/learning/planner/difficulty";
import { getChild } from "@/lib/learners";
import { evidenceOf } from "@/evidence/child";
import { scriptedAnswer, startPractice, submitAnswer } from "@/practice/session";

const db = testDb();
const NOW = new Date("2027-03-03T10:00:00Z");
const DAY = 86_400_000;
const DRAFTS = { allowDraftContent: true };
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

let made = 0;
async function family() {
  const f = await makeFamily(db, `person-${++made}@example.test`, "Neo");
  return { ...f, child: await getChild(db, f.parentId, f.childId) };
}
type Family = Awaited<ReturnType<typeof family>>;

/** The question that carries this label, with its topic. */
const withLabel = (code: string) =>
  db.question.findFirstOrThrow({
    where: {
      content: { path: ["mixUpText", code], not: "null" as never },
      objective: { topic: { grade: { number: 6 } } },
    },
    include: { objective: { include: { topic: { include: { subject: true } } } } },
  });
const PERSON = "LS_CULTURE_RANKING";
const ORDINARY = "MIXES_UP_FOOD_WEB_ROLES";

/** Two rounds on two days, each four right and one wrong: nothing is hard but the same label twice. */
async function oldRounds(f: Family, code: string) {
  const q = await withLabel(code);
  for (const ago of [3, 1]) {
    const at = new Date(NOW.getTime() - ago * DAY);
    const s = await db.practiceSession.create({
      data: {
        learnerProfileId: f.childId,
        topicId: q.objective.topicId,
        startedAt: at,
        completedAt: at,
        plan: { allowDraft: true },
      },
    });
    await db.attempt.createMany({
      data: [true, true, true, true, false].map((right, i) => ({
        practiceSessionId: s.id,
        learnerProfileId: f.childId,
        objectiveId: q.objectiveId,
        questionId: q.id,
        questionIndex: i,
        shown: { prompt: `Question ${ago}-${i}`, authoredKey: q.authoredKey },
        answerGiven: right ? "a" : "b",
        isCorrect: right,
        misconceptionCode: right ? null : code,
        answeredAt: new Date(at.getTime() + i * 1000),
      })),
    });
  }
  return q;
}

it("an older answer's label about the person is read by no one; an ordinary mix-up still is", async () => {
  for (const [code, named] of [
    [ORDINARY, true],
    [PERSON, false],
  ] as const) {
    const f = await family();
    const q = await oldRounds(f, code);
    const topic = q.objective.topic;
    const parts = await itemParts(
      db,
      f.childId,
      await evidenceOf(db, f.childId),
      [{ topicId: topic.id, alone: false, progress: [], practisable: 1 }],
      "en",
    );
    expect(parts.get(topic.id)!.mixUps.length, `${code}: the parent's page`).toBe(named ? 1 : 0);
    const note = await helpTonight(db, f.child, topic, topic.subject.code, DRAFTS);
    expect(note.watchOut?.kind === "own", `${code}: the evening note`).toBe(named);
    const facts = JSON.stringify(await helpFacts(db, f.child, { ...DRAFTS, now: NOW }));
    expect(facts.includes(topic.id), `${code}: the plan`).toBe(named);
  }
});

it("practice keeps no such label, and the child's right and wrong still count", async () => {
  const f = await family();
  const { objective } = await withLabel(PERSON);
  const id = (await startPractice(db, f.child, objective.topicId, DRAFTS))!;
  for (let i = 0; i < 40; i++) {
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    if (s.completedAt) break;
    const answer = await scriptedAnswer(db, id, i, false);
    const r = await submitAnswer(db, f.childId, { sessionId: id, index: i, answer });
    if (!r.ok) break;
  }
  const kept = await db.attempt.findMany({ where: { learnerProfileId: f.childId } });
  expect(kept.length).toBeGreaterThan(0);
  expect(kept.filter((a) => a.misconceptionCode)).toEqual([]);
  expect(await db.mastery.count({ where: { learnerProfileId: f.childId } })).toBeGreaterThan(0);
});

it("a practice test keeps none, and its report names none, also from an older test", async () => {
  for (const [code, named] of [
    [ORDINARY, true],
    [PERSON, false],
  ] as const) {
    const f = await family();
    const { objective } = await withLabel(code);
    const scope = { subjectCode: objective.topic.subject.code, topicIds: [objective.topicId] };
    const testId = (await startChosenTest(db, f.child, scope, DRAFTS))!;
    for (let index = 0; index < 60; index++) {
      const answer = await scriptedTestAnswer(db, testId, index, false);
      if (!(await submitTestAnswer(db, f.childId, { testId, index, answer })).ok) break;
      const t = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
      if (t.completedAt) break;
    }
    const report = () =>
      practiceTestReport(db, f.parentId, f.childId, testId, { ...DRAFTS, language: "en" });
    const where = { practiceTestId: testId };
    const kept = await db.practiceTestAnswer.count({
      where: { ...where, misconceptionCode: { not: null } },
    });
    expect(kept > 0, `${code}: kept`).toBe(named);
    await db.practiceTestAnswer.updateMany({ where, data: { misconceptionCode: code } });
    const r = (await report())!;
    expect(r.mixUps.length > 0, `${code}: the report`).toBe(named);
    expect(r.answers.length).toBeGreaterThan(0);
  }
});
