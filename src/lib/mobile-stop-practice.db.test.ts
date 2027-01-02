/**
 * Question 336 and the review point on issue #51: extra practice on the phone, before and after
 * the child stops, on the improved Brain (B51_SLICE1). Through the real phone routes with a real
 * child session, and with the phone's OWN code for what its "What's next" card says and does
 * (mobile/tutorFlow.cjs, drawn by mobile/LiveTutor.js). The phone has no other way into extra
 * practice: that card is it. Made-up children only; not seen on a real phone.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown }));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});

import { POST as journeyExtra } from "@/app/api/mobile/v1/journeys/extra/route";
import { POST as journeyStop } from "@/app/api/mobile/v1/journeys/[sessionId]/stop/route";
import { GET as nextRoute } from "@/app/api/mobile/v1/next/route";
import { POST as memoryStart } from "@/app/api/mobile/v1/practice/memory/route";
import { GET as openRounds } from "@/app/api/mobile/v1/practice/open/route";
import { POST as practiceStart } from "@/app/api/mobile/v1/practice/route";
import { GET as testList, POST as testStart } from "@/app/api/mobile/v1/tests/route";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { addDays, createEvent, todayInSA } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import {
  checkupAnswers,
  driveSitting,
  makeFamily,
  skillRow,
} from "@/learning/engine/__fixtures__/journeys";
import { startSkillSitting } from "@/learning/engine/sitting";
import phone from "../../mobile/tutorFlow.cjs";

const { tutorNext, tutorWords } = phone as unknown as {
  tutorNext: (data: unknown) => { next: { kind: string; skillId?: string; topicId?: string } };
  tutorWords: (data: unknown, afrikaans: boolean) => { status: string; label: string; go: boolean };
};

const db = testDb();
state.db = db;
const SKILL = "FR6-ADDSUB";

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => {
  for (const [k, v] of [
    ["TEACHING_ENGINE", "true"],
    ["ALLOW_DRAFT_CONTENT", "true"],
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

const URL_ = "https://example.test/api/mobile/v1/x";
const get = (token: string) => new Request(URL_, { headers: { authorization: `Bearer ${token}` } });
const post = (token: string, body: unknown) =>
  new Request(URL_, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });

/** A signed-in phone child with the mix-up, today's check-up done and today's sitting open. */
async function child(email: string) {
  const f = await makeFamily(db, email);
  const now = new Date();
  await checkupAnswers(db, f.childId, SKILL, now, {
    answers: 6,
    right: 0,
    days: 3,
    code: "ADDS_TOPS_AND_BOTTOMS",
  });
  // The earlier ideas are fine, so nothing else is taught first.
  await checkupAnswers(db, f.childId, "FR5-EQUIV", now, { answers: 5, right: 5, days: 3 });
  await checkupAnswers(db, f.childId, "FR5-ADDSUB", now, { answers: 5, right: 5, days: 3 });
  const skill = await skillRow(db, SKILL);
  await setClassTopic(db, f.childId, skill.topicId, {
    gradeNumber: 6,
    homeLanguage: f.learner.homeLanguage,
    artForms: [],
    allowDraftContent: true,
  } as Parameters<typeof setClassTopic>[3]);
  // Today's check-up is done, so the next step is not another one.
  await db.practiceSession.create({
    data: {
      learnerProfileId: f.childId,
      topicId: skill.topicId,
      kind: "checkup",
      completedAt: now,
    },
  });
  const { token: device } = await createFamilyDevice(db, f.parentId);
  const login = await childLogin(db, device, f.childId, "1234");
  if (!login.ok) throw new Error("login failed");
  const s = await startSkillSitting(db, f.learner, skill.id, now);
  if (!s.ok) throw new Error("no sitting");
  return { ...f, skill, token: login.sessionToken, sessionId: s.sessionId };
}
const next = async (token: string) => {
  const r = await nextRoute(get(token));
  expect(r.status).toBe(200);
  return tutorNext(await r.json());
};

describe("extra practice on the phone, before and after a stop", () => {
  it("control: today's sitting done, the card offers extra practice and the route starts it", async () => {
    const k = await child("extra-ok@example.test");
    expect(
      await driveSitting(db, k.learner, k.sessionId, new Date(), { answer: (q) => q.answer }),
    ).toBeNull();
    const data = await next(k.token);
    expect(data.next).toMatchObject({ kind: "practice", skillId: k.skill.id });
    expect(tutorWords(data, false)).toMatchObject({ label: "Practise more", go: true });
    expect(tutorWords(data, true)).toMatchObject({ label: "Oefen nog", go: true });
    const r = await journeyExtra(post(k.token, { skillId: k.skill.id }));
    expect(r.status).toBe(200);
  }, 120_000);

  it("after the child stops, the card never offers it, the route refuses, other topics stay open", async () => {
    const k = await child("extra-stopped@example.test");
    const stopped = await journeyStop(post(k.token, {}), {
      params: Promise.resolve({ sessionId: k.sessionId }),
    });
    expect(stopped.status).toBe(200);

    const data = await next(k.token);
    expect(data.next.kind).not.toBe("practice");
    expect(data.next.skillId).not.toBe(k.skill.id);
    for (const afrikaans of [false, true])
      expect(tutorWords(data, afrikaans).label).not.toMatch(/^(Practise more|Oefen nog)$/);

    const r = await journeyExtra(post(k.token, { skillId: k.skill.id }));
    expect(r.status).toBe(404);
    expect(
      await db.practiceSession.count({
        where: { learnerProfileId: k.childId, kind: "journey" },
      }),
    ).toBe(1);

    // Another topic's practice, which the child picks, still starts.
    const other = await db.topic.findFirstOrThrow({
      where: {
        subject: { code: "MATH" },
        grade: { number: 6 },
        kind: "topic",
        id: { not: k.skill.topicId },
        objectives: { some: { questions: { some: {} } } },
      },
    });
    const free = await practiceStart(post(k.token, { topicId: other.id }));
    expect([200, 201]).toContain(free.status);
  }, 120_000);

  it("with the homepage switch: a test or challenge begun before the stop is not handed back (review D3)", async () => {
    vi.stubEnv("INTELLIGENT_HOME", "true");
    resetConfigForTests();
    const k = await child("reuse-stopped@example.test");
    const [eventId] = await createEvent(
      db,
      k.parentId,
      k.childId,
      {
        kind: "test",
        title: "Fractions",
        date: addDays(todayInSA(), 9),
        subjectCode: "MATH",
        topicIds: [k.skill.topicId],
      },
      { allowDraftContent: true },
    );
    // Practised long ago, the whole topic: a memory challenge asks every skill of it.
    const objectives = await db.objective.findMany({
      where: { topicId: k.skill.topicId, questions: { some: {} } },
      select: { id: true },
    });
    for (const o of objectives)
      await db.mastery.create({
        data: {
          learnerProfileId: k.childId,
          objectiveId: o.id,
          attemptsCount: 10,
          correctCount: 9,
          sessionsCount: 2,
          lastPractisedAt: new Date(Date.now() - 20 * 86_400_000),
        },
      });
    const held = (
      await db.diagnosticSkillObjective.findMany({ where: { skillId: k.skill.id } })
    ).map((r) => r.objectiveId);
    const asksHeld = (plan: unknown) =>
      (plan as { items: { objectiveId: string }[] }).items.some((i) =>
        held.includes(i.objectiveId),
      );
    const test = async () => (await testStart(post(k.token, { eventId }))).json();
    const memory = async () => (await memoryStart(post(k.token, { subjectCode: "MATH" }))).json();
    const openTest = async () =>
      (await (await testList(get(k.token))).json()).tests.find(
        (t: { eventId: string }) => t.eventId === eventId,
      ).openTestId;
    const openIds = async () =>
      (await (await openRounds(get(k.token))).json()).open.map(
        (o: { sessionId: string }) => o.sessionId,
      );

    const t1 = await test();
    const m1 = await memory();
    const planOf = async (id: string) =>
      (await db.practiceTest.findUniqueOrThrow({ where: { id } })).plan;
    const roundOf = async (id: string) =>
      (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan;
    expect(asksHeld(await planOf(t1.testId))).toBe(true);
    expect(asksHeld(await roundOf(m1.sessionId))).toBe(true);
    // Control: before the stop, the same start sent again gives the same one back.
    expect(await test()).toMatchObject({ testId: t1.testId, resumed: true });
    expect(await memory()).toMatchObject({ sessionId: m1.sessionId, resumed: true });
    expect(await openTest()).toBe(t1.testId);
    // The Pizza Shop's check waits in the same way as on the website.
    const row = await db.practiceSession.findUniqueOrThrow({ where: { id: m1.sessionId } });
    const shop = await db.practiceSession.create({
      data: {
        learnerProfileId: k.childId,
        topicId: row.topicId,
        kind: "practice",
        activity: "game_check",
        plan: row.plan as object,
      },
    });
    expect(await openIds()).toEqual(expect.arrayContaining([m1.sessionId, shop.id]));

    const stopped = await journeyStop(post(k.token, {}), {
      params: Promise.resolve({ sessionId: k.sessionId }),
    });
    expect(stopped.status).toBe(200);
    expect(await openTest()).toBeNull();
    expect(await openIds()).not.toContain(shop.id);
    await db.practiceSession.delete({ where: { id: shop.id } });
    // Also when the parent has since put another topic on the calendar entry: the unfinished test
    // still asks what it was built from.
    const other = await db.topic.findFirstOrThrow({
      where: {
        subject: { code: "MATH" },
        grade: { number: 6 },
        id: { not: k.skill.topicId },
        objectives: { some: { questions: { some: { source: "template" } } } },
      },
    });
    const about = async (topicId: string) =>
      db.calendarEvent.update({
        where: { id: eventId },
        data: { topics: { deleteMany: {}, create: [{ topicId }] } },
      });
    await about(other.id);
    expect(await openTest()).toBeNull();
    await about(k.skill.topicId);
    expect(await openIds()).not.toContain(m1.sessionId);
    const t2 = await test();
    expect(t2.testId).not.toBe(t1.testId);
    expect(asksHeld(await planOf(t2.testId))).toBe(false);
    const m2 = await memory();
    expect(m2.sessionId).not.toBe(m1.sessionId);
    expect(asksHeld(await roundOf(m2.sessionId))).toBe(false);
  }, 120_000);
});
