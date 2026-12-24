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
