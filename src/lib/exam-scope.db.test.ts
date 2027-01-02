/**
 * What a test really covers (founder, 31 December 2026, #176, steps 5 and 6), on a real database
 * with a made-up family: how sure the parent is, only some parts of a topic, and prescribed works.
 * Every write is checked, edits too; nothing outside the ticked parts is planned, asked or counted;
 * nothing is said of a book the app does not have; and no other family reaches any of it.
 */
import checkKinds from "../../data/engine/grade6-fractions-check-kinds.json";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { learnerOptions } from "@/curriculum/browse";
import { whereElse } from "@/dashboard/parent-progress";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import {
  practiceTestReport,
  scriptedTestAnswer,
  startPracticeTest,
  submitTestAnswer,
  testScope,
} from "@/exams/practice-test";
import { readyForTest } from "@/exams/ready";
import { testWithParts, tickedParts } from "@/exams/test-parts";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { eventPracticeHeld } from "@/learning/planner/test-holds";
import { mixUpBlocked, mixUpKinds } from "@/learning/packs/grade6-fractions";
import { plannerFacts } from "@/learning/planner/facts";
import { plan } from "@/learning/planner/plan";
import { cardKey, startStudyRound, studyStepsFor } from "@/learning/planner/study-round";
import { seededRng } from "@/practice/numbers";
import { hasPracticeQuestions } from "@/practice/session";
import {
  addDays,
  CalendarInputError,
  createEvent,
  deleteEvent,
  EventNotFoundError,
  getEvent,
  topicParts,
  updateEvent,
  type EventInput,
} from "./calendar";
import { setClassTopic } from "./class-topics";
import { exportChildData } from "./child-data";
import { resetConfigForTests } from "./config";
import { giveAccountConsent } from "./consent";
import { createChild, getChild } from "./learners";
import { phoneLaunch } from "./mobile-tutor";
import { saveAvailability, sessionTopics, studyPlanForParent, todaysSession } from "./study";

const db = testDb();
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  vi.stubEnv("INTELLIGENT_HOME", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

// A Monday, with the test on the Friday.
const TODAY = "2027-04-12";
const TEST_DAY = "2027-04-16";
const now = new Date(`${TODAY}T08:00:00+02:00`);
const opts = { allowDraftContent: true, now };
let made = 0;
async function family() {
  const parent = await db.user.create({
    data: { email: `scope-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 6,
    avatarKey: "lion",
    language: "en",
    homeLanguage: "en",
    pin: "1234",
    consent: true,
  });
  await saveAvailability(db, parent.id, c.id, {
    weekdays: [1, 2, 3, 4],
    minutes: 20,
    busyDaysOff: true,
  });
  const device = await db.familyDevice.create({
    data: { userId: parent.id, tokenHash: `hash-scope-${made}` },
  });
  return {
    parentId: parent.id,
    childId: c.id,
    deviceId: device.id,
    child: await getChild(db, parent.id, c.id),
  };
}
type Family = Awaited<ReturnType<typeof family>>;

/** Topics of a subject that have practice questions. */
async function topicsOf(f: Family, code: string, n = 1) {
  const all = await db.topic.findMany({
    where: { subject: { code }, grade: { number: 6 }, kind: "topic" },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    include: { objectives: { orderBy: { sortOrder: "asc" }, select: { id: true } } },
  });
  const out: typeof all = [];
  for (const t of all)
    if (out.length < n && (await hasPracticeQuestions(db, f.child, t.id, true))) out.push(t);
  return out;
}
/** A mathematics topic with one part that has questions, and one part that has not. */
async function mathsParts() {
  const topics = await db.topic.findMany({
    where: { subject: { code: "MATH" }, grade: { number: 6 }, kind: "topic" },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    include: { objectives: { select: { id: true, _count: { select: { questions: true } } } } },
  });
  const t = topics.find(
    (x) => x.objectives.filter((o) => o._count.questions > 0).length > 1 && x.objectives.length > 2,
  )!;
  const asked = t.objectives.filter((o) => o._count.questions > 0).map((o) => o.id);
  return { id: t.id, one: asked[0], other: asked[1], all: t.objectives.map((o) => o.id) };
}
/** Made-up check-up answers that show one mix-up clearly: the Brain then teaches that skill. */
async function likelyMixUp(learnerProfileId: string) {
  const code = Object.keys(checkKinds.mixUps).find((c) => mixUpBlocked(c) === null)!;
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: mixUpKinds(code).kinds[0].skill },
  });
  const items = await db.diagnosticItem.findMany({
    where: { skillId: skill.id },
    orderBy: { generatorKey: "asc" },
  });
  const ago = (days: number) => new Date(now.getTime() - days * 86_400_000);
  await db.practiceSession.create({
    data: {
      learnerProfileId,
      topicId: skill.topicId,
      kind: "checkup",
      completedAt: ago(2),
      attempts: {
        create: [3, 3, 2].map((days, k) => ({
          learnerProfileId,
          objectiveId: items[k].objectiveId,
          questionIndex: k,
          shown: {},
          answerGiven: "1",
          isCorrect: false,
          diagnosticItemId: items[k].id,
          skillId: skill.id,
          category: items[k].category,
          misconceptionCode: code,
          answeredAt: ago(days),
        })),
      },
    },
  });
  return skill;
}
const maths = (more: Partial<EventInput> = {}): EventInput => ({
  kind: "test",
  title: "Maths test",
  date: TEST_DAY,
  subjectCode: "MATH",
  ...more,
});
const BOOK = { kind: "novel", title: "A made-up book", range: "chapters", from: 3, to: 5 } as const;
const english = (more: Partial<EventInput> = {}): EventInput => ({
  kind: "test",
  title: "English test",
  date: TEST_DAY,
  subjectCode: "ENGHL",
  ...more,
});
const add = async (f: Family, input: EventInput) =>
  (await createEvent(db, f.parentId, f.childId, input, opts))[0];
const refused = async (write: Promise<unknown>) => {
  const e = await write.then(
    () => null,
    (x: unknown) => x,
  );
  expect(e).toBeInstanceOf(CalendarInputError);
};
type Items = { items: { objectiveId: string; topicId: string }[] };

describe("what the parent writes down", () => {
  it("keeps the scope, parts and works, and an event without an answer stays unanswered", async () => {
    const f = await family();
    const t = await mathsParts();
    const id = await add(f, maths({ scope: "partly", topicIds: [t.id], partIds: [t.one] }));
    expect(await getEvent(db, f.parentId, id)).toMatchObject({
      scope: "partly",
      topics: [{ id: t.id, parts: [t.one] }],
      works: [],
    });
    const book = await add(f, english({ scope: "confirmed", works: [BOOK] }));
    expect((await getEvent(db, f.parentId, book)).works).toEqual([BOOK]);
    const old = await add(f, maths({ topicIds: [t.id] }));
    expect((await getEvent(db, f.parentId, old)).scope).toBeNull();
  });

  it("refuses the same wrong things on a new event and on a change", async () => {
    const f = await family();
    const t = await mathsParts();
    const foreign = (await db.objective.findFirstOrThrow({ where: { topicId: { not: t.id } } })).id;
    const id = await add(f, maths({ topicIds: [t.id], partIds: [t.one] }));
    const works = (n: number) => Array.from({ length: n }, () => BOOK);
    for (const wrong of [
      maths({ topicIds: [t.id], partIds: [foreign] }), // a part of another topic
      maths({ topicIds: [], partIds: [t.one] }), // a part without its topic
      maths({ topicIds: [t.id], works: [BOOK] }), // no book in a maths test
      maths({ scope: "unknown", topicIds: [t.id] }),
      maths({ scope: "confirmed", topicIds: [] }),
      english({ works: works(6) }),
      english({ works: [{ ...BOOK, to: null as never }] }),
      english({ works: [{ ...BOOK, from: 9 }] }),
      english({ works: [{ ...BOOK, title: "write to me@example.test" }] }),
      { kind: "sport", title: "Rugby", date: TEST_DAY, scope: "confirmed" } as EventInput,
      ...["082-123-4567", "082.123.4567", "+27(82)123-4567", "082 123 4567"].map((n) =>
        english({ works: [{ ...BOOK, title: `Call ${n}` }] }),
      ),
    ]) {
      await refused(createEvent(db, f.parentId, f.childId, wrong, opts));
      await refused(updateEvent(db, f.parentId, id, wrong, opts));
    }
    // A refused change leaves the event as it was.
    expect((await getEvent(db, f.parentId, id)).topics).toMatchObject([
      { id: t.id, parts: [t.one] },
    ]);
  });

  it("a date in a title is not a phone number", async () => {
    const f = await family();
    const id = await add(f, english({ title: "Test 2027-04-16", works: [BOOK] }));
    expect((await getEvent(db, f.parentId, id)).title).toBe("Test 2027-04-16");
  });

  it("a form that does not show these fields never wipes them", async () => {
    const f = await family();
    const t = await mathsParts();
    const keep = { ...opts, keepCover: true };
    const date = addDays(TEST_DAY, 1);
    const book = await add(f, english({ scope: "partly", works: [BOOK] }));
    await updateEvent(db, f.parentId, book, english({ date }), keep);
    expect(await getEvent(db, f.parentId, book)).toMatchObject({
      date,
      scope: "partly",
      works: [BOOK],
    });
    const some = await add(f, maths({ scope: "confirmed", topicIds: [t.id], partIds: [t.one] }));
    await updateEvent(db, f.parentId, some, maths({ date, topicIds: [t.id] }), keep);
    expect(await getEvent(db, f.parentId, some)).toMatchObject({
      scope: "confirmed",
      topics: [{ id: t.id, parts: [t.one] }],
    });
    const open = await add(f, maths({ scope: "unknown" }));
    await updateEvent(db, f.parentId, open, maths({ topicIds: [t.id] }), keep);
    expect((await getEvent(db, f.parentId, open)).scope).toBeNull();
    // Another subject, or a form that does show them: what is sent is what stays.
    await updateEvent(db, f.parentId, book, maths({ topicIds: [t.id] }), keep);
    expect(await getEvent(db, f.parentId, book)).toMatchObject({ scope: null, works: [] });
    await updateEvent(db, f.parentId, some, maths({ topicIds: [t.id] }), opts);
    expect(await getEvent(db, f.parentId, some)).toMatchObject({
      scope: null,
      topics: [{ id: t.id, parts: [] }],
    });
  });

  it("two saves at once never add up to more than five works", async () => {
    const f = await family();
    const id = await add(f, english({ works: [BOOK] }));
    const save = (title: string) =>
      updateEvent(
        db,
        f.parentId,
        id,
        english({ works: Array.from({ length: 5 }, () => ({ ...BOOK, title })) }),
        opts,
      );
    await Promise.all([save("One"), save("Two"), save("Three")]);
    const { works } = await getEvent(db, f.parentId, id);
    expect(works).toHaveLength(5);
    expect(new Set(works.map((w) => w.title)).size).toBe(1);
  });

  it("the database itself refuses a half-filled page range, a sixth place and a scope on sport", async () => {
    const f = await family();
    const id = await add(f, english({ works: [BOOK] }));
    const row = { eventId: id, kind: "poem", title: "x", range: "pages" } as const;
    for (const wrong of [
      { ...row, sortOrder: 1, from: 3, to: null },
      { ...row, sortOrder: 1, from: null, to: 3 },
      { ...row, sortOrder: 1, from: 5, to: 3 },
      { ...row, sortOrder: 5, from: 3, to: 4 },
    ])
      await expect(db.calendarEventWork.create({ data: wrong })).rejects.toThrow();
    const sport = await add(f, { kind: "sport", title: "Rugby", date: TEST_DAY });
    await expect(
      db.calendarEvent.update({ where: { id: sport }, data: { scope: "confirmed" } }),
    ).rejects.toThrow();
  });
});

describe("only some parts of a topic", () => {
  it("study rounds and the practice test ask nothing outside them", async () => {
    const f = await family();
    const t = await mathsParts();
    const eventId = await add(f, maths({ scope: "confirmed", topicIds: [t.id], partIds: [t.one] }));
    const session = (await todaysSession(db, f.child, opts)).session!;
    const mine = sessionTopics(session).find((x) => x.id === t.id)!;
    expect(mine.parts).toEqual([t.one]);
    // No step of the planner is shown that is about another part.
    expect((await studyStepsFor(db, f.deviceId, f.child, [mine], opts)).size).toBe(0);
    const id = (await startStudyRound(db, f.deviceId, f.child, { topicId: t.id, eventId }, opts))!;
    const round = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    const asked = (round.plan as unknown as Items).items.map((i) => i.objectiveId);
    expect(asked.length).toBeGreaterThan(0);
    expect(new Set(asked)).toEqual(new Set([t.one]));

    const testId = (await startPracticeTest(db, f.child, eventId, {
      ...opts,
      rng: seededRng(3),
    }))!;
    const test = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
    for (const i of (test.plan as unknown as Items).items) expect(i.objectiveId).toBe(t.one);
    // Another one after it stays on the same parts.
    const scope = await testScope(db, f.childId, testId);
    expect(scope?.parts?.get(t.id)).toEqual([t.one]);
  });

  it("parts without questions: no practice in their place, and the result names them", async () => {
    const f = await family();
    const t = await mathsParts();
    await db.question.updateMany({ where: { objectiveId: t.other }, data: { status: "retired" } });
    const only = await add(f, maths({ topicIds: [t.id], partIds: [t.other] }));
    const s = (await todaysSession(db, f.child, opts)).session;
    const there = s ? [...s.topics, ...(s.also?.topics ?? [])].find((x) => x.id === t.id) : null;
    expect(there?.practise ?? false).toBe(false);
    expect(
      await startStudyRound(db, f.deviceId, f.child, { topicId: t.id, eventId: only }, opts),
    ).toBeNull();
    expect(await startPracticeTest(db, f.child, only, { ...opts, rng: seededRng(3) })).toBeNull();
    await deleteEvent(db, f.parentId, only);

    const both = await add(f, maths({ topicIds: [t.id], partIds: [t.one, t.other] }));
    const testId = (await startPracticeTest(db, f.child, both, { ...opts, rng: seededRng(3) }))!;
    const { items } = (await db.practiceTest.findUniqueOrThrow({ where: { id: testId } }))
      .plan as unknown as Items;
    for (let index = 0; index < items.length; index++) {
      const answer = await scriptedTestAnswer(db, testId, index, true);
      await submitTestAnswer(db, f.childId, { testId, index, answer }, now);
    }
    const report = await practiceTestReport(db, f.parentId, f.childId, testId);
    expect(report!.partsNotAsked).toHaveLength(1);
    await db.question.updateMany({ where: { objectiveId: t.other }, data: { status: "draft" } });
  });

  it("only the child's own test counts", async () => {
    const f = await family();
    const t = await mathsParts();
    const eventId = await add(f, maths({ topicIds: [t.id], partIds: [t.one] }));
    const on = { topicId: t.id, eventId };
    expect(await testWithParts(db, f.childId, on)).toBe(eventId);
    expect(await testWithParts(db, f.childId, { topicId: t.id })).toBeNull();
    const g = await family();
    expect(await testWithParts(db, g.childId, on)).toBeNull();
    expect((await tickedParts(db, g.childId, eventId)).size).toBe(0);
    expect(
      await startStudyRound(db, g.deviceId, g.child, { topicId: t.id, eventId }, opts),
    ).toBeNull();
  });

  it("two papers on one day share a topic: each opens its own parts, everywhere", async () => {
    const f = await family();
    const t = await mathsParts();
    const paper = (partIds: string[]) =>
      add(f, maths({ topicIds: [t.id], ...(partIds.length > 0 && { partIds }) }));
    const papers = [
      { eventId: await paper([t.one]), asks: [t.one] },
      { eventId: await paper([t.other]), asks: [t.other] },
      { eventId: await paper([]), asks: null },
    ];
    // The planner names the paper, so nothing has to look for one by its day.
    const facts = await plannerFacts(db, f.parentId, f.childId, opts);
    const mine = facts.assessments.filter((a) => a.topicId === t.id);
    expect(mine.map((a) => a.eventId).sort()).toEqual(papers.map((p) => p.eventId).sort());
    for (const a of mine) {
      const { primary, alternatives } = plan(
        { ...facts, brain: [], assessments: [a] },
        "subject",
        "MATH",
      );
      const offer = [primary, ...alternatives].find((c) => c?.source === "calendar")!;
      expect(offer.eventId).toBe(a.eventId);
      const { asks, eventId } = papers.find((p) => p.eventId === a.eventId)!;
      // The home invitation, on the website and on the phone.
      expect(await testWithParts(db, f.childId, offer)).toBe(asks && eventId);
      const phone = await phoneLaunch(db, f.child, offer);
      expect("forTest" in phone ? phone.forTest : null).toBe(asks && eventId);
      // The study card.
      const id = await startStudyRound(db, f.deviceId, f.child, { topicId: t.id, eventId }, opts);
      expect(!!id).toBe(!!asks);
      if (!id) continue;
      const round = await db.practiceSession.findUniqueOrThrow({ where: { id } });
      const asked = (round.plan as unknown as Items).items.map((x) => x.objectiveId);
      expect([...new Set(asked)]).toEqual(asks);
      await db.practiceSession.deleteMany({ where: { learnerProfileId: f.childId } });
    }
  });

  it("the Brain's own step opens from an exam card only when its whole skill is in the test", async () => {
    vi.stubEnv("TEACHING_ENGINE", "true");
    resetConfigForTests();
    const f = await family();
    const skill = await likelyMixUp(f.childId);
    const [{ objectiveId }] = await db.diagnosticSkillObjective.findMany({
      where: { skillId: skill.id },
    });
    const rest = await db.objective.findMany({
      where: { topicId: skill.topicId, id: { not: objectiveId }, questions: { some: {} } },
      orderBy: { sortOrder: "asc" },
      take: 2,
    });
    const more = { skillId: skill.id, objectiveId: rest[0].id };
    const eventId = await add(f, maths({ topicIds: [skill.topicId], partIds: [objectiveId] }));
    const card = { id: skill.topicId, eventId, subjectCode: "MATH" };
    const step = async (parts?: string[]) =>
      (await studyStepsFor(db, f.deviceId, f.child, [{ ...card, parts }], opts)).get(
        cardKey(card.id, eventId),
      )?.activity;
    const brain = { detail: { skillId: skill.id } };
    // All of the skill is ticked (or the whole topic is in the test): it opens as it is.
    expect((await step())?.source).toMatch(/^brain:/);
    expect(await step([objectiveId])).toMatchObject(brain);
    expect(await step([rest[1].id])).toBeUndefined();
    await db.diagnosticSkillObjective.create({ data: more });
    try {
      // Now the skill is only partly in this test: an ordinary round on the ticked part instead.
      expect(await step([objectiveId])).toBeUndefined();
      expect(await step([objectiveId, rest[0].id])).toMatchObject(brain);
      expect(await step()).toMatchObject(brain);
      const on = { topicId: card.id, eventId };
      const id = await startStudyRound(db, f.deviceId, f.child, on, opts);
      const round = await db.practiceSession.findUniqueOrThrow({ where: { id: id! } });
      expect(round.kind).toBe("practice");
      for (const x of (round.plan as unknown as Items).items)
        expect(x.objectiveId).toBe(objectiveId);
      expect(await db.practiceSession.count({ where: { kind: "journey" } })).toBe(0);
    } finally {
      await db.diagnosticSkillObjective.delete({ where: { skillId_objectiveId: more } });
    }
  });
});

describe("what the Brain rests, and what changes", () => {
  it("a topic the Brain rests stays resting, whatever parts of it are ticked", async () => {
    const f = await family();
    const { topicId } = await referredJourney(db, f.childId, now);
    const { objectives } = await db.topic.findUniqueOrThrow({
      where: { id: topicId },
      select: { objectives: { select: { id: true } } },
    });
    const partIds = objectives.slice(0, 1).map((o) => o.id);
    const eventId = await add(f, maths({ scope: "confirmed", topicIds: [topicId], partIds }));
    const { plan } = await studyPlanForParent(db, f.parentId, f.childId, opts);
    expect(plan.flatMap((d) => d.topics.map((x) => x.id))).not.toContain(topicId);
    expect(await startStudyRound(db, f.deviceId, f.child, { topicId, eventId }, opts)).toBeNull();
    // The practice test for it is withheld too, by the rule every way in asks (test-offers.ts).
    expect(await eventPracticeHeld(db, f.child, eventId, opts)).toBe(true);
  });

  it("another date and other parts: the plan and the next round follow, nothing old stays", async () => {
    const f = await family();
    const t = await mathsParts();
    const eventId = await add(f, maths({ topicIds: [t.id], partIds: [t.one] }));
    const later = addDays(TEST_DAY, 7);
    await updateEvent(
      db,
      f.parentId,
      eventId,
      maths({ scope: "partly", date: later, topicIds: [t.id], partIds: [t.other] }),
      opts,
    );
    const { plan } = await studyPlanForParent(db, f.parentId, f.childId, opts);
    expect(plan.find((d) => d.kind === "test_day")!.day).toBe(later);
    for (const x of plan.flatMap((d) => d.topics)) expect(x.parts).toEqual([t.other]);
    const id = (await startStudyRound(db, f.deviceId, f.child, { topicId: t.id, eventId }, opts))!;
    const round = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    const asked = (round.plan as unknown as Items).items.map((i) => i.objectiveId);
    expect(new Set(asked)).toEqual(new Set([t.other]));
  });
});

describe("what is not known, and books", () => {
  it("unknown: general revision of the class topic, said to be that, and no word on readiness", async () => {
    const f = await family();
    const [t] = await topicsOf(f, "MATH");
    await setClassTopic(db, f.childId, t.id, learnerOptions(f.child, true));
    const eventId = await add(f, maths({ scope: "unknown" }));
    const s = (await todaysSession(db, f.child, opts)).session!;
    expect(s.topics.length).toBeGreaterThan(0);
    expect(s.topics.every((x) => x.general)).toBe(true);
    // The parent's progress page never calls general revision "in the study plan for the test".
    const elsewhere = () => whereElse(db, f.child, { topicId: s.topics[0].id }, [], opts);
    expect(await elsewhere()).toEqual({});
    const { card } = await readyForTest(db, f.parentId, eventId, { ...opts, language: "en" });
    expect(card).toMatchObject({ topics: [], ready: 0 });
    expect(card!.about.join(" ")).toContain("not known yet");
    expect(card!.sentence).not.toContain("0 of 0");
  });

  it("a book: read in the child's own copy, on study days, never called practised or ready", async () => {
    const f = await family();
    const eventId = await add(f, english({ scope: "confirmed", works: [BOOK] }));
    const plan = await studyPlanForParent(db, f.parentId, f.childId, opts);
    const days = plan.plan.filter((d) => d.test.eventId === eventId && d.kind === "study");
    expect(days.length).toBeGreaterThan(0);
    const works = days.flatMap((d) => d.topics).filter((x) => x.work);
    expect(works[0].title).toBe("“A made-up book”, chapters 3 to 5");
    expect(works.every((w) => !w.practise)).toBe(true);
    for (const language of ["en", "af"] as const) {
      const { card } = await readyForTest(db, f.parentId, eventId, { ...opts, language });
      expect(card!.topics.some((x) => /made-up/.test(x.title))).toBe(false);
      const about = card!.about.join(" ");
      expect(about).toContain("A made-up book");
      expect(about).toMatch(
        language === "en" ? /cannot check it/ : /kan nie nagaan hoe dit gaan nie/,
      );
    }
  });

  it("the plan never passes the family's minutes with a book beside other tests", async () => {
    const f = await family();
    const t = await mathsParts();
    await add(f, english({ works: [BOOK, { ...BOOK, title: "Another" }] }));
    await add(f, maths({ date: addDays(TEST_DAY, 3), topicIds: [t.id], partIds: [t.one] }));
    const { plan: days } = await studyPlanForParent(db, f.parentId, f.childId, opts);
    // 20 minutes are two short things: rounds and reading together, over all tests of that day.
    const byDay = new Map<string, number>();
    for (const d of days.filter((x) => x.kind === "study"))
      byDay.set(d.day, (byDay.get(d.day) ?? 0) + d.topics.length);
    expect(byDay.size).toBeGreaterThan(0);
    for (const [day, n] of byDay) expect(n, day).toBeLessThanOrEqual(2);
  });
});

describe("whose it is", () => {
  it("another family reads, changes, ticks and deletes nothing of it", async () => {
    const f = await family();
    const g = await family();
    const t = await mathsParts();
    const id = await add(f, maths({ topicIds: [t.id], partIds: [t.one] }));
    await expect(getEvent(db, g.parentId, id)).rejects.toBeInstanceOf(EventNotFoundError);
    await expect(
      updateEvent(db, g.parentId, id, maths({ topicIds: [t.id] }), opts),
    ).rejects.toBeInstanceOf(EventNotFoundError);
    await expect(deleteEvent(db, g.parentId, id)).rejects.toBeInstanceOf(EventNotFoundError);
    await expect(topicParts(db, g.parentId, f.childId, t.id, true)).rejects.toThrow();
    expect(await db.calendarEventPart.count({ where: { eventId: id } })).toBe(1);
    expect((await topicParts(db, f.parentId, f.childId, t.id, true))!.map((p) => p.id)).toContain(
      t.one,
    );
  });

  it("is in the child's download, and goes with the event and with the child", async () => {
    const f = await family();
    const t = await mathsParts();
    const a = await add(f, maths({ scope: "partly", topicIds: [t.id], partIds: [t.one] }));
    await add(f, english({ scope: "confirmed", works: [BOOK] }));
    const file = JSON.stringify(await exportChildData(db, f.parentId, f.childId));
    expect(file).toContain("A made-up book");
    expect(file).toContain('"scope":"partly"');
    const code = (await db.objective.findUniqueOrThrow({ where: { id: t.one } })).code;
    expect(file).toContain(code);
    await startPracticeTest(db, f.child, a, { ...opts, rng: seededRng(3) });
    await deleteEvent(db, f.parentId, a);
    // The practice test keeps which parts it asked, and the download says so.
    const after = await exportChildData(db, f.parentId, f.childId);
    expect(after.practiceTests.map((x) => x.onlyTheseParts)).toEqual([[code]]);
    expect(await db.calendarEventPart.count()).toBe(0);
    await db.learnerProfile.delete({ where: { id: f.childId } });
    expect(await db.calendarEventWork.count()).toBe(0);
  });
});
