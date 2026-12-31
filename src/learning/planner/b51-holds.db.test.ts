/**
 * #67 Q7-a: assessment holds on the improved Brain (v4.3-b51, behind B51_SLICE1), with a journey
 * the app itself drove to a request for a grown-up: real check-up answers, real sittings, every
 * answer stored, nothing written by hand. While the Brain rests that topic, a recorded test, the
 * Exam Centre and the study plan all leave it alone, and all let it go together.
 * Made-up children only: this shows what the software does, never that children learn.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { lineVersion } from "@/learning/engine/b51/__fixtures__/line";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { examCentre, examTopics, startChosen } from "@/exams/centre";
import { examStart, startExam } from "@/exams/practice-exam";
import { submitTestAnswer, testView } from "@/exams/practice-test";
import {
  DAY,
  checkupAnswers,
  driveSitting,
  makeFamily,
  skillRow,
} from "@/learning/engine/__fixtures__/journeys";
import { waitingForEarlier } from "@/learning/engine/b51/earlier-first";
import {
  journeyCards,
  startExtraPractice,
  startSkillSitting,
  stopJourneySitting,
} from "@/learning/engine/sitting";
import { createEvent } from "@/lib/calendar";
import { resetConfigForTests } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { todaysSession } from "@/lib/study";
import { startMastery, startMemory, startQuick } from "@/practice/activities";
import { heldObjectives } from "./held-objectives";
import { challengeRests } from "./practice-rests";
import { eventPracticeHeld } from "./test-holds";

const db = testDb();
const SKILL = "FR6-ADDSUB";
const EARLIER = "FR5-EQUIV";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const START = new Date("2027-06-01T08:00:00Z");
const at = (days: number) => new Date(START.getTime() + days * DAY);
const iso = (d: Date) => d.toISOString().slice(0, 10);
const opts = (now: Date) => ({ allowDraftContent: true, now });

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  for (const [k, v] of [
    ["TEACHING_ENGINE", "true"],
    ["ALLOW_DRAFT_CONTENT", "true"],
    ["INTELLIGENT_HOME", "true"],
    ["RETEACH_V44", "false"],
    ["B51_SLICE1", "true"],
  ])
    vi.stubEnv(k, v);
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

type Q = { answer: string; wrong: Record<string, unknown> };
const wrong = (q: Q) =>
  Object.keys(q.wrong).find((k) => q.wrong[k] === MIX) ?? Object.keys(q.wrong)[0] ?? "0/1";
const right = (q: Q) => q.answer;

/** A child with the mix-up; `earlierRight` of 5 on the earlier idea. */
async function kid(email: string, earlierRight = 5) {
  const f = await makeFamily(db, email);
  await checkupAnswers(db, f.childId, SKILL, START, { answers: 6, right: 0, days: 3, code: MIX });
  await checkupAnswers(db, f.childId, EARLIER, START, { answers: 5, right: earlierRight, days: 3 });
  const { id: skillId, topicId } = await skillRow(db, SKILL);
  const other = await db.topic.findFirstOrThrow({
    where: {
      subject: { code: "MATH" },
      grade: { number: 6 },
      kind: "topic",
      id: { not: topicId },
      objectives: { some: { questions: { some: {} } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
  return { ...f, sit: f.learner, skillId, topicId, other: other.id };
}
type Kid = Awaited<ReturnType<typeof kid>>;

/** A sitting on each day one can start, until `until`. Gives that day. */
async function drive(
  k: Kid,
  answer: (q: Q) => string,
  until: (day: number) => Promise<boolean>,
  days = 60,
) {
  for (let d = 0; d < days; d++) {
    if (await until(d)) return d;
    const s = await startSkillSitting(db, k.sit, k.skillId, at(d));
    if (s.ok) expect(await driveSitting(db, k.sit, s.sessionId, at(d), { answer })).toBeNull();
  }
  throw new Error("never came that far");
}
const decisions = async (k: Kid) =>
  (
    await db.skillJourney.findFirst({
      where: { learnerProfileId: k.childId, skillId: k.skillId },
      include: { decisions: { orderBy: { seq: "asc" } } },
    })
  )?.decisions.map((d) => d.kind) ?? [];

/** What every way into a test or a study session says about this child on this day. */
async function doors(k: Kid, now: Date) {
  const learner = await getChild(db, k.parentId, k.childId);
  const [eventId] = await createEvent(
    db,
    k.parentId,
    k.childId,
    {
      kind: "test",
      title: "Maths test",
      date: iso(new Date(now.getTime() + 14 * DAY)),
      subjectCode: "MATH",
      topicIds: [k.topicId, k.other],
    },
    opts(now),
  );
  const listed = (await examTopics(db, learner, "MATH", opts(now)))!.terms.flatMap((t) =>
    t.topics.map((x) => x.id),
  );
  const { plan } = await todaysSession(db, learner, opts(now));
  const studied = new Set(plan.flatMap((d) => d.topics.map((t) => t.id)));
  const chosen = (topicId: string) =>
    startChosen(db, learner, { subjectCode: "MATH", topicIds: [topicId] }, opts(now));
  const seen = {
    recordedTestHeld: await eventPracticeHeld(db, learner, eventId, opts(now)),
    listed: listed.includes(k.topicId),
    studied: studied.has(k.topicId),
    // Last: these start a test when they may.
    start: await chosen(k.topicId),
    otherStart: await chosen(k.other),
  };
  await db.calendarEvent.deleteMany({ where: { learnerProfileId: k.childId } });
  return { ...seen, otherListed: listed.includes(k.other), otherStudied: studied.has(k.other) };
}

describe("a request made by the improved Brain holds the topic for tests and study", () => {
  it("every door is shut on that topic only, and opens again when the rest is over", async () => {
    const k = await kid("held@example.test");
    const end = await drive(k, wrong, async () =>
      (await decisions(k)).includes("parent_suggested"),
    );
    const j = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: k.childId } });
    expect(j.rulesVersion).toBe(lineVersion());
    expect(j.finishedAt).not.toBeNull();

    expect(await doors(k, at(end))).toEqual({
      recordedTestHeld: true,
      listed: false,
      studied: false,
      start: { ok: false, reason: "held" },
      otherStart: { ok: true, testId: expect.any(String) },
      otherListed: true,
      otherStudied: true,
    });
    // The rest is 14 days (unchanged rule); then the topic is back on its own.
    expect(await doors(k, at(end + 15))).toMatchObject({
      recordedTestHeld: false,
      listed: true,
      studied: true,
      start: { ok: true },
    });
  }, 600_000);

  it("another child's request holds nothing for this child", async () => {
    const theirs = await kid("theirs@example.test");
    const end = await drive(theirs, wrong, async () =>
      (await decisions(theirs)).includes("parent_suggested"),
    );
    const mine = await kid("mine@example.test");
    expect(await doors(mine, at(end))).toMatchObject({
      recordedTestHeld: false,
      start: { ok: true },
    });
  }, 600_000);

  it("control: a child who can do it alone is never held", async () => {
    const k = await kid("fine@example.test");
    const end = await drive(k, right, async () =>
      (await decisions(k)).includes("independent_confirmed"),
    );
    expect(await doors(k, at(end))).toMatchObject({
      recordedTestHeld: false,
      listed: true,
      start: { ok: true },
    });
  }, 600_000);

  it("question 363: an earlier idea is taught first, so tests and challenges leave out only that skill", async () => {
    const k = await kid("earlier@example.test", 0);
    const end = await drive(k, wrong, async (day) => {
      const cards = await journeyCards(db, k.sit, k.topicId, at(day));
      return cards.some((c) => c.skillId === k.skillId && c.pause === "earlier-first");
    });
    expect(await decisions(k)).not.toContain("parent_suggested");
    await onlyTheSkillIsLeftOut(k, at(end));
  }, 600_000);

  it("question 363: a skill the child stopped today is left out today, and is back tomorrow", async () => {
    const k = await kid("stopped@example.test");
    const s = await startSkillSitting(db, k.sit, k.skillId, at(0));
    if (!s.ok) throw new Error("no sitting");
    expect((await stopJourneySitting(db, k.childId, s.sessionId, at(0))).ok).toBe(true);
    await onlyTheSkillIsLeftOut(k, at(0));
    expect((await heldObjectives(db, k.sit, [k.topicId], at(1))).size).toBe(0);
  }, 600_000);

  it("the earlier idea: left out from the evening the Brain decides it, not only the next day (review D2)", async () => {
    const k = await kid("evening@example.test", 0);
    const waits = async (now: Date) =>
      (await waitingForEarlier(db, k.childId, [{ id: k.skillId, code: SKILL }], now)).has(
        k.skillId,
      );
    for (let d = 0; ; d++) {
      if (d > 60) throw new Error("never came that far");
      const s = await startSkillSitting(db, k.sit, k.skillId, at(d));
      if (!s.ok) continue;
      expect(await driveSitting(db, k.sit, s.sessionId, at(d), { answer: wrong })).toBeNull();
      const evening = new Date(at(d).getTime() + 8 * 3_600_000);
      if (!(await waits(evening))) continue;
      // Today's sitting is done, so no card names the earlier idea yet.
      const cards = await journeyCards(db, k.sit, k.topicId, evening);
      expect(cards.some((c) => c.pause === "earlier-first")).toBe(false);
      await onlyTheSkillIsLeftOut(k, evening);
      return;
    }
  }, 600_000);

  it("a practice with nothing right: left out that evening and the next mornings, until right alone (review D1)", async () => {
    const k = await kid("morning@example.test");
    // Until extra practice is open: a sitting done that day.
    const s = await startSkillSitting(db, k.sit, k.skillId, at(0));
    if (!s.ok) throw new Error("no sitting");
    expect(await driveSitting(db, k.sit, s.sessionId, at(0), { answer: right })).toBeNull();
    const extra = await startExtraPractice(db, k.sit, k.skillId, at(0));
    if (!extra.ok) throw new Error(`no practice: ${extra.reason}`);
    expect((await heldObjectives(db, k.sit, [k.topicId], at(0))).size).toBe(0);
    expect(await driveSitting(db, k.sit, extra.sessionId, at(0), { answer: wrong })).toBeNull();
    for (const day of [0.3, 1, 2]) {
      expect((await heldObjectives(db, k.sit, [k.topicId], at(day))).size, `day ${day}`).toBe(1);
    }
    await onlyTheSkillIsLeftOut(k, at(1));
  }, 600_000);

  it("a test begun before the stop is not offered to carry on with while it would ask that skill (review Q2)", async () => {
    const k = await kid("carry@example.test");
    const learner = await getChild(db, k.parentId, k.childId);
    const mine = new Set(
      (await db.diagnosticSkillObjective.findMany({ where: { skillId: k.skillId } })).map(
        (r) => r.objectiveId,
      ),
    );
    // Tests on the topic, the first question answered: some still ask the skill, some may not.
    const begin = async () => {
      const t = await startChosen(
        db,
        learner,
        { subjectCode: "MATH", topicIds: [k.topicId] },
        opts(at(0)),
      );
      if (!t.ok) throw new Error("no test");
      const v = await testView(db, k.childId, t.testId);
      expect(v?.completed).toBe(false);
      const r = await submitTestAnswer(db, k.childId, { testId: t.testId, index: 0, answer: "0" });
      expect(r.ok).toBe(true);
      const { plan } = await db.practiceTest.findUniqueOrThrow({ where: { id: t.testId } });
      const left = (plan as { items: { objectiveId: string }[] }).items.slice(1);
      return { id: t.testId, asks: left.some((i) => mine.has(i.objectiveId)) };
    };
    const t = await begin();
    expect(t.asks).toBe(true);
    const offered = async (now: Date) =>
      (await examCentre(db, learner, opts(now))).carryOn.map((x) => x.id);
    expect(await offered(at(0))).toEqual([t.id]);
    const s = await startSkillSitting(db, k.sit, k.skillId, at(0));
    if (!s.ok) throw new Error("no sitting");
    await stopJourneySitting(db, k.childId, s.sessionId, at(0));
    expect(await offered(at(0))).toEqual([]);
    // Nothing is deleted: tomorrow it is there again.
    expect(await offered(at(1))).toEqual([t.id]);
  }, 600_000);

  it("a practice exam leaves out a skill the child stopped, says no reason, and asks it again later", async () => {
    const k = await kid("exam@example.test");
    const learner = await getChild(db, k.parentId, k.childId);
    const mine = (
      await db.diagnosticSkillObjective.findMany({ where: { skillId: k.skillId } })
    ).map((r) => r.objectiveId);
    const { term } = await db.topic.findUniqueOrThrow({
      where: { id: k.topicId },
      include: { term: true },
    });
    const paperTerm = term.number <= 2 ? 2 : 4;
    /** What that day's papers ask, each begun so that the next is a new one: 12, or until enough. */
    const asked = async (
      now: Date,
      papers = 12,
      enough: (ids: Set<string>) => boolean = () => false,
    ) => {
      const ids = new Set<string>();
      for (let n = 0; n < papers && !enough(ids); n++) {
        const id = (await startExam(db, learner, "MATH", paperTerm, opts(now)))!;
        const { plan } = await db.practiceTest.findUniqueOrThrow({ where: { id } });
        for (const i of (plan as { items: { objectiveId: string }[] }).items)
          ids.add(i.objectiveId);
        await submitTestAnswer(db, k.childId, { testId: id, index: 0, answer: "0" });
      }
      await db.practiceTest.deleteMany({ where: { learnerProfileId: k.childId } });
      return ids;
    };
    const s = await startSkillSitting(db, k.sit, k.skillId, at(0));
    if (!s.ok) throw new Error("no sitting");
    await stopJourneySitting(db, k.childId, s.sessionId, at(0));
    expect((await heldObjectives(db, learner, [k.topicId], at(0))).size).toBeGreaterThan(0);
    const during = await asked(at(0));
    for (const id of mine) expect(during).not.toContain(id);
    expect((await examStart(db, learner, "MATH", paperTerm, opts(at(0))))!.paper!.leftOut).toBe(
      true,
    );
    // Control: tomorrow the hold is over, and the same papers do ask it. A paper draws its questions
    // by chance and 12 can miss the skill (CI, 26 December), so papers are drawn until one asks it.
    const asksIt = (ids: Set<string>) => mine.some((id) => ids.has(id));
    expect(asksIt(await asked(at(1), 60, asksIt))).toBe(true);
  }, 600_000);

  it("a topic left out because it is held is never reported as having no questions (review D4)", async () => {
    const k = await kid("missing@example.test");
    const learner = await getChild(db, k.parentId, k.childId);
    // Every other question of the topic belongs to the held skill's objective here.
    const [{ objectiveId }] = await db.diagnosticSkillObjective.findMany({
      where: { skillId: k.skillId },
    });
    const others = await db.objective.findMany({
      where: { topicId: k.topicId, id: { not: objectiveId } },
      select: { id: true },
    });
    const links = others.map((o) => ({ skillId: k.skillId, objectiveId: o.id }));
    await db.diagnosticSkillObjective.createMany({ data: links, skipDuplicates: true });
    try {
      const s = await startSkillSitting(db, k.sit, k.skillId, at(0));
      if (!s.ok) throw new Error("no sitting");
      await stopJourneySitting(db, k.childId, s.sessionId, at(0));
      const t = await startChosen(
        db,
        learner,
        { subjectCode: "MATH", topicIds: [k.topicId, k.other] },
        opts(at(0)),
      );
      if (!t.ok) throw new Error("no test");
      const { plan } = await db.practiceTest.findUniqueOrThrow({ where: { id: t.testId } });
      const { items, missingTopicIds } = plan as {
        items: { topicId: string }[];
        missingTopicIds: string[];
      };
      expect(new Set(items.map((i) => i.topicId))).toEqual(new Set([k.other]));
      expect(missingTopicIds).toEqual([]);
    } finally {
      await db.diagnosticSkillObjective.deleteMany({
        where: { skillId: k.skillId, objectiveId: { in: others.map((o) => o.id) } },
      });
    }
  }, 600_000);

  it("with either switch off, or for another child, nothing is left out", async () => {
    const k = await kid("off@example.test");
    const s = await startSkillSitting(db, k.sit, k.skillId, at(0));
    if (!s.ok) throw new Error("no sitting");
    await stopJourneySitting(db, k.childId, s.sessionId, at(0));
    const other = await kid("off-other@example.test");
    expect((await heldObjectives(db, k.sit, [k.topicId], at(0))).size).toBe(1);
    expect((await heldObjectives(db, other.sit, [k.topicId], at(0))).size).toBe(0);
    for (const name of ["INTELLIGENT_HOME", "B51_SLICE1"]) {
      vi.stubEnv(name, "false");
      resetConfigForTests();
      expect((await heldObjectives(db, k.sit, [k.topicId], at(0))).size, name).toBe(0);
      vi.stubEnv(name, "true");
    }
  }, 600_000);
});

/** The topic stays open; a test on it asks its other skills and never this one. */
async function onlyTheSkillIsLeftOut(k: Kid, now: Date) {
  const mine = (
    await db.diagnosticSkillObjective.findMany({
      where: { skillId: k.skillId },
      select: { objectiveId: true },
    })
  ).map((r) => r.objectiveId);
  expect(mine.length).toBeGreaterThan(0);
  expect([...(await heldObjectives(db, k.sit, [k.topicId], now))].sort()).toEqual(mine.sort());
  const seen = await doors(k, now);
  expect(seen).toMatchObject({
    recordedTestHeld: false,
    listed: true,
    start: { ok: true },
    otherStart: { ok: true },
  });
  // Ten tests, so that chance does not hide it: without the hold this skill would be asked.
  const learner = await getChild(db, k.parentId, k.childId);
  const asked = new Set<string>();
  for (let n = 0; n < 10; n++) {
    const t = await startChosen(
      db,
      learner,
      { subjectCode: "MATH", topicIds: [k.topicId] },
      opts(now),
    );
    if (!t.ok) throw new Error("no test");
    const { plan } = await db.practiceTest.findUniqueOrThrow({ where: { id: t.testId } });
    for (const i of (plan as { items: { objectiveId: string }[] }).items) asked.add(i.objectiveId);
  }
  expect(asked.size).toBeGreaterThan(1);
  for (const id of mine) expect(asked).not.toContain(id);

  // Challenges (question 373): practised long ago, this skill would come first in a memory round.
  const all = await db.objective.findMany({
    where: { topicId: { in: [k.topicId, k.other] }, questions: { some: {} } },
    select: { id: true },
  });
  for (const o of all)
    await db.mastery.upsert({
      where: { learnerProfileId_objectiveId: { learnerProfileId: k.childId, objectiveId: o.id } },
      update: { attemptsCount: 10, lastPractisedAt: new Date(now.getTime() - 20 * DAY) },
      create: {
        learnerProfileId: k.childId,
        objectiveId: o.id,
        attemptsCount: 10,
        correctCount: 9,
        sessionsCount: 2,
        lastPractisedAt: new Date(now.getTime() - 20 * DAY),
      },
    });
  const rests = await challengeRests(db, learner, { subjectCode: "MATH" }, opts(now));
  for (const start of [
    () => startQuick(db, learner, "MATH", { ...opts(now), ...rests }),
    () => startMemory(db, learner, { subjectCode: "MATH" }, { ...opts(now), ...rests }),
  ]) {
    const id = await start();
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id: id! } });
    const ids = (s.plan as { items: { objectiveId: string }[] }).items.map((i) => i.objectiveId);
    expect(ids.length).toBeGreaterThan(0);
    for (const o of mine) expect(ids).not.toContain(o);
  }
  // A mastery challenge speaks about the whole topic, so it waits today.
  expect(
    await startMastery(db, learner, k.topicId, {
      ...opts(now),
      ...(await challengeRests(db, learner, { topicId: k.topicId }, opts(now))),
    }),
  ).toBeNull();
}
