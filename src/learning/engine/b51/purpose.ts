/**
 * Founder decision OQ343 (FD-0085, 25 December 2026): which of a journey's questions serve the
 * thing being taught, so that answering them shows the child TOOK PART in that teaching. Pure.
 *
 * A question serves the teaching when it is on
 *   - "own": the journey's own skill;
 *   - "earlier": the earlier skill the journey stepped back to; or
 *   - "same-mix-up": another skill, with a question kind that can show the very mix-up the
 *     teaching is about, by the pack's quality-checked list (data/engine/
 *     grade6-fractions-check-kinds.json: "supporting" or "strong"). Adding mixed numbers shows
 *     "adds tops and bottoms" just as adding fractions does.
 * Never because the journey chose it: a question of a related skill that cannot show the mix-up,
 * a question of any other skill, and every question of another skill in a skill-gap journey (no
 * mix-up is being taught) do not serve it.
 *
 * Taking part is not understanding. It is never supported success, independent evidence or
 * mastery: those stay with independence.ts and RULES.verify, which do not read this file.
 * For a teacher (question 329): comparing fractions and equal fractions have no link on the
 * skill map; there the shared mix-up alone is the reason.
 */
import { mixUpKinds } from "@/learning/packs/grade6-fractions";

export type Serves = "own" | "earlier" | "same-mix-up";

export function servesTeaching(
  teaching: { skill: string; stepBackSkill: string | null; mixUp: string | null },
  question: { skill: string; form: string | null },
): Serves | null {
  if (question.skill === teaching.skill) return "own";
  if (teaching.stepBackSkill && question.skill === teaching.stepBackSkill) return "earlier";
  if (!teaching.mixUp || !question.form) return null;
  const k = mixUpKinds(teaching.mixUp);
  return [...k.kinds, ...k.application].some(
    (x) => x.skill === question.skill && x.form === question.form,
  )
    ? "same-mix-up"
    : null;
}
