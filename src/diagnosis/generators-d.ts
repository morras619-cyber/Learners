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

// ---- comparing written decimals (drafted 1 January 2027, #6) ----

/** A decimal and how it is written: 0,5 and 0,50 are two writings of one number. */
type Written = { h: number; text: string };
const short = (h: number): Written => ({ h, text: dec(h, 1) });
const long = (h: number): Written => ({ h, text: dec(h, 2) });

/** Draws again until `make` gives something (a few draws are usually enough). */
function until<T>(make: () => T | null): T {
  for (let i = 0; i < 200_000; i++) {
    const x = make();
    if (x) return x;
  }
  throw new Error("no question of this kind found");
}
const different = (xs: Written[]) => new Set(xs.map((x) => x.h)).size === xs.length;
/** A decimal with this tenths digit: 0,7 or 0,70 or 0,73 (never 0 or 0,0). */
function otherDecimal(rng: Rng, w: number, tenth: number): Written {
  const how = tenth > 0 ? rng() : 1;
  if (how < 0.35) return short(w + tenth * 10);
  return long(w + tenth * 10 + (how < 0.6 ? 0 : randomInt(rng, 1, 9)));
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

/**
 * Three sorts of pair, each with one decimal place and two: only these can go wrong.
 *  - twins: 0,5 and 0,50 (the same);
 *  - less: 0,5 and 0,45 (the longer one is smaller);
 *  - more: 0,5 and 0,57 (the same tenths, the longer one is bigger).
 * Reading decimals wrongly means being wrong about one sort or more. Each later-check kind is made
 * of two sorts, and each sort is in two of the three kinds, so a child who is always wrong about a
 * sort is wrong on two kinds of three, whatever the reason. Nothing here knows the reasons.
 */
type Sort = "twins" | "less" | "more";
type Sign = "<" | "=" | ">";
const SORTS: Sort[] = ["twins", "less", "more"];
const signOf = (a: Written, b: Written): Sign => (a.h === b.h ? "=" : a.h < b.h ? "<" : ">");

/** The longer number that makes this sort of pair with a short one, whose tenths are 2 to 9. */
function longerFor(rng: Rng, sort: Sort, a: Written): Written {
  if (sort === "twins") return long(a.h);
  if (sort === "more") return long(a.h + randomInt(rng, 1, 9));
  // Often the tenths just below: 0,5 and 0,45. Never 0,05: read as 5, it would seem the same.
  const t = (a.h % 100) / 10;
  const low = rng() < 0.5 ? t - 1 : randomInt(rng, 1, t - 1);
  return long(a.h - (a.h % 100) + low * 10 + randomInt(rng, 1, 9));
}
const shortOne = (rng: Rng, maxWhole: number) =>
  short(randomInt(rng, 0, maxWhole) * 100 + randomInt(rng, 2, 9) * 10);

/**
 * Something said about a pair, such that a child who judges the pair wrongly is wrong about it:
 * twins are said to be the same (true); of another pair the longer number is said to be bigger
 * (true of "more", false of "less"). So how it looks does not tell if it is true.
 */
type Said = { a: Written; sign: Sign; b: Written };
function saying(rng: Rng, sort: Sort, maxWhole: number): Said {
  const a = shortOne(rng, maxWhole);
  const b = longerFor(rng, sort, a);
  if (sort === "twins") return rng() < 0.5 ? { a, sign: "=", b } : { a: b, sign: "=", b: a };
  return rng() < 0.5 ? { a, sign: "<", b } : { a: b, sign: ">", b: a };
}
const isTrue = (x: Said) => signOf(x.a, x.b) === x.sign;

/** "Which is right?" about two things said: only one, only the other, both or neither. */
function whichRight(
  sorts: [Sort, Sort],
  look: "lines" | "choices",
  { maxWhole }: { maxWhole: number },
  rng: Rng,
  m: Messages,
): DxQuestion {
  const d = dpackOf(m);
  const two = until(() => {
    const two = shuffle(rng, sorts).map((sort) => saying(rng, sort, maxWhole));
    return different([...two.map((x) => (x.a.text.length < x.b.text.length ? x.a : x.b))])
      ? two
      : null;
  });
  const inWords = look === "lines" && rng() < 0.5;
  const text = (x: Said) =>
    inWords ? d.q.said[x.sign](x.a.text, x.b.text) : `${x.a.text} ${x.sign} ${x.b.text}`;
  const only =
    look === "lines" ? [d.q.onlyFirst, d.q.onlySecond] : two.map((x) => d.q.only(text(x)));
  const options: DxChoice[] = [
    { key: "first", label: only[0] },
    { key: "second", label: only[1] },
    { key: "both", label: d.q.both },
    { key: "neither", label: d.q.neither },
  ];
  const [p, q] = two.map(isTrue);
  const key = p ? (q ? "both" : "first") : q ? "second" : "neither";
  return {
    type: "multiple_choice",
    prompt: look === "lines" ? `${d.q.whichRight}\n${two.map(text).join("\n")}` : d.q.whichRight,
    // Always in the same order, so that there is less to read the second time.
    choices: options,
    answer: key,
    wrong: {},
    hint: d.hint.compareEach,
    workedStep: d.step.whichRight(
      two.map((x) => `${dec(x.a.h, 2)} ${signOf(x.a, x.b)} ${dec(x.b.h, 2)}`).join("; "),
      options.find((o) => o.key === key)!.label,
    ),
  };
}

/** The digit string after the comma read as a whole number (only to make lists that differ). */
const afterComma = (h: number) => Number(dec(h).split(",")[1] ?? "0");

const maxWhole = z.number().int().min(0).max(9);

const digitValue = define({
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
});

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

  "dec-digit-value": digitValue,

  /** The same question for practice: a stored row never changes its use (import.ts). */
  "dec-digit-place": digitValue,

  "dec-sign": define({
    type: "multiple_choice",
    description:
      "0,5 □ 0,50: <, = or >? Equal shares of the same number with a zero at the end, a longer number that is smaller, and one with the same tenths.",
    params: z.object({ maxWhole }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      const one = shortOne(rng, maxWhole);
      const [a, b] = shuffle(rng, [one, longerFor(rng, pick(rng, SORTS), one)]);
      const sign = signOf(a, b);
      return {
        type: "multiple_choice",
        prompt: d.q.whichSign(a.text, b.text),
        choices: ["<", "=", ">"].map((s) => ({ key: s, label: s })),
        answer: sign,
        wrong: {},
        hint: d.hint.compare,
        workedStep: d.step.sign(`${dec(a.h, 2)} ${sign} ${dec(b.h, 2)}`),
      };
    },
  }),

  "dec-signs-line": define({
    type: "multiple_choice",
    description:
      "Which line is right: 0,50 = 0,5 < 0,57? The three numbers stay the same in every choice; only the signs differ. Two of the three sorts of pair at a time.",
    params: z.object({ maxWhole }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      const a = shortOne(rng, maxWhole);
      const out = pick(rng, SORTS);
      const [x, y] = shuffle(
        rng,
        SORTS.filter((s) => s !== out),
      ).map((s) => longerFor(rng, s, a));
      const right: [Sign, Sign] = [signOf(x, a), signOf(a, y)];
      const wrong = right.map((r) =>
        pick(
          rng,
          (["<", "=", ">"] as const).filter((s) => s !== r),
        ),
      );
      const line = (p: Sign, q: Sign): DxChoice => {
        const text = `${x.text} ${p} ${a.text} ${q} ${y.text}`;
        return { key: text, label: text };
      };
      return {
        type: "multiple_choice",
        prompt: d.q.whichLine,
        // Each sign is right in two of the four lines, so no line stands out.
        ...choices(rng, line(...right), [
          line(wrong[0], right[1]),
          line(right[0], wrong[1]),
          line(wrong[0], wrong[1]),
        ]),
        hint: d.hint.compareAll,
        workedStep: d.step.line(
          `${dec(x.h, 2)} ${right[0]} ${dec(a.h, 2)} ${right[1]} ${dec(y.h, 2)}`,
        ),
      };
    },
  }),

  "dec-four-in-order": define({
    type: "multiple_choice",
    description:
      "Four decimals from smallest to biggest, such as 0,45 < 0,5 = 0,50 < 0,57: which line is right? All three sorts of pair.",
    params: z.object({ maxWhole }),
    reveals: NONE,
    generate: ({ maxWhole }, rng, m) => {
      const d = dpackOf(m);
      const a = shortOne(rng, maxWhole);
      const [twin, less, more] = SORTS.map((s) => longerFor(rng, s, a));
      // Where each longer number stands beside the short one (0), rightly and wrongly.
      const right = [0, -1, 1];
      const wrong = [pick(rng, [-0.2, 0.2, 0.2]), pick(rng, [0.5, 2]), pick(rng, [0, -0.5, -2])];
      const line = (off: boolean[]): DxChoice => {
        const at = [twin, less, more]
          .map((w, i) => ({ w, p: off[i] ? wrong[i] : right[i] }))
          .concat({ w: a, p: 0 })
          .sort((p, q) => p.p - q.p || p.w.text.length - q.w.text.length || p.w.h - q.w.h);
        const text = at
          .map((z, i) => (i ? (at[i - 1].p === z.p ? " = " : " < ") : "") + z.w.text)
          .join("");
        return { key: text, label: text };
      };
      // One number in the wrong place, another one, and that one with the third.
      const [i, j, k] = shuffle(rng, [0, 1, 2]);
      const off = (...n: number[]) => line([0, 1, 2].map((x) => n.includes(x)));
      const answer = off();
      return {
        type: "multiple_choice",
        prompt: d.q.whichOrder,
        ...choices(rng, answer, [off(i), off(j), off(j, k)]),
        hint: d.hint.compareAll,
        workedStep: d.step.order([less, a, twin, more].map((x) => dec(x.h, 2)).join("; ")),
      };
    },
  }),

  "dec-right-less": define({
    type: "multiple_choice",
    description:
      "Two things said, which is right? About 0,5 and 0,50, and about a longer number that is smaller (0,45 > 0,5).",
    params: z.object({ maxWhole }),
    reveals: NONE,
    generate: (p, rng, m) => whichRight(["twins", "less"], "lines", p, rng, m),
  }),

  "dec-right-more": define({
    type: "multiple_choice",
    description:
      "Two things said, which is right? About 0,5 and 0,50, and about a longer number with the same tenths (0,57 > 0,5). Looks like dec-right-less on purpose: only comparing tells them apart.",
    params: z.object({ maxWhole }),
    reveals: NONE,
    generate: (p, rng, m) => whichRight(["twins", "more"], "lines", p, rng, m),
  }),

  "dec-right-two": define({
    type: "multiple_choice",
    description:
      "Which is right: 0,57 > 0,5 or 0,45 > 0,5 (other numbers each time), both or neither? One longer number is bigger and one is smaller.",
    params: z.object({ maxWhole }),
    reveals: NONE,
    generate: (p, rng, m) => whichRight(["less", "more"], "choices", p, rng, m),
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
