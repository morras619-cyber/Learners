/**
 * Founder decision #95: a topic check-up and the "Where are we?" check leave out a skill that rests
 * after a grown-up was asked to help, or that the child stopped for today; on the website and the
 * phone, also when it was begun before. Everything else is asked, and every answer stays.
 * Made-up children with real stops and rests.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, learner: undefined as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", () => ({
  requireChild: async () => ({ learner: state.learner, deviceId: "d" }),
}));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
  notFound: () => {
    throw new Error("not found");
  },
}));

import { POST as answerRoute } from "@/app/api/mobile/v1/checkups/[sessionId]/answer/route";
import { GET as viewRoute } from "@/app/api/mobile/v1/checkups/[sessionId]/route";
import { POST as startRoute } from "@/app/api/mobile/v1/checkups/route";
import { GET as resultRoute } from "@/app/api/mobile/v1/tests/[testId]/result/route";
import { POST as startTestRoute } from "@/app/api/mobile/v1/tests/route";
import { GET as stepsRoute } from "@/app/api/mobile/v1/topics/[topicId]/steps/route";
import { renderWholePage } from "@/app/kids/__fixtures__/render-page";
import { dxAnswerAction, startCheckupAction } from "@/app/kids/checkup/actions";
import CheckupPage from "@/app/kids/checkup/[sessionId]/page";
import { startCheckAction, testAnswerAction } from "@/app/kids/test/actions";
import TopicPage from "@/app/kids/topics/[topicId]/page";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { submitTestAnswer } from "@/exams/practice-test";
import { restingMessagesFor } from "@/i18n/resting";
import { DAY, makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { childOnSkill, phoneOf, stopSwitches } from "@/learning/planner/__fixtures__/stopped";
import { restingSkills } from "@/learning/planner/resting-skills";
import { createEvent } from "@/lib/calendar";
import { resetConfigForTests } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { startCheckupToday } from "./checkup-today";

const db = testDb();
state.db = db;
const opts = { allowDraftContent: true };
const SKIP = restingMessagesFor("en").skipped;

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => {
  for (const [k, v] of stopSwitches) vi.stubEnv(k, v);
  resetConfigForTests();
});
afterEach(async () => {
  vi.unstubAllEnvs();
  resetConfigForTests();
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

type Item = { skillId: string; objectiveId: string };
const went = (go: Promise<unknown>) =>
  go.then(
    () => "nowhere",
    (e: Error) => e.message,
  );
const items = async (id: string) =>
  (
    (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as unknown as {
      items: Item[];
    }
  ).items;
const at = <K extends string>(key: K, id: string) => ({
  params: Promise.resolve({ [key]: id } as Record<K, string>),
});
/**
 * A child on the skill with no earlier check-up answers, so that a check-up begins with every
 * skill of the topic (one that looks back at earlier skills would not ask this one anyway).
 */
async function child(email: string) {
  const k = await childOnSkill(db, email);
  await db.practiceSession.deleteMany({
    where: { learnerProfileId: k.learner.id, kind: "checkup" },
  });
  return k;
}
/** The skills `n` new check-ups of this child ask. */
async function askedSkills(learner: Awaited<ReturnType<typeof child>>["learner"], topicId: string) {
  const out = new Set<string>();
  for (let n = 0; n < 4; n++) {
    const r = await startCheckupToday(db, learner, topicId, opts);
    if (!r.ok) throw new Error(r.reason);
    for (const i of await items(r.sessionId)) out.add(i.skillId);
    await db.practiceSession.delete({ where: { id: r.sessionId } });
  }
  return out;
}
/** A check-up under way with the skill's questions at the end, or first; `answered` done. */
async function begun(
  k: Awaited<ReturnType<typeof child>>,
  skill: "last" | "now",
  answered: number,
) {
  const r = await startCheckupToday(db, k.learner, k.topicId, opts);
  if (!r.ok) throw new Error(r.reason);
  const all = await items(r.sessionId);
  const mine = all.filter((i) => i.skillId === k.skillId);
  const rest = all.filter((i) => i.skillId !== k.skillId);
  expect(mine.length).toBeGreaterThan(0);
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
  const order =
    skill === "last"
      ? [...rest, ...mine]
      : [...rest.slice(0, answered), ...mine, ...rest.slice(answered)];
  await db.practiceSession.update({
    where: { id: r.sessionId },
    data: { plan: { ...(s.plan as object), items: order } as never },
  });
  for (let index = 0; index < answered; index++)
    expect(
      await dxAnswerAction({ sessionId: r.sessionId, index, answer: "", notSure: true }),
    ).toMatchObject({ ok: true });
  return { id: r.sessionId, rest };
}
const page = (id: string) =>
  renderWholePage(
    CheckupPage({ params: Promise.resolve({ sessionId: id }), searchParams: Promise.resolve({}) }),
  );

describe("a topic check-up (#95)", () => {
  it("asks the skill until the child stops it, then only the other skills, and says so shortly", async () => {
    const k = await child("web@example.test");
    state.learner = k.learner;
    expect(await askedSkills(k.learner, k.topicId)).toContain(k.skillId);
    await k.stop();
    const after = await askedSkills(k.learner, k.topicId);
    expect(after).not.toContain(k.skillId);
    expect(after.size).toBeGreaterThan(0);
    const html = await renderWholePage(
      TopicPage({
        params: Promise.resolve({ topicId: k.topicId }),
        searchParams: Promise.resolve({}),
      }),
    );
    expect(html).toContain(SKIP);
    expect(await went(startCheckupAction(k.topicId))).toMatch(/^to:\/kids\/checkup\//);
    // Tomorrow the stop is over and the skill is asked again.
    expect(
      (
        await restingSkills(db, k.learner, [k.topicId], {
          ...opts,
          now: new Date(Date.now() + DAY),
        })
      ).size,
    ).toBe(0);
  });

  it("leaves out a skill resting after a grown-up was asked, for exactly the Brain's own rest", async () => {
    const f = await makeFamily(db, "rest@example.test");
    const learner = await getChild(db, f.parentId, f.childId);
    const { topicId, skillId } = await referredJourney(db, f.childId, new Date());
    const asked = await askedSkills(learner, topicId);
    expect(asked).not.toContain(skillId);
    expect(asked.size).toBeGreaterThan(0);
    const later = new Date(Date.now() + 14 * DAY);
    expect((await restingSkills(db, learner, [topicId], { ...opts, now: later })).size).toBe(0);
    // Another child, and the switch off: as before.
    const g = await makeFamily(db, "other@example.test");
    const other = await getChild(db, g.parentId, g.childId);
    expect(await askedSkills(other, topicId)).toContain(skillId);
    vi.stubEnv("INTELLIGENT_HOME", "false");
    resetConfigForTests();
    expect((await restingSkills(db, learner, [topicId], opts)).size).toBe(0);
  });

  it("begun before the stop: its questions still to come are taken out, the answers stay", async () => {
    const k = await child("begun@example.test");
    state.learner = k.learner;
    const c = await begun(k, "last", 2);
    const before = await items(c.id);
    await k.stop();
    await page(c.id);
    const left = await items(c.id);
    expect(left.map((i) => i.skillId)).not.toContain(k.skillId);
    expect(left).toEqual(before.filter((i) => i.skillId !== k.skillId));
    expect(left.length).toBeGreaterThan(2);
    expect(await db.attempt.count({ where: { practiceSessionId: c.id } })).toBe(2);
    expect(
      await dxAnswerAction({ sessionId: c.id, index: 2, answer: "", notSure: true }),
    ).toMatchObject({ ok: true });
  });

  it("begun before the stop, with the skill on the screen: not marked, and it ends with what was answered", async () => {
    const k = await child("screen@example.test");
    state.learner = k.learner;
    const c = await begun(k, "now", 2);
    await k.stop();
    expect(await dxAnswerAction({ sessionId: c.id, index: 2, answer: "", notSure: true })).toEqual({
      ok: false,
      reason: "not_found",
    });
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id: c.id } });
    expect(s.completedAt).not.toBeNull();
    expect(await items(c.id)).toHaveLength(2);
    expect(await db.attempt.count({ where: { practiceSessionId: c.id } })).toBe(2);
    expect(await page(c.id)).not.toContain("Question 3");
  });

  it("phone: the same, by the start, the topic and the check-up's own address", async () => {
    const k = await child("phone@example.test");
    state.learner = k.learner;
    const c = await begun(k, "now", 0);
    await k.stop();
    const phone = await phoneOf(db, k.parentId, k.learner.id);
    // Nothing was answered in it, so it is gone and a new one can start.
    const seen = await viewRoute(phone(`checkups/${c.id}`), at("sessionId", c.id));
    expect([seen.status, await seen.json()]).toEqual([404, { error: "not_available" }]);
    const steps = await (
      await stepsRoute(phone(`topics/${k.topicId}/steps`), at("topicId", k.topicId))
    ).json();
    expect(steps.checkup).toMatchObject({ doneToday: false, rests: SKIP });
    const start = await startRoute(phone("checkups", { topicId: k.topicId }));
    expect(start.status).toBe(201);
    const { sessionId } = await start.json();
    expect((await items(sessionId)).map((i) => i.skillId)).not.toContain(k.skillId);
    const answer = await answerRoute(
      phone(`checkups/${sessionId}/answer`, { index: 0, answer: "", notSure: true }),
      at("sessionId", sessionId),
    );
    expect(answer.status).toBe(200);
  });

  it("another family's stop changes nothing in this child's check-up, and cannot open it", async () => {
    const a = await child("a@example.test");
    const b = await child("b@example.test");
    state.learner = b.learner;
    const c = await begun(b, "last", 1);
    await a.stop();
    const before = await items(c.id);
    const phoneA = await phoneOf(db, a.parentId, a.learner.id);
    expect((await viewRoute(phoneA(`checkups/${c.id}`), at("sessionId", c.id))).status).toBe(404);
    await page(c.id);
    expect(await items(c.id)).toEqual(before);
    expect(await askedSkills(a.learner, a.topicId)).not.toContain(a.skillId);
  });
});

describe('the "Where are we?" check (#95)', () => {
  /** A Maths test in two weeks on the skill's topic and another one. */
  async function event(k: Awaited<ReturnType<typeof child>>, topics: string[]) {
    const date = new Date(Date.now() + 14 * DAY).toISOString().slice(0, 10);
    const [id] = await createEvent(
      db,
      k.parentId,
      k.learner.id,
      { kind: "test", title: "Maths test", date, subjectCode: "MATH", topicIds: topics },
      opts,
    );
    return id;
  }
  const planOf = async (id: string) =>
    (
      (await db.practiceTest.findUniqueOrThrow({ where: { id } })).plan as unknown as {
        items: Item[];
      }
    ).items;
  const testIdOf = (to: string) => /^to:\/kids\/test\/(.+)$/.exec(to)![1];

  it("website and phone: leaves out only the stopped skill, and its end says so", async () => {
    const k = await child("where@example.test");
    state.learner = k.learner;
    const eventId = await event(k, [k.topicId]);
    const first = testIdOf(await went(startCheckAction(eventId)));
    await submitTestAnswer(db, k.learner.id, { testId: first, index: 0, answer: "0" });
    const before = await planOf(first);
    await k.stop();
    const nowHeld = k.held.has(before[1].objectiveId);
    const refused = await testAnswerAction({ testId: first, index: 1, answer: "0" });
    if (nowHeld) expect(refused).toEqual({ ok: false, reason: "not_found" });
    expect((await planOf(first)).slice(1).some((i) => k.held.has(i.objectiveId))).toBe(false);
    expect((await planOf(first))[0]).toEqual(before[0]);
    // A new check, on the phone: only the rest of the topic.
    await db.practiceTest.deleteMany({ where: { learnerProfileId: k.learner.id } });
    const phone = await phoneOf(db, k.parentId, k.learner.id);
    const started = await (await startTestRoute(phone("tests", { eventId, kind: "check" }))).json();
    const plan = await planOf(started.testId);
    expect(plan.length).toBeGreaterThan(0);
    expect(plan.some((i) => k.held.has(i.objectiveId))).toBe(false);
    // The rest of the test is not what is checked here: finished with nothing more answered.
    await db.practiceTest.update({
      where: { id: started.testId },
      data: { completedAt: new Date() },
    });
    const end = await (
      await resultRoute(phone(`tests/${started.testId}/result`), at("testId", started.testId))
    ).json();
    expect(end.skipped).toBe(SKIP);
  });

  it("control: without a stop the skill can be asked", async () => {
    const k = await child("control@example.test");
    state.learner = k.learner;
    const eventId = await event(k, [k.topicId]);
    let asked = false;
    for (let n = 0; n < 12 && !asked; n++) {
      const id = testIdOf(await went(startCheckAction(eventId)));
      asked = (await planOf(id)).some((i) => k.held.has(i.objectiveId));
      await db.practiceTest.delete({ where: { id } });
    }
    expect(asked).toBe(true);
  });
});
