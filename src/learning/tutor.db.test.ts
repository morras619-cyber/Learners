/**
 * The tutor's next step (founder direction, 18 December 2026), with made-up children at
 * different stages: a child we have not seen gets a short first check-up; a difficulty the
 * evidence supports gets teaching; a journey under way carries on; with the teaching engine off
 * the planned steps lead; a child the tutor does not lead yet gets no button. Mastery values are
 * never read.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { resetConfigForTests } from "@/lib/config";
import { startCheckup, type Learner } from "@/diagnosis/checkup";
import { mixUpBlocked, mixUpKinds } from "@/learning/packs/grade6-fractions";
import checkKinds from "../../data/engine/grade6-fractions-check-kinds.json";
import {
  finishJourneyLesson,
  sittingView,
  startSkillSitting,
  submitJourneyAnswer,
  submitJourneyHelp,
} from "./engine/sitting";
import { tutorNextStep } from "./tutor";

const db = testDb();
const NOW = new Date("2027-03-01T08:00:00Z");
const at = (day: number) => new Date(NOW.getTime() + day * 86_400_000);
const CODE = Object.keys(checkKinds.mixUps).filter((c) => mixUpBlocked(c) === null)[0];
const opts = { allowDraftContent: true, now: NOW };

async function makeChild(email: string, gradeNumber = 6): Promise<Learner> {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: "Ana",
    gradeNumber,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
}

/** Made-up check-up answers that make CODE "likely" (3 times, 2 days, 3 kinds). */
async function likelyMixUp(learnerId: string, days: number[] = [-3, -3, -2]) {
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: mixUpKinds(CODE).kinds[0].skill },
    orderBy: { createdAt: "desc" },
  });
  const items = await db.diagnosticItem.findMany({
    where: { skillId: skill.id },
    orderBy: { generatorKey: "asc" },
  });
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learnerId,
      topicId: skill.topicId,
      kind: "checkup",
      completedAt: at(-2),
    },
  });
  for (const [k, day] of days.entries())
    await db.attempt.create({
      data: {
        practiceSessionId: session.id,
        learnerProfileId: learnerId,
        objectiveId: items[k % items.length].objectiveId,
        questionIndex: k,
        shown: {},
        answerGiven: "1",
        isCorrect: false,
        diagnosticItemId: items[k % items.length].id,
        skillId: skill.id,
        category: items[k % items.length].category,
        misconceptionCode: CODE,
        answeredAt: at(day),
      },
    });
  return skill;
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
});
beforeEach(async () => {
  process.env.ALLOW_DRAFT_CONTENT = "true";
  resetConfigForTests();
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterEach(() => {
  delete process.env.TEACHING_ENGINE;
  delete process.env.ALLOW_DRAFT_CONTENT;
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

describe("the tutor's next step", () => {
  it("a child we have not seen: a short first check-up (discover), not a long test", async () => {
    const kid = await makeChild("new@example.com");
    expect(await tutorNextStep(db, kid, opts)).toMatchObject({
      kind: "checkup",
      resume: false,
      why: "discover",
    });
  });

  it("an unfinished check-up carries on", async () => {
    const kid = await makeChild("half@example.com");
    const next = await tutorNextStep(db, kid, opts);
    const r = await startCheckup(db, kid, (next as { topicId: string }).topicId, {
      allowDraftContent: true,
      now: NOW,
    });
    expect(r.ok).toBe(true);
    expect(await tutorNextStep(db, kid, opts)).toMatchObject({
      kind: "checkup",
      resume: true,
      why: "carry_on",
    });
  });

  it("a difficulty the evidence supports: teaching comes first, then the journey carries on", async () => {
    const kid = await makeChild("mixup@example.com");
    const skill = await likelyMixUp(kid.id);
    expect(await tutorNextStep(db, kid, opts)).toMatchObject({
      kind: "journey",
      skillId: skill.id,
      why: "teach",
    });
    const started = await startSkillSitting(db, kid, skill.id, NOW);
    expect(started.ok).toBe(true);
    expect(await tutorNextStep(db, kid, opts)).toMatchObject({
      kind: "journey",
      skillId: skill.id,
      why: "carry_on",
    });
  });

  it("after today's teaching sitting, practice with help comes next (never a mark, never another test first)", async () => {
    const kid = await makeChild("taught@example.com");
    const skill = await likelyMixUp(kid.id);
    const r = await startSkillSitting(db, kid, skill.id, NOW);
    if (!r.ok) throw new Error("no sitting");
    // The whole sitting, every question answered wrongly (help ended with "Show me the answer").
    for (let guard = 0; guard < 100; guard++) {
      const v = (await sittingView(db, kid.id, r.sessionId))!;
      if (v.completed) break;
      if (v.lesson) await finishJourneyLesson(db, kid, r.sessionId, v.lesson, NOW);
      else if (v.help)
        await submitJourneyHelp(
          db,
          kid,
          { sessionId: r.sessionId, index: v.index, step: v.help.step, gaveUp: true },
          NOW,
        );
      else
        await submitJourneyAnswer(
          db,
          kid,
          { sessionId: r.sessionId, index: v.index, answer: "", notSure: true },
          NOW,
        );
    }
    expect((await sittingView(db, kid.id, r.sessionId))!.completed).toBe(true);
    expect(await tutorNextStep(db, kid, opts)).toMatchObject({
      kind: "practice",
      skillId: skill.id,
      why: "until",
    });
  });

  it("with the teaching engine off, the check-up's planned steps lead (the lesson first)", async () => {
    process.env.TEACHING_ENGINE = "false";
    resetConfigForTests();
    const kid = await makeChild("steps@example.com");
    // Enough evidence for a plan (at least 5 answers over 2 days); 3 answers is "not sure yet".
    await likelyMixUp(kid.id, [-3, -3, -3, -2, -2, -2]);
    // P0.1: first a short look back at the earlier skills this one builds on (never seen yet).
    const first = await tutorNextStep(db, kid, opts);
    expect(first).toMatchObject({ kind: "checkup", why: "look_back" });
    const focus = first.kind === "checkup" && first.why === "look_back" ? first.skillIds : [];
    expect(focus.length).toBeGreaterThan(0);
    // The look-back check-up asks only about those skills...
    const topicId = first.kind === "checkup" ? first.topicId : "";
    const r = await startCheckup(db, kid, topicId, { ...opts, focus });
    expect(r.ok).toBe(true);
    const session = await db.practiceSession.findUniqueOrThrow({
      where: { id: r.ok ? r.sessionId : "" },
    });
    const items = (session.plan as { items: { skillId: string }[] }).items;
    expect(new Set(items.map((i) => i.skillId))).toEqual(new Set(focus));
    // ...and once today's check-up is done, the lesson leads.
    await db.practiceSession.update({ where: { id: session.id }, data: { completedAt: NOW } });
    const next = await tutorNextStep(db, kid, opts);
    expect(next.kind).toBe("step");
    expect(next).toMatchObject({ step: "lesson" });
  });

  it("two made-up children with different evidence get different next steps", async () => {
    const fresh = await makeChild("a@example.com");
    const stuck = await makeChild("b@example.com");
    await likelyMixUp(stuck.id);
    const [a, b] = await Promise.all([
      tutorNextStep(db, fresh, opts),
      tutorNextStep(db, stuck, opts),
    ]);
    expect(a.kind).toBe("checkup");
    expect(b.kind).toBe("journey");
  });

  it("stale mastery values cannot steer it: a 'strong' row changes nothing", async () => {
    const kid = await makeChild("stale@example.com");
    const objective = await db.objective.findFirstOrThrow({
      where: { diagnosticItems: { some: {} } },
    });
    await db.mastery.create({
      data: {
        learnerProfileId: kid.id,
        objectiveId: objective.id,
        attemptsCount: 40,
        correctCount: 40,
        sessionsCount: 5,
        level: "strong",
      },
    });
    expect(await tutorNextStep(db, kid, opts)).toMatchObject({ kind: "checkup", why: "discover" });
  });

  it("a child the tutor does not lead yet (no check-up they may see) gets no button", async () => {
    // Grade 4 has only a draft journey (G4-T1-03, 22 December 2026): no button where draft
    // content is not shown; where it is, its first check-up.
    const kid = await makeChild("g4@example.com", 4);
    expect(await tutorNextStep(db, kid, { ...opts, allowDraftContent: false })).toEqual({
      kind: "none",
    });
    expect(await tutorNextStep(db, kid, opts)).toMatchObject({ kind: "checkup", why: "discover" });
  });
});
