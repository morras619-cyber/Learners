/**
 * Engine v4.3, the default (FD-0069), with drafts off, as a paying family would see it. The
 * configuration is the real one (no mock): only TEACHING_ENGINE and ALLOW_DRAFT_CONTENT=false are
 * set, so the engine version is whatever the default is, and the first test checks it is v4.3.
 *
 *   - Mix-up journeys need an approved lesson B (FD-0067 correction b).
 *   - Founder, 23 December 2026: v4.3 offers only mix-up teaching until #51. A skill gap is never
 *     recorded as a mix-up, and teaching that was refused is never counted as delivered.
 *
 * Simulated children only: nothing here is evidence that the app helps real children learn.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { getConfig, resetConfigForTests } from "@/lib/config";
import { checkupMixUps } from "@/diagnosis/report";
import { versionOf } from "@/learning/engine-regression/standard";
import { syntheticChildren, type Child } from "../../../scripts/test-environment/synthetic-child";
import { parentHeadsUps, startSkillSitting } from "./sitting";
import { EngineOffError, journeyStartCheck, parentJourneys } from "./store";
import { approveTopicOf, checkupAnswers, makeFamily, skillRow } from "./__fixtures__/journeys";

const db = testDb();
const NOW = new Date("2027-03-01T08:00:00Z");

beforeAll(async () => {
  Object.assign(process.env, { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "false" });
  delete process.env.RETEACH_V44;
  delete process.env.TEACHING_V45;
  resetConfigForTests();
  await resetDb(db);
  await seedCurriculum(db);
  await approveTopicOf(db, "FR6-ADDSUB");
});
afterAll(async () => {
  delete process.env.TEACHING_ENGINE;
  delete process.env.ALLOW_DRAFT_CONTENT;
  resetConfigForTests();
  await db.$disconnect();
});

describe("engine v4.3 (the default), drafts off", () => {
  it("is the configuration under test: v4.3, drafts off, teaching engine on", () => {
    const c = getConfig();
    expect(versionOf(c)).toBe("v4.3");
    expect(c.allowDraftContent).toBe(false);
    expect(c.teachingEngine).toBe(true);
  });

  it("a likely mix-up whose lesson B is draft is refused, naming lesson B, and no journey is made", async () => {
    const { learner } = await makeFamily(db, "lesson-b@example.com");
    const skill = await checkupAnswers(db, learner.id, "FR6-ADDSUB", NOW, {
      answers: 6,
      right: 0,
      days: 3,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    // It happened: everything approved, the same mix-up journey may start.
    const ok = await journeyStartCheck(db, learner.id, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS");
    expect(ok.error?.message ?? null).toBeNull();
    expect(ok.ok).toBe(true);
    const lessonB = await db.skillLesson.findMany({
      where: { skillId: skill.id, explanation: 2 },
    });
    expect(lessonB.length, "the skill has a lesson B to set to draft").toBeGreaterThan(0);
    await db.skillLesson.updateMany({
      where: { skillId: skill.id, explanation: 2 },
      data: { status: "draft" },
    });
    try {
      const no = await journeyStartCheck(db, learner.id, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS");
      expect(no.ok).toBe(false);
      expect(no.error).toBeInstanceOf(EngineOffError);
      expect(no.error?.message).toMatch(/Lesson B/);
      // Starting from the card makes no journey either.
      await startSkillSitting(db, learner, skill.id, NOW);
      expect(await db.skillJourney.count({ where: { learnerProfileId: learner.id } })).toBe(0);
    } finally {
      await db.skillLesson.updateMany({
        where: { skillId: skill.id, explanation: 2 },
        data: { status: "approved" },
      });
    }
  });

  it("a skill gap is never recorded as a mix-up, and the refused skill-gap journey is never counted as teaching", async () => {
    const { parentId, childId, learner } = await makeFamily(db, "gap@example.com");
    // A demonstrated gap with no mix-up: 1 of 6 right over 3 days.
    const skill = await checkupAnswers(db, learner.id, "FR6-COMPARE", NOW, {
      answers: 6,
      right: 1,
      days: 3,
    });
    // Not misclassified: the check-up finds no likely mix-up on the skill.
    const likely = (await checkupMixUps(db, learner.id, skill.topicId)).filter(
      (f) => f.status === "likely",
    );
    expect(likely).toEqual([]);
    // Refused under v4.3, with the reason (founder, 23 December 2026, until #51).
    const gap = await journeyStartCheck(db, learner.id, "FR6-COMPARE", null);
    expect(gap.ok).toBe(false);
    expect(gap.error).toBeInstanceOf(EngineOffError);
    expect(gap.error?.message).toMatch(/skill-gap teaching needs engine v4\.4/);
    // The child taps the journey anyway, through the driver the standard uses.
    const { act } = syntheticChildren(db, NOW, { allowDraftContent: false });
    const c: Child = {
      name: "gap",
      gap: {},
      learner,
      taught: new Set(),
      headsUp: new Set(),
      newPictures: new Set(),
      withHelp: new Set(),
      log: [],
      parentId,
    };
    const line = await act(
      c,
      { kind: "journey", topicId: skill.topicId, skillId: skill.id, why: "teach" },
      NOW,
    );
    expect(line).toMatch(/refused/);
    // Nothing is recorded or counted as delivered teaching.
    expect([...c.taught], "taught flag").toEqual([]);
    const where = { learnerProfileId: learner.id };
    expect(await db.skillJourney.count({ where }), "journeys").toBe(0);
    expect(await db.learningDecision.count({ where }), "decisions").toBe(0);
    expect(
      await db.practiceSession.count({ where: { ...where, kind: { not: "checkup" } } }),
      "lesson or teaching sessions",
    ).toBe(0);
    expect(
      await db.attempt.count({
        where: { ...where, practiceSession: { kind: { not: "checkup" } } },
      }),
      "answers outside the check-up",
    ).toBe(0);
    // The parent is told nothing about teaching that never happened.
    expect(await parentJourneys(db, parentId, childId)).toEqual([]);
    expect(await parentHeadsUps(db, parentId, childId)).toEqual([]);
  });

  it("another family cannot read this child's journeys or heads-ups", async () => {
    const mine = await makeFamily(db, "own@example.com");
    const other = await makeFamily(db, "other@example.com", "Ayo");
    await checkupAnswers(db, mine.learner.id, "FR6-ADDSUB", NOW, {
      answers: 6,
      right: 0,
      days: 3,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    const skill = await skillRow(db, "FR6-ADDSUB");
    const r = await startSkillSitting(db, mine.learner, skill.id, NOW);
    expect(r.ok).toBe(true);
    expect((await parentJourneys(db, mine.parentId, mine.childId)).length).toBeGreaterThan(0);
    await expect(parentJourneys(db, other.parentId, mine.childId)).rejects.toThrow();
    await expect(parentHeadsUps(db, other.parentId, mine.childId)).rejects.toThrow();
  });
});
