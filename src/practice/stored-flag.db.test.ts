/**
 * The stored "needs practice" flag also ends with right answers straight after teaching. With
 * INTELLIGENT_HOME neither a challenge nor "you moved up a level" may follow from that (#117, WP01).
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { evidenceOf, improvedIn, progressFromOwnWork } from "@/evidence/child";
import { makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { resetConfigForTests } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { startMastery, topicOffers } from "./activities";
import {
  createSession,
  practiceView,
  scriptedAnswer,
  submitAnswer,
  submitHelp,
  tutorExample,
} from "./session";

const db = testDb();
const DAY = 86_400_000;
const T0 = new Date("2026-12-01T09:00:00Z");
const onDay = (d: number, minutes = 0) => new Date(+T0 + d * DAY + minutes * 60_000);
const opts = { allowDraftContent: true };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
});
afterAll(async () => {
  vi.unstubAllEnvs();
  resetConfigForTests();
  await db.$disconnect();
});
const home = (on: boolean) => {
  vi.stubEnv("INTELLIGENT_HOME", String(on));
  resetConfigForTests();
};

/** Rounds of ten questions on one objective (dividing with a remainder), one round a day. */
async function setup() {
  const f = await makeFamily(db, "stored@example.com", "Neo");
  await db.learnerProfile.update({ where: { id: f.childId }, data: { gradeNumber: 4 } });
  const learner = await getChild(db, f.parentId, f.childId);
  const topic = await db.topic.findFirstOrThrow({ where: { code: "G4-T2-02" } });
  const question = await db.question.findFirstOrThrow({
    where: { templateKey: "divide-remainder", objective: { topicId: topic.id } },
    include: {
      objective: {
        select: { topicId: true, status: true, topic: { select: { status: true } } },
      },
    },
  });
  const ids: string[] = [];
  const start = async (day: number, size = 10) => {
    const id = (await createSession(db, learner, topic.id, [question], {
      ...opts,
      now: onDay(day),
      size,
      activity: "round",
    }))!;
    ids.push(id);
    return id;
  };
  const answer = async (id: string, i: number, isRight: boolean, day: number) => {
    const given = await scriptedAnswer(db, id, i, isRight);
    return submitAnswer(db, f.childId, { sessionId: id, index: i, answer: given }, onDay(day, i));
  };
  const round = async (day: number, isRight: (i: number) => boolean, exampleFirst = false) => {
    const id = await start(day);
    if (exampleFirst) await tutorExample(db, f.childId, id);
    for (let i = 0; i < 10; i++) expect((await answer(id, i, isRight(i), day)).ok).toBe(true);
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    return (s.plan as { improvedObjectiveIds: string[] }).improvedObjectiveIds.length;
  };
  const now = async (day: number) => ({
    flag: (await db.mastery.findFirstOrThrow({ where: { learnerProfileId: f.childId } }))
      .needsPractice,
    difficulty: (await progressFromOwnWork(db, f.childId, [topic.id]))[0].difficulty,
    offered: (await topicOffers(db, learner, topic.id, { ...opts, now: onDay(day) })).mastery,
    bonus: await db.xpLedger.count({ where: { reason: "weak_topic_improved" } }),
  });
  const challenge = (day: number) =>
    startMastery(db, learner, topic.id, { ...opts, now: onDay(day) });
  return {
    round,
    start,
    answer,
    now,
    challenge,
    ids,
    childId: f.childId,
    learner,
    topic,
    question,
  };
}
const wrong = () => false;
const right = () => true;

describe("right answers straight after teaching", () => {
  it.each([
    ["a wrong answer that was explained", (i: number) => i > 0, false],
    ["Show me how", right, true],
  ])("after %s: no challenge and no 'up a level'", async (_name, answers, example) => {
    home(true);
    const t = await setup();
    await t.round(0, wrong);
    await t.round(3, wrong);
    expect(await t.now(3)).toMatchObject({ flag: true, difficulty: "established" });

    expect(await t.round(6, answers, example)).toBe(0);
    // The stored flag has gone, and the difficulty has not.
    expect(await t.now(6)).toEqual({
      flag: false,
      difficulty: "established",
      offered: false,
      bonus: 0,
    });
    expect(await t.challenge(6)).toBeNull();

    // Another day, alone: now it is the child's own, and it is said once.
    let said = 0;
    for (const day of [9, 12, 15]) said += await t.round(day, right);
    expect(said).toBe(1);
    expect(await t.now(15)).toEqual({
      flag: false,
      difficulty: "not_established",
      offered: true,
      bonus: 1,
    });
    expect(await t.challenge(15)).not.toBeNull();
  });

  it("without INTELLIGENT_HOME nothing changes: the stored flag decides", async () => {
    home(false);
    const t = await setup();
    await t.round(0, wrong);
    await t.round(3, wrong);
    expect((await t.now(3)).offered).toBe(false);
    expect(await t.round(6, (i) => i > 0)).toBe(1);
    expect(await t.now(6)).toMatchObject({ flag: false, offered: true, bonus: 1 });
  });
});

describe("improvement that is real is said, and no more than it is", () => {
  /** Two bad rounds, then one alone on the SAME day as the second bad one. */
  async function sameDay() {
    home(true);
    const t = await setup();
    await t.round(0, wrong);
    await t.round(3, wrong);
    return { ...t, last: await t.round(3.1, right) };
  }

  it("the same day is enough: it needs the child's own answers, not a later day", async () => {
    const t = await sameDay();
    expect(t.last).toBe(1);
    expect(await t.now(3.1)).toMatchObject({ difficulty: "not_established", bonus: 1 });
    // Improvement only: none of it was after a break, so nothing says it is remembered.
    const evidence = await evidenceOf(db, t.childId);
    expect(evidence.map((a) => a.how)).not.toContain("after_break");
  });

  it.each([
    ["with Show me how", { exampleShown: true }],
    ["when the question is no longer known", { questionId: null }],
  ])("the same answers %s do not count as improvement", async (_name, data) => {
    const t = await sameDay();
    const last = t.ids[2];
    expect(await improvedIn(db, t.childId, last)).toEqual([t.question.objectiveId]);
    await db.attempt.updateMany({ where: { practiceSessionId: last }, data });
    expect(await improvedIn(db, t.childId, last)).toEqual([]);
  });

  it("nor on questions the child met before", async () => {
    const t = await sameDay();
    const last = t.ids[2];
    const old = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: t.ids[0] } });
    await db.attempt.updateMany({
      where: { practiceSessionId: last },
      data: { shown: old.shown as object },
    });
    expect(await improvedIn(db, t.childId, last)).toEqual([]);
  });

  it("nor answers whose question was found wrong later: they are withdrawn", async () => {
    const t = await sameDay();
    const last = t.ids[2];
    for (const x of await db.attempt.findMany({ where: { practiceSessionId: last } })) {
      const shown = { ...(x.shown as object), authoredKey: "NST-G5-T4-03-04-Q1" };
      await db.attempt.update({ where: { id: x.id }, data: { shown, questionId: null } });
    }
    const evidence = (await evidenceOf(db, t.childId)).filter((x) => x.session === last);
    expect(evidence.every((x) => x.withdrawn)).toBe(true);
    expect(await improvedIn(db, t.childId, last)).toEqual([]);
  });

  it("a wrong last answer: said once when the round is marked, and help after it adds nothing", async () => {
    home(true);
    const t = await setup();
    await t.round(0, wrong);
    await t.round(3, wrong);
    expect(await t.round(6, (i) => i < 9)).toBe(1);
    const id = t.ids[2];
    const help = (await practiceView(db, t.childId, id))!.help!;
    await submitHelp(db, t.childId, { sessionId: id, index: 9, step: help.step, gaveUp: true });
    expect((await t.now(6)).bonus).toBe(1);
  });

  it("a round of mixed work names only the part that got better", async () => {
    const t = await sameDay();
    const other = await db.objective.findFirstOrThrow({
      where: { topicId: t.topic.id, id: { not: t.question.objectiveId } },
    });
    // One answer of the last round was on another part of the topic.
    await db.attempt.updateMany({
      where: { practiceSessionId: t.ids[2], questionIndex: 9 },
      data: { objectiveId: other.id },
    });
    expect(await improvedIn(db, t.childId, t.ids[2])).toEqual([t.question.objectiveId]);
  });

  it.each([
    ["bad", wrong],
    ["good", right],
  ])(
    "an older round keeps what it earned after later %s rounds, and they get no part of it",
    async (_name, later) => {
      const t = await sameDay();
      const earned = t.ids[2];
      for (const day of [6, 9]) expect(await t.round(day, later)).toBe(0);
      expect((await t.now(9)).difficulty).toBe(later === wrong ? "established" : "not_established");
      const said = await Promise.all(t.ids.map((id) => improvedIn(db, t.childId, id)));
      expect(said).toEqual([[], [], [t.question.objectiveId], [], []]);
      expect((await t.now(9)).bonus).toBe(1);

      // Later work does not change it; finding out that its own answers cannot count does.
      await db.attempt.updateMany({
        where: { practiceSessionId: earned },
        data: { questionId: null },
      });
      expect(await improvedIn(db, t.childId, earned)).toEqual([]);
    },
  );

  it("help or a lesson opened afterwards does not reach back into an older round", async () => {
    home(true);
    const t = await setup();
    await t.round(0, wrong);
    await t.round(3, wrong);
    // Opened first and left open, with one answer given.
    const open = await t.start(3.05);
    await t.answer(open, 0, true, 3.05);
    expect(await t.round(3.1, right)).toBe(1);
    const earned = t.ids.at(-1)!;
    await tutorExample(db, t.childId, open);
    expect(await improvedIn(db, t.childId, earned)).toEqual([t.question.objectiveId]);
    await t.answer(open, 1, true, 3.2);
    expect(await improvedIn(db, t.childId, earned)).toEqual([t.question.objectiveId]);
  });

  it("two rounds open at once: the one that finished first is credited, once", async () => {
    home(true);
    const t = await setup();
    await t.round(0, wrong);
    await t.round(3, wrong);
    const open = await t.start(3.05);
    for (let i = 0; i < 9; i++) await t.answer(open, i, true, 3.05);
    expect(await t.round(3.1, right)).toBe(1);
    const quicker = t.ids.at(-1)!;
    await t.answer(open, 9, true, 3.2);
    expect(await improvedIn(db, t.childId, quicker)).toEqual([t.question.objectiveId]);
    expect(await improvedIn(db, t.childId, open)).toEqual([]);
    expect((await t.now(3.2)).bonus).toBe(1);
  });

  it("rounds left open and going badly keep a difficulty from being called over", async () => {
    home(true);
    const t = await setup();
    await t.round(0, wrong);
    await t.round(3, wrong);
    const good = await t.start(3.05);
    for (let i = 0; i < 9; i++) await t.answer(good, i, true, 3.05);
    for (const day of [3.1, 3.15]) {
      const open = await t.start(day);
      for (let i = 0; i < 9; i++) await t.answer(open, i, false, day);
    }
    await t.answer(good, 9, true, 3.2);
    expect(await t.now(3.2)).toMatchObject({ difficulty: "established", bonus: 0 });
    expect(await improvedIn(db, t.childId, good)).toEqual([]);
  });

  it("another child's round tells nothing", async () => {
    const t = await sameDay();
    const other = await makeFamily(db, "other@example.com", "Ayo");
    expect(await improvedIn(db, other.childId, t.ids[2])).toEqual([]);
  });
});

describe("harder questions come without an announcement", () => {
  const played = async (on: boolean) => {
    home(on);
    const t = await setup();
    const id = await t.start(0, 4);
    const out: { levelUp: boolean; keys: string[] }[] = [];
    // Wrong and explained first: the two right answers after it come straight after teaching.
    for (let i = 0; i < 4; i++) {
      const r = await t.answer(id, i, i > 0, 0);
      if (!r.ok) throw new Error(r.reason);
      out.push({ levelUp: r.levelUp, keys: Object.keys(r).sort() });
    }
    const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    const levels = (plan as { items: { level?: number }[] }).items.map((x) => x.level);
    return { out, levels };
  };
  it("with INTELLIGENT_HOME nothing is said and the levels climb the same; without it, as before", async () => {
    const on = await played(true);
    await db.user.deleteMany();
    await db.learnerProfile.deleteMany();
    const off = await played(false);
    expect(on.out.map((x) => x.levelUp)).toEqual([false, false, false, false]);
    expect(off.out.map((x) => x.levelUp)).toEqual([false, false, true, false]);
    // The reply has the same parts, so no other word about it travels to the website or the phone.
    expect(on.out.map((x) => x.keys)).toEqual(off.out.map((x) => x.keys));
    expect(on.levels).toEqual(off.levels);
    expect(on.levels.at(-1)).toBeGreaterThan(on.levels[2]!);
  });
});
