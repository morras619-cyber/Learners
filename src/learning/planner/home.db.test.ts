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
import {
  learnerOptions,
  subjectsForGrade,
  topicForLearner,
  topicsForSubject,
} from "@/curriculum/browse";
import { setClassTopic } from "@/lib/class-topics";
import { hasPracticeQuestions } from "@/practice/session";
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

/** Records every model call the board makes, and any that would write. */
function watching() {
  const writes: string[] = [];
  let reads = 0;
  const WRITE =
    /^(create|createMany|update|updateMany|upsert|delete|deleteMany|\$executeRaw|\$executeRawUnsafe|\$transaction)$/;
  const wrap = (target: object, path: string): object =>
    new Proxy(target, {
      get(t, key, receiver) {
        const v = Reflect.get(t, key, receiver);
        if (typeof key !== "string") return v;
        if (typeof v === "function")
          return (...args: unknown[]) => {
            if (WRITE.test(key)) writes.push(`${path}.${key}`);
            else if (!key.startsWith("$")) reads++;
            return v.apply(t, args);
          };
        if (v && typeof v === "object" && !key.startsWith("_")) return wrap(v, key);
        return v;
      },
    });
  return { db: wrap(db, "db") as typeof db, writes: () => writes, reads: () => reads };
}

/** A topic with practice questions in a subject, for the child's grade (made-up data). */
async function practiceTopic(child: Awaited<ReturnType<typeof family>>["child"], code: string) {
  const data = await topicsForSubject(db, code, learnerOptions(child, true));
  for (const term of data?.terms ?? [])
    for (const t of term.topics) if (await hasPracticeQuestions(db, child, t.id, true)) return t;
  throw new Error(`no practice topic in ${code}`);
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
  it("a new child: the invitation opens a topic this child may see, or the plain choice", async () => {
    const { child, deviceId } = await family("new@example.com");
    const b = await homeBoard(db, deviceId, child, homeEn, opts);
    if (b.target === DESTINATIONS_ANCHOR) return expect(b.action).toBe(homeEn.choose);
    const id = b.target.replace("/kids/topics/", "");
    // Visible to this child: its grade, its language, the content setting.
    expect(await topicForLearner(db, id, learnerOptions(child, true))).not.toBeNull();
  });

  it("a class topic is invited: the board opens exactly that topic's page, named", async () => {
    const { child, deviceId } = await family("class@example.com");
    const topic = await practiceTopic(child, "MATH");
    expect(await setClassTopic(db, child.id, topic.id, learnerOptions(child, true))).toBe(true);
    const b = await homeBoard(db, deviceId, child, homeEn, opts);
    expect(b.target).toBe(`/kids/topics/${topic.id}`);
    expect(b.mission.toLowerCase()).toContain(topic.title.toLowerCase());
  });

  it("drafts off (the production setting): a draft class topic is never invited", async () => {
    const { child, deviceId } = await family("drafts@example.com");
    const topic = await practiceTopic(child, "MATH");
    await setClassTopic(db, child.id, topic.id, learnerOptions(child, true));
    expect((await db.topic.findUniqueOrThrow({ where: { id: topic.id } })).status).not.toBe(
      "approved",
    );
    const b = await homeBoard(db, deviceId, child, homeEn, { ...opts, allowDraftContent: false });
    // Nothing to suggest (missions on): the honest plain choice, never an invented invitation.
    expect(b.target).toBe(DESTINATIONS_ANCHOR);
    expect(b.action).toBe(homeEn.choose);
  });

  it("a topic from another grade is never invited, even if one were marked", async () => {
    const { child, deviceId } = await family("grade@example.com");
    const other = await db.topic.findFirstOrThrow({
      where: { grade: { number: 7 }, subject: { code: "MATH" } },
      select: { id: true, subjectId: true },
    });
    // Written straight to the table: setClassTopic itself would refuse it.
    await db.classTopic.create({
      data: { learnerProfileId: child.id, subjectId: other.subjectId, topicId: other.id },
    });
    const b = await homeBoard(db, deviceId, child, homeEn, opts);
    expect(b.target).not.toBe(`/kids/topics/${other.id}`);
    // Whatever is shown instead is the plain choice or a topic this Grade 4 child may see.
    if (b.target === DESTINATIONS_ANCHOR) return expect(b.action).toBe(homeEn.choose);
    const id = b.target.replace("/kids/topics/", "");
    expect(await topicForLearner(db, id, learnerOptions(child, true))).not.toBeNull();
  });

  it("the board writes nothing, also when the Brain is consulted for a real invitation", async () => {
    const { child, deviceId } = await family("write@example.com");
    const topic = await practiceTopic(child, "MATH");
    await setClassTopic(db, child.id, topic.id, learnerOptions(child, true));
    const watched = watching();
    const b = await homeBoard(watched.db, deviceId, child, homeEn, opts);
    expect(b.target).toBe(`/kids/topics/${topic.id}`);
    expect(watched.writes()).toEqual([]);
    expect(watched.reads()).toBeGreaterThan(0);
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

  it("a removed (revoked) phone gives the plain board, even with a class topic marked", async () => {
    const { child, deviceId } = await family("revoked@example.com");
    const topic = await practiceTopic(child, "MATH");
    await setClassTopic(db, child.id, topic.id, learnerOptions(child, true));
    await db.familyDevice.update({ where: { id: deviceId }, data: { revokedAt: new Date() } });
    const b = await homeBoard(db, deviceId, child, homeEn, opts);
    expect(b.target).toBe(DESTINATIONS_ANCHOR);
  });

  it("an unknown phone gives the plain board", async () => {
    const { child } = await family("nodevice@example.com");
    const b = await homeBoard(db, "00000000-0000-4000-8000-000000000000", child, homeEn, opts);
    expect(b.target).toBe(DESTINATIONS_ANCHOR);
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
