/**
 * The stored "needs practice" flag also ends with right answers straight after teaching. With
 * INTELLIGENT_HOME neither a challenge nor "you moved up a level" may follow from that (#117, WP01).
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { difficultiesEndedBy, evidenceOf, progressFromOwnWork } from "@/evidence/child";
import { makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { resetConfigForTests } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { startMastery, topicOffers } from "./activities";
import { paramsForLevel } from "./levels";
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
  const round = async (day: number, right: (i: number) => boolean, exampleFirst = false) => {
    const id = (await createSession(db, learner, topic.id, [question], {
      ...opts,
      now: onDay(day),
      size: 10,
      activity: "round",
    }))!;
    ids.push(id);
    if (exampleFirst) await tutorExample(db, f.childId, id);
    for (let i = 0; i < 10; i++) {
      const answer = await scriptedAnswer(db, id, i, right(i));
      const input = { sessionId: id, index: i, answer };
      const r = await submitAnswer(db, f.childId, input, onDay(day, i));
      expect(r.ok).toBe(true);
    }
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
  return { round, now, challenge, ids, childId: f.childId, learner, topic, question };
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
    expect(await difficultiesEndedBy(db, t.childId, last)).toEqual([t.question.objectiveId]);
    await db.attempt.updateMany({ where: { practiceSessionId: last }, data });
    expect(await difficultiesEndedBy(db, t.childId, last)).toEqual([]);
  });

  it("nor on questions the child met before", async () => {
    const t = await sameDay();
    const last = t.ids[2];
    const old = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: t.ids[0] } });
    await db.attempt.updateMany({
      where: { practiceSessionId: last },
      data: { shown: old.shown as object },
    });
    expect(await difficultiesEndedBy(db, t.childId, last)).toEqual([]);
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
    expect(await difficultiesEndedBy(db, t.childId, last)).toEqual([]);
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
    expect(await difficultiesEndedBy(db, t.childId, t.ids[2])).toEqual([t.question.objectiveId]);
  });
});

describe("a harder question is not the child moving up a level", () => {
  const said = async (on: boolean) => {
    home(on);
    const t = await setup();
    const id = (await createSession(db, t.learner, t.topic.id, [t.question], {
      ...opts,
      now: onDay(0),
      size: 4,
      activity: "round",
    }))!;
    const out: string[] = [];
    // Wrong and explained first: the two right answers after it come straight after teaching.
    for (let i = 0; i < 4; i++) {
      const answer = await scriptedAnswer(db, id, i, i > 0);
      const r = await submitAnswer(db, t.childId, { sessionId: id, index: i, answer }, onDay(0, i));
      if (!r.ok) throw new Error(r.reason);
      out.push(r.levelUp ? "levelUp" : r.harderNext ? "harderNext" : "-");
    }
    return out;
  };
  it("with INTELLIGENT_HOME only the next question is spoken of; without it, as before", async () => {
    expect(await said(true)).toEqual(["-", "-", "harderNext", "-"]);
    await db.user.deleteMany();
    await db.learnerProfile.deleteMany();
    expect(await said(false)).toEqual(["-", "-", "levelUp", "-"]);
  });

  it("nothing is said after the last question, or where the next one is no harder", async () => {
    home(true);
    const t = await setup();
    const include = {
      objective: {
        select: { topicId: true, status: true, topic: { select: { status: true } } },
      },
    } as const;
    const grade4 = await db.question.findMany({
      where: { source: "template", objective: { topic: { grade: { number: 4 } } } },
      include,
    });
    // Some kinds of question (naming shapes, for example) are the same at every level.
    const at = (q: (typeof grade4)[number], l: 1 | 2) =>
      JSON.stringify(paramsForLevel(q.templateKey!, q.params, l));
    const flat = grade4.find((q) => at(q, 1) === at(q, 2))!;
    const climb = async (question: (typeof grade4)[number], size: number) => {
      const id = (await createSession(db, t.learner, question.objective.topicId, [question], {
        ...opts,
        now: onDay(size),
        size,
        activity: "round",
      }))!;
      const out: boolean[] = [];
      for (let i = 0; i < 2; i++) {
        const answer = await scriptedAnswer(db, id, i, true);
        const input = { sessionId: id, index: i, answer };
        const r = await submitAnswer(db, t.childId, input, onDay(size, i));
        out.push(r.ok && !!r.harderNext);
      }
      return out;
    };
    expect(await climb(t.question, 2)).toEqual([false, false]);
    expect(await climb(flat, 3)).toEqual([false, false]);
  });
});
