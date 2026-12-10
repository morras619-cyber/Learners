/**
 * PHASE 3, system side: judging a round of confirmation questions by the PATTERN of answers.
 * Simulation only. The frozen model (dx/system/model.ts) is unchanged and still used for the
 * "frozen" judge, so the two can be compared on the same runs.
 *
 * Pattern judge (the change):
 *   - "likely" needs predicted answers on at least `confirmations` different question structures,
 *     and the chance that GUESSING explains all of them (guessing.ts: a consistent habit or mixed
 *     habits, whichever is larger) at most PATTERN_BAR (1 in 400);
 *   - a right answer counts against the mix-up when a guess rarely gives the RIGHT answer (the
 *     frozen model used the chance of the PREDICTED answer as a stand-in);
 *   - as before: at least one match on a question with almost no words, and the control question
 *     (where there is one) answered right;
 *   - after a "likely", a re-check keeps it only if the predicted answers that day are still a
 *     pattern guessing rarely gives.
 * Every value is a DESIGN CHOICE for the founder's review, not a finding.
 */
import {
  judgeRound,
  recheckRound,
  type CodeState,
  type DxRules,
  type ProbeResult,
} from "../../dx/system/model";
import { guessProfile, patternGuessChance } from "./guessing";
import type { Question } from "./questions";

export type Judge = "frozen" | "pattern";

/** The pattern judge's bar: guessing may explain the whole pattern at most this often. Set to
 * the frozen rules' effective bar (two independent confirmations, each a guess gives at most 1
 * time in 20: 1/20 x 1/20 = 1 in 400), so the pattern judge is no looser than the frozen one.
 * A first try with 1 in 20 gave a false diagnosis (a guesser: one copied number plus a 1-in-24
 * lucky order). */
export const PATTERN_BAR = 0.0025;

export function rightIsTelling(q: Question): boolean {
  const p = guessProfile({ ...q, isPredicted: q.isRight });
  return patternGuessChance([p]).chance <= 0.05;
}

export function judge3(
  s: CodeState,
  qs: Question[],
  results: ProbeResult[],
  day: number,
  rules: DxRules,
  how: Judge,
) {
  if (how === "frozen") return judgeRound(s, results, day, rules);
  s.rounds++;
  s.probes.push(...results);
  const pairs = qs.map((q, i) => ({ q, r: results[i] }));
  const sens = pairs.filter((x) => x.r.role === "sensitive");
  const control = pairs.find((x) => x.r.role === "control");
  const predicted = sens.filter((x) => x.r.result === "predicted");
  const structures = new Set(predicted.map((x) => x.r.structure));
  const pattern = patternGuessChance(predicted.map((x) => guessProfile(x.q)));
  const right = sens.filter((x) => x.r.result === "right" && rightIsTelling(x.q)).length;
  const bareMatch = predicted.some((x) => !x.r.story);
  const controlOk = !control || control.r.result === "right";
  const summary = results
    .map(
      (r) =>
        `${r.structure}${r.role === "control" ? " (control)" : ""}: ${r.result.replace("_", " ")}${r.raw !== null ? ` "${r.raw}"` : ""}`,
    )
    .join("; ");
  s.trace.push(`day ${day}: confirmation round ${s.rounds}: ${summary}`);
  const guessRuledOut = structures.size >= rules.confirmations && pattern.chance <= PATTERN_BAR;
  s.alternatives = [
    {
      name: "guessing",
      status: guessRuledOut ? "ruled_out" : "not_ruled_out",
      why: predicted.length
        ? `chance guessing gives all ${predicted.length} predicted answers about ${pattern.chance.toPrecision(2)} (most likely way: ${pattern.worst})`
        : "no predicted answers",
    },
    {
      name: "a slip",
      status: predicted.length >= 2 ? "ruled_out" : "not_ruled_out",
      why: "a slip is unlikely to land exactly on the predicted answer on two different questions",
    },
    {
      name: "reading the question",
      status: bareMatch ? "ruled_out" : predicted.length ? "not_ruled_out" : "not_checked",
      why: bareMatch
        ? "matched on a question with almost no words"
        : "matches only on word problems",
    },
    {
      name: "not knowing the skill at all",
      status: control ? (controlOk ? "ruled_out" : "not_ruled_out") : "not_checked",
      why: control
        ? `control question (the mix-up gives the right answer): ${control.r.result.replace("_", " ")}`
        : "no control question for this mix-up",
    },
    {
      name: "another mix-up",
      status: "not_checked",
      why: "predictions of other mix-ups are not compared (later priority)",
    },
  ];
  if (guessRuledOut && right === 0 && bareMatch && controlOk) {
    s.outcome = "likely";
    s.trace.push(
      `day ${day}: LIKELY: predicted answers on ${structures.size} structures; guessing explains them with chance about ${pattern.chance.toPrecision(2)}; none right`,
    );
    return;
  }
  if (right >= rules.rightToClear && predicted.length === 0) {
    s.outcome = "observed";
    s.rounds = 0;
    s.observations = [];
    s.trace.push(
      `day ${day}: not supported: ${right} confirmation questions right, none predicted (kept as an observation)`,
    );
    return;
  }
  s.outcome = "insufficient";
  const reasons: string[] = [];
  if (structures.size < rules.confirmations)
    reasons.push(`${structures.size} structure(s) matched`);
  else if (pattern.chance > PATTERN_BAR)
    reasons.push(`guessing could explain the pattern (about ${pattern.chance.toPrecision(2)})`);
  if (right) reasons.push(`${right} right`);
  if (!controlOk) reasons.push(`control ${control!.r.result.replace("_", " ")}`);
  if (!bareMatch && predicted.length) reasons.push("matches only on word problems");
  s.trace.push(`day ${day}: insufficient evidence (${reasons.join(", ")})`);
}

export function recheck3(
  s: CodeState,
  qs: Question[],
  results: ProbeResult[],
  day: number,
  reason: string,
  rules: DxRules,
  how: Judge,
) {
  if (how === "frozen") return recheckRound(s, results, day, reason, rules);
  s.probes.push(...results);
  const pairs = qs.map((q, i) => ({ q, r: results[i] }));
  const sens = pairs.filter((x) => x.r.role === "sensitive");
  const predicted = sens.filter((x) => x.r.result === "predicted");
  const pattern = patternGuessChance(predicted.map((x) => guessProfile(x.q)));
  const right = sens.filter((x) => x.r.result === "right").length;
  s.trace.push(
    `day ${day}: re-check (${reason}): ${right} right, ${predicted.length} predicted (guessing would explain them with chance about ${predicted.length ? pattern.chance.toPrecision(2) : "-"})`,
  );
  if (predicted.length && pattern.chance <= rules.strongGuess) return;
  s.rounds = 0;
  s.observations = [];
  if (right >= rules.rightToClear) {
    s.outcome = "observed";
    s.trace.push(`day ${day}: no longer seen: kept only as an observation in the record`);
  } else {
    s.outcome = "insufficient";
    s.trace.push(
      `day ${day}: the mix-up no longer shows clearly, and the skill is not shown either: we don't know yet`,
    );
  }
}
