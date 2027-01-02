/**
 * The DEVELOPMENT population of taught learners (T1). The teaching engine may be tuned on these;
 * it is judged on the sealed hidden set (schema.ts), written by someone else.
 *
 * Every response type x every modelled mix-up x a spread of slips, guessing, steps and days.
 * Internal development and testing only. Made-up learners; no real child.
 */
import { hashSeed, simRng } from "../learner/rng";
import { RESPONSES, type TeachProfile } from "./learner";

export const DEV_CODES = [
  "ADDS_TOPS_AND_BOTTOMS",
  "WHOLE_NUMBER_THINKING",
  "OF_MULTIPLIES_BY_BOTTOM",
  "EQUIV_ADDS_SAME_NUMBER",
  "PERCENT_AS_PLAIN_NUMBER",
  "MIXED_SUBTRACTS_BACKWARDS",
] as const;

export const DEV_SEEDS = [11, 12, 13] as const;

export function devPopulation(): TeachProfile[] {
  const out: TeachProfile[] = [];
  for (const response of RESPONSES)
    for (const code of DEV_CODES)
      for (let k = 0; k < 3; k++) {
        const rng = simRng(hashSeed("dev", response, code, k));
        out.push({
          id: `dev-${response}-${code.toLowerCase().slice(0, 10)}-${k}`,
          response,
          code,
          slip: Math.round(rng() * 0.12 * 100) / 100,
          guesses: k === 2 ? 0.8 : Math.round(rng() * 0.3 * 100) / 100,
          mixUpShows: Math.round((0.5 + rng() * 0.45) * 100) / 100,
          stepsNeeded: 2 + Math.floor(rng() * 5),
          forgetAfterDays: 3 + Math.floor(rng() * 5),
          learnsWhenHelpFades: k !== 1,
        });
      }
  return out;
}

/**
 * A second DEVELOPMENT population for the teach-4 stage (10 December 2026): the same types and
 * mix-ups, but the wider settings the first one lacks: careless slips up to 0.2, forgetting
 * after 2 to 10 days (the first stops at 7, so it had no one who forgets only after a week), and
 * 2 to 8 teaching steps. `devPopulation()` is unchanged, so version 3's lock still holds.
 */
export function devPopulationWide(): TeachProfile[] {
  const out: TeachProfile[] = [];
  for (const response of RESPONSES)
    for (const code of DEV_CODES)
      for (let k = 0; k < 3; k++) {
        const rng = simRng(hashSeed("dev-wide", response, code, k));
        out.push({
          id: `wide-${response}-${code.toLowerCase().slice(0, 10)}-${k}`,
          response,
          code,
          slip: Math.round(rng() * 0.2 * 100) / 100,
          guesses: k === 0 ? 0.9 : Math.round(rng() * 0.5 * 100) / 100,
          mixUpShows: Math.round((0.2 + rng() * 0.75) * 100) / 100,
          stepsNeeded: 2 + Math.floor(rng() * 7),
          forgetAfterDays: 2 + Math.floor(rng() * 9),
          learnsWhenHelpFades: k !== 2,
        });
      }
  return out;
}
