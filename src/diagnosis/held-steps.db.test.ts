/**
 * Founder decision #114: when "Learn it another way" is held back, a child whose round failed is
 * not given the first explanation again. The round begins with practice with hints, on the website
 * and the phone, and no page ends in "not found". Made-up children only.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  learner: undefined as unknown,
  firstFailed: false,
}));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
// The guard of "never an explanation that failed" (B51), as it answers when the first one failed.
vi.mock("@/learning/engine/b51/guard", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/learning/engine/b51/guard")>();
  type Plan = { explanation: 1 | 2 };
  return {
    ...real,
    lessonWay: async (...a: Parameters<typeof real.lessonWay>) =>
      state.firstFailed ? 2 : real.lessonWay(...a),
    lessonAllowed: async (...a: Parameters<typeof real.lessonAllowed>) =>
      state.firstFailed ? a[3] === 2 : real.lessonAllowed(...a),
    guardPlans: async (...a: Parameters<typeof real.guardPlans>) =>
      state.firstFailed ? a[2].map((p: Plan) => ({ ...p, explanation: 2 })) : real.guardPlans(...a),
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

import {
  GET as stepsRoute,
  POST as startRoute,
} from "@/app/api/mobile/v1/topics/[topicId]/steps/route";
import { finishLessonAction } from "@/app/kids/checkup/actions";
import { GET as lessonRoute } from "@/app/api/mobile/v1/lessons/[skillId]/route";
import { POST as lessonDoneRoute } from "@/app/api/mobile/v1/lessons/[skillId]/complete/route";
import { renderWholePage } from "@/app/kids/__fixtures__/render-page";
import { startStepAction } from "@/app/kids/checkup/actions";
import LessonPage from "@/app/kids/lesson/[skillId]/page";
import TopicPage from "@/app/kids/topics/[topicId]/page";
import { getLearnerDb } from "@/db/learner-db";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { heldLessonMessagesFor } from "@/i18n/held-lesson";
import { journeyMessagesFor } from "@/i18n/journey";
import { saDayStart, todayInSA } from "@/lib/calendar";
import { makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { phoneOf, stopSwitches } from "@/learning/planner/__fixtures__/stopped";
import { tutorStepInTopic } from "@/learning/tutor";
import { lessonWay } from "@/learning/engine/b51/guard";
import { getConfig, resetConfigForTests } from "@/lib/config";
import { openTutorStep, startOpenStep, stepsWaitToday } from "./held-steps";
import { day, loopKit, type KitItem } from "./loop-test-kit";
import { stepEnd } from "./step-end";
import { dxView } from "./checkup";

const db = testDb();
state.db = db;
const opts = { allowDraftContent: true };
const kit = loopKit(db, opts);
const SAYS = heldLessonMessagesFor("en");

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => {
  state.firstFailed = false;
  for (const [k, v] of stopSwitches) vi.stubEnv(k, v);
  // The planned steps, not a teaching journey (which refuses a held lesson itself).
  vi.stubEnv("TEACHING_ENGINE", "false");
  resetConfigForTests();
});
afterEach(async () => {
  vi.unstubAllEnvs();
  resetConfigForTests();
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

const went = (go: Promise<unknown>) =>
  go.then(
    () => "nowhere",
    (e: Error) => e.message,
  );
const at = (topicId: string) => ({ params: Promise.resolve({ topicId }) });

/** A child who read the first explanation of this skill, practised, and is "not yet". */
async function notYet(code: string, email: string) {
  const f = await makeFamily(db, email);
  const skill = await skillRow(db, code);
  state.learner = f.learner;
  const wrong = (it: KitItem) => (it.skillCode === code ? "wrong" : "right");
  for (const n of [0, 1, 2]) await kit.checkup(f.learner, skill.topicId, day(n), wrong);
  const r = await kit.round(f.learner, skill.topicId, 3, 0);
  expect(r.plan).toMatchObject({ code, explanation: 1 });
  return {
    ...f,
    ...r,
    topicId: skill.topicId,
    skillId: skill.id,
    phone: await phoneOf(db, f.parentId, f.childId),
  };
}
type Child = Awaited<ReturnType<typeof notYet>>;
const phoneSteps = async (c: Child) =>
  (await (await stepsRoute(c.phone(`topics/${c.topicId}/steps`), at(c.topicId))).json()).steps.find(
    (s: { skillId: string }) => s.skillId === c.skillId,
  );
const topicPage = (c: Child) =>
  renderWholePage(TopicPage({ ...at(c.topicId), searchParams: Promise.resolve({}) }));
const kindOf = async (to: string) =>
  (
    await db.practiceSession.findUniqueOrThrow({
      where: { id: /^to:\/kids\/checkup\/(.+)$/.exec(to)![1] },
    })
  ).kind;

describe("a held 'Learn it another way' (#114)", () => {
  it("website: practice with hints is offered and opens; nothing says 'another way'", async () => {
    const c = await notYet("FR6-EQUIV", "web@example.test");
    const html = await topicPage(c);
    expect(html).toContain(SAYS.why);
    expect(html).not.toMatch(/another way|different way/);
    expect(await kindOf(await went(startStepAction(c.topicId, c.skillId, "guided")))).toBe(
      "guided",
    );
    // The home page's own next step still names the lesson: it opens the practice too.
    expect(await kindOf(await went(startStepAction(c.topicId, c.skillId, "lesson")))).toBe(
      "guided",
    );
    // A later step still waits its turn.
    expect(await went(startStepAction(c.topicId, c.skillId, "retest"))).toBe(
      `to:/kids/topics/${c.topicId}`,
    );
    const view = (await dxView(db, c.childId, c.retestId))!;
    const end = await stepEnd(getLearnerDb(), { ...c.learner, language: "en" }, view, opts);
    expect(end.lines[0]).toBe(SAYS.end);
  });

  it("phone: the same steps, start and next step", async () => {
    const c = await notYet("FR6-EQUIV", "phone@example.test");
    const mine = await phoneSteps(c);
    expect(mine.whyText).toBe(SAYS.why);
    expect(mine.steps.map((s: { kind: string; status: string }) => [s.kind, s.status])).toEqual([
      ["guided", "next"],
      ["independent", "later"],
      ["retest", "later"],
    ]);
    const start = await startRoute(
      c.phone(`topics/${c.topicId}/steps`, { skillId: c.skillId, kind: "lesson" }),
      at(c.topicId),
    );
    expect(start.status).toBe(201);
    expect(await start.json()).toMatchObject({ kind: "session" });
    const step = {
      kind: "step" as const,
      topicId: c.topicId,
      skillId: c.skillId,
      step: "lesson" as const,
      explanation: 2 as const,
      why: "another_way" as const,
    };
    expect(await openTutorStep(db, c.learner, step, opts)).toMatchObject({ step: "guided" });
  });

  it("the round goes on: alone, then 'show what you learnt' the next day", async () => {
    const c = await notYet("FR6-EQUIV", "round@example.test");
    const start = (kind: "guided" | "independent" | "retest", n: number) =>
      startOpenStep(db, c.learner, c.topicId, c.skillId, kind, kit.at(day(n)));
    for (const kind of ["guided", "independent"] as const) {
      const r = await start(kind, 5);
      if (!r.ok || r.kind !== "session") throw new Error("not opened");
      await kit.play(c.childId, r.sessionId, () => "right", day(5));
    }
    expect(await start("retest", 5)).toEqual({ ok: false, reason: "not_next" });
    const today = { ...opts, now: day(5, 60) };
    const step = await tutorStepInTopic(db, c.learner, c.topicId, today);
    if (step.kind === "step" && step.explanation === 2)
      expect(await openTutorStep(db, c.learner, step, today)).toMatchObject({ kind: "topic" });
    expect(await start("retest", 6)).toMatchObject({ ok: true, kind: "session" });
  });

  // The real guard, with its switch on: it lets lesson 1 through, because no journey says it failed.
  it("the held way's own address never shows the first lesson again, web or phone", async () => {
    const lessonPage = (c: Child, way: string) =>
      went(
        renderWholePage(
          LessonPage({
            params: Promise.resolve({ skillId: c.skillId }),
            searchParams: Promise.resolve({ way }),
          } as never),
        ),
      );
    const onPhone = async (c: Child, way: string) => {
      const r = await lessonRoute(c.phone(`lessons/${c.skillId}?way=${way}`), {
        params: Promise.resolve({ skillId: c.skillId }),
      });
      return { status: r.status, body: await r.json() };
    };
    const opened = (c: Child) =>
      db.practiceSession.count({ where: { learnerProfileId: c.childId, kind: "lesson" } });

    const c = await notYet("FR6-EQUIV", "way@example.test");
    expect(getConfig().b51Slice1).toBe(true);
    expect(await lessonWay(db, c.childId, c.skillId, 2)).toBe(2);
    expect(await lessonPage(c, "2")).toBe(`to:/kids/topics/${c.topicId}`);
    const before = await opened(c);
    expect(await onPhone(c, "2")).toEqual({ status: 404, body: { error: "not_available" } });
    // "I read it to the end", sent for the way that was never shown (an old page, or by hand).
    expect(await went(finishLessonAction(c.skillId, 2))).toBe(`to:/kids/topics/${c.topicId}`);
    const done = await lessonDoneRoute(
      c.phone(`lessons/${c.skillId}/complete`, { explanation: 2 }),
      { params: Promise.resolve({ skillId: c.skillId }) },
    );
    expect(done.status).toBe(404);
    expect(await opened(c)).toBe(before); // refused before anything is written down
    // Controls: the first lesson itself, and a skill whose second one is not held.
    expect(await lessonPage(c, "1")).toBe("nowhere");
    expect(await onPhone(c, "1")).toMatchObject({ status: 200, body: { explanation: 1 } });
    const other = await notYet("FR6-ADDSUB", "way2@example.test");
    expect(await lessonPage(other, "2")).toBe("nowhere");
    expect(await onPhone(other, "2")).toMatchObject({ status: 200, body: { explanation: 2 } });
  });

  it("the lesson's own address leads back to the topic when the first way failed, never 'not found'", async () => {
    const c = await notYet("FR6-EQUIV", "address@example.test");
    state.firstFailed = true;
    const open = (way: string) =>
      went(
        renderWholePage(
          LessonPage({
            params: Promise.resolve({ skillId: c.skillId }),
            searchParams: Promise.resolve({ way }),
          } as never),
        ),
      );
    for (const way of ["1", "2"]) expect(await open(way)).toBe(`to:/kids/topics/${c.topicId}`);
    expect((await phoneSteps(c)).steps[0]).toEqual({ kind: "guided", status: "next" });
  });

  it("control: a skill whose second lesson is not held still learns it another way", async () => {
    const c = await notYet("FR6-ADDSUB", "control@example.test");
    expect(await topicPage(c)).toContain("Learn it another way");
    expect((await phoneSteps(c)).steps[0]).toEqual({ kind: "lesson", status: "next" });
    expect(await went(startStepAction(c.topicId, c.skillId, "lesson"))).toBe(
      `to:/kids/lesson/${c.skillId}?way=2`,
    );
  });

  it("another family's child starts nothing here", async () => {
    const c = await notYet("FR6-EQUIV", "theirs@example.test");
    const other = await makeFamily(db, "mine@example.test");
    const r = await startOpenStep(db, other.learner, c.topicId, c.skillId, "guided", opts);
    expect(r).toEqual({ ok: false, reason: "not_next" });
  });
});

describe("the daily limit also covers the learning steps (#99)", () => {
  const limitOn = () => {
    vi.stubEnv("B51_SLICE1", "false"); // not together with v4.5
    vi.stubEnv("RETEACH_V44", "true");
    vi.stubEnv("TEACHING_V45", "true");
    resetConfigForTests();
  };
  /** Copies one check-up answer until the day's questions are used up (Grade 6: 35). */
  async function fullDay(c: Child, when = new Date()) {
    const { id: _a, ...a } = await db.attempt.findFirstOrThrow({
      where: { learnerProfileId: c.childId, practiceSession: { kind: "checkup" } },
    });
    const { id: _s, ...ses } = await db.practiceSession.findUniqueOrThrow({
      where: { id: a.practiceSessionId },
    });
    void [_a, _s];
    for (let n = 0; n < 35; n++) {
      const made = await db.practiceSession.create({
        data: { ...ses, plan: ses.plan as object, startedAt: when, completedAt: when } as never,
      });
      await db.attempt.create({
        data: {
          ...a,
          practiceSessionId: made.id,
          shown: a.shown as object,
          answeredAt: when,
        } as never,
      });
    }
  }
  const phoneStart = (c: Child, kind: string) =>
    startRoute(c.phone(`topics/${c.topicId}/steps`, { skillId: c.skillId, kind }), at(c.topicId));
  const phoneTopic = async (c: Child) =>
    (await stepsRoute(c.phone(`topics/${c.topicId}/steps`), at(c.topicId))).json();
  const SAID = journeyMessagesFor("en").dailyLimit.replace(/'/g, "&#x27;");

  it("website and phone: nothing opens today, it is said once, and it is not lost", async () => {
    const c = await notYet("FR6-EQUIV", "limit@example.test");
    limitOn();
    // Left halfway before the limit: this is the child's place.
    const begun = await startOpenStep(db, c.learner, c.topicId, c.skillId, "guided", opts);
    if (!begun.ok || begun.kind !== "session") throw new Error("the step should open");
    await fullDay(c);
    expect(await stepsWaitToday(db, c.childId)).toBe(true);

    for (const kind of ["guided", "lesson"] as const)
      expect(await went(startStepAction(c.topicId, c.skillId, kind))).toBe(
        `to:/kids/topics/${c.topicId}`,
      );
    const html = await topicPage(c);
    expect(html.split(SAID)).toHaveLength(2);
    const refused = await phoneStart(c, "guided");
    expect(refused.status).toBe(409);
    expect(await refused.json()).toEqual({ error: "not_next" });
    expect((await phoneTopic(c)).checkup.dailyLimit).toBe(true);

    // Tomorrow the same step opens where the child left it; nothing new was started.
    const tomorrow = new Date(saDayStart(todayInSA()).getTime() + 86_400_000 + 9 * 3_600_000);
    expect(
      await startOpenStep(db, c.learner, c.topicId, c.skillId, "guided", {
        ...opts,
        now: tomorrow,
      }),
    ).toEqual(begun);
  });

  it("a check-up still open can be finished, but no step opens beside it", async () => {
    const c = await notYet("FR6-EQUIV", "open@example.test");
    limitOn();
    await fullDay(c);
    const one = await db.practiceSession.findFirstOrThrow({
      where: { learnerProfileId: c.childId, kind: "checkup", topicId: c.topicId },
    });
    const { id: _id, ...copy } = one;
    void _id;
    await db.practiceSession.create({
      data: {
        ...copy,
        plan: copy.plan as object,
        startedAt: new Date(),
        completedAt: null,
      } as never,
    });
    const html = await topicPage(c);
    expect(html).toContain("Carry on");
    expect(html.split(SAID)).toHaveLength(2);
    expect(await went(startStepAction(c.topicId, c.skillId, "guided"))).toBe(
      `to:/kids/topics/${c.topicId}`,
    );
    const phone = (await phoneTopic(c)).checkup;
    expect(phone).toMatchObject({ dailyLimit: true, unfinished: true, doneToday: false });
  });

  it("control: before the limit, or where there is none, the step opens", async () => {
    const c = await notYet("FR6-EQUIV", "control@example.test");
    limitOn();
    expect(await stepsWaitToday(db, c.childId)).toBe(false);
    expect((await phoneStart(c, "guided")).status).toBe(201);
    await fullDay(c);
    vi.stubEnv("TEACHING_V45", "false");
    resetConfigForTests();
    expect(await stepsWaitToday(db, c.childId)).toBe(false);
    expect((await phoneStart(c, "guided")).status).toBe(201);
    expect((await phoneTopic(c)).checkup).not.toHaveProperty("dailyLimit");
  });
});
