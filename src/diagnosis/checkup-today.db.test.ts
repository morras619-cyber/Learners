/**
 * Founder decision #95: a topic check-up and the "Where are we?" check leave out a skill that rests
 * after a grown-up was asked to help, or that the child stopped for today; on the website and the
 * phone, also when it was begun before. Everything else is asked, and every answer stays.
 * Made-up children with real stops and rests.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  learner: undefined as unknown,
  /** Another window, just after the question of a test was read. */
  afterQuestion: undefined as undefined | (() => Promise<unknown>),
}));
vi.mock("@/exams/practice-test", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/exams/practice-test")>();
  return {
    ...real,
    testView: async (...a: Parameters<typeof real.testView>) => {
      const view = await real.testView(...a);
      const then = state.afterQuestion;
      state.afterQuestion = undefined;
      await then?.();
      return view;
    },
  };
});
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
// The test page's answer screen, as what it is told: which screen this is.
vi.mock("@/app/kids/test/[testId]/TestQuestion", async () => {
  const { createElement } = await import("react");
  return {
    TestQuestion: (p: { screen: number }) => createElement("i", { "data-screen": p.screen }),
  };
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
import { POST as answerTestRoute } from "@/app/api/mobile/v1/tests/[testId]/answer/route";
import { GET as testRoute } from "@/app/api/mobile/v1/tests/[testId]/route";
import { GET as resultRoute } from "@/app/api/mobile/v1/tests/[testId]/result/route";
import { POST as startTestRoute } from "@/app/api/mobile/v1/tests/route";
import { GET as stepsRoute } from "@/app/api/mobile/v1/topics/[topicId]/steps/route";
import { renderWholePage } from "@/app/kids/__fixtures__/render-page";
import { dxAnswerAction, startCheckupAction } from "@/app/kids/checkup/actions";
import CheckupPage from "@/app/kids/checkup/[sessionId]/page";
import TestPage from "@/app/kids/test/[testId]/page";
import { startCheckAction, testAnswerAction } from "@/app/kids/test/actions";
import TopicPage from "@/app/kids/topics/[topicId]/page";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { submitTestAnswer } from "@/exams/practice-test";
import { restingMessagesFor } from "@/i18n/resting";
import { checkupAnswers, DAY, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { startSkillSitting, stopJourneySitting } from "@/learning/engine/sitting";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { childOnSkill, phoneOf, stopSwitches } from "@/learning/planner/__fixtures__/stopped";
import { takeOut } from "@/practice/open-work";
import { restingSkills } from "@/learning/planner/resting-skills";
import { createEvent } from "@/lib/calendar";
import { resetConfigForTests } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { laterRecheckStatus } from "./checkup";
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

  it("the later check of the skill, half asked when the child stops it: not stuck, asked again", async () => {
    const f = await makeFamily(db, "later@example.test");
    const now = new Date();
    await checkupAnswers(db, f.childId, "FR6-ADDSUB", new Date(now.getTime() - DAY), {
      ...{ answers: 6, right: 0, days: 3, code: "ADDS_TOPS_AND_BOTTOMS" },
    });
    const { id: skillId, topicId } = await skillRow(db, "FR6-ADDSUB");
    const learnt = new Date(now.getTime() - 8 * DAY);
    await db.practiceSession.create({
      data: {
        ...{ learnerProfileId: f.childId, topicId, skillId, kind: "retest", plan: {} },
        ...{ questionCount: 5, correctCount: 5, startedAt: learnt, completedAt: learnt },
      },
    });
    const learner = await getChild(db, f.parentId, f.childId);
    state.learner = learner;
    // The check-up is begun and has the later check in it; one of its questions is answered.
    const r = await startCheckupToday(db, learner, topicId, opts);
    if (!r.ok) throw new Error(r.reason);
    const all = (await items(r.sessionId)) as (Item & { laterRecheck?: true })[];
    const mine = all.filter((i) => i.laterRecheck);
    expect(mine.map((i) => i.skillId)).toEqual([skillId, skillId, skillId]);
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
    const order = [...mine, ...all.filter((i) => !i.laterRecheck && i.skillId !== skillId)];
    await db.practiceSession.update({
      where: { id: s.id },
      data: { plan: { ...(s.plan as object), items: order } as never },
    });
    const first = { sessionId: s.id, index: 0, answer: "", notSure: true };
    expect(await dxAnswerAction(first)).toMatchObject({ ok: true });
    // Then a sitting on the same skill, which the child stops.
    const sitting = await startSkillSitting(db, learner, skillId);
    if (!sitting.ok) throw new Error(sitting.reason);
    expect(await stopJourneySitting(db, f.childId, sitting.sessionId)).toMatchObject({ ok: true });
    await page(s.id);
    const closed = await db.practiceSession.findUniqueOrThrow({ where: { id: s.id } });
    expect(closed.completedAt).not.toBeNull();
    const week = new Date(now.getTime() + 8 * DAY);
    expect((await laterRecheckStatus(db, f.childId, [skillId], week))[0]).toMatchObject({
      due: true,
      outcome: null,
    });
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

  /** One answer given, the stopped skill on the screen now, other questions left. */
  async function onScreen(email: string) {
    const k = await child(email);
    state.learner = k.learner;
    const other = await db.topic.findFirstOrThrow({
      where: {
        subject: { code: "MATH" },
        grade: { number: 6 },
        kind: "topic",
        id: { not: k.topicId },
        objectives: { some: { questions: { some: { source: "template" } } } },
      },
    });
    const eventId = await event(k, [k.topicId, other.id]);
    for (;;) {
      const id = testIdOf(await went(startCheckAction(eventId)));
      const all = await planOf(id);
      const mine = all.filter((i) => k.held.has(i.objectiveId));
      const rest = all.filter((i) => !k.held.has(i.objectiveId));
      if (mine.length === 0 || rest.length < 2) {
        await db.practiceTest.delete({ where: { id } });
        continue;
      }
      const row = await db.practiceTest.findUniqueOrThrow({ where: { id } });
      await db.practiceTest.update({
        where: { id },
        data: {
          plan: { ...(row.plan as object), items: [rest[0], ...mine, ...rest.slice(1)] } as never,
        },
      });
      expect(await testAnswerAction({ testId: id, index: 0, answer: "0" })).toMatchObject({
        ok: true,
      });
      await k.stop();
      const full = [rest[0], ...mine, ...rest.slice(1)];
      return { k, id, eventId, rest, full, phone: await phoneOf(db, k.parentId, k.learner.id) };
    }
  }
  const answers = (id: string) => db.practiceTestAnswer.count({ where: { practiceTestId: id } });

  it("opened with the resting skill on the screen: that question goes, the check stays open", async () => {
    const c = await onScreen("open@example.test");
    const seen = await (await testRoute(c.phone(`tests/${c.id}`), at("testId", c.id))).json();
    expect(seen).toMatchObject({ completed: false, index: 1, screen: 1, total: c.rest.length });
    expect(await planOf(c.id)).toEqual(c.rest);
    // Not used up: the calendar still offers to carry on with it.
    expect(await went(startCheckAction(c.eventId))).toBe(`to:/kids/test/${c.id}`);
    // The answer from the screen before is refused, never marked against the next question.
    const old = { index: 1, answer: "0" };
    const refused = await answerTestRoute(c.phone(`tests/${c.id}/answer`, old), at("testId", c.id));
    expect(refused.status).toBe(404);
    expect(await testAnswerAction({ testId: c.id, ...old })).toEqual({
      ok: false,
      reason: "not_found",
    });
    expect(await answers(c.id)).toBe(1);
    // Control: the question on the screen now is answered as always, on the website and the phone.
    expect(await testAnswerAction({ testId: c.id, ...old, screen: 1 })).toMatchObject({ ok: true });
    expect(await answers(c.id)).toBe(2);
  });

  it("an answer already sent for it is refused, and the check stays open too", async () => {
    const c = await onScreen("sent@example.test");
    expect(await testAnswerAction({ testId: c.id, index: 1, answer: "0" })).toEqual({
      ok: false,
      reason: "not_found",
    });
    expect(await answers(c.id)).toBe(1);
    const row = await db.practiceTest.findUniqueOrThrow({ where: { id: c.id } });
    expect(row.completedAt).toBeNull();
    expect(await planOf(c.id)).toEqual(c.rest);
    const mine = await phoneOf(db, c.k.parentId, c.k.learner.id);
    const sent = { index: 1, answer: "0", screen: 1 };
    const ok = await answerTestRoute(mine(`tests/${c.id}/answer`, sent), at("testId", c.id));
    expect(ok.status).toBe(200);
  });

  it("taken out while the page is made: the old question's answer is refused (web and phone)", async () => {
    const c = await onScreen("while@example.test");
    // The check is as it was before the stop, and the stop is seen only by the other window.
    const own = (i: { objectiveId?: string }) => c.k.held.has(i.objectiveId!);
    const remove = () => takeOut(db, c.k.learner.id, "test", c.id, own);
    const back = async () => {
      const row = await db.practiceTest.findUniqueOrThrow({ where: { id: c.id } });
      await db.practiceTest.update({
        where: { id: c.id },
        data: { plan: { ...(row.plan as object), screens: 0, items: c.full } as never },
      });
    };
    await db.skillJourney.deleteMany({ where: { learnerProfileId: c.k.learner.id } });

    await back();
    state.afterQuestion = remove;
    const seen = await (await testRoute(c.phone(`tests/${c.id}`), at("testId", c.id))).json();
    expect(await planOf(c.id)).toEqual(c.rest); // it did go in between
    expect(seen.screen).toBe(0); // the number of the question that was read
    const old = { index: 1, answer: "0", screen: seen.screen };
    const r = await answerTestRoute(c.phone(`tests/${c.id}/answer`, old), at("testId", c.id));
    expect(r.status).toBe(404);

    await back();
    state.afterQuestion = remove;
    const html = await renderWholePage(
      TestPage({ params: Promise.resolve({ testId: c.id }) } as never),
    );
    expect(html).toContain('data-screen="0"');
    expect(await testAnswerAction({ testId: c.id, ...old })).toMatchObject({ reason: "not_found" });
    expect(await answers(c.id)).toBe(1);
  });

  it("taken out while an answer is being marked: refused in the same transaction", async () => {
    const c = await onScreen("marking@example.test");
    await db.skillJourney.deleteMany({ where: { learnerProfileId: c.k.learner.id } });
    // submitTypedAnswer reads the question, then the other window takes it out, then it is stored.
    state.afterQuestion = () =>
      takeOut(db, c.k.learner.id, "test", c.id, (i) => c.k.held.has(i.objectiveId!));
    expect(await testAnswerAction({ testId: c.id, index: 1, answer: "0" })).toEqual({
      ok: false,
      reason: "not_found",
    });
    expect(state.afterQuestion).toBeUndefined();
    expect(await planOf(c.id)).toEqual(c.rest);
    expect(await answers(c.id)).toBe(1);
    expect(
      await testAnswerAction({ testId: c.id, index: 1, answer: "0", screen: 1 }),
    ).toMatchObject({ ok: true });
  });

  it("a later question taken out while an answer is being marked: sent again, and the check can end", async () => {
    const c = await onScreen("later@example.test");
    await db.skillJourney.deleteMany({ where: { learnerProfileId: c.k.learner.id } });
    const { plan } = await db.practiceTest.findUniqueOrThrow({ where: { id: c.id } });
    // Two questions are left, the first of them on the screen; the last one goes meanwhile.
    const items = (plan as { items: { objectiveId?: string }[] }).items.slice(0, 3);
    await db.practiceTest.update({
      where: { id: c.id },
      data: { plan: { ...(plan as object), screens: 0, items } as never },
    });
    state.afterQuestion = async () =>
      db.practiceTest.update({
        where: { id: c.id },
        data: { plan: { ...(plan as object), screens: 0, items: items.slice(0, 2) } as never },
      });
    const one = { testId: c.id, index: 1, answer: "0", screen: 0 };
    expect(await testAnswerAction(one)).toEqual({ ok: false, reason: "not_found" });
    expect(await answers(c.id)).toBe(1);
    expect(await testAnswerAction(one)).toMatchObject({ ok: true });
    const end = await db.practiceTest.findUniqueOrThrow({ where: { id: c.id } });
    expect(end.completedAt).not.toBeNull();
  });

  it("another family cannot open it, and takes nothing out of it", async () => {
    const c = await onScreen("theirs@example.test");
    const before = await planOf(c.id);
    const other = await makeFamily(db, "mine@example.test");
    const phone = await phoneOf(db, other.parentId, other.childId);
    expect((await testRoute(phone(`tests/${c.id}`), at("testId", c.id))).status).toBe(404);
    expect(await planOf(c.id)).toEqual(before);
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
