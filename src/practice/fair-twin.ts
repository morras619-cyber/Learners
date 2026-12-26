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
import { z } from "zod";
import type { Db } from "@/db/client";
import { messagesFor } from "@/i18n";
import { toLanguage } from "@/i18n/languages";
import { fairTape, replay, type Tape } from "./fair-sum";
import { TOP_LEVEL, type Level } from "./levels";
import { allKeys, questionKey, servedKey } from "./no-repeats";
import type { Rng } from "./numbers";
import type { Variant } from "./session";
import { sameIdea } from "./same-idea";

type Slot = {
  questionId: string;
  authoredKey?: string;
  templateKey?: string;
  level?: Level;
  variants?: Variant[];
  freshCheck?: boolean;
} & Partial<Variant>;
type Plan = { items?: Slot[]; language?: string; board?: Record<string, number> };

/** Give both to submitAnswer or submitHelp: the questions it may pick from, and the numbers. */
export type Fair = { db: Db; rng: Rng };

export async function fairTwins(
  db: Db,
  learnerId: string,
  at: { sessionId: string; index: number },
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

/** The round asks for the settings of a sum only to make new numbers for it. */
async function fairSums(
  db: Db,
  learnerId: string,
  sessionId: string,
  plan: Plan,
  index: number,
  rng: Rng,
): Promise<Fair> {
  const items = plan.items ?? [];
  const slot = items[index];
  const level = slot.variants ? (slot.level ?? 1) : TOP_LEVEL;
  const own = (slot.variants?.[level - 1] ?? slot) as Variant;
  const m = messagesFor(toLanguage(plan.language));
  // After help on the Smart Teaching Board a check comes next: the same rule holds for it.
  const afterBoard =
    (plan.board?.[String(index)] ?? 0) > 0 && !slot.freshCheck && !items[index + 1]?.freshCheck;
  const given = await db.helpTry.findMany({
    where: { learnerProfileId: learnerId, step: "twin", attempt: { practiceSessionId: sessionId } },
    select: { shown: true },
  });
  const asked = [
    ...items.slice(0, index + 1).map(servedKey),
    ...given.map((g) => questionKey((g.shown ?? {}) as Partial<Variant>)),
  ];
  const later = items.slice(index + 1).flatMap(allKeys);

  let now = rng;
  const fair = db.$extends({
    query: {
      question: {
        async findUnique({ args, query }) {
          const q = await query(args);
          if (!args.select?.params || args.where?.id !== slot.questionId || !q?.templateKey)
            return q;
          const kind = { key: q.templateKey, params: q.params, level };
          const look = (known: string[]): Tape | null =>
            fairTape(kind, own, new Set(known), m, { afterBoard, rng });
          // Best one that does not come later in the round either; no-repeats.ts sees to the rest.
          const tape = look([...asked, ...later]) ?? look(asked);
          if (!tape) return null;
          now = replay(tape);
          return q;
        },
      },
    },
  }) as unknown as Db;
  return { db: fair, rng: () => now() };
}
