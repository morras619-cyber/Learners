/**
 * #67 gap 13: quick, memory and mastery challenges on the phone, through the real routes with real
 * phone sessions and made-up children. With the intelligent homepage switch the phone is told what
 * is offered; a topic the Brain rests today is left out of the offer AND of the round itself.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, home: true }));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/config", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/config")>();
  return {
    ...real,
    getConfig: () => ({
      ...real.getConfig(),
      allowDraftContent: true,
      intelligentHome: state.home,
    }),
  };
});

import { POST as masteryRoute } from "@/app/api/mobile/v1/practice/mastery/route";
import { POST as memoryRoute } from "@/app/api/mobile/v1/practice/memory/route";
import { POST as quickRoute } from "@/app/api/mobile/v1/practice/quick/route";
import { GET as subjectRoute } from "@/app/api/mobile/v1/subjects/[code]/route";
import { GET as topicRoute } from "@/app/api/mobile/v1/topics/[topicId]/route";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { DAY } from "@/learning/engine/__fixtures__/journeys";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild } from "@/lib/learners";

const db = testDb();
state.db = db;
let topics: { id: string; objectives: { id: string }[] }[] = [];
let fractions = "";

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  const withQuestions = {
    some: {
      questions: {
        some: { source: "template" as const, NOT: { templateKey: { startsWith: "puzzle." } } },
      },
    },
  };
  topics = await db.topic.findMany({
    where: {
      subject: { code: "MATH" },
      grade: { number: 6 },
      kind: "topic",
      diagnosticSkills: { none: {} },
      objectives: withQuestions,
    },
    select: {
      id: true,
      objectives: { where: { questions: withQuestions.some.questions }, select: { id: true } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    take: 2,
  });
}, 600_000);
beforeEach(() => {
  state.home = true;
});
afterAll(() => db.$disconnect());

let made = 0;
async function phoneChild() {
  const parent = await db.user.create({
    data: { email: `challenge-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 6,
    avatarKey: "lion",
    language: "en",
    homeLanguage: "en",
    pin: "1234",
    consent: true,
  });
  const { token: device } = await createFamilyDevice(db, parent.id);
  const login = await childLogin(db, device, child.id, "1234");
  if (!login.ok) throw new Error("login failed");
  return { id: child.id, token: login.sessionToken };
}

/** The child practised these objectives `daysAgo` days ago (the stored learning record). */
async function practised(childId: string, objectiveIds: string[], daysAgo: number) {
  for (const objectiveId of objectiveIds)
    await db.mastery.upsert({
      where: { learnerProfileId_objectiveId: { learnerProfileId: childId, objectiveId } },
      update: {},
      create: {
        learnerProfileId: childId,
        objectiveId,
        attemptsCount: 10,
        correctCount: 9,
        sessionsCount: 2,
        lastPractisedAt: new Date(Date.now() - daysAgo * DAY),
      },
    });
}
/** Two finished rounds with answers: what a mastery challenge asks for first. */
async function twoRounds(childId: string, topicId: string, objectiveId: string) {
  const question = await db.question.findFirstOrThrow({ where: { objectiveId } });
  for (const back of [3, 2]) {
    const at = new Date(Date.now() - back * DAY);
    await db.practiceSession.create({
      data: {
        learnerProfileId: childId,
        topicId,
        kind: "practice",
        activity: "round",
        plan: { items: [] },
        startedAt: at,
        completedAt: at,
        questionCount: 8,
        correctCount: 8,
        attempts: {
          create: Array.from({ length: 8 }, (_, questionIndex) => ({
            learnerProfileId: childId,
            questionId: question.id,
            objectiveId,
            questionIndex,
            answerGiven: "1",
            isCorrect: true,
            shown: {},
            answeredAt: at,
          })),
        },
      },
    });
  }
}
const auth = (token: string) => ({ authorization: `Bearer ${token}` });
const get = (token: string) => new Request("https://example.test", { headers: auth(token) });
const post = (token: string, body: unknown) =>
  new Request("https://example.test", {
    method: "POST",
    headers: { "content-type": "application/json", ...auth(token) },
    body: JSON.stringify(body),
  });
const subject = async (token: string) =>
  (await subjectRoute(get(token), { params: Promise.resolve({ code: "MATH" }) })).json();
const topic = async (token: string, topicId: string) =>
  (await topicRoute(get(token), { params: Promise.resolve({ topicId }) })).json();
/** The topics the questions of a started round come from. */
async function askedIn(sessionId: string) {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  const ids = (s.plan as { items: { questionId: string }[] }).items.map((i) => i.questionId);
  const rows = await db.question.findMany({
    where: { id: { in: ids } },
    select: { objective: { select: { topicId: true } } },
  });
  return { activity: s.activity, topics: new Set(rows.map((r) => r.objective.topicId)) };
}

describe("the challenges on the phone", () => {
  it("offered by the server and started: quick and memory on the subject, mastery on the topic", async () => {
    const child = await phoneChild();
    expect((await subject(child.token)).challenges).toEqual({ quick: false, memory: false });
    for (const t of topics)
      await practised(
        child.id,
        t.objectives.map((o) => o.id),
        10,
      );
    await practised(child.id, await fractionObjectives(), 10);
    await twoRounds(child.id, topics[0].id, topics[0].objectives[0].id);
    expect((await subject(child.token)).challenges).toEqual({ quick: true, memory: true });
    expect((await topic(child.token, topics[0].id)).challenges).toEqual({
      mastery: true,
      masteryTriedToday: false,
    });
    for (const [route, body, activity] of [
      [quickRoute, { subjectCode: "MATH" }, "quick"],
      [memoryRoute, { subjectCode: "MATH" }, "memory"],
      [masteryRoute, { topicId: topics[0].id }, "mastery"],
    ] as const) {
      const res = await route(post(child.token, body));
      expect(res.status).toBe(201);
      expect((await askedIn((await res.json()).sessionId)).activity).toBe(activity);
    }
  });

  it("with the switch off the phone is told nothing new, and the routes work as before", async () => {
    state.home = false;
    const child = await phoneChild();
    for (const t of topics)
      await practised(
        child.id,
        t.objectives.map((o) => o.id),
        1,
      );
    const data = await subject(child.token);
    expect(data).not.toHaveProperty("challenges");
    expect(data.offers.quick).toBe(true);
    expect(await topic(child.token, topics[0].id)).not.toHaveProperty("challenges");
    expect((await quickRoute(post(child.token, { subjectCode: "MATH" }))).status).toBe(201);
  });
});

/** The practised objectives of the fractions topic that the Brain leads. */
async function fractionObjectives() {
  const t = await db.topic.findFirstOrThrow({
    where: {
      subject: { code: "MATH" },
      grade: { number: 6 },
      diagnosticSkills: { some: { code: "FR6-ADDSUB" } },
    },
    select: { id: true, objectives: { where: { questions: { some: {} } }, select: { id: true } } },
  });
  fractions = t.id;
  return t.objectives.map((o) => o.id);
}

describe("a rest is respected", () => {
  it("a resting topic: no mastery challenge, and none of its questions in quick or memory", async () => {
    const child = await phoneChild();
    const resting = await fractionObjectives();
    await practised(child.id, resting, 10);
    for (const t of topics)
      await practised(
        child.id,
        t.objectives.map((o) => o.id),
        10,
      );
    await twoRounds(child.id, fractions, resting[0]);
    expect((await topic(child.token, fractions)).challenges.mastery).toBe(true);

    const held = await referredJourney(db, child.id, new Date());
    expect(held.topicId).toBe(fractions);
    expect((await topic(child.token, fractions)).challenges.mastery).toBe(false);
    expect((await masteryRoute(post(child.token, { topicId: fractions }))).status).toBe(404);
    for (const route of [quickRoute, memoryRoute]) {
      const res = await route(post(child.token, { subjectCode: "MATH" }));
      expect(res.status).toBe(201);
      expect((await askedIn((await res.json()).sessionId)).topics).not.toContain(fractions);
    }
  });

  it("nothing else practised: the subject offers no challenge at all while the topic rests", async () => {
    const child = await phoneChild();
    await practised(child.id, await fractionObjectives(), 10);
    await practised(child.id, [topics[0].objectives[0].id], 1);
    expect((await subject(child.token)).challenges.quick).toBe(true);
    await referredJourney(db, child.id, new Date());
    expect((await subject(child.token)).challenges).toEqual({ quick: false, memory: false });
    expect((await quickRoute(post(child.token, { subjectCode: "MATH" }))).status).toBe(404);
    expect((await memoryRoute(post(child.token, { subjectCode: "MATH" }))).status).toBe(404);
  });

  it("one child's rest never changes another family's child", async () => {
    const [one, other] = [await phoneChild(), await phoneChild()];
    for (const c of [one, other]) {
      const o = await fractionObjectives();
      await practised(c.id, o, 10);
      await twoRounds(c.id, fractions, o[0]);
    }
    await referredJourney(db, one.id, new Date());
    expect((await topic(one.token, fractions)).challenges.mastery).toBe(false);
    expect((await topic(other.token, fractions)).challenges.mastery).toBe(true);
  });
});
