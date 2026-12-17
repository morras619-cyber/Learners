/**
 * Phase 0 (founder approval 12 December 2026): the cheap "is there anything to practise?"
 * queries must give exactly the same answers as loading the whole question bank did, for every
 * topic of every grade, with and without draft content.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild, getChild } from "@/lib/learners";
import { hasPracticeQuestions, questionsForTopics, topicsWithPracticeQuestions } from "./session";

const db = testDb();

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
}, 600_000);
afterAll(() => db.$disconnect());

let made = 0;
async function child(gradeNumber: number) {
  const parent = await db.user.create({
    data: { email: `exists-${gradeNumber}-${++made}@example.com`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return getChild(db, parent.id, c.id);
}

describe("exists queries match whole-bank loads", () => {
  it("for every topic, grades 1 to 7, draft content on and off", async () => {
    const topics = await db.topic.findMany({
      select: { id: true, grade: { select: { number: true } } },
    });
    for (let grade = 1; grade <= 7; grade++) {
      const learner = await child(grade);
      // Include other grades' topics too: they must never count for this learner.
      const ids = topics.map((t) => t.id);
      for (const allowDraft of [true, false]) {
        const grouped = await topicsWithPracticeQuestions(db, learner, ids, allowDraft);
        const expected = new Set<string>();
        for (const id of ids) {
          const full = (await questionsForTopics(db, learner, [id], allowDraft)).length > 0;
          if (full) expected.add(id);
          expect(await hasPracticeQuestions(db, learner, id, allowDraft)).toBe(full);
        }
        expect([...grouped].sort()).toEqual([...expected].sort());
        if (allowDraft) expect(expected.size).toBeGreaterThan(0);
      }
    }
  }, 600_000);

  it("ignores ids that are not topic ids", async () => {
    const learner = await child(6);
    expect(await topicsWithPracticeQuestions(db, learner, ["nope", ""], true)).toEqual(new Set());
    expect(await hasPracticeQuestions(db, learner, "nope", true)).toBe(false);
  });
});
