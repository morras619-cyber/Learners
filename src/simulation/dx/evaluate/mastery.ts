/**
 * DX: MASTERY AND UNCERTAINTY (simulation only). The 80% bar stays as it is (provisional, founder
 * 10 December 2026); this asks how sure a share of right answers can make us.
 *
 * Exact calculations (no random numbers): binomial chances and a uniform-prior Beta model for the
 * learner's true share of right answers. Uses only arithmetic: P(true share >= x | k of n right)
 * = P(Binomial(n + 1, x) <= k) under a uniform prior.
 */
import { dayTruth } from "../learner/dx-learner";
import type { DxRun } from "../run";

export const BAR = 0.8;

function choose(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}
export const binom = (n: number, k: number, p: number) =>
  choose(n, k) * p ** k * (1 - p) ** (n - k);
export const atLeast = (n: number, k: number, p: number) => {
  let s = 0;
  for (let i = k; i <= n; i++) s += binom(n, i, p);
  return s;
};
/** Chance the TRUE share is at least x, after k of n right (uniform prior). */
export function chanceAtLeast(k: number, n: number, x = BAR): number {
  let s = 0;
  for (let i = 0; i <= k; i++) s += binom(n + 1, i, x);
  return s;
}

/** A 90% range for the true share after k of n right (uniform prior; found by halving). */
export function range90(k: number, n: number): [number, number] {
  const solve = (target: number) => {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 50; i++) {
      const mid = (lo + hi) / 2;
      // chanceAtLeast falls as mid rises.
      if (chanceAtLeast(k, n, mid) > target) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  };
  return [solve(0.95), solve(0.05)];
}

export type Decision = "meets" | "not_yet" | "dont_know";

/** The proposed rule: decide only when the evidence is clear; ask more only while more answers
 * could still make it clear; never more than `cap`. */
export const SEQUENTIAL = { minAnswers: 6, cap: 18, sure: 0.9, unsure: 0.1 } as const;

export type SequentialRule = { minAnswers: number; cap: number; sure: number; unsure: number };

export function decide(
  k: number,
  n: number,
  rule: SequentialRule = SEQUENTIAL,
): Decision | "ask_more" {
  if (n < rule.minAnswers) return "ask_more";
  const c = chanceAtLeast(k, n);
  if (c >= rule.sure) return "meets";
  if (c <= rule.unsure) return "not_yet";
  if (n >= rule.cap) return "dont_know";
  const left = rule.cap - n;
  const best = chanceAtLeast(k + left, rule.cap);
  const worst = chanceAtLeast(k, rule.cap);
  // More answers cannot settle it either way: stop and say so.
  if (best < rule.sure && worst > rule.unsure) return "dont_know";
  return "ask_more";
}

export type Operating = {
  p: number;
  meets: number;
  notYet: number;
  dontKnow: number;
  questions: number;
};

/** Exact chances of each decision for a learner whose true share is p. */
export function sequentialOperating(p: number, rule: SequentialRule = SEQUENTIAL): Operating {
  let states = new Map<number, number>([[0, 1]]); // k -> probability, at n answers
  const out: Operating = { p, meets: 0, notYet: 0, dontKnow: 0, questions: 0 };
  for (let n = 0; n <= rule.cap; n++) {
    const next = new Map<number, number>();
    for (const [k, pr] of states) {
      const d = decide(k, n, rule);
      if (d !== "ask_more") {
        if (d === "meets") out.meets += pr;
        else if (d === "not_yet") out.notYet += pr;
        else out.dontKnow += pr;
        out.questions += pr * n;
        continue;
      }
      next.set(k + 1, (next.get(k + 1) ?? 0) + pr * p);
      next.set(k, (next.get(k) ?? 0) + pr * (1 - p));
    }
    states = next;
  }
  return out;
}

/** Today's fixed rule (10 or more of the last 12 right), as a comparison. */
export function fixedOperating(p: number, n = 12, k = 10): Operating {
  const meets = atLeast(n, k, p);
  return { p, meets, notYet: 1 - meets, dontKnow: 0, questions: n };
}

/** The four achievements (founder, 10 December 2026) and the calendar evidence each uses. */
export const ACHIEVEMENTS = [
  {
    id: "understands",
    label: "Understands",
    evidence: "independent conceptual and idea-check answers, days 0-4",
  },
  {
    id: "alone",
    label: "Can do it alone",
    evidence: "independent procedural answers without help, days 2-4",
  },
  {
    id: "apply",
    label: "Can apply it",
    evidence: "independent application (story) answers, days 0-4",
  },
  { id: "remembers", label: "Remembers it", evidence: "answers 8 days later (day 12)" },
] as const;
export type AchievementId = (typeof ACHIEVEMENTS)[number]["id"];

export type AchievementTally = {
  id: AchievementId;
  cases: number;
  answers: number[];
  meets: { right: number; wrong: number };
  notYet: { right: number; wrong: number };
  dontKnow: { truthYes: number; truthNo: number };
};

/** Decide each achievement per learner and skill from the calendar's independent answers, and
 * compare with the made-up learner's truth. */
export function achievements(runs: readonly DxRun[]): AchievementTally[] {
  const tallies = ACHIEVEMENTS.map((a): AchievementTally => ({
    id: a.id,
    cases: 0,
    answers: [],
    meets: { right: 0, wrong: 0 },
    notYet: { right: 0, wrong: 0 },
    dontKnow: { truthYes: 0, truthNo: 0 },
  }));
  for (const run of runs) {
    const p = run.profile;
    const d4 = run.days.find((d) => d.day === 4)!;
    const d12 = run.days.find((d) => d.day === 12)!;
    for (const s of run.system.skills) {
      const t4 = dayTruth(p, run.traits, s.skill, d4.held, d4.forgotten);
      const t12 = dayTruth(p, run.traits, s.skill, d12.held, d12.forgotten);
      const understands = t4.state === "understands" && !p.memoriser;
      const truth: Record<AchievementId, boolean> = {
        understands,
        alone: t4.capableAlone,
        apply: understands && p.dims.transfer !== "low" && !run.traits.wordingTrouble,
        remembers: t12.state === "understands" && !p.memoriser && !run.traits.needsHelp,
      };
      const ind = s.answers.filter((a) => a.activity !== "guided" && !a.familiar);
      const pick: Record<AchievementId, typeof ind> = {
        understands: ind.filter(
          (a) =>
            a.day <= 4 && (a.category === "conceptual" || a.category === "misconception_check"),
        ),
        alone: ind.filter((a) => a.day >= 2 && a.day <= 4 && a.category === "procedural"),
        apply: ind.filter((a) => a.day <= 4 && a.category === "application"),
        remembers: ind.filter((a) => a.day === 12),
      };
      for (const tl of tallies) {
        const xs = pick[tl.id];
        const k = xs.filter((a) => a.correct).length;
        const n = xs.length;
        tl.cases++;
        tl.answers.push(n);
        const c = n ? chanceAtLeast(k, n) : 0.5;
        const yes = truth[tl.id];
        if (n && c >= SEQUENTIAL.sure) {
          if (yes) tl.meets.right++;
          else tl.meets.wrong++;
        } else if (n && c <= SEQUENTIAL.unsure) {
          if (yes) tl.notYet.wrong++;
          else tl.notYet.right++;
        } else if (yes) tl.dontKnow.truthYes++;
        else tl.dontKnow.truthNo++;
      }
    }
  }
  return tallies;
}

const logFact = (n: number) => {
  let s = 0;
  for (let i = 2; i <= n; i++) s += Math.log(i);
  return s;
};
const logBeta = (a: number, b: number) => logFact(a - 1) + logFact(b - 1) - logFact(a + b - 1);

/** After k of n right: the chance that `more` further answers would settle it (sure or unsure
 * either way), using what the answers so far say about the learner (uniform prior). */
export function chanceMoreSettles(
  k: number,
  n: number,
  more: number,
  rule: SequentialRule = SEQUENTIAL,
): number {
  let s = 0;
  for (let j = 0; j <= more; j++) {
    const pj = Math.exp(
      Math.log(choose(more, j)) +
        logBeta(k + 1 + j, n - k + 1 + more - j) -
        logBeta(k + 1, n - k + 1),
    );
    const c = chanceAtLeast(k + j, n + more);
    if (c >= rule.sure || c <= rule.unsure) s += pj;
  }
  return s;
}

export const RULE_OPTIONS = [
  { name: "strict (90% sure either way)", rule: SEQUENTIAL },
  { name: "moderate (75% sure either way)", rule: { ...SEQUENTIAL, sure: 0.75, unsure: 0.25 } },
] as const;
