/**
 * Review N1 (LE7.09): would today's teaching sitting on this skill BEGIN with help? The planner
 * calls every next sitting of a journey "teach", but a journey's day can also open with questions
 * the child does alone (the check after a lesson, a check of the skill, an unfamiliar question, a
 * memory check). A child who tapped "Practise with help" must not land there unannounced.
 *
 * The engine itself is asked, so no rule is copied here: its own start runs inside a database
 * transaction, the first thing it would show is read, and everything is undone. Nothing is kept,
 * and nothing counts as evidence. If the start does not work out, the answer is no.
 */
import type { Db } from "@/db/client";
import { sittingView, startSkillSitting, type SittingMode } from "../engine/sitting";

/**
 * Guided practice: an example beside it, a hint first, or help after a wrong try. The engine also
 * calls an entry question "try-first", but the child answers that one alone and gets no help after
 * it (`feedback` is off), so it does not count.
 */
export const startsHelped = (v: {
  lesson: unknown;
  scene?: unknown;
  mode: SittingMode | null;
  feedback: boolean;
}): boolean =>
  v.lesson !== null ||
  !!v.scene ||
  v.mode === "example" ||
  v.mode === "hint" ||
  (v.mode === "try-first" && v.feedback);

class Undo extends Error {}

export async function beginsWithHelp(
  db: Db,
  learner: Parameters<typeof startSkillSitting>[1],
  skillId: string,
  now = new Date(),
): Promise<boolean> {
  let helped = false;
  try {
    await db.$transaction(
      async (tx) => {
        // The engine opens its own transaction while it starts: here that is this same one.
        const inside: Db = new Proxy(tx as unknown as Db, {
          get: (t, key) =>
            key === "$transaction"
              ? (work: (x: Db) => Promise<unknown>) => work(inside)
              : Reflect.get(t, key),
        });
        const s = await startSkillSitting(inside, learner, skillId, now);
        const v = s.ok ? await sittingView(inside, learner.id, s.sessionId, now) : null;
        helped = !!v && startsHelped(v);
        throw new Undo();
      },
      // A child is waiting: if it takes longer than this, the topic's own page opens.
      { maxWait: 3_000, timeout: 8_000 },
    );
  } catch (e) {
    // Two taps at once, or a journey that changed meanwhile: the topic's own page is always safe.
    if (!(e instanceof Undo)) return false;
  }
  return helped;
}
