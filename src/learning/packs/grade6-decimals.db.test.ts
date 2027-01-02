/**
 * D2, Grade 6 decimals, in the database with made-up children only: the content imports as
 * draft; a demonstrated gap on DEC6-COMPARE starts a SKILL-GAP journey (no mix-up code, v4.4,
 * no step back yet) only with draft content allowed and RETEACH_V44 on, never in production; a
 * mix-up journey is refused; another family can never reach it. These tests show the rules
 * hold; they say nothing about whether real children learn.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { getConfig, resetConfigForTests } from "@/lib/config";
import { journeyCards } from "@/learning/engine/sitting";
import {
  childJourney,
  EngineOffError,
  journeyStartCheck,
  parentJourneys,
  startJourney,
} from "@/learning/engine/store";

const db = testDb();
const NOW = new Date("2027-03-01T08:00:00Z");
const DAY = 86_400_000;
const SKILL = "DEC6-COMPARE";

async function makeChild(email: string, nickname: string) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  const learner = await db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  return { parentId: parent.id, learner };
}

/** Made-up check-up answers with no mix-up: 1 of 6 right over 3 days ("needs help"). */
async function gapCheckup(learnerId: string) {
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: SKILL },
    orderBy: { createdAt: "desc" },
  });
  const items = await db.diagnosticItem.findMany({
    where: { skillId: skill.id, use: "practice" },
    orderBy: [{ category: "asc" }, { generatorKey: "asc" }],
  });
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learnerId,
      topicId: skill.topicId,
      kind: "checkup",
      completedAt: NOW,
    },
  });
  for (let k = 0; k < 6; k++) {
    const it = items[k % items.length];
    await db.attempt.create({
      data: {
        practiceSessionId: session.id,
        learnerProfileId: learnerId,
        objectiveId: it.objectiveId,
        questionIndex: k,
        shown: {},
        answerGiven: "0,25",
        isCorrect: k === 0,
        diagnosticItemId: it.id,
        skillId: skill.id,
        category: it.category,
        misconceptionCode: null,
        answeredAt: new Date(NOW.getTime() - ((k % 3) + 1) * DAY),
      },
    });
  }
  return skill;
}

const SWITCHES = ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "RETEACH_V44", "APP_ENV"] as const;
function set(on: Partial<Record<(typeof SWITCHES)[number], string>>) {
  for (const k of SWITCHES) delete process.env[k];
  Object.assign(process.env, on);
  resetConfigForTests();
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
});
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  set({ TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true", RETEACH_V44: "true" });
});
afterEach(() => set({}));
afterAll(() => db.$disconnect());

describe("D2: Grade 6 decimals skill-gap journeys", () => {
  it("imports the decimals check-up as draft content with its lessons", async () => {
    const skill = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: SKILL },
      include: { items: true, lessons: true, objectives: { include: { objective: true } } },
    });
    expect(skill.status).toBe("draft");
    expect(skill.items.length).toBe(10);
    expect(skill.items.every((i) => i.status === "draft")).toBe(true);
    expect(skill.lessons.map((l) => `${l.language}${l.explanation}`).sort()).toEqual([
      "af1",
      "af2",
      "en1",
      "en2",
    ]);
    expect(skill.objectives.map((o) => o.objective.code).sort()).toEqual([
      "G6-T2-06-02",
      "G6-T2-06-03",
      "G6-T2-06-06",
    ]);
    // A second seed changes nothing (and refuses nothing).
    await expect(seedCurriculum(db)).resolves.toMatchObject({ updated: [] });
  });

  it("a demonstrated gap starts a skill-gap journey: no mix-up, v4.4, no step back yet", async () => {
    const { learner } = await makeChild("a@example.com", "Ana");
    await gapCheckup(learner.id);
    const j = await startJourney(db, learner.id, SKILL, null, NOW);
    expect(j).toMatchObject({
      packKey: "grade6-decimals",
      poolVersion: "d2-pool-4",
      basis: "skill_gap",
      mixUp: null,
      rulesVersion: "v4.4",
      stepBackSkill: null,
    });
    // Six answers, one of them on a story: that one is read apart (stories.ts).
    expect(j.observed).toMatchObject({ skill: SKILL, state: "needs_help", right: 1, answers: 5 });
    // No mix-up journey, whatever the code.
    const mix = await journeyStartCheck(db, learner.id, SKILL, "WHOLE_NUMBER_THINKING");
    expect(mix.error).toBeInstanceOf(EngineOffError);
    expect(mix.error?.message).toMatch(/skill gaps only/);
  });

  it("is refused with RETEACH_V44 off, without draft content, and drafts in production", async () => {
    const { learner } = await makeChild("b@example.com", "Ben");
    await gapCheckup(learner.id);
    // RETEACH_V44 is off by default (FD-0069); this checks the explicit "false" too.
    set({ TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true", RETEACH_V44: "false" });
    expect((await journeyStartCheck(db, learner.id, SKILL, null)).error).toBeInstanceOf(
      EngineOffError,
    );
    set({ TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "false", RETEACH_V44: "true" });
    expect((await journeyStartCheck(db, learner.id, SKILL, null)).error).toBeInstanceOf(
      EngineOffError,
    );
    // Production: drafts stay refused; the teaching engine switch is allowed (one application,
    // founder directive, 22 December 2026); engine v4.4 is refused (FD-0069: controlled
    // synthetic testing only until #51 is resolved and the founder approves it).
    set({ APP_ENV: "production", ALLOW_DRAFT_CONTENT: "true" });
    expect(() => getConfig()).toThrow(/ALLOW_DRAFT_CONTENT/);
    set({ APP_ENV: "production", TEACHING_ENGINE: "true" });
    expect(() => getConfig(), "TEACHING_ENGINE").not.toThrow(/TEACHING_ENGINE/);
    set({ APP_ENV: "production", RETEACH_V44: "true" });
    expect(() => getConfig(), "RETEACH_V44").toThrow(/RETEACH_V44 is true in production/);
    expect(await db.skillJourney.count()).toBe(0);
  });

  it("another family can never read the journey", async () => {
    const a = await makeChild("c@example.com", "Cai");
    const b = await makeChild("d@example.com", "Dee");
    await gapCheckup(a.learner.id);
    const j = await startJourney(db, a.learner.id, SKILL, null, NOW);
    expect(await childJourney(db, b.learner.id, j.id)).toBeNull();
    expect(await childJourney(db, a.learner.id, j.id)).not.toBeNull();
    const theirs = await parentJourneys(db, b.parentId, a.learner.id).catch(() => null);
    expect(theirs === null || (Array.isArray(theirs) && theirs.length === 0)).toBe(true);
  });

  it("offers a skill-gap journey card once the check-up shows a gap", async () => {
    const { learner } = await makeChild("e@example.com", "Eli");
    const skill = await gapCheckup(learner.id);
    const cards = await journeyCards(db, learner, skill.topicId, NOW);
    expect(cards.length).toBeGreaterThan(0);
    expect(JSON.stringify(cards)).toContain(SKILL);
  });
});
