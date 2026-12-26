/**
 * #67 gap 11, with a real database and made-up children: the home invitation opens the activity
 * itself, through the existing start actions; the planner is asked again at the tap; and a rest, a
 * stale page, another topic or the parent's switch never start anything.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  learner: undefined as unknown,
  deviceId: "none",
}));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/child-session")>()),
  requireChild: async () => ({ learner: state.learner, deviceId: state.deviceId }),
  getDeviceToken: async () => null,
}));

import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { homeEn } from "@/i18n/home-en";
import { checkupAnswers, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { homeInvitation } from "@/learning/planner/home";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { createFamilyDevice } from "@/lib/family-device";
import { getChild } from "@/lib/learners";
import { startPractice } from "@/practice/session";
import { openInvitationAction } from "./actions";
import HomePage from "./page";

const db = testDb();
state.db = db;

function switchTo(on: boolean) {
  vi.stubEnv("INTELLIGENT_HOME", String(on));
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
}
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  switchTo(true);
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function child() {
  const f = await makeFamily(db, `invite-${++made}@example.test`);
  const { device } = await createFamilyDevice(db, f.parentId);
  const learner = await getChild(db, f.parentId, f.childId);
  state.learner = learner;
  state.deviceId = device.id;
  const inClass = (topicId: string) =>
    setClassTopic(db, f.childId, topicId, learnerOptions(learner, true));
  const invited = async () =>
    (await homeInvitation(db, device.id, learner, homeEn, { allowDraftContent: true })).activity;
  return { ...f, inClass, invited };
}
/** Where the tap leads (redirect() throws its target). */
const tap = async (topicId: string) => {
  const e = await openInvitationAction(topicId).then(
    () => null,
    (error: { digest?: string }) => error,
  );
  const url = e?.digest?.split(";")[2];
  if (!url) throw e;
  return url;
};
const sessions = (childId: string) =>
  db.practiceSession.findMany({ where: { learnerProfileId: childId } });
/** A Grade 6 maths topic outside fractions, with practice questions. */
const plainTopic = () =>
  db.topic.findFirstOrThrow({
    where: {
      subject: { code: "MATH" },
      grade: { number: 6 },
      kind: "topic",
      code: { not: "G6-T2-05" },
      diagnosticSkills: { none: {} },
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });

describe("the invitation opens the activity itself", () => {
  it("the home shows a button (not a link to the topic), and showing it starts nothing", async () => {
    const f = await child();
    await f.inClass((await plainTopic()).id);
    const html = await renderPage(HomePage().props.children);
    expect(html).toMatch(/data-board-choices[^>]*><form/);
    expect(html).not.toContain('href="/kids/topics/');
    expect(await sessions(f.childId)).toEqual([]);
  });

  it("a class topic the Brain does not lead: one practice round on it", async () => {
    const f = await child();
    const topic = await plainTopic();
    await f.inClass(topic.id);
    const a = (await f.invited())!;
    expect(a).toMatchObject({ topicId: topic.id, kind: "practice" });
    const url = await tap(a.topicId);
    const [s] = await sessions(f.childId);
    expect(url).toBe(`/kids/practice/${s.id}`);
    expect(s).toMatchObject({ topicId: topic.id, kind: "practice", activity: "round" });
  });

  it("fractions: the check-up, and later the same open check-up, never a second one", async () => {
    const f = await child();
    const { topicId } = await skillRow(db, "FR6-EQUIV");
    await f.inClass(topicId);
    expect(await f.invited()).toMatchObject({ topicId, kind: "checkup" });
    const url = await tap(topicId);
    expect(url).toMatch(/^\/kids\/checkup\//);
    expect(await f.invited()).toMatchObject({ topicId, inProgress: true });
    expect(await tap(topicId)).toBe(url);
    expect(await sessions(f.childId)).toHaveLength(1);
  });

  /** A round of the child's own choice some days ago, all right or all wrong. */
  async function earlier(childId: string, topicId: string, daysAgo: number, isCorrect: boolean) {
    const at = new Date(Date.now() - daysAgo * 86_400_000);
    const learner = state.learner as Awaited<ReturnType<typeof getChild>>;
    const id = (await startPractice(db, learner, topicId, { allowDraftContent: true, now: at }))!;
    const { items } = (await db.practiceSession.findUniqueOrThrow({ where: { id } }))
      .plan as unknown as { items: { objectiveId: string; questionId: string }[] };
    await db.attempt.createMany({
      data: items.map((x, questionIndex) => ({
        practiceSessionId: id,
        learnerProfileId: childId,
        objectiveId: x.objectiveId,
        questionId: x.questionId,
        questionIndex,
        shown: { prompt: `${id}-${questionIndex}` },
        answerGiven: "1",
        isCorrect,
        answeredAt: at,
      })),
    });
    const n = items.length;
    await db.practiceSession.update({
      where: { id },
      data: { completedAt: at, questionCount: n, correctCount: isCorrect ? n : 0 },
    });
    await db.mastery.createMany({
      data: [...new Set(items.map((x) => x.objectiveId))].map((objectiveId) => ({
        learnerProfileId: childId,
        objectiveId,
        level: "getting_started" as const,
        attemptsCount: 1,
        sessionsCount: 1,
        lastPractisedAt: at,
      })),
      skipDuplicates: true,
    });
  }

  it("a topic that stays hard: the round that opens with its lesson, before the class topic", async () => {
    const f = await child();
    const hard = await plainTopic();
    await f.inClass((await skillRow(db, "FR6-EQUIV")).topicId);
    await earlier(f.childId, hard.id, 2, false);
    await earlier(f.childId, hard.id, 1, false);
    expect(await f.invited()).toMatchObject({ topicId: hard.id, source: "difficulty" });
    const url = await tap(hard.id);
    const s = (await sessions(f.childId)).find((x) => !x.completedAt)!;
    expect(url).toBe(`/kids/practice/${s.id}`);
    expect(s.plan).toMatchObject({ lessonFirst: true, helpWay: "lesson" });
  });

  it("looking back: the memory challenge itself, after the class work of today", async () => {
    const f = await child();
    const topics = await db.topic.findMany({
      where: {
        subject: { code: "MATH" },
        grade: { number: 6 },
        kind: "topic",
        diagnosticSkills: { none: {} },
        objectives: { some: { questions: { some: { source: "template" } } } },
      },
      orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
      take: 3,
    });
    for (const t of topics) await earlier(f.childId, t.id, 9, true);
    await f.inClass(topics[0].id);
    expect(await f.invited()).toMatchObject({ topicId: topics[0].id, source: "class_topic" });
    await earlier(f.childId, topics[0].id, 0, true);
    const a = (await f.invited())!;
    expect(a).toMatchObject({ source: "look_back", purpose: "explore" });
    await tap(a.topicId);
    const s = (await sessions(f.childId)).find((x) => !x.completedAt)!;
    expect(s).toMatchObject({ kind: "practice", activity: "memory" });
  });

  it("a difficulty the Brain teaches: the journey sitting itself", async () => {
    const f = await child();
    const skill = await checkupAnswers(db, f.childId, "FR6-ADDSUB", new Date(), {
      answers: 6,
      right: 0,
      days: 3,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    await f.inClass(skill.topicId);
    expect(await f.invited()).toMatchObject({ kind: "journey", skillId: skill.id });
    expect(await tap(skill.topicId)).toMatch(/^\/kids\/journey\//);
  });
});

describe("nothing starts that is not offered now", () => {
  it("a page left open: the invitation changed, so the shown topic's own page opens", async () => {
    const f = await child();
    const topic = await plainTopic();
    await f.inClass((await skillRow(db, "FR6-EQUIV")).topicId);
    expect(await tap(topic.id)).toBe(`/kids/topics/${topic.id}`);
    expect(await sessions(f.childId)).toEqual([]);
  });

  it("a resting skill is never opened, whatever the page asked for", async () => {
    const f = await child();
    const held = await referredJourney(db, f.childId, new Date());
    await f.inClass(held.topicId);
    await tap(held.topicId);
    const started = (await sessions(f.childId)).filter((s) => s.skillId === held.skillId);
    expect(started).toEqual([]);
    expect(
      await db.skillJourney.count({ where: { learnerProfileId: f.childId, open: true } }),
    ).toBe(0);
  });

  it("the parent switched suggestions off, the switch is off, or a made-up id: home", async () => {
    const f = await child();
    const topic = await plainTopic();
    await f.inClass(topic.id);
    expect(await tap("not-an-id")).toBe("/kids/home");
    await db.learnerProfile.update({ where: { id: f.childId }, data: { missionsOn: false } });
    expect(await tap(topic.id)).toBe("/kids/home");
    await db.learnerProfile.update({ where: { id: f.childId }, data: { missionsOn: true } });
    switchTo(false);
    expect(await tap(topic.id)).toBe("/kids/home");
    expect(await sessions(f.childId)).toEqual([]);
  });

  it("a phone linked by another family opens nothing for this child", async () => {
    const other = await child();
    void other;
    const theirDevice = state.deviceId;
    const f = await child();
    const topic = await plainTopic();
    await f.inClass(topic.id);
    state.deviceId = theirDevice;
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await tap(topic.id)).toBe(`/kids/topics/${topic.id}`);
    quiet.mockRestore();
    expect(await sessions(f.childId)).toEqual([]);
  });
});
