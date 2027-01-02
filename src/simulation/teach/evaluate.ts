/**
 * T2 evaluation: the teaching engine against the baseline, per response type, judged against
 * each made-up learner's hidden TRUTH (learner.ts), which neither engine sees.
 * Internal development and testing only.
 */
import { TeachLearner, type Response, type TeachProfile } from "./learner";
import { baseline, teach, type BaselineResult, type TeachResult } from "./engine";
import { teachV3 } from "./engine-v3";
import { teachV4, type V4Rules } from "./engine-v4";

export type EngineChoice = { version: 2 | 3 | 4; window?: number; rules?: V4Rules };

/** Every "can do it alone" decision an engine made (first, and again after re-teaching), read
 * from its own step log, so all versions are counted the same way. */
export function decisionDays(e: TeachResult): number[] {
  return e.steps
    .filter((s) => s.what.startsWith("verified alone") || / verified$/.test(s.what))
    .map((s) => s.day);
}

export type Outcome = {
  id: string;
  seed: number;
  response: Response;
  code: string;
  engine: TeachResult;
  base: BaselineResult;
  truth: {
    /** Engine: really understood alone on the day it was verified. */
    engineVerifiedTrue: boolean | null;
    /** Baseline: same. */
    baseVerifiedTrue: boolean | null;
    /** Understands alone a week after the engine's last teaching (no more teaching). */
    engineWeekAfter: boolean;
    baseWeekAfter: boolean;
    /** Engine later checks: was each "shown" true at that day? */
    engineLaterTrue: boolean[];
    /** Every "can do it alone" decision, judged on its day. */
    decisionsTrue: boolean[];
    /** At referral, could the learner do it alone? (A referral is fitting when it could not.) */
    referredWhileNotUnderstanding: boolean | null;
  };
};

export function runOne(
  p: TeachProfile,
  seed: number,
  choice: EngineChoice = { version: 2 },
): Outcome {
  const le = new TeachLearner(p, seed);
  const engine =
    choice.version === 4
      ? teachV4(p.id, p.code, le, { window: choice.window, rules: choice.rules })
      : choice.version === 3
        ? teachV3(p.id, p.code, le, { window: choice.window })
        : teach(p.id, p.code, le);
  const lb = new TeachLearner(p, seed);
  const base = baseline(p.id, p.code, lb);
  return {
    id: p.id,
    seed,
    response: p.response,
    code: p.code,
    engine,
    base,
    truth: {
      engineVerifiedTrue:
        engine.verifiedDay === null ? null : le.understandsAlone(engine.verifiedDay),
      baseVerifiedTrue: base.verifiedDay === null ? null : lb.understandsAlone(base.verifiedDay),
      engineWeekAfter: le.wouldRemember(engine.lastTeachingDay, 7),
      baseWeekAfter: lb.wouldRemember(base.lastTeachingDay, 7),
      engineLaterTrue: engine.laterChecks.map((c) => le.understandsAlone(c.day)),
      decisionsTrue: decisionDays(engine).map((d) => le.understandsAlone(d)),
      referredWhileNotUnderstanding: engine.referred
        ? !le.understandsAlone(engine.referred.day)
        : null,
    },
  };
}

export type Tally = {
  n: number;
  engineVerified: number;
  baseVerified: number;
  engineWrongUnderstood: number;
  baseWrongUnderstood: number;
  engineWeekAfter: number;
  baseWeekAfter: number;
  engineRetainedShown: number;
  engineWrongRetained: number;
  engineRetaught: number;
  referred: number;
  referredFitting: number;
  /** Not referred, yet not understanding alone a week after teaching ended. */
  missedReferral: number;
  copyingNoticed: number;
  /** Every "can do it alone" decision, and how many were wrong on their day. */
  decisions: number;
  wrongDecisions: number;
  /** Explanation B credited, and credited for an "after another" learner (B truly the cause). */
  bCredited: number;
  bCreditedTrue: number;
  /** Later checks where the learner had truly forgotten, and of those, found forgotten. */
  laterTrulyForgotten: number;
  laterForgottenFound: number;
  /** Version 3: window over, still improving, not yet confirmed. */
  notYetConfirmed: number;
  /** Not yet confirmed, and truly could not do it alone (a fair "not yet"). */
  notYetTrue: number;
  workedA: number;
  workedB: number;
  workedPractice: number;
  engineQuestions: number;
  baseQuestions: number;
  engineDays: number;
  baseDays: number;
};

export function tally(xs: readonly Outcome[]): Tally {
  const t: Tally = {
    n: xs.length,
    engineVerified: 0,
    baseVerified: 0,
    engineWrongUnderstood: 0,
    baseWrongUnderstood: 0,
    engineWeekAfter: 0,
    baseWeekAfter: 0,
    engineRetainedShown: 0,
    engineWrongRetained: 0,
    engineRetaught: 0,
    referred: 0,
    referredFitting: 0,
    missedReferral: 0,
    copyingNoticed: 0,
    decisions: 0,
    wrongDecisions: 0,
    bCredited: 0,
    bCreditedTrue: 0,
    laterTrulyForgotten: 0,
    laterForgottenFound: 0,
    notYetConfirmed: 0,
    notYetTrue: 0,
    workedA: 0,
    workedB: 0,
    workedPractice: 0,
    engineQuestions: 0,
    baseQuestions: 0,
    engineDays: 0,
    baseDays: 0,
  };
  for (const o of xs) {
    const e = o.engine;
    if (e.verifiedDay !== null) t.engineVerified++;
    if (o.base.verifiedDay !== null) t.baseVerified++;
    if (o.truth.engineVerifiedTrue === false) t.engineWrongUnderstood++;
    if (o.truth.baseVerifiedTrue === false) t.baseWrongUnderstood++;
    if (o.truth.engineWeekAfter) t.engineWeekAfter++;
    if (o.truth.baseWeekAfter) t.baseWeekAfter++;
    const lastShown = e.laterChecks.findLastIndex((c) => c.shown);
    if (lastShown >= 0) {
      t.engineRetainedShown++;
      if (!o.truth.engineLaterTrue[lastShown]) t.engineWrongRetained++;
    }
    if (e.retaught) t.engineRetaught++;
    if (e.referred) {
      t.referred++;
      if (o.truth.referredWhileNotUnderstanding) t.referredFitting++;
    } else if (!o.truth.engineWeekAfter && !e.notYetConfirmed) t.missedReferral++;
    if (e.copyingNoticed) t.copyingNoticed++;
    t.decisions += o.truth.decisionsTrue.length;
    t.wrongDecisions += o.truth.decisionsTrue.filter((x) => !x).length;
    if (e.worked === "B") {
      t.bCredited++;
      if (o.response === "after-another") t.bCreditedTrue++;
    }
    e.laterChecks.forEach((c, i) => {
      if (!o.truth.engineLaterTrue[i]) {
        t.laterTrulyForgotten++;
        if (!c.shown) t.laterForgottenFound++;
      }
    });
    if (e.notYetConfirmed) {
      t.notYetConfirmed++;
      if (!o.truth.engineWeekAfter) t.notYetTrue++;
    }
    if (e.worked === "A") t.workedA++;
    if (e.worked === "B") t.workedB++;
    if (e.worked === "practice") t.workedPractice++;
    t.engineQuestions += e.questions;
    t.baseQuestions += o.base.questions;
    t.engineDays += e.lastTeachingDay;
    t.baseDays += o.base.lastTeachingDay;
  }
  return t;
}
