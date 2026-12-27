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
 * about the rest. Pure: no database.
 */
import {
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

function without<S extends FractionsSkillBrain>(s: S, withdrawn: ReadonlySet<string>): S {
  const { history, familiar, now } = s.input;
  const stays = history.answers.map((a) => !withdrawn.has(rowOf(a)));
  if (!stays.includes(false)) return s;
  const answers = history.answers.filter((_, i) => stays[i]);
  const input = {
    ...s.input,
    history: { ...history, answers },
    familiar: familiar.filter((_, i) => stays[i]),
  };
  const { evidence, understanding } = understandSkill(input.history, input.familiar, now);
  return { ...s, evidence, understanding, next: nextStep(s.activity, understanding, now), input };
}

export function asWorded<S extends FractionsSkillBrain>(
  brain: S,
  hows: ReadonlyMap<string, EvidenceClass>,
  withdrawn: ReadonlySet<string>,
): S {
  const s = without(brain, withdrawn);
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
    next: nextStep(s.activity, understanding, now),
    input: { ...s.input, familiar: seen },
  };
}
