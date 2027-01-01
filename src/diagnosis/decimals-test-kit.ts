/**
 * For tests only: made-up children who each hold ONE wrong idea about decimals, answering from
 * what the screen shows (the words and the choices), never from the marking. Used to see what the
 * Grade 6 decimals check-up can and cannot notice. Nothing here runs in the app, and nothing here
 * says real children think like this.
 *
 * Each child is as LUCKY as it can be: where its idea leaves more than one choice open and the
 * right one is among them, it taps the right one. Where its idea gives no answer at all it guesses.
 */
import { randomInt, type Rng } from "@/practice/numbers";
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
  "drops the end zero, then reads the digits": (t) =>
    whole(t) * 1000 + Number(after(t).replace(/0$/, "") || 0),
  "a shorter decimal is bigger": (t) =>
    whole(t) * 1000 + (after(t).length === 1 ? 500 : 0) + Number(after(t) || 0),
  "0,50 is more than 0,5": (t) => value(t) + (/,\d0$/.test(t) ? 0.5 : 0),
} satisfies Record<string, Seen>;
export type Idea = keyof typeof IDEAS;
export const WRONG_IDEAS = (Object.keys(IDEAS) as Idea[]).filter((i) => i !== "compares rightly");

/** Kinds of question about place value only: nothing is compared. */
export const PLACE_VALUE_KINDS = ["dec-hundredths", "dec-grid-decimal", "dec-digit-value"];

const DECIMAL = /\d+,\d+/g;
const decimalsIn = (s: string): string[] => s.match(DECIMAL) ?? [];
const holds = (a: number, sign: string, b: number) =>
  sign === "=" ? a === b : sign === "<" ? a < b : a > b;
/** "5 tenths" as the number it is: a child who knows place value reads these rightly. */
const wordsAsDecimal = (t: string) => {
  const m = /^(\d+) (?:(tenths|tiendes)|hundredths|honderdstes)$/.exec(t);
  return m ? Number(m[1]) * (m[2] ? 10 : 1) : null;
};

/** What a typed answer would be, or null when the idea gives none. */
function typed(kind: string, prompt: string, see: Seen): number | null {
  const lines = prompt.split("\n");
  const list = decimalsIn(lines[1] ?? "").map(see);
  const [a, b] = decimalsIn(lines[0]).map(see);
  switch (kind) {
    case "dec-count-right":
      return lines.slice(1).filter((l) => {
        const [x, sign, y] = l.split(" ");
        return holds(see(x), sign, see(y));
      }).length;
    case "dec-count-between":
      return list.filter((x) => x > a && x < b).length;
    case "dec-count-bigger":
      return list.filter((x) => x > a).length;
    case "dec-parcel-story":
      // "may be sent" (not more than the limit) or "too heavy".
      return list.filter((x) => (/heavy|swaar/.test(lines[2]) ? x > a : x <= a)).length;
    case "dec-same-as": {
      const target = decimalsIn(lines[0])[0];
      return lines[1].split("; ").filter((t) => {
        const words = wordsAsDecimal(t);
        return words === null ? see(t) === see(target) : words === value(target);
      }).length;
    }
    case "dec-digit-fits": {
      const [box, sign, other] = lines[1].split(" ");
      const fits = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) =>
        holds(see(box.replace("□", String(d))), sign, see(other)),
      );
      if (!fits.length) return null;
      return /biggest|grootste/.test(lines[0]) ? Math.max(...fits) : Math.min(...fits);
    }
  }
  throw new Error(`the made-up child cannot read ${kind}`);
}

/** The choices this child could tap. */
function open(kind: string, q: Extract<DxQuestion, { type: "multiple_choice" }>, see: Seen) {
  const n = decimalsIn(q.prompt).map(see);
  const keep = (ok: (label: string) => boolean) =>
    q.choices.filter((c) => ok(c.label)).map((c) => c.key);
  // Names in the order the story says them.
  const names = [
    ...new Set(q.prompt.match(/\b[A-Z][a-z]+(?='s | se | has | het | jumps | spring )/g)),
  ];
  switch (kind) {
    case "dec-compare-pair": {
      const most = Math.max(...q.choices.map((c) => see(c.label)));
      return keep((l) => see(l) === most);
    }
    case "dec-order":
      return keep((l) => l.split("; ").every((x, i, xs) => i === 0 || see(xs[i - 1]) <= see(x)));
    case "dec-between":
      return keep((l) => see(l) >= Math.min(...n) && see(l) <= Math.max(...n));
    case "dec-compare-story":
    case "dec-pair-story":
      return keep((l) => n[names.indexOf(l)] === Math.max(...n));
    case "dec-further-story": {
      const further = [1, 2].filter((i) => n[i] > n[0]).map((i) => names[i]);
      return keep((l) =>
        further.length === 0
          ? /^(Nobody|Niemand)$/.test(l)
          : further.length === 2
            ? further.every((x) => l.includes(x))
            : l === `Only ${further[0]}` || l === `Net ${further[0]}`,
      );
    }
  }
  throw new Error(`the made-up child cannot read ${kind}`);
}

/** Any wrong answer. */
export function wrongAnswer(q: DxQuestion): string {
  return q.type === "multiple_choice"
    ? q.choices.find((c) => c.key !== q.answer)!.key
    : String(Number(q.answer) + 1);
}

/** What the made-up child answers. Without place value, it is wrong on those kinds too. */
export function answerWith(
  idea: Idea,
  kind: string,
  q: DxQuestion,
  rng: Rng,
  knowsPlaceValue = true,
): string {
  if (PLACE_VALUE_KINDS.includes(kind)) return knowsPlaceValue ? q.answer : wrongAnswer(q);
  if (q.type !== "multiple_choice")
    return String(typed(kind, q.prompt, IDEAS[idea]) ?? randomInt(rng, 1, 9));
  const o = open(kind, q, IDEAS[idea]);
  if (o.includes(q.answer)) return q.answer;
  return o[0] ?? q.choices[randomInt(rng, 0, q.choices.length - 1)].key;
}

/**
 * A child who compares nothing but has learnt what usually works: the answer that is most often
 * right, the digit that stands on the other side, the longer number. Place value it knows.
 */
export function patternAnswer(kind: string, q: DxQuestion, rng: Rng): string {
  if (PLACE_VALUE_KINDS.includes(kind)) return q.answer;
  if (kind === "dec-digit-fits") return after(q.prompt.split(" ").at(-1)!)[0];
  if (q.type !== "multiple_choice") return "2";
  if (kind === "dec-pair-story" || kind === "dec-compare-story") {
    const [a, b] = decimalsIn(q.prompt);
    const names = q.choices
      .map((c) => c.key)
      .sort((x, y) => q.prompt.indexOf(x) - q.prompt.indexOf(y));
    return names[a.length > b.length ? 0 : 1];
  }
  if (kind === "dec-order") {
    // One choice is the right list backwards: tap one of the two that belong together.
    const back = (l: string) => l.split("; ").reverse().join("; ");
    const pair = q.choices.filter((c) => q.choices.some((d) => d.label === back(c.label)));
    return pair[randomInt(rng, 0, pair.length - 1)].key;
  }
  return q.choices[0].key;
}

/** A child who only taps or types something. */
export const randomAnswer = (q: DxQuestion, rng: Rng) =>
  q.type === "multiple_choice"
    ? q.choices[randomInt(rng, 0, q.choices.length - 1)].key
    : String(randomInt(rng, 1, 9));
