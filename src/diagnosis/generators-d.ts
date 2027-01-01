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
import { dec } from "./decimals";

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

/**
 * How often each sort of pair is drawn, when a kind asks for it (1 January 2027: by chance alone
 * only 1 pair in 11 shared its tenths). One decimal is always written with one place, the other
 * with two, and the two never have the same value: a question with only the two numbers as
 * choices must have one right answer (0,5 and 0,50 belong to the kinds where "the same" is a choice).
 */
const pairShares = z
  .object({
    /** The same tenths: 0,4 and 0,42. The longer one is always bigger here. */
    sameTenths: z.number().min(0).max(1),
    /** Other tenths, the longer one ending in a zero: 0,50 and 0,6. */
    zeroAtEnd: z.number().min(0).max(1),
    /** Of all pairs with other tenths, how many where the longer one is smaller: 0,5 and 0,25. */
    longerSmaller: z.number().min(0).max(1),
  })
  .refine((s) => s.sameTenths + s.zeroAtEnd <= 1, { error: "the shares add up to more than 1" });

/** A decimal and how it is written. */
type Written = { h: number; text: string };
const written = (h: number, places?: 1 | 2): Written => ({ h, text: dec(h, places) });

/** Two decimals with the same whole part, drawn by `shares`; without them, as mixedLengthPair. */
function storyPair(
  rng: Rng,
  maxWhole: number,
  shares?: z.infer<typeof pairShares>,
): [Written, Written] {
  if (!shares) {
    const [a, b] = mixedLengthPair(rng, maxWhole);
    return [written(a), written(b)];
  }
  const w = randomInt(rng, 0, maxWhole) * 100;
  const sort = rng();
  let short: number;
  let long: number;
  if (sort < shares.sameTenths) {
    short = randomInt(rng, 1, 9) * 10;
    long = short + randomInt(rng, 1, 9);
  } else {
    const zero = sort < shares.sameTenths + shares.zeroAtEnd;
    const low = randomInt(rng, zero ? 1 : 0, 8);
    const high = randomInt(rng, low + 1, 9);
    const longSmaller = low === 0 || rng() < shares.longerSmaller;
    short = (longSmaller ? high : low) * 10;
    long = (longSmaller ? low : high) * 10 + (zero ? 0 : randomInt(rng, 1, 9));
  }
  const pair: [Written, Written] = [written(w + short, 1), written(w + long, 2)];
  return rng() < 0.5 ? pair : [pair[1], pair[0]];
}

// ---- three decimals: two of the same value (0,5 and 0,50) and one a few hundredths more (0,52) ----

type Sign = "<" | "=" | ">";
const sign = (a: number, b: number): Sign => (a < b ? "<" : a > b ? ">" : "=");
const tenthsOf = (x: Written) => Math.floor(x.h / 10);
const digitsOf = (x: Written) => Math.floor(x.h / 100) * 1000 + Number(x.text.split(",")[1]);
/** Three ways to compare two written decimals that do not work on these numbers. They only make
 * wrong choices a child may find likely; no conclusion is drawn from which one is tapped. */
const NOT_SO: ((a: Written, b: Written) => Sign)[] = [
  (a, b) => sign(digitsOf(a), digitsOf(b)), // the digits after the comma read as a whole number
  (a, b) => sign(tenthsOf(a), tenthsOf(b)), // only the tenths looked at
  (a, b) => sign(b.h, a.h), // the right comparison, said the wrong way round
];
const truly = (a: Written, b: Written) => sign(a.h, b.h);

/** 0,5 and 0,50 in either order, and 0,52: numbers for the kinds where "the same" is a choice. */
function sameAndMore(rng: Rng, lowWhole: number, highWhole: number) {
  const x = randomInt(rng, lowWhole, highWhole) * 100 + randomInt(rng, 1, 9) * 10;
  const same: [Written, Written] =
    rng() < 0.5 ? [written(x, 1), written(x, 2)] : [written(x, 2), written(x, 1)];
  return { same, more: written(x + randomInt(rng, 1, 9), 2) };
}
const twoPlaces = (xs: Written[]) => xs.map((x) => dec(x.h, 2)).join("; ");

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
    params: z.object({
      maxWhole: z.number().int().min(1).max(9),
      pairs: pairShares.optional(),
    }),
    reveals: NONE,
    generate: ({ maxWhole, pairs }, rng, m) => {
      const d = dpackOf(m);
      const [p, q] = shuffle(rng, NAMES).slice(0, 2);
      let [a, b] = storyPair(rng, maxWhole, pairs);
      // A bag, ribbon or bottle of 0 kg, m or litres is not a sensible story: at least 1.
      const one = (x: Written): Written => ({ h: x.h + 100, text: x.text.replace(/^0/, "1") });
      if (a.h < 100) [a, b] = [one(a), one(b)];
      const story = pick(rng, [d.q.heavier, d.q.longer, d.q.more]);
      const who = a.h > b.h ? p : q;
      return {
        type: "multiple_choice",
        prompt: story(p, a.text, q, b.text),
        ...choices(rng, { key: who, label: who }, [
          { key: who === p ? q : p, label: who === p ? q : p },
        ]),
        hint: d.hint.compare,
        workedStep: d.step.story(dec(a.h, 2), dec(b.h, 2), who),
      };
    },
  }),

  "dec-compare-signs": define({
    type: "multiple_choice",
    description:
      "The same three decimals with <, = and > between them in four ways: which is right? Two have the same value (0,5 and 0,50), one is a few hundredths more (0,52).",
    params: z.object({ maxWhole }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      const { same, more } = sameAndMore(rng, 0, maxWhole);
      // The bigger one first or last. In the middle, two of the wrong choices could be alike.
      const row = rng() < 0.5 ? [...same, more] : [more, ...same];
      const chain = (how: typeof truly): DxChoice => {
        const s = `${row[0].text} ${how(row[0], row[1])} ${row[1].text} ${how(row[1], row[2])} ${row[2].text}`;
        return { key: s, label: s };
      };
      const right = chain(truly);
      return {
        type: "multiple_choice",
        prompt: d.q.whichSigns,
        ...choices(rng, right, NOT_SO.map(chain)),
        hint: d.hint.compareAll,
        workedStep: d.step.signs(twoPlaces(row), right.label),
      };
    },
  }),

  "dec-who-is-right": define({
    type: "multiple_choice",
    description:
      "Two children each say one thing: one about a decimal and the same decimal with a zero at the end (true or false), one about two decimals with the same tenths. Who is right?",
    params: z.object({ maxWhole }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      const [p, q] = shuffle(rng, NAMES).slice(0, 2);
      const one = sameAndMore(rng, 0, maxWhole).same;
      const two = sameAndMore(rng, 0, maxWhole);
      const base = two.same.find((x) => x.text.split(",")[1].length === 1)!;
      const zeroLast = [...one].sort((a, b) => a.text.length - b.text.length);
      const aboutSame = rng() < 0.5;
      // "0,5 is the same as 0,50" (true), or "0,50 is bigger than 0,5" (not true).
      const zero = aboutSame
        ? { says: d.q.saysSame(one[0].text, one[1].text), right: true }
        : { says: d.q.saysBigger(zeroLast[1].text, zeroLast[0].text), right: false };
      // "0,72 is bigger than 0,7": always true.
      const tenths = { says: d.q.saysBigger(two.more.text, base.text), right: true };
      const [first, second] = rng() < 0.5 ? [zero, tenths] : [tenths, zero];
      const options: DxChoice[] = [
        { key: "both", label: d.q.both },
        { key: "first", label: d.q.only(p) },
        { key: "second", label: d.q.only(q) },
        { key: "neither", label: d.q.neither },
      ];
      const key = first.right
        ? second.right
          ? "both"
          : "first"
        : second.right
          ? "second"
          : "neither";
      const answer = options.find((o) => o.key === key)!;
      return {
        type: "multiple_choice",
        prompt: d.q.whoIsRight(p, first.says, q, second.says),
        ...choices(rng, answer, options),
        hint: d.hint.compareAll,
        workedStep: d.step.whoIsRight(
          zeroLast[0].text,
          zeroLast[1].text,
          dec(two.more.h, 2),
          dec(base.h, 2),
          answer.label,
        ),
      };
    },
  }),

  "dec-same-story": define({
    type: "multiple_choice",
    description:
      "A long-jump story with three distances (1,5 m, 1,50 m, 1,52 m): who jumps the same distance as the first child, and who jumps further?",
    params: z.object({ maxWhole: z.number().int().min(1).max(3) }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      const [p, q, r] = shuffle(rng, NAMES).slice(0, 3);
      const { same, more } = sameAndMore(rng, 1, maxWhole);
      const [first] = same;
      const [x, y] = rng() < 0.5 ? [same[1], more] : [more, same[1]];
      const choice = (how: typeof truly): DxChoice => {
        const [s, t] = [how(x, first), how(y, first)];
        const names = (want: Sign) =>
          [s === want ? q : "", t === want ? r : ""].filter(Boolean).join(d.q.and) || d.q.nobody;
        return { key: `${s} ${t}`, label: d.q.sameAndFurther(names("="), names(">")) };
      };
      const right = choice(truly);
      return {
        type: "multiple_choice",
        prompt: d.q.jumps(p, first.text, q, x.text, r, y.text),
        ...choices(rng, right, NOT_SO.map(choice)),
        hint: d.hint.compareAll,
        workedStep: d.step.threeStory(twoPlaces([first, x, y]), right.label),
      };
    },
  }),

  "dec-exact-story": define({
    type: "multiple_choice",
    description:
      "An exact amount is needed (a 1,5 m plank, 1,5 kg of flour) and there are two to choose from (1,50 and 1,52): which is just right, and which is too much?",
    params: z.object({ maxWhole: z.number().int().min(1).max(5) }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      const { same, more } = sameAndMore(rng, 1, maxWhole);
      const [need] = same;
      const [x, y] = rng() < 0.5 ? [same[1], more] : [more, same[1]];
      const story = pick(rng, [d.q.plank, d.q.flour]);
      const choice = (how: typeof truly): DxChoice => {
        const [s, t] = [how(x, need), how(y, need)];
        return { key: `${s} ${t}`, label: story.choice(s, t) };
      };
      const right = choice(truly);
      return {
        type: "multiple_choice",
        prompt: story.ask(need.text, x.text, y.text),
        ...choices(rng, right, NOT_SO.map(choice)),
        hint: d.hint.compareAll,
        workedStep: d.step.threeStory(twoPlaces([need, x, y]), right.label),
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
