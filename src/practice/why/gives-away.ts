/**
 * An example for a child who has not answered yet may not hold that child's answer: not in its
 * question, not in what its steps say, not in what their pictures print (review of 26 December
 * 2026, H4: "6 faces, 12 edges, 8 vertices" gave away the 12 the child was asked for).
 */
import type { Pic } from "../how-to/act";
import { printedIn } from "../how-to/own-answer";
import type { Step } from "../tutor";
import type { Visual } from "../visuals";

const plain = (t: string) => t.replace(/\u00a0/g, " ");
/** Whole numbers, decimals and fractions as they are printed; a power is a thing of its own. */
const NUMBERS =
  /(?<![\d,/])(?:(\d+) )?(\d+)\/(\d+)(?![\d/])|(?<![\d,/])(\d{1,3}(?: \d{3})+|\d+)(?:,(\d+))?(%)?(?![\d/])/g;

/** What the numbers in a text are worth: "1/2", "0,5" and "50%" are the same answer. */
function valuesIn(text: string): number[] {
  return [...plain(text).matchAll(NUMBERS)].map(([, whole, n, d, int, dec, percent]) =>
    d
      ? Number(whole ?? 0) + Number(n) / Number(d)
      : Number(`${int.replace(/ /g, "")}.${dec ?? 0}`) / (percent ? 100 : 1),
  );
}

/** Kinds where the same few words are the answer to every question, and the rule names them all. */
const NAMES_ALL = new Set([
  "odd-even",
  "prime-composite",
  "compare-symbol",
  "angle-type",
  "transformation",
]);

export function givesAway(texts: string[], own: { templateKey: string; answer: string }): boolean {
  const answer = plain(own.answer).trim();
  if (NAMES_ALL.has(own.templateKey)) return false;
  const all = valuesIn(answer);
  // One number and nothing else: any way of writing that number gives it away.
  if (all.length === 1 && /^[\d ,/%]+$/.test(answer)) {
    return texts.some((t) => valuesIn(t).some((v) => Math.abs(v - all[0]) < 1e-9));
  }
  // Words, times, lists and sums: as a whole, never as a part of something longer.
  const escaped = answer.replace(/\.$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const whole = new RegExp(`(?<![\\p{L}\\d])${escaped}(?![\\p{L}\\d⁰¹²³⁴⁵⁶⁷⁸⁹])`, "u");
  return texts.some((t) => whole.test(plain(t)));
}

/** What a picture prints next to its lines. (The letters next to the bars are names.) */
function drawnIn(v: Visual): string[] {
  switch (v.kind) {
    case "bars":
      return [];
    case "shape":
      return v.sideLabels ?? [];
    case "cuboid":
      return v.cubes ? [] : [v.l, v.w, v.h].map(String);
    case "flow":
      // "× 5" prints a 5.
      return [v.input ?? "", v.output ?? "", ...v.ops];
    default:
      return printedIn({ kind: "visual", visual: v });
  }
}

/** Every text a child can read in an example. */
export const readableIn = (x: { prompt: string; steps: Step[] }): string[] => [
  x.prompt,
  ...x.steps.flatMap((s) => [
    s.say,
    ...(s.scene.kind === "lines"
      ? s.scene.lines.map((l) => l.map((t) => t.text).join(" "))
      : s.scene.kind === "visual"
        ? drawnIn(s.scene.visual)
        : printedIn(s.scene as Pic)),
  ]),
];
