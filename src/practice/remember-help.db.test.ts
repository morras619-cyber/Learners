/** The memory challenge after help asks about what was explained (remember-help.ts), on the database. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { resetConfigForTests } from "@/lib/config";
import { createChild, getChild } from "@/lib/learners";
import { startMemory } from "./activities";
import { kindOf, startWithLesson } from "./lesson-first";
import { seededRng } from "./numbers";
import { aboutTheHelp, startMemoryCheck } from "./remember-help";
import { questionsForTopics, startPractice } from "./session";

const db = testDb();
const DAY = 86_400_000;
const TAUGHT = new Date("2027-03-01T08:00:00Z");
const LATER = new Date(TAUGHT.getTime() + 9 * DAY);
const drafts = { allowDraftContent: true };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function newChild(gradeNumber = 4) {
  const parent = await db.user.create({
    data: { email: `remember-${++made}@example.test`, emailVerified: true },
  });
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber,
    avatarKey: "lion",
    language: "en",
    homeLanguage: "en",
    pin: "1234",
    consent: true,
  });
  return getChild(db, parent.id, c.id);
}
type Child = Awaited<ReturnType<typeof newChild>>;
type Items = { items: { objectiveId: string; questionId: string }[] };

const itemsOf = async (id: string) =>
  ((await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as unknown as Items).items;

/** Answers a round, as submitAnswer stores first answers; `opened`: its lesson was looked at. */
async function finish(child: Child, id: string, at: Date, opened: boolean) {
  const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  const { items } = plan as unknown as Items;
  for (const [i, item] of items.entries())
    await db.attempt.create({
      data: {
        practiceSessionId: id,
        learnerProfileId: child.id,
        objectiveId: item.objectiveId,
        questionId: item.questionId,
        questionIndex: i,
        shown: { prompt: `${id}-${i}` },
        answerGiven: "1",
        isCorrect: true,
        exampleShown: opened && i === 0,
        answeredAt: at,
      },
    });
  await db.practiceSession.update({
    where: { id },
    data: {
      completedAt: at,
      plan: { ...(plan as object), ...(opened && { exampleBefore: [0] }) },
    },
  });
  for (const objectiveId of new Set(items.map((i) => i.objectiveId)))
    await db.mastery.upsert({
      where: { learnerProfileId_objectiveId: { learnerProfileId: child.id, objectiveId } },
      create: {
        learnerProfileId: child.id,
        objectiveId,
        level: "getting_started",
        attemptsCount: 1,
        sessionsCount: 1,
        lastPractisedAt: at,
      },
      update: { lastPractisedAt: at },
    });
  return items;
}

/** A child who had a lesson on one day, in the first topic of the subject that has one. */
async function helped(subject: string, grade: number, opened = true) {
  const child = await newChild(grade);
  const topics = await db.topic.findMany({
    where: { subject: { code: subject }, grade: { number: grade }, kind: "topic" },
    orderBy: { code: "asc" },
  });
  for (const topic of topics) {
    const all = await questionsForTopics(db, child, [topic.id], true);
    const byId = new Map(all.map((q) => [q.id, q]));
    const kind = (id: string) => kindOf(byId.get(id)!, subject, child);
    // A part of the topic with several kinds of question, and more of this one: the choice matters.
    const suits = (id: string) => {
      const there = all.filter((q) => q.objectiveId === byId.get(id)!.objectiveId);
      const kinds = there.map((q) => kind(q.id));
      const same = kinds.filter((k) => k === kind(id)).length;
      return !!kind(id) && same < kinds.length && (!!byId.get(id)!.templateKey || same > 1);
    };
    const id = await startWithLesson(db, child, topic.id, {
      ...drafts,
      now: TAUGHT,
      examples: true,
      suits: (q) => suits(q.id),
      rng: seededRng(1),
    });
    if (!id) continue;
    const items = await finish(child, id, TAUGHT, opened);
    return { child, topic, all, kind, first: items[0], items };
  }
  throw new Error("no lesson here");
}

describe("the memory challenge after help", () => {
  it("asks that part of the topic with a question of the kind that was explained", async () => {
    const { child, topic, all, kind, first } = await helped("MATH", 4);
    let plainMissed = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const on = { topicId: topic.id, size: 5 };
      const opts = { ...drafts, now: LATER, rng: seededRng(seed) };
      const id = (await startMemoryCheck(db, child, on, opts))!;
      const items = await itemsOf(id);
      const there = items.find((i) => i.objectiveId === first.objectiveId)!;
      expect(kind(there.questionId)).toBe(kind(first.questionId));
      // The same size, and the same parts in the same turn, as the challenge always had.
      const plain = await itemsOf(
        (await startMemory(db, child, on, { ...opts, rng: seededRng(seed) }))!,
      );
      expect(items.map((i) => i.objectiveId)).toEqual(plain.map((i) => i.objectiveId));
      const was = plain.find((i) => i.objectiveId === first.objectiveId)!;
      if (kind(was.questionId) !== kind(first.questionId)) plainMissed++;
    }
    expect(all.length).toBeGreaterThan(5);
    // Without it the challenge often asked something else there: the gap this closes.
    expect(plainMissed).toBeGreaterThan(0);
  });

  it("a hand-written question the child had is not asked as if it were new", async () => {
    const { child, all, kind, first, items } = await helped("ENGHL", 6);
    const about = await aboutTheHelp(db, child, all);
    expect(about.size).toBeGreaterThan(0);
    for (const i of items) expect(about.has(i.questionId)).toBe(false);
    for (const id of about) {
      expect(kind(id)).toBe(kind(first.questionId));
      expect(all.find((q) => q.id === id)!.objectiveId).toBe(first.objectiveId);
    }
  });

  it("a lesson that was never opened, another child's help, or no help changes nothing", async () => {
    const closed = await helped("MATH", 4, false);
    expect((await aboutTheHelp(db, closed.child, closed.all)).size).toBe(0);
    const other = await helped("MATH", 4);
    expect((await aboutTheHelp(db, other.child, other.all)).size).toBeGreaterThan(0);
    const child = await newChild();
    expect((await aboutTheHelp(db, child, other.all)).size).toBe(0);
    const id = await startPractice(db, child, other.topic.id, { ...drafts, now: TAUGHT });
    await finish(child, id!, TAUGHT, false);
    expect((await aboutTheHelp(db, child, other.all)).size).toBe(0);
  });
});
