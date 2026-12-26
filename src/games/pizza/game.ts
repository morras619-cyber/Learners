/**
 * Pizza Shop games on the server (PS3-PS6, founder approval of PS2C on 18 December 2026;
 * docs/specs/pizza-shop-ps3-ps7.md).
 *
 * - The child never picks a grade, term, skill or difficulty: the server reads the grade from the
 *   profile and the term from the maths topic the game was opened for (the Brain's suggestion,
 *   the class topic, or the latest maths practice), else Term 1.
 * - Every maths card is made here (orders.ts) and its answer stays here. The game sends a choice
 *   and gets back right or wrong, a hint, then the worked solution: help is free and never
 *   costs stars.
 * - Stars are the existing XP (founder decision): 2 for each served order, given once per order
 *   by a unique (game, slot) record, within the daily cap of 50. Play never stops at the cap.
 * - Playing is never mastery evidence. A child who did well is offered a fresh, no-hints check
 *   marked by the ordinary practice engine; that check is what the Brain may count, and a good
 *   one doubles the game's stars (again once, within the cap).
 * - With the intelligent homepage switch the check follows the Brain's rests, like the challenges
 *   (FD-0088; the game itself is question 390). Playing always stays open.
 */
import "@/practice/fair-draw";
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { topicFilter } from "@/curriculum/browse";
import { challengeRests } from "@/learning/planner/practice-rests";
import { stillAsksHeld } from "@/learning/planner/held-objectives";
import { classTopicIds } from "@/lib/class-topics";
import { rewardsHidden } from "@/lib/calm-rewards";
import { getConfig } from "@/lib/config";
import { createSession, questionsForTopics, totalXp } from "@/practice/session";
import { awardXp, startOfSaDay, XP_DAILY_CAP } from "@/practice/xp";
import {
  cellEntries,
  kitchenTarget,
  LEVELS,
  makeCard,
  publicCard,
  type Card,
  type Entry,
} from "./orders";

export const ORDERS_PER_GAME = 5;
export const STARS_PER_ORDER = 2;
export const CHECK_SIZE = 5;
/** First-try right answers (of 5) in the check that double the game's stars. */
export const CHECK_PASS = 4;
/** Orders answered first time, without help, before the check is offered. */
export const CHECK_OFFER = 3;
/** Shop decorations: unlocked by total stars, kept for ever, nothing spent. */
export const SKINS = { original: 0, lavender: 20, coral: 50, winter: 100, spring: 200 } as const;
export type Skin = keyof typeof SKINS;

type Learner = { id: string; gradeNumber: number; language?: string };
type Opts = { allowDraftContent: boolean; now?: Date };

type Slot = { tries: number; help: number; solved: boolean; firstTry: boolean; served: boolean };
type Progress = { level: number; streak: number; slots: Slot[]; plan: string[]; seed: number };
type Stored = Card & { seed: number };

const GAME_ID = z.uuid();
const emptySlot = (): Slot => ({
  tries: 0,
  help: 0,
  solved: false,
  firstTry: false,
  served: false,
});

// ---------------------------------------------------------------- grade and term

const TOPIC_CODE = /^G([1-7])-T([1-4])-\d{2}$/;

/** A maths topic this child may see, with its code. */
async function mathsTopic(db: Db, learner: Learner, topicId: string, opts: Opts) {
  if (!GAME_ID.safeParse(topicId).success) return null;
  return db.topic.findFirst({
    where: {
      AND: [
        topicFilter({
          gradeNumber: learner.gradeNumber,
          allowDraftContent: opts.allowDraftContent,
        }),
        { id: topicId, subject: { code: "MATH" } },
      ],
    },
    select: { id: true, code: true },
  });
}

/**
 * The grade and term to play: the grade from the profile, the term from the topic the game was
 * opened for, the child's class topic, or their latest maths practice; else Term 1.
 */
export async function gameTerm(db: Db, learner: Learner, topicId: string | null, opts: Opts) {
  const candidates: string[] = [];
  if (topicId) candidates.push(topicId);
  const classTopic = (await classTopicIds(db, learner.id)).get("MATH");
  if (classTopic) candidates.push(classTopic);
  const recent = await db.practiceSession.findFirst({
    where: { learnerProfileId: learner.id, topic: { subject: { code: "MATH" } } },
    orderBy: { startedAt: "desc" },
    select: { topicId: true },
  });
  if (recent) candidates.push(recent.topicId);
  for (const id of candidates) {
    const topic = await mathsTopic(db, learner, id, opts);
    const m = topic && TOPIC_CODE.exec(topic.code);
    if (
      m &&
      Number(m[1]) === learner.gradeNumber &&
      cellEntries(learner.gradeNumber, Number(m[2])).length
    )
      return { grade: learner.gradeNumber, term: Number(m[2]), topic };
  }
  return { grade: learner.gradeNumber, term: 1, topic: null };
}

/** Which entries the game's orders use, in order: the opened topic's own first. */
function planEntries(entries: Entry[], topicCode: string | null, seed: number): string[] {
  const own = topicCode ? entries.filter((e) => e.objectiveCode.startsWith(topicCode + "-")) : [];
  const warm = entries.filter((e) => e.role === "warmup");
  const rest = entries.filter((e) => !own.includes(e) && e.role !== "warmup");
  const rotate = <T>(xs: T[]) => xs.map((_, i) => xs[(i + seed) % xs.length]);
  const order = [...warm.slice(0, 1), ...rotate(own), ...rotate(rest), ...rotate(own)];
  const plan: string[] = [];
  for (let i = 0; plan.length < ORDERS_PER_GAME; i++) plan.push(order[i % order.length].id);
  return plan;
}

// ---------------------------------------------------------------- reading a game

async function ownGame(db: Db | Prisma.TransactionClient, learner: Learner, gameId: string) {
  if (!GAME_ID.safeParse(gameId).success) return null;
  // Always scoped to the signed-in child.
  return db.gameSession.findFirst({ where: { id: gameId, learnerProfileId: learner.id } });
}

const cardsOf = (json: Prisma.JsonValue) => structuredClone(json) as unknown as Stored[];
const progressOf = (json: Prisma.JsonValue) => structuredClone(json) as unknown as Progress;

/** Today's star numbers for the game's header. */
async function starsFor(db: Db | Prisma.TransactionClient, learnerId: string, now: Date) {
  const today = await db.xpLedger.aggregate({
    where: { learnerProfileId: learnerId, createdAt: { gte: startOfSaDay(now) } },
    _sum: { amount: true },
  });
  const total = await totalXp(db as Db, learnerId);
  return { total, today: today._sum.amount ?? 0, dailyCap: XP_DAILY_CAP };
}

/** What the game may see: questions and progress, never an answer it has not earned. */
export async function gameView(
  db: Db,
  learner: Learner,
  gameId: string,
  now = new Date(),
  opts: { phone?: boolean } = {},
) {
  const g = await ownGame(db, learner, gameId);
  if (!g) return null;
  const cards = cardsOf(g.orders);
  const p = progressOf(g.progress);
  const stars = await starsFor(db, learner.id, now);
  const given = await db.xpLedger.findMany({
    where: { gameSessionId: g.id },
    select: { gameSlot: true, amount: true },
  });
  const check = await checkState(db, learner, g, p, cards, now);
  return {
    version: 1,
    gameId: g.id,
    profile: { grade: g.grade, term: g.term, af: learner.language === "af" },
    orders: cards.map((c, i) => ({
      slot: i,
      ...publicCard(c),
      tries: p.slots[i].tries,
      help: p.slots[i].help,
      solved: p.slots[i].solved,
      served: p.slots[i].served,
      // A kitchen-step order has no card: the order itself is the question, so it comes now.
      ...(c.kitchen?.step ? { kitchen: c.kitchen } : {}),
      // Shown again once solved, so a reload carries on where the child was.
      // The kitchen order is made from the same numbers, so it comes only once solved too.
      ...(p.slots[i].solved
        ? {
            answerId: c.answerId,
            solution: c.solution,
            ...(c.kitchen ? { kitchen: c.kitchen } : {}),
          }
        : {}),
    })),
    total: ORDERS_PER_GAME,
    finished: g.finishedAt !== null,
    // LE1.09: no star total, and none to come (a limit of 0), with the intelligent homepage.
    stars: rewardsHidden()
      ? { total: 0, today: 0, dailyCap: 0, game: 0 }
      : {
          ...stars,
          game: given.filter((x) => x.gameSlot !== "bonus").reduce((a, x) => a + x.amount, 0),
        },
    // LE7.18: no decorations with the intelligent homepage. The stored choice is kept.
    skin: rewardsHidden() ? "original" : (g.skin ?? "original"),
    skins: rewardsHidden()
      ? []
      : Object.entries(SKINS).map(([key, needs]) => ({
          key,
          needs,
          unlocked: stars.total >= needs,
        })),
    check:
      opts.phone && check.state.kind === "practice" && check.held.size > 0
        ? { kind: "none" as const }
        : calmCheck(check.state, opts.phone),
  };
}

/**
 * While rewards are hidden: a finished check without its double stars, but saying whether it went
 * well. The game packed in the phone app only knows "bonus stars" or "Keep practising", which is
 * untrue after a good check: there the shop just says "Well done!" (kind "none").
 */
function calmCheck(state: CheckState, phone?: boolean): CheckState {
  if (state.kind !== "done" || !rewardsHidden()) return state;
  const passed = state.correct >= CHECK_PASS;
  return phone && passed ? { kind: "none" } : { ...state, bonus: null, passed };
}

// ---------------------------------------------------------------- start or carry on

/**
 * Start a game, or carry on with today's unfinished one. `topicId` is the maths topic the game
 * was opened for (the Brain's suggestion or the welcome); the child chooses nothing.
 */
export async function startGame(db: Db, learner: Learner, topicId: string | null, opts: Opts) {
  const now = opts.now ?? new Date();
  const open = await db.gameSession.findFirst({
    where: {
      learnerProfileId: learner.id,
      game: "pizza",
      finishedAt: null,
      startedAt: { gte: startOfSaDay(now) },
    },
    orderBy: { startedAt: "desc" },
    select: { id: true },
  });
  if (open) return { gameId: open.id, resumed: true };
  const { grade, term, topic } = await gameTerm(db, learner, topicId, opts);
  const entries = cellEntries(grade, term);
  if (!entries.length) return null;
  const last = await db.gameSession.findFirst({
    where: { learnerProfileId: learner.id, game: "pizza" },
    orderBy: { startedAt: "desc" },
    select: { grade: true, term: true, progress: true, skin: true },
  });
  // Start where the last game in the same grade and term ended; otherwise at the easy level.
  const level =
    last && last.grade === grade && last.term === term ? progressOf(last.progress).level : 0;
  const seed = (now.getTime() ^ (learner.id.charCodeAt(0) << 16)) >>> 0;
  const plan = planEntries(entries, topic?.code ?? null, seed % 97);
  const first = cardFor(entries, plan[0], grade, level, seed);
  const progress: Progress = { level, streak: 0, slots: [emptySlot()], plan, seed };
  const g = await db.gameSession.create({
    data: {
      learnerProfileId: learner.id,
      game: "pizza",
      grade,
      term,
      topicId: topic?.id ?? null,
      orders: [first] as unknown as Prisma.InputJsonValue,
      progress: progress as unknown as Prisma.InputJsonValue,
      skin: last?.skin ?? null,
      startedAt: now,
    },
    select: { id: true },
  });
  return { gameId: g.id, resumed: false };
}

function cardFor(
  entries: Entry[],
  entryId: string,
  grade: number,
  level: number,
  seed: number,
): Stored {
  const entry = entries.find((e) => e.id === entryId)!;
  return { ...makeCard(entry, grade, level, seed), seed };
}

// ---------------------------------------------------------------- answers and help

const SlotInput = z
  .object({
    gameId: z.uuid(),
    slot: z
      .number()
      .int()
      .min(0)
      .max(ORDERS_PER_GAME - 1),
  })
  .strict();
/** A card answer is a choice; a kitchen-step answer is the number the child made (slices or cents). */
export const AnswerInput = z.union([
  SlotInput.extend({ choiceId: z.enum(["a", "b", "c", "d"]) }).strict(),
  SlotInput.extend({ value: z.number().int().min(-100000).max(100000) }).strict(),
]);
export const HelpInput = SlotInput;
export const ServedInput = SlotInput;

/**
 * Answer an order's maths. Wrong answers get the first hint, then the second, then the worked
 * solution (free help: nothing is taken away). Two clean answers in a row make the next card
 * harder; needing the solution makes it easier.
 */
export async function answerOrder(db: Db, learner: Learner, raw: unknown) {
  const input = AnswerInput.safeParse(raw);
  if (!input.success) return { error: "invalid_request" as const };
  const { gameId, slot } = input.data;
  const choiceId = "choiceId" in input.data ? input.data.choiceId : null;
  const value = "value" in input.data ? input.data.value : null;
  return db.$transaction(async (tx) => {
    const g = await ownGame(tx, learner, gameId);
    if (!g) return { error: "not_found" as const };
    const cards = cardsOf(g.orders);
    const p = progressOf(g.progress);
    const card = cards[slot];
    const s = p.slots[slot];
    if (!card || !s) return { error: "not_found" as const };
    // A kitchen-step order is answered only with a number, a card only with a choice.
    const target = kitchenTarget(card.kitchen);
    if ((target === null) !== (value === null)) return { error: "bad_choice" as const };
    const right = target === null ? choiceId === card.answerId : value === target;
    // A repeated answer after the order is solved changes nothing (a lost reply, a refresh).
    if (s.solved) return { correct: right, replayed: true, solution: card.solution };
    if (target === null && !card.choices.some((c) => c.id === choiceId))
      return { error: "bad_choice" as const };
    if (right) {
      s.solved = true;
      s.firstTry = s.tries === 0 && s.help === 0;
      p.streak = s.firstTry ? p.streak + 1 : 0;
      if (s.firstTry && p.streak >= 2) {
        p.level = Math.min(LEVELS - 1, p.level + 1);
        p.streak = 0;
      }
      await save(tx, g.id, cards, p);
      return { correct: true, firstTry: s.firstTry, solution: card.solution };
    }
    s.tries += 1;
    // The ladder: hint 1, hint 2, then the worked solution.
    const step = Math.max(s.help, Math.min(3, s.tries));
    s.help = step;
    if (step >= 3) {
      p.level = Math.max(0, p.level - 1);
      p.streak = 0;
    }
    await save(tx, g.id, cards, p);
    return { correct: false, ...helpStep(card, step) };
  });
}

function helpStep(card: Card, step: number) {
  if (step >= 3) return { step: 3, solution: card.solution, answerId: card.answerId };
  return { step, hint: card.hints[step - 1] };
}

/** "I need help": the next step of the same ladder, without answering. */
export async function helpOrder(db: Db, learner: Learner, raw: unknown) {
  const input = HelpInput.safeParse(raw);
  if (!input.success) return { error: "invalid_request" as const };
  const { gameId, slot } = input.data;
  return db.$transaction(async (tx) => {
    const g = await ownGame(tx, learner, gameId);
    if (!g) return { error: "not_found" as const };
    const cards = cardsOf(g.orders);
    const p = progressOf(g.progress);
    const s = p.slots[slot];
    if (!cards[slot] || !s) return { error: "not_found" as const };
    if (!s.solved) {
      s.help = Math.min(3, s.help + 1);
      if (s.help === 3) p.level = Math.max(0, p.level - 1);
      p.streak = 0;
      await save(tx, g.id, cards, p);
    }
    return helpStep(cards[slot], Math.max(1, s.help));
  });
}

async function save(
  tx: Prisma.TransactionClient,
  id: string,
  cards: Stored[],
  p: Progress,
  finished?: Date,
) {
  await tx.gameSession.update({
    where: { id },
    data: {
      orders: cards as unknown as Prisma.InputJsonValue,
      progress: p as unknown as Prisma.InputJsonValue,
      ...(finished ? { finishedAt: finished } : {}),
    },
  });
}

/** Is this a "two records raced for the same unique slot" error? Then the stars were given. */
const isUniqueClash = (e: unknown) =>
  typeof e === "object" && e !== null && (e as { code?: string }).code === "P2002";

/**
 * The order is served (the pizza was made and paid for in the game). Gives its stars once, then
 * makes the next card. Only an order whose maths was answered can be served.
 */
export async function serveOrder(db: Db, learner: Learner, raw: unknown, now = new Date()) {
  const input = ServedInput.safeParse(raw);
  if (!input.success) return { error: "invalid_request" as const };
  const { gameId, slot } = input.data;
  try {
    return await db.$transaction(async (tx) => {
      const g = await ownGame(tx, learner, gameId);
      if (!g) return { error: "not_found" as const };
      const cards = cardsOf(g.orders);
      const p = progressOf(g.progress);
      const s = p.slots[slot];
      if (!s || !cards[slot]) return { error: "not_found" as const };
      if (!s.solved) return { error: "not_answered" as const };
      if (s.served) return { stars: 0, replayed: true, finished: g.finishedAt !== null };
      s.served = true;
      const { earned, reachedDailyCap } = await awardXp(
        tx,
        learner.id,
        { gameSessionId: g.id, gameSlot: `order-${slot}` },
        [{ reason: "game_order", amount: STARS_PER_ORDER }],
        now,
      );
      const last = slot === ORDERS_PER_GAME - 1;
      if (!last && !cards[slot + 1]) {
        const entries = cellEntries(g.grade, g.term);
        cards.push(
          cardFor(entries, p.plan[slot + 1], g.grade, p.level, (p.seed + (slot + 1) * 7919) >>> 0),
        );
        p.slots.push(emptySlot());
      }
      await save(tx, g.id, cards, p, last ? now : undefined);
      return { stars: earned, reachedDailyCap, finished: last };
    });
  } catch (e) {
    // The same order served twice at the same moment: the first one gave the stars.
    if (isUniqueClash(e)) return { stars: 0, replayed: true, finished: false };
    throw e;
  }
}

// ---------------------------------------------------------------- the independent check

type CheckState =
  | { kind: "none" }
  | { kind: "practice"; topicId: string }
  | { kind: "offered"; topicId: string }
  | { kind: "started"; sessionId: string }
  | {
      kind: "done";
      sessionId: string;
      correct: number;
      bonus: number | null;
      /** While rewards are hidden: whether the check went well, said apart from any bonus. */
      passed?: boolean;
    };

/** The topic whose maths the child played most (evidence cards only), for the check or practice. */
async function checkTopic(db: Db, g: { grade: number }, cards: Stored[]) {
  const counts = new Map<string, number>();
  for (const c of cards) {
    if (!c.evidence) continue;
    const code = c.objectiveCode.split("-").slice(0, 3).join("-");
    counts.set(code, (counts.get(code) ?? 0) + 1);
  }
  const best = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!best) return null;
  const topic = await db.topic.findFirst({
    where: {
      AND: [
        topicFilter({ gradeNumber: g.grade, allowDraftContent: true }),
        { code: best, subject: { code: "MATH" } },
      ],
    },
    select: { id: true },
  });
  return topic ? { topicId: topic.id, code: best } : null;
}

const NOT_HELD: ReadonlySet<string> = new Set();

/**
 * The skills of this topic the check must leave out today, or null when it must wait: the Brain
 * rests the topic, or holds every skill the child just played (practice-rests.ts, the same reading
 * as the quick, memory and mastery challenges). Nothing with the switch off.
 */
async function checkRests(
  db: Db,
  learner: Learner,
  topicId: string,
  played: ReadonlySet<string>,
  now?: Date,
): Promise<ReadonlySet<string> | null> {
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome) return NOT_HELD;
  // Home language and art forms only choose language and arts topics; the game is always maths.
  const language = learner.language ?? "en";
  const child = { homeLanguage: language, artForms: [], ...learner, language };
  const rests = await challengeRests(db, child, { topicId }, { allowDraftContent, now });
  if (rests.resting.has(topicId)) return null;
  if (rests.heldObjectives.size === 0) return NOT_HELD;
  const ids = await objectiveIds(db, topicId, played);
  const all = ids.size > 0 && [...ids].every((id) => rests.heldObjectives.has(id));
  return all ? null : rests.heldObjectives;
}

/** The objectives of this topic the child met in the game (cards that count as evidence). */
const playedCodes = (cards: Stored[]) =>
  new Set(cards.filter((c) => c.evidence).map((c) => c.objectiveCode));

async function objectiveIds(db: Db, topicId: string, codes: ReadonlySet<string>) {
  const rows = await db.objective.findMany({
    where: { topicId, code: { in: [...codes] } },
    select: { id: true },
  });
  return new Set(rows.map((o) => o.id));
}

async function checkState(
  db: Db,
  learner: Learner,
  g: { id: string; grade: number; finishedAt: Date | null; checkSessionId: string | null },
  p: Progress,
  cards: Stored[],
  now?: Date,
): Promise<{ state: CheckState; held: ReadonlySet<string> }> {
  const only = (state: CheckState) => ({ state, held: NOT_HELD });
  if (g.checkSessionId) {
    const s = await db.practiceSession.findUnique({
      where: { id: g.checkSessionId },
      select: {
        topicId: true,
        plan: true,
        completedAt: true,
        attempts: { select: { isCorrect: true } },
      },
    });
    if (s && !s.completedAt) {
      // Begun before the Brain rested the topic or held a skill it still asks: it waits, like an
      // unfinished test or challenge. Nothing is deleted; it is back when the rest is over.
      const held = await checkRests(db, learner, s.topicId, playedCodes(cards), now);
      if (!held || stillAsksHeld(s.plan, s.attempts.length, held)) return only({ kind: "none" });
    }
    if (!s?.completedAt) return only({ kind: "started", sessionId: g.checkSessionId });
    const bonus = await db.xpLedger.findFirst({
      where: { gameSessionId: g.id, gameSlot: "bonus" },
      select: { amount: true },
    });
    return only({
      kind: "done",
      sessionId: g.checkSessionId,
      correct: s.attempts.filter((a) => a.isCorrect).length,
      bonus: bonus?.amount ?? null,
    });
  }
  if (!g.finishedAt) return only({ kind: "none" });
  const topic = await checkTopic(db, g, cards);
  if (!topic) return only({ kind: "none" });
  const held = await checkRests(db, learner, topic.topicId, playedCodes(cards), now);
  if (!held) return only({ kind: "none" });
  const clean = p.slots.filter((s, i) => s.firstTry && cards[i]?.evidence).length;
  const kind = clean >= CHECK_OFFER ? ("offered" as const) : ("practice" as const);
  return { state: { kind, topicId: topic.topicId }, held };
}

/**
 * Asked again at the tap on "Practise with help" (LE7.09): does the child's latest finished game
 * still suggest practising this topic, by the same rests as the screen that offered it? Null: no.
 * `held`: the Brain holds some of the topic's objectives today, which an ordinary round would
 * not leave out.
 */
export async function practiceSuggested(
  db: Db,
  learner: Learner,
  topicId: string,
  now?: Date,
): Promise<{ held: boolean } | null> {
  const g = await db.gameSession.findFirst({
    where: { learnerProfileId: learner.id, game: "pizza", finishedAt: { not: null } },
    orderBy: { startedAt: "desc" },
  });
  if (!g) return null;
  const { state, held } = await checkState(
    db,
    learner,
    g,
    progressOf(g.progress),
    cardsOf(g.orders),
    now,
  );
  if (state.kind !== "practice" || state.topicId !== topicId) return null;
  return { held: held.size > 0 };
}

/**
 * Start the fresh check after a good game: 5 new questions on the same skill, from the ordinary
 * question bank and marking, with no hints. Started at most once per game.
 */
export async function startCheck(db: Db, learner: Learner, gameId: string, opts: Opts) {
  const g = await ownGame(db, learner, gameId);
  if (!g) return null;
  const cards = cardsOf(g.orders);
  const { state, held } = await checkState(db, learner, g, progressOf(g.progress), cards, opts.now);
  if (state.kind === "started" || state.kind === "done") return state.sessionId;
  if (state.kind !== "offered") return null;
  const { topicId } = state;
  const all = (await questionsForTopics(db, learner, [topicId], opts.allowDraftContent)).filter(
    (q) => !held.has(q.objectiveId),
  );
  // The objectives the child met in the game first; the whole topic if there are too few.
  const ids = await objectiveIds(db, topicId, playedCodes(cards));
  const own = all.filter((q) => ids.has(q.objectiveId));
  const questions = own.length >= 3 ? own : all;
  const sessionId = await createSession(db, learner, topicId, questions, {
    size: CHECK_SIZE,
    activity: "game_check",
    noHints: true,
    allowDraftContent: opts.allowDraftContent,
    now: opts.now,
  });
  if (!sessionId) return null;
  // Only one check per game, even if two starts race.
  const linked = await db.gameSession.updateMany({
    where: { id: g.id, checkSessionId: null },
    data: { checkSessionId: sessionId },
  });
  if (linked.count === 0) {
    await db.practiceSession.delete({ where: { id: sessionId } });
    return (await ownGame(db, learner, gameId))?.checkSessionId ?? null;
  }
  return sessionId;
}

/**
 * After the check: if at least 4 of the 5 were right, the game's stars are given again (double
 * stars), once, within the daily cap. Returns what was given.
 */
export async function claimBonus(db: Db, learner: Learner, gameId: string, now = new Date()) {
  const g = await ownGame(db, learner, gameId);
  if (!g || !g.checkSessionId) return { error: "not_found" as const };
  const s = await db.practiceSession.findFirst({
    where: { id: g.checkSessionId, learnerProfileId: learner.id },
    select: {
      completedAt: true,
      attempts: { select: { isCorrect: true, hintShown: true, exampleShown: true } },
    },
  });
  if (!s?.completedAt) return { error: "not_finished" as const };
  const correct = s.attempts.filter((a) => a.isCorrect && !a.hintShown && !a.exampleShown).length;
  if (correct < CHECK_PASS) return { bonus: 0, correct, passed: false };
  const played = await db.xpLedger.aggregate({
    where: { gameSessionId: g.id, reason: "game_order" },
    _sum: { amount: true },
  });
  const amount = played._sum.amount ?? 0;
  const already = await db.xpLedger.findFirst({
    where: { gameSessionId: g.id, gameSlot: "bonus" },
    select: { amount: true },
  });
  if (already) return { bonus: already.amount, correct, passed: true, replayed: true };
  if (amount <= 0) return { bonus: 0, correct, passed: true, reachedDailyCap: true };
  try {
    const { earned, reachedDailyCap } = await db.$transaction((tx) =>
      awardXp(
        tx,
        learner.id,
        { gameSessionId: g.id, gameSlot: "bonus" },
        [{ reason: "game_bonus", amount }],
        now,
      ),
    );
    return { bonus: earned, correct, passed: true, reachedDailyCap };
  } catch (e) {
    if (isUniqueClash(e)) return { bonus: 0, correct, passed: true, replayed: true };
    throw e;
  }
}

/**
 * Back from a check, the game opens again: if the child's latest game has a finished check, give
 * its double stars (once) and say how it went, so the shop can show the result.
 */
export async function lastCheckResult(db: Db, learner: Learner, now = new Date()) {
  const last = await db.gameSession.findFirst({
    where: { learnerProfileId: learner.id, game: "pizza" },
    orderBy: { startedAt: "desc" },
    select: { id: true, checkSessionId: true },
  });
  if (!last?.checkSessionId) return null;
  const r = await claimBonus(db, learner, last.id, now);
  return "error" in r ? null : { correct: r.correct, bonus: r.bonus, passed: r.passed };
}

// ---------------------------------------------------------------- decorations

export const SkinInput = z
  .object({ gameId: z.uuid(), skin: z.enum(Object.keys(SKINS) as [Skin, ...Skin[]]) })
  .strict();

/** Choose a shop decoration the child has unlocked with their stars (nothing is spent). */
export async function chooseSkin(db: Db, learner: Learner, raw: unknown) {
  const input = SkinInput.safeParse(raw);
  if (!input.success) return { error: "invalid_request" as const };
  const g = await ownGame(db, learner, input.data.gameId);
  if (!g) return { error: "not_found" as const };
  if (rewardsHidden()) return { error: "locked" as const };
  if ((await totalXp(db, learner.id)) < SKINS[input.data.skin]) return { error: "locked" as const };
  await db.gameSession.update({ where: { id: g.id }, data: { skin: input.data.skin } });
  return { skin: input.data.skin };
}
