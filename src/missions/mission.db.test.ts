/**
 * Daily missions (Stage 32b) with the database: the mission is kept for the South African day,
 * steps are ticked by activities from anywhere in the app (one activity, one step), swaps and
 * "carry on" work, the bonus is given once and the daily XP cap holds, the parent's switch only
 * hides missions, and another family or another child can neither see nor change a mission.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Prisma } from "@/generated/prisma/client";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { createEvent, purgeOldEvents } from "@/lib/calendar";
import { deleteChild, exportChildData } from "@/lib/child-data";
import { giveAccountConsent } from "@/lib/consent";
import { ChildNotFoundError, createChild, getChild } from "@/lib/learners";
import { setStudyDay, todaysSession } from "@/lib/study";
import { scriptedAnswer, startPractice, submitAnswer } from "@/practice/session";
import { XP_DAILY_CAP } from "@/practice/xp";
import {
  MAX_SWAPS,
  markBookStepDone,
  missionEnd,
  missionFacts,
  missionsForParent,
  setMissionsOn,
  startStep,
  swapStep,
  termOf,
  todaysMission,
  type StoredStep,
} from "./mission";
import { RULES } from "./plan";

const db = testDb();
/** Monday 1 March 2027, 12:00 in South Africa (10:00 UTC): a study day by default. */
const NOW = new Date("2027-03-01T10:00:00Z");
const later = (minutes: number, from = NOW) => new Date(from.getTime() + minutes * 60_000);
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

async function family(email: string, gradeNumber = 5, nickname = "Lindi") {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname,
    gradeNumber,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return { parentId: parent.id, child: await getChild(db, parent.id, c.id) };
}
type Child = Awaited<ReturnType<typeof family>>["child"];

/** Finish a whole round on a topic (every answer right). Returns the round's id. */
async function finishRound(child: Child, topicId: string, size: 5 | 10, at: Date) {
  const id = await startPractice(db, child, topicId, { allowDraftContent: true, now: at, size });
  expect(id).not.toBeNull();
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: id! } });
  const n = (s.plan as { items: unknown[] }).items.length;
  for (let i = 0; i < n; i++) {
    const answer = await scriptedAnswer(db, id!, i, true);
    await submitAnswer(db, child.id, { sessionId: id!, index: i, answer }, at);
  }
  return id!;
}

/** Replace today's steps (to test ticking with exactly the steps we want). */
async function setSteps(childId: string, steps: Partial<StoredStep>[]) {
  const full = steps.map((s) => ({
    size: 10,
    minutes: 10,
    reason: { code: "new" },
    swaps: 0,
    swappedAway: [],
    doneBy: null,
    ...s,
  }));
  await db.dailyMission.updateMany({
    where: { learnerProfileId: childId },
    data: { steps: full as unknown as Prisma.InputJsonValue },
  });
}

/** A Grade 5 Maths topic that has practice questions. */
const mathsTopics = (take = 3) =>
  db.topic.findMany({
    where: {
      subject: { code: "MATH" },
      grade: { number: 5 },
      kind: "topic",
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    take,
  });
const topicRef = (t: { id: string; title: string }) => ({
  id: t.id,
  subjectCode: "MATH",
  title: t.title,
});

describe("keeping the day's mission", () => {
  it("is made once per South African day and kept, even when things change", async () => {
    const { child } = await family("a@example.com");
    const m = await todaysMission(db, child, opts);
    expect(m).not.toBeNull();
    expect(m!.day).toBe("2027-03-01");
    expect(m!.steps.length).toBeGreaterThan(0);
    expect(m!.steps.length).toBeLessThanOrEqual(RULES.maxSteps);
    // Something the child does later in the day does not reshuffle the mission.
    const [t] = await mathsTopics(1);
    await finishRound(child, t.id, 10, later(30));
    const again = await todaysMission(db, child, { ...opts, now: later(60) });
    expect(again!.id).toBe(m!.id);
    expect(again!.steps.map((s) => s.topic.id)).toEqual(m!.steps.map((s) => s.topic.id));
  });

  it("uses South African days: 23:59 is still today, 00:01 is a new day (on a UTC server)", async () => {
    const { child } = await family("a@example.com");
    const m = await todaysMission(db, child, opts);
    const late = await todaysMission(db, child, { ...opts, now: new Date("2027-03-01T21:59:00Z") });
    expect(late!.id).toBe(m!.id);
    const next = await todaysMission(db, child, { ...opts, now: new Date("2027-03-01T22:01:00Z") });
    expect(next!.id).not.toBe(m!.id);
    expect(next!.day).toBe("2027-03-02");
    expect(await db.dailyMission.count({ where: { learnerProfileId: child.id } })).toBe(2);
  });

  it("is made once even when two requests arrive together", async () => {
    const { child } = await family("a@example.com");
    const [a, b] = await Promise.all([
      todaysMission(db, child, opts),
      todaysMission(db, child, opts),
    ]);
    expect(a!.id).toBe(b!.id);
    expect(await db.dailyMission.count()).toBe(1);
  });

  it("gives no mission on a day the parent skipped, and a full one on an extra day", async () => {
    const { parentId, child } = await family("a@example.com");
    await setStudyDay(db, parentId, child.id, "2027-03-01", "skip", true, NOW);
    expect((await todaysMission(db, child, opts))!.steps).toEqual([]);
    // Saturday 6 March is not a study day: an extra day gets a full mission.
    const sat = new Date("2027-03-06T08:00:00Z");
    await setStudyDay(db, parentId, child.id, "2027-03-06", "extra", true, sat);
    const facts = await missionFacts(db, child, { ...opts, now: sat });
    expect(facts.studyDay).toBe("extra");
  });

  it("knows the term by the month (an approximation until term dates are in the app)", () => {
    expect([termOf("2027-01-15"), termOf("2027-03-31"), termOf("2027-04-01")]).toEqual([1, 1, 2]);
    expect([termOf("2027-09-30"), termOf("2027-10-01"), termOf("2027-12-31")]).toEqual([3, 4, 4]);
  });
});

describe("what goes into the mission", () => {
  it("prepares for a test from the study plan, with another subject keeping a place", async () => {
    const { parentId, child } = await family("a@example.com");
    const topics = await mathsTopics(2);
    await createEvent(
      db,
      parentId,
      child.id,
      {
        kind: "test",
        title: "Maths test",
        date: "2027-03-05",
        subjectCode: "MATH",
        topicIds: topics.map((t) => t.id),
      },
      opts,
    );
    const m = await todaysMission(db, child, opts);
    const kinds = m!.steps.map((s) => s.kind);
    expect(kinds[0]).toBe("get_ready");
    expect(m!.steps[0].reason).toMatchObject({ code: "test", testTitle: "Maths test" });
    // Test work takes at most about two-thirds of the 20 minutes.
    const testMinutes = m!.steps
      .filter((s) => s.kind === "get_ready" || s.kind === "book")
      .reduce((s, x) => s + x.minutes, 0);
    expect(testMinutes).toBeLessThanOrEqual(20 * RULES.testShare);
    expect(m!.steps.some((s) => s.topic.subjectCode !== "MATH")).toBe(true);
  });

  it("brings back a topic still being learned as Remember, a mastered one as Keep it strong", async () => {
    const { child } = await family("a@example.com");
    const [learning, mastered] = await mathsTopics(2);
    const objective = (topicId: string) =>
      db.objective.findFirstOrThrow({
        where: { topicId, questions: { some: { source: "template" } } },
      });
    await db.mastery.createMany({
      data: [
        {
          learnerProfileId: child.id,
          objectiveId: (await objective(learning.id)).id,
          level: "building_confidence",
          lastPractisedAt: new Date("2027-02-24T10:00:00Z"), // 5 days ago: due after 4
        },
        {
          learnerProfileId: child.id,
          objectiveId: (await objective(mastered.id)).id,
          level: "strong",
          lastPractisedAt: new Date("2027-02-10T10:00:00Z"), // 19 days ago: due after 14
        },
      ],
    });
    const m = await todaysMission(db, child, opts);
    const remember = m!.steps.find((s) => s.kind === "remember");
    const strong = m!.steps.find((s) => s.kind === "keep_strong");
    expect(remember).toMatchObject({ topic: { id: learning.id }, size: 5 });
    expect(remember!.reason).toMatchObject({ code: "revision", daysAgo: 5 });
    expect(strong).toMatchObject({ topic: { id: mastered.id }, size: 5 });
    const ids = m!.steps.map((s) => s.topic.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("works for Grade 1 and Grade 7 children", async () => {
    for (const [i, grade] of [1, 7].entries()) {
      const { child } = await family(`g${i}@example.com`, grade);
      const m = await todaysMission(db, child, opts);
      expect(m).not.toBeNull();
      for (const s of m!.steps) {
        const topic = await db.topic.findUniqueOrThrow({
          where: { id: s.topic.id },
          select: { grade: { select: { number: true } } },
        });
        expect(topic.grade.number).toBe(grade);
      }
    }
  });
});

describe("ticking steps", () => {
  it("ticks a step with a round finished anywhere in the app, started before the mission or not", async () => {
    const { child } = await family("a@example.com");
    const [a, b] = await mathsTopics(2);
    // Started before the mission was made, finished after: counts.
    const early = await startPractice(db, child, a.id, {
      allowDraftContent: true,
      now: later(-30),
    });
    await todaysMission(db, child, opts);
    await setSteps(child.id, [
      { kind: "new", topic: topicRef(a) },
      { kind: "remember", topic: topicRef(b), size: 5 },
    ]);
    const plan = await db.practiceSession.findUniqueOrThrow({ where: { id: early! } });
    const n = (plan.plan as { items: unknown[] }).items.length;
    for (let i = 0; i < n; i++)
      await submitAnswer(
        db,
        child.id,
        { sessionId: early!, index: i, answer: await scriptedAnswer(db, early!, i, true) },
        later(5),
      );
    const m = await todaysMission(db, child, { ...opts, now: later(6) });
    expect(m!.steps.map((s) => s.done)).toEqual([true, false]);
    // A full round also does a short step.
    await finishRound(child, b.id, 10, later(10));
    const done = await todaysMission(db, child, { ...opts, now: later(20) });
    expect(done!.steps.map((s) => s.done)).toEqual([true, true]);
    expect(done!.done).toBe(true);
  });

  it("does not count a round finished before the mission was made, or a short round for a full step", async () => {
    const { child } = await family("a@example.com");
    const [a, b] = await mathsTopics(2);
    await finishRound(child, a.id, 10, later(-60));
    await todaysMission(db, child, opts);
    await setSteps(child.id, [
      { kind: "new", topic: topicRef(a) },
      { kind: "in_class", topic: topicRef(b) },
    ]);
    await finishRound(child, b.id, 5, later(5));
    const m = await todaysMission(db, child, { ...opts, now: later(10) });
    expect(m!.steps.map((s) => s.done)).toEqual([false, false]);
  });

  it("never lets one round tick two steps", async () => {
    const { child } = await family("a@example.com");
    const [a] = await mathsTopics(1);
    await todaysMission(db, child, opts);
    await setSteps(child.id, [
      { kind: "new", topic: topicRef(a) },
      { kind: "remember", topic: topicRef(a), size: 5 },
    ]);
    await finishRound(child, a.id, 10, later(5));
    const m = await todaysMission(db, child, { ...opts, now: later(10) });
    expect(m!.steps.filter((s) => s.done)).toHaveLength(1);
    await finishRound(child, a.id, 5, later(15));
    const both = await todaysMission(db, child, { ...opts, now: later(20) });
    expect(both!.steps.every((s) => s.done)).toBe(true);
    const row = await db.dailyMission.findFirstOrThrow({ where: { learnerProfileId: child.id } });
    const ids = (row.steps as unknown as StoredStep[]).map((s) => s.doneBy);
    expect(new Set(ids).size).toBe(2);
  });

  it("ticks school-book revision with 'I did it', and only a book step", async () => {
    const { child } = await family("a@example.com");
    const [a, b] = await mathsTopics(2);
    await todaysMission(db, child, opts);
    await setSteps(child.id, [
      { kind: "book", topic: topicRef(a), size: null },
      { kind: "new", topic: topicRef(b) },
    ]);
    expect(await markBookStepDone(db, child, 1, opts)).toBe(false);
    expect(await markBookStepDone(db, child, 0, opts)).toBe(true);
    const m = await todaysMission(db, child, opts);
    expect(m!.steps.map((s) => s.done)).toEqual([true, false]);
  });
});

describe("starting, carrying on and swapping", () => {
  it("carries on the same round after the child leaves in the middle", async () => {
    const { child } = await family("a@example.com");
    const [a] = await mathsTopics(1);
    await todaysMission(db, child, opts);
    await setSteps(child.id, [{ kind: "remember", topic: topicRef(a), size: 5 }]);
    const first = await startStep(db, child, 0, opts);
    expect(first).toMatchObject({ ok: true, to: "session" });
    if (!first.ok || first.to !== "session") return;
    for (const i of [0, 1])
      await submitAnswer(db, child.id, {
        sessionId: first.sessionId,
        index: i,
        answer: await scriptedAnswer(db, first.sessionId, i, true),
      });
    const view = await todaysMission(db, child, opts);
    expect(view!.steps[0].progress).toEqual({ answered: 2 });
    expect(await startStep(db, child, 0, opts)).toEqual(first);
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id: first.sessionId } });
    expect((s.plan as { items: unknown[] }).items).toHaveLength(5);
  });

  it("a step promised this morning still opens after the parent changes the child's languages", async () => {
    const { child } = await family("a@example.com");
    const inEnglishFal = await db.topic.findFirstOrThrow({
      where: {
        grade: { number: child.gradeNumber },
        subject: { code: "ENGFAL" },
        curriculumVersion: { isActive: true },
        objectives: { some: { questions: { some: { source: "authored" } } } },
      },
    });
    await todaysMission(db, child, opts);
    await setSteps(child.id, [{ kind: "remember", topic: topicRef(inEnglishFal), size: 5 }]);
    // English is this child's Home Language now, so English First Additional is no longer taken.
    const now = { ...child, homeLanguage: "en" };
    expect(await startPractice(db, now, inEnglishFal.id, opts)).toBeNull();
    expect(await startStep(db, now, 0, opts)).toMatchObject({ ok: true, to: "session" });
  });

  it("opens the check-up for Fix a mix-up and refuses a step that is not there", async () => {
    const { child } = await family("a@example.com");
    const [a] = await mathsTopics(1);
    await todaysMission(db, child, opts);
    await setSteps(child.id, [{ kind: "fix", topic: topicRef(a), size: null }]);
    expect(await startStep(db, child, 0, opts)).toEqual({ ok: true, to: "topic", topicId: a.id });
    expect(await startStep(db, child, 3, opts)).toEqual({ ok: false });
    expect(await startStep(db, child, "x", opts)).toEqual({ ok: false });
  });

  it("swaps a step at most twice, never for a topic already in the mission", async () => {
    const { child } = await family("a@example.com");
    const m = await todaysMission(db, child, opts);
    expect(m!.steps[0].canSwap).toBe(true);
    const seen = [m!.steps[0].topic.id];
    for (let i = 0; i < MAX_SWAPS; i++) {
      expect(await swapStep(db, child, 0, opts)).toBe(true);
      const now = await todaysMission(db, child, opts);
      const ids = now!.steps.map((s) => s.topic.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(seen).not.toContain(ids[0]);
      seen.push(ids[0]);
    }
    const after = await todaysMission(db, child, opts);
    expect(after!.steps[0].canSwap).toBe(false);
    expect(await swapStep(db, child, 0, opts)).toBe(false);
  });

  it("swaps once when the child taps twice at the same moment", async () => {
    const { child } = await family("a@example.com");
    const m = await todaysMission(db, child, opts);
    const results = await Promise.all([swapStep(db, child, 0, opts), swapStep(db, child, 0, opts)]);
    expect(results.filter(Boolean)).toHaveLength(1);
    const row = await db.dailyMission.findUniqueOrThrow({ where: { id: m!.id } });
    expect((row.steps as unknown as StoredStep[])[0].swaps).toBe(1);
  });

  it("does not swap Get ready or a step already done", async () => {
    const { child } = await family("a@example.com");
    const [a, b] = await mathsTopics(2);
    await todaysMission(db, child, opts);
    await setSteps(child.id, [
      { kind: "get_ready", topic: topicRef(a) },
      { kind: "new", topic: topicRef(b) },
    ]);
    expect(await swapStep(db, child, 0, opts)).toBe(false);
    await finishRound(child, b.id, 10, later(5));
    await todaysMission(db, child, { ...opts, now: later(6) });
    expect(await swapStep(db, child, 1, { ...opts, now: later(7) })).toBe(false);
  });
});

describe("finishing, the bonus and the daily cap", () => {
  it("gives the bonus once, even when two requests finish the mission together", async () => {
    const { child } = await family("a@example.com");
    const [a] = await mathsTopics(1);
    await todaysMission(db, child, opts);
    await setSteps(child.id, [{ kind: "new", topic: topicRef(a) }]);
    await finishRound(child, a.id, 10, later(5));
    const [x, y] = await Promise.all([
      todaysMission(db, child, { ...opts, now: later(6) }),
      todaysMission(db, child, { ...opts, now: later(6) }),
    ]);
    expect(x!.done && y!.done).toBe(true);
    const bonus = await db.xpLedger.findMany({
      where: { learnerProfileId: child.id, reason: "mission_completed" },
    });
    expect(bonus).toHaveLength(1);
    expect(bonus[0].amount).toBe(10);
    const end = await missionEnd(db, child, { ...opts, now: later(7) });
    expect(end).toMatchObject({ xp: 10, bonus: 10, reachedDailyCap: false });
    expect(end!.topics.map((t) => t.id)).toEqual([a.id]);
  });

  it("refuses a second bonus row for the same mission in the database", async () => {
    const { child } = await family("a@example.com");
    const m = await todaysMission(db, child, opts);
    const row = { learnerProfileId: child.id, dailyMissionId: m!.id, amount: 10 };
    await db.xpLedger.create({ data: { ...row, reason: "mission_completed" } });
    await expect(
      db.xpLedger.create({ data: { ...row, reason: "mission_completed" } }),
    ).rejects.toThrow();
  });

  it("keeps the daily cap: a child already at the cap finishes with 0 XP and the kind message", async () => {
    const { child } = await family("a@example.com");
    const [a] = await mathsTopics(1);
    await db.xpLedger.create({
      data: {
        learnerProfileId: child.id,
        amount: XP_DAILY_CAP,
        reason: "session_completed",
        createdAt: later(-120),
      },
    });
    await todaysMission(db, child, opts);
    await setSteps(child.id, [{ kind: "new", topic: topicRef(a) }]);
    await finishRound(child, a.id, 10, later(5));
    expect((await todaysMission(db, child, { ...opts, now: later(6) }))!.done).toBe(true);
    const end = await missionEnd(db, child, { ...opts, now: later(7) });
    expect(end).toMatchObject({ xp: 0, bonus: 0, reachedDailyCap: true });
    const today = await db.xpLedger.aggregate({
      where: { learnerProfileId: child.id },
      _sum: { amount: true },
    });
    expect(today._sum.amount).toBe(XP_DAILY_CAP);
  });

  it("shows no end screen before the mission is finished", async () => {
    const { child } = await family("a@example.com");
    await todaysMission(db, child, opts);
    expect(await missionEnd(db, child, opts)).toBeNull();
  });
});

describe("the parent", () => {
  it("sees 14 days and today's steps with reasons, in English", async () => {
    const { parentId, child } = await family("a@example.com");
    await todaysMission(db, child, { ...opts, now: new Date("2027-02-10T10:00:00Z") }); // too old
    await todaysMission(db, child, { ...opts, now: new Date("2027-02-26T10:00:00Z") });
    await todaysMission(db, child, opts);
    const p = await missionsForParent(db, parentId, child.id, { now: NOW });
    expect(p.missionsOn).toBe(true);
    expect(p.days.map((d) => d.day)).toEqual(["2027-03-01", "2027-02-26"]);
    expect(p.today.length).toBeGreaterThan(0);
    expect(p.today[0].reason.code).toBeDefined();
  });

  it("turns missions off for one child only; the study plan and topics are unchanged", async () => {
    const { parentId, child } = await family("a@example.com");
    const sibling = await createChild(db, parentId, {
      nickname: "Thabo",
      gradeNumber: 4,
      avatarKey: "zebra",
      pin: "1234",
      consent: true,
    });
    const before = await todaysSession(db, child, opts);
    await setMissionsOn(db, parentId, child.id, false);
    expect(await todaysMission(db, child, opts)).toBeNull();
    expect(await startStep(db, child, 0, opts)).toEqual({ ok: false });
    expect(await swapStep(db, child, 0, opts)).toBe(false);
    const after = await todaysSession(db, child, opts);
    expect(after.plan).toEqual(before.plan);
    const [a] = await mathsTopics(1);
    expect(await startPractice(db, child, a.id, { allowDraftContent: true })).not.toBeNull();
    const thabo = await getChild(db, parentId, sibling.id);
    expect(await todaysMission(db, thabo, opts)).not.toBeNull();
    // Back on: a new mission the next time the child opens the app.
    await setMissionsOn(db, parentId, child.id, true);
    expect(await todaysMission(db, child, opts)).not.toBeNull();
  });
});

describe("access", () => {
  it("another family can neither see the missions nor change the switch", async () => {
    const mine = await family("a@example.com");
    const other = await family("b@example.com", 5, "Sipho");
    await todaysMission(db, mine.child, opts);
    await expect(missionsForParent(db, other.parentId, mine.child.id)).rejects.toThrow(
      ChildNotFoundError,
    );
    await expect(setMissionsOn(db, other.parentId, mine.child.id, false)).rejects.toThrow(
      ChildNotFoundError,
    );
    expect((await missionsForParent(db, mine.parentId, mine.child.id)).missionsOn).toBe(true);
  });

  it("another child cannot start, swap or tick someone else's mission", async () => {
    const mine = await family("a@example.com");
    const other = await family("b@example.com", 5, "Sipho");
    const m = await todaysMission(db, mine.child, opts);
    const before = await db.dailyMission.findUniqueOrThrow({ where: { id: m!.id } });
    // Sipho has no mission today: his calls only ever look at his own.
    expect(await startStep(db, other.child, 0, opts)).toEqual({ ok: false });
    expect(await swapStep(db, other.child, 0, opts)).toBe(false);
    expect(await markBookStepDone(db, other.child, 0, opts)).toBe(false);
    expect(await missionEnd(db, other.child, opts)).toBeNull();
    // Sipho's own round on the same topic does not tick Lindi's step.
    await finishRound(other.child, m!.steps[0].topic.id, 10, later(5)).catch(() => null);
    await todaysMission(db, mine.child, { ...opts, now: later(10) });
    const after = await db.dailyMission.findUniqueOrThrow({ where: { id: m!.id } });
    expect(after.steps).toEqual(before.steps);
  });
});

describe("the child's data", () => {
  it("is in the data download, deleted with the child, and cleaned up after 3 months", async () => {
    const { parentId, child } = await family("a@example.com");
    await todaysMission(db, child, opts);
    const data = await exportChildData(db, parentId, child.id, NOW);
    expect(data.dailyMissions).toHaveLength(1);
    expect(data.dailyMissions[0].day).toBe("2027-03-01");
    expect(data.profile).toMatchObject({ missionsOn: true });

    await purgeOldEvents(db, [child.id], "2027-05-31"); // 91 days later: kept
    expect(await db.dailyMission.count()).toBe(1);
    await purgeOldEvents(db, [child.id], "2027-06-02"); // 93 days later: gone
    expect(await db.dailyMission.count()).toBe(0);

    await todaysMission(db, child, opts);
    await deleteChild(db, parentId, child.id, "Lindi");
    expect(await db.dailyMission.count()).toBe(0);
  });
});
