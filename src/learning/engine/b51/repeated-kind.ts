/**
 * "v4.3-b51-kind" (question 452; PROPOSED, switched off): one kind of question wrong again and
 * again. Each check forgives one slip, and the kinds take turns, so a child who misses the same
 * kind every time could still be called able. Pure: read from the journey's own answers, so nothing
 * new is stored and no second marking exists.
 *
 * A kind is the question form of the answer record (the question generator's key). A miss is a
 * first try, not right ("I'm not sure" included), before any help: a question after a lesson, the
 * first try in practice, a check or a memory check. Practice misses only cause a question; they are
 * never a conclusion. Left out: tries with a hint or an example, extra practice, the transfer check
 * and questions on an earlier skill.
 *
 * Repeated: missed on `missedDays` different days, and since the last miss not yet right alone in
 * a check (`askAgain` times). So a child who learnt it since is not asked again, and one slip, or
 * two slips on different kinds, is still forgiven.
 */
import type { EngineAnswer, Purpose } from "../types";
import type { RepeatedKindRules } from "./rules";

const FIRST_TRIES: readonly Purpose[] = ["after-explain", "practice", "check", "later-check"];
const ALONE: readonly Purpose[] = ["check", "later-check"];

export function repeatedKinds(
  answers: readonly (Pick<EngineAnswer, "correct" | "form"> & {
    day: number;
    purpose: Purpose;
    helped: boolean;
  })[],
  K: RepeatedKindRules,
): string[] {
  const kinds = new Map<string, { days: Set<number>; rightSince: number }>();
  for (const a of answers) {
    if (a.helped || !FIRST_TRIES.includes(a.purpose)) continue;
    const k = kinds.get(a.form) ?? { days: new Set<number>(), rightSince: 0 };
    kinds.set(a.form, k);
    if (!a.correct) {
      k.days.add(a.day);
      k.rightSince = 0;
    } else if (ALONE.includes(a.purpose)) k.rightSince++;
  }
  return [...kinds]
    .filter(([, k]) => k.days.size >= K.missedDays && k.rightSince < K.askAgain)
    .map(([form]) => form);
}

/** The answers that missed this kind (their place in the journey), as the evidence of a decision. */
export const missesOf = (
  answers: readonly { correct: boolean; form: string; helped: boolean; purpose: Purpose }[],
  form: string,
): number[] =>
  answers.flatMap((a, i) =>
    a.form === form && !a.correct && !a.helped && FIRST_TRIES.includes(a.purpose) ? [i] : [],
  );
