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
