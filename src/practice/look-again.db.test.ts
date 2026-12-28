/**
 * The end of a round (founder directive, gap 4): one thing done alone, one kind a lesson may help
 * with. No count, no list, nothing for another child, and nothing after a stop (#98, #86).
 */
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, learner: undefined as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", () => ({
  requireChild: async () => ({ learner: state.learner, deviceId: "d" }),
}));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
}));

import { POST as startRoute } from "@/app/api/mobile/v1/practice/route";
import { GET as viewRoute } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { renderWholePage } from "@/app/kids/__fixtures__/render-page";
import { startLookAgainAction } from "@/app/kids/practice/actions";
import PracticePage from "@/app/kids/practice/[sessionId]/page";
import { HELD_QUESTIONS } from "@/curriculum/held-content";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { CORRECTIONS } from "@/evidence/corrections";
import { Prisma } from "@/generated/prisma/client";
import { kindNameFor } from "@/i18n/kind-names";
import { sessionEndMessagesFor } from "@/i18n/session-end";
import { childOnSkill, phoneOf, stopSwitches } from "@/learning/planner/__fixtures__/stopped";
import { resetConfigForTests } from "@/lib/config";
import { opensWithLesson } from "./lesson-first";
import { roundWords, startLookAgain } from "./look-again";
import { servedKey } from "./no-repeats";
import { seededRng } from "./numbers";
import {
  createSession,
  questionsForTopics,
  scriptedAnswer,
  submitAnswer,
  submitHelp,
} from "./session";
import { showMeHow } from "./show-me-how";

const db = testDb();
state.db = db;
const opts = { allowDraftContent: true };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => {
  for (const [k, v] of stopSwitches) vi.stubEnv(k, v);
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

type PlanItemOf = { variants: object[] };
type Child = Parameters<typeof roundWords>[1] & Parameters<typeof createSession>[1];

async function repeats(id: string) {
  const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  const keys = (plan as unknown as { items: Parameters<typeof servedKey>[0][] }).items.map(
    servedKey,
  );
  return new Set(keys).size < keys.length;
}
/** A finished round of these kinds, in this order; `right` says how each first answer went. */
async function finished(learner: Child, topicId: string, plan: [kind: string, right: boolean][]) {
  const all = await questionsForTopics(db, learner, [topicId], true);
  const qs = plan.map(([kind]) => all.find((q) => q.templateKey === kind)!);
  const make = async () =>
    (await createSession(db, learner, topicId, qs, {
      size: qs.length,
      activity: "round",
      inOrder: true,
      allowDraftContent: true,
    }))!;
  // Chance can draw one question twice, and the second is then not the child's own.
  let id = await make();
  for (let n = 0; n < 20 && (await repeats(id)); n++) id = await make();
  expect(await repeats(id)).toBe(false);
  for (const [index, [, right]] of plan.entries()) {
    const answer = await scriptedAnswer(db, id, index, right);
    const r = await submitAnswer(db, learner.id, { sessionId: id, index, answer });
    if (r.ok && r.help)
      await submitHelp(db, learner.id, { sessionId: id, index, step: r.help.step, gaveUp: true });
  }
  return id;
}
/** A topic with at least two kinds of sums that have a name. */
async function twoKinds(learner: Child) {
  const topics = await db.topic.findMany({
    where: { subject: { code: "MATH" }, grade: { number: learner.gradeNumber } },
    orderBy: { sortOrder: "asc" },
  });
  for (const t of topics) {
    const all = await questionsForTopics(db, learner, [t.id], true);
    const kinds = [...new Set(all.map((q) => q.templateKey ?? ""))].filter(
      (k) => kindNameFor(k, "en") && !k.startsWith("puzzle."),
    );
    if (new Set(kinds.map((k) => kindNameFor(k, "en"))).size >= 2)
      return { topicId: t.id, a: kinds[0], b: kinds.find((k) => k !== kinds[0])! };
  }
  throw new Error("No topic with two kinds");
}
const pageOf = (id: string) =>
  renderWholePage(
    PracticePage({ params: Promise.resolve({ sessionId: id }), searchParams: Promise.resolve({}) }),
  );

it.each(["en", "af"])(
  "names the kind that went wrong most and one done alone, on the website and the phone (%s)",
  async (language) => {
    const k = await childOnSkill(db, `end-${language}@example.test`);
    await db.learnerProfile.update({ where: { id: k.learner.id }, data: { language } });
    const learner = { ...k.learner, language } as Child;
    state.learner = learner;
    const { topicId, a, b } = await twoKinds(learner);
    const id = await finished(learner, topicId, [
      [a, true],
      [b, false],
      [a, true],
      [b, false],
    ]);
    const names = { managed: kindNameFor(a, language), again: kindNameFor(b, language) };
    expect(await roundWords(db, learner, id, opts)).toEqual(names);
    const w = sessionEndMessagesFor(language);
    const html = (await pageOf(id)).replaceAll("&#x27;", "'");
    expect(html).toContain(w.managed(names.managed!));
    expect(html).toContain(w.lookAgain(names.again!));
    expect(html).toContain(w.stop);
    // The button opens a short round with the lesson about that kind.
    const to = await startLookAgainAction(id).catch((e: Error) => e.message);
    const next = /^to:\/kids\/practice\/(.+)$/.exec(String(to))![1];
    expect(await opensWithLesson(db, learner.id, next)).toBe(true);
    const plan = (await db.practiceSession.findUniqueOrThrow({ where: { id: next } })).plan;
    const { items } = plan as unknown as { items: { templateKey: string }[] };
    expect(items).toHaveLength(5);
    expect(items[0].templateKey).toBe(b);
    // The phone: the same words, and its own door to the same kind of round.
    const phone = await phoneOf(db, k.parentId, learner.id);
    const at = { params: Promise.resolve({ sessionId: id }) };
    const { end } = await (await viewRoute(phone(`practice/${id}`), at)).json();
    expect(end.lines).toContain(w.managed(names.managed!));
    expect(end.lookAgain).toMatchObject({ line: w.mayHelp, label: w.lookAgain(names.again!) });
    const start = await startRoute(phone("practice", { topicId, lookAgain: id }));
    const started = await start.json();
    expect(start.status).toBeLessThan(300);
    const first = await viewRoute(phone(`practice/${started.sessionId}`), {
      params: Promise.resolve({ sessionId: started.sessionId }),
    });
    expect(await first.json()).toMatchObject({ startWithTutor: true, total: 5 });
  },
  120_000,
);

it("says nothing extra when all was right, and never tells one child about another", async () => {
  const k = await childOnSkill(db, "right@example.test");
  const learner = k.learner as Child;
  state.learner = learner;
  const { topicId, a, b } = await twoKinds(learner);
  const right = await finished(learner, topicId, [
    [a, true],
    [a, true],
  ]);
  expect(await roundWords(db, learner, right, opts)).toEqual({ managed: null, again: null });
  expect(await pageOf(right)).not.toContain('data-testid="look-again"');
  expect(await startLookAgain(db, learner, right, opts)).toBeNull();
  const mine = await finished(learner, topicId, [[b, false]]);
  const other = (await childOnSkill(db, "other@example.test")).learner as Child;
  expect(await roundWords(db, other, mine, opts)).toEqual({ managed: null, again: null });
  expect(await startLookAgain(db, other, mine, opts)).toBeNull();
  expect(await startLookAgain(db, learner, "nonsense", opts)).toBeNull();
});

it("an answer after a lesson or a hint is never 'by yourself'", async () => {
  const learner = (await childOnSkill(db, "alone@example.test")).learner as Child;
  const { topicId, a, b } = await twoKinds(learner);
  const id = await finished(learner, topicId, [
    [a, true],
    [b, false],
  ]);
  await db.attempt.updateMany({
    where: { practiceSessionId: id, isCorrect: true },
    data: { exampleShown: true },
  });
  expect((await roundWords(db, learner, id, opts)).managed).toBeNull();
});

it("right straight after a lesson in an earlier round is not 'by yourself' (WP01's one reader)", async () => {
  const learner = (await childOnSkill(db, "after-lesson@example.test")).learner as Child;
  const { topicId, a, b } = await twoKinds(learner);
  const taught = await finished(learner, topicId, [[a, true]]);
  const next = await finished(learner, topicId, [
    [a, true],
    [b, false],
  ]);
  expect((await roundWords(db, learner, next, opts)).managed).toBe(kindNameFor(a, "en"));
  await db.attempt.updateMany({
    where: { practiceSessionId: taught },
    data: { exampleShown: true },
  });
  expect((await roundWords(db, learner, next, opts)).managed).toBeNull();
});

it("nothing is 'by yourself' when any answer of that kind had help, or was one of two", async () => {
  const learner = (await childOnSkill(db, "helped@example.test")).learner as Child;
  const { topicId, a, b } = await twoKinds(learner);
  const kinds: [string, boolean][] = [
    [a, true],
    [a, true],
    [b, false],
  ];
  const managed = async (id: string) => (await roundWords(db, learner, id, opts)).managed;
  const id = await finished(learner, topicId, kinds);
  expect(await managed(id)).toBe(kindNameFor(a, "en"));
  // The lesson with the first one: the next one of that kind is not the child's own either.
  const first = { practiceSessionId: id, questionIndex: 0 };
  for (const help of [{ exampleShown: true }, { hintShown: true }]) {
    await db.attempt.updateMany({ where: first, data: help });
    expect(await managed(id)).toBeNull();
    await db.attempt.updateMany({ where: first, data: { exampleShown: false, hintShown: false } });
  }
  const row = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  const plan = row.plan as { items: { variants: object[] }[] };
  const put = (more: object) =>
    db.practiceSession.update({ where: { id }, data: { plan: { ...plan, ...more } as never } });
  await put({ board: { "0": 1 } });
  expect(await managed(id)).toBeNull();
  // Right on one of two choices can be a guess.
  const two = (i: PlanItemOf) => ({
    ...i,
    variants: i.variants.map((v) => ({ ...v, choices: ["1", "2"] })),
  });
  await put({ items: [two(plan.items[0]), two(plan.items[1]), plan.items[2]] });
  expect(await managed(id)).toBeNull();
  await put({});
  expect(await managed(id)).toBe(kindNameFor(a, "en"));
});

it("explains in the second way next, and after both ways failed not again today", async () => {
  const k = await childOnSkill(db, "ways@example.test");
  const learner = k.learner as Child;
  state.learner = learner;
  const { topicId, a, b } = await twoKinds(learner);
  const name = kindNameFor(b, "en");
  const phone = await phoneOf(db, k.parentId, learner.id);
  const on = { drafts: true, rng: seededRng(3) };
  let id = await finished(learner, topicId, [
    [a, true],
    [b, false],
  ]);
  const planOf = async (of: string) =>
    (await db.practiceSession.findUniqueOrThrow({ where: { id: of } })).plan as {
      helpWay?: string;
      secondWay?: boolean;
      items: object[];
    };
  for (const way of ["lesson", "second_way"] as const) {
    expect((await roundWords(db, learner, id, opts)).again).toBe(name);
    // By the phone's door, sent twice after a lost reply: the same round, and only that one.
    const ask = async (body: object) =>
      (await (await startRoute(phone("practice", body))).json()).sessionId as string;
    const next = await ask({ topicId, lookAgain: id });
    expect(await ask({ topicId, lookAgain: id })).toBe(next);
    expect(await ask({ topicId, size: 5, lesson: true })).not.toBe(next);
    const plan = await planOf(next);
    expect(plan.helpWay).toBe(way);
    expect(!!plan.secondWay).toBe(way === "second_way");
    // One question is enough here: the lesson is opened, and the answer is wrong all the same.
    await db.practiceSession.update({
      where: { id: next },
      data: { plan: { ...plan, items: plan.items.slice(0, 1) } as never },
    });
    expect(await showMeHow(db, learner.id, next, on)).toMatchObject({ way });
    const answer = await scriptedAnswer(db, next, 0, false);
    const r = await submitAnswer(db, learner.id, { sessionId: next, index: 0, answer, way });
    if (r.ok && r.help)
      await submitHelp(db, learner.id, {
        sessionId: next,
        index: 0,
        step: r.help.step,
        gaveUp: true,
      });
    id = next;
  }
  expect((await roundWords(db, learner, id, opts)).again).toBeNull();
  expect(await startLookAgain(db, learner, id, opts)).toBeNull();
  // Tomorrow it may be offered again.
  const tomorrow = { ...opts, now: new Date(Date.now() + 86_400_000) };
  expect((await roundWords(db, learner, id, tomorrow)).again).toBe(name);
});

it("after 'stop for today' the skill is not offered again, by this door either", async () => {
  const k = await childOnSkill(db, "stopped@example.test");
  const learner = k.learner as Child;
  const all = await questionsForTopics(db, learner, [k.topicId], true);
  const q = all.find((x) => k.held.has(x.objectiveId) && kindNameFor(x.templateKey ?? "", "en"))!;
  const id = (await createSession(db, learner, k.topicId, [q], {
    size: 1,
    activity: "round",
    allowDraftContent: true,
  }))!;
  const answer = await scriptedAnswer(db, id, 0, false);
  await submitAnswer(db, learner.id, { sessionId: id, index: 0, answer });
  expect((await roundWords(db, learner, id, opts)).again).toBe(kindNameFor(q.templateKey!, "en"));
  await k.stop();
  expect((await roundWords(db, learner, id, opts)).again).toBeNull();
  expect(await startLookAgain(db, learner, id, opts)).toBeNull();
});

it("an answer whose question was corrected says nothing here; the score stays (#67, WP01)", async () => {
  const learner = (await childOnSkill(db, "corrected@example.test")).learner as Child;
  const { topicId, a, b } = await twoKinds(learner);
  const names = { managed: kindNameFor(a, "en"), again: kindNameFor(b, "en") };
  const id = await finished(learner, topicId, [
    [a, true],
    [b, false],
  ]);
  const score = () =>
    db.practiceSession.findUniqueOrThrow({
      where: { id },
      select: { questionCount: true, correctCount: true },
    });
  const before = await score();
  /** For now, the question of this answer is the corrected one of that name. */
  const asked = async (questionIndex: number, authoredKey: string) => {
    const at = { practiceSessionId_questionIndex: { practiceSessionId: id, questionIndex } };
    const row = await db.attempt.findUniqueOrThrow({ where: at, include: { question: true } });
    const { source, prompt, answer, content } = row.question!;
    // The bank's own question of that name, if it is still there, steps aside.
    const aside = `${authoredKey}-aside`;
    const name = (from: string, to: string) =>
      db.question.updateMany({ where: { authoredKey: from }, data: { authoredKey: to } });
    await name(authoredKey, aside);
    const where = { id: row.questionId! };
    const as = { source: "authored" as const, prompt: "x", answer: "x", content: {}, authoredKey };
    await db.question.update({ where, data: as });
    return async () => {
      const was = { source, prompt, answer, content: content ?? Prisma.DbNull, authoredKey: null };
      await db.question.update({ where, data: was });
      await name(aside, authoredKey);
    };
  };
  const words = () => roundWords(db, learner, id, opts);
  expect(await words()).toEqual(names);
  const label = CORRECTIONS.find((c) => c.kind === "label")!.key;
  // Not a held one: that would never be asked again anyway, and prove nothing here.
  const marking = CORRECTIONS.find((c) => c.kind === "marking" && !HELD_QUESTIONS.has(c.key))!.key;
  // Only the name of the mix-up was wrong: right is still right, and wrong still wrong.
  for (const index of [0, 1]) {
    const back = await asked(index, label);
    expect(await words()).toEqual(names);
    await back();
  }
  // The answer key was wrong: a "wrong" answer is no reason for a lesson...
  const back = await asked(1, marking);
  expect((await words()).again).toBeNull();
  expect(await startLookAgain(db, learner, id, opts)).toBeNull();
  await back();
  // ...and a "right" one is no praise.
  const back2 = await asked(0, marking);
  expect((await words()).managed).toBeNull();
  await back2();
  expect(await words()).toEqual(names);
  expect(await score()).toEqual(before);
});

it("praise needs one answer that is both the child's own and no guess between two", async () => {
  const learner = (await childOnSkill(db, "same-answer@example.test")).learner as Child;
  const { topicId, a, b } = await twoKinds(learner);
  const id = await finished(learner, topicId, [
    [a, true],
    [a, true],
    [b, false],
  ]);
  const managed = async () => (await roundWords(db, learner, id, opts)).managed;
  const row = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  const plan = row.plan as { items: { variants: object[] }[] };
  // The first is one of two choices (it may be a guess), but the child's own...
  const items = plan.items.map((x, i) =>
    i ? x : { ...x, variants: x.variants.map((v) => ({ ...v, choices: ["1", "2"] })) },
  );
  await db.practiceSession.update({
    where: { id },
    data: { plan: { ...plan, items } as never },
  });
  expect(await managed()).toBe(kindNameFor(a, "en"));
  // ...and the second is no guess, but a question the child had met before.
  const [first, second] = await db.attempt.findMany({
    where: { practiceSessionId: id },
    orderBy: { questionIndex: "asc" },
  });
  const met = await finished(learner, topicId, [[b, false]]);
  await db.attempt.updateMany({
    where: { practiceSessionId: met },
    data: {
      questionId: second.questionId,
      shown: second.shown as object,
      answeredAt: new Date(first.answeredAt.getTime() - 60_000),
    },
  });
  expect(await managed()).toBeNull();
});
