/**
 * IDEA CHECKS (Stage 49b-3, plan 5.1-5.3): short questions that test one idea. CODE makes the
 * numbers, works out the right answer, and works out what a child missing each idea would most
 * likely answer (through the mix-up that idea leads to). The words are content
 * (data/diagnostics/grade6_fractions_ideas.json); this file only fills in numbers.
 *
 * Honest by construction (correction D):
 *  - Two mix-ups that give the same answer point to the SAME choice: the check cannot tell them
 *    apart for those numbers, and `separates` (why.ts) says so.
 *  - A mix-up whose answer equals the right answer predicts the right choice; a wrong choice is
 *    never equal in value to the right one (no second right answer).
 *  - The sweep (`separationSweep`) shows the teacher how often each check can tell ideas apart.
 *
 * DRAFT for the teacher: does each check test the idea it claims to?
 */
import type { Misconception } from "@/diagnosis/generators";
import { pick, randomInt, shuffle, type Rng } from "@/practice/numbers";
import type { Idea } from "./fractions-ideas";
import { fill, type IdeaContent } from "./idea-content";
import type { IdeaPicture, Lang } from "./idea-pictures";
import { separates, type CheckInstance } from "./why";

type Vars = Record<string, number>;
/** A choice: maths written the same in both languages, or a word from the content file. */
export type Choice = { id: string; word?: string };
export type Prediction = { idea: Idea; mixUp: Misconception; answer: string };
export type MadeQuestion = { key: string; vars: Vars; picture?: IdeaPicture; choices: Choice[] };
export type MadeCheck = Omit<CheckInstance<MadeQuestion>, "predicted"> & {
  predicted: Prediction[];
};

type Option = { id: string; value: number | null; word?: string };
/** A wrong option; with an idea and mix-up it is a PREDICTION. `expectRight` marks a prediction
 * designed to be the right answer (a child missing only that idea would get this check right). */
type Wrong = Option & { idea?: Idea; mixUp?: Misconception; expectRight?: true };

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const F = (n: number, d: number): Option => ({ id: `${n}/${d}`, value: n / d });
const N = (n: number, unit = ""): Option => ({
  id: unit === "%" ? `${n}%` : `${unit}${n}`,
  value: n,
});
const W = (word: string): Option => ({ id: `w:${word}`, value: null, word });
/** A mixed number as a child writes it, NOT simplified (CAPS Grade 6 p. 227): "6 2/4", "3/4", "5". */
const M = (whole: number, n: number, d: number): Option => ({
  id: n === 0 ? `${whole}` : whole === 0 ? `${n}/${d}` : `${whole} ${n}/${d}`,
  value: whole + n / d,
});
/** n/d written as a mixed number with the same bottom number: 54/4 -> "13 2/4". */
const asMixed = (n: number, d: number) => M(Math.floor(n / d), n % d, d);
const same = (a: number | null, b: number | null) =>
  a !== null && b !== null && Math.abs(a - b) < 1e-9;

/**
 * The choices and predictions from the right answer and the wrong ones.
 *
 * No accidental collisions (founder review, 8 December 2026): if, for these numbers, a predicted
 * answer equals the right answer (unless designed to, `expectRight`) or another prediction, the
 * numbers are thrown away (null) and new ones are made. So an example never shows a check that
 * cannot tell a child's two ways of thinking apart. A plain wrong option equal in value to the
 * right answer, or to an earlier option, is dropped (never a second right answer). Needs at
 * least 3 choices.
 */
function build(
  rng: Rng,
  key: string,
  vars: Vars,
  correct: Option,
  wrongs: Wrong[],
  picture?: IdeaPicture,
): MadeCheck | null {
  const options: Option[] = [correct];
  const predicted: Prediction[] = [];
  const isRight = (o: Option) => o.id === correct.id || same(o.value, correct.value);
  for (const w of wrongs) {
    const prediction = !!(w.idea && w.mixUp);
    if (w.expectRight) {
      if (!isRight(w)) throw new Error(`${key}: a prediction marked right is not right`);
      predicted.push({ idea: w.idea!, mixUp: w.mixUp!, answer: correct.id });
      continue;
    }
    if (isRight(w)) {
      if (prediction) return null;
      continue;
    }
    const twin = options.find((o) => o.id === w.id || same(o.value, w.value));
    if (twin && prediction && predicted.some((p) => p.answer === twin.id)) return null;
    if (!twin) options.push({ id: w.id, value: w.value, word: w.word });
    if (prediction) predicted.push({ idea: w.idea!, mixUp: w.mixUp!, answer: twin?.id ?? w.id });
  }
  if (options.length < 3) return null;
  const choices = shuffle(rng, options).map((o) =>
    o.word ? { id: o.id, word: o.word } : { id: o.id },
  );
  return { question: { key, vars, picture, choices }, correct: correct.id, predicted };
}

export type CheckKind = {
  idea: Idea;
  /**
   * Made and shown to the teacher, but NOT used as evidence or to choose between ideas until a
   * teacher has reviewed its predicted wrong answers (founder instruction, revision 2).
   */
  reviewOnly?: true;
  /** How the question is shown: a picture, numbers only, or a short story. */
  shown: "picture" | "numbers" | "story";
  /** Which "How did you work it out?" choices fit (content reasons.forKind). */
  reasonKind: string;
  make: (rng: Rng) => MadeCheck | null;
};

export const IDEA_CHECKS: Record<string, CheckKind> = {
  I1_name_shaded: {
    idea: "I1",
    shown: "picture",
    reasonKind: "picture",
    make(rng) {
      const d = randomInt(rng, 3, 10),
        n = randomInt(rng, 1, d - 1);
      if (n === d - n) return null;
      return build(
        rng,
        "I1_name_shaded",
        { n, d },
        F(n, d),
        [
          { ...F(d, n), idea: "I1", mixUp: "FRACTION_UPSIDE_DOWN" },
          { ...F(n, d - n), idea: "I7", mixUp: "PART_TO_PART" },
          F(d - n, d),
        ],
        { kind: "strips", rows: [{ d, n }] },
      );
    },
  },
  I1_unit_compare: {
    idea: "I1",
    shown: "numbers",
    reasonKind: "compare",
    make(rng) {
      const small = randomInt(rng, 2, 8),
        big = randomInt(rng, small + 1, 12);
      const [a, b] = shuffle(rng, [small, big]);
      return build(rng, "I1_unit_compare", { a, b }, F(1, small), [
        { ...F(1, big), idea: "I1", mixUp: "WHOLE_NUMBER_THINKING" },
        W("same"),
      ]);
    },
  },
  I1_same_bottom_add: {
    idea: "I1",
    shown: "numbers",
    reasonKind: "add_subtract",
    make(rng) {
      const d = randomInt(rng, 5, 12),
        a = randomInt(rng, 1, d - 2),
        b = randomInt(rng, 1, d - 1 - a);
      return build(rng, "I1_same_bottom_add", { a, b, d }, F(a + b, d), [
        { ...F(a + b, 2 * d), idea: "I1", mixUp: "ADDS_TOPS_AND_BOTTOMS" },
        // Missing only "same-size pieces", a child still adds same-size pieces correctly.
        { ...F(a + b, d), idea: "I3", mixUp: "NO_COMMON_DENOMINATOR", expectRight: true },
        N(a + b),
      ]);
    },
  },
  I2_strip_equiv: {
    idea: "I2",
    shown: "picture",
    reasonKind: "equivalent",
    make(rng) {
      const b = randomInt(rng, 2, 5),
        a = randomInt(rng, 1, b - 1),
        k = randomInt(rng, 2, 4);
      if (gcd(a, b) !== 1 || k * b > 20) return null;
      return build(
        rng,
        "I2_strip_equiv",
        { a, b, kb: k * b },
        N(k * a),
        [{ ...N(a + (k - 1) * b), idea: "I2", mixUp: "EQUIV_ADDS_SAME_NUMBER" }, N(a)],
        {
          kind: "strips",
          rows: [
            { d: b, n: a, label: `${a}/${b}` },
            { d: k * b, n: 0, label: "?" },
          ],
        },
      );
    },
  },
  I2_numberline_same: {
    idea: "I2",
    shown: "picture",
    reasonKind: "equivalent",
    make(rng) {
      const b = randomInt(rng, 2, 5),
        a = randomInt(rng, 1, b - 1),
        k = randomInt(rng, 2, 4);
      const kb = k * b;
      if (gcd(a, b) !== 1 || kb > 12) return null;
      return build(
        rng,
        "I2_numberline_same",
        { a, b },
        F(k * a, kb),
        [
          { ...F(a + (k - 1) * b, kb), idea: "I2", mixUp: "EQUIV_ADDS_SAME_NUMBER" },
          F(a, kb),
          F(a + 1, b + 1),
        ],
        {
          kind: "numberLine",
          max: 1,
          ticks: [kb],
          tickLabels: false,
          points: [{ at: [a, b], label: `${a}/${b}` }],
          jumps: [],
        },
      );
    },
  },
  I3_add_different: {
    idea: "I3",
    shown: "picture",
    reasonKind: "add_subtract",
    make(rng) {
      const b = randomInt(rng, 2, 5),
        k = randomInt(rng, 2, 4),
        kb = k * b;
      const a = randomInt(rng, 1, b - 1),
        c = randomInt(rng, 1, kb - 1);
      if (kb > 12 || k * a + c >= kb || gcd(k * a + c, kb) !== 1) return null;
      return build(
        rng,
        "I3_add_different",
        { a, b, c, kb },
        F(k * a + c, kb),
        [
          { ...F(a + c, b + kb), idea: "I1", mixUp: "ADDS_TOPS_AND_BOTTOMS" },
          { ...F(a + c, kb), idea: "I3", mixUp: "NO_COMMON_DENOMINATOR" },
        ],
        {
          kind: "strips",
          rows: [
            { d: b, n: a, label: `${a}/${b}` },
            { d: kb, n: c, label: `${c}/${kb}` },
          ],
        },
      );
    },
  },
  I3_which_change: {
    idea: "I3",
    shown: "numbers",
    reasonKind: "add_subtract",
    make(rng) {
      const b = randomInt(rng, 2, 5),
        k = randomInt(rng, 2, 4),
        kb = k * b;
      const a = randomInt(rng, 1, b - 1),
        c = randomInt(rng, 1, kb - 1);
      if (kb > 12) return null;
      return build(rng, "I3_which_change", { a, b, c, kb, ka: k * a, sum: b + kb }, W("change"), [
        { ...W("nothing"), idea: "I3", mixUp: "NO_COMMON_DENOMINATOR" },
        { ...W("add_bottoms"), idea: "I1", mixUp: "ADDS_TOPS_AND_BOTTOMS" },
        // No prediction for I2 (founder review): changing the pieces needs equivalence itself, so
        // this check cannot tell I2 from I3. A teacher may add one after validating it.
      ]);
    },
  },
  I4_mixed_picture: {
    idea: "I4",
    shown: "picture",
    reasonKind: "mixed",
    make(rng) {
      const w = randomInt(rng, 1, 3),
        d = randomInt(rng, 2, 8),
        n = randomInt(rng, 1, d - 1);
      const rows = [...Array.from({ length: w }, () => ({ d, n: d })), { d, n }];
      return build(
        rng,
        "I4_mixed_picture",
        { w, n, d },
        { id: `${w} ${n}/${d}`, value: w + n / d },
        [{ ...F(n, d), idea: "I4", mixUp: "MIXED_DROPS_WHOLE" }, F(w + n, d)],
        { kind: "strips", rows },
      );
    },
  },
  // Mixed numbers: add or take away, wholes and parts separately, regrouping when needed (CAPS
  // Grade 6 p. 227: 2 3/5 + 3 4/5 = 5 7/5 = 6 2/5). Converting to improper fractions is NOT
  // tested: CAPS p. 227 says learners are not expected to know rules for converting.
  I4_add_mixed: {
    idea: "I4",
    shown: "numbers",
    reasonKind: "mixed",
    make(rng) {
      const d = randomInt(rng, 3, 8),
        a = randomInt(rng, 1, 4),
        c = randomInt(rng, 1, 4),
        b = randomInt(rng, 1, d - 1),
        e = randomInt(rng, 1, d - 1);
      if (b + e <= d) return null; // the parts must make more than a whole: regrouping needed
      return build(rng, "I4_add_mixed", { a, b, c, e, d }, M(a + c + 1, b + e - d, d), [
        { ...F(b + e, d), idea: "I4", mixUp: "MIXED_DROPS_WHOLE" },
        { ...M(a + c, b + e, 2 * d), idea: "I1", mixUp: "ADDS_TOPS_AND_BOTTOMS" },
        // Regrouped the parts but did not add the new whole: a regrouping slip, no idea predicted.
        M(a + c, b + e - d, d),
      ]);
    },
  },
  I4_subtract_mixed: {
    idea: "I4",
    shown: "numbers",
    reasonKind: "mixed",
    make(rng) {
      const d = randomInt(rng, 3, 8),
        c = randomInt(rng, 1, 3),
        a = c + randomInt(rng, 2, 4),
        b = randomInt(rng, 1, d - 2),
        e = randomInt(rng, b + 1, d - 1); // e > b: a whole must be broken into parts
      return build(rng, "I4_subtract_mixed", { a, b, c, e, d }, M(a - c - 1, d + b - e, d), [
        { ...M(a - c, e - b, d), idea: "I4", mixUp: "MIXED_SUBTRACTS_BACKWARDS" },
        // Broke a whole into parts but did not take it from the wholes: no idea predicted.
        M(a - c, d + b - e, d),
        M(a - c - 1, e - b, d),
      ]);
    },
  },
  I5_share_groups: {
    idea: "I5",
    shown: "picture",
    reasonKind: "of_amount",
    make(rng) {
      const d = randomInt(rng, 3, 6),
        m = randomInt(rng, 2, 6),
        a = randomInt(rng, 2, d - 1);
      const total = d * m;
      if (total % a !== 0) return null;
      const swap: Wrong[] = [{ ...N((total / a) * d), idea: "I1", mixUp: "OF_SWAPS_NUMBERS" }];
      return build(
        rng,
        "I5_share_groups",
        { a, d, N: total },
        N(a * m),
        [{ ...N(m), idea: "I5", mixUp: "OF_DIVIDES_ONLY" }, ...swap, N(total * d)],
        { kind: "groups", groups: d, per: m, take: 0, half: false },
      );
    },
  },
  I5_bar_amount: {
    idea: "I5",
    shown: "picture",
    reasonKind: "of_amount",
    make(rng) {
      const d = randomInt(rng, 3, 6),
        m = randomInt(rng, 2, 12),
        a = randomInt(rng, 2, d - 1);
      const total = d * m;
      if (total % a !== 0) return null;
      const swap: Wrong[] = [{ ...N((total / a) * d, "R"), idea: "I1", mixUp: "OF_SWAPS_NUMBERS" }];
      return build(
        rng,
        "I5_bar_amount",
        { a, d, N: total },
        N(a * m, "R"),
        [{ ...N(m, "R"), idea: "I5", mixUp: "OF_DIVIDES_ONLY" }, ...swap, N(total * d, "R")],
        {
          kind: "bar",
          whole: `R${total}`,
          parts: Array.from({ length: d }, () => ({
            size: 1,
            shaded: false,
            colour: "teal" as const,
          })),
        },
      );
    },
  },
  // CAPS Grade 6 pp. 226-227: answers can be a whole number, a fraction or a mixed number
  // (1/4 of 18, then 3/4 of 18). REVIEW ONLY: a wrong answer here may come from handling the
  // left-over part (for example dropping it), not from the idea, so it is not evidence yet.
  I5_mixed_answer: {
    idea: "I5",
    shown: "numbers",
    reasonKind: "of_amount",
    reviewOnly: true,
    make(rng) {
      const d = pick(rng, [3, 4, 5, 8, 10]),
        a = randomInt(rng, 2, d - 1),
        total = randomInt(rng, d + 1, 30);
      if ((a * total) % d === 0) return null; // the answer must not be a whole number
      return build(rng, "I5_mixed_answer", { a, d, N: total }, asMixed(a * total, d), [
        { ...asMixed(total, d), idea: "I5", mixUp: "OF_DIVIDES_ONLY" },
        { ...asMixed(total * d, a), idea: "I1", mixUp: "OF_SWAPS_NUMBERS" },
        // Shared, took the groups, but dropped the part left over: no idea predicted.
        N(a * Math.floor(total / d)),
        N(a * total),
      ]);
    },
  },
  I6_fraction_to_percent: {
    idea: "I6",
    shown: "numbers",
    reasonKind: "percent",
    make(rng) {
      const d = pick(rng, [2, 4, 5, 10, 20, 25, 50]),
        n = randomInt(rng, 1, d - 1);
      if (gcd(n, d) !== 1) return null;
      return build(rng, "I6_fraction_to_percent", { n, d }, N((100 * n) / d, "%"), [
        { ...N(Number(`${n}${d}`), "%"), idea: "I6", mixUp: "PERCENT_FROM_DIGITS" },
        N(n, "%"),
        N(d, "%"),
      ]);
    },
  },
  I6_percent_of: {
    idea: "I6",
    shown: "picture",
    reasonKind: "percent",
    make(rng) {
      const p = pick(rng, [10, 20, 25, 50, 75]),
        total = 20 * randomInt(rng, 1, 10);
      const part = (p * total) / 100;
      return build(
        rng,
        "I6_percent_of",
        { p, N: total },
        N(part, "R"),
        [
          { ...N(p, "R"), idea: "I6", mixUp: "PERCENT_AS_PLAIN_NUMBER" },
          N(total - part, "R"),
          N(total, "R"),
        ],
        {
          kind: "bar",
          whole: `R${total}`,
          parts: [
            { size: p, label: `${p}%`, shaded: true, colour: "teal" },
            { size: 100 - p, shaded: false, colour: "teal" },
          ],
        },
      );
    },
  },
  I7_marbles: {
    idea: "I7",
    shown: "picture",
    reasonKind: "picture",
    make(rng) {
      const r = randomInt(rng, 1, 6),
        b = randomInt(rng, 1, 6);
      if (r === b || r + b > 10) return null;
      return build(
        rng,
        "I7_marbles",
        { r, b },
        F(r, r + b),
        [
          { ...F(r, b), idea: "I7", mixUp: "PART_TO_PART" },
          { ...F(r + b, r), idea: "I1", mixUp: "FRACTION_UPSIDE_DOWN" },
          F(b, r + b),
        ],
        { kind: "marbles", red: r, blue: b, ring: "none" },
      );
    },
  },
  I7_slices_story: {
    idea: "I7",
    shown: "story",
    reasonKind: "picture",
    make(rng) {
      const a = randomInt(rng, 1, 6),
        b = randomInt(rng, 1, 6);
      if (a === b) return null;
      return build(rng, "I7_slices_story", { a, b }, F(a, a + b), [
        { ...F(a, b), idea: "I7", mixUp: "PART_TO_PART" },
        { ...F(a + b, a), idea: "I1", mixUp: "FRACTION_UPSIDE_DOWN" },
        F(b, a + b),
      ]);
    },
  },
  I8_left_over: {
    idea: "I8",
    shown: "story",
    reasonKind: "word_problem",
    make(rng) {
      const d = randomInt(rng, 3, 6),
        m = randomInt(rng, 2, 6),
        a = randomInt(rng, 1, d - 1);
      const total = d * m;
      return build(rng, "I8_left_over", { N: total, a, d }, N(total - a * m), [
        { ...N(a * m), idea: "I8", mixUp: "STOPS_AFTER_FIRST_STEP" },
        { ...N(total - m), idea: "I5", mixUp: "OF_DIVIDES_ONLY" },
        N(total + a * m),
      ]);
    },
  },
  I8_which_sum: {
    idea: "I8",
    shown: "story",
    reasonKind: "word_problem",
    make(rng) {
      const d = randomInt(rng, 3, 10),
        a = randomInt(rng, 2, d - 1),
        b = randomInt(rng, 1, a - 1);
      const sum = (op: string): Option => ({ id: `${a}/${d} ${op} ${b}/${d}`, value: null });
      return build(rng, "I8_which_sum", { a, b, d }, sum("−"), [
        { ...sum("+"), idea: "I8", mixUp: "WRONG_OPERATION" },
        sum("×"),
        { id: `${b}/${d}`, value: null },
      ]);
    },
  },
};

export const CHECK_KEYS = Object.keys(IDEA_CHECKS);
/** The checks that may be used as evidence and to choose between ideas (not review-only). */
export const DIAGNOSTIC_CHECK_KEYS = CHECK_KEYS.filter((k) => !IDEA_CHECKS[k].reviewOnly);

/** The value of an answer as written: "6 2/4", "13/4", "R15", "60%", "7". Null for words. */
export function answerValue(id: string): number | null {
  let m = /^(\d+) (\d+)\/(\d+)$/.exec(id);
  if (m) return Number(m[1]) + Number(m[2]) / Number(m[3]);
  m = /^(\d+)\/(\d+)$/.exec(id);
  if (m) return Number(m[1]) / Number(m[2]);
  m = /^R?(\d+)%?$/.exec(id);
  return m ? Number(m[1]) : null;
}

/**
 * Is this answer right? Any EQUAL value is right: 4 2/4 and 4 1/2, or 5 7/5 and 6 2/5 (CAPS
 * Grade 6 p. 227: learners are not expected to know rules for simplifying). Words must match.
 */
export function isRightAnswer(check: Pick<MadeCheck, "correct">, answer: string): boolean {
  if (answer === check.correct) return true;
  const v = answerValue(answer);
  return v !== null && same(v, answerValue(check.correct));
}

/** One check of this kind, with new numbers until the choices are sound. */
export function makeCheck(key: string, rng: Rng): MadeCheck {
  const kind = IDEA_CHECKS[key];
  if (!kind) throw new Error(`No idea check "${key}"`);
  for (let i = 0; i < 500; i++) {
    const made = kind.make(rng);
    if (made) return made;
  }
  throw new Error(`Idea check "${key}" could not make sound numbers`);
}

/** The words a child sees, in their language. */
export function renderCheck(made: MadeCheck, content: IdeaContent, lang: Lang) {
  const c = content.checks.find((x) => x.key === made.question.key);
  if (!c) throw new Error(`No words for idea check "${made.question.key}"`);
  const vars = made.question.vars;
  return {
    prompt: fill(c.prompt[lang], vars),
    choices: made.question.choices.map((ch) => {
      if (!ch.word) return { id: ch.id, label: ch.id };
      const w = c.words[ch.word];
      if (!w) throw new Error(`No words for "${ch.word}" in "${c.key}"`);
      return { id: ch.id, label: fill(w[lang], vars) };
    }),
  };
}

// ---------------------------------------------------------------------------------------
// The separation sweep (plan 5.3): how often each check can tell ideas apart

export const SWEEP_SETS = 200;

export type SweepRow = {
  key: string;
  idea: Idea;
  /** Shown to the teacher only; not used as evidence until reviewed. */
  reviewOnly: boolean;
  /** Ideas this check predicts an answer for. */
  ideas: Idea[];
  /** For each idea alone: how many of the sets give it a wrong answer to show. */
  single: { idea: Idea; sets: number }[];
  /** For each pair of predicted ideas: how many sets tell them apart. */
  pairs: { a: Idea; b: Idea; sets: number }[];
  of: number;
};

export function separationSweep(rngFor: (key: string) => Rng, sets = SWEEP_SETS): SweepRow[] {
  return CHECK_KEYS.map((key) => {
    const rng = rngFor(key);
    const made = Array.from({ length: sets }, () => makeCheck(key, rng));
    const ideas = [...new Set(made.flatMap((m) => m.predicted.map((p) => p.idea)))].sort();
    const single = ideas.map((idea) => ({
      idea,
      sets: made.filter((m) => separates(m, [idea])).length,
    }));
    const pairs = ideas.flatMap((a, i) =>
      ideas
        .slice(i + 1)
        .map((b) => ({ a, b, sets: made.filter((m) => separates(m, [a, b])).length })),
    );
    return {
      key,
      idea: IDEA_CHECKS[key].idea,
      reviewOnly: !!IDEA_CHECKS[key].reviewOnly,
      ideas,
      single,
      pairs,
      of: sets,
    };
  });
}
