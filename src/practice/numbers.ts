/**
 * Numbers as South African learners see them: thousands separated by a space ("4 732").
 * A non-breaking space keeps a number on one line.
 */
export function formatNumber(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/**
 * Read a typed whole-number answer. Spaces are allowed ("4 732" or "4732").
 * Returns null if it is not a whole number (so it is not marked, just re-asked).
 */
export function parseWholeNumber(input: string): number | null {
  const cleaned = input.replace(/[\s  ]/g, "");
  if (!/^\d{1,7}$/.test(cleaned)) return null;
  return Number(cleaned);
}

/** A source of random numbers in [0, 1). Tests pass a fixed one so results repeat. */
export type Rng = () => number;

/** A whole number from min to max (both included). */
export function randomInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export function pick<T>(rng: Rng, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}

export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A repeatable random source (mulberry32), for tests and previews. Not for security. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
