/**
 * Question 390: the Pizza Shop's no-hints check follows the Brain's rests, through the same
 * planner functions as the challenges (FD-0088). The game itself always stays open to play.
 * Made-up children only; real rests and stops, nothing mocked.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { checkupAnswers, DAY, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { startSkillSitting, stopJourneySitting } from "@/learning/engine/sitting";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { heldObjectives } from "@/learning/planner/held-objectives";
import { resetConfigForTests } from "@/lib/config";
import { pizzaCall } from "./api";
import { type Card, kitchenTarget } from "./orders";

const db = testDb();
const SKILL = "FR6-ADDSUB";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const NOW = new Date("2027-06-01T08:00:00Z");
const opts = { allowDraftContent: true, now: NOW };

function setSwitches(home: string, slice1 = home) {
  for (const [k, v] of [
    ["TEACHING_ENGINE", "true"],
    ["ALLOW_DRAFT_CONTENT", "true"],
    ["INTELLIGENT_HOME", home],
    ["B51_SLICE1", slice1],
  ])
    vi.stubEnv(k, v);
  resetConfigForTests();
}
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => setSwitches("true"));
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

type Learner = Awaited<ReturnType<typeof makeFamily>>["learner"];
type Body = {
  gameId: string;
  check: { kind: string; topicId?: string };
  sessionId?: string;
};
const call = async (learner: Learner, raw: unknown) => {
  const r = await pizzaCall(db, learner, raw, opts);
  return { status: r.status, body: r.body as unknown as Body };
};
const check = async (learner: Learner, gameId: string) =>
  (await call(learner, { op: "view", gameId })).body.check;

/** A finished game on the fractions topic. With help on every order, or right first time. */
async function played(learner: Learner, topicId: string, help = false) {
  const { gameId } = (await call(learner, { op: "start", topicId })).body;
  for (let slot = 0; slot < 5; slot++) {
    if (help) await call(learner, { op: "help", gameId, slot });
    const g = await db.gameSession.findUniqueOrThrow({ where: { id: gameId } });
    const card = (g.orders as unknown as Card[])[slot];
    const target = kitchenTarget(card.kitchen);
    await call(learner, {
      op: "answer",
      gameId,
      slot,
      ...(target === null ? { choiceId: card.answerId } : { value: target }),
    });
    expect((await call(learner, { op: "served", gameId, slot })).status).toBe(200);
  }
  return gameId;
}

describe("the Pizza Shop's check follows the Brain's rests (question 390)", () => {
  it("a resting topic: no check and no push to practise it; playing stays open", async () => {
    const { learner } = await makeFamily(db, "pizza-rest@example.test");
    const { topicId } = await skillRow(db, SKILL);
    const good = await played(learner, topicId);
    const hard = await played(learner, topicId, true);
    // Offered before the rest, so the refusal below means something.
    expect(await check(learner, good)).toEqual({ kind: "offered", topicId });
    expect(await check(learner, hard)).toEqual({ kind: "practice", topicId });

    await referredJourney(db, learner.id, NOW);
    expect(await check(learner, good)).toEqual({ kind: "none" });
    expect(await check(learner, hard)).toEqual({ kind: "none" });
    expect((await call(learner, { op: "check", gameId: good })).status).toBe(409);
    expect(await db.practiceSession.count({ where: { activity: "game_check" } })).toBe(0);
    await played(learner, topicId);

    // Another child's rest changes nothing here, and the switch off is as it always was.
    const other = await makeFamily(db, "pizza-rest-other@example.test");
    const theirs = await played(other.learner, topicId);
    expect(await check(other.learner, theirs)).toEqual({ kind: "offered", topicId });
    setSwitches("false");
    expect(await check(learner, good)).toEqual({ kind: "offered", topicId });
    expect((await call(learner, { op: "check", gameId: good })).status).toBe(200);
  }, 600_000);

  it("a skill stopped for today is left out of the check; the rest of the topic is asked", async () => {
    const f = await makeFamily(db, "pizza-stop@example.test");
    const start = new Date(NOW.getTime() - DAY);
    await checkupAnswers(db, f.childId, SKILL, start, { answers: 6, right: 0, days: 3, code: MIX });
    await checkupAnswers(db, f.childId, "FR5-EQUIV", start, { answers: 5, right: 5, days: 3 });
    const { id: skillId, topicId } = await skillRow(db, SKILL);
    const s = await startSkillSitting(db, f.learner, skillId, NOW);
    if (!s.ok) throw new Error("no sitting");
    expect((await stopJourneySitting(db, f.childId, s.sessionId, NOW)).ok).toBe(true);
    const held = await heldObjectives(db, f.learner, [topicId], NOW);
    expect(held.size).toBe(1);

    const gameId = await played(f.learner, topicId);
    expect(await check(f.learner, gameId)).toEqual({ kind: "offered", topicId });
    const { sessionId } = (await call(f.learner, { op: "check", gameId })).body;
    const row = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    const ids = (row.plan as { items: { questionId: string }[] }).items.map((i) => i.questionId);
    expect(ids).toHaveLength(5);
    const asked = await db.question.findMany({ where: { id: { in: ids } } });
    expect(asked.filter((q) => held.has(q.objectiveId))).toEqual([]);

    // When every skill the child played is stopped, the check waits.
    const second = await played(f.learner, topicId);
    const g = await db.gameSession.findUniqueOrThrow({ where: { id: second } });
    const code = (await db.objective.findFirstOrThrow({ where: { id: { in: [...held] } } })).code;
    const orders = (g.orders as unknown as Card[]).map((c) => ({ ...c, objectiveCode: code }));
    await db.gameSession.update({ where: { id: second }, data: { orders: orders as never } });
    expect(await check(f.learner, second)).toEqual({ kind: "none" });
    expect((await call(f.learner, { op: "check", gameId: second })).status).toBe(409);
  }, 600_000);

  it("a check begun before the rest waits too, and is back when nothing holds it", async () => {
    const { learner } = await makeFamily(db, "pizza-begun@example.test");
    const { topicId } = await skillRow(db, SKILL);
    const gameId = await played(learner, topicId);
    const { sessionId } = (await call(learner, { op: "check", gameId })).body;
    expect(await check(learner, gameId)).toEqual({ kind: "started", sessionId });

    await referredJourney(db, learner.id, NOW);
    expect(await check(learner, gameId)).toEqual({ kind: "none" });
    expect((await call(learner, { op: "check", gameId })).status).toBe(409);
    // Nothing was deleted, and without the rest (switch off) the same check carries on.
    expect(await db.practiceSession.count({ where: { id: sessionId } })).toBe(1);
    setSwitches("false");
    expect(await check(learner, gameId)).toEqual({ kind: "started", sessionId });
    expect((await call(learner, { op: "check", gameId })).body.sessionId).toBe(sessionId);
  }, 600_000);

  it("a begun check waits only while a question still to come is on the held skill", async () => {
    const f = await makeFamily(db, "pizza-half@example.test");
    const { id: skillId, topicId } = await skillRow(db, SKILL);
    const gameId = await played(f.learner, topicId);
    const { sessionId } = (await call(f.learner, { op: "check", gameId })).body;
    const start = new Date(NOW.getTime() - DAY);
    await checkupAnswers(db, f.childId, SKILL, start, { answers: 6, right: 0, days: 3, code: MIX });
    await checkupAnswers(db, f.childId, "FR5-EQUIV", start, { answers: 5, right: 5, days: 3 });
    const s = await startSkillSitting(db, f.learner, skillId, NOW);
    if (!s.ok) throw new Error("no sitting");
    expect((await stopJourneySitting(db, f.childId, s.sessionId, NOW)).ok).toBe(true);
    const [held] = await heldObjectives(db, f.learner, [topicId], NOW);
    const free = await db.objective.findFirstOrThrow({ where: { topicId, id: { not: held } } });

    // The same check, with its questions' skills set by hand: held first, then only free ones.
    const row = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    const plan = row.plan as { items: { questionId: string }[] };
    const asks = (first: string, rest: string) =>
      db.practiceSession.update({
        where: { id: sessionId },
        data: {
          plan: {
            ...plan,
            items: plan.items.map((x, i) => ({ ...x, objectiveId: i === 0 ? first : rest })),
          } as never,
        },
      });
    await asks(free.id, free.id);
    expect(await check(f.learner, gameId)).toEqual({ kind: "started", sessionId });
    await asks(held, free.id);
    expect(await check(f.learner, gameId)).toEqual({ kind: "none" });
    // The held question is behind the child: what is left may be finished.
    await db.attempt.create({
      data: {
        practiceSessionId: sessionId!,
        learnerProfileId: f.childId,
        objectiveId: held,
        questionId: plan.items[0].questionId,
        questionIndex: 0,
        shown: {},
        answerGiven: "x",
        isCorrect: false,
      },
    });
    expect(await check(f.learner, gameId)).toEqual({ kind: "started", sessionId });
  }, 600_000);
});
