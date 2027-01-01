/**
 * For tests only: made-up children who each hold ONE wrong idea about decimals, answering from
 * what the screen shows (the words and the choices), never from the marking. Used to see what the
 * Grade 6 decimals check-up can and cannot notice. Nothing here runs in the app, and nothing here
 * says real children think like this.
 *
 * Each child is as LUCKY as it can be: where its idea leaves more than one choice open and the
 * right one is among them, it taps the right one. Place value it always gets right.
 */
import type { DxQuestion } from "./generators";

/** A decimal as written: "0,50" and "0,5" are two writings of one number. */
type Seen = (text: string) => number;
const whole = (t: string) => Number(t.split(",")[0]);
const after = (t: string) => t.split(",")[1] ?? "";
const value: Seen = (t) => whole(t) * 100 + Number(after(t).padEnd(2, "0"));

export const IDEAS = {
  "compares rightly": value,
  "judges by tenths only": (t) => whole(t) * 10 + Number(after(t)[0] ?? 0),
  "always picks the smaller": (t) => -value(t),
  "a longer decimal is bigger": (t) => whole(t) * 1000 + Number(after(t) || 0),
  "0,50 is more than 0,5": (t) => value(t) + (/,\d0$/.test(t) ? 0.5 : 0),
} satisfies Record<string, Seen>;
export type Idea = keyof typeof IDEAS;
export const WRONG_IDEAS = (Object.keys(IDEAS) as Idea[]).filter((i) => i !== "compares rightly");

/** Kinds of question about place value only: nothing is compared. */
export const PLACE_VALUE_KINDS = ["dec-hundredths", "dec-grid-decimal", "dec-digit-value"];

const sign = (a: number, b: number) => (a > b ? ">" : a < b ? "<" : "=");
const decimalsIn = (s: string) => s.match(/\d+,\d+/g) ?? [];

/** The choices this child could tap, or null for a question it simply answers rightly. */
function open(kind: string, q: DxQuestion, see: Seen): string[] | null {
  if (q.type !== "multiple_choice" || PLACE_VALUE_KINDS.includes(kind)) return null;
  const n = decimalsIn(q.prompt).map(see);
  const keep = (ok: (label: string, key: string) => boolean) =>
    q.choices.filter((c) => ok(c.label, c.key)).map((c) => c.key);
  switch (kind) {
    case "dec-compare-pair": {
      const most = Math.max(...q.choices.map((c) => see(c.label)));
      return keep((l) => see(l) === most);
    }
    case "dec-order":
      return keep((l) => l.split("; ").every((x, i, xs) => i === 0 || see(xs[i - 1]) <= see(x)));
    case "dec-between":
      return keep((l) => see(l) >= Math.min(...n) && see(l) <= Math.max(...n));
    case "dec-compare-story": {
      // The name said first has the first amount.
      const [p, r] = q.choices
        .map((c) => c.label)
        .sort((a, b) => q.prompt.indexOf(a) - q.prompt.indexOf(b));
      return keep((l) => (l === p && n[0] >= n[1]) || (l === r && n[1] >= n[0]));
    }
    case "dec-compare-signs":
      return keep((l) => {
        const t = l.split(" ");
        return [1, 3].every((i) => sign(see(t[i - 1]), see(t[i + 1])) === t[i]);
      });
    case "dec-who-is-right": {
      // Two children each say one thing about two decimals: "the same" or "bigger".
      const says = q.prompt.split("\n").slice(0, 2);
      const [first, second] = says.map((s) => {
        const [a, b] = decimalsIn(s).map(see);
        return /same|dieselfde/.test(s) ? a === b : a > b;
      });
      const key = first ? (second ? "both" : "first") : second ? "second" : "neither";
      return keep((_, k) => k === key);
    }
    case "dec-same-story":
    case "dec-exact-story": {
      // The first amount is the one the other two are compared with.
      const key = [n[1], n[2]].map((x) => sign(x, n[0])).join(" ");
      return keep((_, k) => k === key);
    }
  }
  throw new Error(`the made-up child cannot read ${kind}`);
}

/** What the made-up child answers. */
export function answerWith(idea: Idea, kind: string, q: DxQuestion): string {
  const o = open(kind, q, IDEAS[idea]);
  if (!o || o.includes(q.answer)) return q.answer;
  if (q.type !== "multiple_choice") throw new Error("a tap question expected");
  return o[0] ?? q.choices.find((c) => c.key !== q.answer)!.key;
}
