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
