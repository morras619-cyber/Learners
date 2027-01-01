/**
 * Phone notifications (Stage 47) with the database: which phones may get them (only the
 * parent's own, and a child's phone only when the parent switched it on), what is due when,
 * quiet hours, sent once only, nothing personal on the lock screen, and addresses that no
 * longer work are forgotten. A fake sender stands in for the push services.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { createEvent } from "@/lib/calendar";
import { giveAccountConsent, withdrawAccountConsent } from "@/lib/consent";
import { createFamilyDevice } from "@/lib/family-device";
import { createChild } from "@/lib/learners";
import {
  addDevicePhone,
  addParentPhone,
  deviceMayNotify,
  notificationSettings,
  removeParentPhones,
  saveNotificationSettings,
  setDeviceNotify,
  DEFAULT_SETTINGS,
} from "@/lib/push";
import { isQuiet, KEEP_SENT_DAYS, runNotifications, type Payload, type Target } from "./notify";

const db = testDb();
// Wednesday 3 March 2027. South Africa is UTC+2.
const at = (time: string) => new Date(`2027-03-03T${time}:00+02:00`);
const MONDAY = new Date("2027-03-01T08:00:00Z");
const opts = { allowDraftContent: true };
const SECRET_TITLE = "Lindi's big quiz";

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  await db.pushSubscription.deleteMany();
  await db.notificationSent.deleteMany();
});
afterAll(() => db.$disconnect());

let n = 0;
/** A phone's address and keys as a browser would give them. */
function sub() {
  n++;
  return {
    endpoint: `https://push.example.com/send/${n}-${"x".repeat(20)}`,
    keys: { p256dh: "B".repeat(87), auth: "a".repeat(22) },
  };
}

async function family(email: string) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 5,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return { parentId: parent.id, childId: child.id };
}

/** A Maths test on Friday 5 March with two topics, reminder 2 days before. */
async function friendlyTest(parentId: string, childId: string) {
  const topics = await db.topic.findMany({
    where: { subject: { code: "MATH" }, grade: { number: 5 }, kind: "topic" },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    take: 2,
  });
  await createEvent(
    db,
    parentId,
    childId,
    {
      kind: "test",
      title: SECRET_TITLE,
      date: "2027-03-05",
      subjectCode: "MATH",
      topicIds: topics.map((t) => t.id),
      reminderDaysBefore: 2,
    },
    { allowDraftContent: true, now: MONDAY },
  );
}

function fakeSender(answer: (t: Target) => "ok" | "gone" | "error" = () => "ok") {
  const sent: { to: Target; payload: Payload }[] = [];
  const send = async (to: Target, payload: Payload) => {
    sent.push({ to, payload });
    return answer(to);
  };
  return { sent, send };
}

describe("which phones may get notifications", () => {
  it("stores only a valid address, for the signed-in parent, and logs it", async () => {
    const { parentId } = await family("a@example.com");
    expect(await addParentPhone(db, parentId, { endpoint: "http://not-https.example.com" })).toBe(
      false,
    );
    expect(await addParentPhone(db, parentId, { ...sub(), extra: "ignored" })).toBe(true);
    expect((await notificationSettings(db, parentId)).phones).toBe(1);
    const log = await db.auditLog.findMany({ where: { actorUserId: parentId } });
    expect(log.map((l) => l.action)).toContain("notifications.on");
  });

  it("another family cannot stop, read or switch on anything of ours", async () => {
    const a = await family("a@example.com");
    const b = await family("b@example.com");
    const phone = sub();
    await addParentPhone(db, a.parentId, phone);
    expect(await removeParentPhones(db, b.parentId, phone.endpoint)).toBe(0);
    expect((await notificationSettings(db, a.parentId)).phones).toBe(1);
    expect((await notificationSettings(db, b.parentId)).phones).toBe(0);

    const { device } = await createFamilyDevice(db, a.parentId, [a.childId]);
    expect(await setDeviceNotify(db, b.parentId, device.id, { on: true, time: "16:00" })).toBe(
      false,
    );
    expect(await deviceMayNotify(db, device.id)).toBeNull();
    expect(await setDeviceNotify(db, a.parentId, "not-a-uuid", { on: true, time: "16:00" })).toBe(
      false,
    );
  });

  it("a child's phone may ask only after the parent switched it on; off forgets it", async () => {
    const { parentId, childId } = await family("a@example.com");
    const { device } = await createFamilyDevice(db, parentId, [childId]);
    expect(await addDevicePhone(db, device.id, sub())).toBe(false);

    expect(await setDeviceNotify(db, parentId, device.id, { on: true, time: "16:00" })).toBe(true);
    expect(await deviceMayNotify(db, device.id)).toEqual({ subscribed: false });
    expect(await addDevicePhone(db, device.id, sub())).toBe(true);
    expect(await deviceMayNotify(db, device.id)).toEqual({ subscribed: true });

    await setDeviceNotify(db, parentId, device.id, { on: false, time: "16:00" });
    expect(await db.pushSubscription.count({ where: { familyDeviceId: device.id } })).toBe(0);
    expect(await deviceMayNotify(db, device.id)).toBeNull();
  });

  it("times outside the allowed hours are refused", async () => {
    const { parentId, childId } = await family("a@example.com");
    await expect(
      saveNotificationSettings(db, parentId, { ...DEFAULT_SETTINGS, helpTonightTime: "21:00" }),
    ).rejects.toThrow();
    const { device } = await createFamilyDevice(db, parentId, [childId]);
    await expect(
      setDeviceNotify(db, parentId, device.id, { on: true, time: "19:30" }),
    ).rejects.toThrow();
  });
});

describe("what is sent, and when", () => {
  it("nothing in quiet hours (20:00 to 07:00)", async () => {
    expect(isQuiet("20:00")).toBe(true);
    expect(isQuiet("06:59")).toBe(true);
    expect(isQuiet("07:00")).toBe(false);
    const { parentId, childId } = await family("a@example.com");
    await friendlyTest(parentId, childId);
    await addParentPhone(db, parentId, sub());
    const { sent, send } = fakeSender();
    expect(await runNotifications(db, send, { ...opts, now: at("21:00") })).toMatchObject({
      due: 0,
    });
    expect(sent).toHaveLength(0);
  });

  it("the Ready card says when a parent marked what makes a topic ready (FD-0124)", async () => {
    const { parentId, childId } = await family("a@example.com");
    await friendlyTest(parentId, childId);
    await addParentPhone(db, parentId, sub());
    const event = await db.calendarEvent.findFirstOrThrow({
      where: { learnerProfileId: childId },
      include: { topics: true },
    });
    const question = await db.question.findFirstOrThrow();
    const subject = await db.subject.findFirstOrThrow({ where: { code: "MATH" } });
    const test = await db.practiceTest.create({
      data: {
        learnerProfileId: childId,
        subjectId: subject.id,
        calendarEventId: event.id,
        kind: "full",
        plan: { items: [], missingTopicIds: [], onPaper: [] },
        questionCount: 3,
        marksTotal: 3,
        marksAwarded: 3,
        minutes: 30,
        startedAt: at("09:00"),
        completedAt: at("09:20"),
        answers: {
          create: [0, 1, 2].map((questionIndex) => ({
            questionIndex,
            topicId: event.topics[0].topicId,
            questionId: question.id,
            shown: { prompt: `Question ${questionIndex}` },
            answerGiven: "3",
            isCorrect: true,
            marks: 1,
            marksAwarded: 1,
            answeredAt: at("09:10"),
          })),
        },
      },
    });
    const body = async () => {
      await db.notificationSent.deleteMany();
      const { sent, send } = fakeSender();
      await runNotifications(db, send, { ...opts, now: at("17:30") });
      return sent.find((s) => s.payload.title === "Ready for Friday?")!.payload.body;
    };
    expect(await body()).toMatch(/: 1 of 2 topics ready\. See the plan\.$/);
    await db.practiceTestAnswer.updateMany({
      where: { practiceTestId: test.id, questionIndex: 1 },
      data: { markedBy: "parent" },
    });
    expect(await body()).toMatch(
      /: 1 of 2 topics ready\. A parent marked some of the answers\. See the plan\.$/,
    );
  });

  it("at the parent's time: reminder and Ready card, once only, with nothing personal", async () => {
    const { parentId, childId } = await family("a@example.com");
    await friendlyTest(parentId, childId);
    await addParentPhone(db, parentId, sub());
    await addParentPhone(db, parentId, sub()); // a second phone gets the same

    const early = fakeSender();
    await runNotifications(db, early.send, { ...opts, now: at("10:00") });
    expect(early.sent).toHaveLength(0); // before 17:30

    const { sent, send } = fakeSender();
    await runNotifications(db, send, { ...opts, now: at("17:30") });
    const titles = sent.map((s) => s.payload.title);
    expect(titles).toContain("Coming up");
    expect(titles).toContain("Ready for Friday?");
    expect(sent.filter((s) => s.payload.title === "Ready for Friday?")).toHaveLength(2);
    for (const s of sent) {
      const text = JSON.stringify(s.payload);
      expect(text).not.toContain("Lindi");
      expect(text).not.toContain(SECRET_TITLE);
      expect(s.payload.url.startsWith("/account")).toBe(true);
    }
    const ready = sent.find((s) => s.payload.title === "Ready for Friday?")!;
    expect(ready.payload.body).toMatch(/^Mathematics test on Friday: 0 of 2 topics ready\./);

    // The next run (15 minutes later) sends nothing again.
    const again = fakeSender();
    await runNotifications(db, again.send, { ...opts, now: at("17:45") });
    expect(again.sent).toHaveLength(0);
  });

  it("only partly known, or a book: no count of topics, no title, no questions promised (#176)", async () => {
    const drafts = { allowDraftContent: true, now: MONDAY };
    const [t] = await db.topic.findMany({
      where: { subject: { code: "MATH" }, grade: { number: 5 }, kind: "topic" },
      orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
      take: 1,
    });
    const test = { kind: "test" as const, title: SECRET_TITLE, date: "2027-03-05" };
    for (const [email, more] of [
      ["p@example.com", { subjectCode: "MATH", scope: "partly" as const, topicIds: [t.id] }],
      [
        "b@example.com",
        {
          subjectCode: "ENGHL",
          works: [{ kind: "novel" as const, title: "A made-up book", range: "all" as const }],
        },
      ],
    ] as const) {
      const { parentId, childId } = await family(email);
      await db.learnerProfile.update({ where: { id: childId }, data: { homeLanguage: "en" } });
      await createEvent(
        db,
        parentId,
        childId,
        {
          ...test,
          ...more,
          topicIds: [...("topicIds" in more ? more.topicIds : [])],
          works: [...("works" in more ? more.works : [])],
        },
        drafts,
      );
      await addParentPhone(db, parentId, sub());
      const { sent, send } = fakeSender();
      await runNotifications(db, send, { ...opts, now: at("17:30") });
      const ready = sent.find((x) => x.payload.title === "Ready for Friday?")!;
      expect(ready.payload.body).toMatch(/ test on Friday\. See the plan\.$/);
      expect(JSON.stringify(sent)).not.toContain("A made-up book");
      if ("works" in more) expect(sent.map((x) => x.payload.title)).not.toContain("Help tonight");
      await db.user.deleteMany();
      await db.learnerProfile.deleteMany();
    }
  });

  it("follows the parent's choices", async () => {
    const { parentId, childId } = await family("a@example.com");
    await friendlyTest(parentId, childId);
    await addParentPhone(db, parentId, sub());
    await saveNotificationSettings(db, parentId, {
      testReminders: false,
      readyCard: false,
      helpTonight: false,
      answersToCheck: false,
      helpTonightTime: "17:30",
    });
    const { sent, send } = fakeSender();
    await runNotifications(db, send, { ...opts, now: at("18:00") });
    expect(sent).toHaveLength(0);
  });

  it("nothing after the parent withdrew consent", async () => {
    const { parentId, childId } = await family("a@example.com");
    await friendlyTest(parentId, childId);
    await addParentPhone(db, parentId, sub());
    await withdrawAccountConsent(db, parentId);
    const { sent, send } = fakeSender();
    await runNotifications(db, send, { ...opts, now: at("18:00") });
    expect(sent).toHaveLength(0);
  });

  it("forgets an address the push service says is gone", async () => {
    const { parentId, childId } = await family("a@example.com");
    await friendlyTest(parentId, childId);
    const phone = sub();
    await addParentPhone(db, parentId, phone);
    const { send } = fakeSender(() => "gone");
    const r = await runNotifications(db, send, { ...opts, now: at("18:00") });
    expect(r.gone).toBeGreaterThan(0);
    expect(await db.pushSubscription.count({ where: { endpoint: phone.endpoint } })).toBe(0);
  });

  it("deletes records of what was sent after the keeping time", async () => {
    const { parentId } = await family("a@example.com");
    await db.notificationSent.create({
      data: {
        userId: parentId,
        kind: "ready_card",
        ref: "old",
        sentAt: new Date(at("12:00").getTime() - (KEEP_SENT_DAYS + 1) * 86_400_000),
      },
    });
    await runNotifications(db, fakeSender().send, { ...opts, now: at("12:00") });
    expect(await db.notificationSent.count()).toBe(0);
  });
});

describe("a child's phone", () => {
  async function childPhone(on = true, time = "16:00") {
    const f = await family("a@example.com");
    await friendlyTest(f.parentId, f.childId);
    const { device } = await createFamilyDevice(db, f.parentId, [f.childId]);
    await setDeviceNotify(db, f.parentId, device.id, { on: true, time });
    await addDevicePhone(db, device.id, sub());
    if (!on) await db.familyDevice.update({ where: { id: device.id }, data: { notifyOn: false } });
    return { ...f, deviceId: device.id };
  }
  const forChild = (sent: { to: Target; payload: Payload }[]) =>
    sent.filter((s) => s.payload.url === "/kids");

  it("one friendly reminder on a study day at its time, never a name or a score", async () => {
    await childPhone();
    const before = fakeSender();
    await runNotifications(db, before.send, { ...opts, now: at("15:45") });
    expect(forChild(before.sent)).toHaveLength(0);

    const { sent, send } = fakeSender();
    await runNotifications(db, send, { ...opts, now: at("16:00") });
    expect(forChild(sent).map((s) => s.payload)).toEqual([
      { title: "Wraggies Kids", body: "Time for today's adventure!", url: "/kids" },
    ]);

    const again = fakeSender();
    await runNotifications(db, again.send, { ...opts, now: at("16:15") });
    expect(forChild(again.sent)).toHaveLength(0);
  });

  it("never after 19:00, and never unless the parent switched it on", async () => {
    await childPhone(true, "18:30");
    const late = fakeSender();
    await runNotifications(db, late.send, { ...opts, now: at("19:00") });
    expect(forChild(late.sent)).toHaveLength(0);

    await db.user.deleteMany();
    await db.learnerProfile.deleteMany();
    await childPhone(false);
    const off = fakeSender();
    await runNotifications(db, off.send, { ...opts, now: at("16:30") });
    expect(forChild(off.sent)).toHaveLength(0);
  });

  it("in Afrikaans for an Afrikaans child", async () => {
    const { childId } = await childPhone();
    await db.learnerProfile.update({ where: { id: childId }, data: { language: "af" } });
    const { sent, send } = fakeSender();
    await runNotifications(db, send, { ...opts, now: at("16:00") });
    expect(forChild(sent)[0]?.payload.body).toBe("Tyd vir vandag se avontuur!");
  });

  it("with the intelligent homepage there is no adventure, so none is promised (LE5.20)", async () => {
    const { childId } = await childPhone();
    const words = async (language: string) => {
      await db.learnerProfile.update({ where: { id: childId }, data: { language } });
      await db.notificationSent.deleteMany();
      const { sent, send } = fakeSender();
      await runNotifications(db, send, { ...opts, intelligentHome: true, now: at("16:00") });
      expect(forChild(sent)).toHaveLength(1);
      return forChild(sent)[0].payload.body;
    };
    expect(await words("en")).toBe("Wraggies is ready when you are.");
    expect(await words("af")).toBe("Wraggies is reg vir jou wanneer jy reg is!");
  });
});
