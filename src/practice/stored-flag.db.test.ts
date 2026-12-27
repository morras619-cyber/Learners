/**
 * The stored "needs practice" flag also ends with right answers straight after teaching. With
 * INTELLIGENT_HOME neither a challenge nor "you moved up a level" may follow from that (#117, WP01).
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { progressFromOwnWork } from "@/evidence/child";
import { makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { resetConfigForTests } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { startMastery, topicOffers } from "./activities";
import { createSession, scriptedAnswer, submitAnswer, tutorExample } from "./session";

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
  const round = async (day: number, right: (i: number) => boolean, exampleFirst = false) => {
    const id = (await createSession(db, learner, topic.id, [question], {
      ...opts,
      now: onDay(day),
      size: 10,
      activity: "round",
    }))!;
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
  return { round, now, challenge };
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
