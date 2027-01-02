/** Small helpers for the draft "how to" lessons. Every number is worked out here by code. */
import type { Messages } from "@/i18n/en";
import type { HowToMessages } from "@/i18n/how-to-en";
import { formatNumber as f, type Rng } from "../numbers";
import { placesOf } from "../place-names";
import type { Scene, Step, Tone, Token } from "../tutor";
import type { Visual } from "../visuals";
import type { DoStep } from "./act";

/** The child's own question: what it asks and its answer (server only, used to stay clear of it). */
export type Own = {
  prompt: string;
  choices?: string[];
  answer: string;
  says: string[];
  /** The picture on the child's question card, if there is one. */
  visual?: Visual;
};
export type Setting = {
  own: Own;
  params: unknown;
  /** Grades 1 to 3 say "ones"; from Grade 4 "units". */
  grade: number;
  rng: Rng;
  m: Messages;
  h: HowToMessages;
  /**
   * The question is finished, and this is its worked solution: the maker uses the child's own numbers
   * and no others (src/practice/own-solution/from-lesson.ts). Never set while the answer is a secret.
   */
  exact?: boolean;
};
/** The child's grade and words: enough to say something about their own question. */
export type Words = Pick<Setting, "grade" | "m" | "h">;
/**
 * A fresh, smaller example worked in two different ways. `answer` is the example's own answer.
 * `another` is empty where there is no honest second way (a clock on the hour).
 */
export type HowTo = { prompt: string; answer: string; steps: DoStep[]; another: DoStep[] };

/**
 * An empty place as wide as one digit: three thin spaces (3 x 200) are exactly one digit (600) in
 * Nunito Sans, in every weight. The font has no figure space, so that one came out too wide.
 */
export const EMPTY_DIGIT = "\u2009\u2009\u2009";
export const tok = (text: string | number, tone: Tone = "plain"): Token => ({
  text: typeof text === "number" ? f(text) : text,
  tone,
});
export const lines = (...ls: Token[][]): Scene => ({ kind: "lines", lines: ls });
export const line = (text: string): Scene => lines([tok(text)]);
export const none: Scene = { kind: "lines", lines: [] };
/** Short sums stay on one line: "16 − 7 = 9" never breaks after the "=". */
const together = (text: string) =>
  text.replace(/[\d□?/\u00a0]+(?: [+−×÷=] [\d□?/\u00a0]+)+/g, (sum) =>
    sum.length <= 20 ? sum.replace(/ /g, "\u00a0") : sum,
  );
export const say = (text: string, scene: Scene = none): Step => ({
  say: together(text),
  scene,
  mood: "thinking",
});

/**
 * Jumps from `stops`, the first `shown` drawn. Going down shows a real minus sign. The last stop is
 * a "?" until it is reached; not where the child knows it already and looks for the jump (`goal`).
 */
export function jumps(stops: number[], shown = stops.length - 1, goal = false): Scene {
  const labels = stops.slice(1).map((s, i) => {
    const by = s - stops[i];
    return by < 0 ? `−${f(-by)}` : `+${f(by)}`;
  });
  return { kind: "jumps", stops, labels, shown, hideLast: !goal && shown < stops.length - 1 };
}
export const sticks = (n: number, looseExtra = 0): Scene => ({
  kind: "visual",
  visual: {
    kind: "bundles",
    tens: Math.floor((n - looseExtra) / 10),
    ones: ((n - looseExtra) % 10) + looseExtra,
  },
});
/** Small ticks (marks without a label) for every piece between the whole numbers of a ruler. */
export const ticks = (from: number, to: number, every: number) =>
  upTo(from, to)
    .filter((at) => (at - from) % every !== 0)
    .map((at) => ({ at, label: "", tone: "muted" as const }));
/** Numbers counted one by one; the marked ones light up. */
export const track = (nums: number[], marked: number[] = []): Scene =>
  lines(nums.map((n) => tok(n, marked.includes(n) ? "answer" : "muted")));

export const list = (nums: number[]) => nums.map(f).join(", ");
export const upTo = (from: number, to: number) =>
  Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => (to >= from ? from + i : from - i));
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Place names from ones up: "ones" in Grades 1 to 3, "units" from Grade 4. */
export const placeNames = (s: Words): readonly string[] =>
  s.grade <= 3 ? [s.h.ones, ...placesOf(s.m).slice(1)] : placesOf(s.m);

/** Whole numbers written in a text ("4 732" counts as one number). */
export const numbersIn = (text: string): number[] =>
  [...text.matchAll(/\d+(?:[ \u00a0]\d{3})*/g)].map((x) => Number(x[0].replace(/\D/g, "")));

/** The biggest number the question's settings allow. */
export function biggest(params: unknown, fallback: number): number {
  const v = (params as { max?: unknown } | null)?.max;
  return typeof v === "number" && v > 0 ? v : fallback;
}
/** Tries `make` until it gives something; null when nothing fits. */
export function search<T>(make: () => T | null, tries = 400): T | null {
  for (let i = 0; i < tries; i++) {
    const x = make();
    if (x !== null) return x;
  }
  return null;
}
/** The numbers of the lesson: the child's own for a worked solution, else drawn ones that fit. */
export const ownOr = <T>(
  s: Setting,
  own: () => T | null,
  drawn: () => T | null,
  tries = 400,
): T | null => (s.exact ? own() : search(drawn, tries));
export { f };
