/** Small helpers for the draft "how to" lessons. Every number is worked out here by code. */
import type { Messages } from "@/i18n/en";
import type { HowToMessages } from "@/i18n/how-to-en";
import { formatNumber as f, type Rng } from "../numbers";
import type { Scene, Step, Tone, Token } from "../tutor";

/** The child's own question: what it asks and its answer (server only, used to stay clear of it). */
export type Own = { prompt: string; choices?: string[]; answer: string; says: string[] };
export type Setting = { own: Own; params: unknown; rng: Rng; m: Messages; h: HowToMessages };
/** A fresh, smaller example worked in two different ways. `answer` is the example's own answer. */
export type HowTo = { prompt: string; answer: string; steps: Step[]; another: Step[] };

export const tok = (text: string | number, tone: Tone = "plain"): Token => ({
  text: typeof text === "number" ? f(text) : text,
  tone,
});
export const lines = (...ls: Token[][]): Scene => ({ kind: "lines", lines: ls });
export const line = (text: string): Scene => lines([tok(text)]);
export const none: Scene = { kind: "lines", lines: [] };
export const say = (text: string, scene: Scene = none): Step => ({
  say: text,
  scene,
  mood: "thinking",
});

/** Jumps from `stops`, the first `shown` drawn. Going down shows a real minus sign. */
export function jumps(stops: number[], shown = stops.length - 1): Scene {
  const labels = stops.slice(1).map((s, i) => {
    const by = s - stops[i];
    return by < 0 ? `−${f(-by)}` : `+${f(by)}`;
  });
  return { kind: "jumps", stops, labels, shown, hideLast: shown < stops.length - 1 };
}
export const sticks = (n: number, looseExtra = 0): Scene => ({
  kind: "visual",
  visual: {
    kind: "bundles",
    tens: Math.floor((n - looseExtra) / 10),
    ones: ((n - looseExtra) % 10) + looseExtra,
  },
});
/** Numbers counted one by one; the marked ones light up. */
export const track = (nums: number[], marked: number[] = []): Scene =>
  lines(nums.map((n) => tok(n, marked.includes(n) ? "answer" : "muted")));

export const list = (nums: number[]) => nums.map(f).join(", ");
export const upTo = (from: number, to: number) =>
  Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => (to >= from ? from + i : from - i));
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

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
export { f };
