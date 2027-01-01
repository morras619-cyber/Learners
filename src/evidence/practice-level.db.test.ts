/** Gap 7 inside a round of practice: a lesson never makes the questions harder or the level rise. */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { getChild } from "@/lib/learners";
import { scriptedAnswer, startPractice, submitAnswer, tutorExample } from "@/practice/session";

const db = testDb();
const DAY = 86_400_000;
const START = new Date("2027-03-01T08:00:00Z").getTime();
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

let made = 0;
/** A topic with one practisable objective, so every question is the same kind of work. */
async function setUp() {
  const f = await makeFamily(db, `level-${++made}@example.test`, "Neo");
  const topics = await db.topic.findMany({
    where: {
      subject: { code: "MATH" },
      grade: { number: 6 },
      code: { not: "G6-T2-05" },
      kind: "topic",
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    include: { objectives: { where: { questions: { some: {} } }, select: { id: true } } },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
  const topic = topics.find((t) => t.objectives.length === 1)!;
  expect(topic).toBeDefined();
  return { ...f, topicId: topic.id, child: await getChild(db, f.parentId, f.childId) };
}
type F = Awaited<ReturnType<typeof setUp>>;
async function round(f: F, day: number, lesson: boolean, right: (i: number) => boolean) {
  const at = (i: number) => new Date(START + day * DAY + i * 60_000);
  const id = await startPractice(db, f.child, f.topicId, { allowDraftContent: true, now: at(0) });
  if (typeof id !== "string") throw new Error("no round");
  if (lesson) await tutorExample(db, f.childId, id);
  const ups: boolean[] = [];
  for (let i = 0; i < 5; i++) {
    const answer = await scriptedAnswer(db, id, i, right(i));
    const r = await submitAnswer(db, f.childId, { sessionId: id, index: i, answer }, at(i + 1));
    if (!r.ok) throw new Error(r.reason);
    ups.push(r.levelUp);
    if (!right(i)) break;
  }
  return ups;
}
const level = async (f: F) =>
  (await db.mastery.findFirstOrThrow({ where: { learnerProfileId: f.childId } })).level;

describe("everyday practice", () => {
  it("a lesson, then all right, on three days: no climb and no level; without it: both", async () => {
    const [taught, alone] = [await setUp(), await setUp()];
    const ups = { taught: [] as boolean[], alone: [] as boolean[] };
    for (const day of [0, 2, 4]) {
      ups.taught.push(...(await round(taught, day, true, () => true)));
      ups.alone.push(...(await round(alone, day, false, () => true)));
    }
    expect(ups.taught).not.toContain(true);
    expect(ups.alone).toContain(true);
    expect(await level(taught)).toBe("getting_started");
    expect(await level(alone)).not.toBe("getting_started");
  });

  it("the answers and marks are stored exactly as given", async () => {
    const f = await setUp();
    await round(f, 0, true, () => true);
    const rows = await db.attempt.findMany({
      where: { learnerProfileId: f.childId },
      orderBy: { questionIndex: "asc" },
    });
    expect(rows.map((r) => [r.isCorrect, r.exampleShown])).toEqual([
      [true, true],
      ...Array.from({ length: 4 }, () => [true, false]),
    ]);
  });
});
