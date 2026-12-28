/**
 * No question twice in one round or practice test (third walk, 26 December 2026: the same table
 * four times in ten questions). A round is made in session.ts and a test in practice-test.ts; both
 * are part of the content version and do not compare their questions. So the questions still to
 * come are looked at when the round or test is opened:
 *
 *  1. a sum made by code that comes twice gets new numbers, at the same level;
 *  2. a kind with no other numbers left gives its place to another kind of the same round, the
 *     same objective first;
 *  3. when nothing new is left, the round is shorter. It never asks the same again.
 *
 * What was answered, and the question on the screen now, never change. Two questions are the same
 * when the child reads the same: words, numbers and picture (in the round's own language).
 */
import "@/practice/fair-draw";
import { z } from "zod";
import type { Db } from "@/db/client";
import { Prisma } from "@/generated/prisma/client";
import { blueprintsFor } from "@/exams/blueprints";
import { itemMarks, suggestedMinutes, type Item } from "@/exams/practice-test";
import { messagesFor } from "@/i18n";
import { toLanguage } from "@/i18n/languages";
import { LEVELS, nextLevel, TOP_LEVEL, type Level } from "./levels";
import type { Rng } from "./numbers";
import { templateVariant } from "./session";

export type Asked = {
  prompt?: string;
  choices?: string[] | null;
  visual?: unknown;
  answer?: unknown;
  authoredKey?: string;
  tap?: { passage?: unknown; picture?: unknown; options?: { text: string }[] };
};

/** The database gives the parts of a picture back in another order: the order says nothing. */
const inOrder = (_: string, x: unknown) =>
  x && typeof x === "object" && !Array.isArray(x)
    ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)))
    : x;

/** What the child reads, in one text. The order of the choices does not make it another question. */
export function questionKey(q: Asked): string {
  const prompt = (q.prompt ?? "").replace(/\s+/g, " ").trim();
  // "Which is bigger?": the question stands in its choices.
  const inChoices = !q.visual && !/\d/.test(prompt);
  const choices = inChoices ? (q.choices ?? q.tap?.options?.map((o) => o.text) ?? []) : [];
  const parts = [prompt, q.visual, [...choices].sort(), q.tap?.passage, q.tap?.picture];
  return JSON.stringify(
    parts.map((x) => x ?? null),
    inOrder,
  );
}

/** The record of a second question after help (session.ts). Older ones do not say which picture it had. */
type Shown = Asked & { correctAnswer?: unknown };
const oneLine = (x: unknown) =>
  String(x ?? "")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Did the child just meet this one as a second question after help? It was explained, so it can
 * never come back as an own question. Another picture makes it another question. Only an older
 * record, which kept no picture, cannot tell: there the same words with the same answer count as
 * the same question, although the picture may have been another one.
 */
export function givenBefore(shown: readonly unknown[]): (q: Asked) => boolean {
  const list = shown.map((x) => (x ?? {}) as Shown);
  const keys = new Set(list.map(questionKey));
  const authored = new Set(list.flatMap((x) => x.authoredKey ?? []));
  const words = (prompt: unknown, answer: unknown) =>
    JSON.stringify([oneLine(prompt), oneLine(answer)]);
  const said = new Set(
    list.filter((x) => x.visual === undefined).map((x) => words(x.prompt, x.correctAnswer)),
  );
  return (q) =>
    keys.has(questionKey(q)) ||
    (!!q.authoredKey && authored.has(q.authoredKey)) ||
    (!!q.visual && said.has(words(q.prompt, q.answer)));
}

type Slot = {
  questionId: string;
  objectiveId?: string;
  topicId?: string;
  templateKey?: string;
  /** A practice exam: the section of the paper. */
  section?: string;
  level?: Level;
  /** A round: the question at every level. */
  variants?: Asked[];
  /** A test: one question. */
  variant?: Asked;
  written?: { view: Asked };
} & Asked;

/** Every question this slot may still become: one per level, or its only one. */
const asked = (s: Slot): Asked[] => s.variants ?? [s.variant ?? s.written?.view ?? s];
const servedOf = (s: Slot): Asked => (s.variants ? s.variants[(s.level ?? 1) - 1] : asked(s)[0]);
export const servedKey = (s: Slot) => questionKey(servedOf(s));
export const allKeys = (s: Slot) => asked(s).map(questionKey);

/** Draw this many times before saying that there is no other. */
const DRAWS = 60;

/** `draw`: a new question of this made-by-code slot at place `i`, or null when it has none. */
export function withoutRepeats<S extends Slot>(
  items: readonly S[],
  at: {
    shown: number;
    next: readonly number[];
    /** Second questions after help in this round (givenBefore). */
    given?: (q: Asked) => boolean;
    /** Work the child has begun: a place with nothing new keeps its question, none is taken away. */
    keepAll?: boolean;
  },
  draw: (slot: S, i: number) => Asked | null,
): S[] {
  const shown = items.slice(0, at.shown);
  const used = new Set(shown.map(servedKey));
  const met = (x: Asked) => used.has(questionKey(x)) || !!at.given?.(x);
  const seen: Set<string>[] = LEVELS.map(() => new Set());

  /** New numbers wherever this slot repeats something; `bad`: the places where none are left. */
  function settle(slot: S, all = false) {
    const bad: number[] = [];
    const qs = asked(slot).map((q, i) => {
      const taken = (x: Asked) => met(x) || seen[i].has(questionKey(x));
      if (!all && !taken(q)) return q;
      for (let n = 0; n < DRAWS; n++) {
        const other = draw(slot, i);
        if (!other) break;
        if (!taken(other)) return other;
      }
      bad.push(i);
      return q;
    });
    const changed = slot.variants ? { variants: qs } : slot.variant ? { variant: qs[0] } : {};
    return { slot: { ...slot, ...changed }, bad };
  }

  const kinds = [
    ...new Map(items.filter((s) => s.templateKey).map((s) => [s.questionId, s])).values(),
  ];
  /** Another kind in this slot's place: the same objective, then the least asked one. */
  function another(slot: S, kept: readonly S[], ok: (bad: number[]) => boolean): S | null {
    const times = (k: S) =>
      [...shown, ...kept].filter((x) => x.templateKey === k.templateKey).length;
    const far = (k: S) =>
      (k.objectiveId === slot.objectiveId ? 0 : 1) + (k.topicId === slot.topicId ? 0 : 1);
    const order = [...kinds].sort((a, b) => far(a) - far(b) || times(a) - times(b));
    for (const k of order) {
      // In a practice exam a section keeps its own kind of questions.
      if (k.questionId === slot.questionId || k.section !== slot.section) continue;
      const place = { ...k, level: slot.level, freshCheck: undefined };
      const { slot: s, bad } = settle(place, true);
      if (ok(bad)) return s;
    }
    return null;
  }

  const later: S[] = [];
  for (const item of items.slice(at.shown)) {
    const settled = settle(item);
    // Nothing new at any level: this one would certainly repeat.
    const gone = settled.bad.length === asked(item).length;
    const slot = gone ? another(item, later, (bad) => bad.length === 0) : settled.slot;
    if (!slot && !at.keepAll) continue;
    later.push(slot ?? item);
    allKeys(slot ?? item).forEach((k, i) => seen[i].add(k));
  }
  if (at.keepAll) return [...shown, ...later];

  // The very next one is new at whatever level the child has by then.
  const fits = (s: S) => {
    const qs = asked(s);
    return qs.length === 1 ? !met(qs[0]) : at.next.every((i) => !met(qs[i]));
  };
  while (later.length > 0 && !fits(later[0])) {
    const j = later.findIndex(fits);
    if (j > 0) later.unshift(...later.splice(j, 1));
    else {
      const other = another(later[0], later, (bad) => at.next.every((i) => !bad.includes(i)));
      if (other) later[0] = other;
      else later.shift();
    }
  }
  return [...shown, ...later];
}

/** Two of the same kind next to each other are moved apart where the round allows it. */
export function kindsApart<S extends { questionId: string; templateKey?: string }>(
  items: readonly S[],
): S[] {
  const kind = (s: S) => s.templateKey ?? s.questionId;
  const touching = (xs: readonly S[]) =>
    xs.filter((x, i) => i > 0 && kind(x) === kind(xs[i - 1])).length;
  let best = [...items];
  // The first question stays: it is the one on the screen.
  for (let i = 1; i < best.length; i++) {
    for (let j = 1; j < best.length && kind(best[i]) === kind(best[i - 1]); j++) {
      const other = [...best];
      [other[i], other[j]] = [other[j], other[i]];
      if (touching(other) < touching(best)) best = other;
    }
  }
  return best;
}

type Plan = {
  items?: Slot[];
  language?: string;
  level?: { level: Level; streak: number };
  fixedLevel?: Level;
  activity?: string;
  pending?: unknown;
  /** Questions whose lesson was opened before the answer: the child has seen those. */
  exampleBefore?: number[];
  /** How many questions were taken out since the round was made (session.ts, practiceView). */
  leftOut?: number;
};

/** Makes new questions for the kinds in this plan; the settings are read once. */
async function drawer(db: Db, plan: Plan, rng: Rng) {
  const ids = [...new Set((plan.items ?? []).map((s) => s.questionId))];
  const rows = await db.question.findMany({
    where: { id: { in: ids }, templateKey: { not: null } },
    select: { id: true, templateKey: true, params: true },
  });
  const kinds = new Map(rows.map((r) => [r.id, r]));
  const m = messagesFor(toLanguage(plan.language));
  return {
    kinds,
    draw: (slot: Slot, i: number): Asked | null => {
      const k = kinds.get(slot.questionId);
      if (!k?.templateKey) return null;
      const level = slot.variants ? LEVELS[i] : TOP_LEVEL;
      return templateVariant(k.templateKey, k.params, level, rng, m);
    },
  };
}

const hasRepeat = (items: readonly Slot[]) => {
  const seen = new Set<string>();
  return items.some((s) => {
    const keys = new Set(allKeys(s));
    const twice = [...keys].some((k) => seen.has(k));
    keys.forEach((k) => seen.add(k));
    return twice;
  });
};
const stored = (plan: Plan) => JSON.parse(JSON.stringify(plan)) as Prisma.InputJsonValue;

/** The questions still to come in this child's own round. Any other round is left alone. */
export async function freshRound(
  db: Db,
  learnerId: string,
  sessionId: string,
  rng: Rng = Math.random,
): Promise<boolean> {
  if (!z.uuid().safeParse(sessionId).success) return false;
  const s = await db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learnerId, kind: "practice", completedAt: null },
    select: { plan: true, _count: { select: { attempts: true } } },
  });
  const plan = s?.plan as Plan | undefined;
  // While help is open the next question is not reached yet; it was made new before.
  if (!s || !plan?.items || plan.pending) return false;
  const answered = s._count.attempts;
  const mixed = !plan.activity || plan.activity === "round" || plan.activity === "puzzle";
  let items = answered === 0 && mixed ? kindsApart(plan.items) : plan.items;
  const moved = items.some((x, i) => x !== plan.items![i]);
  const twins = await db.helpTry.findMany({
    where: { learnerProfileId: learnerId, step: "twin", attempt: { practiceSessionId: sessionId } },
    select: { shown: true },
  });
  const given = givenBefore(twins.map((t) => t.shown));
  let ends = false;
  if (hasRepeat(items) || twins.length > 0) {
    const { draw } = await drawer(db, plan, rng);
    const now = plan.level ?? { level: 1 as Level, streak: 0 };
    // Level 1 too: after an answer with a hint session.ts leaves the next level open.
    const next = plan.fixedLevel
      ? [plan.fixedLevel]
      : [1, now.level, nextLevel(now, true).level, nextLevel(now, false).level];
    // The help on the last answer has just closed: its second question can be this very one, and the
    // child has not seen this one yet. (Opened again later it is new, so it stays as it is.)
    const current = items[answered];
    if (current && given(servedOf(current)) && !plan.exampleBefore?.includes(answered))
      items = withoutRepeats(
        items,
        { shown: answered, given, next: [current.variants ? (current.level ?? 1) - 1 : 0] },
        draw,
      );
    items = withoutRepeats(
      items,
      { shown: answered + 1, given, next: [...new Set(next)].map((l) => l - 1) },
      draw,
    );
    // Nothing new to ask any more: finished with what was answered (as in open-work.ts).
    ends = answered > 0 && items.length <= answered;
  }
  if (!moved && JSON.stringify(items) === JSON.stringify(plan.items)) return false;
  const leftOut = (plan.leftOut ?? 0) + plan.items.length - items.length;
  const r = await db.practiceSession.updateMany({
    // Only if nothing else changed the round in the meantime (as in session.ts).
    where: {
      id: sessionId,
      learnerProfileId: learnerId,
      completedAt: null,
      plan: { equals: s.plan as Prisma.InputJsonValue },
      attempts: { none: { questionIndex: { gte: answered } } },
    },
    data: {
      plan: stored({ ...plan, items, ...(leftOut > 0 && { leftOut }) }),
      ...(ends && { completedAt: new Date() }),
    },
  });
  return r.count === 1;
}

type Kind = { templateKey: string | null; params: unknown };
type TestItem = Omit<Slot, "templateKey">;

/** The questions of a test without repeats. `answered`: null for a test nobody has begun yet. */
export function freshItems<T extends TestItem>(
  items: readonly T[],
  kinds: ReadonlyMap<string, Kind>,
  opts: { language?: string; rng: Rng; answered?: number },
): T[] {
  if (!hasRepeat(items)) return [...items];
  const { answered = 0, rng } = opts;
  const m = messagesFor(toLanguage(opts.language));
  const keyed = items.map((s) => ({
    ...s,
    templateKey: kinds.get(s.questionId)?.templateKey ?? undefined,
  }));
  return withoutRepeats(
    keyed,
    { shown: answered + 1, next: [0], keepAll: answered > 0 },
    ({ questionId }) => {
      const k = kinds.get(questionId);
      return k?.templateKey
        ? templateVariant(k.templateKey, k.params as never, TOP_LEVEL, rng, m)
        : null;
    },
  ).map(({ templateKey, ...s }) => {
    void templateKey;
    return s as unknown as T;
  });
}

/**
 * The same for this child's own practice test, check or practice exam. Before the first answer a
 * test with too few different questions gets shorter, and its time with it. Once the child has
 * begun, its length is a promise: repeats get another question where there is one, and stay where
 * there is none.
 */
export async function freshTest(
  db: Db,
  learnerId: string,
  testId: string,
  rng: Rng = Math.random,
): Promise<boolean> {
  if (!z.uuid().safeParse(testId).success) return false;
  const t = await db.practiceTest.findFirst({
    where: { id: testId, learnerProfileId: learnerId, completedAt: null },
    select: {
      plan: true,
      blueprintId: true,
      subject: { select: { code: true } },
      learnerProfile: { select: { gradeNumber: true } },
      _count: { select: { answers: true } },
    },
  });
  const plan = t?.plan as Plan | undefined;
  if (!t || !plan?.items || !hasRepeat(plan.items)) return false;
  const answered = t._count.answers;
  const { kinds } = await drawer(db, plan, rng);
  const items = freshItems(plan.items, kinds, { language: plan.language, rng, answered });
  if (JSON.stringify(items) === JSON.stringify(plan.items)) return false;
  const blueprint =
    blueprintsFor(t.subject.code, t.learnerProfile.gradeNumber).find(
      (b) => b.id === t.blueprintId,
    ) ?? null;
  const isExam = !!(plan as { paper?: unknown }).paper;
  const size = isExam
    ? (items as unknown as Item[]).reduce((n, i) => n + itemMarks(i), 0)
    : items.length;
  const r = await db.practiceTest.updateMany({
    where: {
      id: testId,
      learnerProfileId: learnerId,
      completedAt: null,
      plan: { equals: t.plan as Prisma.InputJsonValue },
      // An answer that arrived meanwhile: then the question on the screen is another one.
      answers: { none: { questionIndex: { gte: answered } } },
    },
    data: {
      plan: stored({ ...plan, items }),
      ...(items.length < plan.items.length && { minutes: suggestedMinutes(size, blueprint) }),
    },
  });
  return r.count === 1;
}
