/** Small helpers for the second set of draft lessons (compare, missing number, clocks, ...). */
import { howTo2For } from "@/i18n/how-to-2";
import type { HowTo2Messages } from "@/i18n/how-to-2-en";
import { countUpJumps, placeParts, type Scene, type Tone } from "../tutor";
import { pictureOf, type DoStep, type Mark, type Pic } from "./act";
import { f, jumps, lines, none, numbersIn, say, tok, type Setting } from "./kit";

export const words2 = (s: Setting): HowTo2Messages => howTo2For(s.m);

/** Jumps on a number line where the child knows the end: every number is printed. */
export const openJumps = (stops: number[], shown = stops.length - 1): Scene => ({
  ...(jumps(stops, shown) as Extract<Scene, { kind: "jumps" }>),
  hideLast: false,
});
/** A piece of the number line with marks on it. */
export const ruler = (
  from: number,
  to: number,
  marks: { at: number; label?: string; tone: Tone }[],
): Scene => ({
  kind: "ruler",
  from,
  to,
  marks: marks.map((x) => ({ ...x, label: x.label ?? f(x.at) })),
});
export const bar = (total: number, part: number): Scene => ({
  kind: "visual",
  visual: { kind: "barModel", part, total },
});
/** A step with a picture that only the hands-on lesson can draw. */
export const drawn = (step: DoStep, draw: Pic): DoStep => ({ ...step, draw });
/** A bar whose other part is known now: it is printed, not a "?". */
export const bothKnown = (step: DoStep): DoStep =>
  step.scene.kind === "visual" && step.scene.visual.kind === "barModel"
    ? drawn(step, {
        kind: "parts",
        total: step.scene.visual.total,
        part: step.scene.visual.part,
      })
    : step;
/** Another number, or only a part to look at: nothing is put in or taken away. */
export const fresh = (step: DoStep): DoStep => ({ ...step, fresh: true });
/** The same picture, and what the words point at in it. */
export const point = (step: DoStep, mark: Mark): DoStep =>
  drawn(step, { ...pictureOf(step), mark });
/** A bar whose other part is a "?", with one of the two parts in a ring. */
export const openParts = (
  text: string,
  total: number,
  part: number,
  ring: "part" | "rest",
): DoStep => drawn(say(text, bar(total, part)), { kind: "parts", total, part, open: true, ring });
/** The child's kind of number sentence, with the answer in its box. */
export const filledIn = (text: string, sentence: string, answer: number): DoStep => {
  const [before, after] = sentence.split("□").map((x) => x.trim());
  const parts = [before && tok(before), tok(answer, "answer"), after && tok(after)];
  return fresh(say(text, lines(parts.filter((x) => x !== ""))));
};
/** Stars in rows of five. */
export const starRows = (text: string, n: number, mark?: Mark): DoStep =>
  drawn(say(text, { kind: "visual", visual: { kind: "objects", count: n, thing: "star" } }), {
    kind: "stars",
    n,
    ...(mark ? { mark } : {}),
  });
/** Blocks for a small whole: `known` coloured, then `rest` in another colour. */
export const blocks = (d: number, a = 0, b = 0): Scene => ({ kind: "bar", d, a, b });
export const chart = (numbers: number[], highlight?: number): Scene => ({
  kind: "chart",
  numbers,
  highlight,
});
export const bundles = (n: number): Scene => ({
  kind: "visual",
  visual: {
    kind: "bundles",
    ...(n >= 100 ? { hundreds: Math.floor(n / 100) } : {}),
    tens: Math.floor((n % 100) / 10),
    ones: n % 10,
  },
});
export const plus = (nums: number[]) => nums.map(f).join(" + ");
export const partsOf = (n: number) => placeParts(n).map((p) => p.value);
/** How far each jump goes. */
export const gaps = (stops: number[]) => stops.slice(1).map((s, i) => Math.abs(s - stops[i]));
/** The same jumps for the words: how far, and where that is. */
export const hopsOf = (stops: number[]) =>
  gaps(stops).map((k, i) => ({ k: f(k), to: f(stops[i + 1]) }));
/**
 * The last step: back to the child's own question. Words only: with a picture as well, the buttons
 * below "Show me another way" fall off a small phone (390 x 664).
 */
export const yours = (text: string) => say(text, none);
/** Up to three jumps to `to`: through the round numbers in between. */
export const upStops = (from: number, to: number) => countUpJumps(from, to);
/** At most three jumps: only the roundest numbers in between stay. */
export function fewStops(from: number, to: number): number[] {
  const stops = countUpJumps(from, to);
  const zeros = (n: number) =>
    String(n).length - String(Number([...String(n)].reverse().join(""))).length;
  while (stops.length > 4) {
    const between = stops.slice(1, -1).map(zeros);
    stops.splice(1 + between.indexOf(Math.min(...between)), 1);
  }
  return stops;
}
/** The whole numbers after the question line of the child's own question. */
export const ownNumbers = (s: Setting) => numbersIn(s.own.prompt);
/** The ones, tens and hundreds of a number up to 999. */
export const digitsOf = (n: number) => ({
  h: Math.floor(n / 100),
  t: Math.floor((n % 100) / 10),
  o: n % 10,
});
/** Taking `part` away in parts, to the ten first when the ones run out: 72 − 20, − 2, − 3. */
export function takeInParts(from: number, part: number): string[] {
  let at = from;
  return partsOf(part)
    .flatMap((v) => (v < 10 && from % 10 < v && from % 10 > 0 ? [from % 10, v - (from % 10)] : [v]))
    .map((v) => {
      const text = `${f(at)} − ${f(v)} = ${f(at - v)}`;
      at -= v;
      return text;
    });
}
/** Does adding the ones (or taking them away) go past a ten? */
export const passesTen = (a: number, b: number) => (a % 10) + (b % 10) > 9;
/** Stops for a + b: to the next ten first when the ones pass it, else in the parts of b. */
export function forward(a: number, b: number): number[] {
  if (b <= 9 && passesTen(a, b)) return countUpJumps(a, a + b);
  let at = a;
  return [a, ...partsOf(b).map((p) => (at += p))];
}
