/**
 * A-PLN-1 database scenarios (#38 verification list, the parts that do not depend on #51 or on
 * activation). Made-up families only. The planner is shadow-only: these tests also prove it
 * writes nothing.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { learnerOptions, subjectsForGrade, topicsForSubject } from "@/curriculum/browse";
import { startCheckup } from "@/diagnosis/checkup";
import { createEvent } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { giveAccountConsent } from "@/lib/consent";
import { resetConfigForTests } from "@/lib/config";
import { ChildNotFoundError, createChild } from "@/lib/learners";
import { hasPracticeQuestions } from "@/practice/session";
import { tutorNextStep } from "../tutor";
import { plannerFacts } from "./facts";
import { plan } from "./plan";
import { shadowCompare } from "./shadow";
import type { Candidate } from "./types";

const db = testDb();
const NOW = new Date("2027-03-01T08:00:00Z");
const opts = { allowDraftContent: true, now: NOW };

async function family(email: string, gradeNumber = 6) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: "Ana",
    gradeNumber,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  const learner = await db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  return { parentId: parent.id, child: learner };
}

/** A topic with practice questions in a subject, from the LAST term that has one. */
async function practiceTopicIn(
  learner: Awaited<ReturnType<typeof family>>["child"],
  code: string,
  allowDraft = true,
) {
  const data = await topicsForSubject(db, code, learnerOptions(learner, allowDraft));
  for (const term of [...(data?.terms ?? [])].reverse())
    for (const t of term.topics)
      if (await hasPracticeQuestions(db, learner, t.id, allowDraft))
        return { id: t.id, term: term.number };
  return null;
}

/** A practice topic in a subject from the FIRST term that has one. */
async function firstTermTopicIn(
  learner: Awaited<ReturnType<typeof family>>["child"],
  code: string,
) {
  const data = await topicsForSubject(db, code, learnerOptions(learner, true));
  for (const term of data?.terms ?? [])
    for (const t of term.topics)
      if (await hasPracticeQuestions(db, learner, t.id, true))
        return { id: t.id, term: term.number };
  return null;
}

/** A practice topic in the first subject other than Maths that has one (made-up child). */
async function otherSubjectTopic(learner: Awaited<ReturnType<typeof family>>["child"]) {
  const { subjects } = await subjectsForGrade(db, learnerOptions(learner, true));
  for (const s of subjects) {
    if (s.code === "MATH") continue;
    const t = await practiceTopicIn(learner, s.code);
    if (t) return { ...t, subjectCode: s.code };
  }
  return null;
}

const offered = (p: ReturnType<typeof plan>) =>
  [p.primary, ...p.alternatives].filter(Boolean) as Candidate[];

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
  delete process.env.ALLOW_DRAFT_CONTENT;
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

describe("A-PLN-1 planner on the database (shadow only)", () => {
  it("a new child: a short first check-up, the same as today's tutor button", async () => {
    const { parentId, child } = await family("new@example.com");
    const r = await shadowCompare(db, parentId, child.id, opts);
    expect(r.plans.home.situation).toBe("first_login");
    expect(r.plans.home.primary).toMatchObject({ kind: "checkup", purpose: "diagnose" });
    expect(r.agreesWithTutor).toBe(true);
    expect(r.surfacesAgree).toBe(true);
  });

  it("parent marks a class topic from another subject and term: it leads the next activity", async () => {
    const { parentId, child } = await family("class@example.com");
    const topic = await otherSubjectTopic(child);
    expect(topic).not.toBeNull();
    await setClassTopic(db, child.id, topic!.id, learnerOptions(child, true));
    const p = plan(await plannerFacts(db, parentId, child.id, opts), "home");
    expect(p.primary).toMatchObject({ topicId: topic!.id, classTopic: true });
    // The Brain's own check-up is kept as a choice, not dropped.
    expect(p.alternatives.some((c) => c.kind === "checkup")).toBe(true);
    // "Back to automatic": clearing the selection restores the Brain's first step.
    await db.classTopic.deleteMany({ where: { learnerProfileId: child.id } });
    const back = plan(await plannerFacts(db, parentId, child.id, opts), "home");
    expect(back.primary).toMatchObject({ kind: "checkup" });
  });

  it("open work is not interrupted by a new class topic, and is not restarted", async () => {
    const { parentId, child } = await family("open@example.com");
    const first = await tutorNextStep(db, child, opts);
    expect((await startCheckup(db, child, (first as { topicId: string }).topicId, opts)).ok).toBe(
      true,
    );
    const topic = await otherSubjectTopic(child);
    await setClassTopic(db, child.id, topic!.id, learnerOptions(child, true));
    const p = plan(await plannerFacts(db, parentId, child.id, opts), "home");
    expect(p.primary).toMatchObject({ purpose: "resume", inProgress: true });
    expect(p.alternatives[0]).toMatchObject({ topicId: topic!.id }); // never forced
  });

  it("the child's own subject choice is answered inside that subject", async () => {
    const { parentId, child } = await family("choice@example.com");
    const p = plan(await plannerFacts(db, parentId, child.id, opts), "subject", "ENG_HL");
    expect(offered(p).every((c) => c.subjectCode === "ENG_HL")).toBe(true);
  });

  it("a recorded test with a recorded topic gives a test card; none recorded gives none", async () => {
    const { parentId, child } = await family("test@example.com");
    expect(plan(await plannerFacts(db, parentId, child.id, opts), "home").showsTestCard).toBe(
      false,
    );
    const topic = await practiceTopicIn(child, "MATH");
    await createEvent(
      db,
      parentId,
      child.id,
      {
        kind: "test",
        title: "Maths test",
        date: "2027-03-04",
        subjectCode: "MATH",
        topicIds: [topic!.id],
      },
      { allowDraftContent: true, now: NOW },
    );
    const p = plan(await plannerFacts(db, parentId, child.id, opts), "home");
    expect(p.showsTestCard).toBe(true);
    expect(offered(p)).toContainEqual(
      expect.objectContaining({
        purpose: "test_preparation",
        topicId: topic!.id,
        testDay: "2027-03-04",
      }),
    );
  });

  it("drafts off: nothing that is not approved is offered", async () => {
    const { parentId, child } = await family("drafts@example.com");
    const p = plan(
      await plannerFacts(db, parentId, child.id, { allowDraftContent: false, now: NOW }),
      "home",
    );
    expect(offered(p).every((c) => c.approved)).toBe(true);
  });

  it("follows the tutor's own topic order: the first Brain topic is the tutor's topic", async () => {
    const { parentId, child } = await family("order@example.com");
    const first = async () => (await plannerFacts(db, parentId, child.id, opts)).brain[0]?.topicId;
    const tutorTopic = async () =>
      ((await tutorNextStep(db, child, opts)) as { topicId?: string }).topicId;
    expect(await first()).toBe(await tutorTopic());
    const step = await tutorNextStep(db, child, opts);
    await startCheckup(db, child, (step as { topicId: string }).topicId, opts);
    expect(await first()).toBe(await tutorTopic());
  });

  it("another family's child is refused", async () => {
    const a = await family("a@example.com");
    const b = await family("b@example.com");
    await expect(plannerFacts(db, a.parentId, b.child.id, opts)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    await expect(shadowCompare(db, a.parentId, b.child.id, opts)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
  });

  it("the school calendar stays inactive: the holiday rule is recorded as pending", async () => {
    const { parentId, child } = await family("holiday@example.com");
    const p = plan(await plannerFacts(db, parentId, child.id, opts), "home");
    expect(p.pending).toContain("holiday_calendar_inactive");
  });

  it("shadow mode writes nothing", async () => {
    const { parentId, child } = await family("readonly@example.com");
    const count = async () => ({
      missions: await db.dailyMission.count(),
      sessions: await db.practiceSession.count(),
      attempts: await db.attempt.count(),
      journeys: await db.skillJourney.count(),
      decisions: await db.learningDecision.count(),
      audit: await db.auditLog.count(),
      studyDays: await db.studyDay.count(),
      classTopics: await db.classTopic.count(),
      mastery: await db.mastery.count(),
      stickers: await db.sticker.count(),
      profiles: await db.learnerProfile.findMany({ orderBy: { id: "asc" } }),
    });
    const before = await count();
    await shadowCompare(db, parentId, child.id, opts);
    expect(await count()).toEqual(before);
  });
});

describe("#38 verification scenarios on the database (synthetic families, shadow only)", () => {
  const facts = (parentId: string, childId: string, now = NOW) =>
    plannerFacts(db, parentId, childId, { allowDraftContent: true, now });
  const homeOf = async (parentId: string, childId: string, now = NOW) =>
    plan(await facts(parentId, childId, now), "home");

  it("a school covering earlier-term content: an early-term class topic leads later in the year", async () => {
    const { parentId, child } = await family("earlier@example.com");
    const early = await firstTermTopicIn(child, "MATH");
    const late = await practiceTopicIn(child, "MATH");
    expect(early!.term).toBeLessThan(late!.term);
    await setClassTopic(db, child.id, early!.id, learnerOptions(child, true));
    const p = await homeOf(parentId, child.id, new Date("2027-09-01T08:00:00Z"));
    expect(p.primary).toMatchObject({ topicId: early!.id, classTopic: true });
    expect(p.chosenBy).toBe("class_topic");
  });

  it("a school covering later-term content (learning ahead in the grade): the later topic leads", async () => {
    const { parentId, child } = await family("later@example.com");
    const late = await practiceTopicIn(child, "MATH");
    await setClassTopic(db, child.id, late!.id, learnerOptions(child, true));
    const p = await homeOf(parentId, child.id); // 1 March: term 1
    expect(p.primary).toMatchObject({ topicId: late!.id, classTopic: true });
  });

  it("learning ahead never reaches another grade's topics", async () => {
    const { parentId, child } = await family("ahead@example.com");
    const older = await family("older@example.com", 7);
    const g7 = await practiceTopicIn(older.child, "MATH");
    expect(await setClassTopic(db, child.id, g7!.id, learnerOptions(child, true))).toBe(false);
    const p = await homeOf(parentId, child.id);
    expect(offered(p).some((c) => c.topicId === g7!.id)).toBe(false);
  });

  it("different pacing between subjects: both class topics are offered, their order is recorded", async () => {
    const { parentId, child } = await family("pacing@example.com");
    const maths = await firstTermTopicIn(child, "MATH");
    const other = await otherSubjectTopic(child);
    await setClassTopic(db, child.id, maths!.id, learnerOptions(child, true));
    await setClassTopic(db, child.id, other!.id, learnerOptions(child, true));
    const p = await homeOf(parentId, child.id);
    const ids = offered(p)
      .filter((c) => c.classTopic)
      .map((c) => c.topicId);
    expect(ids).toEqual(expect.arrayContaining([maths!.id, other!.id]));
    expect(p.pending).toContain("between_class_topics_order");
  });

  it("a transition between terms keeps the selection", async () => {
    const { parentId, child } = await family("terms@example.com");
    const topic = await firstTermTopicIn(child, "MATH");
    await setClassTopic(db, child.id, topic!.id, learnerOptions(child, true));
    for (const now of [NOW, new Date("2027-04-20T08:00:00Z"), new Date("2027-07-25T08:00:00Z")]) {
      const f = await facts(parentId, child.id, now);
      expect(f.classTopics.MATH).toBe(topic!.id);
      expect(plan(f, "home").primary).toMatchObject({ topicId: topic!.id });
    }
  });

  it("the parent changes the class topic: the new one leads, the old one is no longer a class topic", async () => {
    const { parentId, child } = await family("change@example.com");
    const a = await firstTermTopicIn(child, "MATH");
    const b = await practiceTopicIn(child, "MATH");
    await setClassTopic(db, child.id, a!.id, learnerOptions(child, true));
    await setClassTopic(db, child.id, b!.id, learnerOptions(child, true));
    const p = await homeOf(parentId, child.id);
    expect(p.primary).toMatchObject({ topicId: b!.id, classTopic: true });
    expect(
      offered(p)
        .filter((c) => c.topicId === a!.id)
        .every((c) => !c.classTopic),
    ).toBe(true);
  });

  it("older mastery values never change the plan (the planner reads only the Brain)", async () => {
    const { parentId, child } = await family("mastery@example.com");
    const before = await homeOf(parentId, child.id);
    const objectives = await db.objective.findMany({
      where: { topicId: before.primary!.topicId },
      select: { id: true },
    });
    expect(objectives.length).toBeGreaterThan(0);
    await db.mastery.createMany({
      data: objectives.map((o) => ({
        learnerProfileId: child.id,
        objectiveId: o.id,
        level: "strong" as const,
        attemptsCount: 20,
        correctCount: 20,
      })),
    });
    expect(await homeOf(parentId, child.id)).toEqual(before);
  });

  it("return after a long absence: open work is still offered, never forced, as the tutor says", async () => {
    const { parentId, child } = await family("absence@example.com");
    const first = await tutorNextStep(db, child, opts);
    await startCheckup(db, child, (first as { topicId: string }).topicId, opts);
    const later = new Date("2027-09-01T08:00:00Z");
    const r = await shadowCompare(db, parentId, child.id, { allowDraftContent: true, now: later });
    expect(r.agreesWithTutor).toBe(true);
    expect(r.plans.home.primary).toMatchObject({ purpose: "resume", inProgress: true });
  });

  it("determinism check: one plan across surfaces with a class topic marked (screens not wired)", async () => {
    const { parentId, child } = await family("surfaces@example.com");
    const topic = await otherSubjectTopic(child);
    await setClassTopic(db, child.id, topic!.id, learnerOptions(child, true));
    const r = await shadowCompare(db, parentId, child.id, opts);
    expect(r.surfacesAgree).toBe(true);
    const primaries = (["home", "welcome", "mission"] as const).map((s) => r.plans[s].primary);
    expect(new Set(primaries.map((c) => c?.topicId)).size).toBe(1);
  });
});

describe("review fixes on the database", () => {
  it("a recorded test on a topic the tutor does not lead: the Brain is asked, nothing invented", async () => {
    const { parentId, child } = await family("testtopic@example.com");
    const tutorTopics = (await plannerFacts(db, parentId, child.id, opts)).brain.map(
      (b) => b.topicId,
    );
    const topic = await otherSubjectTopic(child);
    expect(tutorTopics).not.toContain(topic!.id);
    await createEvent(
      db,
      parentId,
      child.id,
      {
        kind: "test",
        title: "Test",
        date: "2027-03-04",
        subjectCode: topic!.subjectCode,
        topicIds: [topic!.id],
      },
      { allowDraftContent: true, now: NOW },
    );
    const p = plan(await plannerFacts(db, parentId, child.id, opts), "home");
    expect(p.showsTestCard).toBe(true);
    expect(p.pending).toContain("test_topic_not_led");
  });

  it("the shadow reads the stored mission the child sees, and gives a reason for any difference", async () => {
    const { parentId, child } = await family("stored@example.com");
    const before = await shadowCompare(db, parentId, child.id, opts);
    expect(["built", "none"]).toContain(before.missionSource);
    // The reason for a difference is pinned in review-fixes.test.ts (differenceFrom).
    const topic = await practiceTopicIn(child, "MATH");
    await db.dailyMission.create({
      data: {
        learnerProfileId: child.id,
        day: new Date("2027-03-01T00:00:00Z"),
        steps: [
          { kind: "study", topic: { id: "done" }, swaps: 0, swappedAway: [], doneBy: "book" },
          { kind: "remember", topic: { id: topic!.id }, swaps: 0, swappedAway: [], doneBy: null },
        ],
      },
    });
    const after = await shadowCompare(db, parentId, child.id, opts);
    expect(after.missionSource).toBe("stored");
    expect(after.mission).toEqual({ kind: "remember", topicId: topic!.id });
  });
});
