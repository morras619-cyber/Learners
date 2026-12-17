/**
 * DIAGNOSTIC ACCURACY INVESTIGATION (DX): the runner. A SEPARATELY IDENTIFIED EVALUATION
 * REVISION: S1 is not changed and its results stand.
 *
 * 1. The S1 calendar runs UNCHANGED (the real Learners questions, marking, evidence rules and
 *    Learning Brain, via S1's runSystem). The learner is a DxLearner; with default traits it
 *    answers exactly as the S1 learner does, so the calendar answers equal S1's (tested).
 * 2. At the end of each calendar day the learner is copied ("forked"). The copy gives:
 *    - the day's ground truth (beliefs held, skills forgotten) for the day-by-day evaluation,
 *    - the answers to that day's confirmation questions (the copy answers them, so the calendar
 *      itself is never changed by them: a declared simplification).
 * 3. The DX evidence model (system side) sees only the calendar's marked answers and the typed
 *    confirmation answers, never the learner's reasons.
 */
import { misconceptionFindings, type EvidenceAttempt } from "@/diagnosis/evidence";
import type { Belief, Profile } from "../learner/profile";
import {
  CALENDAR,
  runSystem,
  type LoggedAnswer,
  type Respondent,
  type SystemRun,
} from "../sut/fractions";
import { DEFAULT_TRAITS, DxLearner, type DxTraits } from "./learner/dx-learner";
import {
  judgeRound,
  markProbe,
  newCodeState,
  observe,
  recheckRound,
  shouldInvestigate,
  type CalendarObservation,
  type CodeState,
  type DxRules,
  type Outcome,
} from "./system/model";
import { DX_MODEL } from "./system/model";
import { PROBED_CODES, probesFor } from "./system/probes";

export const DAYS = CALENDAR.map((c) => c.day);
const RETEST_DAYS = new Set(CALENDAR.filter((c) => c.activity === "retest").map((c) => c.day));

export type DayView = {
  day: number;
  /** Ground truth that day (evaluator only). */
  held: Belief[];
  forgotten: string[];
  /** Current Learners (R0): mix-ups at "likely" per skill (Learning Brain) and topic-wide
   * (Stage 22 rules over every counted answer so far). */
  r0Brain: string[];
  r0Topic: string[];
  /** Topic-wide, without answers to questions seen before (as the Brain treats them). */
  r0TopicNoFamiliar: string[];
  /** The DX model: outcome per code (only codes not "none"). */
  dx: Record<string, Outcome>;
  probesAsked: number;
};

export type DxRun = {
  profile: Profile;
  traits: DxTraits;
  seed: number;
  system: SystemRun;
  days: DayView[];
  codes: Record<string, CodeState>;
};

export function formatOf(a: LoggedAnswer): CalendarObservation["format"] {
  if (a.itemId.split(":")[2] === "claim") return "yesno";
  return a.multipleChoice ? "tap" : "typed";
}

function attempts(answers: LoggedAnswer[]): EvidenceAttempt[] {
  return answers
    .filter((a) => a.activity !== "guided")
    .map((a) => ({
      skillCode: a.skill,
      itemId: a.itemId,
      category: a.category,
      correct: a.correct,
      notSure: a.notSure,
      misconception: a.misconception,
      couldShow: a.couldShow,
      multipleChoice: a.multipleChoice,
      at: a.at,
    }));
}
const likelyCodes = (xs: { code: string; status: string }[]) =>
  [...new Set(xs.filter((x) => x.status === "likely").map((x) => x.code))].sort();

export type DxOptions = { probes?: boolean; rules?: DxRules };

/** The calendar part: the S1 calendar, unchanged, with a copy of the learner at each day's end. */
export type Calendar = {
  profile: Profile;
  traits: DxTraits;
  seed: number;
  system: SystemRun;
  forks: Map<number, DxLearner>;
};

export function runCalendar(
  profile: Profile,
  seed: number,
  traits: DxTraits = DEFAULT_TRAITS,
): Calendar {
  const learner = new DxLearner(profile, traits);
  const forks = new Map<number, DxLearner>();
  let current: number | null = null;
  const respondent: Respondent = {
    answer: (view, ctx) => {
      if (current !== null && ctx.day !== current) forks.set(current, learner.fork());
      current = ctx.day;
      const r = learner.answer(view, ctx);
      return { raw: r.raw, tag: { why: r.why, belief: r.belief } };
    },
    sawAnswer: (view, raw) => learner.sawAnswer(view, raw),
    afterHelp: (skill) => learner.afterHelp(skill),
  };
  const system = runSystem(respondent, seed);
  if (current !== null) forks.set(current, learner.fork());
  return { profile, traits, seed, system, forks };
}

export function runDx(
  profile: Profile,
  seed: number,
  traits: DxTraits = DEFAULT_TRAITS,
  opts: DxOptions = {},
): DxRun {
  return diagnose(runCalendar(profile, seed, traits), opts);
}

/** The DX evidence model over one calendar (the calendar is not changed: it can be reused). */
export function diagnose(cal: Calendar, opts: DxOptions = {}): DxRun {
  const { profile, traits, seed, system, forks } = cal;
  const rules = opts.rules ?? DX_MODEL;
  const all = system.skills.flatMap((s) => s.answers);
  const helped = new Set(system.skills.filter((s) => s.helpTries.length).map((s) => s.skill));
  const codes: Record<string, CodeState> = {};
  const state = (c: string) => (codes[c] ??= newCodeState(c));
  const days: DayView[] = [];

  for (const day of DAYS) {
    const fork = forks.get(day)!;
    const today = all.filter((a) => a.day === day);
    // Observations: independent answers (not "practise with hints", not a question seen before).
    const byCode = new Map<string, CalendarObservation[]>();
    for (const a of today) {
      if (!a.misconception || a.activity === "guided" || a.familiar) continue;
      const list = byCode.get(a.misconception) ?? [];
      list.push({ day, itemId: a.itemId, format: formatOf(a), familiar: a.familiar });
      byCode.set(a.misconception, list);
    }
    for (const [code, obs] of byCode) observe(state(code), obs);

    let asked = 0;
    if (opts.probes !== false) {
      for (const s of Object.values(codes)) {
        const hasProbes = PROBED_CODES.includes(s.code);
        const ask = () => {
          const ps = probesFor(
            s.code,
            hashOf(seed, profile.id, s.code, day, s.rounds, s.probes.length),
          );
          asked += ps.length;
          const copy = fork.fork();
          return ps.map((p) => {
            const r = copy.answer(p.view, {
              skill: p.skill,
              category: p.category,
              day,
              activity: "independent",
              hint: false,
              attempt: 0,
            });
            return markProbe(p, r.raw, day);
          });
        };
        if (s.outcome === "likely" && hasProbes) {
          const skill = probesFor(s.code, 0)[0].skill;
          const afterHelp = day === 1 && helped.has(skill);
          if (afterHelp || RETEST_DAYS.has(day))
            recheckRound(
              s,
              ask(),
              day,
              afterHelp ? "after help on this skill" : "re-check day",
              rules,
            );
          continue;
        }
        if (shouldInvestigate(s, hasProbes, rules)) judgeRound(s, ask(), day, rules);
      }
    }

    const upTo = all.filter((a) => a.day <= day);
    days.push({
      day,
      held: fork.heldBeliefs(),
      forgotten: fork.forgottenSkills(),
      r0Brain: likelyCodes(
        system.skills.flatMap((s) => s.snapshots.find((x) => x.day === day)?.mixUps ?? []),
      ),
      r0Topic: likelyCodes(misconceptionFindings(attempts(upTo))),
      r0TopicNoFamiliar: likelyCodes(
        misconceptionFindings(attempts(upTo.filter((a) => !a.familiar))),
      ),
      dx: Object.fromEntries(
        Object.values(codes)
          .filter((s) => s.outcome !== "none")
          .map((s) => [s.code, s.outcome]),
      ),
      probesAsked: asked,
    });
  }
  return { profile, traits, seed, system, days, codes };
}

function hashOf(...parts: (string | number)[]): number {
  let h = 2166136261;
  for (const ch of parts.join("#")) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}
