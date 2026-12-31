/**
 * LE5.02, LE5.13 (#67 Q7-b, Q7-d): with the intelligent homepage switch on, the whole study plan
 * is inside My Calendar. Everything the separate study page offers a child (each topic, the
 * rounds, the "Where are we?" check, the practice test, "I did it", the warm-up) is offered on
 * the calendar page itself; the old address leads there; the home has no study card. With the
 * switch off, the separate page and the plain calendar are as before. Made-up children only.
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
}));

const holidays = vi.hoisted(() => ({ on: false }));
vi.mock("@/lib/day-kind", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/day-kind")>();
  return {
    ...real,
    activeDayKind: (day: string) => (holidays.on ? "school_holiday" : real.activeDayKind(day)),
  };
});
/** What the page shows of the school dates (#82); "unknown" here is a year the app has no dates of. */
vi.mock("@/lib/school-days", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/school-days")>()),
  shownDayKind: () => (holidays.on ? "school_holiday" : "unknown"),
  shownSchoolPeriod: () =>
    holidays.on ? { kind: "holiday", next: { term: 4, start: "2026-10-06" } } : null,
}));

import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { displayTitle } from "@/components/kids/title";
import { addDays, createEvent, dayToDate, todayInSA } from "@/lib/calendar";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";
import { addDevicePhone, setDeviceNotify } from "@/lib/push";
import { saveAvailability, todaysSession } from "@/lib/study";
import { renderPage } from "../__fixtures__/render-page";
import StudyPage from "../study/page";
import KidsCalendarPage from "./page";

const db = testDb();
state.db = db;
const today = todayInSA();

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

function switchTo(on: boolean) {
  vi.stubEnv("INTELLIGENT_HOME", String(on));
  resetConfigForTests();
}

async function child(language: "en" | "af" = "en") {
  const parent = await db.user.create({
    data: { email: `study-${language}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 5,
    avatarKey: "lion",
    pin: "1234",
    language,
    consent: true,
  });
  await saveAvailability(db, parent.id, c.id, {
    weekdays: [1, 2, 3, 4, 5, 6, 7],
    minutes: 20,
    busyDaysOff: true,
  });
  state.learner = await getChild(db, parent.id, c.id);
  return { parentId: parent.id, childId: c.id };
}

const topics = (book = false) =>
  db.topic.findMany({
    where: {
      subject: { code: book ? "LS" : "MATH" },
      grade: { number: 5 },
      kind: "topic",
      ...(book ? { objectives: { none: { questions: { some: {} } } } } : {}),
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    take: book ? 1 : 2,
  });

async function testIn(
  f: { parentId: string; childId: string },
  days: number,
  book = false,
  /** Today's paper: still to be written, whatever the clock says now (the real one is used here). */
  written = false,
) {
  const list = await topics(book);
  await createEvent(
    db,
    f.parentId,
    f.childId,
    {
      kind: "test",
      title: "Big test",
      date: addDays(today, days),
      subjectCode: book ? "LS" : "MATH",
      topicIds: list.map((t) => t.id),
      ...(days === 0 &&
        (written
          ? { startTime: "00:00", endTime: "00:01" }
          : { startTime: "00:00", endTime: "23:59" })),
    },
    { allowDraftContent: true },
  );
}

const calendar = () =>
  renderPage(KidsCalendarPage({ params: {}, searchParams: Promise.resolve({}) } as never));
const today$ = () =>
  todaysSession(db, state.learner as never, { allowDraftContent: true }).then((x) => x.session!);
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("My Calendar holds the whole study plan (switch on)", () => {
  beforeEach(() => switchTo(true));

  it("a study day: every topic opens from the calendar, with the rounds and the check", async () => {
    await testIn(await child(), 14);
    const s = await today$();
    expect(s.kind).toBe("study");
    const html = await calendar();
    for (const t of s.topics) expect(html).toContain(`href="/kids/topics/${t.id}"`);
    expect(text(html)).toContain("0 of 2 practice rounds done");
    expect(text(html)).toContain("Quick check: where are we?");
    expect(html).not.toContain('href="/kids/study"');
  });

  it("a review day: the practice test starts from the session", async () => {
    await testIn(await child(), 1);
    expect((await today$()).kind).toBe("review");
    const html = await calendar();
    const session = html.slice(html.indexOf("calendar-study"), html.indexOf('id="coming-up"'));
    expect(text(session)).toContain("Try a practice test");
    for (const t of (await today$()).topics) expect(session).toContain(`/kids/topics/${t.id}`);
  });

  it("a school-book day: the topic and the 'I did it' button", async () => {
    await testIn(await child(), 14, true);
    const s = await today$();
    expect(s.bookOnly).toBe(true);
    const t = text(await calendar());
    expect(t).toContain(displayTitle(s.topics[0].title).replace("&", "&amp;"));
    expect(t).toContain("I did it");
  });

  it("the test's own day: good luck and the optional warm-up", async () => {
    await testIn(await child(), 0);
    const s = await today$();
    expect(s.kind).toBe("test_day");
    const html = await calendar();
    expect(text(html)).toContain("Good luck today!");
    expect(html).toContain(`href="/kids/topics/${s.topics[0].id}"`);
  });

  it("the test is written: no more good luck and no more warm-up for it (#176)", async () => {
    await testIn(await child(), 0, false, true);
    expect(await calendar()).not.toContain("calendar-study");
  });

  it("two tests close together: the other one stands beside today's, one round each", async () => {
    const f = await child();
    const [a, b] = await topics();
    // Too few days before the first test, so today is shared (study-plan.ts).
    for (const [days, t] of [
      [2, a],
      [4, b],
    ] as const)
      await createEvent(
        db,
        f.parentId,
        f.childId,
        {
          kind: "test",
          title: `Test ${days}`,
          date: addDays(today, days),
          subjectCode: "MATH",
          topicIds: [t.id],
        },
        { allowDraftContent: true },
      );
    const s = await today$();
    expect(s.also).toBeTruthy();
    const html = await calendar();
    expect(html).toContain('data-testid="also-today"');
    expect(text(html)).toContain("And one round for this:");
    // Ten minutes for each paper, inside the day's twenty, and one count after both.
    expect(text(html).match(/About 10 minutes/g)).toHaveLength(2);
    expect(text(html)).not.toContain("About 20 minutes");
    expect(text(html).match(/of 2 practice rounds done/g)).toHaveLength(1);
  });

  it("coming study days are suggestions, apart from recorded dates; nothing is called missed", async () => {
    const f = await child();
    await testIn(f, 14);
    // Study days before today that the child never did: made visible only by history, never shown.
    await db.calendarEvent.updateMany({ data: { createdAt: dayToDate(addDays(today, -10)) } });
    const html = await calendar();
    const words = text(html);
    expect(words).toContain("Missed a day? No problem. The plan changes by itself.");
    expect(words).not.toMatch(/overdue|behind|catch up|you missed|\d+ missed/i);
    // From Monday to Saturday there is at least one later day this week; on Sunday the next week
    // shows them.
    const next = await renderPage(
      KidsCalendarPage({
        params: {},
        searchParams: Promise.resolve({ week: addDays(today, 7) }),
      } as never),
    );
    expect(next).toContain('data-testid="suggested-study"');
    expect(text(next)).toContain("Suggested study");
  });

  it("no plan, no study section: never an empty card", async () => {
    await child();
    expect(await calendar()).not.toContain("calendar-study");
  });

  it("the old study address opens the session in My Calendar", async () => {
    await child();
    await expect(renderPage(StudyPage())).rejects.toMatchObject({
      digest: expect.stringContaining("/kids/calendar#study"),
    });
  });

  it("speaks Afrikaans to an Afrikaans child", async () => {
    await testIn(await child("af"), 14);
    expect(text(await calendar())).toContain("Die plan verander vanself.");
  });
});

describe("switch off: exactly as before", () => {
  beforeEach(() => switchTo(false));

  it("the separate page shows the session, and the calendar has no study section", async () => {
    await testIn(await child(), 14);
    const s = await today$();
    const page = await renderPage(StudyPage());
    for (const t of s.topics) expect(page).toContain(`href="/kids/topics/${t.id}"`);
    const html = await calendar();
    expect(html).not.toContain("calendar-study");
    expect(html).not.toContain("suggested-study");
  });
});

describe("holidays in My Calendar (Q7-c)", () => {
  afterEach(() => {
    holidays.on = false;
  });
  it("a known holiday is named and no study is asked for; unknown dates are never called one", async () => {
    switchTo(true);
    const f = await child();
    await testIn(f, 6);
    expect(await calendar()).not.toMatch(/data-testid="(holiday|school-period)"/);
    holidays.on = true;
    const html = await calendar();
    expect(html).toContain('data-testid="holiday"');
    expect(html).toMatch(/School holiday\. Term 4 starts on [^<]*6 Oct/);
    expect(html).not.toContain('data-testid="calendar-study"');
    expect(html).not.toContain('data-testid="suggested-study"');
    // The recorded test itself stays.
    expect(html).toContain("Big test");
  });
});

describe("reminders can be allowed from My Calendar (LE5.20)", () => {
  const card = 'data-testid="calendar-reminder"';
  beforeEach(() => {
    vi.stubEnv("VAPID_PUBLIC_KEY", `B${"a".repeat(86)}`);
    vi.stubEnv("VAPID_PRIVATE_KEY", "a".repeat(43));
    switchTo(true);
  });
  afterEach(() => {
    state.deviceId = "none";
  });

  it("only on a phone the parent switched on, until the phone has said yes", async () => {
    const f = await child();
    const { device } = await createFamilyDevice(db, f.parentId);
    state.deviceId = device.id;
    expect(await calendar()).not.toContain(card);
    await setDeviceNotify(db, f.parentId, device.id, { on: true, time: "16:00" });
    expect(await calendar()).toContain(card);
    expect(text(await calendar())).toContain("Your grown-up turned on a daily reminder");
    // Another phone of the family that was not switched on shows nothing.
    state.deviceId = (await createFamilyDevice(db, f.parentId)).device.id;
    expect(await calendar()).not.toContain(card);

    state.deviceId = device.id;
    const yes = {
      endpoint: "https://push.example.com/send/calendar",
      keys: { p256dh: "B".repeat(87), auth: "a".repeat(22) },
    };
    expect(await addDevicePhone(db, device.id, yes)).toBe(true);
    expect(await calendar()).not.toContain(card);
    // The phone's address was lost (or reminders were stopped): the child can say yes again.
    await db.pushSubscription.deleteMany({ where: { familyDeviceId: device.id } });
    expect(await calendar()).toContain(card);
    switchTo(false);
    expect(await calendar()).not.toContain(card);
  });
});
