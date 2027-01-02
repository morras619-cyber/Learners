/**
 * D3, Grade 7 calculations, in the database with made-up children only: the content imports as
 * draft; a Grade 7 learner sees the check-up and can start it; a demonstrated gap on OPS7-ORDER
 * starts a SKILL-GAP journey (no mix-up code, v4.4, no step back) only with draft content
 * allowed and RETEACH_V44 on; the two lessons (A, then B "another way") open in English and
 * Afrikaans; another family can never reach it. These tests show the
 * rules hold; they say nothing about whether real children learn.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { resetConfigForTests } from "@/lib/config";
import { seededRng } from "@/practice/numbers";
import { checkupTopicIds, dxView, lessonFor, startCheckup } from "@/diagnosis/checkup";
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
const SKILL = "OPS7-ORDER";

async function makeChild(email: string, nickname: string, gradeNumber = 7, language = "en") {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  await db.learnerProfile.update({ where: { id: child.id }, data: { language } });
  const learner = await db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  return { parentId: parent.id, learner };
}

/** Made-up check-up answers with no mix-up: 1 of 6 right over 3 days ("needs help"). */
async function gapCheckup(learnerId: string) {
  const skill = await db.diagnosticSkill.findFirstOrThrow({ where: { code: SKILL } });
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
        answerGiven: "96",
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

describe("D3: Grade 7 calculations skill-gap journeys", () => {
  it("imports the check-up as draft content with its lessons", async () => {
    const skill = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: SKILL },
      include: { items: true, lessons: true, topic: true },
    });
    expect(skill.topic.code).toBe("G7-T1-01");
    expect(skill.status).toBe("draft");
    expect(skill.items.length).toBe(7);
    expect(skill.items.every((i) => i.status === "draft")).toBe(true);
    expect(skill.lessons.map((l) => `${l.language}${l.explanation}`).sort()).toEqual([
      "af1",
      "af2",
      "en1",
      "en2",
    ]);
    await expect(seedCurriculum(db)).resolves.toMatchObject({ updated: [] });
  });

  it("a Grade 7 learner sees the check-up and can start it; other grades do not", async () => {
    const { learner } = await makeChild("g7@example.com", "Gugu");
    const topic = await db.topic.findFirstOrThrow({
      where: { code: "G7-T1-01", diagnosticSkills: { some: {} } },
    });
    expect(await checkupTopicIds(db, learner, true)).toContain(topic.id);
    expect(await checkupTopicIds(db, learner, false)).not.toContain(topic.id);
    const started = await startCheckup(db, learner, topic.id, {
      allowDraftContent: true,
      now: NOW,
      rng: seededRng(5),
    });
    expect(started.ok).toBe(true);
    const view = await dxView(db, learner.id, (started as { sessionId: string }).sessionId);
    expect(JSON.stringify(view)).toMatch(/Work out|same as|R\d+/);
    const g6 = await makeChild("g6@example.com", "Sizwe", 6);
    expect(await checkupTopicIds(db, g6.learner, true)).not.toContain(topic.id);
  });

  it("a demonstrated gap starts a skill-gap journey: no mix-up, v4.4, no step back", async () => {
    const { learner } = await makeChild("a@example.com", "Ana");
    await gapCheckup(learner.id);
    const j = await startJourney(db, learner.id, SKILL, null, NOW);
    expect(j).toMatchObject({
      packKey: "grade7-operations",
      poolVersion: "d3-pool-1",
      basis: "skill_gap",
      mixUp: null,
      rulesVersion: "v4.4",
      stepBackSkill: null,
    });
    expect(j.observed).toMatchObject({ skill: SKILL, state: "needs_help", right: 1, answers: 6 });
    const mix = await journeyStartCheck(db, learner.id, SKILL, "WRONG_OPERATION");
    expect(mix.error).toBeInstanceOf(EngineOffError);
  });

  it("is refused with RETEACH_V44 off or without draft content", async () => {
    const { learner } = await makeChild("b@example.com", "Ben");
    await gapCheckup(learner.id);
    // RETEACH_V44 is on by default (founder directive, 22 December 2026); "false" is the kill switch.
    set({ TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true", RETEACH_V44: "false" });
    expect((await journeyStartCheck(db, learner.id, SKILL, null)).error).toBeInstanceOf(
      EngineOffError,
    );
    set({ TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "false", RETEACH_V44: "true" });
    expect((await journeyStartCheck(db, learner.id, SKILL, null)).error).toBeInstanceOf(
      EngineOffError,
    );
    expect(await db.skillJourney.count()).toBe(0);
  });

  it("lesson A (packets as dots), then B another way (terms in a table), in the learner's language", async () => {
    const { learner } = await makeChild("c@example.com", "Cai", 7, "af");
    const skill = await db.diagnosticSkill.findFirstOrThrow({ where: { code: SKILL } });
    const a = await lessonFor(db, learner, skill.id, true, 1);
    const b = await lessonFor(db, learner, skill.id, true, 2);
    expect(a).toMatchObject({
      explanation: 1,
      hasOtherWay: true,
      english: false,
      showsDraft: true,
    });
    expect(b).toMatchObject({ explanation: 2, english: false });
    expect(a!.steps[0].visual).toMatchObject({ kind: "dots", rows: 6, cols: 4 });
    // B's own picture, in the learner's language: each term boxed, then one number (B4).
    expect(b!.steps.every((s) => s.visual?.kind === "table")).toBe(true);
    expect(b!.steps[0].visual).toMatchObject({ top: "Terme", bottom: "Getal" });
    expect(b!.steps.map((s) => s.text).join(" ")).toMatch(/terme/);
  });

  it("offers a journey card once the check-up shows a gap; another family never sees it", async () => {
    const a = await makeChild("d@example.com", "Dee");
    const b = await makeChild("e@example.com", "Eli");
    const skill = await gapCheckup(a.learner.id);
    const cards = await journeyCards(db, a.learner, skill.topicId, NOW);
    expect(JSON.stringify(cards)).toContain(SKILL);
    const j = await startJourney(db, a.learner.id, SKILL, null, NOW);
    expect(await childJourney(db, b.learner.id, j.id)).toBeNull();
    expect(await childJourney(db, a.learner.id, j.id)).not.toBeNull();
    const theirs = await parentJourneys(db, b.parentId, a.learner.id).catch(() => null);
    expect(theirs === null || (Array.isArray(theirs) && theirs.length === 0)).toBe(true);
  });
});
