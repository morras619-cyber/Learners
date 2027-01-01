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
  "0,50 is less than 0,5": (t) => value(t) - (/,\d0$/.test(t) ? 0.5 : 0),
  // Knows that 0,5 and 0,50 are the same, and that 0,45 is less.
  "with the same tenths, the shorter is bigger": (t) =>
    whole(t) * 1000 +
    Number(after(t)[0]) * 20 +
    (/^\d[1-9]$/.test(after(t)) ? 0 : 10) +
    Number(after(t)[1] ?? 0),
  "only the last digit counts": (t) => whole(t) * 100 + Number(after(t).at(-1)),
  "adds the digits": (t) => whole(t) * 100 + [...after(t)].reduce((a, c) => a + Number(c), 0),
} satisfies Record<string, Seen>;
export type Idea = keyof typeof IDEAS;
/** Ideas added only to try the questions: nothing in the generators was made for them. */
export const UNKNOWN_IDEAS: Idea[] = [
  "0,50 is less than 0,5",
  "with the same tenths, the shorter is bigger",
  "only the last digit counts",
];
/** Wrong about no sort of pair every time, so the later check can miss it (15 of 40 in simulation). */
export const UNCAUGHT_IDEA: Idea = "adds the digits";
export const WRONG_IDEAS = (Object.keys(IDEAS) as Idea[]).filter(
  (i) => i !== "compares rightly" && i !== UNCAUGHT_IDEA && !UNKNOWN_IDEAS.includes(i),
);

/** Kinds of question about place value only: nothing is compared. */
export const PLACE_VALUE_KINDS = [
  "dec-hundredths",
  "dec-grid-decimal",
  "dec-digit-value",
  "dec-digit-place",
];

const DECIMAL = /\d+,\d+/g;
const decimalsIn = (s: string): string[] => s.match(DECIMAL) ?? [];
const holds = (a: number, sign: string, b: number) =>
  sign === "=" ? a === b : sign === "<" ? a < b : a > b;
/** The two things said in a "Which is right?" question, in signs or in words, either language. */
export function said(q: Extract<DxQuestion, { type: "multiple_choice" }>) {
  const lines = q.prompt.split("\n").slice(1);
  return (lines.length ? lines : q.choices.slice(0, 2).map((c) => c.label)).map((l) => {
    const [a, b] = decimalsIn(l);
    const sign = /[<]|smaller|kleiner/.test(l) ? "<" : /[>]|bigger|groter/.test(l) ? ">" : "=";
    return { a, sign, b };
  });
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
    case "dec-sign":
      return q.choices.filter((c) => holds(n[0], c.key, n[1])).map((c) => c.key);
    case "dec-signs-line":
    case "dec-four-in-order":
      return keep((l) => {
        const at = l
          .split(" ")
          .filter((_, i) => i % 2 === 0)
          .map(see);
        const signs = l.split(" ").filter((_, i) => i % 2 === 1);
        return signs.every((s, i) => holds(at[i], s, at[i + 1]));
      });
    case "dec-right-less":
    case "dec-right-more":
    case "dec-right-two": {
      const [p, r] = said(q).map(({ a, sign, b }) => holds(see(a), sign, see(b)));
      return [p ? (r ? "both" : "first") : r ? "second" : "neither"];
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

/** How many times two numbers are held together, place by place, to answer each kind. */
export const COMPARISONS: Record<string, number> = {
  "dec-compare-pair": 1,
  "dec-compare-story": 1,
  "dec-pair-story": 1,
  "dec-sign": 1,
  "dec-signs-line": 2,
  "dec-order": 2,
  "dec-between": 2,
  "dec-further-story": 2,
  "dec-right-less": 2,
  "dec-right-more": 2,
  "dec-right-two": 2,
  "dec-four-in-order": 3,
  // Nothing is compared; one thing is read.
  "dec-hundredths": 1,
  "dec-grid-decimal": 1,
  "dec-digit-value": 1,
  "dec-digit-place": 1,
};

/** Compares rightly, but each comparison goes wrong now and then; one is enough for a wrong answer. */
export function slipping(rate: number, kind: string, q: DxQuestion, rng: Rng): string {
  for (let i = 0; i < COMPARISONS[kind]; i++) if (rng() < rate) return wrongAnswer(q);
  return q.answer;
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
  if (q.type !== "multiple_choice") throw new Error(`the made-up child cannot read ${kind}`);
  const o = open(kind, q, IDEAS[idea]);
  if (o.includes(q.answer)) return q.answer;
  return o[0] ?? q.choices[randomInt(rng, 0, q.choices.length - 1)].key;
}

/**
 * A child who compares nothing but has learnt what usually works: the answer that is most often
 * right for the signs and lengths it sees. Place value it knows.
 */
export function patternAnswer(kind: string, q: DxQuestion, rng: Rng): string {
  if (PLACE_VALUE_KINDS.includes(kind)) return q.answer;
  if (q.type !== "multiple_choice") return "1";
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
  // The same number with a zero at the end is known; of the rest it is known what usually works.
  const zero = (t: string) => /,\d0$/.test(t);
  if (kind === "dec-sign") {
    const [a, b] = decimalsIn(q.prompt);
    return zero(a) || zero(b) ? "=" : a.length > b.length ? "<" : ">";
  }
  if (kind === "dec-signs-line" || kind === "dec-four-in-order") {
    const t = decimalsIn(q.choices[0].label);
    const same = (l: string) => {
      const m = /(\d+,\d)0? = (\d+,\d)0?(?!\d)/.exec(l);
      return m !== null && m[1] === m[2];
    };
    const o = q.choices.filter((c) => !t.some(zero) || same(c.label));
    return o[randomInt(rng, 0, o.length - 1)].key;
  }
  if (kind === "dec-right-less" || kind === "dec-right-more") return "both";
  if (kind === "dec-right-two") return rng() < 0.5 ? "first" : "second";
  return q.choices[0].key;
}

/** A child who only taps or types something. */
export const randomAnswer = (q: DxQuestion, rng: Rng) =>
  q.type === "multiple_choice"
    ? q.choices[randomInt(rng, 0, q.choices.length - 1)].key
    : String(randomInt(rng, 0, 3));
