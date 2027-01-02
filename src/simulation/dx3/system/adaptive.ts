/**
 * PHASE 3, PRIORITY 2 (Grade 6 fractions milestone), system side: ADAPTIVE FOLLOW-UP.
 * Simulation only. Not used by the app.
 *
 * The frozen system asked a fixed ROUND of 3-4 confirmation questions and judged each round on its
 * own, so evidence never added up: a child could show the mix-up on two questions on Monday and on
 * a third on Tuesday and still be "we don't know yet". Here:
 *
 *   1. EVIDENCE IS POOLED across rounds and days, for up to `evidenceDays` days (older answers are
 *      dropped: a child's thinking changes). It is cleared when the mix-up is no longer seen.
 *   2. ONE QUESTION STRUCTURE COUNTS ONCE. Repeated versions of the same kind of question (new
 *      numbers, same structure) decide only whether THAT structure shows the mix-up, by majority:
 *      it is a "hit" when predicted answers outnumber all other answers to it. So a conclusion
 *      never rests on asking the same kind of question again and again, and a single slip (one
 *      right or other wrong answer among predicted ones) is outvoted rather than fatal.
 *   3. A RIGHT ANSWER IS NOT IGNORED: any structure with a right answer a guess rarely gives must
 *      itself be a hit (by majority) before a conclusion; otherwise the system asks it again.
 *   4. The decision rule is the documented one (frozen per-question estimates for most mix-ups;
 *      the pattern judge for percentages, as approved provisionally on 10 December 2026), applied
 *      to the pooled hit structures.
 *   5. QUESTIONS ARE ASKED ONE AT A TIME. The next one is the question that best separates the
 *      explanations still open (the mix-up, understanding, each guess habit, mixed guessing,
 *      something else), favouring structures the decision still needs. Asking stops when:
 *      a conclusion is reached; a likely conclusion can no longer be reached today even if every
 *      remaining answer were predicted; the best question would tell us little; the child gave
 *      `maxUninformative` "not sure" or unrelated answers in a row (try another day); no question
 *      the decision still needs is likely to get an answer that moves it; or the question budget
 *      is spent.
 *
 * The explanation weights below are used ONLY to choose the next question and to stop, NEVER to
 * decide. Their numbers are DESIGN ASSUMPTIONS, not measurements of children, and no weight or
 * chance here is a real-world confidence level (founder, 10 December 2026).
 *
 * Boundary: the system side never imports the learner side.
 */
import type { DxRules, ProbeResult } from "../../dx/system/model";
import {
  guessProfile,
  habitOutcomes,
  HABITS,
  patternGuessChance,
  type GuessProfile,
} from "./guessing";
import { PATTERN_BAR, rightIsTelling, type Judge } from "./model3";
import { rivalsMatching } from "./rivals";
import type { Question } from "./questions";

export type AdaptiveRules = {
  /** Most confirmation questions about one mix-up on one day. */
  perCodePerDay: number;
  /** Most confirmation questions for one child on one day (all mix-ups together). */
  perDay: number;
  /** Most confirmation questions for one child over the whole 12-day calendar. */
  perRun: number;
  /** Answers older than this many days are dropped from the evidence. */
  evidenceDays: number;
  /** Most days on which one mix-up is investigated before it stays "we don't know yet" (a new
   * matching answer in practice reopens it). */
  maxAskDays: number;
  /** Stop for today after this many "not sure" or unrelated wrong answers in a row. */
  maxUninformative: number;
  /** Stop when no question the decision still needs has at least this chance (under the
   * selection assumptions) of an answer that moves the decision. */
  minChance: number;
  /** Priority 3 (optional): do not open a mix-up again on a later day when, under the selection
   * assumptions, the answers so far leave it less than this weight (they point to a different
   * difficulty). Only ever stops ASKING; it never draws or blocks a conclusion. */
  reopenBelow?: number;
  /** Priority 4 INVESTIGATION switch (default off; not proposed): do not open a mix-up while the
   * answers on its skill show varied wrong answers or mostly "not sure", unless a confirmation
   * answer has already shown the mix-up. */
  pauseOnPattern?: boolean;
  /** Safety rules (default on). Switchable ONLY to measure what they cost; never to be turned
   * off in a proposal. Help on a skill sets earlier answers aside: */
  clearOnHelp?: boolean;
  /** A conclusion needs the mix-up to show on the day it is drawn: */
  needShownToday?: boolean;
};

/** The proposed numbers. Each is a DESIGN CHOICE for review, not a finding (chosen from a small
 * sweep on the development sets, reported in p2-results.md section 7). The burden TARGET (founder,
 * 10 December 2026: 92 questions in one run is not acceptable): at most 8 confirmation questions
 * on any day, at most 30 over the 12-day calendar, and on average fewer than the frozen system
 * asked, with no loss of identification and no false diagnosis. */
export const ADAPTIVE: AdaptiveRules = {
  perCodePerDay: 5,
  perDay: 8,
  perRun: 30,
  evidenceDays: 7,
  maxAskDays: 3,
  maxUninformative: 3,
  minChance: 0.1,
  reopenBelow: 0.02,
};

export type Answered = { q: Question; r: ProbeResult };

type StructureTally = {
  structure: string;
  predicted: Answered[];
  rightTelling: number;
  rightOther: number;
  otherWrong: number;
  notSure: number;
};

export type Verdict = {
  conclusion: "likely" | "not_supported" | "insufficient";
  /** Structures that show the mix-up by majority. */
  hits: string[];
  /** Structures with a right answer a guess rarely gives that are not hits (ask again). */
  blocking: string[];
  /** Chance guessing explains the hit structures (for the record; NOT a confidence level). */
  chance: number;
  worst: string;
  bareMatch: boolean;
  controlExists: boolean;
  controlOk: boolean;
  /** Other mix-ups (outside the group sharing this evidence) that predict every answer
   * supporting this one: the questions cannot tell them apart, so no conclusion. */
  rivals: string[];
  /** Codes in the same group (sharing questions) that predict the same answers: they cannot be
   * told apart with these questions (recorded with any conclusion). */
  twins: string[];
  reasons: string[];
};

function telling(q: Question, how: Judge, rules: DxRules): boolean {
  if (how === "pattern") return rightIsTelling(q);
  return rules.weakCountsAgainst || q.guessChance <= rules.strongGuess;
}

function tally(evidence: Answered[], how: Judge, rules: DxRules): StructureTally[] {
  const by = new Map<string, StructureTally>();
  for (const a of evidence) {
    if (a.r.role !== "sensitive") continue;
    const t = by.get(a.r.structure) ?? {
      structure: a.r.structure,
      predicted: [],
      rightTelling: 0,
      rightOther: 0,
      otherWrong: 0,
      notSure: 0,
    };
    if (a.r.result === "predicted") t.predicted.push(a);
    else if (a.r.result === "right") {
      if (telling(a.q, how, rules)) t.rightTelling++;
      else t.rightOther++;
    } else if (a.r.result === "other_wrong") t.otherWrong++;
    else t.notSure++;
    by.set(a.r.structure, t);
  }
  return [...by.values()];
}

const against = (t: StructureTally) => t.rightTelling + t.rightOther + t.otherWrong;
const isHit = (t: StructureTally) => t.predicted.length > against(t);

/** The most cautious guess profile of one structure's predicted answers. */
function mergedProfile(t: StructureTally): GuessProfile {
  const ps = t.predicted.map((a) => guessProfile(a.q));
  return {
    byHabit: Object.fromEntries(
      HABITS.map((h) => [h, Math.max(...ps.map((p) => p.byHabit[h]))]),
    ) as GuessProfile["byHabit"],
    mixed: Math.max(...ps.map((p) => p.mixed)),
    floor: Math.max(...ps.map((p) => p.floor)),
    collides: [...new Set(ps.flatMap((p) => p.collides))],
  };
}

/** Judge the pooled evidence for one mix-up. `controlExists`: the bank has a control question. */
export function verdict(
  evidence: Answered[],
  how: Judge,
  rules: DxRules,
  controlExists: boolean,
  needShownToday = true,
  /** Codes sharing this evidence (the first is the one judged). */
  group: string[] = [],
): Verdict {
  const ts = tally(evidence, how, rules);
  const hits = ts.filter(isHit);
  const blocking = ts.filter((t) => t.rightTelling > 0 && !isHit(t)).map((t) => t.structure);
  let chance: number;
  let worst: string;
  let enough: boolean;
  if (how === "pattern") {
    const p = patternGuessChance(hits.map(mergedProfile));
    chance = p.chance;
    worst = p.worst;
    enough = hits.length >= rules.confirmations && chance <= PATTERN_BAR;
  } else {
    // Frozen per-question estimates: a structure is a strong confirmation when every predicted
    // answer to it is one a guess rarely gives.
    const strong = hits
      .map((t) => Math.max(...t.predicted.map((a) => a.q.guessChance)))
      .filter((g) => g <= rules.strongGuess);
    chance = strong.reduce((p, g) => p * g, 1);
    worst = "a lucky guess on each question";
    enough = strong.length >= rules.confirmations;
  }
  const bareMatch = hits.some((t) => t.predicted.some((a) => !a.r.story));
  const controls = evidence.filter((a) => a.r.role === "control");
  const controlRight = controls.filter((a) => a.r.result === "right").length;
  const controlOk =
    !controlExists || (controlRight > 0 && controlRight > controls.length - controlRight);
  const reasons: string[] = [];
  if (!enough)
    reasons.push(
      hits.length < rules.confirmations
        ? `${hits.length} question kind(s) show the mix-up`
        : `guessing could explain the pattern (about ${chance.toPrecision(2)})`,
    );
  if (blocking.length) reasons.push(`right answers on ${blocking.join(", ")} (to ask again)`);
  if (!bareMatch && hits.length) reasons.push("matches only on word problems");
  if (!controlOk)
    reasons.push(controls.length ? "control not answered right" : "control not asked yet");
  // Another mix-up: which mix-ups would have given EVERY predicted answer in the hit structures?
  const support = hits.flatMap((t) => t.predicted);
  const explainAll = support.length
    ? support
        .map((a) => rivalsMatching(a.q.view.prompt, a.r.raw ?? "", [a.q.code]))
        .reduce((xs, ys) => xs.filter((x) => ys.includes(x)))
    : [];
  const twins = explainAll.filter((c) => group.includes(c));
  const rivals = explainAll.filter((c) => !group.includes(c));
  if (rivals.length) reasons.push(`cannot tell it apart from ${rivals.join(", ")}`);
  const base = {
    rivals,
    twins,
    hits: hits.map((t) => t.structure),
    blocking,
    chance,
    worst,
    bareMatch,
    controlExists,
    controlOk,
    reasons,
  };
  // The mix-up must show on the day of the conclusion (pooled answers alone are not enough: the
  // child's thinking may have changed since).
  const today = Math.max(...evidence.map((a) => a.r.day));
  const showsToday = hits.some((t) => t.predicted.some((a) => a.r.day === today));
  if (needShownToday && !showsToday && hits.length)
    reasons.push("not shown on the day of the decision");
  if (
    enough &&
    (showsToday || !needShownToday) &&
    !blocking.length &&
    bareMatch &&
    controlOk &&
    !rivals.length
  )
    return { ...base, conclusion: "likely" };
  const predictedAny = ts.some((t) => t.predicted.length > 0);
  const rightTelling = ts.reduce((n, t) => n + t.rightTelling, 0);
  if (!predictedAny && rightTelling >= rules.rightToClear)
    return { ...base, conclusion: "not_supported" };
  return { ...base, conclusion: "insufficient" };
}

/** Could a "likely" still be reached with at most `budget` more questions, if every one of them
 * were answered as the mix-up predicts? (If not, more questions today cannot change the
 * conclusion to "likely".) */
export function reachable(
  evidence: Answered[],
  candidates: Question[],
  how: Judge,
  rules: DxRules,
  controlExists: boolean,
  budget: number,
  needShownToday = true,
  group: string[] = [],
): boolean {
  const extra: Answered[] = [];
  const today = evidence.length ? Math.max(...evidence.map((a) => a.r.day)) : 0;
  const add = (q: Question, n: number) => {
    for (let k = 0; k < n; k++)
      extra.push({
        q,
        r: {
          day: today,
          structure: q.structure,
          role: q.role,
          story: false,
          guessChance: q.guessChance,
          collidesWith: q.collidesWith,
          result: q.role === "control" ? "right" : "predicted",
          raw: q.role === "control" ? q.right : q.predicted,
        },
      });
  };
  let cost = 0;
  const now = verdict(evidence, how, rules, controlExists, needShownToday, group);
  if (now.conclusion === "likely") return true;
  if (!now.controlOk) {
    const c = candidates.find((q) => q.role === "control");
    if (!c) return false;
    const controls = evidence.filter((a) => a.r.role === "control");
    const wrong = controls.filter((a) => a.r.result !== "right").length;
    const right = controls.length - wrong;
    const need = Math.max(1, wrong - right + 1);
    add(c, need);
    cost += need;
  }
  // Open structures, cheapest first.
  const ts = tally(evidence, how, rules);
  const structures = [
    ...new Set(candidates.filter((q) => q.role === "sensitive").map((q) => q.structure)),
  ];
  const needs = structures
    .map((s) => {
      const t = ts.find((x) => x.structure === s);
      const need = t ? (isHit(t) ? 0 : against(t) - t.predicted.length + 1) : 1;
      return { s, need, q: candidates.find((q) => q.structure === s)! };
    })
    .filter((x) => x.need > 0)
    .sort((a, b) => a.need - b.need);
  for (const x of needs) {
    if (cost >= budget) break;
    if (cost + x.need > budget) continue;
    add(x.q, x.need);
    cost += x.need;
    if (
      verdict([...evidence, ...extra], how, rules, controlExists, needShownToday, group)
        .conclusion === "likely"
    )
      return true;
  }
  return (
    cost <= budget &&
    verdict([...evidence, ...extra], how, rules, controlExists, needShownToday, group)
      .conclusion === "likely"
  );
}

// ------------------------------------------------------------------ choosing the next question

type Cls = "predicted" | "right" | "other";
type Dist = Record<Cls, number>;
const H_FIXED = ["the mix-up", "understands", "something else"] as const;
type Hyp = (typeof H_FIXED)[number] | `habit:${(typeof HABITS)[number]}` | "mixed guessing";
export const HYPOTHESES: Hyp[] = [
  ...H_FIXED,
  ...HABITS.map((h) => `habit:${h}` as const),
  "mixed guessing",
];

/** Selection assumptions: how often each explanation gives each kind of answer. NOT used to
 * decide anything. */
const FIXED: Record<(typeof H_FIXED)[number], { sensitive: Dist; control: Dist }> = {
  "the mix-up": {
    // A child who holds a mix-up still misreads or slips sometimes.
    sensitive: { predicted: 0.7, right: 0.1, other: 0.2 },
    control: { predicted: 0, right: 0.85, other: 0.15 },
  },
  understands: {
    sensitive: { predicted: 0.03, right: 0.85, other: 0.12 },
    control: { predicted: 0, right: 0.85, other: 0.15 },
  },
  "something else": {
    sensitive: { predicted: 0.05, right: 0.1, other: 0.85 },
    control: { predicted: 0, right: 0.1, other: 0.9 },
  },
};

const MIN = 0.02;
function norm(d: Dist): Dist {
  const p = Math.max(MIN, d.predicted);
  const r = Math.max(MIN, d.right);
  const o = Math.max(MIN, d.other);
  const s = p + r + o;
  return { predicted: p / s, right: r / s, other: o / s };
}

function habitDists(q: Question): { habits: Record<string, Dist>; mixed: Dist } {
  const outs = habitOutcomes(q);
  const floor = guessProfile(q).floor;
  const habits: Record<string, Dist> = {};
  const fitting: Dist[] = [];
  for (const h of HABITS) {
    const xs = outs[h];
    let d: Dist;
    if (!xs.length) d = { predicted: floor, right: floor, other: 1 - 2 * floor };
    else {
      const right = xs.filter((x) => q.isRight(x)).length / xs.length;
      const pred =
        q.role === "sensitive" ? xs.filter((x) => q.isPredicted(x)).length / xs.length : 0;
      d = { predicted: pred, right, other: 1 - pred - right };
      fitting.push(norm(d));
    }
    habits[h] = norm(d);
  }
  const mixed = fitting.length
    ? norm({
        predicted: fitting.reduce((s, d) => s + d.predicted, 0) / fitting.length,
        right: fitting.reduce((s, d) => s + d.right, 0) / fitting.length,
        other: fitting.reduce((s, d) => s + d.other, 0) / fitting.length,
      })
    : norm({ predicted: floor, right: floor, other: 1 - 2 * floor });
  return { habits, mixed };
}

function dist(q: Question, h: Hyp): Dist {
  const role = q.role === "control" ? "control" : "sensitive";
  if (h in FIXED) {
    const d = FIXED[h as keyof typeof FIXED][role];
    return role === "control" ? { ...norm(d), predicted: 0 } : norm(d);
  }
  const { habits, mixed } = habitDists(q);
  const d = h === "mixed guessing" ? mixed : habits[h.slice("habit:".length)];
  return d;
}

const clsOf = (r: ProbeResult): Cls =>
  r.result === "predicted" ? "predicted" : r.result === "right" ? "right" : "other";

/** Weights of the explanations after the evidence (equal to start with). */
export function weights(evidence: Answered[]): Record<Hyp, number> {
  // Equal starting weight for the four kinds of explanation (the mix-up, understanding, something
  // else, guessing); guessing's share is split among its habits. (Giving every habit a full share
  // made guessing 7 of 10 explanations, and one unrelated wrong answer then all but ruled out the
  // mix-up, so questioning stopped too early.)
  const guesses = HYPOTHESES.length - H_FIXED.length;
  const w = Object.fromEntries(
    HYPOTHESES.map((h) => [h, (H_FIXED as readonly string[]).includes(h) ? 0.25 : 0.25 / guesses]),
  ) as Record<Hyp, number>;
  for (const a of evidence) {
    // "Not sure" is weak evidence about any explanation (a guesser rarely says it, but neither
    // does a child who is sure of a mix-up); it is left out here and never counts in a decision.
    if (a.r.result === "not_sure") continue;
    for (const h of HYPOTHESES) w[h] *= Math.max(1e-6, dist(a.q, h)[clsOf(a.r)]);
    const s = HYPOTHESES.reduce((t, h) => t + w[h], 0);
    for (const h of HYPOTHESES) w[h] /= s;
  }
  return w;
}

const entropy = (ps: number[]) => -ps.reduce((s, p) => (p > 0 ? s + p * Math.log2(p) : s), 0);

/** How much one answer to `q` is expected to tell us about which explanation is right (bits). */
export function expectedGain(q: Question, w: Record<Hyp, number>): number {
  const before = entropy(HYPOTHESES.map((h) => w[h]));
  let after = 0;
  for (const c of ["predicted", "right", "other"] as Cls[]) {
    const joint = HYPOTHESES.map((h) => w[h] * dist(q, h)[c]);
    const pc = joint.reduce((s, x) => s + x, 0);
    if (pc <= 0) continue;
    after += pc * entropy(joint.map((x) => x / pc));
  }
  return before - after;
}

/** The chance, under the current weights, of each kind of answer to `q`. */
export function answerChances(q: Question, w: Record<Hyp, number>): Dist {
  const out: Dist = { predicted: 0, right: 0, other: 0 };
  for (const h of HYPOTHESES) {
    const d = dist(q, h);
    out.predicted += w[h] * d.predicted;
    out.right += w[h] * d.right;
    out.other += w[h] * d.other;
  }
  return out;
}

/** The next question. Only questions the DECISION RULE still needs are eligible: a question kind
 * not yet showing the mix-up (for the frozen rule, only kinds a guess rarely answers that way), a
 * kind with a right answer to settle, or the control while it is not yet right. Among them, the one
 * that best separates the explanations is asked. Returns null (stop) when none is left, or when
 * no eligible question is likely (at least `minChance`) to give an answer that moves the decision
 * either way (the answer the mix-up predicts or the right answer, together). */
export function chooseNext(
  evidence: Answered[],
  candidates: Question[],
  v: Verdict,
  how: Judge,
  rules: DxRules,
  minChance: number,
): { q: Question; gain: number; chance: number } | null {
  const asked = new Set(evidence.map((a) => a.q.view.prompt));
  const needed = (q: Question) =>
    q.role === "control"
      ? !v.controlOk
      : v.blocking.includes(q.structure) ||
        (!v.hits.includes(q.structure) &&
          (how === "pattern" || q.guessChance <= rules.strongGuess));
  const w = weights(evidence);
  // After an answer that settles nothing ("not sure", or a wrong answer the mix-up does not
  // predict) on a question kind today, try a different kind first: the wording or the format may
  // be the difficulty, not the idea.
  const lastDay = evidence.length ? evidence[evidence.length - 1].r.day : -1;
  const unsure = new Set(
    evidence
      .filter(
        (a) => a.r.day === lastDay && (a.r.result === "not_sure" || a.r.result === "other_wrong"),
      )
      .map((a) => a.r.structure),
  );
  const fresh = candidates.some(
    (q) => !asked.has(q.view.prompt) && needed(q) && !unsure.has(q.structure),
  );
  let best: { q: Question; gain: number; chance: number } | null = null;
  for (const q of candidates) {
    if (asked.has(q.view.prompt) || !needed(q)) continue;
    if (fresh && unsure.has(q.structure)) continue;
    const c = answerChances(q, w);
    const chance = q.role === "control" ? c.right : c.predicted + c.right;
    if (chance < minChance) continue;
    const gain = expectedGain(q, w);
    if (!best || gain > best.gain + 1e-9) best = { q, gain, chance };
  }
  return best;
}
