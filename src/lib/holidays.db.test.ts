/**
 * LE5.18, CAL-09 (#67 Q7-c): in a verified school holiday nothing is asked of a child: no
 * invitation, no study day, no mission and no reminder; every voluntary choice stays, and the
 * parent may still add a day. Run with the gazetted 2027 dates (term 2 ends 25 June, term 3
 * starts 20 July). Holidays are not switched on in the app, and the last tests prove that too.
 * Made-up families only.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { homeEn } from "@/i18n/home-en";
import { DESTINATIONS_ANCHOR, homeBoard } from "@/learning/planner/home";
import { plannerFacts } from "@/learning/planner/facts";
import { plan } from "@/learning/planner/plan";
import { missionFacts, todaysMission } from "@/missions/mission";
import { runNotifications } from "@/notifications/notify";
import { createEvent } from "./calendar";
import { setClassTopic } from "./class-topics";
import { resetConfigForTests } from "./config";
import { giveAccountConsent } from "./consent";
import { createFamilyDevice } from "./family-device";
import { createChild, getChild } from "./learners";
import { addDevicePhone, setDeviceNotify } from "./push";
import { verifiedDayKind } from "./school-calendar";
import { setStudyDay, studyPlanForParent, todaysSession } from "./study";

const db = testDb();
/** Monday 28 June 2027, 16:30 in South Africa: the first weekday of the winter holiday. */
const HOLIDAY = new Date("2027-06-28T14:30:00Z");
/** Monday 26 July 2027, the same time: an ordinary school day. */
const SCHOOL = new Date("2027-07-26T14:30:00Z");
const at = (now: Date) => ({ allowDraftContent: true, now, dayKindOf: verifiedDayKind });

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  vi.stubEnv("INTELLIGENT_HOME", "true");
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

/** A Grade 5 child with a maths topic in class and a maths test on `date`. */
async function family(date: string, now: Date) {
  const parent = await db.user.create({
    data: { email: "holiday@example.test", emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 5,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  const topics = await db.topic.findMany({
    where: {
      subject: { code: "MATH" },
      grade: { number: 5 },
      kind: "topic",
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    take: 3,
  });
  const child = await getChild(db, parent.id, c.id);
  expect(await setClassTopic(db, c.id, topics[2].id, learnerOptions(child, true))).toBe(true);
  await createEvent(
    db,
    parent.id,
    c.id,
    {
      kind: "test",
      title: "Maths test",
      date,
      subjectCode: "MATH",
      topicIds: topics.slice(0, 2).map((t) => t.id),
    },
    { allowDraftContent: true, now },
  );
  return { parentId: parent.id, childId: c.id, child };
}

describe("a verified school holiday", () => {
  it("no study day is planned in the holiday; study starts again with the term", async () => {
    // The test is on Friday 23 July, so the three weeks before it are nearly all holiday.
    const f = await family("2027-07-23", HOLIDAY);
    const p = await studyPlanForParent(
      db,
      f.parentId,
      f.childId,
      at(new Date("2027-07-05T08:00Z")),
    );
    const days = p.plan.filter((d) => d.kind !== "test_day").map((d) => d.day);
    expect(days).toEqual(
      ["2027-07-20", "2027-07-21", "2027-07-22"].filter((d) => days.includes(d)),
    );
    expect(days.length).toBeGreaterThan(0);
    const today = await todaysSession(db, f.child, at(new Date("2027-07-05T08:00Z")));
    expect(today.session).toBeNull();
  });

  it("a day the parent added in the holiday stays: the family decides", async () => {
    const f = await family("2027-07-23", HOLIDAY);
    const monday = new Date("2027-07-05T08:00Z");
    await setStudyDay(db, f.parentId, f.childId, "2027-07-05", "extra", true, monday);
    expect((await todaysSession(db, f.child, at(monday))).session).not.toBeNull();
    expect((await missionFacts(db, f.child, at(monday))).studyDay).toBe("extra");
  });

  it("no mission is asked for; on a school day there is one", async () => {
    const f = await family("2027-08-06", HOLIDAY);
    expect((await todaysMission(db, f.child, at(HOLIDAY)))!.steps).toEqual([]);
    expect((await todaysMission(db, f.child, at(SCHOOL)))!.steps.length).toBeGreaterThan(0);
  });

  it("the board has no invitation and offers the free choice; the choices stay open", async () => {
    const f = await family("2027-08-06", HOLIDAY);
    const { device } = await createFamilyDevice(db, f.parentId);
    const b = await homeBoard(db, device.id, f.child, homeEn, at(HOLIDAY));
    expect(b).toEqual({
      title: homeEn.noInvitation.holiday.title,
      mission: homeEn.noInvitation.holiday.line,
      action: homeEn.choose,
      target: DESTINATIONS_ANCHOR,
    });
    const p = plan(await plannerFacts(db, f.parentId, f.childId, at(HOLIDAY)), "home");
    expect(p).toMatchObject({ situation: "holiday", primary: null });
    expect(p.alternatives.length).toBeGreaterThan(0);
    const school = await homeBoard(db, device.id, f.child, homeEn, at(SCHOOL));
    expect(school.target).toMatch(/^\/kids\/topics\//);
  });

  it("no 'time for today's adventure' reminder in the holiday", async () => {
    const f = await family("2027-08-06", HOLIDAY);
    const { device } = await createFamilyDevice(db, f.parentId, [f.childId]);
    await setDeviceNotify(db, f.parentId, device.id, { on: true, time: "16:00" });
    await addDevicePhone(db, device.id, {
      endpoint: "https://push.example.com/send/holiday-test-address",
      keys: { p256dh: "B".repeat(87), auth: "a".repeat(22) },
    });
    const sentAt = async (now: Date) => {
      const urls: string[] = [];
      await runNotifications(
        db,
        async (_to, payload) => {
          urls.push(payload.url);
          return "ok";
        },
        at(now),
      );
      return urls.filter((u) => u === "/kids");
    };
    expect(await sentAt(HOLIDAY)).toEqual([]);
    expect(await sentAt(SCHOOL)).toEqual(["/kids"]);
  });
});

describe("holidays are not switched on in the app", () => {
  it("without the verified dates nothing changes: the plan and mission ask as before", async () => {
    const f = await family("2027-07-23", HOLIDAY);
    const opts = { allowDraftContent: true, now: new Date("2027-07-05T08:00Z") };
    expect((await todaysSession(db, f.child, opts)).session).not.toBeNull();
    expect((await missionFacts(db, f.child, opts)).studyDay).toBe("study");
    const p = plan(await plannerFacts(db, f.parentId, f.childId, opts), "home");
    expect(p.pending).toContain("holiday_calendar_inactive");
    expect(p.primary).not.toBeNull();
  });
});
