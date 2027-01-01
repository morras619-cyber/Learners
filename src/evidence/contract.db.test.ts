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
import { scriptedTestAnswer, startChosenTest, submitTestAnswer } from "@/exams/practice-test";
import { checkupAnswers, makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { getChild } from "@/lib/learners";
import { evidenceOf, type EvidenceAnswer } from "./child";
import { mayCountFor, once } from "./classes";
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
