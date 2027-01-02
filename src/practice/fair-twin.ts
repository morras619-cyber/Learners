/**
 * The second question after help must be about what was just explained, and new in this round
 * (second walk of 26 December 2026). The round itself (session.ts) picks a hand-written second
 * question at random from the objective; this narrows what it may pick from to the same idea
 * (same-idea.ts), without the ones this round already gave. Nothing left: no second question, and
 * the first one is explained, as the round already does where there is none.
 *
 * For a sum made by code the round draws new numbers itself; fair-sum.ts looks for the numbers that
 * give the same kind of sum, about as hard, and hands them over.
 *
 * Only which questions may be picked changes. Marking, what is recorded and who may see a question
 * stay in session.ts.
 */
import "@/practice/fair-draw";
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { messagesFor } from "@/i18n";
import { toLanguage } from "@/i18n/languages";
import { fairTape, replay, type Known, type Tape } from "./fair-sum";
import { helpAllowed } from "./help";
import { TOP_LEVEL, type Level } from "./levels";
import { allKeys, givenBefore, servedKey } from "./no-repeats";
import type { Rng } from "./numbers";
import { SOLVED_KINDS } from "./own-solution";
import {
  answeredResult,
  helpedResult,
  submitAnswer,
  submitHelp,
  templateVariant,
  type AnswerResult,
  type HelpResult,
  type Variant,
} from "./session";
import { sameIdea } from "./same-idea";

type Slot = {
  questionId: string;
  authoredKey?: string;
  templateKey?: string;
  level?: Level;
  variants?: Variant[];
  freshCheck?: boolean;
} & Partial<Variant>;
type Plan = {
  items?: Slot[];
  language?: string;
  board?: Record<string, number>;
  noHints?: boolean;
  pending?: unknown;
};

/** Both go to submitAnswer or submitHelp: the questions it may pick from, and the numbers. */
type Fair = { db: Db; rng: Rng };
type At = { sessionId: string; index: number };
type Opts = { now?: Date; rng?: Rng; drafts?: boolean };

/** submitAnswer, with a fair second question where one is given after a wrong answer. */
export async function answerFairly(
  db: Db,
  learnerId: string,
  input: Parameters<typeof submitAnswer>[2],
  opts: Opts = {},
): Promise<AnswerResult> {
  const fair = await fairTwins(db, learnerId, input, opts.rng);
  const r = await submitAnswer(fair.db, learnerId, input, opts.now, fair.rng);
  if (!r.ok || r.correct || r.help || !(await putSecond(db, learnerId, input, opts.rng))) return r;
  // The answer stays a secret again until the second question is done.
  const again = await answeredResult(db, learnerId, input.sessionId, input.index, input.answer);
  return again.ok ? { ...again, levelUp: r.levelUp, xp: r.xp } : r;
}

/**
 * submitHelp, in the same way. After "Show me the answer" for a kind with a worked solution
 * (own-solution, draft) one second question follows too, as after a second mistake: the child reads
 * how it works and then tries alone. It is the same open step ("twin"), so it is on record as a try
 * after help and never as the child's own work, and nothing follows it. `outcome` stays "shown".
 */
export async function helpFairly(
  db: Db,
  learnerId: string,
  input: Parameters<typeof submitHelp>[2],
  opts: Opts = {},
): Promise<HelpResult> {
  const fair = await fairTwins(db, learnerId, input, opts.rng);
  const r = await submitHelp(fair.db, learnerId, input, opts.now, fair.rng);
  if (!r.ok) return r;
  const shown = r.outcome === "shown" && input.step === "again" && !!opts.drafts;
  if (r.outcome !== "explained" && !shown) return r;
  const only = shown ? SOLVED_KINDS : undefined;
  if (!(await putSecond(db, learnerId, input, opts.rng, only))) return r;
  const again = await helpedResult(db, learnerId, input);
  return again.ok ? again : r;
}

export async function fairTwins(
  db: Db,
  learnerId: string,
  at: At,
  rng: Rng = Math.random,
): Promise<Fair> {
  const plain = { db, rng };
  if (!z.uuid().safeParse(at.sessionId).success) return plain;
  // Only this child's own round is read; for any other the answer itself is refused below.
  const s = await db.practiceSession.findFirst({
    where: { id: at.sessionId, learnerProfileId: learnerId },
    select: { id: true, plan: true },
  });
  const plan = (s?.plan ?? {}) as Plan;
  const slot = plan.items?.[at.index];
  if (!s || !slot) return plain;
  if (slot.templateKey) return fairSums(db, learnerId, s.id, plan, at.index, rng);
  if (!slot.authoredKey) return plain;
  const [first, given] = await Promise.all([
    db.question.findUnique({ where: { id: slot.questionId }, select: { content: true } }),
    db.helpTry.findMany({
      where: {
        learnerProfileId: learnerId,
        attempt: { practiceSessionId: s.id },
        questionId: { not: null },
      },
      select: { questionId: true },
    }),
  ]);
  if (!first) return plain;
  const used = new Set(given.map((g) => g.questionId));
  const narrowed = db.$extends({
    query: {
      question: {
        async findMany({ args, query }) {
          const rows = await query(args);
          // Only the round's own search for a second question asks for these.
          if (args.where?.source !== "authored") return rows;
          return rows.filter(
            (r) => !used.has(r.id ?? null) && sameIdea(first.content, r.content ?? null),
          );
        },
      },
    },
  }) as unknown as Db;
  return { db: narrowed, rng };
}

/** The question at `index`, and what the child has read or may still read in this round. */
async function roundAt(db: Db, learnerId: string, sessionId: string, plan: Plan, index: number) {
  const items = plan.items ?? [];
  const slot = items[index];
  const level = slot.variants ? (slot.level ?? 1) : TOP_LEVEL;
  const own = (slot.variants?.[level - 1] ?? slot) as Variant;
  const given = await db.helpTry.findMany({
    where: { learnerProfileId: learnerId, step: "twin", attempt: { practiceSessionId: sessionId } },
    select: { shown: true },
  });
  const keys = new Set(items.slice(0, index + 1).map(servedKey));
  const explained = givenBefore(given.map((g) => g.shown));
  const later = new Set(items.slice(index + 1).flatMap(allKeys));
  const asked: Known = { has: (key, q) => keys.has(key) || explained(q) };
  const askedOrLater: Known = { has: (key, q) => later.has(key) || asked.has(key, q) };
  return { slot, own, level, m: messagesFor(toLanguage(plan.language)), asked, askedOrLater };
}

/**
 * "Which number is bigger?" 2 or 6, then 9 or 7: another question in the same words, which
 * session.ts does not see as another one. It has just explained the first; if there is a fair
 * second one, it is put in the child's own round as session.ts itself does, and explained later.
 * True when there is one. Marking, evidence and the later steps stay in session.ts.
 */
async function putSecond(
  db: Db,
  learnerId: string,
  at: At,
  rng: Rng = Math.random,
  /** Only for these kinds of question. */
  only?: readonly string[],
) {
  if (!z.uuid().safeParse(at.sessionId).success) return false;
  const s = await db.practiceSession.findFirst({
    where: { id: at.sessionId, learnerProfileId: learnerId, kind: "practice" },
    select: { plan: true, _count: { select: { attempts: true } } },
  });
  const plan = s?.plan as Plan | undefined;
  if (!s || !plan || plan.pending || !helpAllowed(plan)) return false;
  if (s._count.attempts !== at.index + 1 || !plan.items?.[at.index]?.templateKey) return false;
  const { slot, own, level, m, asked, askedOrLater } = await roundAt(
    db,
    learnerId,
    at.sessionId,
    plan,
    at.index,
  );
  const q = await db.question.findUnique({
    where: { id: slot.questionId },
    select: { templateKey: true, params: true },
  });
  if (!q?.templateKey || (only && !only.includes(q.templateKey))) return false;
  const kind = { key: q.templateKey, params: q.params, level };
  const look = (known: Known) => fairTape(kind, own, known, m, { afterwards: true, rng });
  const tape = look(askedOrLater) ?? look(asked);
  if (!tape) return false;
  const second = templateVariant(kind.key, kind.params as never, level, replay(tape), m);
  const twin = { questionId: slot.questionId, templateKey: kind.key, ...second };
  const pending = { index: at.index, step: "twin", ruledOut: [], twin };
  const r = await db.practiceSession.updateMany({
    // Only if nothing else changed the round in the meantime (as in session.ts).
    where: {
      id: at.sessionId,
      learnerProfileId: learnerId,
      plan: { equals: s.plan as Prisma.InputJsonValue },
    },
    data: { plan: JSON.parse(JSON.stringify({ ...plan, pending })) as Prisma.InputJsonValue },
  });
  return r.count === 1;
}

/** The round asks for the settings of a sum only to make new numbers for it. */
async function fairSums(
  db: Db,
  learnerId: string,
  sessionId: string,
  plan: Plan,
  index: number,
  rng: Rng,
): Promise<Fair> {
  const { slot, own, level, m, asked, askedOrLater } = await roundAt(
    db,
    learnerId,
    sessionId,
    plan,
    index,
  );
  const next = plan.items?.[index + 1];
  // After help on the Smart Teaching Board a check comes next: the same rule holds for it.
  const afterBoard =
    (plan.board?.[String(index)] ?? 0) > 0 && !slot.freshCheck && !next?.freshCheck;

  let now = rng;
  const fair = db.$extends({
    query: {
      question: {
        async findUnique({ args, query }) {
          const q = await query(args);
          if (!args.select?.params || args.where?.id !== slot.questionId || !q?.templateKey)
            return q;
          const kind = { key: q.templateKey, params: q.params, level };
          const look = (known: Known): Tape | null =>
            fairTape(kind, own, known, m, { afterBoard, rng });
          // Best one that does not come later in the round either; no-repeats.ts sees to the rest.
          const tape = look(askedOrLater) ?? look(asked);
          if (!tape) return null;
          now = replay(tape);
          return q;
        },
      },
    },
  }) as unknown as Db;
  return { db: fair, rng: () => now() };
}
