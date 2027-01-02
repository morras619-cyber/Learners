/**
 * FD-0077 / planner decision 1 on the database: the test-practice hold check reads only this
 * child's own calendar, writes nothing, and a fresh child with no hold may practise.
 * Made-up families only.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { learnerOptions, subjectsForGrade, topicsForSubject } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { createEvent } from "@/lib/calendar";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { eventPracticeHeld } from "./test-holds";

const db = testDb();
const NOW = new Date("2027-03-01T08:00:00Z");
const opts = { allowDraftContent: true, now: NOW };

async function familyWithTest(email: string) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const { id } = await createChild(db, parent.id, {
    nickname: "Ana",
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  const child = await db.learnerProfile.findUniqueOrThrow({
    where: { id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  const { subjects } = await subjectsForGrade(db, learnerOptions(child, true));
  const maths = subjects.find((s) => s.code.startsWith("MATH"))!;
  const topic = (await topicsForSubject(db, maths.code, learnerOptions(child, true)))!.terms[0]
    .topics[0];
  const ids = await createEvent(
    db,
    parent.id,
    child.id,
    {
      kind: "test",
      title: "Test",
      date: "2027-03-04",
      subjectCode: maths.code,
      topicIds: [topic.id],
    },
    opts,
  );
  return { child, eventId: ids[0] };
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
});
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

describe("test practice hold check", () => {
  it("a child with no Brain hold may practise for their own test", async () => {
    const { child, eventId } = await familyWithTest("a@example.com");
    expect(await eventPracticeHeld(db, child, eventId, opts)).toBe(false);
  });
  it("another family's test, or a made-up id, is never read", async () => {
    const mine = await familyWithTest("a@example.com");
    const theirs = await familyWithTest("b@example.com");
    expect(await eventPracticeHeld(db, mine.child, theirs.eventId, opts)).toBe(false);
    expect(await eventPracticeHeld(db, mine.child, "not-an-id", opts)).toBe(false);
  });
});
