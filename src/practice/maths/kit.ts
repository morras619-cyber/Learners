/**
 * Small helpers shared by the Stage 23 maths templates.
 */
import { z } from "zod";
import { formatNumber, randomInt, type Rng } from "../numbers";
import type { TutorLine } from "../template-kit";

/** A biggest number for difficulty levels 1 and 2. Never more than the ATP setting. */
export function smaller(max: number, level: 1 | 2, floor = 5): number {
  if (max >= 1000) return Math.min(max, level === 1 ? 99 : 999);
  return Math.min(max, Math.max(floor, Math.ceil((max * level) / 3)));
}

/** The first third / two thirds of a list (at least one item). */
export function firstPart<T>(items: readonly T[], level: 1 | 2): T[] {
  return items.slice(0, Math.max(1, Math.ceil((items.length * level) / 3)));
}

/** A list of distinct, sorted whole numbers, at least one. */
export const numberList = z.array(z.number().int().positive()).min(1);

/**
 * A decimal as South African learners write it: a comma, and spaces between thousands.
 * `units` is the number counted in 1/10^places, so 325 with 2 places is "3,25" (no rounding
 * errors from computer decimals).
 */
export function decimal(units: number, places: number): string {
  const sign = units < 0 ? "−" : "";
  const abs = Math.abs(units);
  const whole = Math.floor(abs / 10 ** places);
  const rest = abs % 10 ** places;
  return places === 0
    ? `${sign}${formatNumber(whole)}`
    : `${sign}${formatNumber(whole)},${String(rest).padStart(places, "0")}`;
}

/** A decimal with no trailing zeros ("2,50" -> "2,5", "3,00" -> "3"). */
export function shortDecimal(units: number, places: number): string {
  let u = units;
  let p = places;
  while (p > 0 && u % 10 === 0) {
    u /= 10;
    p--;
  }
  return decimal(u, p);
}

/** An integer with a real minus sign, as printed in books (−3). */
export const signed = (n: number) => (n < 0 ? `−${formatNumber(-n)}` : formatNumber(n));

/** Two different numbers from min..max. */
export function twoDifferent(rng: Rng, min: number, max: number): [number, number] {
  const a = randomInt(rng, min, max);
  let b = randomInt(rng, min, max - 1);
  if (b >= a) b++;
  return [a, b];
}

/** Superscript digits for powers (5³). */
export function power(base: string, exp: number): string {
  const sup = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  return base + [...String(exp)].map((c) => sup[Number(c)]).join("");
}

/** Build "Show me how" steps. */
export const step = (say: string, show?: string): TutorLine => (show ? { say, show } : { say });

/** A smaller min..max range for levels 1 and 2, always with min below max. */
export function smallerRange(
  { min, max }: { min: number; max: number },
  level: 1 | 2,
  floor = 5,
): { min: number; max: number } {
  let top = smaller(max, level, Math.min(max, min + floor));
  if (top <= min) top = Math.min(max, min + Math.max(1, Math.ceil(((max - min) * level) / 3)));
  return { min, max: Math.max(top, min + 1) };
}
