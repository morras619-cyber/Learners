/**
 * The family calendar (Stage 31b): parents add, change and delete events for their own children
 * only; children see and tick only their own; weekly repeats, reminders and clean-up work; and
 * the database refuses events that break the rules even if the code is bypassed.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import {
  CalendarInputError,
  EventNotFoundError,
  childCalendar,
  createEvent,
  deleteEvent,
  eventFormChoices,
  familyCalendar,
  getEvent,
  occurrenceDays,
  purgeOldEvents,
  setDoneByChild,
  setDoneByParent,
  updateEvent,
} from "./calendar";
import { deleteChild, exportChildData } from "./child-data";
import { giveAccountConsent } from "./consent";
import { ChildNotFoundError, createChild } from "./learners";

const db = testDb();
/** Monday 1 March 2027, 12:00 in South Africa. */
const NOW = new Date("2027-03-01T10:00:00Z");
const opts = { allowDraftContent: true, now: NOW };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
});
afterAll(() => db.$disconnect());

async function family(email: string, nicknames = ["Lindi"], gradeNumber = 5) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const ids: string[] = [];
  for (const nickname of nicknames) {
    const c = await createChild(db, parent.id, {
      nickname,
      gradeNumber,
      avatarKey: "lion",
      pin: "1234",
      consent: true,
    });
    ids.push(c.id);
  }
  return { parentId: parent.id, childIds: ids };
}

const mathsTopics = (grade = 5, take = 2) =>
  db.topic.findMany({
    where: { subject: { code: "MATH" }, grade: { number: grade }, kind: "topic" },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    take,
  });

describe("parents add events", () => {
  it("adds a project due Monday and a test with curriculum topics", async () => {
    const { parentId, childIds } = await family("a@example.com");
    const [project] = await createEvent(
      db,
      parentId,
      childIds[0],
      { kind: "project", title: "  Project A ", date: "2027-03-08", reminderDaysBefore: 2 },
      opts,
    );
    const topics = await mathsTopics();
    const [test] = await createEvent(
      db,
      parentId,
      childIds[0],
      {
        kind: "test",
        title: "Maths test",
        date: "2027-03-10",
        startTime: "08:00",
        subjectCode: "MATH",
        topicIds: topics.map((t) => t.id),
      },
      opts,
    );
    const p = await getEvent(db, parentId, project);
    expect(p).toMatchObject({ title: "Project A", date: "2027-03-08", done: false, subject: null });
    const t = await getEvent(db, parentId, test);
    expect(t.subject?.code).toBe("MATH");
    expect(t.topics.map((x) => x.id).sort()).toEqual(topics.map((x) => x.id).sort());
  });

  it("adds rugby every Tuesday for two children at once", async () => {
    const { parentId, childIds } = await family("b@example.com", ["Lindi", "Sipho"]);
    const ids = await createEvent(
      db,
      parentId,
      childIds[0],
      {
        kind: "sport",
        title: "Rugby",
        date: "2027-03-02",
        startTime: "14:30",
        endTime: "15:30",
        repeatsWeeklyUntil: "2027-06-15",
      },
      { ...opts, alsoFor: [childIds[1]] },
    );
    expect(ids).toHaveLength(2);
    const cal = await familyCalendar(db, parentId, { now: NOW, days: 28 });
    const rugby = cal.items.filter((i) => i.title === "Rugby");
    expect(rugby.map((r) => `${r.child.nickname} ${r.day}`)).toEqual([
      "Lindi 2027-03-02",
      "Sipho 2027-03-02",
      "Lindi 2027-03-09",
      "Sipho 2027-03-09",
      "Lindi 2027-03-16",
      "Sipho 2027-03-16",
      "Lindi 2027-03-23",
      "Sipho 2027-03-23",
    ]);
  });

  it("refuses wrong input with a message per field", async () => {
    const { parentId, childIds } = await family("c@example.com", ["Lindi", "Sipho"]);
    const bad = async (input: object, extra = {}) => {
      try {
        await createEvent(
          db,
          parentId,
          childIds[0],
          { kind: "other", title: "x", date: "2027-03-05", ...input },
          { ...opts, ...extra },
        );
      } catch (e) {
        expect(e).toBeInstanceOf(CalendarInputError);
        return Object.keys((e as CalendarInputError).errors);
      }
      throw new Error("expected an error");
    };
    expect(await bad({ title: "" })).toEqual(["title"]);
    expect(await bad({ title: "a".repeat(61) })).toEqual(["title"]);
    expect(await bad({ title: "call 082 123 4567" })).toEqual(["title"]);
    expect(await bad({ title: "mail me@x.co" })).toEqual(["title"]);
    expect(await bad({ date: "2027-02-30" })).toEqual(["date"]);
    expect(await bad({ date: "2026-12-01" })).toEqual(["date"]); // too long ago
    expect(await bad({ date: "2030-01-01" })).toEqual(["date"]); // too far ahead
    expect(await bad({ startTime: "25:00" })).toEqual(["startTime"]);
    expect(await bad({ endTime: "10:00" })).toEqual(["endTime"]);
    expect(await bad({ startTime: "10:00", endTime: "09:00" })).toEqual(["endTime"]);
    expect(await bad({ repeatsWeeklyUntil: "2027-03-01" })).toEqual(["repeatsWeeklyUntil"]);
    expect(await bad({ repeatsWeeklyUntil: "2028-04-01" })).toEqual(["repeatsWeeklyUntil"]);
    expect(await bad({ kind: "homework", repeatsWeeklyUntil: "2027-04-01" })).toEqual([
      "repeatsWeeklyUntil",
    ]);
    expect(await bad({ subjectCode: "MATH" })).toEqual(["subjectCode"]); // "other" has no subject
    expect(await bad({ kind: "test" })).toEqual(["subjectCode"]); // a test needs one
    expect(await bad({ kind: "test", subjectCode: "NOPE" })).toEqual(["subjectCode"]);
    expect(await bad({ reminderDaysBefore: 3 })).toEqual(["reminderDaysBefore"]);
    expect(await bad({ kind: "homework" }, { alsoFor: [childIds[1]] })).toEqual(["alsoFor"]);
  });

  it("only accepts topics the child can see, from the chosen subject", async () => {
    const { parentId, childIds } = await family("d@example.com");
    const [g6] = await mathsTopics(6, 1); // another grade
    const ns = await db.topic.findFirst({
      where: { subject: { code: "NST" }, grade: { number: 5 }, kind: "topic" },
    });
    for (const id of [g6.id, ns!.id]) {
      await expect(
        createEvent(
          db,
          parentId,
          childIds[0],
          { kind: "exam", title: "Exam", date: "2027-06-01", subjectCode: "MATH", topicIds: [id] },
          opts,
        ),
      ).rejects.toBeInstanceOf(CalendarInputError);
    }
  });

  it("offers the child's own subjects with their topics on the form", async () => {
    const { parentId, childIds } = await family("e@example.com", ["Lindi", "Sipho"]);
    const choices = await eventFormChoices(db, parentId, childIds[0], true);
    expect(choices.subjects.map((s) => s.code)).toContain("MATH");
    expect(choices.subjects.find((s) => s.code === "MATH")!.terms[0].topics.length).toBeGreaterThan(
      0,
    );
    expect(choices.others.map((o) => o.nickname)).toEqual(["Sipho"]);
  });
});

describe("changing, deleting and ticking done", () => {
  it("updates an event and clears its topics when it stops being a test", async () => {
    const { parentId, childIds } = await family("f@example.com");
    const topics = await mathsTopics();
    const [id] = await createEvent(
      db,
      parentId,
      childIds[0],
      {
        kind: "test",
        title: "Test",
        date: "2027-03-10",
        subjectCode: "MATH",
        topicIds: [topics[0].id],
      },
      opts,
    );
    await updateEvent(
      db,
      parentId,
      id,
      { kind: "homework", title: "Worksheet", date: "2027-03-11", subjectCode: "MATH" },
      opts,
    );
    const e = await getEvent(db, parentId, id);
    expect(e).toMatchObject({ kind: "homework", title: "Worksheet", date: "2027-03-11" });
    expect(e.topics).toEqual([]);
    await deleteEvent(db, parentId, id);
    await expect(getEvent(db, parentId, id)).rejects.toBeInstanceOf(EventNotFoundError);
  });

  it("lets the child tick their own homework done, but not sport", async () => {
    const { parentId, childIds } = await family("g@example.com");
    const [hw] = await createEvent(
      db,
      parentId,
      childIds[0],
      { kind: "homework", title: "Spelling", date: "2027-03-02", reminderDaysBefore: 1 },
      opts,
    );
    const [sport] = await createEvent(
      db,
      parentId,
      childIds[0],
      { kind: "sport", title: "Netball", date: "2027-03-02" },
      opts,
    );
    let cal = await familyCalendar(db, parentId, { now: NOW });
    expect(cal.reminders.map((r) => r.title)).toEqual(["Spelling"]);
    expect(await setDoneByChild(db, childIds[0], hw, true)).toBe(true);
    expect(await setDoneByChild(db, childIds[0], sport, true)).toBe(false);
    cal = await familyCalendar(db, parentId, { now: NOW });
    expect(cal.reminders).toEqual([]); // done: no more reminder
    await setDoneByParent(db, parentId, hw, false);
    expect((await getEvent(db, parentId, hw)).done).toBe(false);
  });

  it("shows a reminder from N days before until the day", async () => {
    const { parentId, childIds } = await family("h@example.com");
    await createEvent(
      db,
      parentId,
      childIds[0],
      { kind: "project", title: "Project A", date: "2027-03-08", reminderDaysBefore: 7 },
      opts,
    );
    const at = (iso: string) =>
      familyCalendar(db, parentId, { now: new Date(iso) }).then((c) => c.reminders.length);
    expect(await at("2027-02-28T10:00:00Z")).toBe(0); // 8 days before
    expect(await at("2027-03-01T10:00:00Z")).toBe(1); // 7 days before
    expect(await at("2027-03-08T10:00:00Z")).toBe(1); // on the day
    expect(await at("2027-03-09T10:00:00Z")).toBe(0); // after
  });
});

describe("weeks and clean-up", () => {
  it("lists the days a weekly event falls on in a window", () => {
    const e = { date: "2027-03-02", repeatsWeeklyUntil: "2027-03-30" };
    expect(occurrenceDays(e, "2027-03-10", "2027-03-31")).toEqual([
      "2027-03-16",
      "2027-03-23",
      "2027-03-30",
    ]);
    expect(occurrenceDays(e, "2027-04-01", "2027-04-30")).toEqual([]);
    expect(
      occurrenceDays({ date: "2027-03-02", repeatsWeeklyUntil: null }, "2027-03-01", "2027-03-07"),
    ).toEqual(["2027-03-02"]);
  });

  it("gives a child their own week", async () => {
    const { parentId, childIds } = await family("i@example.com", ["Lindi", "Sipho"]);
    await createEvent(
      db,
      parentId,
      childIds[0],
      { kind: "sport", title: "Rugby", date: "2027-03-03" },
      opts,
    );
    await createEvent(
      db,
      parentId,
      childIds[1],
      { kind: "sport", title: "Swimming", date: "2027-03-03" },
      opts,
    );
    const week = await childCalendar(db, childIds[0], "2027-03-01", "2027-03-07");
    expect(week.map((w) => w.title)).toEqual(["Rugby"]);
  });

  it("removes events three months after their last day", async () => {
    const { parentId, childIds } = await family("j@example.com");
    await createEvent(
      db,
      parentId,
      childIds[0],
      { kind: "sport", title: "Old", date: "2027-03-01" },
      opts,
    );
    await createEvent(
      db,
      parentId,
      childIds[0],
      { kind: "sport", title: "Weekly", date: "2027-03-01", repeatsWeeklyUntil: "2027-08-30" },
      opts,
    );
    expect(await purgeOldEvents(db, childIds, "2027-05-31")).toBe(0);
    expect(await purgeOldEvents(db, childIds, "2027-06-02")).toBe(1); // "Old" goes
    expect(await db.calendarEvent.count()).toBe(1);
    expect(await purgeOldEvents(db, childIds, "2027-12-01")).toBe(1);
  });
});

describe("one family cannot reach another family's calendar", () => {
  it("cannot add, read, change, tick or delete", async () => {
    const a = await family("one@example.com");
    const b = await family("two@example.com", ["Sipho"]);
    const [id] = await createEvent(
      db,
      a.parentId,
      a.childIds[0],
      { kind: "homework", title: "Secret", date: "2027-03-05" },
      opts,
    );
    // B adds for A's child, or for A's child "as well".
    await expect(
      createEvent(
        db,
        b.parentId,
        a.childIds[0],
        { kind: "sport", title: "x", date: "2027-03-05" },
        opts,
      ),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    await expect(
      createEvent(
        db,
        b.parentId,
        b.childIds[0],
        { kind: "sport", title: "x", date: "2027-03-05" },
        { ...opts, alsoFor: [a.childIds[0]] },
      ),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    await expect(getEvent(db, b.parentId, id)).rejects.toBeInstanceOf(EventNotFoundError);
    await expect(
      updateEvent(
        db,
        b.parentId,
        id,
        { kind: "homework", title: "Hacked", date: "2027-03-05" },
        opts,
      ),
    ).rejects.toBeInstanceOf(EventNotFoundError);
    await expect(setDoneByParent(db, b.parentId, id, true)).rejects.toBeInstanceOf(
      EventNotFoundError,
    );
    await expect(deleteEvent(db, b.parentId, id)).rejects.toBeInstanceOf(EventNotFoundError);
    await expect(eventFormChoices(db, b.parentId, a.childIds[0], true)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    await expect(
      familyCalendar(db, b.parentId, { now: NOW, childId: a.childIds[0] }),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    expect((await familyCalendar(db, b.parentId, { now: NOW })).items).toEqual([]);
    // B's child ticks A's child's homework.
    expect(await setDoneByChild(db, b.childIds[0], id, true)).toBe(false);
    expect(await childCalendar(db, b.childIds[0], "2027-03-01", "2027-03-31")).toEqual([]);
    const still = await getEvent(db, a.parentId, id);
    expect(still).toMatchObject({ title: "Secret", done: false });
  });
});

describe("export, delete and database rules", () => {
  it("exports the child's events and deletes them with the child", async () => {
    const { parentId, childIds } = await family("k@example.com");
    const topics = await mathsTopics(5, 1);
    await createEvent(
      db,
      parentId,
      childIds[0],
      {
        kind: "test",
        title: "Maths test",
        date: "2027-03-10",
        subjectCode: "MATH",
        topicIds: [topics[0].id],
      },
      opts,
    );
    const data = await exportChildData(db, parentId, childIds[0]);
    expect(data.calendarEvents).toEqual([
      expect.objectContaining({
        kind: "test",
        title: "Maths test",
        date: "2027-03-10",
        subject: "MATH",
      }),
    ]);
    await deleteChild(db, parentId, childIds[0], "Lindi");
    expect(await db.calendarEvent.count()).toBe(0);
    expect(await db.calendarEventTopic.count()).toBe(0);
  });

  it("refuses rule-breaking rows even when the code is bypassed", async () => {
    const { childIds } = await family("l@example.com");
    const base = { learnerProfileId: childIds[0], date: new Date("2027-03-01") };
    const bad = [
      { ...base, kind: "other" as const, title: "" },
      { ...base, kind: "other" as const, title: "a".repeat(61) },
      { ...base, kind: "other" as const, title: "two\nlines" },
      { ...base, kind: "other" as const, title: "x", startTime: "9:00" },
      { ...base, kind: "other" as const, title: "x", endTime: "10:00" },
      {
        ...base,
        kind: "homework" as const,
        title: "x",
        repeatsWeeklyUntil: new Date("2027-04-01"),
      },
      { ...base, kind: "sport" as const, title: "x", doneAt: new Date() },
      { ...base, kind: "other" as const, title: "x", reminderDaysBefore: 3 },
    ];
    for (const data of bad) {
      await expect(db.calendarEvent.create({ data }), JSON.stringify(data)).rejects.toThrow();
    }
  });
});
