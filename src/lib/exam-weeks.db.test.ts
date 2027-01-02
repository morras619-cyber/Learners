/**
 * Two whole journeys of a made-up child (founder, 31 December 2026, #176), on a real database and
 * day by day: an Afrikaans and a mathematics test two days apart, and an exam week of five subjects.
 * Every day the child does what My Calendar asks, and no more. Checked each day: the calendar, the
 * home and the phone name the same work, the family's minutes are never passed, and a paper that is
 * behind the child asks for nothing.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { homeMessagesFor } from "@/i18n/home";
import { homeInvitation } from "@/learning/planner/home";
import { hasPracticeQuestions, startPractice } from "@/practice/session";
import { seededRng } from "@/practice/numbers";
import { addDays, createEvent } from "./calendar";
import { resetConfigForTests } from "./config";
import { giveAccountConsent } from "./consent";
import { createChild, getChild } from "./learners";
import { saveAvailability, sessionTopics, todaysSession } from "./study";
import { isOptional } from "./study-plan";

const db = testDb();
const opts = { allowDraftContent: true };
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  vi.stubEnv("INTELLIGENT_HOME", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

/** A South African clock time on that day. */
const at = (day: string, time: string) => new Date(`${day}T${time}:00+02:00`);
let made = 0;
async function family(first: string, minutes = 20) {
  const parent = await db.user.create({
    data: { email: `weeks-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 6,
    avatarKey: "lion",
    language: "en",
    homeLanguage: "en",
    pin: "1234",
    consent: true,
  });
  await saveAvailability(db, parent.id, c.id, {
    weekdays: [1, 2, 3, 4],
    minutes,
    busyDaysOff: true,
  });
  const device = await db.familyDevice.create({
    data: { userId: parent.id, tokenHash: `hash-weeks-${made}` },
  });
  const child = await getChild(db, parent.id, c.id);
  return {
    parentId: parent.id,
    childId: c.id,
    deviceId: device.id,
    child,
    now: at(first, "08:00"),
  };
}
type Family = Awaited<ReturnType<typeof family>>;

async function paper(f: Family, code: string, date: string, kind: "test" | "exam", ends = true) {
  const n = 2;
  const all = await db.topic.findMany({
    where: { subject: { code }, grade: { number: 6 }, kind: "topic" },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
  const topicIds: string[] = [];
  for (const t of all)
    if (topicIds.length < n && (await hasPracticeQuestions(db, f.child, t.id, true)))
      topicIds.push(t.id);
  expect(topicIds, code).toHaveLength(n);
  await createEvent(
    db,
    f.parentId,
    f.childId,
    {
      kind,
      title: `${code} ${kind}`,
      date,
      subjectCode: code,
      topicIds,
      ...(ends && { startTime: "09:00", endTime: "11:00" }),
    },
    { ...opts, now: f.now },
  );
}

/** One ordinary round on the topic, all right, finished then. */
async function doRound(f: Family, topicId: string, now: Date) {
  const id = (await startPractice(db, f.child, topicId, {
    ...opts,
    now,
    size: 5,
    rng: seededRng(++made),
  }))!;
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  const { items } = s.plan as unknown as { items: { objectiveId: string; questionId: string }[] };
  for (const [i, x] of items.entries())
    await db.attempt.create({
      data: {
        practiceSessionId: id,
        learnerProfileId: f.childId,
        objectiveId: x.objectiveId,
        questionId: x.questionId,
        questionIndex: i,
        shown: { prompt: `${id}-${i}` },
        answerGiven: "1",
        isCorrect: true,
        answeredAt: now,
      },
    });
  await db.practiceSession.update({
    where: { id },
    data: { completedAt: now, questionCount: items.length, correctCount: items.length },
  });
}

type Seen = { day: string; code: string; kind: string };
/** The child does everything asked, from `first` to `last`. */
async function live(f: Family, first: string, last: string, written: Map<string, string[]>) {
  const seen: Seen[] = [];
  for (let day = first; day <= last; day = addDays(day, 1)) {
    const now = at(day, "16:00");
    const view = () => todaysSession(db, f.child, { ...opts, now });
    const { session, rounds, tests } = await view();
    const gone = written.get(day) ?? [];
    const board = await homeInvitation(db, f.deviceId, f.child, homeMessagesFor("en"), {
      ...opts,
      now,
    });
    if (session) {
      const asked = sessionTopics(session);
      // A paper written this morning is not prepared for this afternoon.
      expect(
        asked.some((x) => gone.includes(x.subjectCode)),
        day,
      ).toBe(false);
      for (const d of [session, session.also].filter((x) => !!x))
        seen.push({ day, code: d.test.subject.code, kind: d.kind });
      // The home names the same work in the last day before a paper (facts.ts).
      const near = tests.some((t) => t.day > day && t.day < addDays(day, 2));
      if (near && asked.length > 0 && !isOptional(session))
        expect(
          asked.map((x) => x.id),
          `${day}: home and calendar`,
        ).toContain(board.activity?.topicId ?? "none");
      let n = 0;
      for (let s = session; n < 5 && !s.done; n++) {
        const next = sessionTopics(s)[n % sessionTopics(s).length];
        if (!next) break;
        await doRound(f, next.id, new Date(now.getTime() + n * 60_000));
        s = (
          await todaysSession(db, f.child, {
            ...opts,
            now: new Date(now.getTime() + (n + 1) * 60_000),
          })
        ).session!;
      }
      expect(n, `${day}: rounds`).toBeLessThanOrEqual(rounds);
      expect((await view()).session?.done ?? true, `${day}: finished`).toBe(true);
    }
  }
  return seen;
}
const codes = (seen: Seen[], kind?: string) =>
  new Set(seen.filter((s) => (kind ? s.kind === kind : s.kind !== "test_day")).map((s) => s.code));

describe("an Afrikaans test and a mathematics test two days apart", () => {
  it("both are prepared for, the day between is for mathematics, and nothing is doubled", async () => {
    const f = await family("2027-03-01");
    const [afr, math] = ["2027-03-10", "2027-03-12"];
    await paper(f, "AFRFAL", afr, "test");
    await paper(f, "MATH", math, "test");
    const seen = await live(f, "2027-03-01", "2027-03-11", new Map([[afr, ["AFRFAL"]]]));
    const work = (code: string) =>
      seen.filter((s) => s.code === code && s.kind !== "test_day").length;
    expect(work("AFRFAL")).toBeGreaterThanOrEqual(2);
    expect(work("MATH")).toBeGreaterThanOrEqual(2);
    expect(seen.filter((s) => s.day === "2027-03-11").map((s) => s.code)).toEqual(["MATH"]);
    expect(seen.every((s) => s.day <= afr || s.code !== "AFRFAL")).toBe(true);
  });

  it("the test moves to another day, and the plan follows without a backlog", async () => {
    const f = await family("2027-03-01");
    await paper(f, "AFRFAL", "2027-03-10", "test");
    await paper(f, "MATH", "2027-03-12", "test");
    await db.calendarEvent.updateMany({
      where: { learnerProfileId: f.childId, subject: { code: "AFRFAL" } },
      data: { date: new Date("2027-03-17T00:00:00Z") },
    });
    const seen = await live(f, "2027-03-08", "2027-03-16", new Map([["2027-03-12", ["MATH"]]]));
    expect(seen.some((s) => s.code === "AFRFAL" && s.day > "2027-03-12")).toBe(true);
    expect(seen.some((s) => s.code === "MATH" && s.day > "2027-03-12")).toBe(false);
  });
});

describe("an exam week of five subjects", () => {
  const MON = "2027-06-07";
  const week = ["ENGHL", "AFRFAL", "NST", "SSH", "MATH"];
  const written = new Map(week.map((c, i) => [addDays(MON, i), [c]]));

  it("every subject is prepared for, and each afternoon only the next paper, if wanted", async () => {
    const f = await family("2027-05-24");
    for (const [i, code] of week.entries()) await paper(f, code, addDays(MON, i), "exam");
    const seen = await live(f, "2027-05-24", addDays(MON, 4), written);
    const before = seen.filter((s) => s.day < MON);
    expect(codes(before)).toEqual(new Set(week));
    // Work that was done counts, so no subject keeps the days while another waits.
    const days = week.map(
      (c) => new Set(before.filter((s) => s.code === c).map((s) => s.day)).size,
    );
    expect(Math.max(...days) - Math.min(...days), days.join(" ")).toBeLessThanOrEqual(2);
    expect(seen.filter((s) => s.day >= MON && s.kind !== "test_day")).toEqual(
      week.slice(1).map((code, i) => ({ day: addDays(MON, i), code, kind: "next_paper" })),
    );
  });

  it("before the paper: good luck, with the next paper only beside it and only if wanted", async () => {
    const f = await family("2027-05-24");
    for (const [i, code] of week.entries()) await paper(f, code, addDays(MON, i), "exam");
    const morning = await todaysSession(db, f.child, { ...opts, now: at(MON, "07:00") });
    expect(morning.session).toMatchObject({
      kind: "test_day",
      test: { subject: { code: "ENGHL" } },
      also: { kind: "next_paper", rounds: 1, test: { subject: { code: "AFRFAL" } } },
    });
    // Two rounds of anything: the day's twenty minutes are used, so nothing more is asked.
    for (const m of ["15:00", "15:30"])
      await doRound(f, sessionTopics(morning.session!)[1].id, at(MON, m));
    const evening = (await todaysSession(db, f.child, { ...opts, now: at(MON, "16:00") })).session!;
    expect(evening).toMatchObject({ kind: "next_paper", done: true, also: null });
  });

  it("no end time: in the afternoon nothing says the paper was written, and no warm-up is asked", async () => {
    const f = await family("2027-05-24");
    for (const [i, code] of week.entries()) await paper(f, code, addDays(MON, i), "exam", false);
    const at4 = (await todaysSession(db, f.child, { ...opts, now: at(MON, "16:00") })).session!;
    expect(at4).toMatchObject({
      kind: "test_day",
      topics: [],
      done: false,
      also: { kind: "next_paper", test: { subject: { code: "AFRFAL" } } },
    });
  });

  it("one missed week: what is left is shared out again, and no day holds more", async () => {
    const f = await family("2027-05-24");
    for (const [i, code] of week.entries()) await paper(f, code, addDays(MON, i), "exam");
    // Nothing done in the first week; live() checks the minutes of every day after it.
    const seen = await live(f, "2027-05-31", addDays(MON, 4), written);
    expect(codes(seen).size).toBe(5);
  });
});
