/**
 * Runs the simulation: each made-up learner (part 1) answers the real Learners questions and is
 * judged by the real Learners rules (part 2). The evaluator (part 3) and report (part 4) read the
 * result. Deterministic: the same seeds give the same report.
 */
import { SimLearner, type Response } from "./learner/learner";
import { population } from "./learner/population";
import type { Profile } from "./learner/profile";
import {
  realBrain,
  runSystem,
  type BrainFn,
  type Respondent,
  type SystemRun,
} from "./sut/fractions";

/** Each learner is run with these question seeds (more runs = less luck in the results). */
export const RUN_SEEDS = [101, 202, 303] as const;

export type LearnerRun = {
  profile: Profile;
  seed: number;
  system: SystemRun;
  heldBeliefsAtEnd: string[];
};

export function respondentFor(learner: SimLearner): Respondent {
  return {
    answer: (view, ctx) => {
      const r: Response = learner.answer(view, ctx);
      return { raw: r.raw, tag: { why: r.why, belief: r.belief } };
    },
    sawAnswer: (view, raw) => learner.sawAnswer(view, raw),
    afterHelp: (skill) => learner.afterHelp(skill),
  };
}

export function runOne(profile: Profile, seed: number, brain: BrainFn = realBrain): LearnerRun {
  const learner = new SimLearner(profile);
  const system = runSystem(respondentFor(learner), seed, brain);
  return { profile, seed, system, heldBeliefsAtEnd: learner.heldBeliefs() };
}

export function runAll(
  brain: BrainFn = realBrain,
  profiles: Profile[] = population(),
): LearnerRun[] {
  return profiles.flatMap((p) => RUN_SEEDS.map((s) => runOne(p, s, brain)));
}
