/**
 * Made-up calendar for the demo child Lindi (Stage 31e), so the calendar, study plan and
 * practice tests have something to show on local and preview links. Never run in production.
 * It goes through the real calendar, study-plan and practice-test code.
 *
 * Lindi's week: a Maths test in 6 days (addition and subtraction, multiplication, division -
 * division is the topic she finds hard), a Natural Sciences worksheet, weekly netball, a school
 * concert and a poster project; study times Monday to Thursday; a short "Where are we?" check
 * (Stage 47) she did 4 days ago, and one practice test she took 2 days ago. Dates are counted from the day the seed runs, so running it again later adds a new
 * test coming up (it never adds an event whose title is already on her calendar from today on).
 */
import type { Db } from "@/db/client";
import { scriptedTestAnswer, startPracticeTest, submitTestAnswer } from "@/exams/practice-test";
import { addDays, createEvent, todayInSA, weekdayOf, type EventInput } from "@/lib/calendar";
import { saveAvailability } from "@/lib/study";
import { seededRng } from "@/practice/numbers";
import { DEMO_PARENT_EMAIL } from "./seed";

const DAY = 24 * 3600_000;

export async function seedDemoCalendar(
  db: Db,
  { isProduction, now = new Date() }: { isProduction: boolean; now?: Date },
) {
  if (isProduction) throw new Error("Refusing to create the demo calendar in production.");
  const parent = await db.user.findUnique({ where: { email: DEMO_PARENT_EMAIL } });
  const lindi = await db.learnerProfile.findFirst({
    where: { nickname: "Lindi", guardianLinks: { some: { user: { email: DEMO_PARENT_EMAIL } } } },
  });
  if (!parent || !lindi) return { created: 0, practiceTests: 0, checks: 0 };

  const today = todayInSA(now);
  const topics = await db.topic.findMany({
    where: {
      code: { in: ["G4-T1-03", "G4-T1-05", "G4-T2-02"] },
      subject: { code: "MATH" },
      curriculumVersion: { isActive: true },
    },
    select: { id: true },
  });
  // The next Wednesday from today (netball practice).
  const wednesday = addDays(today, (3 - weekdayOf(today) + 7) % 7);
  const events: EventInput[] = [
    {
      kind: "test",
      title: "Maths test",
      date: addDays(today, 6),
      subjectCode: "MATH",
      topicIds: topics.map((t) => t.id),
      reminderDaysBefore: 2,
    },
    { kind: "homework", title: "Plant worksheet", date: addDays(today, 2), subjectCode: "NST" },
    {
      kind: "sport",
      title: "Netball",
      date: wednesday,
      startTime: "14:30",
      endTime: "15:30",
      repeatsWeeklyUntil: addDays(wednesday, 49),
    },
    { kind: "school_event", title: "School concert", date: addDays(today, 10), startTime: "18:00" },
    {
      kind: "project",
      title: "Poster: what plants need",
      date: addDays(today, 13),
      subjectCode: "NST",
      reminderDaysBefore: 7,
    },
  ];

  const upcoming = await db.calendarEvent.findMany({
    where: { learnerProfileId: lindi.id, date: { gte: new Date(`${today}T00:00:00Z`) } },
    select: { title: true },
  });
  let created = 0;
  for (const e of events) {
    if (upcoming.some((u) => u.title === e.title)) continue;
    await createEvent(db, parent.id, lindi.id, e, { allowDraftContent: true, now });
    created++;
  }
  if (!(await db.studyAvailability.findUnique({ where: { learnerProfileId: lindi.id } }))) {
    await saveAvailability(db, parent.id, lindi.id, {
      weekdays: [1, 2, 3, 4],
      minutes: 20,
      busyDaysOff: true,
    });
  }

  // One practice test for the coming Maths test, taken 2 days ago, about 6 in 10 right.
  const mathsTest = await db.calendarEvent.findFirst({
    where: { learnerProfileId: lindi.id, title: "Maths test", kind: "test" },
    orderBy: { date: "desc" },
  });
  // Stage 47: a "Where are we?" check 4 days ago, about half right (it shapes the plan only).
  let checks = 0;
  if (
    mathsTest &&
    !(await db.practiceTest.count({ where: { calendarEventId: mathsTest.id, kind: "check" } }))
  ) {
    const rng = seededRng(47);
    let at = new Date(Math.floor((now.getTime() - 4 * DAY) / DAY) * DAY + 13 * 3600_000);
    const id = await startPracticeTest(db, lindi, mathsTest.id, {
      allowDraftContent: true,
      rng,
      now: at,
      kind: "check",
    });
    if (id) {
      const plan = (await db.practiceTest.findUniqueOrThrow({ where: { id } })).plan as {
        items: unknown[];
      };
      for (let i = 0; i < plan.items.length; i++) {
        const answer = await scriptedTestAnswer(db, id, i, rng() < 0.5);
        at = new Date(at.getTime() + 30_000);
        await submitTestAnswer(db, lindi.id, { testId: id, index: i, answer }, at);
      }
      checks++;
    }
  }

  let practiceTests = 0;
  if (
    mathsTest &&
    !(await db.practiceTest.count({ where: { calendarEventId: mathsTest.id, kind: "full" } }))
  ) {
    const rng = seededRng(31);
    // An afternoon after school (about 15:00 South African time).
    let at = new Date(Math.floor((now.getTime() - 2 * DAY) / DAY) * DAY + 13 * 3600_000);
    const id = await startPracticeTest(db, lindi, mathsTest.id, {
      allowDraftContent: true,
      rng,
      now: at,
    });
    if (id) {
      const total = (await db.practiceTest.findUniqueOrThrow({ where: { id } })).plan as {
        items: unknown[];
      };
      for (let i = 0; i < total.items.length; i++) {
        const answer = await scriptedTestAnswer(db, id, i, rng() < 0.6);
        const timeTakenMs = 25_000 + Math.floor(rng() * 50_000);
        at = new Date(at.getTime() + timeTakenMs);
        await submitTestAnswer(db, lindi.id, { testId: id, index: i, answer, timeTakenMs }, at);
      }
      practiceTests++;
    }
  }
  return { created, practiceTests, checks };
}
