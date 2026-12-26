/**
 * The second question after help must be about what was just explained, and new in this round
 * (second walk of 26 December 2026). The round itself (session.ts) picks a hand-written second
 * question at random from the objective; this narrows what it may pick from to the same idea
 * (same-idea.ts), without the ones this round already gave. Nothing left: no second question, and
 * the first one is explained, as the round already does where there is none.
 *
 * Only which questions may be picked changes. Marking, what is recorded and who may see a question
 * stay in session.ts. Sums made by code are not touched: they are the same sum with new numbers.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { sameIdea } from "./same-idea";

export async function withFairTwins(
  db: Db,
  learnerId: string,
  at: { sessionId: string; index: number },
): Promise<Db> {
  if (!z.uuid().safeParse(at.sessionId).success) return db;
  // Only this child's own round is read; for any other the answer itself is refused below.
  const s = await db.practiceSession.findFirst({
    where: { id: at.sessionId, learnerProfileId: learnerId },
    select: { id: true, plan: true },
  });
  const slot = (s?.plan as { items?: { questionId?: string; authoredKey?: string }[] } | undefined)
    ?.items?.[at.index];
  if (!s || !slot?.authoredKey || !slot.questionId) return db;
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
  if (!first) return db;
  const used = new Set(given.map((g) => g.questionId));
  return db.$extends({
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
}
