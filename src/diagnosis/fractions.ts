/**
 * Small, exact fraction arithmetic for the diagnosis questions. Whole numbers only, never
 * floating point, so "is 2/4 the same as 1/2?" is always answered exactly.
 *
 * Children answer fractions by tapping numbers into boxes: a whole number (optional), a top
 * number and a bottom number. The answer is sent as text in one of three shapes:
 *   "7"      a whole number
 *   "3/4"    a fraction
 *   "2 3/4"  a mixed number
 * Nothing else is accepted (no free text).
 */

/** A fraction as written: whole part (0 if none), top number, bottom number. */
export type Fraction = { w: number; n: number; d: number };

const WHOLE = /^(\d{1,5})$/;
const FRAC = /^(\d{1,5})\/(\d{1,5})$/;
const MIXED = /^(\d{1,5}) (\d{1,5})\/(\d{1,5})$/;

/** Read an answer; null if it is not one of the three shapes or divides by zero. */
export function parseFraction(text: string): Fraction | null {
  const t = text.trim().replace(/\s+/g, " ");
  let m = WHOLE.exec(t);
  if (m) return { w: Number(m[1]), n: 0, d: 1 };
  m = FRAC.exec(t);
  if (m) return Number(m[2]) === 0 ? null : { w: 0, n: Number(m[1]), d: Number(m[2]) };
  m = MIXED.exec(t);
  if (m) return Number(m[3]) === 0 ? null : { w: Number(m[1]), n: Number(m[2]), d: Number(m[3]) };
  return null;
}

/** As the child would write it: "3/4", "2 3/4" or "5". */
export function formatFraction(f: Fraction): string {
  if (f.n === 0) return String(f.w);
  return f.w > 0 ? `${f.w} ${f.n}/${f.d}` : `${f.n}/${f.d}`;
}

/**
 * For display: a non-breaking space inside mixed numbers ("2 3/4"), so a narrow phone screen never
 * shows the whole number at the end of one line and the fraction on the next.
 */
export function keepMixedTogether(text: string): string {
  return text.replace(/(\d) (\d+\/\d+)/g, "$1\u00a0$2");
}

export const frac = (n: number, d: number): Fraction => ({ w: 0, n, d });
export const mixed = (w: number, n: number, d: number): Fraction => ({ w, n, d });

/** The value as one fraction (top, bottom), e.g. 2 3/4 -> 11/4. */
export function improper(f: Fraction): { n: number; d: number } {
  return { n: f.w * f.d + f.n, d: f.d };
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

/** Same amount? 1/2, 2/4 and 0 4/8 are all the same. */
export function sameValue(a: Fraction, b: Fraction): boolean {
  const x = improper(a);
  const y = improper(b);
  return x.n * y.d === y.n * x.d;
}

/** -1, 0 or 1. */
export function compareFractions(a: Fraction, b: Fraction): number {
  const x = improper(a);
  const y = improper(b);
  return Math.sign(x.n * y.d - y.n * x.d);
}

/** In lowest terms, as a mixed number when it is more than 1 (e.g. 10/8 -> 1 1/4). */
export function simplest(f: Fraction): Fraction {
  const { n, d } = improper(f);
  const g = gcd(n, d);
  const top = n / g;
  const bottom = d / g;
  return { w: Math.floor(top / bottom), n: top % bottom, d: top % bottom === 0 ? 1 : bottom };
}

/** Exact sum or difference, kept over the given bottom number when it fits. */
export function addFractions(a: Fraction, b: Fraction, sign: 1 | -1, over?: number): Fraction {
  const x = improper(a);
  const y = improper(b);
  const d = over ?? (x.d * y.d) / gcd(x.d, y.d);
  const n = (x.n * d) / x.d + sign * ((y.n * d) / y.d);
  return toMixed(n, d);
}

/** n/d as written by a learner: whole part plus a proper fraction (not simplified). */
export function toMixed(n: number, d: number): Fraction {
  return { w: Math.floor(n / d), n: n % d, d };
}

/** Is it a real, positive amount (top and bottom both whole, bottom not zero)? */
export function isPositive(f: Fraction): boolean {
  const { n, d } = improper(f);
  return d > 0 && n > 0 && Number.isInteger(n) && Number.isInteger(d);
}
