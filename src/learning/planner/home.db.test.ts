/**
 * A-PLN-2 (#38): the intelligent homepage on the database. Made-up families only. The board is
 * read for the signed-in child through the parent who set up the phone; another family's child
 * is never read; a failure gives the plain board; and the queries it costs are measured.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { resetConfigForTests } from "@/lib/config";
import { createChild } from "@/lib/learners";
import { homeEn } from "@/i18n/home-en";
import { createEvent } from "@/lib/calendar";
import { learnerOptions, subjectsForGrade, topicsForSubject } from "@/curriculum/browse";
import { DESTINATIONS_ANCHOR, homeBoard } from "./home";

const db = testDb();
const NOW = new Date("2027-03-01T08:00:00Z");
const opts = { allowDraftContent: true, now: NOW };

async function family(email: string, gradeNumber = 6) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const created = await createChild(db, parent.id, {
    nickname: "Ana",
    gradeNumber,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  const child = await db.learnerProfile.findUniqueOrThrow({
    where: { id: created.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  const device = await db.familyDevice.create({
    data: { userId: parent.id, tokenHash: `hash-${email}` },
  });
  return { parentId: parent.id, child, deviceId: device.id };
}

/** Counts every database call the board makes (model calls and raw queries). */
function counting() {
  let n = 0;
  const wrap = (target: object): object =>
    new Proxy(target, {
      get(t, key, receiver) {
        const v = Reflect.get(t, key, receiver);
        if (typeof v === "function")
          return (...args: unknown[]) => {
            if (typeof key === "string" && !key.startsWith("$")) n++;
            if (key === "$queryRaw" || key === "$queryRawUnsafe") n++;
            return v.apply(t, args);
          };
        if (v && typeof v === "object" && typeof key === "string" && !key.startsWith("_"))
          return wrap(v);
        return v;
      },
    });
  return { db: wrap(db) as typeof db, count: () => n };
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
});
beforeEach(async () => {
  process.env.ALLOW_DRAFT_CONTENT = "true";
  resetConfigForTests();
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterEach(() => {
  delete process.env.ALLOW_DRAFT_CONTENT;
  resetConfigForTests();
  vi.restoreAllMocks();
});
afterAll(() => db.$disconnect());

describe("the intelligent homepage board", () => {
  it("a new child gets a real invitation or the plain choice, never a pretend action", async () => {
    const { child, deviceId } = await family("new@example.com");
    const b = await homeBoard(db, deviceId, child, homeEn, opts);
    expect(b.target === DESTINATIONS_ANCHOR || b.target.startsWith("/kids/topics/")).toBe(true);
    if (b.target.startsWith("/kids/topics/")) {
      const id = b.target.split("/").pop()!;
      const visible = await db.topic.count({ where: { id } });
      expect(visible).toBe(1);
    }
  });

  it("a phone from another family never reads this child: the plain board, nothing else", async () => {
    const mine = await family("mine@example.com");
    const other = await family("other@example.com");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const b = await homeBoard(db, other.deviceId, mine.child, homeEn, opts);
    expect(b).toEqual({
      title: homeEn.noInvitation.unavailable.title,
      mission: homeEn.noInvitation.unavailable.line,
      action: homeEn.choose,
      target: DESTINATIONS_ANCHOR,
    });
    expect(error).toHaveBeenCalled();
  });

  it("an unknown phone gives the plain board", async () => {
    const { child } = await family("nodevice@example.com");
    const b = await homeBoard(db, "00000000-0000-4000-8000-000000000000", child, homeEn, opts);
    expect(b.target).toBe(DESTINATIONS_ANCHOR);
  });

  it("the board writes nothing", async () => {
    const { child, deviceId } = await family("write@example.com");
    const before = await Promise.all([
      db.dailyMission.count(),
      db.practiceSession.count(),
      db.auditLog.count(),
    ]);
    await homeBoard(db, deviceId, child, homeEn, opts);
    const after = await Promise.all([
      db.dailyMission.count(),
      db.practiceSession.count(),
      db.auditLog.count(),
    ]);
    expect(after).toEqual(before);
  });

  it("query count (measured, not a limit): a Grade 7 child with three recorded tests", async () => {
    const { parentId, child, deviceId } = await family("g7@example.com", 7);
    const { subjects } = await subjectsForGrade(db, learnerOptions(child, true));
    let made = 0;
    for (const s of subjects) {
      if (made === 3) break;
      const first = (await topicsForSubject(db, s.code, learnerOptions(child, true)))?.terms[0]
        ?.topics[0];
      if (!first) continue;
      await createEvent(
        db,
        parentId,
        child.id,
        {
          kind: "test",
          title: "Test",
          date: "2027-03-04",
          subjectCode: s.code,
          topicIds: [first.id],
        },
        { allowDraftContent: true, now: NOW },
      );
      made++;
    }
    const plain = counting();
    await homeBoard(plain.db, deviceId, child, homeEn, opts);
    // Recorded for the founder and reviewers: the spec quotes this number.
    console.info(
      `intelligent home: ${plain.count()} database calls for a Grade 7 child, ${made} tests`,
    );
    expect(plain.count()).toBeGreaterThan(0);
  });
});
