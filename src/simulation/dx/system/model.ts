/**
 * DIAGNOSTIC ACCURACY INVESTIGATION (DX), system side: the FOUR-OUTCOME evidence model
 * (founder, 10 December 2026), for simulation only. Not used by the app.
 *
 * Diagnosis as ELIMINATION: an answer is an observation; a conclusion needs independent evidence
 * AND the competing explanations investigated. Every state change writes a line to the trace, so
 * each conclusion can be traced back to the answers behind it.
 *
 *   none                 no answer has shown this mix-up
 *   observed             at least one answer matched it (an observation, not a conclusion)
 *   worth_investigating  a typed answer matched it, or taps on two different question kinds did:
 *                        confirmation questions are asked
 *   likely               two or more typed confirmations, on different structures with new numbers,
 *                        that a guess is unlikely to produce; none of those questions answered
 *                        right; guessing, a slip and reading ruled out; the control (where there
 *                        is one) right
 *   insufficient         investigated, but the evidence does not separate the mix-up from the
 *                        other explanations ("we don't know yet")
 *
 * Yes/no answers never trigger an investigation alone and never count as a confirmation.
 */
import type { Probe } from "./probes";

export type Outcome = "none" | "observed" | "worth_investigating" | "likely" | "insufficient";
export const OUTCOMES: Outcome[] = [
  "none",
  "observed",
  "worth_investigating",
  "likely",
  "insufficient",
];

export type DxRules = {
  /** Confirmations needed on different structures, each with guess chance at most `strongGuess`. */
  confirmations: number;
  strongGuess: number;
  /** Tap observations (not yes/no) on different question kinds that start an investigation. */
  tapsToInvestigate: number;
  /** Rounds of confirmation questions before staying "insufficient" (ask more only while it can
   * still resolve). */
  maxRounds: number;
  /** One more round (up to `maxRoundsWithNewEvidence`) when a NEW typed answer matches later. */
  maxRoundsWithNewEvidence: number;
  /** Whether a right answer on a question a guess gets right half the time counts against. */
  weakCountsAgainst: boolean;
  /** After a "likely": right answers on sensitive questions (and no predicted ones) that end it. */
  rightToClear: number;
};

/** The proposed rules (V2). Each value is a DESIGN CHOICE to review, not a finding. */
export const DX_MODEL: DxRules = {
  confirmations: 2,
  strongGuess: 0.05,
  tapsToInvestigate: 2,
  maxRounds: 2,
  maxRoundsWithNewEvidence: 3,
  weakCountsAgainst: false,
  rightToClear: 2,
};

/** Variants compared in the report (the false-positive / false-negative trade-off). */
export const RULE_VARIANTS: { name: string; why: string; rules: DxRules }[] = [
  {
    name: "V2 proposed",
    why: "two independent typed confirmations; a 50/50 question neither confirms nor counts against; one more round on new typed evidence",
    rules: DX_MODEL,
  },
  {
    name: "V1 first draft",
    why: "as V2, but any right answer counts against and no extra round",
    rules: { ...DX_MODEL, weakCountsAgainst: true, maxRoundsWithNewEvidence: 2 },
  },
  {
    name: "V2 one confirmation",
    why: "a single typed confirmation is enough",
    rules: { ...DX_MODEL, confirmations: 1 },
  },
  {
    name: "V2 three confirmations",
    why: "three independent typed confirmations",
    rules: { ...DX_MODEL, confirmations: 3 },
  },
  {
    name: "V2 one round only",
    why: "no second round of questions",
    rules: { ...DX_MODEL, maxRounds: 1, maxRoundsWithNewEvidence: 1 },
  },
  {
    name: "V2 guess-collisions count",
    why: "a match a simple guess could give counts as a confirmation",
    rules: { ...DX_MODEL, strongGuess: 1 },
  },
];

export type CalendarObservation = {
  day: number;
  itemId: string;
  format: "typed" | "tap" | "yesno";
  familiar: boolean;
};

export type ProbeResult = {
  day: number;
  structure: string;
  role: Probe["role"];
  story: boolean;
  guessChance: number;
  collidesWith: string | null;
  result: "predicted" | "right" | "other_wrong" | "not_sure";
  raw: string | null;
};

export type Alternative = {
  name: string;
  status: "ruled_out" | "not_ruled_out" | "not_checked";
  why: string;
};

export type CodeState = {
  code: string;
  outcome: Outcome;
  rounds: number;
  observations: CalendarObservation[];
  probes: ProbeResult[];
  alternatives: Alternative[];
  trace: string[];
};

export function newCodeState(code: string): CodeState {
  return {
    code,
    outcome: "none",
    rounds: 0,
    observations: [],
    probes: [],
    alternatives: [],
    trace: [],
  };
}

export function markProbe(p: Probe, raw: string | null, day: number): ProbeResult {
  const result =
    raw === null
      ? "not_sure"
      : p.isPredicted(raw) && p.role === "sensitive"
        ? "predicted"
        : p.isRight(raw)
          ? "right"
          : "other_wrong";
  return {
    day,
    structure: p.structure,
    role: p.role,
    story: p.category === "application" || /[A-Z][a-z]+ (has|walked)|A shirt/.test(p.view.prompt),
    guessChance: p.guessChance,
    collidesWith: p.collidesWith,
    result,
    raw,
  };
}

/** Add today's calendar answers that showed this mix-up (independent, not seen before). */
export function observe(s: CodeState, obs: CalendarObservation[]) {
  if (!obs.length) return;
  s.observations.push(...obs);
  const desc = obs.map((o) => `${o.itemId.split(":")[2]} (${o.format})`).join(", ");
  if (s.outcome === "none") {
    s.outcome = "observed";
    s.trace.push(`day ${obs[0].day}: observed in ${desc}`);
  } else s.trace.push(`day ${obs[0].day}: seen again in ${desc}`);
}

/** Should confirmation questions be asked now? */
export function shouldInvestigate(
  s: CodeState,
  hasProbes: boolean,
  rules: DxRules = DX_MODEL,
): boolean {
  if (s.outcome === "likely") return false;
  const typed = s.observations.filter((o) => o.format === "typed");
  const tapKinds = new Set(s.observations.filter((o) => o.format === "tap").map((o) => o.itemId));
  const yesno = s.observations.filter((o) => o.format === "yesno").length;
  const trigger =
    typed.length >= 1 ||
    (tapKinds.size >= 1 && tapKinds.size + Math.min(yesno, 1) >= rules.tapsToInvestigate);
  if (!trigger) return false;
  if (s.outcome === "observed") {
    s.outcome = "worth_investigating";
    s.trace.push(
      typed.length
        ? `worth investigating: a typed answer matched (${typed.map((o) => o.itemId.split(":")[2]).join(", ")})`
        : `worth investigating: taps on ${tapKinds.size} question kinds${yesno ? " and a yes/no" : ""} matched`,
    );
  }
  if (!hasProbes) {
    if (!s.trace.some((t) => t.includes("no confirmation question")))
      s.trace.push("no confirmation question exists for this mix-up yet: cannot go further");
    return false;
  }
  if (s.rounds < rules.maxRounds) return true;
  // Ask again only if a new typed answer matched since the last round (it may now resolve).
  const lastRoundDay = s.probes.length ? s.probes[s.probes.length - 1].day : -1;
  const newTyped = typed.some((o) => o.day > lastRoundDay);
  return newTyped && s.rounds < rules.maxRoundsWithNewEvidence;
}

/** Judge one round of confirmation questions. */
export function judgeRound(
  s: CodeState,
  results: ProbeResult[],
  day: number,
  rules: DxRules = DX_MODEL,
) {
  s.rounds++;
  s.probes.push(...results);
  const sens = results.filter((r) => r.role === "sensitive");
  const control = results.find((r) => r.role === "control");
  const strong = sens.filter((r) => r.result === "predicted" && r.guessChance <= rules.strongGuess);
  const weak = sens.filter((r) => r.result === "predicted" && r.guessChance > rules.strongGuess);
  // A right answer counts against only on questions a guess rarely gets right (unless the rules
  // say every right answer counts).
  const right = sens.filter(
    (r) => r.result === "right" && (rules.weakCountsAgainst || r.guessChance <= rules.strongGuess),
  ).length;
  const strongStructures = new Set(strong.map((r) => r.structure));
  const bareMatch = [...strong, ...weak].some((r) => !r.story);
  const summary = results
    .map(
      (r) =>
        `${r.structure}${r.role === "control" ? " (control)" : ""}: ${r.result.replace("_", " ")}${r.raw !== null ? ` "${r.raw}"` : ""}`,
    )
    .join("; ");
  s.trace.push(`day ${day}: confirmation round ${s.rounds}: ${summary}`);

  const guessChance = strong.reduce((p, r) => p * r.guessChance, 1);
  s.alternatives = [
    {
      name: "guessing",
      status: strongStructures.size >= rules.confirmations ? "ruled_out" : "not_ruled_out",
      why:
        strongStructures.size >= rules.confirmations
          ? `chance a guess gives all ${strong.length} predictions about ${guessChance.toPrecision(1)}`
          : weak.length
            ? `matches only where a guess could give the same answer (${weak.map((w) => w.collidesWith).join(", ")})`
            : "fewer than two predictions a guess is unlikely to give",
    },
    {
      name: "a slip",
      status: strong.length + weak.length >= 2 ? "ruled_out" : "not_ruled_out",
      why: "a slip is unlikely to land exactly on the predicted answer on two different questions",
    },
    {
      name: "reading the question",
      status: bareMatch
        ? "ruled_out"
        : strong.length + weak.length
          ? "not_ruled_out"
          : "not_checked",
      why: bareMatch
        ? "matched on a question with almost no words"
        : "matches only on word problems",
    },
    {
      name: "not knowing the skill at all",
      status: control
        ? control.result === "right"
          ? "ruled_out"
          : "not_ruled_out"
        : "not_checked",
      why: control
        ? `control question (the mix-up gives the right answer): ${control.result.replace("_", " ")}`
        : "no control question for this mix-up",
    },
    {
      name: "another mix-up",
      status: "not_checked",
      why: "predictions of other mix-ups are not compared (open question)",
    },
  ];

  const controlOk = !control || control.result === "right";
  if (strongStructures.size >= rules.confirmations && right === 0 && bareMatch && controlOk) {
    s.outcome = "likely";
    s.trace.push(
      `day ${day}: LIKELY: ${strongStructures.size} independent typed confirmations, none right; guessing, a slip and reading ruled out`,
    );
    return;
  }
  if (right >= rules.rightToClear && strong.length + weak.length === 0) {
    s.outcome = "observed";
    s.rounds = 0;
    s.observations = [];
    s.trace.push(
      `day ${day}: not supported: ${right} confirmation questions right, none predicted (kept as an observation; only new answers can reopen it)`,
    );
    return;
  }
  s.outcome = "insufficient";
  const reasons: string[] = [];
  if (strongStructures.size < rules.confirmations)
    reasons.push(`${strongStructures.size} independent confirmation(s)`);
  if (right) reasons.push(`${right} right`);
  if (!controlOk) reasons.push(`control ${control!.result.replace("_", " ")}`);
  if (weak.length) reasons.push(`${weak.length} match(es) a guess could give`);
  s.trace.push(`day ${day}: insufficient evidence (${reasons.join(", ")})`);
}

/** After a "likely": a re-check round (after help, or on a re-check day). A predicted answer a
 * guess rarely gives keeps the conclusion; with none, it no longer stands: "no longer seen" if the
 * learner now answers right, otherwise "we don't know yet". */
export function recheckRound(
  s: CodeState,
  results: ProbeResult[],
  day: number,
  reason: string,
  rules: DxRules = DX_MODEL,
) {
  s.probes.push(...results);
  const sens = results.filter((r) => r.role === "sensitive");
  const strong = sens.filter(
    (r) => r.result === "predicted" && r.guessChance <= rules.strongGuess,
  ).length;
  const right = sens.filter((r) => r.result === "right").length;
  s.trace.push(
    `day ${day}: re-check (${reason}): ${right} right, ${strong} predicted that a guess rarely gives`,
  );
  if (strong > 0) return;
  s.rounds = 0;
  s.observations = [];
  if (right >= rules.rightToClear) {
    s.outcome = "observed";
    s.trace.push(`day ${day}: no longer seen: kept only as an observation in the record`);
  } else {
    s.outcome = "insufficient";
    s.trace.push(
      `day ${day}: the mix-up no longer shows, but the skill is not shown either: we don't know yet`,
    );
  }
}
