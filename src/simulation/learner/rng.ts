/**
 * The simulation's own seeded random numbers (mulberry32). Kept separate from Learners' own
 * random numbers so the learner generator never imports the code being tested.
 */
export type SimRng = () => number;

export function simRng(seed: number): SimRng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A stable number from text (for per-learner, per-question seeds). */
export function hashSeed(...parts: (string | number)[]): number {
  let h = 2166136261;
  for (const ch of parts.join("|")) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const chance = (rng: SimRng, p: number) => rng() < p;
export const pickOne = <T>(rng: SimRng, xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)];
