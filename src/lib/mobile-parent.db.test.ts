/**
 * LE8.01, LE8.33 with a real database and made-up families: what the phone's parent area would
 * read. It is the website's own account (parentProgress and the rest), in English and Afrikaans;
 * it is the parent's own children only; and the doors stay shut: without the switch, without the
 * website's parent sign-in, without consent, and for every child or phone token.
 */
import { createRequire } from "node:module";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  parentId: null as string | null,
  cookies: {} as Record<string, string>,
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (k: string) => (state.cookies[k] ? { value: state.cookies[k] } : undefined),
  }),
}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/session", () => ({
  getParentSession: async () =>
    state.parentId && {
      userId: state.parentId,
      email: "",
      role: "parent",
      twoFactorEnabled: false,
    },
}));

import * as calendarRoute from "@/app/api/mobile/v1/parent/calendar/route";
import * as lessonsRoute from "@/app/api/mobile/v1/parent/children/[childId]/lessons/route";
import * as monthRoute from "@/app/api/mobile/v1/parent/children/[childId]/month/route";
import * as progressRoute from "@/app/api/mobile/v1/parent/children/[childId]/progress/route";
import * as testRoute from "@/app/api/mobile/v1/parent/children/[childId]/tests/[testId]/route";
import * as testsRoute from "@/app/api/mobile/v1/parent/children/[childId]/tests/route";
import * as weekRoute from "@/app/api/mobile/v1/parent/children/[childId]/week/route";
import * as readyRoute from "@/app/api/mobile/v1/parent/events/[eventId]/ready/route";
import * as homeRoute from "@/app/api/mobile/v1/parent/home/route";
import { parentProgress, tally } from "@/dashboard/parent-progress";
import { parentWeek } from "@/dashboard/parent-week";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { startChosenTest, submitTestAnswer } from "@/exams/practice-test";
import { checkupAnswers, makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { createEvent, todayInSA } from "@/lib/calendar";
import { CHILD_COOKIE, DEVICE_COOKIE } from "@/lib/child-session";
import { resetConfigForTests } from "@/lib/config";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import {
  parentCalendar,
  parentChildProgress,
  parentHome,
  parentLessons,
  parentMonthPage,
  parentReady,
  parentTestReport,
  parentTests,
  parentWeekPage,
} from "./mobile-parent";

const { CHECKS } = createRequire(import.meta.url)("../../mobile/parentView.cjs") as {
  CHECKS: Record<string, (d: unknown) => unknown>;
};
const db = testDb();
state.db = db;
const DAY = 86_400_000;
const opts = (language: "en" | "af" = "en") => ({
  language,
  allowDraftContent: true,
  teachingEngine: true,
});
const FORBIDDEN =
  /\d ?%|per ?cent|persent|master|bemeester|diagnos|struggl|sukkel|lazy|because of (the|our) (lesson|teaching)|danksy/i;

function switches(on: Record<string, string> = {}) {
  const all = {
    MOBILE_PARENT_AREA: "true",
    INTELLIGENT_HOME: "true",
    TEACHING_ENGINE: "true",
    ALLOW_DRAFT_CONTENT: "true",
    ...on,
  };
  for (const [k, v] of Object.entries(all)) vi.stubEnv(k, v);
  resetConfigForTests();
}
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  state.parentId = null;
  state.cookies = {};
  switches();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
/** A family with something on every screen. */
async function family(nickname: string) {
  const f = await makeFamily(db, `phone-parent-${++made}@example.test`, nickname);
  await checkupAnswers(db, f.childId, "FR6-EQUIV", new Date(Date.now() - 2 * DAY), {
    answers: 6,
    right: 5,
    days: 2,
  });
  await referredJourney(db, f.childId, new Date());
  const topic = await db.topic.findFirstOrThrow({
    where: {
      subject: { code: "MATH" },
      grade: { number: 6 },
      kind: "topic",
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
  const [eventId] = await createEvent(
    db,
    f.parentId,
    f.childId,
    {
      kind: "test",
      title: `${nickname} se toets`,
      date: todayInSA(new Date(Date.now() + 5 * DAY)),
      subjectCode: "MATH",
      topicIds: [topic.id],
    },
    { allowDraftContent: true },
  );
  const learner = await db.learnerProfile.findUniqueOrThrow({ where: { id: f.childId } });
  const scope = { subjectCode: "MATH", topicIds: [topic.id] };
  const testId = (await startChosenTest(db, learner, scope, { allowDraftContent: true }))!;
  await submitTestAnswer(db, f.childId, { testId, index: 0, answer: "1" });
  return { ...f, eventId, testId };
}
type Family = Awaited<ReturnType<typeof family>>;

/** Every reply of the phone's parent area, as `parentId` asks for `f`'s child, test and event. */
async function everything(parentId: string, f: Family, language: "en" | "af" = "en") {
  const o = opts(language);
  return {
    progress: await parentChildProgress(db, parentId, f.childId, o),
    week: await parentWeekPage(db, parentId, f.childId, o),
    month: await parentMonthPage(db, parentId, f.childId, o),
    lessons: await parentLessons(db, parentId, f.childId, o),
    tests: await parentTests(db, parentId, f.childId, o),
    test: await parentTestReport(db, parentId, f.childId, f.testId, o),
    ready: await parentReady(db, parentId, f.eventId, o),
  };
}
const family2 = async (parentId: string, language: "en" | "af" = "en") => ({
  home: await parentHome(db, parentId, opts(language)),
  calendar: await parentCalendar(db, parentId, opts(language)),
});

describe("what the parent reads", () => {
  it("every screen has its reply, in both languages, and the phone accepts it", async () => {
    const f = await family("Neo");
    const before = await db.attempt.count();
    for (const language of ["en", "af"] as const) {
      const all = {
        ...(await everything(f.parentId, f, language)),
        ...(await family2(f.parentId, language)),
      };
      for (const [name, reply] of Object.entries(all)) {
        const sent = JSON.parse(JSON.stringify(reply));
        expect(() => CHECKS[name](sent), `${name} ${language}`).not.toThrow();
        // The planner's own code for a purpose is never shown: the phone's words stand for it.
        const shown = JSON.stringify(sent).replaceAll('"purpose":"diagnose"', "");
        expect(shown, `${name} ${language}`).not.toMatch(FORBIDDEN);
      }
      expect(all.home.children.map((c) => c.nickname)).toEqual(["Neo"]);
      expect(all.home.coming.map((c) => c.eventId)).toEqual([f.eventId]);
      expect(all.lessons?.lessons.length).toBe(1);
      expect(all.tests?.tests.map((t) => t.id)).toEqual([f.testId]);
      expect(all.ready?.card?.topics.length).toBe(1);
    }
    expect(await db.attempt.count(), "reading writes nothing").toBe(before);
  });

  it("the figures are the website's own: one source", async () => {
    const f = await family("Neo");
    const now = new Date();
    const web = await parentProgress(db, f.parentId, f.childId, { ...opts(), now });
    const phone = await parentChildProgress(db, f.parentId, f.childId, { ...opts(), now });
    expect(phone?.answers).toEqual(tally(web.subjects.flatMap((s) => s.answers)));
    expect(phone!.answers.own.of + phone!.answers.helped.of).toBeGreaterThan(0);
    expect(phone?.subjects.map((s) => s.items.map((x) => [x.id, x.group]))).toEqual(
      web.subjects.map((s) => s.items.map((x) => [x.id, x.group])),
    );
    expect(phone?.youCan.kind).toBe(web.youCan.kind);
    expect(phone?.next.kind).toBe(web.next.kind);
    const week = await parentWeek(db, f.parentId, f.childId, { ...opts(), now });
    const phoneWeek = await parentWeekPage(db, f.parentId, f.childId, { ...opts(), now });
    expect(phoneWeek?.answers).toEqual(tally(week.answers));
    expect([phoneWeek?.from, phoneWeek?.to]).toEqual([week.from, week.to]);
  });

  it("a subject without work and a made-up period are not obeyed blindly", async () => {
    const f = await family("Neo");
    const o = { ...opts(), subject: "NOPE", period: "forever" };
    const p = await parentChildProgress(db, f.parentId, f.childId, o);
    expect(p?.filter).toEqual({ subject: null, period: "all" });
  });

  it("another family's child, test and event read as not found, and home shows only one's own", async () => {
    const owner = await family("Neo");
    const nosy = await family("Sipho");
    for (const [name, reply] of Object.entries(await everything(nosy.parentId, owner)))
      expect(reply, name).toBeNull();
    // The other family's test through one's own child is not found either.
    expect(
      await parentTestReport(db, nosy.parentId, nosy.childId, owner.testId, opts()),
    ).toBeNull();
    const own = JSON.stringify(await family2(nosy.parentId));
    expect(own).toContain("Sipho");
    expect(own).not.toMatch(new RegExp(`Neo|${owner.childId}|${owner.eventId}`));
  });
});

describe("the doors", () => {
  /** Ask every route for this family; the statuses and the replies. */
  async function ask(f: Family, headers: Record<string, string> = {}) {
    const request = () => new Request("https://test.invalid/x?language=af", { headers });
    const child = { params: Promise.resolve({ childId: f.childId }) };
    const all = await Promise.all([
      homeRoute.GET(request()),
      calendarRoute.GET(request()),
      progressRoute.GET(request(), child),
      weekRoute.GET(request(), child),
      monthRoute.GET(request(), child),
      lessonsRoute.GET(request(), child),
      testsRoute.GET(request(), child),
      testRoute.GET(request(), {
        params: Promise.resolve({ childId: f.childId, testId: f.testId }),
      }),
      readyRoute.GET(request(), { params: Promise.resolve({ eventId: f.eventId }) }),
    ]);
    return {
      statuses: [...new Set(all.map((r) => r.status))],
      text: (await Promise.all(all.map((r) => r.text()))).join("\n"),
      kept: all.map((r) => r.headers.get("cache-control")),
    };
  }

  it("open only for the website's own signed-in parent, and nothing is kept in a cache", async () => {
    const f = await family("Neo");
    state.parentId = f.parentId;
    const r = await ask(f);
    expect(r.statuses).toEqual([200]);
    expect(r.text).toContain("Neo");
    for (const kept of r.kept) expect(kept).toContain("no-store");
  });

  it.each([
    ["the switch is off", { MOBILE_PARENT_AREA: "false" }],
    ["the website's own parent pages are off", { INTELLIGENT_HOME: "false" }],
  ])("not there when %s, even for a signed-in parent", async (_, off) => {
    const f = await family("Neo");
    state.parentId = f.parentId;
    switches(off);
    const r = await ask(f);
    expect(r.statuses).toEqual([404]);
    expect(r.text).not.toContain("Neo");
  });

  it("shut without a parent sign-in, and without current consent", async () => {
    const f = await family("Neo");
    expect((await ask(f)).statuses).toEqual([401]);
    state.parentId = f.parentId;
    await db.consentRecord.updateMany({
      where: { userId: f.parentId, learnerProfileId: null },
      data: { withdrawnAt: new Date() },
    });
    const r = await ask(f);
    expect(r.statuses).toEqual([403]);
    expect(r.text).not.toContain("Neo");
  });

  it("a child's session or a linked phone never opens it, as a token or as a cookie", async () => {
    const f = await family("Neo");
    const { token: device } = await createFamilyDevice(db, f.parentId);
    const login = await childLogin(db, device, f.childId, "1234");
    if (!login.ok) throw new Error("the child could not sign in");
    state.cookies = { [DEVICE_COOKIE]: device, [CHILD_COOKIE]: login.sessionToken };
    expect((await ask(f)).statuses).toEqual([401]);
    for (const token of [login.sessionToken, device]) {
      const r = await ask(f, { authorization: `Bearer ${token}` });
      expect(r.statuses).toEqual([401]);
      expect(r.text).not.toContain("Neo");
    }
    // Not even together with a parent's sign-in: a token is refused as such.
    state.parentId = f.parentId;
    const both = await ask(f, { authorization: `Bearer ${login.sessionToken}` });
    expect(both.statuses).toEqual([401]);
  });

  it("another family's child through the doors is not found", async () => {
    const owner = await family("Neo");
    const nosy = await family("Sipho");
    state.parentId = nosy.parentId;
    const r = await ask(owner);
    expect(r.statuses.sort()).toEqual([200, 404]); // 200: home and calendar, their own
    expect(r.text).toContain("Sipho");
    expect(r.text).not.toMatch(new RegExp(`Neo|${owner.childId}|${owner.testId}`));
  });
});
