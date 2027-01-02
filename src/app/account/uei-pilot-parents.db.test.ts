/**
 * UEI2, P5 (FD-0124): a pilot area of the Brain changes NOTHING for parents. Every page of the
 * parent's website (found by itself, so a new page is checked too), every route of the phone's
 * parent area, the notifications and the accounts behind them are read twice, with UEI_PILOT off
 * and on, and compared whole. Made-up children only.
 */
import { createElement, type ReactNode } from "react";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { SearchParamsContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";
import { renderToReadableStream } from "react-dom/server.edge";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, parentId: "" }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({ get: () => undefined, set: () => undefined }),
}));
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("@/db/client", async (original) => ({
  ...(await original<typeof import("@/db/client")>()),
  getDb: () => state.db,
}));
vi.mock("@/lib/session", () => {
  const session = async () => ({
    userId: state.parentId,
    email: "p@example.test",
    role: "parent",
    twoFactorEnabled: false,
  });
  return { getParentSession: session, requireSignedIn: session, requireParent: session };
});

import { parentProgress } from "@/dashboard/parent-progress";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { scriptedTestAnswer, startChosenTest, submitTestAnswer } from "@/exams/practice-test";
import { readyForTest, upcomingReady } from "@/exams/ready";
import { checkupAnswers, DAY, makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { createEvent } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { learnerOptions } from "@/curriculum/browse";
import { resetConfigForTests } from "@/lib/config";
import { createFamilyDevice } from "@/lib/family-device";
import { getChild } from "@/lib/learners";
import { addParentPhone } from "@/lib/push";
import { studyPlanForParent, todaysSession } from "@/lib/study";
import { runNotifications } from "@/notifications/notify";
import { childProgress } from "@/practice/child-progress";

const db = testDb();
state.db = db;
/** A Wednesday, after the time of "Help tonight"; the test is on Friday ("Ready for Friday?"). */
const NOW = new Date("2027-03-03T17:45:00+02:00");
const opts = { allowDraftContent: true, now: NOW };
const SKILL = "DEC6-COMPARE";
let topicId = "";
let fractions = "";

function pilot(on: boolean) {
  vi.stubEnv("UEI_PILOT", String(on));
  resetConfigForTests();
}
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  const topicOf = async (code: string) =>
    (await db.diagnosticSkill.findFirstOrThrow({ where: { code } })).topicId;
  topicId = await topicOf(SKILL);
  fractions = await topicOf("FR6-ADDSUB");
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  await db.notificationSent.deleteMany();
  for (const s of [
    "INTELLIGENT_HOME",
    "TEACHING_ENGINE",
    "ALLOW_DRAFT_CONTENT",
    "MOBILE_PARENT_AREA",
  ])
    vi.stubEnv(s, "true");
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  pilot(false);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

const ago = (days: number, minutes = 0) => new Date(+NOW - days * DAY + minutes * 60_000);

/** Ordinary practice on every part of decimals, five new questions a part each day. */
async function practise(
  childId: string,
  days: number[],
  right: boolean,
  more: { plan?: object; hintShown?: boolean } = {},
) {
  const objectives = await db.objective.findMany({
    where: { topicId, questions: { some: {} } },
    include: { questions: { take: 1 } },
  });
  for (const day of days)
    await db.practiceSession.create({
      data: {
        learnerProfileId: childId,
        topicId,
        startedAt: ago(day),
        completedAt: ago(day, 30),
        plan: { allowDraft: true, ...more.plan },
        attempts: {
          create: objectives.flatMap((o, n) =>
            [0, 1, 2, 3, 4].map((i) => ({
              learnerProfileId: childId,
              objectiveId: o.id,
              questionId: o.questions[0].id,
              questionIndex: n * 5 + i,
              shown: { prompt: `Question ${day}-${n}-${i}`, level: 3 },
              answerGiven: "1",
              isCorrect: right,
              hintShown: more.hintShown ?? false,
              answeredAt: ago(day, n * 5 + i + 1),
            })),
          ),
        },
      },
    });
}
const hardCheckups = (childId: string, before: number) =>
  checkupAnswers(db, childId, SKILL, ago(before), { answers: 12, right: 0, days: 4 });

/** What the child did; `hard`: is decimals a lasting difficulty for the child's own planner then? */
const STORIES: [string, (childId: string) => Promise<unknown>][] = [
  [
    "hard there, well practised otherwise",
    async (id) => {
      await practise(id, [8, 6, 4], true);
      await hardCheckups(id, 1);
    },
  ],
  [
    "one hard round, and the ways of helping used up",
    async (id) => {
      await practise(id, [6], false);
      await hardCheckups(id, 4);
      for (const [day, helpWay] of [
        [3, "lesson"],
        [2, "second_way"],
      ] as const)
        await practise(id, [day], true, { plan: { helpWay }, hintShown: true });
    },
  ],
  ["only ever seen in check-ups", (id) => hardCheckups(id, 1)],
];

async function familyWith(story: (childId: string) => Promise<unknown>, n: number) {
  const f = await makeFamily(db, `parents-${n}@example.test`, "Lindi");
  state.parentId = f.parentId;
  const child = await getChild(db, f.parentId, f.childId);
  await createFamilyDevice(db, f.parentId);
  await addParentPhone(db, f.parentId, {
    endpoint: `https://push.example.com/send/${n}-${"x".repeat(20)}`,
    keys: { p256dh: "B".repeat(87), auth: "a".repeat(22) },
  });
  await setClassTopic(db, f.childId, topicId, learnerOptions(child, true));
  const testId = await writtenTest(f.childId, child);
  await story(f.childId);
  // Not at the very same moment as the check-ups above: a list by time has no fixed order then.
  await checkupAnswers(db, f.childId, "FR6-ADDSUB", ago(2, 5), { answers: 8, right: 3, days: 3 });
  const [eventId] = await createEvent(
    db,
    f.parentId,
    f.childId,
    {
      kind: "test",
      title: "Maths",
      date: "2027-03-05",
      subjectCode: "MATH",
      topicIds: [fractions, topicId],
      reminderDaysBefore: 7,
    },
    opts,
  );
  return { ...f, child, eventId, testId };
}
/** A finished practice test on fractions, some time ago, so its report can be read too. */
async function writtenTest(childId: string, child: Awaited<ReturnType<typeof getChild>>) {
  vi.setSystemTime(ago(12));
  const scope = { subjectCode: "MATH", topicIds: [fractions] };
  const testId = (await startChosenTest(db, child, scope, { allowDraftContent: true }))!;
  for (let index = 0; index < 60; index++) {
    const test = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
    if (test.completedAt) break;
    const answer = await scriptedTestAnswer(db, testId, index, true);
    await submitTestAnswer(db, childId, { testId, index, answer });
  }
  vi.setSystemTime(NOW);
  return testId;
}
type F = Awaited<ReturnType<typeof familyWith>>;

const PAGES = import.meta.glob<Record<string, unknown>>("./**/page.tsx");
const ROUTES = import.meta.glob<Record<string, unknown>>("../api/mobile/v1/parent/**/route.ts");
const router = { back() {}, forward() {}, refresh() {}, push() {}, replace() {}, prefetch() {} };

async function html(page: unknown, props: object) {
  const e = (await (page as (p: object) => unknown)(props)) as ReactNode;
  const errors: unknown[] = [];
  const stream = await renderToReadableStream(
    createElement(
      AppRouterContext.Provider,
      { value: router as never },
      createElement(SearchParamsContext.Provider, { value: new URLSearchParams() }, e),
    ),
    { onError: (x) => void errors.push(x) },
  );
  await stream.allReady;
  // Parts that wait for the database are sent in the order they are ready, with a number of their
  // own: compared part by part.
  const parts = (await new Response(stream).text())
    .split(/(?=<div hidden id="S:)|<script>[^]*?<\/script>/)
    .map((x) => x.replace(/"[BSP]:[0-9a-f]+"/g, '""'));
  return { parts: parts.sort(), errors: errors.map(String) };
}

/** Everything a parent can be shown or sent, by the name of the surface. */
async function allOf(f: F) {
  const out: Record<string, unknown> = {};
  const params = Promise.resolve({ childId: f.childId, eventId: f.eventId, testId: f.testId });
  for (const [file, load] of Object.entries(PAGES)) {
    // With the dashboard on, the account page sends the parent there instead of showing itself.
    vi.stubEnv("PARENT_DASHBOARD", String(file.includes("/dashboard/")));
    resetConfigForTests();
    const searchParams = Promise.resolve({});
    out[file] = await html((await load()).default, { params, searchParams });
  }
  for (const [file, load] of Object.entries(ROUTES)) {
    const { GET } = (await load()) as { GET?: (r: Request, c: object) => Promise<Response> };
    if (!GET) continue;
    const r = await GET(new Request("https://example.test/api"), { params });
    out[file] = [r.status, await r.json()];
  }
  const sent: unknown[] = [];
  await db.notificationSent.deleteMany();
  await runNotifications(
    db,
    async (_, payload) => {
      sent.push(payload);
      return "ok" as const;
    },
    {
      ...opts,
      intelligentHome: true,
    },
  );
  out.notifications = sent;
  const parent = { ...opts, language: "en" as const, teachingEngine: true };
  out.progress = await parentProgress(db, f.parentId, f.childId, parent);
  out.plan = await studyPlanForParent(db, f.parentId, f.childId, opts);
  out.ready = await readyForTest(db, f.parentId, f.eventId, opts);
  // The day the child follows is that same plan: with a topic of their own in it, the two would differ.
  out.childsDay = await todaysSession(db, f.child, opts);
  out.upcoming = await upcomingReady(db, f.parentId, opts);
  return out;
}

describe("the pilot changes nothing for parents", () => {
  it.each(STORIES)(
    "%s: every page, route, message and account is the same, on and off",
    async (_, story) => {
      const f = await familyWith(story, STORIES.findIndex(([, s]) => s === story) + 1);
      const off = await allOf(f);
      const childOff = await childProgress(db, f.child, opts);
      pilot(true);
      const on = await allOf(f);
      // The switch does do something in this story: for the child.
      expect(await childProgress(db, f.child, opts)).not.toEqual(childOff);
      expect(Object.keys(off).filter((k) => JSON.stringify(off[k]) === "{}")).toEqual([]);
      const differs = Object.keys(off).filter(
        (k) => JSON.stringify(on[k]) !== JSON.stringify(off[k]),
      );
      expect(differs).toEqual([]);
      const seen = JSON.stringify(on["./page.tsx"]);
      expect(seen.length).toBeGreaterThan(2000);
      expect(on).toEqual(off);
      for (const [file, x] of Object.entries(on))
        if (file.endsWith("page.tsx")) expect((x as { errors: unknown }).errors, file).toEqual([]);
        else if (file.endsWith("route.ts")) expect((x as unknown[])[0], file).toBe(200);
      expect(Object.keys(PAGES).length).toBeGreaterThan(20);
      expect((on.notifications as unknown[]).length).toBeGreaterThan(1);
    },
    300_000,
  );
});
