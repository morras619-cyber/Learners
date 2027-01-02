/**
 * "Ready for the test" (Stage 47) with the database: the parent's card per topic, the
 * "Where are we?" check (offered in good time, no score for the child, it shapes the plan),
 * the dress rehearsal two days before, and another family can see none of it.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { MIX_UP_MIN } from "@/evidence/mix-up-came-back";
import { createEvent } from "@/lib/calendar";
import { giveAccountConsent } from "@/lib/consent";
import { createChild, getChild } from "@/lib/learners";
import { planFor } from "@/lib/study";
import {
  checkOffer,
  scriptedTestAnswer,
  startPracticeTest,
  submitTestAnswer,
  testResult,
  testView,
} from "./practice-test";
import { helpTonight, nationalMistakes } from "./help-tonight";
import { readyForTest, ReadyNotFoundError, upcomingReady } from "./ready";

const db = testDb();
const NOW = new Date("2027-03-01T10:00:00Z"); // Monday 1 March
const opts = { allowDraftContent: true, now: NOW };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
});
afterAll(() => db.$disconnect());

async function family(email: string, grade = 5) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: grade,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return { parentId: parent.id, child: await getChild(db, parent.id, c.id) };
}

const mathsTopics = (grade = 5, take = 2) =>
  db.topic.findMany({
    where: { subject: { code: "MATH" }, grade: { number: grade }, kind: "topic" },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    take,
  });

async function addTest(parentId: string, childId: string, topicIds: string[], date = "2027-03-12") {
  await createEvent(
    db,
    parentId,
    childId,
    { kind: "test", title: "Maths test", date, subjectCode: "MATH", topicIds },
    opts,
  );
  return db.calendarEvent.findFirstOrThrow({
    where: { learnerProfileId: childId },
    orderBy: { createdAt: "desc" },
  });
}

/** Mastery for every objective of a topic, as the practice rules would have stored it. */
async function mastery(
  learnerId: string,
  topicId: string,
  data: {
    level: "getting_started" | "building_confidence" | "strong";
    needsPractice?: boolean;
    sessions: number;
  },
) {
  const objectives = await db.objective.findMany({ where: { topicId }, select: { id: true } });
  for (const o of objectives) {
    await db.mastery.create({
      data: {
        learnerProfileId: learnerId,
        objectiveId: o.id,
        level: data.level,
        needsPractice: data.needsPractice ?? false,
        sessionsCount: data.sessions,
        attemptsCount: data.sessions * 5,
        correctCount: data.sessions * 3,
      },
    });
  }
}

/** Answer a whole test: right on `rightTopic`, wrong elsewhere (or all right / all wrong). */
async function take(learnerId: string, testId: string, right: (topicId: string) => boolean) {
  const view = (await testView(db, learnerId, testId))!;
  const t = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
  const items = (t.plan as unknown as { items: { topicId: string }[] }).items;
  for (let i = 0; i < view.total; i++) {
    const answer = await scriptedTestAnswer(db, testId, i, right(items[i].topicId));
    const r = await submitTestAnswer(db, learnerId, { testId, index: i, answer }, NOW);
    expect(r.ok).toBe(true);
  }
}

describe("the parent's card", () => {
  it("shows every topic with the cautious words, and the plan's sentence", async () => {
    const { parentId, child } = await family("a@example.com");
    const [a, b] = await mathsTopics();
    const event = await addTest(parentId, child.id, [a.id, b.id]);

    let ready = await readyForTest(db, parentId, event.id, opts);
    expect(ready.card!.topics.map((t) => t.readiness)).toEqual(["not_started", "not_started"]);
    expect(ready.card!.rehearsal).toBe("2027-03-10"); // Wednesday, two days before Friday
    expect(ready.card!.sentence).toMatch(/the dress rehearsal is on Wednesday 10 March\.$/);

    await mastery(child.id, a.id, { level: "getting_started", needsPractice: true, sessions: 2 });
    await mastery(child.id, b.id, { level: "strong", sessions: 3 });
    ready = await readyForTest(db, parentId, event.id, opts);
    expect(ready.card!.topics.map((t) => [t.id, t.readiness])).toEqual([
      [a.id, "needs_work"],
      [b.id, "ready"],
    ]);
    expect(ready.card!.ready).toBe(1);
    expect(ready.card!.sentence).toMatch(
      /needs more work: \d+ more short sessions? (is|are) planned before Friday/,
    );
  });

  it("never says 'needs more work' after one session", async () => {
    const { parentId, child } = await family("a@example.com");
    const [a] = await mathsTopics(5, 1);
    const event = await addTest(parentId, child.id, [a.id]);
    await mastery(child.id, a.id, { level: "getting_started", needsPractice: true, sessions: 1 });
    const ready = await readyForTest(db, parentId, event.id, opts);
    expect(ready.card!.topics[0].readiness).toBe("too_early");
  });

  it("lists the tests of the next two weeks on the home page, nearest first", async () => {
    const { parentId, child } = await family("a@example.com");
    const [a] = await mathsTopics(5, 1);
    await addTest(parentId, child.id, [a.id], "2027-03-12");
    await addTest(parentId, child.id, [a.id], "2027-03-05");
    await addTest(parentId, child.id, [a.id], "2027-04-30"); // too far for the home page
    const { cards } = await upcomingReady(db, parentId, opts);
    expect(cards.map((c) => c.day)).toEqual(["2027-03-05", "2027-03-12"]);
  });

  it("another family's parent cannot see a child's card", async () => {
    const { parentId, child } = await family("a@example.com");
    const nosy = await family("nosy@example.com");
    const [a] = await mathsTopics(5, 1);
    const event = await addTest(parentId, child.id, [a.id]);
    await expect(readyForTest(db, nosy.parentId, event.id, opts)).rejects.toThrow(
      ReadyNotFoundError,
    );
    await expect(readyForTest(db, parentId, "not-a-uuid", opts)).rejects.toThrow(
      ReadyNotFoundError,
    );
    expect((await upcomingReady(db, nosy.parentId, opts)).cards).toEqual([]);
  });
});

describe("the Where are we? check", () => {
  it("is offered in good time, is short, shows no score and shapes the plan", async () => {
    const { parentId, child } = await family("a@example.com");
    const [a, b] = await mathsTopics();
    const event = await addTest(parentId, child.id, [a.id, b.id]);
    expect(await checkOffer(db, child, event.id, opts)).toEqual({ continueId: null });

    const id = (await startPracticeTest(db, child, event.id, { ...opts, kind: "check" }))!;
    const view = (await testView(db, child.id, id))!;
    expect(view.kind).toBe("check");
    expect(view.total).toBe(10);
    // Started but not finished: the child carries on with the same check.
    expect(await checkOffer(db, child, event.id, opts)).toEqual({ continueId: id });

    await take(child.id, id, (topicId) => topicId === b.id); // topic a goes poorly
    expect((await testResult(db, child.id, id))!.kind).toBe("check");
    expect(await checkOffer(db, child, event.id, opts)).toBeNull(); // done once

    const data = await planFor(db, child, { ...opts, forParent: true });
    const test = data.tests.find((t) => t.eventId === event.id)!;
    expect(test.topics.find((t) => t.id === a.id)!.checkLow).toBe(true);
    expect(test.topics.find((t) => t.id === b.id)!.checkLow).toBeUndefined();
    const study = data.plan.filter((d) => d.kind === "study").flatMap((d) => d.topics);
    expect(study[0].id).toBe(a.id);
    expect(study.filter((t) => t.id === a.id).length).toBeGreaterThan(
      study.filter((t) => t.id === b.id).length,
    );

    // The parent sees the check's marks, and it never makes a topic "needs more work".
    const ready = await readyForTest(db, parentId, event.id, opts);
    expect(ready.card!.check).toMatchObject({ of: 10 });
    expect(ready.card!.topics.every((t) => t.readiness === "not_started")).toBe(true);
  });

  it("is shorter for Grades 1-3", async () => {
    const { parentId, child } = await family("a@example.com", 2);
    const [a, b] = await mathsTopics(2);
    const event = await addTest(parentId, child.id, [a.id, b.id]);
    const id = (await startPracticeTest(db, child, event.id, { ...opts, kind: "check" }))!;
    expect((await testView(db, child.id, id))!.total).toBe(6);
  });

  it("is not offered for a test added late, or close to the test", async () => {
    const { parentId, child } = await family("a@example.com");
    const [a] = await mathsTopics(5, 1);
    const late = await addTest(parentId, child.id, [a.id], "2027-03-05");
    await db.calendarEvent.update({
      where: { id: late.id },
      data: { createdAt: new Date("2027-03-01T08:00:00Z") }, // 4 days before
    });
    expect(await checkOffer(db, child, late.id, opts)).toBeNull();
    const soon = await addTest(parentId, child.id, [a.id], "2027-03-03");
    expect(await checkOffer(db, child, soon.id, opts)).toBeNull(); // 2 days away
  });

  it("another child cannot start or see a check for this test", async () => {
    const { parentId, child } = await family("a@example.com");
    const other = await family("b@example.com");
    const [a] = await mathsTopics(5, 1);
    const event = await addTest(parentId, child.id, [a.id]);
    expect(await checkOffer(db, other.child, event.id, opts)).toBeNull();
    expect(
      await startPracticeTest(db, other.child, event.id, { ...opts, kind: "check" }),
    ).toBeNull();
    const id = (await startPracticeTest(db, child, event.id, { ...opts, kind: "check" }))!;
    expect(await testView(db, other.child.id, id)).toBeNull();
  });

  it("the dress rehearsal is compared only with earlier dress rehearsals", async () => {
    const { parentId, child } = await family("a@example.com");
    const [a] = await mathsTopics(5, 1);
    const event = await addTest(parentId, child.id, [a.id]);
    const check = (await startPracticeTest(db, child, event.id, { ...opts, kind: "check" }))!;
    await take(child.id, check, () => true);
    const full = (await startPracticeTest(db, child, event.id, opts))!;
    await take(child.id, full, () => false);
    const r = (await testResult(db, child.id, full))!;
    expect(r.kind).toBe("full");
    expect(r.previous).toBeNull();
    const ready = await readyForTest(db, parentId, event.id, opts);
    expect(ready.card!.dressRehearsal).toMatchObject({ got: 0 });
  });
});

describe("Help tonight", () => {
  it("gives two maths questions with answers the code worked out, for the topic needing work", async () => {
    const { parentId, child } = await family("a@example.com");
    const [a, b] = await mathsTopics();
    const event = await addTest(parentId, child.id, [a.id, b.id]);
    await mastery(child.id, b.id, { level: "getting_started", needsPractice: true, sessions: 2 });
    const { help } = await readyForTest(db, parentId, event.id, opts);
    expect(help!.topic.id).toBe(b.id);
    expect(help!.questions).toHaveLength(2);
    for (const q of help!.questions) {
      expect(q.question.length).toBeGreaterThan(5);
      expect(q.answer).not.toBe("");
    }
    // The same questions all evening.
    expect((await readyForTest(db, parentId, event.id, opts)).help).toEqual(help);
  });

  /** A finished practice round with wrong answers showing one mix-up `times` times. */
  async function mixUps(learnerId: string, topicId: string, code: string, times: number) {
    const q = await db.question.findFirstOrThrow({
      where: {
        objective: { topicId },
        source: "authored",
        content: { path: ["mixUpText", code], not: "null" as never },
      },
    });
    const session = await db.practiceSession.create({
      data: {
        ...{ learnerProfileId: learnerId, topicId, completedAt: NOW, questionCount: times },
        // As the app keeps a round: with its help recorded, or nobody knows whether it was alone.
        plan: { allowDraft: true },
      },
    });
    for (let i = 0; i < times; i++) {
      await db.attempt.create({
        data: {
          practiceSessionId: session.id,
          learnerProfileId: learnerId,
          objectiveId: q.objectiveId,
          questionId: q.id,
          questionIndex: i,
          // Another question each time: the same one again is no second sighting.
          shown: { prompt: `Question ${session.id}-${i}` },
          answerGiven: "b",
          isCorrect: false,
          misconceptionCode: code,
          answeredAt: NOW,
        },
      });
    }
    return q;
  }

  it("names the child's own mix-up only after it happened twice, else a national pattern", async () => {
    const { parentId, child } = await family("a@example.com");
    const topic = await db.topic.findFirstOrThrow({
      where: {
        subject: { code: "ENGHL" },
        grade: { number: 5 },
        kind: "topic",
        objectives: {
          some: {
            questions: {
              some: { content: { path: ["mixUpText", "TENSE_MIXED"], not: "null" as never } },
            },
          },
        },
      },
    });
    const learner = { ...child, homeLanguage: "en" };
    const help = () => helpTonight(db, learner, topic, "ENGHL", opts);

    await mixUps(child.id, topic.id, "TENSE_MIXED", 1);
    let h = await help();
    // One answer is never enough: the note falls back to the national pattern.
    expect(h.watchOut?.kind).toBe("national");
    expect(nationalMistakes().areas.map((x) => x.en)).toContain(h.watchOut!.text);
    // The question answered wrongly comes first at supper.
    expect(h.questions).toHaveLength(2);

    // A second time, in another round: now it came back.
    await mixUps(child.id, topic.id, "TENSE_MIXED", MIX_UP_MIN - 1);
    h = await help();
    expect(h.watchOut?.kind).toBe("own");
    void parentId;
  });

  it("never names a label about the person, also not one an older answer kept (FD-0124)", async () => {
    const { child } = await family("a@example.com");
    const q = await db.question.findFirstOrThrow({
      where: { content: { path: ["mixUpText", "LS_SEXISM_FAIR"], not: "null" as never } },
      select: { objective: { select: { topic: true } } },
    });
    const topic = q.objective.topic;
    // Often enough and in two rounds, so that only the label itself keeps it out.
    for (let round = 0; round < 2; round++) await mixUps(child.id, topic.id, "LS_SEXISM_FAIR", 2);
    const h = await helpTonight(db, child, topic, "LS", opts);
    expect(h.watchOut?.kind).not.toBe("own");
  });

  it("every national pattern names a mix-up code that questions in the app use", async () => {
    const n = nationalMistakes();
    for (const area of n.areas) {
      const found = await db.question.count({
        where: {
          OR: area.codes.map((c) => ({
            content: { path: ["mixUpText", c], not: "null" as never },
          })),
        },
      });
      expect(found, area.en).toBeGreaterThan(0);
    }
  });
});
