/**
 * What may be SAID of a skill the Learning Brain follows (FD-0098, gap 7). The Brain does not see
 * teaching in everyday practice, so it can read an answer as "alone" that came straight after "Show
 * me how". Here the Brain's OWN function (brain.ts understandSkill) is asked again, with those
 * answers marked as not new to the child. No rule, number or switch of the Brain changes, and
 * nothing that chooses the teaching reads this: it is for the words on a page only.
 *
 * It can only hold a claim back, never give one: the level is never higher than the Brain's, and
 * a pattern of mistakes or a mix-up the Brain saw always stays. The one exception: answers to a
 * question that had a mistake (corrections.ts) are left out first, and the Brain's function is asked
 * about the rest; where only the mix-up it named was wrong, the mark stays and that name goes, both
 * as a sign of the mix-up and as a sign against it. Pure: no database.
 */
import {
  activity,
  classifyAnswers,
  nextStep,
  understandSkill,
  type HistoryAnswer,
  type Level,
} from "@/learning/brain";
import type { FractionsSkillBrain } from "@/learning/fractions-brain";
import { isOwn, type EvidenceClass } from "./classes";

/** The Brain's history carries each answer's row id (fractions-brain.ts LoadedAnswer). */
export const rowOf = (a: HistoryAnswer) => (a as { attemptId?: string }).attemptId ?? "";

const RANK: Level[] = ["not_enough_evidence", "getting_it", "can_do_alone", "remembers_it"];

/** The answers whose mark, and whose named mix-up, may not be used (child.ts unusableIn). */
export type Unusable = { mark: ReadonlySet<string>; mixUp: ReadonlySet<string> };

function without<S extends FractionsSkillBrain>(s: S, out: Unusable): S {
  const { history, familiar, now } = s.input;
  if (!history.answers.some((a) => out.mark.has(rowOf(a)) || out.mixUp.has(rowOf(a)))) return s;
  const stays = history.answers.map((a) => !out.mark.has(rowOf(a)));
  const answers = history.answers
    .filter((_, i) => stays[i])
    .map((a) => (out.mixUp.has(rowOf(a)) ? { ...a, misconception: null, couldShow: [] } : a));
  const input = {
    ...s.input,
    history: { ...history, answers },
    familiar: familiar.filter((_, i) => stays[i]),
  };
  const { evidence, understanding } = understandSkill(input.history, input.familiar, now);
  return {
    ...s,
    evidence,
    understanding,
    next: nextStep(activity(input.history), understanding, now),
    input,
  };
}

export function asWorded<S extends FractionsSkillBrain>(
  brain: S,
  hows: ReadonlyMap<string, EvidenceClass>,
  out: Unusable,
): S {
  const s = without(brain, out);
  const { history, familiar, now } = s.input;
  const uses = classifyAnswers(history, familiar);
  // Only what the Brain read as the child's own: what it already knows as "after teaching" stays so.
  const notOwn = history.answers.map(
    (a, i) => uses[i] === "independent" && !isOwn(hows.get(rowOf(a)) ?? "not_known"),
  );
  if (!notOwn.includes(true)) return s;
  const seen = familiar.map((f, i) => f || notOwn[i]);
  const again = understandSkill(history, seen, now);
  const higher = RANK.indexOf(again.understanding.level) > RANK.indexOf(s.understanding.level);
  const understanding = {
    ...(higher ? s.understanding : again.understanding),
    pattern: s.understanding.pattern,
  };
  return {
    ...s,
    evidence: { ...again.evidence, mixUps: s.evidence.mixUps },
    understanding,
    // As the Brain itself reads it: from the evidence, not from all the child did.
    next: nextStep(activity(history), understanding, now),
    input: { ...s.input, familiar: seen },
  };
}
