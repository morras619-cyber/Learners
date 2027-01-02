/**
 * MIF3.2: when Wraggies changes how it teaches (founder decisions, 21 December 2026).
 *
 *   "Investigate after one unsuccessful independent check. Two separate unsuccessful rounds
 *    should normally trigger an alternative. Change earlier if the child clearly remains
 *    confused."
 *
 * This is a WRAGGIES DESIGN DEFAULT, not a scientifically established rule (founder's words).
 * It is used only in the MIF3 demonstrations and their simulated journeys. Nothing in the app
 * reads it; the live teaching engine (src/learning/engine, v4.3) is unchanged and differs on
 * purpose: v4.3 teaches way A twice then way B, has no early change and no step back, and calls
 * a round "worked" at 3 of 4 right alone over 2 days. This default must not be described as
 * matching the engine; reconciling the two is an open question before any integration.
 *
 * Authority stays where it is:
 *   - The Brain decides what a child can do alone, remembers, or uses in a new setting. This
 *     module never awards a level. It only decides the next TEACHING step.
 *   - Only answers that are independent under the frozen rule (src/learning/independence.ts)
 *     count. A question the child has met before in this journey counts as familiar, so it is
 *     never independent. Guided answers inside teaching only tell us whether the child
 *     "clearly remains confused".
 *   - Nothing is concluded from one answer: a later check needs at least two independent
 *     answers before it can count either way.
 */
import { independence, type AnswerFacts } from "@/learning/independence";

export const RETEACH_DEFAULT = {
  version: "mif3-reteach-default-3",
  basis:
    "Wraggies design default (founder, 21 December 2026): not a scientifically established rule",
  /** Investigate (probe the prerequisite) after this many unsuccessful independent checks. */
  investigateAfterFailedChecks: 1,
  /** Normally move to an alternative after this many separate unsuccessful rounds. */
  alternativeAfterFailedRounds: 2,
  /** "Clearly remains confused": fewer than this share of guided checks right first time... */
  clearlyConfusedBelow: 0.5,
  /** ...and only when at least this many guided checks were asked (one slip is not confusion). */
  clearlyConfusedMinGuided: 3,
  /** A later check counts only with at least this many independent answers (proposal). */
  minIndependentAnswers: 2,
  /** ...and succeeds only when the independent right answers span at least this many FORMS
   *  (founder, 21 December 2026: one right multiple-choice answer, or right answers of one
   *  kind only, never establish understanding or resolve a difficulty). */
  minForms: 2,
  /** The step back is taught at most this many times before an adult is asked in. */
  stepBackRounds: 2,
  /** After this many later checks in a row with no independent evidence, ask an adult. */
  maxChecksWithoutEvidence: 3,
} as const;

/** One answer to a later check, with the facts the frozen independence rule reads. */
export type CheckAnswer = {
  /** Which question this was: a question met before in the journey counts as familiar. */
  questionKey: string;
  /** What the child had to do (for D1: "meaning", "count", "transfer", "ones", "tens"). Right
   *  answers must span RETEACH_DEFAULT.minForms forms before a check can succeed. */
  form: string;
  facts: AnswerFacts;
  right: boolean;
  mixUpShown: boolean;
};

/** One round: a teaching method, its guided checks, and the later check in another sitting. */
export type Round = {
  intervention: string;
  guided: { asked: number; rightFirstTime: number };
  laterCheck: CheckAnswer[];
  /** A short probe of the prerequisite, asked when Wraggies investigates (after this round's
   *  later check). Its answer stands until the next step back. */
  prerequisiteProbe?: { difficulty: string; gapShown: boolean; questionKeys: string[] };
};

/** The teaching available for one difficulty: methods in order, and the step back. */
export type TeachingPlan = {
  difficulty: string;
  methods: string[];
  stepBack: { prerequisite: string; intervention: string } | null;
};

export type Decision =
  | { kind: "teach"; intervention: string; reason: string }
  | { kind: "teach-again-new-example"; intervention: string; reason: string }
  | { kind: "investigate"; prerequisite: string; reason: string }
  | { kind: "alternative"; intervention: string; reason: string }
  | { kind: "step-back"; intervention: string; prerequisite: string; reason: string }
  | { kind: "return"; intervention: string; reason: string }
  | { kind: "recheck"; reason: string }
  | { kind: "brain-decides"; reason: string }
  | { kind: "call-adult"; tried: string[]; reason: string };

export type Outcome = "succeeded" | "unsuccessful" | "no-evidence";

/**
 * How a later check turned out, counting only independent answers. `seen` holds the questions
 * met earlier in the journey: those answers are familiar, so they never count.
 *   - unsuccessful: the mix-up showed, or at least two independent answers were wrong;
 *   - succeeded: every independent answer was right, and the answers span at least two forms;
 *   - no-evidence: fewer than two independent answers, a single slip with no mix-up, or right
 *     answers of one form only (unclear: ask more, different questions rather than guess).
 */
export function outcome(round: Round, seen: ReadonlySet<string> = new Set()): Outcome {
  const alone = round.laterCheck.filter(
    (a) =>
      independence({ ...a.facts, familiar: a.facts.familiar || seen.has(a.questionKey) })
        .independent,
  );
  if (alone.length < RETEACH_DEFAULT.minIndependentAnswers) return "no-evidence";
  if (alone.some((a) => a.mixUpShown) || alone.filter((a) => !a.right).length >= 2)
    return "unsuccessful";
  if (!alone.every((a) => a.right)) return "no-evidence";
  return new Set(alone.map((a) => a.form)).size >= RETEACH_DEFAULT.minForms
    ? "succeeded"
    : "no-evidence";
}

/** The outcome of every round, each judged against the questions met before it. */
export function outcomes(rounds: Round[]): Outcome[] {
  const seen = new Set<string>();
  return rounds.map((r) => {
    const result = outcome(r, seen);
    for (const a of r.laterCheck) seen.add(a.questionKey);
    for (const k of r.prerequisiteProbe?.questionKeys ?? []) seen.add(k);
    return result;
  });
}

const confused = (r: Round) =>
  r.guided.asked >= RETEACH_DEFAULT.clearlyConfusedMinGuided &&
  r.guided.rightFirstTime / r.guided.asked < RETEACH_DEFAULT.clearlyConfusedBelow;

const tried = (rounds: Round[]) => [...new Set(rounds.map((r) => r.intervention))];

/** The next teaching step after the rounds so far. Pure: no clock, no learner model. */
export function nextStep(plan: TeachingPlan, rounds: Round[]): Decision {
  const first = plan.methods[0];
  if (rounds.length === 0) return { kind: "teach", intervention: first, reason: "first teaching" };
  const results = outcomes(rounds);
  const last = rounds[rounds.length - 1];
  const result = results[results.length - 1];
  const back = plan.stepBack;

  if (result === "no-evidence") {
    let run = 0;
    for (let i = results.length - 1; i >= 0 && results[i] === "no-evidence"; i--) run++;
    if (run >= RETEACH_DEFAULT.maxChecksWithoutEvidence)
      return {
        kind: "call-adult",
        tried: tried(rounds),
        reason: `${run} later checks in a row gave no independent evidence (help, familiar questions or too few answers): a parent or teacher is asked in`,
      };
    return {
      kind: "recheck",
      reason:
        "the later check gave too few independent answers to say anything yet: ask again, with new questions, another day",
    };
  }

  const backIndexes = rounds.flatMap((r, i) =>
    back && r.intervention === back.intervention ? [i] : [],
  );
  if (back && last.intervention === back.intervention) {
    if (result === "succeeded")
      return {
        kind: "return",
        intervention: first,
        reason: `the prerequisite ${back.prerequisite} now holds; back to ${plan.difficulty}, starting again with the first way (${first})`,
      };
    const backFails = backIndexes.filter((i) => results[i] === "unsuccessful").length;
    if (backFails < RETEACH_DEFAULT.stepBackRounds)
      return {
        kind: "teach-again-new-example",
        intervention: back.intervention,
        reason: `the step back to ${back.prerequisite} did not hold yet: teach it once more with a new example`,
      };
    return {
      kind: "call-adult",
      tried: tried(rounds),
      reason: `the earlier skill ${back.prerequisite} did not hold after ${backFails} rounds: a parent or teacher is asked in, with what was tried`,
    };
  }

  if (result === "succeeded")
    return {
      kind: "brain-decides",
      reason:
        "the later check was right alone: teaching stops and the evidence goes to the Brain, which alone decides the level and schedules the memory and transfer checks",
    };

  // Unsuccessful. Investigate first: is an earlier skill missing? One probe is enough until
  // the next step back: its answer stands for the rounds that follow it.
  const since = (backIndexes.at(-1) ?? -1) + 1;
  const probe = rounds
    .slice(since)
    .map((r) => r.prerequisiteProbe)
    .filter((p) => p !== undefined)
    .at(-1);
  if (back && !probe)
    return {
      kind: "investigate",
      prerequisite: back.prerequisite,
      reason: `${RETEACH_DEFAULT.investigateAfterFailedChecks} unsuccessful check: first a short probe of ${back.prerequisite}`,
    };
  if (back && probe?.gapShown) {
    if (backIndexes.length > 0)
      return {
        kind: "call-adult",
        tried: tried(rounds),
        reason: `the probe shows ${back.prerequisite} is missing again after the step back: it did not stay secure, so a parent or teacher is asked in`,
      };
    return {
      kind: "step-back",
      intervention: back.intervention,
      prerequisite: back.prerequisite,
      reason: `investigated: the probe shows the earlier skill ${back.prerequisite} is not secure`,
    };
  }

  // Rounds since the return from a step back are counted afresh (open question for the founder).
  const sameMethod = rounds
    .slice(since)
    .filter(
      (r, i) => r.intervention === last.intervention && results[since + i] === "unsuccessful",
    ).length;
  const next = plan.methods[plan.methods.indexOf(last.intervention) + 1];
  const enough = sameMethod >= RETEACH_DEFAULT.alternativeAfterFailedRounds;
  if (enough || confused(last)) {
    if (next)
      return {
        kind: "alternative",
        intervention: next,
        reason: enough
          ? `${sameMethod} separate unsuccessful rounds with ${last.intervention}: a genuinely different way`
          : `the child clearly remained confused during ${last.intervention} (most guided checks wrong first time): change earlier`,
      };
    return {
      kind: "call-adult",
      tried: tried(rounds),
      reason:
        "every way has been tried without success and the probe found no missing earlier skill: a parent or teacher is asked in, with what was tried",
    };
  }
  const probeNote = back
    ? `the probe found ${back.prerequisite} secure`
    : "there is no earlier skill to check";
  return {
    kind: "teach-again-new-example",
    intervention: last.intervention,
    reason: `investigated after ${RETEACH_DEFAULT.investigateAfterFailedChecks} unsuccessful check: ${probeNote} and the child was not clearly confused, so the same way once more with a new example`,
  };
}
