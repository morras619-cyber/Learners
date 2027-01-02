/**
 * One Brain for every surface (#38, LE5 section 4, LE5.25), with a REAL referred journey: while
 * the Brain rests a topic after asking a grown-up to help, the study plan inside My Calendar
 * leaves it out too, for the child and in the parent's words. Switch off: the plan is as before.
 * Made-up children only.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { readyForTest } from "@/exams/ready";
import { DAY, makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { createEvent } from "@/lib/calendar";
import { resetConfigForTests } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { studyPlanForParent, todaysSession } from "@/lib/study";
import { referredJourney } from "./__fixtures__/referred";
import { eventPracticeHeld } from "./test-holds";

vi.mock("server-only", () => ({}));

const db = testDb();
/** Monday 1 March 2027, 12:00 in South Africa. */
const NOW = new Date("2027-03-01T10:00:00Z");
const opts = { allowDraftContent: true, now: NOW };

function switchTo(on: boolean) {
  vi.stubEnv("INTELLIGENT_HOME", String(on));
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

/** A maths test on 19 March with the held topic and one other. */
async function childWithHold(email = "hold@example.test") {
  const f = await makeFamily(db, email);
  const { topicId } = await referredJourney(db, f.childId, NOW);
  const other = await db.topic.findFirstOrThrow({
    where: {
      subject: { code: "MATH" },
      grade: { number: 6 },
      kind: "topic",
      id: { not: topicId },
      objectives: { some: { questions: { some: {} } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
  const add = (topicIds: string[], title: string) =>
    createEvent(
      db,
      f.parentId,
      f.childId,
      { kind: "test", title, date: "2027-03-19", subjectCode: "MATH", topicIds },
      opts,
    );
  return {
    ...f,
    learner: await getChild(db, f.parentId, f.childId),
    topicId,
    other: other.id,
    add,
  };
}
const planned = (p: { plan: { topics: { id: string }[] }[] }) =>
  new Set(p.plan.flatMap((d) => d.topics.map((t) => t.id)));

describe("the study plan and a real Brain hold", () => {
  it("switch on: the resting topic is in no session; the other topic is", async () => {
    switchTo(true);
    const f = await childWithHold();
    const [eventId] = await f.add([f.topicId, f.other], "Maths test");
    // The practice test sees the same hold, from the same Brain.
    expect(await eventPracticeHeld(db, f.learner, eventId, opts)).toBe(true);
    const ids = planned(await todaysSession(db, f.learner, opts));
    expect(ids.has(f.topicId)).toBe(false);
    expect(ids.has(f.other)).toBe(true);
  });

  it("only the resting topic on the test: no session is asked of the child", async () => {
    switchTo(true);
    const f = await childWithHold();
    await f.add([f.topicId], "Fractions test");
    expect((await todaysSession(db, f.learner, opts)).session).toBeNull();
  });

  it("the parent still sees the topic, told plainly that it rests, never that days ran out", async () => {
    switchTo(true);
    const f = await childWithHold();
    const [eventId] = await f.add([f.topicId], "Fractions test");
    const plan = await studyPlanForParent(db, f.parentId, f.childId, opts);
    expect(plan.tests[0].topics).toMatchObject([{ id: f.topicId, held: true }]);
    const { card, help } = await readyForTest(db, f.parentId, eventId, opts);
    expect(card!.topics).toMatchObject([{ id: f.topicId, resting: true }]);
    expect(card!.sentence).toMatch(/resting for now, so nothing is planned on it\.$/);
    expect(card!.shortOfDays).toBe(false);
    expect(help).toBeNull();
  });

  it("the topic comes back by itself when the Brain lets it go", async () => {
    switchTo(true);
    const f = await childWithHold();
    await f.add([f.topicId, f.other], "Maths test");
    const later = { ...opts, now: new Date(NOW.getTime() + 14 * DAY) };
    expect(planned(await todaysSession(db, f.learner, later)).has(f.topicId)).toBe(true);
  });

  it("switch off: the plan is exactly as before", async () => {
    switchTo(false);
    const f = await childWithHold();
    await f.add([f.topicId, f.other], "Maths test");
    expect(planned(await todaysSession(db, f.learner, opts)).has(f.topicId)).toBe(true);
  });
});
