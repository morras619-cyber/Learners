/**
 * Founder decision #105: in Grades 1 to 3 the calendar never offers or starts a marked practice
 * test, on the website or the phone; the short "Where are we?" check without marks is there
 * instead. Grade 4 and older are unchanged. Made-up children only.
 */
import type { ReactElement } from "react";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  learner: undefined as unknown,
  parentId: "",
}));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", () => ({
  requireChild: async () => ({ learner: state.learner, deviceId: "d" }),
}));
vi.mock("@/lib/session", () => ({ requireParent: async () => ({ userId: state.parentId }) }));
vi.mock("@/lib/parent-language", () => ({ parentLanguage: async () => "en" }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
  notFound: () => {
    throw new Error("not found");
  },
}));

import { GET as calendarRoute } from "@/app/api/mobile/v1/calendar/route";
import { GET as examsRoute } from "@/app/api/mobile/v1/exams/route";
import { GET as resultRoute } from "@/app/api/mobile/v1/tests/[testId]/result/route";
import { POST as startRoute } from "@/app/api/mobile/v1/tests/route";
import ParentTestsPage from "@/app/account/children/[childId]/tests/page";
import { renderWholePage } from "@/app/kids/__fixtures__/render-page";
import KidsCalendarPage from "@/app/kids/calendar/page";
import ExamCentrePage from "@/app/kids/exams/page";
import { anotherChosenTestAction, startChosenTestAction } from "@/app/kids/exams/actions";
import { startCheckAction, startTestAction } from "@/app/kids/test/actions";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { phoneOf } from "@/learning/planner/__fixtures__/stopped";
import { addDays, createEvent, todayInSA } from "@/lib/calendar";
import { resetConfigForTests } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { testOffer } from "@/lib/test-offers";
import { examCentre } from "./centre";
import { startPracticeTest } from "./practice-test";

const db = testDb();
state.db = db;
const opts = { allowDraftContent: true };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => {
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  vi.stubEnv("INTELLIGENT_HOME", "true");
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
/** A child of this grade with a maths test in a week, on a topic the app has questions for. */
async function childWithTest(grade: number, email: string, days = 7) {
  const f = await makeFamily(db, email);
  await db.learnerProfile.update({ where: { id: f.childId }, data: { gradeNumber: grade } });
  const learner = await getChild(db, f.parentId, f.childId);
  const topic = await db.topic.findFirstOrThrow({
    where: {
      subject: { code: "MATH" },
      grade: { number: grade },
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
      title: "Maths test",
      date: addDays(todayInSA(), days),
      subjectCode: "MATH",
      topicIds: [topic.id],
    },
    opts,
  );
  state.learner = learner;
  return {
    ...f,
    learner,
    topic,
    eventId,
    phone: await phoneOf(db, f.parentId, f.childId),
  };
}
type Child = Awaited<ReturnType<typeof childWithTest>>;
const tests = (c: Child) =>
  db.practiceTest.findMany({
    where: { learnerProfileId: c.childId },
    orderBy: { startedAt: "asc" },
  });
const onPhone = async (c: Child) => {
  const day = addDays(todayInSA(), 7);
  const r = await (await calendarRoute(c.phone(`calendar?week=${day}`))).json();
  return r.days
    .flatMap((d: { events: { id: string }[] }) => d.events)
    .find((e: { id: string }) => e.id === c.eventId);
};

const onExamsPhone = async (c: Child) =>
  (await (await examsRoute(c.phone("exams"))).json()).coming.find(
    (t: { eventId: string }) => t.eventId === c.eventId,
  );
const CHECK = "Quick check: where are we?";
const examsPage = () => renderWholePage(ExamCentrePage());
const calendarPage = () =>
  renderWholePage(KidsCalendarPage({ searchParams: Promise.resolve({}) } as never));

describe.each([1, 2, 3])("Grade %i (#105)", (grade) => {
  it("is offered only the short check, everywhere the calendar speaks", async () => {
    const c = await childWithTest(grade, "young@example.test");
    expect(await testOffer(db, c.learner, c.eventId, opts)).toEqual({
      canTest: false,
      check: { continueId: null },
    });
    expect(await onPhone(c)).toMatchObject({ canPractise: false, check: { continueTestId: null } });
    const centre = await examCentre(db, c.learner, opts);
    expect(centre.coming).toMatchObject([
      { canTest: false, check: { continueId: null }, toLearn: false },
    ]);
    expect(await examsPage()).toContain(CHECK);
    expect(await onExamsPhone(c)).toMatchObject({ canPractise: false, check: { offered: true } });
  });

  it("with no check to offer now, every card still leads on to learning", async () => {
    const c = await childWithTest(grade, "after@example.test");
    // The check is done, and a check is offered once.
    await startPracticeTest(db, c.learner, c.eventId, { ...opts, kind: "check" });
    await db.practiceTest.updateMany({
      where: { learnerProfileId: c.childId },
      data: { completedAt: new Date() },
    });
    const none = { canPractise: false, check: null, toLearn: true };
    expect(await onPhone(c)).toMatchObject(none);
    expect(await onExamsPhone(c)).toMatchObject(none);
    for (const html of [await examsPage(), await calendarPage()]) {
      expect(html).not.toContain(CHECK);
      const link = /<a[^>]*href="\/kids\/home#subjects"[^>]*>([\s\S]*?)<\/a>/.exec(html)?.[1];
      expect(link?.replace(/<[^>]*>/g, "").trim()).toBe("Learn and practise");
    }
  });

  it("cannot start a marked test by its address either; the check has no marks", async () => {
    const c = await childWithTest(grade, "direct@example.test");
    expect(await went(startTestAction(c.eventId))).toBe("to:/kids/calendar");
    const form = new FormData();
    form.set("topic", c.topic.id);
    expect(await went(startChosenTestAction("MATH", form))).toMatch(/^to:\/kids\/exams\/MATH/);
    const full = await startRoute(c.phone("tests", { eventId: c.eventId, kind: "full" }));
    expect(full.status).toBe(404);
    expect(await tests(c)).toHaveLength(0);

    expect(await went(startCheckAction(c.eventId))).toMatch(/^to:\/kids\/test\//);
    const [check] = await tests(c);
    expect(check.kind).toBe("check");
    expect((check.plan as { items: unknown[] }).items.length).toBeLessThanOrEqual(6);
    await db.practiceTest.update({ where: { id: check.id }, data: { completedAt: new Date() } });
    const end = await resultRoute(c.phone(`tests/${check.id}/result`), {
      params: Promise.resolve({ testId: check.id }),
    });
    expect(JSON.stringify(await end.json())).not.toMatch(/marks|correct/i);
  });
});

describe("work from before, parents, and older children (#105)", () => {
  it("a marked test begun before is kept but no longer put forward", async () => {
    const c = await childWithTest(3, "before@example.test");
    const id = (await startPracticeTest(db, c.learner, c.eventId, opts))!;
    expect((await examCentre(db, c.learner, opts)).carryOn).toEqual([]);
    expect(await went(anotherChosenTestAction(id))).toMatch(/not found|^to:\/kids\/exams/);
    expect((await tests(c)).map((t) => t.id)).toEqual([id]);
  });

  it("the parent of a Grade 2 child reads about the check-up, not about practice tests to start", async () => {
    const page = (c: Child) => {
      state.parentId = c.parentId;
      // <Page><Suspense>the part that waits for the database</Suspense></Page>
      const whole = ParentTestsPage({
        params: Promise.resolve({ childId: c.childId }),
        searchParams: Promise.resolve({}),
      } as never) as ReactElement<{ children: ReactElement }>;
      return renderWholePage(whole.props.children);
    };
    const young = await page(await childWithTest(2, "p2@example.test"));
    expect(young).toContain("short check-up without marks");
    expect(young).not.toContain("can start one");
    const older = await page(await childWithTest(5, "p5@example.test"));
    expect(older).toContain("can start one");
  });

  it("control: Grade 4 keeps the practice test, beside the check", async () => {
    const c = await childWithTest(4, "older@example.test");
    expect(await testOffer(db, c.learner, c.eventId, opts)).toMatchObject({ canTest: true });
    expect(await onPhone(c)).toMatchObject({ canPractise: true, toLearn: false });
    expect(await onExamsPhone(c)).toMatchObject({ canPractise: true, check: null, toLearn: false });
    expect(await examsPage()).toContain("Try a practice test");
    expect(await examsPage()).not.toContain("Learn and practise");
    expect(await went(startTestAction(c.eventId))).toMatch(/^to:\/kids\/test\//);
    expect((await tests(c)).map((t) => t.kind)).toEqual(["full"]);
  });

  it("another family's test gives nothing", async () => {
    const theirs = await childWithTest(4, "theirs@example.test");
    const mine = await childWithTest(3, "mine@example.test");
    expect(await testOffer(db, mine.learner, theirs.eventId, opts)).toEqual({
      canTest: false,
      check: null,
    });
    const r = await startRoute(mine.phone("tests", { eventId: theirs.eventId, kind: "check" }));
    expect(r.status).toBe(404);
    expect(await tests(theirs)).toHaveLength(0);
  });
});
