/** WP05 05D: what counts as work on the skill outside the journey, read from real records of
 * made-up children (exposure.ts). Never another child's, never another skill's. */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { DAY, makeFamily, skillRow } from "../__fixtures__/journeys";
import { exposureOf } from "./exposure";

const db = testDb();
const SKILL = "FR6-ADDSUB";
const FORM = "add-estimate";
const START = new Date("2027-06-01T08:00:00Z");
const at = (d: number) => new Date(START.getTime() + d * DAY);
const dayOf = (t: Date) => Math.floor((t.getTime() - START.getTime()) / DAY);
const JOURNEY = "00000000-0000-4000-8000-000000000001";

let skillId: string;
let own: string;
let other: string;
const template = (objectiveId: string) =>
  db.question.findFirstOrThrow({ where: { objectiveId, templateKey: { not: null } } });
const objective = async (code: string) =>
  (await db.objective.findFirstOrThrow({ where: { code } })).id;

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  skillId = (await skillRow(db, SKILL)).id;
  own = await objective("G6-T2-05-02");
  other = await objective("G6-T2-05-04");
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

const read = (childId: string, now = at(30)) =>
  exposureOf(db, childId, { id: JOURNEY, skillId }, [FORM], dayOf, now);

/** One answer in a finished round, on journey day `d`. */
async function answer(
  childId: string,
  d: number,
  a: { objectiveId: string } & Partial<{
    questionId: string | null;
    skillId: string;
    skillJourneyId: string;
    diagnosticItemId: string;
    hintShown: boolean;
    isCorrect: boolean;
  }>,
) {
  const topicId = (await db.objective.findUniqueOrThrow({ where: { id: a.objectiveId } })).topicId;
  const s = await db.practiceSession.create({
    data: {
      learnerProfileId: childId,
      kind: a.skillId ? "retest" : "practice",
      topicId,
      skillId: a.skillId ?? null,
      startedAt: at(d),
      completedAt: at(d),
    },
  });
  return db.attempt.create({
    data: {
      practiceSessionId: s.id,
      learnerProfileId: childId,
      questionIndex: 0,
      shown: {},
      answerGiven: "1",
      isCorrect: true,
      answeredAt: at(d),
      ...a,
    },
  });
}

describe("work on the skill outside the journey", () => {
  it("ordinary practice on the skill's own objective counts, with help or wrong too", async () => {
    const { childId } = await makeFamily(db, "a@example.test");
    const q = await template(own);
    expect(await read(childId)).toEqual({});
    await answer(childId, 3, { objectiveId: own, questionId: q.id });
    await answer(childId, 5, { objectiveId: own, questionId: q.id, hintShown: true });
    await answer(childId, 8, { objectiveId: own, questionId: q.id, isCorrect: false });
    expect(await read(childId)).toEqual({ practisedOn: [3, 5, 8] });
    // Only what has happened by now, and nothing from before the journey.
    expect(await read(childId, at(5))).toEqual({ practisedOn: [3, 5] });
    await answer(childId, -2, { objectiveId: own, questionId: q.id });
    expect(await read(childId)).toEqual({ practisedOn: [3, 5, 8] });
  });

  it("control: another skill of the same topic, and another child, never count", async () => {
    const { childId } = await makeFamily(db, "a@example.test");
    const b = await makeFamily(db, "b@example.test");
    await answer(childId, 3, { objectiveId: other, questionId: (await template(other)).id });
    await answer(b.childId, 3, { objectiveId: own, questionId: (await template(own)).id });
    expect(await read(childId)).toEqual({});
  });

  it("a check-up question, a read lesson and a practice test on the skill count", async () => {
    const { childId } = await makeFamily(db, "a@example.test");
    const item = await db.diagnosticItem.findFirstOrThrow({
      where: { skillId, generatorKey: { not: FORM } },
    });
    await answer(childId, 2, {
      objectiveId: item.objectiveId,
      skillId,
      diagnosticItemId: item.id,
    });
    await db.practiceSession.create({
      data: {
        learnerProfileId: childId,
        kind: "lesson",
        topicId: (await db.objective.findUniqueOrThrow({ where: { id: own } })).topicId,
        skillId,
        startedAt: at(4),
        completedAt: at(4),
      },
    });
    expect(await read(childId)).toEqual({ practisedOn: [2, 4] });
    const q = await template(own);
    const topic = await db.topic.findFirstOrThrow({
      where: { objectives: { some: { id: own } } },
      select: { id: true, subjectId: true },
    });
    await db.practiceTest.create({
      data: {
        learnerProfileId: childId,
        subjectId: topic.subjectId,
        minutes: 20,
        plan: {},
        startedAt: at(6),
        answers: {
          create: {
            questionIndex: 0,
            topicId: topic.id,
            questionId: q.id,
            shown: {},
            answerGiven: "1",
            isCorrect: false,
            marksAwarded: 0,
            answeredAt: at(6),
          },
        },
      },
    });
    expect(await read(childId)).toEqual({ practisedOn: [2, 4, 6] });
  });
});

describe("a transfer kind the child may have met", () => {
  it("the same kind, or a question whose kind is not known: no longer new", async () => {
    const a = await makeFamily(db, "a@example.test");
    const item = await db.diagnosticItem.findFirstOrThrow({
      where: { skillId, generatorKey: FORM },
    });
    await answer(a.childId, 2, {
      objectiveId: item.objectiveId,
      skillId,
      diagnosticItemId: item.id,
    });
    expect((await read(a.childId)).metForms).toEqual([FORM]);
    const b = await makeFamily(db, "b@example.test");
    await answer(b.childId, 2, { objectiveId: item.objectiveId, questionId: null });
    expect((await read(b.childId)).metForms).toEqual([FORM]);
  });

  it("the journey's own answers are not counted twice: it keeps those itself", async () => {
    const { childId } = await makeFamily(db, "a@example.test");
    const item = await db.diagnosticItem.findFirstOrThrow({
      where: { skillId, generatorKey: FORM },
    });
    const { id } = await db.skillJourney.create({
      data: {
        learnerProfileId: childId,
        skillId,
        packKey: "grade6-fractions",
        rulesVersion: "v4.3",
        poolVersion: "g6-pool-2",
        basis: "skill_gap",
        startedOn: START,
      },
    });
    const mine = { objectiveId: item.objectiveId, skillId, diagnosticItemId: item.id };
    await answer(childId, 2, { ...mine, skillJourneyId: id });
    const all = (journey: string) =>
      exposureOf(db, childId, { id: journey, skillId }, [FORM], dayOf, at(30));
    expect(await all(id)).toEqual({});
    // Control: the same answer, read for another journey, is met and is practice.
    expect(await all(JOURNEY)).toEqual({ metForms: [FORM], practisedOn: [2] });
  });

  it("control: a known different kind leaves it new", async () => {
    const { childId } = await makeFamily(db, "a@example.test");
    const q = await template(own);
    expect(q.templateKey).toBe("add-subtract-fractions");
    await answer(childId, 2, { objectiveId: own, questionId: q.id });
    expect((await read(childId)).metForms).toBeUndefined();
  });
});
