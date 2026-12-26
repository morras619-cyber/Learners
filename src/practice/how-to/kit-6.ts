/** Small helpers for the sixth set of draft lessons (whole numbers and everyday number kinds). */
import { howTo6For } from "@/i18n/how-to-6";
import type { HowTo6Messages } from "@/i18n/how-to-6-en";
import { randomInt } from "../numbers";
import type { DoStep } from "./act";
import { upToLit, type Drawn } from "./draw";
import { show } from "./kit-3";
import type { Setting } from "./kit";

export const words6 = (s: Setting): HowTo6Messages => howTo6For(s.m);

/** Every digit, from the units up. */
export const digits = (n: number, places = String(n).length): number[] =>
  Array.from({ length: places }, (_, i) => Math.floor(n / 10 ** i) % 10);
/** 305 is 300 and 5. */
export const worths = (n: number): number[] =>
  digits(n)
    .map((d, i) => d * 10 ** i)
    .filter((p) => p > 0)
    .reverse();
/**
 * A number as long as `like`, with a zero only where `like` has one, and another digit in front.
 * At most `most` digits: then the last ones count.
 */
export function likeNumber(s: Setting, like: number, most = 9): number {
  const text = String(like);
  const part = text.slice(Math.max(0, text.length - most)).replace(/^0/, "1");
  return Number([...part].map((d) => (d === "0" ? "0" : String(randomInt(s.rng, 2, 9)))).join(""));
}
/** One drawing for a whole lesson: a step says how far it has come. */
export const stepOn =
  (d: Drawn) =>
  (text: string, lit: number, more: Partial<DoStep> = {}): DoStep =>
    show(text, upToLit(d, lit), more);
