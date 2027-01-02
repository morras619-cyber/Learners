/**
 * The second question after help, with the real questions in the test database: always the same
 * idea, never the same one twice in a round, and an honest end when there is none. Made-up children.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { answerFairly, fairTwins, helpFairly } from "./fair-twin";
import { messagesFor } from "@/i18n";
import { isFairSecond } from "./fair-sum";
import { openRound } from "./open-round";
import { questionKey } from "./no-repeats";
import { seededRng } from "./numbers";
import { sameIdea } from "./same-idea";
import {
  practiceView,
  scriptedAnswer,
  scriptedHelpAnswer,
  startPractice,
  submitAnswer,
  submitHelp,
  type Variant,
} from "./session";

const db = testDb();
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
afterAll(() => db.$disconnect());

type Plan = {
  items: { questionId: string; authoredKey?: string }[];
  pending?: { step: string; twin?: { questionId: string } };
};
const planOf = async (id: string) =>
  (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as unknown as Plan;
const content = async (id: string) =>
  (await db.question.findUniqueOrThrow({ where: { id }, select: { content: true } })).content;

it("every second question fits the first, none comes twice, and some rounds honestly have none", async () => {
  const topics = await db.topic.findMany({
    where: {
      OR: [
        { subject: { code: "ENGHL" }, grade: { number: 7 } },
        { subject: { code: "NST" }, grade: { number: 5 } },
      ],
      objectives: { some: { questions: { some: { source: "authored" } } } },
    },
    select: { id: true, grade: { select: { number: true } } },
    orderBy: { id: "asc" },
    take: 14,
  });
  let twins = 0;
  let none = 0;
  for (const [n, t] of topics.entries()) {
    const kid = await db.learnerProfile.create({
      data: {
        nickname: "Elna",
        gradeNumber: t.grade.number,
        avatarKey: "lion",
        pinHash: "x",
        homeLanguage: "en",
      },
    });
    const id = await startPractice(db, kid, t.id, {
      allowDraftContent: true,
      rng: seededRng(n + 1),
    });
    if (!id) continue;
    const given: string[] = [];
    const { items } = await planOf(id);
    for (let index = 0; index < items.length; index++) {
      const answer = await scriptedAnswer(db, id, index, false);
      const at = { sessionId: id, index };
      const rng = seededRng(index + n * 50);
      const fair = await fairTwins(db, kid.id, at, rng);
      const r = await submitAnswer(fair.db, kid.id, { ...at, answer }, new Date(), fair.rng);
      if (!r.ok) throw new Error(r.reason);
      for (;;) {
        const twin = (await planOf(id)).pending?.twin;
        if (twin && items[index].authoredKey && !given.includes(twin.questionId)) {
          twins++;
          given.push(twin.questionId);
          expect(
            sameIdea(await content(items[index].questionId), await content(twin.questionId)),
          ).toBe(true);
        }
        const next = await scriptedHelpAnswer(db, id, false);
        if (!next) break;
        const again = await fairTwins(db, kid.id, at, rng);
        const h = await submitHelp(
          again.db,
          kid.id,
          { sessionId: id, ...next },
          new Date(),
          again.rng,
        );
        if (h.ok && h.outcome === "explained") {
          none++;
          expect(h.explained.correctAnswer.length).toBeGreaterThan(0);
        }
      }
    }
    const asked = await db.helpTry.findMany({
      where: { learnerProfileId: kid.id, step: "twin", questionId: { not: null } },
      select: { questionId: true, question: { select: { source: true } } },
    });
    const keys = asked.filter((a) => a.question?.source === "authored").map((a) => a.questionId);
    expect(new Set(keys).size).toBe(keys.length);
  }
  expect(twins).toBeGreaterThan(10);
  expect(none).toBeGreaterThan(0);
}, 300_000);

it("a sum is followed by the same kind of sum, and no question comes twice in a round", async () => {
  const topics = await db.topic.findMany({
    where: {
      grade: { number: { in: [1, 2, 7] } },
      subject: { code: "MATH" },
      objectives: { some: { questions: { some: { templateKey: { not: null } } } } },
    },
    select: { id: true, title: true, grade: { select: { number: true } } },
    orderBy: { id: "asc" },
  });
  type Full = { items: Slot[]; pending?: { twin?: Variant } };
  type Slot = { templateKey?: string; level?: number; variants?: Variant[] };
  const full = async (id: string) => (await planOf(id)) as unknown as Full;
  const now = (s: Slot) => s.variants![(s.level ?? 1) - 1];
  const m = messagesFor("en");
  let asked = 0;
  let twins = 0;
  /** The picture of each second question, as the child saw it (null: none). */
  const known = new Map<string, unknown>();
  for (const [n, t] of topics.filter((_, i) => i % 4 === 0).entries()) {
    const kid = await db.learnerProfile.create({
      data: { nickname: "Neo", gradeNumber: t.grade.number, avatarKey: "lion", pinHash: "x" },
    });
    const id = await startPractice(db, kid, t.id, { allowDraftContent: true, rng: seededRng(n) });
    if (!id) continue;
    const seen: string[] = [];
    for (let index = 0; ; index++) {
      await openRound(db, kid.id, id);
      const { items } = await full(id);
      const slot = items[index];
      if (!slot?.variants) break;
      const own = now(slot);
      expect(seen, `${t.title}: ${own.prompt}`).not.toContain(questionKey(own));
      seen.push(questionKey(own));
      const at = { sessionId: id, index };
      const rng = seededRng(index + n * 50);
      const answer = await scriptedAnswer(db, id, index, index % 3 === 2);
      const fair = await fairTwins(db, kid.id, at, rng);
      const r = await submitAnswer(fair.db, kid.id, { ...at, answer }, new Date(), fair.rng);
      if (!r.ok) throw new Error(r.reason);
      for (;;) {
        const twin = (await full(id)).pending?.twin;
        if (twin && !known.has(`${id}${index}`)) {
          known.set(`${id}${index}`, twin.visual ?? null);
          twins++;
          expect(
            isFairSecond(slot.templateKey!, own, twin, new Set(seen), m),
            `${own.prompt} -> ${twin.prompt}`,
          ).toBe(true);
          // Explained now: it may never come back as the child's own question.
          seen.push(questionKey(twin));
        }
        const next = await scriptedHelpAnswer(db, id, false);
        if (!next) break;
        const again = await fairTwins(db, kid.id, at, rng);
        await submitHelp(again.db, kid.id, { sessionId: id, ...next }, new Date(), again.rng);
      }
    }
    asked += (await full(id)).items.length;
  }
  expect(asked).toBeGreaterThan(100);
  expect(twins).toBeGreaterThan(50);
  // The record keeps that picture: with it, another picture is another question (WP02, Q01).
  const kept = await db.helpTry.findMany({
    where: { step: "twin", attempt: { questionIndex: { gte: 0 } } },
    select: {
      shown: true,
      attempt: { select: { practiceSessionId: true, questionIndex: true } },
    },
  });
  const mine = kept.filter((k) =>
    known.has(`${k.attempt.practiceSessionId}${k.attempt.questionIndex}`),
  );
  expect(mine).toHaveLength(known.size);
  for (const { shown, attempt } of mine)
    expect((shown as { visual?: unknown }).visual).toEqual(
      known.get(`${attempt.practiceSessionId}${attempt.questionIndex}`),
    );
  expect([...known.values()].filter(Boolean).length).toBeGreaterThan(0);
}, 300_000);

it("two choices, the wrong one tapped: a new one in the same words, never only the answer", async () => {
  const kid = await db.learnerProfile.create({
    data: { nickname: "Zola", gradeNumber: 6, avatarKey: "lion", pinHash: "x" },
  });
  const other = await db.learnerProfile.create({
    data: { nickname: "Pieter", gradeNumber: 6, avatarKey: "lion", pinHash: "x" },
  });
  const t = await db.topic.findFirstOrThrow({
    where: {
      grade: { number: 6 },
      objectives: { some: { questions: { some: { templateKey: "decimal-compare" } } } },
    },
    select: { id: true },
  });
  const id = (await startPractice(db, kid, t.id, { allowDraftContent: true, rng: seededRng(2) }))!;
  // Every question of this round is that kind, so the last one is too.
  const row = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  type S = { templateKey?: string; variants: Variant[] };
  const plan = row.plan as unknown as { items: S[] };
  const one = plan.items.find((x) => x.templateKey === "decimal-compare")!;
  await db.practiceSession.update({
    where: { id },
    data: { plan: { ...(row.plan as object), items: [one, one] } as never },
  });
  await openRound(db, kid.id, id);
  for (const index of [0, 1]) {
    const shown = (await practiceView(db, kid.id, id))!.current!;
    expect(shown.choices).toHaveLength(2);
    const input = { sessionId: id, index, answer: await scriptedAnswer(db, id, index, false) };
    expect(await answerFairly(db, other.id, input)).toEqual({ ok: false, reason: "not_found" });
    const r = await answerFairly(db, kid.id, input);
    if (!r.ok || r.help?.step !== "twin") throw new Error("no second question");
    expect(r).toMatchObject({ correct: false, correctAnswer: "", tutor: null });
    expect(r.help.twin.prompt).toBe(shown.prompt);
    expect([...r.help.twin.choices!].sort()).not.toEqual([...shown.choices!].sort());
    // The page opened again shows the same open step.
    expect((await practiceView(db, kid.id, id))!.help).toEqual(r.help);
    const h = (await scriptedHelpAnswer(db, id, true))!;
    expect(await helpFairly(db, other.id, { sessionId: id, ...h })).toMatchObject({ ok: false });
    const done = await helpFairly(db, kid.id, { sessionId: id, ...h });
    expect(done).toMatchObject({ ok: true, outcome: "twin_right", finished: index === 1 });
  }
  // On record as before: wrong at first, right only after help.
  expect(await db.attempt.count({ where: { learnerProfileId: kid.id, isCorrect: true } })).toBe(0);
  const tries = await db.helpTry.findMany({ where: { learnerProfileId: kid.id } });
  expect(tries.map((x) => [x.step, x.isCorrect])).toEqual([
    ["twin", true],
    ["twin", true],
  ]);
}, 60_000);

it("another child's round changes nothing and stays closed", async () => {
  const make = () =>
    db.learnerProfile.create({
      data: { nickname: "Thabo", gradeNumber: 5, avatarKey: "lion", pinHash: "x" },
    });
  const [a, b] = [await make(), await make()];
  const t = await db.topic.findFirstOrThrow({
    where: {
      subject: { code: "NST" },
      grade: { number: 5 },
      objectives: { some: { questions: { some: {} } } },
    },
    select: { id: true },
  });
  const id = (await startPractice(db, a, t.id, { allowDraftContent: true, rng: seededRng(1) }))!;
  const at = { sessionId: id, index: 0 };
  expect((await fairTwins(db, b.id, at)).db).toBe(db);
  expect((await fairTwins(db, b.id, { ...at, sessionId: "no" })).db).toBe(db);
  expect(await submitAnswer(db, b.id, { ...at, answer: "a" })).toEqual({
    ok: false,
    reason: "not_found",
  });
});

describe("after “Show me the answer” with a whole worked solution (own-solution)", () => {
  /** A round of this kind of question only, whose first answer was wrong. */
  async function wrongFirst(kind: string, more: object = {}) {
    const kid = await db.learnerProfile.create({
      data: { nickname: "Zola", gradeNumber: 7, avatarKey: "lion", pinHash: "x" },
    });
    const t = await db.topic.findFirstOrThrow({
      where: {
        grade: { number: 7 },
        objectives: { some: { questions: { some: { templateKey: kind } } } },
      },
      select: { id: true },
    });
    for (let seed = 1; seed < 60; seed++) {
      const id = (await startPractice(db, kid, t.id, {
        allowDraftContent: true,
        rng: seededRng(seed),
      }))!;
      const row = await db.practiceSession.findUniqueOrThrow({ where: { id } });
      const plan = row.plan as unknown as { items: { templateKey?: string }[] };
      const one = plan.items.find((x) => x.templateKey === kind);
      if (!one) {
        await db.practiceSession.delete({ where: { id } });
        continue;
      }
      await db.practiceSession.update({
        where: { id },
        data: { plan: { ...(row.plan as object), items: [one, one], ...more } as never },
      });
      await openRound(db, kid.id, id);
      const at = { sessionId: id, index: 0 };
      const first = (await practiceView(db, kid.id, id))!.current!.prompt;
      await answerFairly(db, kid.id, { ...at, answer: await scriptedAnswer(db, id, 0, false) });
      return { kid, id, first, up: { ...at, step: "again" as const, gaveUp: true } };
    }
    throw new Error(`no round with ${kind}`);
  }
  /** All that says what the child can do: first answers, labels per objective, level and XP. */
  const evidence = async (learnerProfileId: string, id: string) => ({
    attempts: await db.attempt.findMany({ where: { learnerProfileId } }),
    mastery: await db.mastery.findMany({ where: { learnerProfileId } }),
    xp: await db.xpLedger.findMany({ where: { learnerProfileId } }),
    level: ((await planOf(id)) as unknown as { level?: unknown }).level,
  });

  it.each(["right", "wrong", "gives up"])(
    "one new question follows, never counted as the child's own, and nothing after it (%s)",
    async (end) => {
      const { kid, id, first, up } = await wrongFirst("prime-factors");
      const before = await evidence(kid.id, id);
      const r = await helpFairly(db, kid.id, up, { drafts: true });
      if (!r.ok || r.help?.step !== "twin") throw new Error("no second question");
      expect(r).toMatchObject({ outcome: "shown", finished: false });
      expect(r.help.twin.prompt).not.toBe(first);
      expect(JSON.stringify(r.help.twin)).not.toMatch(/workedStep|"answer"/);
      // The page opened again shows the same open step; the same tap again changes nothing.
      expect((await practiceView(db, kid.id, id))!.help).toEqual(r.help);
      expect(await helpFairly(db, kid.id, up, { drafts: true })).toMatchObject({
        reason: "already_answered",
      });
      const next = (await scriptedHelpAnswer(db, id, end === "right"))!;
      const done = await helpFairly(
        db,
        kid.id,
        end === "gives up"
          ? { ...up, step: "twin", gaveUp: true }
          : { sessionId: id, ...next, gaveUp: undefined },
        { drafts: true },
      );
      const outcome = { right: "twin_right", wrong: "twin_wrong", "gives up": "shown" }[end];
      expect(done).toMatchObject({ ok: true, outcome, help: null });
      expect((await planOf(id)).pending).toBeUndefined();
      // Whatever happened: a try after help. What the child can do alone has not changed at all.
      expect(await evidence(kid.id, id)).toEqual(before);
      const tries = await db.helpTry.findMany({
        where: { learnerProfileId: kid.id },
        orderBy: { step: "asc" },
      });
      expect(tries.map((x) => [x.step, x.gaveUp, x.isCorrect])).toEqual([
        ["again", true, false],
        ["twin", end === "gives up", end === "right"],
      ]);
      // The round goes on with its own next question, and is not longer.
      expect((await practiceView(db, kid.id, id))!).toMatchObject({ index: 1, total: 2 });
    },
  );

  it("not for another kind, not with draft content off, not in a round without hints, and not for another child", async () => {
    // A kind without a worked solution of its own question.
    const other = await wrongFirst("powers-mixed");
    expect(await helpFairly(db, other.kid.id, other.up, { drafts: true })).toMatchObject({
      outcome: "shown",
      help: null,
    });
    const off = await wrongFirst("prime-factors");
    expect(await helpFairly(db, other.kid.id, off.up, { drafts: true })).toEqual({
      ok: false,
      reason: "not_found",
    });
    expect(await helpFairly(db, off.kid.id, off.up)).toMatchObject({
      outcome: "shown",
      help: null,
    });
    const bare = await wrongFirst("prime-factors", { noHints: true });
    expect(await helpFairly(db, bare.kid.id, bare.up, { drafts: true })).toMatchObject({
      ok: false,
    });
    expect((await planOf(bare.id)).pending).toBeUndefined();
  });
});
