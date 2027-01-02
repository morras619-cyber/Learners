/**
 * MIF1.2 on real records: the live Brain loader relates teaching to later answers across
 * session boundaries. Made-up children only, through the real lesson and practice code.
 * The rule itself is unit-tested in brain-after-teaching.test.ts.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { seededRng } from "@/practice/numbers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import {
  completeLesson,
  openLesson,
  scriptedDxAnswer,
  startSkillSession,
  submitDx,
  type Learner,
} from "@/diagnosis/checkup";
import { topicDiagnosis } from "@/diagnosis/report";
import { fractionsBrain } from "./fractions-brain";

const db = testDb();
const DRAFTS = { allowDraftContent: true };
const DAY = 24 * 3600_000;
// 08:00 UTC = 10:00 in South Africa.
const T0 = new Date("2027-03-01T08:00:00Z").getTime();
const at = (day: number, minute = 0) => ({
  ...DRAFTS,
  now: new Date(T0 + day * DAY + minute * 60_000),
  rng: seededRng(day * 100 + minute + 1),
});

let fractionsId = "";
let equivId = "";
let addSubId = "";
let made = 0;

async function child() {
  const parent = await db.user.create({
    data: { email: `mif12-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return c.id;
}
const learnerOf = (id: string): Learner => ({ id, gradeNumber: 6, language: "en" });

/** "Practise on my own" on FR6-EQUIV, every question right, starting `minute` after 10:00. */
async function alone(childId: string, day: number, minute = 0) {
  const r = await startSkillSession(
    db,
    learnerOf(childId),
    equivId,
    "independent",
    at(day, minute),
  );
  if (!r.ok) throw new Error(r.reason);
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
  const count = (s.plan as { items: unknown[] }).items.length;
  for (let i = 0; i < count; i++) {
    const answer = await scriptedDxAnswer(db, r.sessionId, i, "right");
    const done = await submitDx(
      db,
      childId,
      { sessionId: r.sessionId, index: i, answer },
      at(day, minute + i + 1),
    );
    if (!done.ok) throw new Error(done.reason);
  }
  return count;
}

async function equivBrain(childId: string, day: number) {
  const b = await fractionsBrain(db, learnerOf(childId), fractionsId, {
    ...DRAFTS,
    now: at(day, 600).now,
  });
  return b!.skills.find((s) => s.skillId === equivId)!;
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  fractionsId = (await db.topic.findFirstOrThrow({ where: { code: "G6-T2-05" } })).id;
  equivId = (await db.diagnosticSkill.findFirstOrThrow({ where: { code: "FR6-EQUIV" } })).id;
  addSubId = (await db.diagnosticSkill.findFirstOrThrow({ where: { code: "FR6-ADDSUB" } })).id;
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

describe("MIF1.2: teaching and the answers after it, on real records", () => {
  it("a lesson opened and never finished: practice later that day is immediate recall", async () => {
    const id = await child();
    expect(await openLesson(db, learnerOf(id), equivId, at(0))).toBe(true);
    const n = await alone(id, 0, 120);
    const b = await equivBrain(id, 0);
    expect(b.evidence.independent.answers).toBe(0);
    expect(b.evidence.onlyAfterTeaching).toBe(n);
    // Not a lesson read: only opened.
    expect(b.activity.lessonsRead).toBe(0);
  });

  it("the next day, new questions on the same skill are the child's own work again", async () => {
    const id = await child();
    await openLesson(db, learnerOf(id), equivId, at(0));
    await alone(id, 0, 5);
    const n = await alone(id, 1);
    const b = await equivBrain(id, 1);
    expect(b.evidence.independent.answers).toBe(n);
  });

  it("opening twice and finishing records one lesson, started when first opened", async () => {
    const id = await child();
    await openLesson(db, learnerOf(id), equivId, at(0));
    await openLesson(db, learnerOf(id), equivId, at(0, 3));
    await completeLesson(db, learnerOf(id), equivId, at(0, 6));
    const rows = await db.practiceSession.findMany({
      where: { learnerProfileId: id, skillId: equivId, kind: "lesson" },
      select: { startedAt: true, completedAt: true },
    });
    expect(rows).toEqual([{ startedAt: at(0).now, completedAt: at(0, 6).now }]);
    expect((await equivBrain(id, 0)).activity.lessonsRead).toBe(1);
  });

  it("review pass 3, F1: opened at 07:00 and again at 23:50, practice at 00:10 is straight after teaching", async () => {
    const id = await child();
    await openLesson(db, learnerOf(id), equivId, at(0, -180)); // 07:00
    await openLesson(db, learnerOf(id), equivId, at(0, 830)); // 23:50
    const rows = await db.practiceSession.findMany({
      where: { learnerProfileId: id, skillId: equivId, kind: "lesson" },
    });
    expect(rows).toHaveLength(2);
    const n = await alone(id, 1, -590); // 00:10 the next day
    const b = await equivBrain(id, 1);
    expect(b.evidence.onlyAfterTeaching).toBe(n);
    expect(b.evidence.independent.answers).toBe(0);
  });

  it("a lesson left open yesterday is not reused today", async () => {
    const id = await child();
    await openLesson(db, learnerOf(id), equivId, at(0));
    await completeLesson(db, learnerOf(id), equivId, at(1));
    const rows = await db.practiceSession.findMany({
      where: { learnerProfileId: id, skillId: equivId, kind: "lesson" },
      orderBy: { startedAt: "asc" },
      select: { completedAt: true },
    });
    expect(rows).toEqual([{ completedAt: null }, { completedAt: at(1).now }]);
  });

  it("answers BEFORE a lesson that day stay independent", async () => {
    const id = await child();
    const n = await alone(id, 0);
    await openLesson(db, learnerOf(id), equivId, at(0, 60));
    expect((await equivBrain(id, 0)).evidence.independent.answers).toBe(n);
  });

  it("teaching of ANOTHER skill does not touch this skill's evidence", async () => {
    const id = await child();
    await completeLesson(db, learnerOf(id), addSubId, at(0));
    const n = await alone(id, 0, 30);
    const b = await equivBrain(id, 0);
    expect(b.evidence.independent.answers).toBe(n);
    expect(b.evidence.onlyAfterTeaching).toBe(0);
  });

  it("a teaching journey sitting for the skill counts as teaching that day", async () => {
    const id = await child();
    await db.practiceSession.create({
      data: {
        learnerProfileId: id,
        topicId: fractionsId,
        skillId: equivId,
        kind: "journey",
        startedAt: at(0).now,
        completedAt: at(0, 20).now,
        plan: { items: [], lesson: { method: "A", explanation: 1 } },
      },
    });
    const n = await alone(id, 0, 60);
    const b = await equivBrain(id, 0);
    expect(b.evidence.independent.answers).toBe(0);
    expect(b.evidence.onlyAfterTeaching).toBe(n);
    // A journey sitting is teaching, not a finished practice session.
    expect(b.activity.sessionsFinished).toBe(1);
  });

  it("a journey sitting that only checked (a memory check) is not teaching", async () => {
    const id = await child();
    await db.practiceSession.create({
      data: {
        learnerProfileId: id,
        topicId: fractionsId,
        skillId: equivId,
        kind: "journey",
        startedAt: at(0).now,
        completedAt: at(0, 10).now,
        plan: { items: [] },
      },
    });
    const n = await alone(id, 0, 60);
    expect((await equivBrain(id, 0)).evidence.independent.answers).toBe(n);
  });

  it("founder point 3: two openings at the same moment (a retry) leave one record", async () => {
    const id = await child();
    await Promise.all([
      openLesson(db, learnerOf(id), equivId, at(0)),
      openLesson(db, learnerOf(id), equivId, at(0)),
      openLesson(db, learnerOf(id), equivId, at(0)),
    ]);
    await completeLesson(db, learnerOf(id), equivId, at(0, 5));
    const rows = await db.practiceSession.findMany({
      where: { learnerProfileId: id, skillId: equivId, kind: "lesson" },
      select: { completedAt: true },
    });
    expect(rows).toEqual([{ completedAt: at(0, 5).now }]);
  });

  it("reading 'another way' keeps the first explanation's opening on record", async () => {
    const id = await child();
    // FR6-EQUIV has a second explanation, so the two are really kept apart here.
    expect(
      await db.skillLesson.count({ where: { skillId: equivId, explanation: 2 } }),
    ).toBeGreaterThan(0);
    await openLesson(db, learnerOf(id), equivId, at(0));
    await openLesson(db, learnerOf(id), equivId, { ...at(0, 2), explanation: 2 });
    await completeLesson(db, learnerOf(id), equivId, { ...at(0, 6), explanation: 2 });
    const rows = await db.practiceSession.findMany({
      where: { learnerProfileId: id, skillId: equivId, kind: "lesson" },
      orderBy: { startedAt: "asc" },
      select: { plan: true, completedAt: true },
    });
    expect(rows).toEqual([
      { plan: { explanation: 1 }, completedAt: null },
      { plan: { explanation: 2 }, completedAt: at(0, 6).now },
    ]);
  });

  it("founder point 2: the same child on two devices (two practice sessions) after one lesson", async () => {
    const id = await child();
    await completeLesson(db, learnerOf(id), equivId, at(0));
    const a = await alone(id, 0, 10);
    const b = await alone(id, 0, 90);
    const brain = await equivBrain(id, 0);
    expect(brain.evidence.independent.answers).toBe(0);
    expect(brain.evidence.onlyAfterTeaching).toBe(a + b);
  });

  it("founder, 20 December 2026: the parent check-up report and the learning page read the same answers as the child's own", async () => {
    const id = await child();
    await openLesson(db, learnerOf(id), equivId, at(0));
    const recall = await alone(id, 0, 30);
    const own = await alone(id, 1);
    const page = await equivBrain(id, 1);
    const report = await topicDiagnosis(db, learnerOf(id), fractionsId, at(1, 600));
    const equiv = report!.skills.find((s) => s.id === equivId)!;
    expect(page.evidence.onlyAfterTeaching).toBe(recall);
    expect(page.evidence.independent.answers).toBe(own);
    // The report counts the same answers, and only those, as the child's own work.
    expect(equiv.evidence.answers).toBe(own);
    expect(equiv.evidence.right).toBe(page.evidence.independent.right);
    // How sure and the answer count read her own answers too (review of the report change, F1).
    expect(report!.answers).toBe(own);
    expect(report!.sure.answers).toBe(own);
  });
});
