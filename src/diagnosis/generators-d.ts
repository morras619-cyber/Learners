/**
 * Question generators for the Grade 6 decimal fractions check-up and teaching pack (D2, DRAFT,
 * for teacher review). Registered in GENERATORS (generators.ts) like every other check-up kind.
 *
 *  - CODE computes every right answer from the numbers it chose; nothing is typed by an author.
 *    Values are whole numbers of hundredths (decimals.ts), so 0,1 + 0,2 can never become
 *    0,30000000000000004.
 *  - `reveals` is EMPTY for every kind: these questions point to no mix-up. The D2 catalogue's
 *    difficulties (longer is larger, shorter is larger, ...) are draft research and not yet
 *    separated by tested question sets, so no wrong answer here is credited to a misconception.
 *    A wrong answer is simply wrong (the skill-gap basis, decision 268).
 *  - Grade 6 bounds (CAPS IP p.252, ATP Grade 6 Term 2): at most two decimal places, numbers
 *    below 10. No thousandths, no rounding.
 *  - Decimals are written with the decimal comma. Every answer is a tap or a whole number for
 *    now: the check-up card has no comma key yet, so no question asks the child to TYPE a
 *    decimal (parseDecimal in decimals.ts reads a comma or a point, decision K4.1, for when it
 *    does).
 */
import { z } from "zod";
import type { Messages } from "@/i18n";
import { dpackOf } from "@/i18n/dpack";
import { pick, randomInt, shuffle, type Rng } from "@/practice/numbers";
import type { DxChoice, DxQuestion, Misconception } from "./generators";
import { dec, parseDecimal } from "./decimals";

type Generator<P extends z.ZodType> = {
  type: DxQuestion["type"];
  description: string;
  params: P;
  reveals: readonly Misconception[];
  generate: (p: z.infer<P>, rng: Rng, m: Messages) => DxQuestion;
};
const define = <P extends z.ZodType>(g: Generator<P>) => g;
const NONE: readonly Misconception[] = [];

/** Made-up South African first names for the story questions (no real children). */
const NAMES = ["Thandi", "Sipho", "Lerato", "Pieter", "Ayesha", "Bongani", "Nomsa", "Ruan"];

/** A choice showing a decimal (its key is the decimal as written). */
const dc = (h: number): DxChoice => ({ key: dec(h), label: dec(h) });

/** Multiple choice with no mix-up link: the answer and distinct wrong options, shuffled. */
function choices(rng: Rng, answer: DxChoice, wrong: DxChoice[]) {
  const kept: DxChoice[] = [];
  for (const w of wrong)
    if (w.key !== answer.key && !kept.some((k) => k.key === w.key)) kept.push(w);
  return { choices: shuffle(rng, [answer, ...kept]), answer: answer.key, wrong: {} };
}

/** Two different values with the same whole part, one with one decimal place and one with two. */
function mixedLengthPair(rng: Rng, maxWhole: number): [number, number] {
  for (;;) {
    const w = randomInt(rng, 0, maxWhole) * 100;
    const short = w + randomInt(rng, 1, 9) * 10;
    const long = w + randomInt(rng, 0, 9) * 10 + randomInt(rng, 1, 9);
    if (short !== long) return rng() < 0.5 ? [short, long] : [long, short];
  }
}

// ---- comparing written decimals (drafted 1 January 2027, #6) ----

/** A decimal and how it is written: 0,5 and 0,50 are two writings of one number. */
type Written = { h: number; text: string };
const short = (h: number): Written => ({ h, text: dec(h, 1) });
const long = (h: number): Written => ({ h, text: dec(h, 2) });

/**
 * Ways to order written decimals that do not work. They only decide which NUMBERS a question
 * uses: a draw is kept when none of these ways gives the right answer. No conclusion is drawn from
 * an answer, and no wrong answer is linked to one of them.
 */
const after = (x: Written) => x.text.split(",")[1];
const ones = (x: Written) => Math.floor(x.h / 100) * 1000;
const NOT_SO = {
  tenthsOnly: (x: Written) => Math.floor(x.h / 10),
  wrongWayRound: (x: Written) => -x.h,
  /** 0,50 as 50 and 0,5 as 5: the longer one is bigger. */
  digits: (x: Written) => ones(x) + Number(after(x)),
  /** The same, but 0,50 is known to be 0,5. */
  digitsNoEndZero: (x: Written) => ones(x) + Number(after(x).replace(/0$/, "")),
  zeroAddsSomething: (x: Written) => x.h + (/0$/.test(after(x)) && after(x).length === 2 ? 0.5 : 0),
  shorterIsBigger: (x: Written) => ones(x) + (after(x).length === 1 ? 100 : 0) + Number(after(x)),
} satisfies Record<string, (x: Written) => number>;
type Way = (x: Written) => number;
const WAYS: Way[] = Object.values(NOT_SO);
const truly: Way = (x) => x.h;

/** Draws again until `make` gives something (a few draws are usually enough). */
function until<T>(make: () => T | null): T {
  for (let i = 0; i < 200_000; i++) {
    const x = make();
    if (x) return x;
  }
  throw new Error("no question of this kind found");
}
const different = (xs: Written[]) => new Set(xs.map((x) => x.h)).size === xs.length;
const how = (xs: Written[]) => xs.map((x) => x.text).join("; ");
/** The same numbers with two decimal places, smallest first, for a worked step. */
const inOrder = (xs: Written[]) =>
  [...xs]
    .sort((a, b) => a.h - b.h)
    .map((x) => dec(x.h, 2))
    .join("; ");

/** A decimal with this tenths digit: 0,7 or 0,70 or 0,73 (never 0 or 0,0). */
function otherDecimal(rng: Rng, w: number, tenth: number): Written {
  const how = tenth > 0 ? rng() : 1;
  if (how < 0.35) return short(w + tenth * 10);
  return long(w + tenth * 10 + (how < 0.6 ? 0 : randomInt(rng, 1, 9)));
}

/**
 * Six decimals to hold against one, such as 0,5: its other writing (0,50), at least one with the
 * same tenths (0,52) and one longer but smaller (0,45), and three more, short or long. How many
 * are bigger, 1 to 4, is drawn first, so every answer is equally likely.
 */
function sixAround(rng: Rng, lowWhole: number, highWhole: number) {
  const w = randomInt(rng, lowWhole, highWhole) * 100;
  const bigger = randomInt(rng, 1, 4);
  return until(() => {
    const t = randomInt(rng, 2, 8);
    const ref = short(w + t * 10);
    const hundredths = () => randomInt(rng, 1, 9);
    const sameTenths = () => long(ref.h + hundredths());
    const other = (tenth: number) => otherDecimal(rng, w, tenth);
    const more = () => (rng() < 0.5 ? sameTenths() : other(randomInt(rng, t + 1, 9)));
    const less = () => other(randomInt(rng, 0, t - 1));
    const items = [
      long(ref.h),
      sameTenths(),
      long(w + randomInt(rng, 1, t - 1) * 10 + hundredths()),
      ...Array.from({ length: bigger - 1 }, more),
      ...Array.from({ length: 4 - bigger }, less),
    ];
    if (!different(items)) return null;
    const count = (way: Way) => items.filter((x) => way(x) > way(ref)).length;
    if (WAYS.some((way) => count(way) === bigger)) return null;
    return { ref, items: shuffle(rng, items), bigger };
  });
}

/** Two decimals with the same whole part, one written with one place and one with two. */
function unlikePair(rng: Rng, whole: number, s: { sameTenths: number; zeroAtEnd: number }) {
  const w = whole * 100;
  const sort = rng();
  if (sort < s.sameTenths) {
    const a = short(w + randomInt(rng, 1, 9) * 10);
    return shuffle(rng, [a, long(a.h + randomInt(rng, 1, 9))]);
  }
  const zero = sort < s.sameTenths + s.zeroAtEnd;
  // Where the tenths are the same the longer one is always bigger, so elsewhere it is smaller more
  // often: over all pairs, how long a number is says nothing. The same for a zero at the end.
  const others = 1 - s.sameTenths - s.zeroAtEnd;
  const longerSmaller = rng() < (zero ? 0.5 : Math.min(1, 0.5 + s.sameTenths / (2 * others)));
  const low = randomInt(rng, zero || !longerSmaller ? 1 : 0, 8);
  const high = randomInt(rng, low + 1, 9);
  const two = (longerSmaller ? low : high) * 10 + (zero ? 0 : randomInt(rng, 1, 9));
  return shuffle(rng, [short(w + (longerSmaller ? high : low) * 10), long(w + two)]);
}

/** The digit string after the comma read as a whole number (only to make lists that differ). */
const afterComma = (h: number) => Number(dec(h).split(",")[1] ?? "0");

const maxWhole = z.number().int().min(0).max(9);

export const D_GENERATORS = {
  "dec-compare-pair": define({
    type: "multiple_choice",
    description:
      "Which is bigger: two decimals with the same whole part, one with one decimal place and one with two (the longer one is sometimes bigger, sometimes smaller).",
    params: z.object({ maxWhole }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      const [a, b] = mixedLengthPair(rng, maxWhole);
      const big = Math.max(a, b);
      return {
        type: "multiple_choice",
        prompt: d.q.whichBigger,
        ...choices(rng, dc(big), [dc(Math.min(a, b))]),
        hint: d.hint.compare,
        workedStep: d.step.compare(dec(a, 2), dec(b, 2), dec(big)),
      };
    },
  }),

  "dec-order": define({
    type: "multiple_choice",
    description:
      "Which list goes from smallest to biggest: three decimals with the same whole part and different numbers of decimal places.",
    params: z.object({ maxWhole }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      const list = (xs: number[]) => xs.map((x) => dec(x)).join("; ");
      for (;;) {
        const w = randomInt(rng, 0, maxWhole) * 100;
        const xs = [
          w + randomInt(rng, 1, 9) * 10,
          w + randomInt(rng, 1, 9) * 10 + randomInt(rng, 1, 9),
          w + randomInt(rng, 0, 9) * 10 + randomInt(rng, 1, 9),
        ];
        if (new Set(xs).size < 3) continue;
        const up = [...xs].sort((p, q) => p - q);
        // The list a child gets by reading the digits after the comma as a whole number, by
        // putting the longest first (more digits read as smaller: "shorter is larger"), and the
        // list backwards: each must differ from the answer.
        const asWhole = [...xs].sort((p, q) => afterComma(p) - afterComma(q));
        const byLength = [...xs].sort(
          (p, q) => dec(q).length - dec(p).length || afterComma(p) - afterComma(q),
        );
        const options = [asWhole, byLength, [...up].reverse()].map(list);
        if (options.some((o) => o === list(up)) || new Set(options).size < 3) continue;
        const key = (s: string): DxChoice => ({ key: s, label: s });
        return {
          type: "multiple_choice",
          prompt: d.q.whichOrder,
          ...choices(rng, key(list(up)), options.map(key)),
          hint: d.hint.compare,
          workedStep: d.step.order(up.map((x) => dec(x, 2)).join("; ")),
        };
      }
    },
  }),

  "dec-hundredths": define({
    type: "numeric",
    description: "How many hundredths is a decimal below 1 (tenths or hundredths)?",
    params: z.object({ tenthsShare: z.number().min(0).max(1) }),
    reveals: NONE,
    generate: ({ tenthsShare }, rng, m) => {
      const d = dpackOf(m);
      const h = rng() < tenthsShare ? randomInt(rng, 1, 9) * 10 : randomInt(rng, 1, 99);
      return {
        type: "numeric",
        prompt: d.q.hundredthsIn(dec(h)),
        answer: String(h),
        wrong: {},
        hint: d.hint.hundredths,
        workedStep: d.step.hundredths(dec(h), String(h)),
      };
    },
  }),

  "dec-grid-decimal": define({
    type: "multiple_choice",
    description:
      "A hundredths grid (the whole is 1) with some squares shaded, a column at a time: which decimal is shaded?",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m);
      const h = randomInt(rng, 1, 99);
      // Shaded a column (one tenth) at a time, top to bottom, as in the lessons.
      const cells = Array.from({ length: h }, (_, i): [number, number] => [
        Math.floor(i / 10),
        i % 10,
      ]);
      // Wrong options, all different in VALUE from the answer and each other, and all within
      // two decimal places: the count as a whole number, the count a place too far left (or,
      // for whole tenths, too far right), the tenths read as ones, the digits swapped, and the
      // next tenth. The first three that differ are used.
      const swapped = Number(String(h).padStart(2, "0").split("").reverse().join(""));
      const values = [
        h * 100,
        h % 10 === 0 ? h / 10 : h * 10,
        h % 10 === 0 ? (h / 10) * 100 : null,
        swapped,
        h < 90 ? h + 10 : h - 10,
      ];
      const wrong: DxChoice[] = [];
      for (const v of values) {
        if (v === null || v <= 0 || v === h || (v >= 1000 && v !== h * 100)) continue;
        if (wrong.some((w) => w.key === dec(v))) continue;
        if (wrong.length < 3) wrong.push(dc(v));
      }
      return {
        type: "multiple_choice",
        prompt: d.q.whichShaded,
        visual: { kind: "grid", width: 10, height: 10, cells },
        ...choices(rng, dc(h), wrong),
        hint: d.hint.shaded,
        workedStep: d.step.shaded(String(h), dec(h)),
      };
    },
  }),

  "dec-digit-value": define({
    type: "multiple_choice",
    description:
      "The value of one digit (tenths or hundredths) in a decimal with two places, such as the 4 in 3,47.",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m);
      const [w, t, u] = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
      const h = w * 100 + t * 10 + u;
      const tenths = rng() < 0.5;
      const digit = tenths ? t : u;
      const value = tenths ? digit * 10 : digit;
      const other = tenths ? digit : digit * 10;
      const plain = { key: String(digit), label: String(digit) };
      const tens = { key: String(digit * 10), label: String(digit * 10) };
      return {
        type: "multiple_choice",
        prompt: d.q.digitValue(String(digit), dec(h)),
        ...choices(rng, dc(value), [dc(other), plain, tens]),
        hint: d.hint.digit,
        workedStep: d.step.digit(
          String(digit),
          tenths ? d.places.tenthsPlace : d.places.hundredthsPlace,
          dec(value),
        ),
      };
    },
  }),

  "dec-compare-story": define({
    type: "multiple_choice",
    description:
      "A short story (mass in kg, length in m, or litres): whose is more, two decimals with the same whole part and different numbers of places.",
    params: z.object({ maxWhole: z.number().int().min(1).max(9) }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      const [p, q] = shuffle(rng, NAMES).slice(0, 2);
      let [a, b] = mixedLengthPair(rng, maxWhole);
      // A bag, ribbon or bottle of 0 kg, m or litres is not a sensible story: at least 1.
      if (a < 100) [a, b] = [a + 100, b + 100];
      const story = pick(rng, [d.q.heavier, d.q.longer, d.q.more]);
      const who = a > b ? p : q;
      return {
        type: "multiple_choice",
        prompt: story(p, dec(a), q, dec(b)),
        ...choices(rng, { key: who, label: who }, [
          { key: who === p ? q : p, label: who === p ? q : p },
        ]),
        hint: d.hint.compare,
        workedStep: d.step.story(dec(a, 2), dec(b, 2), who),
      };
    },
  }),

  "dec-between": define({
    type: "multiple_choice",
    description:
      "Which number is between two decimals one tenth apart (such as 0,4 and 0,5)? Exactly one option is.",
    // At most 8 ones, so no option (up to one tenth and some hundredths past the upper number)
    // reaches 10.
    params: z.object({ maxWhole: z.number().int().min(0).max(8) }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      for (;;) {
        const w = randomInt(rng, 0, maxWhole) * 100;
        const t = randomInt(rng, 1, 8);
        const lo = w + t * 10;
        const hi = lo + 10;
        const u = randomInt(rng, 1, 9);
        const answer = lo + u;
        const inside = (x: number) => x > lo && x < hi;
        // Swapped digits (0,47 for 0,74), the next tenth's hundredths, and one tenth too far.
        const wrong = [w + u * 10 + t, hi + u, lo - 10 + u, hi + 10 + u].filter(
          (x) => x > 0 && x % 10 !== 0 && !inside(x),
        );
        if (new Set(wrong).size < 3) continue;
        return {
          type: "multiple_choice",
          prompt: d.q.between(dec(lo), dec(hi)),
          ...choices(rng, dc(answer), [...new Set(wrong)].slice(0, 3).map(dc)),
          hint: d.hint.between,
          workedStep: d.step.between(dec(answer), dec(lo), dec(hi)),
        };
      }
    },
  }),

  // ---- 1 January 2027 (#6): kinds that can only be answered by comparing, or by knowing that
  // 0,5 and 0,50 are one number. Most are typed: no choice, and so no shape of a choice, to go by.

  "dec-count-right": define({
    type: "numeric",
    description:
      "Four short statements with <, = or > between two decimals: how many are right? At least one is about a decimal and the same decimal with a zero at the end.",
    params: z.object({ maxWhole }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      type Says = { a: Written; sign: "<" | "=" | ">"; b: Written };
      const right = randomInt(rng, 1, 4);
      const holds = (x: Says, way: Way) => {
        const [a, b] = [way(x.a), way(x.b)];
        return x.sign === "=" ? a === b : x.sign === "<" ? a < b : a > b;
      };
      // How many say "=" is drawn apart from how many are right, so the signs say nothing.
      const equals = randomInt(rng, 1, 2);
      const flags = (n: number) =>
        shuffle(
          rng,
          [0, 1, 2, 3].map((i) => i < n),
        );
      const all = until(() => {
        const [isRight, saysSame] = [flags(right), flags(equals)];
        const says = isRight.map((ok, i): Says => {
          const w = randomInt(rng, 0, maxWhole) * 100;
          const t = randomInt(rng, 1, 8);
          const a = rng() < 0.8 ? short(w + t * 10) : long(w + t * 10);
          const twin = a.text === dec(a.h, 1) ? long(a.h) : short(a.h);
          const same = ok ? saysSame[i] : !saysSame[i] && rng() < 0.6;
          const b = same
            ? twin
            : pick(rng, [
                () => long(a.h + randomInt(rng, 1, 9)),
                () => otherDecimal(rng, w, randomInt(rng, 0, t - 1)),
                () => otherDecimal(rng, w, randomInt(rng, t + 1, 9)),
              ])();
          const [x, y] = rng() < 0.5 ? [a, b] : [b, a];
          const less = x.h === y.h ? rng() < 0.5 : x.h < y.h === ok;
          return { a: x, sign: saysSame[i] ? "=" : less ? "<" : ">", b: y };
        });
        const count = (way: Way) => says.filter((x) => holds(x, way)).length;
        // The wrong way round would almost never fit with the rest; dec-order and the stories show it.
        const ways = WAYS.filter((way) => way !== NOT_SO.wrongWayRound);
        if (count(truly) !== right || ways.some((way) => count(way) === right)) return null;
        if (!different(says.flatMap((x, i) => (i ? [x.a.h > x.b.h ? x.a : x.b] : [])))) return null;
        return shuffle(rng, says);
      });
      const text = (x: Says) => `${x.a.text} ${x.sign} ${x.b.text}`;
      return {
        type: "numeric",
        prompt: d.q.howManyRight(all.map(text).join("\n")),
        answer: String(right),
        wrong: {},
        hint: d.hint.compareEach,
        workedStep: d.step.howManyRight(
          all
            .filter((x) => holds(x, truly))
            .map(text)
            .join("; "),
          String(right),
        ),
      };
    },
  }),

  "dec-count-between": define({
    type: "numeric",
    description:
      "Six decimals: how many are bigger than one and smaller than another (such as 0,4 and 0,6)? One is the smaller number again with a zero at the end.",
    params: z.object({ maxWhole }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      const w = randomInt(rng, 0, maxWhole) * 100;
      const inside = randomInt(rng, 1, 4);
      const { lo, hi, items } = until(() => {
        const t = randomInt(rng, 1, 6);
        const wide = randomInt(rng, 1, 3);
        const [lo, hi] = [short(w + t * 10), short(w + (t + wide) * 10)];
        const write = (h: number) => (h % 10 || rng() < 0.4 ? long(h) : short(h));
        const within = () =>
          rng() < 0.4
            ? long(lo.h + randomInt(rng, 1, 9))
            : write(randomInt(rng, lo.h + 1, hi.h - 1));
        const outside = () =>
          write(rng() < 0.5 ? randomInt(rng, w + 1, lo.h - 1) : randomInt(rng, hi.h, w + 99));
        const items = [
          long(lo.h),
          ...Array.from({ length: inside }, within),
          ...Array.from({ length: 5 - inside }, outside),
        ];
        if (!different(items) || items.some((x) => x.text === hi.text)) return null;
        const count = (way: Way) =>
          items.filter((x) => way(x) > way(lo) && way(x) < way(hi)).length;
        return WAYS.some((way) => count(way) === inside)
          ? null
          : { lo, hi, items: shuffle(rng, items) };
      });
      return {
        type: "numeric",
        prompt: d.q.howManyBetween(lo.text, hi.text, how(items)),
        answer: String(inside),
        wrong: {},
        hint: d.hint.compareAll,
        workedStep: d.step.howManyBetween(
          dec(lo.h, 2),
          dec(hi.h, 2),
          inOrder(items.filter((x) => x.h > lo.h && x.h < hi.h)),
          String(inside),
        ),
      };
    },
  }),

  "dec-count-bigger": define({
    type: "numeric",
    description: "Six decimals: how many are bigger than one decimal (such as 0,5)?",
    params: z.object({ maxWhole }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      const { ref, items, bigger } = sixAround(rng, 0, maxWhole);
      return {
        type: "numeric",
        prompt: d.q.howManyBigger(ref.text, how(items)),
        answer: String(bigger),
        wrong: {},
        hint: d.hint.compareAll,
        workedStep: d.step.howManyBigger(
          ref.text,
          dec(ref.h, 2),
          inOrder(items.filter((x) => x.h > ref.h)),
          String(bigger),
        ),
      };
    },
  }),

  "dec-digit-fits": define({
    type: "numeric",
    description:
      "A tenths digit is left out: the biggest digit that makes 0,□ < 0,62 true, or the smallest that makes 0,□5 > 0,6 true.",
    params: z.object({ maxWhole }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      const w = randomInt(rng, 0, maxWhole);
      const t = randomInt(rng, 2, 8);
      const u = randomInt(rng, 1, 9);
      const less = rng() < 0.5;
      // The digit beside the box ("": the box is the last digit), and the number on the other side.
      const [end, other] = pick(rng, [
        ["", dec(w * 100 + t * 10 + (rng() < 0.3 ? 0 : u), 2)],
        [String(u), dec(w * 100 + t * 10, 1)],
        [String(u), dec(w * 100 + t * 10 + randomInt(rng, 0, 9), 2)],
        [String(u), dec(w * 100 + t * 10 + randomInt(rng, 0, 9), 2)],
        [String(u), dec(w * 100 + t * 10 + randomInt(rng, 0, 9), 2)],
      ]);
      const value = (x: string) => parseDecimal(x)! / 10;
      const box = (digit: string | number) => `${w},${digit}${end}`;
      const fits = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) =>
        less ? value(box(x)) < value(other) : value(box(x)) > value(other),
      );
      const best = less ? Math.max(...fits) : Math.min(...fits);
      const next = less ? best + 1 : best - 1;
      const sign = less ? "<" : ">";
      const two = (x: string) => dec(value(x), 2);
      return {
        type: "numeric",
        prompt: (less ? d.q.biggestDigit : d.q.smallestDigit)(`${box("□")} ${sign} ${other}`),
        answer: String(best),
        wrong: {},
        hint: d.hint.digitFits,
        workedStep: d.step.digitFits(
          String(best),
          `${two(box(best))} ${sign} ${two(other)}`,
          String(next),
          two(box(next)),
          two(other),
          less,
        ),
      };
    },
  }),

  "dec-same-as": define({
    type: "numeric",
    description:
      "Five numbers, some as decimals and some in tenths or hundredths: how many are the same as one decimal (such as 0,50)?",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m);
      const t = randomInt(rng, 2, 9);
      const same = randomInt(rng, 1, 3);
      const ref = long(t * 10);
      const near = t < 9 ? t + 1 : t - 1;
      const { tenths, hundredths } = d.q;
      // Always one number in tenths and one in hundredths, each the same as 0,50 or not.
      const which = same === 2 ? shuffle(rng, [true, false]) : [same === 3, same === 3];
      const inTenths = which[0] ? tenths(String(t)) : tenths(String(pick(rng, [t * 10, near])));
      const inHundredths = which[1]
        ? hundredths(String(t * 10))
        : hundredths(String(pick(rng, [t, near * 10])));
      const wordsSame = [inTenths, inHundredths].filter((_, i) => which[i]);
      const items = [
        dec(t * 10, 1),
        dec(t * 10 + randomInt(rng, 1, 9), 2),
        dec(t, 2),
        inTenths,
        inHundredths,
      ];
      return {
        type: "numeric",
        prompt: d.q.howManySame(ref.text, shuffle(rng, items).join("; ")),
        answer: String(same),
        wrong: {},
        hint: d.hint.sameAs,
        workedStep: d.step.howManySame(
          ref.text,
          String(t),
          String(t * 10),
          [dec(t * 10, 1), ...wordsSame].join("; "),
          String(same),
        ),
      };
    },
  }),

  "dec-pair-story": define({
    type: "multiple_choice",
    description:
      "As dec-compare-story, with set shares of pairs: the same tenths (1,4 and 1,42), a zero at the end (1,50 and 1,6) and others. The two never have the same value.",
    params: z
      .object({
        maxWhole: z.number().int().min(1).max(9),
        sameTenths: z.number().min(0).max(0.5),
        zeroAtEnd: z.number().min(0).max(0.5),
      })
      .refine((s) => 2 * s.sameTenths + s.zeroAtEnd <= 1, {
        error: "with these shares the longer number would be bigger too often",
      }),
    reveals: NONE,
    generate: ({ maxWhole, ...shares }, rng, m) => {
      const d = dpackOf(m);
      const [p, q] = shuffle(rng, NAMES).slice(0, 2);
      // A bag, ribbon or bottle of 0 kg, m or litres is not a sensible story: at least 1.
      const [a, b] = unlikePair(rng, randomInt(rng, 1, maxWhole), shares);
      const story = pick(rng, [d.q.heavier, d.q.longer, d.q.more]);
      const who = a.h > b.h ? p : q;
      return {
        type: "multiple_choice",
        prompt: story(p, a.text, q, b.text),
        ...choices(
          rng,
          { key: who, label: who },
          [p, q].map((x) => ({ key: x, label: x })),
        ),
        hint: d.hint.compare,
        workedStep: d.step.story(dec(a.h, 2), dec(b.h, 2), who),
      };
    },
  }),

  "dec-further-story": define({
    type: "multiple_choice",
    description:
      "A long-jump story with three distances: who jumps further than the first child? Nobody, one of the others or both: always the same four choices, each as often right.",
    params: z.object({ maxWhole: z.number().int().min(1).max(3) }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      const [p, q, r] = shuffle(rng, NAMES).slice(0, 3);
      const ref = short(randomInt(rng, 1, maxWhole) * 100 + randomInt(rng, 2, 8) * 10);
      const w = Math.floor(ref.h / 100) * 100;
      const u = () => randomInt(rng, 1, 9);
      const t = (ref.h - w) / 10;
      const further = () =>
        rng() < 0.6 ? long(ref.h + u()) : otherDecimal(rng, w, randomInt(rng, t + 1, 9));
      const less = () => otherDecimal(rng, w, randomInt(rng, 1, t - 1));
      const key = pick(rng, ["nobody", "first", "second", "both"] as const);
      const yes = [key === "first" || key === "both", key === "second" || key === "both"];
      const [x, y] = until(() => {
        const one = yes.map((f) => (f ? further() : less()));
        // Somebody who jumps no further often jumps exactly as far: 1,50 m beside 1,5 m.
        const not = yes.flatMap((f, i) => (f ? [] : [i]));
        if (not.length && rng() < 0.5) one[pick(rng, not)] = long(ref.h);
        return different(one) ? one : null;
      });
      const options: DxChoice[] = [
        { key: "nobody", label: d.q.nobody },
        { key: "first", label: d.q.only(q) },
        { key: "second", label: d.q.only(r) },
        { key: "both", label: d.q.bothOf(q, r) },
      ];
      const answer = options.find((o) => o.key === key)!;
      return {
        type: "multiple_choice",
        prompt: d.q.jumps(p, ref.text, q, x.text, r, y.text),
        ...choices(rng, answer, options),
        hint: d.hint.compareAll,
        workedStep: d.step.jumps(p, dec(ref.h, 2), q, x.text, r, y.text, answer.label),
      };
    },
  }),

  "dec-parcel-story": define({
    type: "numeric",
    description:
      "A parcel may be 1,5 kg or less. Six masses: how many parcels may be sent, or how many are too heavy? One has exactly the limit, written with a zero at the end.",
    params: z.object({ maxWhole: z.number().int().min(1).max(5) }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      const { ref, items, bigger } = sixAround(rng, 1, maxWhole);
      const heavy = rng() < 0.5;
      const answer = String(heavy ? bigger : items.length - bigger);
      const list = inOrder(items.filter((x) => x.h > ref.h === heavy));
      return {
        type: "numeric",
        prompt: (heavy ? d.q.parcelsTooHeavy : d.q.parcelsAllowed)(ref.text, how(items)),
        answer,
        wrong: {},
        hint: d.hint.compareAll,
        workedStep: (heavy ? d.step.parcelsTooHeavy : d.step.parcelsAllowed)(
          ref.text,
          dec(ref.h, 2),
          list,
          answer,
        ),
      };
    },
  }),

  // ---- the earlier skill: tenths and hundredths as common fractions (Grade 6 Term 2) ----

  "tenths-to-hundredths": define({
    type: "numeric",
    description: "How many hundredths are the same as a number of tenths (1 to 9)?",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m);
      const t = randomInt(rng, 1, 9);
      return {
        type: "numeric",
        prompt: d.q.tenthsToHundredths(String(t)),
        answer: String(t * 10),
        wrong: {},
        hint: d.hint.tenths,
        workedStep: d.step.tenths(String(t), String(t * 10)),
      };
    },
  }),

  "hundredths-to-tenths": define({
    type: "numeric",
    description: "How many tenths are the same as a whole number of tens of hundredths?",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m);
      const t = randomInt(rng, 1, 9);
      return {
        type: "numeric",
        prompt: d.q.hundredthsToTenths(String(t * 10)),
        answer: String(t),
        wrong: {},
        hint: d.hint.tenths,
        workedStep: d.step.hundredthsToTenths(String(t * 10), String(t)),
      };
    },
  }),

  "tenths-compare": define({
    type: "multiple_choice",
    description:
      "Which is bigger: a fraction in tenths or one in hundredths (such as 3/10 or 25/100)?",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m);
      for (;;) {
        const t = randomInt(rng, 1, 9);
        const h = randomInt(rng, 1, 99);
        if (h === t * 10 || h % 10 === 0) continue;
        const a = `${t}/10`;
        const b = `${h}/100`;
        const big = t * 10 > h ? a : b;
        const opts = rng() < 0.5 ? [a, b] : [b, a];
        return {
          type: "multiple_choice",
          prompt: d.q.whichBigger,
          ...choices(
            rng,
            { key: big, label: big },
            opts.filter((o) => o !== big).map((o) => ({ key: o, label: o })),
          ),
          hint: d.hint.tenths,
          workedStep: d.step.fractionCompare(`${t * 10}/100`, b, big),
        };
      }
    },
  }),

  "tenths-order": define({
    type: "multiple_choice",
    description: "Which list goes from smallest to biggest: fractions in tenths and hundredths.",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m);
      for (;;) {
        // Values in hundredths; written as tenths when they are whole tenths.
        const xs = [randomInt(rng, 1, 9) * 10, randomInt(rng, 1, 99), randomInt(rng, 1, 99)];
        if (new Set(xs).size < 3 || xs.slice(1).some((x) => x % 10 === 0)) continue;
        const w = (x: number) => (x % 10 === 0 ? `${x / 10}/10` : `${x}/100`);
        const list = (ys: number[]) => ys.map(w).join("; ");
        const up = [...xs].sort((p, q) => p - q);
        // By the top numbers alone, and backwards: both must differ from the answer.
        const byTop = [...xs].sort(
          (p, q) => Number(w(p).split("/")[0]) - Number(w(q).split("/")[0]),
        );
        const options = [byTop, [...up].reverse()].map(list);
        if (options.includes(list(up)) || new Set(options).size < 2) continue;
        const key = (s: string): DxChoice => ({ key: s, label: s });
        return {
          type: "multiple_choice",
          prompt: d.q.whichOrder,
          ...choices(rng, key(list(up)), options.map(key)),
          hint: d.hint.tenths,
          workedStep: d.step.orderHundredths(up.map((x) => `${x}/100`).join("; ")),
        };
      }
    },
  }),

  "hundredths-shaded": define({
    type: "fraction",
    description:
      "A hundredths grid (the whole is 1) with some squares shaded: write the shaded part as a fraction.",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m);
      const h = randomInt(rng, 1, 99);
      const cells = Array.from({ length: h }, (_, i): [number, number] => [
        Math.floor(i / 10),
        i % 10,
      ]);
      return {
        type: "fraction",
        prompt: d.q.fractionShaded,
        visual: { kind: "grid", width: 10, height: 10, cells },
        answer: `${h}/100`,
        allowWhole: false,
        wrong: {},
        hint: d.hint.shaded,
        workedStep: d.step.fractionShaded(String(h)),
      };
    },
  }),
} as const;
