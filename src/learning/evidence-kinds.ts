/**
 * MIF1.2: the five kinds of evidence, read from what the Brain already decided
 * (src/learning/brain.ts). This is a summary, not a second assessment: it adds no rule and
 * changes no level. Internal use only (no screen shows it yet).
 *
 * - guided: first tries in hints practice, and tries after help (the same question again or a
 *   twin); withHintOrExample: first tries after a hint or worked example. These show learning,
 *   never "can do it alone". An answer with several kinds of support is counted in each.
 * - immediateRecall: first tries whose ONLY support is "after teaching" (a lesson, hints
 *   practice, a journey sitting or help earlier that day or session).
 * - independent: the child's own first tries on new questions (the only answers that count
 *   towards "Can do it alone").
 * - retention: the Brain's later check (6+ days on, no teaching in between). `current` is false
 *   when the level has since dropped below "Can do it alone".
 * - transfer: not measured yet (part 49f).
 */
import type { SkillBrain } from "./brain";

export type EvidenceKinds = {
  guided: number;
  withHintOrExample: number;
  /** Times the child chose "Show me the answer" (not an answer of their own). */
  answersShown: number;
  immediateRecall: number;
  independent: number;
  retention:
    | { checked: false }
    | { checked: true; current: boolean; passed: boolean; right: number; of: number };
  transfer: "not_measured_yet";
};

export function evidenceKinds(b: SkillBrain): EvidenceKinds {
  const because = b.evidence.supported.because;
  const later = b.understanding.laterCheck;
  const level = b.understanding.level;
  const current = level === "can_do_alone" || level === "remembers_it";
  return {
    guided: (because.supported_activity ?? 0) + (because.after_help ?? 0),
    withHintOrExample: (because.hint ?? 0) + (because.example ?? 0),
    answersShown: because.shown ?? 0,
    immediateRecall: b.evidence.onlyAfterTeaching,
    independent: b.evidence.independent.answers,
    retention: later
      ? { checked: true, current, passed: later.passed, right: later.right, of: later.of }
      : { checked: false },
    transfer: "not_measured_yet",
  };
}
