/**
 * The app's one rule for a question with two answers: one of them can be a guess, so a right answer
 * says nothing about doing something alone. Used at the end of a round (look-again.ts) and by the
 * shared skill step (planner/skill-check.ts), for a question of a plan and for a stored answer.
 */
export type Choices = {
  choices?: readonly unknown[] | null;
  /** A hand-written question: how it is answered, and with what. */
  tap?: { format: string; options?: readonly unknown[] } | null;
};

export const ofTwo = ({ choices, tap }: Choices): boolean =>
  tap
    ? tap.format === "true_false" ||
      (tap.format === "choose_one" && (tap.options ?? []).length <= 2)
    : choices?.length === 2;

/** The same for a stored answer: session.ts keeps the format and options beside the choices. */
export function shownOfTwo(shown: unknown): boolean {
  const s = (shown ?? {}) as { choices?: unknown[] | null; format?: string; options?: unknown[] };
  return ofTwo({
    choices: s.choices,
    tap: s.format ? { format: s.format, options: s.options } : null,
  });
}
