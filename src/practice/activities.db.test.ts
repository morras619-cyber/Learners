/**
 * Stage 34 activities against the test database with the real curriculum and questions:
 * what is offered when, what each activity asks, XP, the mastery star, missions, and that
 * nothing reaches another family's child.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Prisma } from "@/generated/prisma/client";
import { seedCurriculum } from "@/db/seed";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild, getChild } from "@/lib/learners";
import { startStep, todaysMission, type StoredStep } from "@/missions/mission";
import {
  masteryStars,
  RULES,
  startMastery,
  startMemory,
  startPuzzles,
  startQuick,
  subjectOffers,
  topicOffers,
} from "./activities";
import { fromStored, type StoredContent } from "@/questions/import";
import { WRITTEN_DB_TYPES } from "@/questions/written";
import { practiceView, scriptedAnswer, startPractice, submitAnswer, tutorExample } from "./session";
import { TOP_LEVEL } from "./levels";
import { seededRng } from "./numbers";
import { XP_QUICK_CHALLENGE, XP_SESSION_COMPLETED } from "./xp";

const db = testDb();
const DAY = 24 * 3600_000;
const opts = { allowDraftContent: true };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
});
afterAll(() => db.$disconnect());

async function family(email: string, gradeNumber = 5, homeLanguage: "en" | "af" = "en") {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
    ...(homeLanguage === "af" && { language: "af", homeLanguage: "af" }),
  });
  return { parentId: parent.id, child: await getChild(db, parent.id, c.id) };
}
type Child = Awaited<ReturnType<typeof family>>["child"];

type Item = {
  objectiveId: string;
  questionId: string;
  level?: number;
  authoredKey?: string;
  variants?: unknown[];
};
const items = async (id: string) =>
  ((await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as { items: Item[] }).items;

/** Answer every question of a session; `right(i)` decides each. Returns the last result. */
async function play(child: Child, id: string, right: (i: number) => boolean, at = new Date()) {
  const n = (await items(id)).length;
  let last;
  for (let i = 0; i < n; i++) {
    const answer = await scriptedAnswer(db, id, i, right(i));
    last = await submitAnswer(db, child.id, { sessionId: id, index: i, answer }, at);
    expect(last.ok).toBe(true);
  }
  return last;
}

/** Finish an ordinary round on a topic, every answer right. */
async function round(child: Child, topicId: string, at = new Date()) {
  const id = await startPractice(db, child, topicId, { ...opts, now: at, rng: seededRng(7) });
  expect(id).not.toBeNull();
  await play(child, id!, () => true, at);
  return id!;
}

/** Grade 5 Maths topics with questions made by code. */
const mathsTopics = (take = 3) =>
  db.topic.findMany({
    where: {
      subject: { code: "MATH" },
      grade: { number: 5 },
      kind: "topic",
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    take,
  });

describe("quick challenge", () => {
  it("is offered once two topics of the subject have been practised", async () => {
    const { child } = await family("a@example.com");
    const [a, b] = await mathsTopics(2);
    expect((await subjectOffers(db, child, "MATH", opts)).quick).toBe(false);
    expect(await startQuick(db, child, "MATH", opts)).toBeNull();
    await round(child, a.id);
    expect((await subjectOffers(db, child, "MATH", opts)).quick).toBe(false);
    await round(child, b.id);
    expect((await subjectOffers(db, child, "MATH", opts)).quick).toBe(true);
  });

  it("asks 5 questions from the practised topics and gives 5 XP", async () => {
    const { child } = await family("a@example.com");
    const [a, b, c] = await mathsTopics(3);
    await round(child, a.id);
    await round(child, b.id);
    const id = (await startQuick(db, child, "MATH", { ...opts, rng: seededRng(3) }))!;
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    expect(s.activity).toBe("quick");
    const qs = await items(id);
    expect(qs).toHaveLength(RULES.quick.size);
    const objectives = await db.objective.findMany({
      where: { id: { in: qs.map((q) => q.objectiveId) } },
    });
    for (const o of objectives) expect([a.id, b.id]).toContain(o.topicId);
    expect(objectives.some((o) => o.topicId === c.id)).toBe(false);
    // Both practised topics take part (spread evenly).
    expect(new Set(objectives.map((o) => o.topicId)).size).toBe(2);
    const last = await play(child, id, () => true);
    expect(last).toMatchObject({ finished: true, xp: { earned: XP_QUICK_CHALLENGE } });
  });

  it("uses no spelling keyboard and no reading passages", async () => {
    const { child } = await family("a@example.com", 6);
    const topics = await db.topic.findMany({
      where: {
        subject: { code: "ENGHL" },
        grade: { number: 6 },
        kind: "topic",
        objectives: {
          some: { questions: { some: { source: "authored", type: { notIn: WRITTEN_DB_TYPES } } } },
        },
      },
      orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    });
    for (const t of topics.slice(0, 4)) await round(child, t.id);
    for (let seed = 1; seed <= 5; seed++) {
      const id = (await startQuick(db, child, "ENGHL", { ...opts, rng: seededRng(seed) }))!;
      expect(id).not.toBeNull();
      const qs = await db.question.findMany({
        where: { id: { in: (await items(id)).map((i) => i.questionId) } },
      });
      for (const q of qs) {
        if (q.source !== "authored") continue;
        const content = q.content as StoredContent;
        expect(content.passageText).toBeUndefined();
        expect(fromStored(q.authoredKey!, "", content).format).not.toBe("spell");
      }
    }
  });

  it("is never offered for a subject the child does not take", async () => {
    const { child } = await family("a@example.com", 5, "en");
    expect(await subjectOffers(db, child, "AFRHL", opts)).toEqual({ quick: false, memory: false });
    expect(await startQuick(db, child, "AFRHL", opts)).toBeNull();
    expect(await startQuick(db, child, "not a code", opts)).toBeNull();
  });
});

describe("memory challenge", () => {
  it("needs 3 objectives practised a week or more ago, oldest first, with no hints", async () => {
    const { child } = await family("a@example.com");
    const [a, b] = await mathsTopics(2);
    const now = new Date();
    await round(child, a.id, new Date(now.getTime() - 3 * DAY));
    await round(child, b.id, new Date(now.getTime() - 3 * DAY));
    expect((await subjectOffers(db, child, "MATH", { ...opts, now })).memory).toBe(false);
    expect(await startMemory(db, child, { subjectCode: "MATH" }, { ...opts, now })).toBeNull();

    // A week later the same objectives are due.
    const later = new Date(now.getTime() + 5 * DAY);
    const old = await db.mastery.findMany({
      where: { learnerProfileId: child.id },
      orderBy: [{ lastPractisedAt: "asc" }, { objectiveId: "asc" }],
    });
    expect(old.length).toBeGreaterThanOrEqual(RULES.memory.minObjectives);
    expect((await subjectOffers(db, child, "MATH", { ...opts, now: later })).memory).toBe(true);
    const id = (await startMemory(db, child, { subjectCode: "MATH" }, { ...opts, now: later }))!;
    const qs = await items(id);
    expect(qs).toHaveLength(RULES.memory.size);
    expect(qs[0].objectiveId).toBe(old[0].objectiveId);

    const view = (await practiceView(db, child.id, id))!;
    expect(view.activity).toBe("memory");
    expect(view.noHints).toBe(true);
    expect(view.startWithTutor).toBe(false);
    expect(await tutorExample(db, child.id, id)).toBeNull();
    const last = await play(child, id, () => true, later);
    expect(last).toMatchObject({ finished: true, xp: { earned: XP_SESSION_COMPLETED } });
  });
});

describe("mastery challenge", () => {
  it("is offered after two sessions with no flags, at the ATP's own numbers, no hints", async () => {
    const { child } = await family("a@example.com");
    const [a] = await mathsTopics(1);
    await round(child, a.id);
    expect((await topicOffers(db, child, a.id, opts)).mastery).toBe(false);
    expect(await startMastery(db, child, a.id, opts)).toBeNull();
    await round(child, a.id);
    expect(await topicOffers(db, child, a.id, opts)).toMatchObject({
      mastery: true,
      star: false,
    });

    const id = (await startMastery(db, child, a.id, { ...opts, rng: seededRng(5) }))!;
    const qs = await items(id);
    expect(qs).toHaveLength(RULES.mastery.size);
    // Every practised objective is in it (when they fit).
    const practisedIds = (await db.mastery.findMany({ where: { learnerProfileId: child.id } })).map(
      (m) => m.objectiveId,
    );
    if (practisedIds.length <= RULES.mastery.size) {
      expect(new Set(qs.map((q) => q.objectiveId))).toEqual(new Set(practisedIds));
    }
    for (const q of qs) if (q.variants) expect(q.level).toBe(TOP_LEVEL);
    const view = (await practiceView(db, child.id, id))!;
    expect(view).toMatchObject({ activity: "mastery", noHints: true, passMark: 7 });
    expect(await tutorExample(db, child.id, id)).toBeNull();

    // Leaving in the middle: starting again carries on the same challenge.
    const a0 = await scriptedAnswer(db, id, 0, false);
    await submitAnswer(db, child.id, { sessionId: id, index: 0, answer: a0 });
    expect(await startMastery(db, child, a.id, opts)).toBe(id);
    for (let i = 1; i < qs.length; i++) {
      const answer = await scriptedAnswer(db, id, i, true);
      const r = await submitAnswer(db, child.id, { sessionId: id, index: i, answer });
      if (i === qs.length - 1) expect(r).toMatchObject({ finished: true });
    }
    // The level never moved: every answer was at the top level.
    const shown = await db.attempt.findMany({ where: { practiceSessionId: id } });
    for (const s of shown) {
      if ((s.shown as { templateKey?: string }).templateKey)
        expect((s.shown as { level: number }).level).toBe(TOP_LEVEL);
    }
    // 7 of 8: passed, with a star; and once a day.
    expect(await topicOffers(db, child, a.id, opts)).toMatchObject({
      mastery: false,
      masteryTriedToday: true,
      star: true,
    });
    expect(await startMastery(db, child, a.id, opts)).toBeNull();
    // Tomorrow it can be tried again.
    const tomorrow = new Date(Date.now() + DAY);
    expect((await topicOffers(db, child, a.id, { ...opts, now: tomorrow })).mastery).toBe(true);
  });

  it("not yet: no star, nothing taken away, the same XP", async () => {
    const { child } = await family("a@example.com");
    const [a] = await mathsTopics(1);
    await round(child, a.id);
    await round(child, a.id);
    const xpBefore = await db.xpLedger.count({ where: { learnerProfileId: child.id } });
    const id = (await startMastery(db, child, a.id, opts))!;
    const last = await play(child, id, (i) => i >= 2); // 6 of 8
    expect(last).toMatchObject({ finished: true, xp: { earned: XP_SESSION_COMPLETED } });
    expect((await topicOffers(db, child, a.id, opts)).star).toBe(false);
    expect(await db.xpLedger.count({ where: { learnerProfileId: child.id } })).toBeGreaterThan(
      xpBefore,
    );
  });

  it("is not offered while an objective is flagged for more practice", async () => {
    const { child } = await family("a@example.com");
    const [a] = await mathsTopics(1);
    await round(child, a.id);
    await round(child, a.id);
    await db.mastery.updateMany({
      where: { learnerProfileId: child.id },
      data: { needsPractice: true },
    });
    expect((await topicOffers(db, child, a.id, opts)).mastery).toBe(false);
    expect(await startMastery(db, child, a.id, opts)).toBeNull();
  });
});

describe("puzzles and ordinary rounds", () => {
  const puzzleTopic = () =>
    db.topic.findFirstOrThrow({
      where: {
        grade: { number: 5 },
        objectives: { some: { questions: { some: { templateKey: { startsWith: "puzzle." } } } } },
      },
    });

  it("a topic with puzzles offers a set of 3, all puzzles, with 10 XP", async () => {
    const { child } = await family("a@example.com");
    const t = await puzzleTopic();
    expect((await topicOffers(db, child, t.id, opts)).puzzle).toBe(true);
    const id = (await startPuzzles(db, child, t.id, { ...opts, rng: seededRng(2) }))!;
    const qs = await db.question.findMany({
      where: { id: { in: (await items(id)).map((i) => i.questionId) } },
    });
    expect(await items(id)).toHaveLength(RULES.puzzle.size);
    for (const q of qs) expect(q.templateKey).toMatch(/^puzzle\./);
    const last = await play(child, id, () => true);
    expect(last).toMatchObject({ finished: true, xp: { earned: XP_SESSION_COMPLETED } });
  });

  it("ordinary rounds, quick, memory and mastery challenges never include puzzles", async () => {
    const { child } = await family("a@example.com");
    const t = await puzzleTopic();
    const ids: string[] = [];
    for (let seed = 1; seed <= 3; seed++) {
      ids.push((await startPractice(db, child, t.id, { ...opts, rng: seededRng(seed) }))!);
    }
    await round(child, t.id);
    await round(child, t.id);
    ids.push((await startMastery(db, child, t.id, opts))!);
    for (const id of ids) {
      const qs = await db.question.findMany({
        where: { id: { in: (await items(id)).map((i) => i.questionId) } },
      });
      for (const q of qs) expect(q.templateKey ?? "").not.toMatch(/^puzzle\./);
    }
  });

  it("a topic without puzzles offers none", async () => {
    const { child } = await family("a@example.com");
    const t = await db.topic.findFirstOrThrow({
      where: {
        grade: { number: 5 },
        subject: { code: "MATH" },
        kind: "topic",
        objectives: {
          some: { questions: { some: { source: "template" } } },
          none: { questions: { some: { templateKey: { startsWith: "puzzle." } } } },
        },
      },
    });
    expect((await topicOffers(db, child, t.id, opts)).puzzle).toBe(false);
    expect(await startPuzzles(db, child, t.id, opts)).toBeNull();
  });
});

describe("missions", () => {
  async function setSteps(childId: string, steps: Partial<StoredStep>[]) {
    const full = steps.map((s) => ({
      size: 5,
      minutes: 5,
      reason: { code: "due" },
      swaps: 0,
      swappedAway: [],
      doneBy: null,
      ...s,
    }));
    await db.dailyMission.updateMany({
      where: { learnerProfileId: childId },
      data: { steps: full as unknown as Prisma.InputJsonValue },
    });
  }
  const ref = (t: { id: string; title: string }) => ({
    id: t.id,
    subjectCode: "MATH",
    title: t.title,
  });

  it("Remember on a topic practised a week ago is a memory challenge, and ticks the step", async () => {
    const { child } = await family("a@example.com");
    const [a] = await mathsTopics(1);
    await round(child, a.id, new Date(Date.now() - 8 * DAY));
    await todaysMission(db, child, opts);
    await setSteps(child.id, [{ kind: "remember", topic: ref(a), size: 5 }]);
    const step = await startStep(db, child, 0, opts);
    expect(step).toMatchObject({ ok: true, to: "session" });
    if (!step.ok || step.to !== "session") return;
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id: step.sessionId } });
    expect(s.activity).toBe("memory");
    expect(await items(s.id)).toHaveLength(5);
    await play(child, s.id, () => true);
    const m = await todaysMission(db, child, opts);
    expect(m!.steps[0].done).toBe(true);
  });

  it("Remember on a topic practised recently stays an ordinary short round", async () => {
    const { child } = await family("a@example.com");
    const [a] = await mathsTopics(1);
    await round(child, a.id, new Date(Date.now() - 2 * DAY));
    await todaysMission(db, child, opts);
    await setSteps(child.id, [{ kind: "remember", topic: ref(a), size: 5 }]);
    const step = await startStep(db, child, 0, opts);
    if (!step.ok || step.to !== "session") throw new Error("no session");
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id: step.sessionId } });
    expect(s.activity).toBe("round");
  });

  it("a quick or mastery challenge never ticks a step", async () => {
    const { child } = await family("a@example.com");
    const [a, b] = await mathsTopics(2);
    await round(child, a.id, new Date(Date.now() - 2 * DAY));
    await round(child, a.id, new Date(Date.now() - DAY));
    await round(child, b.id, new Date(Date.now() - DAY));
    await todaysMission(db, child, opts);
    await setSteps(child.id, [
      { kind: "in_class", topic: ref(a), size: 5 },
      { kind: "keep_strong", topic: ref(b), size: 5 },
    ]);
    await play(child, (await startMastery(db, child, a.id, opts))!, () => true);
    await play(child, (await startQuick(db, child, "MATH", opts))!, () => true);
    const m = await todaysMission(db, child, opts);
    expect(m!.steps.map((s) => s.done)).toEqual([false, false]);
  });
});

describe("access", () => {
  it("another family's child cannot see or use a child's activities or stars", async () => {
    const a = await family("a@example.com");
    const b = await family("b@example.com");
    const [t, u] = await mathsTopics(2);
    await round(a.child, t.id);
    await round(a.child, t.id);
    await round(a.child, u.id);
    const quick = (await startQuick(db, a.child, "MATH", opts))!;
    const mastery = (await startMastery(db, a.child, t.id, opts))!;
    await play(a.child, mastery, () => true);
    expect((await masteryStars(db, a.child.id, [t.id])).has(t.id)).toBe(true);

    // Child B has done nothing: nothing is offered, and A's records do not count for B.
    expect((await masteryStars(db, b.child.id, [t.id])).size).toBe(0);
    expect(await topicOffers(db, b.child, t.id, opts)).toMatchObject({
      mastery: false,
      star: false,
    });
    expect(await subjectOffers(db, b.child, "MATH", opts)).toEqual({
      quick: false,
      memory: false,
    });
    // B cannot open or answer A's challenge.
    expect(await practiceView(db, b.child.id, quick)).toBeNull();
    const answer = await scriptedAnswer(db, quick, 0, true);
    expect(
      await submitAnswer(db, b.child.id, { sessionId: quick, index: 0, answer }),
    ).toMatchObject({ ok: false, reason: "not_found" });
    expect(await tutorExample(db, b.child.id, quick)).toBeNull();
  });

  it("a child cannot start an activity on another grade's topic", async () => {
    const { child } = await family("a@example.com", 4);
    const [t] = await mathsTopics(1); // Grade 5
    expect(await topicOffers(db, child, t.id, opts)).toEqual({
      mastery: false,
      masteryTriedToday: false,
      star: false,
      puzzle: false,
    });
    expect(await startMastery(db, child, t.id, opts)).toBeNull();
    expect(await startPuzzles(db, child, t.id, opts)).toBeNull();
    expect(await startMemory(db, child, { topicId: t.id, size: 5 }, opts)).toBeNull();
    expect(await startMastery(db, child, "not-a-uuid", opts)).toBeNull();
  });
});
