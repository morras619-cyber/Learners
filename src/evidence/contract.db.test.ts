/**
 * The evidence contract (UEI3) with the real database, the one reader and made-up children: what the
 * stored rows of each kind may count for, and the pilot's skill read from real questions. Local only;
 * no screen, plan or Brain reads the skill (practised-skill.test.ts).
 */
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import {
  practiceTestReport,
  scriptedTestAnswer,
  startChosenTest,
  submitTestAnswer,
} from "@/exams/practice-test";
import { checkupAnswers, makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { itemParts } from "@/dashboard/parent-parts";
import { helpTonight } from "@/exams/help-tonight";
import { helpFacts } from "@/learning/planner/difficulty";
import { getChild } from "@/lib/learners";
import { evidenceOf, progressFromOwnWork, type EvidenceAnswer } from "./child";
import { mayCountFor, once } from "./classes";
import { doubted } from "./doubted-questions";
import { practisedSkill, practisedSkillSchema } from "./practised-skill";

const db = testDb();
const NOW = new Date("2027-03-03T10:00:00Z");
const ago = (days: number, minutes = 0) => new Date(+NOW - days * 86_400_000 + minutes * 60_000);

const skill = practisedSkillSchema.parse(
  JSON.parse(readFileSync("docs/review/uei3/pilot-b-afrikaans-plurals.json", "utf8")).skill,
);
const SECOND = Object.values(skill.objectives).flat();
/** Plurals too, but of the home language. */
const HOME = ["AFRHL-G3-T3-02-02", "AFRHL-G3-T3-02-03"].flatMap((o) =>
  Array.from({ length: 8 }, (_, i) => `${o}-Q${i + 1}`),
);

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
const family = () => makeFamily(db, `contract-${++made}@example.test`, "Neo");

type Given = { right?: boolean; hint?: boolean };
/** One round on these questions, a minute apart. */
async function round(childId: string, at: Date, keys: string[], given: Given = {}) {
  const found = await db.question.findMany({
    where: { authoredKey: { in: keys } },
    include: { objective: true },
  });
  const asked = keys.map((k) => found.find((q) => q.authoredKey === k)!);
  const s = await db.practiceSession.create({
    data: {
      learnerProfileId: childId,
      topicId: asked[0].objective.topicId,
      startedAt: at,
      completedAt: at,
      plan: { allowDraft: true },
    },
  });
  await db.attempt.createMany({
    data: asked.map((q, i) => ({
      practiceSessionId: s.id,
      learnerProfileId: childId,
      objectiveId: q.objectiveId,
      questionId: q.id,
      questionIndex: i,
      shown: { prompt: q.authoredKey, authoredKey: q.authoredKey },
      answerGiven: "b",
      isCorrect: given.right ?? false,
      hintShown: given.hint ?? false,
      answeredAt: new Date(+at + (i + 1) * 60_000),
    })),
  });
}
const counts = (xs: EvidenceAnswer[]) => [
  ...new Set(xs.map((a) => Object.values(mayCountFor(a)).join(" "))),
];

it("the home language never counts for the second language, nor the other way round", async () => {
  const [a, b] = [await family(), await family()];
  await round(a.childId, ago(9), HOME.slice(0, 5));
  await round(a.childId, ago(7), HOME.slice(8, 13));
  const home = await evidenceOf(db, a.childId);
  expect(new Set(home.map((x) => x.subject))).toEqual(new Set(["AFRHL"]));
  expect(practisedSkill(home, skill)).toMatchObject({ says: "not_known", from: [] });
  // Not even if a list should name such a question by mistake.
  const wrongList = { ...skill, objectives: { ...skill.objectives, x: HOME } };
  expect(practisedSkill(home, wrongList)).toMatchObject({ says: "not_known", from: [] });

  await round(b.childId, ago(9), SECOND.slice(0, 5));
  await round(b.childId, ago(7), SECOND.slice(8, 13));
  const second = await evidenceOf(db, b.childId);
  expect(practisedSkill(second, skill)).toMatchObject({
    says: "still_hard",
    reason: "not_known",
    but: [],
  });
  expect(practisedSkill(second, { ...wrongList, subject: "AFRHL" }).from).toEqual([]);
});

it("everyday practice: own, with help, seen before; and one answer read twice is one", async () => {
  const f = await family();
  const [day1, day2, day3] = [SECOND.slice(0, 2), SECOND.slice(2, 4), SECOND.slice(0, 2)];
  await round(f.childId, ago(9), day1, { right: true });
  await round(f.childId, ago(7), day2, { hint: true });
  await round(f.childId, ago(5), day3);
  const all = await evidenceOf(db, f.childId);
  const on = (day: number) => all.filter((a) => a.at >= ago(day) && a.at < ago(day - 1));
  expect(all.map((a) => a.question)).toEqual([...day1, ...day2, ...day3]);
  expect(counts(on(9))).toEqual(["yes no yes no no"]);
  expect(counts(on(7))).toEqual(["yes no no no teaching_only"]);
  expect(counts(on(5))).toEqual(["no no no no no"]);
  expect(on(5).every((a) => a.seenBefore)).toBe(true);
  // Read for one topic and for the whole child: the same stored answers.
  const topics = [...new Set(all.map((a) => a.topicId))];
  const both = [...all, ...(await evidenceOf(db, f.childId, topics))];
  expect(once(both)).toHaveLength(all.length);
});

it("a check-up may show a reason and count as alone; its skill is known", async () => {
  const f = await family();
  await checkupAnswers(db, f.childId, "FR6-EQUIV", NOW, { answers: 6, right: 4, days: 2 });
  const all = await evidenceOf(db, f.childId);
  expect(all).toHaveLength(6);
  expect(counts(all)).toEqual(["yes yes yes no yes"]);
  await db.attempt.updateMany({
    where: { learnerProfileId: f.childId },
    data: { laterRecheck: true },
  });
  expect(counts(await evidenceOf(db, f.childId))).toEqual(["yes yes yes yes yes"]);
});

it("a practice test shows no difficulty and nothing done alone, also when a parent marked it", async () => {
  const f = await family();
  const child = await getChild(db, f.parentId, f.childId);
  const topic = await db.topic.findFirstOrThrow({
    where: {
      grade: { number: 6 },
      subject: { code: "MATH" },
      kind: "topic",
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
  });
  const scope = { subjectCode: "MATH", topicIds: [topic.id] };
  const testId = (await startChosenTest(db, child, scope, { allowDraftContent: true }))!;
  for (const index of [0, 1]) {
    const answer = await scriptedTestAnswer(db, testId, index, index === 0);
    expect((await submitTestAnswer(db, f.childId, { testId, index, answer })).ok).toBe(true);
  }
  expect(counts(await evidenceOf(db, f.childId))).toEqual(["no no no no no"]);
  await db.practiceTestAnswer.updateMany({
    where: { practiceTestId: testId },
    data: { markedBy: "parent" },
  });
  expect(counts(await evidenceOf(db, f.childId))).toEqual(["no no no no no"]);
  // Waiting for a mark.
  await db.practiceTestAnswer.updateMany({
    where: { practiceTestId: testId },
    data: { markedBy: "waiting", marksAwarded: null, isCorrect: false },
  });
  expect(counts(await evidenceOf(db, f.childId))).toEqual(["not_known no no no no"]);
});

it("reads one child only", async () => {
  const [a, b] = [await family(), await family()];
  await round(b.childId, ago(2), SECOND.slice(0, 5));
  expect(practisedSkill(await evidenceOf(db, a.childId), skill).from).toEqual([]);
});

/** Energy output and input, Grade 7: every question on the objective is doubted. */
const LABEL = "OUTPUT_EQUALS_INPUT";
/** Two rounds on two days, each four right and one wrong: nothing is hard but the same label twice. */
async function sameLabelTwice(keys: [string, string]) {
  const f = await family();
  await db.learnerProfile.update({ where: { id: f.childId }, data: { gradeNumber: 7 } });
  const qs = await db.question.findMany({
    where: { authoredKey: { in: keys } },
    include: { objective: { include: { topic: { include: { subject: true } } } } },
  });
  const [q] = qs;
  for (const [n, days] of [3, 1].entries()) {
    const wrong = qs.find((x) => x.authoredKey === keys[n])!;
    const s = await db.practiceSession.create({
      data: {
        learnerProfileId: f.childId,
        topicId: q.objective.topicId,
        startedAt: ago(days),
        completedAt: ago(days),
        plan: { allowDraft: true },
      },
    });
    await db.attempt.createMany({
      data: [true, true, true, true, false].map((right, i) => ({
        practiceSessionId: s.id,
        learnerProfileId: f.childId,
        objectiveId: wrong.objectiveId,
        questionId: wrong.id,
        questionIndex: i,
        shown: { prompt: `Question ${n}-${i}`, authoredKey: wrong.authoredKey },
        answerGiven: right ? "a" : "b",
        isCorrect: right,
        misconceptionCode: right ? null : LABEL,
        answeredAt: ago(days, i),
      })),
    });
  }
  await db.mastery.create({
    data: {
      learnerProfileId: f.childId,
      objectiveId: q.objectiveId,
      level: "strong",
      attemptsCount: 10,
      correctCount: 8,
      sessionsCount: 2,
    },
  });
  const child = await getChild(db, f.parentId, f.childId);
  const topic = q.objective.topic;
  const all = await evidenceOf(db, f.childId);
  const parts = await itemParts(
    db,
    f.childId,
    all,
    [{ topicId: topic.id, alone: false, progress: [], practisable: 1 }],
    "en",
  );
  const drafts = { allowDraftContent: true };
  const note = await helpTonight(db, child, topic, topic.subject.code, drafts);
  const plan = await helpFacts(db, child, { ...drafts, now: NOW });
  return {
    parent: parts.get(topic.id)!.mixUps.length > 0,
    evening: note.watchOut?.kind === "own",
    plan: JSON.stringify(plan).includes(topic.id),
    counts: counts(all),
    marks: all.map((a) => a.correct),
    progress: (await progressFromOwnWork(db, f.childId, [topic.id])).map((p) => [
      p.level,
      p.difficulty,
      p.needsPractice,
    ]),
  };
}

it("a doubted question gives nobody a reason; its mark counts as before", async () => {
  const other = await db.question.findMany({
    where: { content: { path: ["mixUpText", LABEL], not: "null" as never } },
    orderBy: { authoredKey: "asc" },
  });
  const sure = [
    ...Map.groupBy(
      other.filter((q) => !doubted(q.authoredKey)),
      (q) => q.objectiveId,
    ).values(),
  ].find((qs) => qs.length > 1)!;
  const known = await sameLabelTwice([sure[0].authoredKey!, sure[1].authoredKey!]);
  const unsure = await sameLabelTwice(["NS-G7-T3-05-03-Q1", "NS-G7-T3-05-03-Q2"]);
  expect(known).toMatchObject({ parent: true, evening: true, plan: true });
  expect(unsure).toMatchObject({ parent: false, evening: false, plan: false });
  const { counts, marks, progress } = known;
  expect(progress).toHaveLength(1);
  expect(unsure).toMatchObject({ counts, marks, progress });
});

it("the report of a practice test names no mix-up from a doubted question; its marks stay", async () => {
  const f = await family();
  await db.learnerProfile.update({ where: { id: f.childId }, data: { gradeNumber: 7 } });
  const child = await getChild(db, f.parentId, f.childId);
  // The same label on a question nobody doubts, and on a doubted one.
  const ask = (authoredKey: string) =>
    db.question.findFirstOrThrow({
      where: { authoredKey },
      include: { objective: { include: { topic: { include: { subject: true } } } } },
    });
  const [sure, unsure] = [await ask("NS-G7-T3-05-02-Q1"), await ask("NS-G7-T3-05-03-Q1")];
  const { topic } = unsure.objective;
  const drafts = { allowDraftContent: true };
  const scope = { subjectCode: topic.subject.code, topicIds: [topic.id] };
  const testId = (await startChosenTest(db, child, scope, drafts))!;
  for (let index = 0; index < 60; index++) {
    const answer = await scriptedTestAnswer(db, testId, index, index % 2 === 0);
    if (!(await submitTestAnswer(db, f.childId, { testId, index, answer })).ok) break;
    if ((await db.practiceTest.findUniqueOrThrow({ where: { id: testId } })).completedAt) break;
  }
  /** The report, as if every wrong answer had been given to this question. */
  const report = async (q: typeof sure) => {
    const { count } = await db.practiceTestAnswer.updateMany({
      where: { practiceTestId: testId, isCorrect: false },
      data: {
        questionId: q.id,
        shown: { prompt: "?", authoredKey: q.authoredKey },
        misconceptionCode: LABEL,
      },
    });
    expect(count).toBeGreaterThan(0);
    const o = { ...drafts, language: "en" as const };
    return (await practiceTestReport(db, f.parentId, f.childId, testId, o))!;
  };
  const [known, doubt] = [await report(sure), await report(unsure)];
  expect(known.mixUps.length).toBeGreaterThan(0);
  expect(doubt.mixUps).toEqual([]);
  expect([doubt.test, doubt.corrected]).toEqual([known.test, []]);
  expect(doubt.answers.map((a) => a.correct)).toEqual(known.answers.map((a) => a.correct));
});

it("a check-up question seen before counts for nothing, also not as teaching", async () => {
  const f = await family();
  await checkupAnswers(db, f.childId, "FR6-EQUIV", NOW, { answers: 6, right: 4, days: 2 });
  const where = { learnerProfileId: f.childId };
  const [first] = await db.attempt.findMany({ where, orderBy: { answeredAt: "asc" } });
  const last = await db.attempt.findFirstOrThrow({ where, orderBy: { answeredAt: "desc" } });
  const shown = (prompt: string) => ({ ...(first.shown as object), prompt });
  const show = (id: string, prompt: string) =>
    db.attempt.update({ where: { id }, data: { shown: shown(prompt) } });
  await show(first.id, "This one");
  await show(last.id, "Another one");
  const before = await evidenceOf(db, f.childId);
  await show(last.id, "This one");
  const after = await evidenceOf(db, f.childId);
  const at = (xs: EvidenceAnswer[]) => xs.find((a) => a.id === last.id)!;
  expect(at(before).seenBefore).toBe(false);
  expect(at(after)).toMatchObject({ seenBefore: true, how: "supported" });
  expect(counts([at(after)])).toEqual(["no no no no no"]);
  expect(after.filter((a) => a.seenBefore)).toHaveLength(1);
});
