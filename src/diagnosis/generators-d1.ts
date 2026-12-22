/**
 * Question generators for the Grade 2 tens and ones check-up and teaching pack (D1, DRAFT, for
 * teacher review): place value of two-digit numbers (ATP Grade 2 Term 2 p.4, G2-T2-06 "Place
 * value": numbers between 11 and 50), and the earlier skill, counting objects (G2-T2-03).
 *
 *  - CODE computes every right answer from the numbers it chose; wrong options never equal it.
 *  - `reveals` is EMPTY: no wrong answer is credited to a mix-up (the D1 catalogue's PV-001 to
 *    PV-005 are draft research), so every journey is a general skill-gap journey (decision 268).
 *  - EVERY number a child sees, wrong options included, is 50 or less (the Term 2 range of the
 *    D1 catalogue, termRanges "2": 50; CAPS FP p.62). Counting questions stay at 20 or less.
 *  - Very little reading: a short question, a picture (bundles of ten sticks, objects, dots),
 *    a typed whole number or two or three big choices.
 */
import { z } from "zod";
import type { Messages } from "@/i18n";
import { dpackOf } from "@/i18n/dpack";
import { pick, randomInt, shuffle, type Rng } from "@/practice/numbers";
import { THINGS } from "@/practice/visuals";
import type { DxChoice, DxQuestion, Misconception } from "./generators";

type Generator<P extends z.ZodType> = {
  type: DxQuestion["type"];
  description: string;
  params: P;
  reveals: readonly Misconception[];
  generate: (p: z.infer<P>, rng: Rng, m: Messages) => DxQuestion;
};
const define = <P extends z.ZodType>(g: Generator<P>) => g;
const NONE: readonly Misconception[] = [];

/** The largest number a D1 question may show (Grade 2 Term 2). */
export const D1_MAX = 50;

/** Made-up South African first names for the story questions (no real children). */
const NAMES = ["Thandi", "Sipho", "Lerato", "Pieter", "Ayesha", "Bongani", "Nomsa", "Ruan"];

/** Numbers the D1 lessons work through (46, 23, 28; counting 7, 10 and 30): never asked. */
export const LESSON_NUMBERS: readonly number[] = [46, 23, 28];
export const LESSON_COUNTS: readonly number[] = [7, 10, 30];
/** Whole tens the lessons show (4 tens make 40, the 2 in 23 is 20, 3 tens make 30): never the
 * number of a "how many tens" question. */
export const LESSON_TENS: readonly number[] = [20, 30, 40];

/** A two-digit number from 11 to 50 with a tens digit and (unless allowZero) a ones digit. */
function twoDigit(rng: Rng, allowZero = false): { n: number; t: number; o: number } {
  for (;;) {
    const n = randomInt(rng, 11, D1_MAX);
    const t = Math.floor(n / 10);
    const o = n % 10;
    if ((!allowZero && o === 0) || LESSON_NUMBERS.includes(n)) continue;
    return { n, t, o };
  }
}

const numeric = (
  prompt: string,
  answer: number,
  hint: string,
  workedStep: string,
  visual?: DxQuestion["visual"],
): DxQuestion => ({
  type: "numeric",
  prompt,
  answer: String(answer),
  wrong: {},
  hint,
  workedStep,
  ...(visual ? { visual } : {}),
});

/** Multiple choice: the answer and distinct wrong options (all 50 or less), shuffled. */
function choices(rng: Rng, answer: DxChoice, wrong: DxChoice[]) {
  const kept: DxChoice[] = [];
  for (const w of wrong)
    if (w.key !== answer.key && !kept.some((k) => k.key === w.key)) kept.push(w);
  return { choices: shuffle(rng, [answer, ...kept]), answer: answer.key, wrong: {} };
}
const num = (n: number): DxChoice => ({ key: String(n), label: String(n) });
const text = (s: string): DxChoice => ({ key: s, label: s });

/** Another number of tens (1 to 5, never `t`), for a wrong option. */
const otherTens = (t: number) => (t < 5 ? t + 1 : t - 1);

export const D1_GENERATORS = {
  "pv-digit-worth": define({
    type: "numeric",
    description:
      "What is a digit of a two-digit number (11 to 50) worth? Mostly the tens digit (the 4 in 46 is 40), sometimes the ones digit.",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).pv;
      for (;;) {
        const { n, t, o } = twoDigit(rng);
        if (t === o) continue; // the digit must say which one is meant
        const tens = rng() < 0.7;
        const digit = tens ? t : o;
        const worth = tens ? t * 10 : o;
        return numeric(
          d.q.digitWorth(String(n), String(digit)),
          worth,
          d.hint.digit,
          d.step.worth(String(digit), String(worth)),
        );
      }
    },
  }),

  "pv-count-bundles": define({
    type: "numeric",
    description: "Bundles of ten sticks and loose sticks (11 to 50 in all): how many sticks?",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).pv;
      const { n, t, o } = twoDigit(rng);
      return numeric(
        d.q.howManySticks,
        n,
        d.hint.tens,
        d.step.tensOnes(String(t), String(o), String(n)),
        { kind: "bundles", tens: t, ones: o },
      );
    },
  }),

  "pv-tens-ones": define({
    type: "numeric",
    description: "A number of tens and ones (11 to 50 in all), written in words: how many?",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).pv;
      const { n, t, o } = twoDigit(rng);
      return numeric(
        d.q.tensOnes(String(t), String(o)),
        n,
        d.hint.tens,
        d.step.tensOnes(String(t), String(o), String(n)),
      );
    },
  }),

  "pv-story": define({
    type: "numeric",
    description: "A short story: packs of 10 and some more (11 to 50 in all).",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).pv;
      const { n, t, o } = twoDigit(rng);
      return numeric(
        d.q.story(pick(rng, NAMES), String(t), String(o)),
        n,
        d.hint.tens,
        d.step.tensOnes(String(t), String(o), String(n)),
      );
    },
  }),

  // ---- re-check forms (their own kinds) ----

  "pv-which-number": define({
    type: "multiple_choice",
    description:
      "Bundles of ten sticks and loose sticks: which number is it? Wrong options: the digits swapped, the tens and ones added, or ten more or less (all 50 or less).",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).pv;
      for (;;) {
        const { n, t, o } = twoDigit(rng);
        const wrong = [o * 10 + t, t + o, n + 10, n - 10].filter(
          (x) => x !== n && x > 0 && x <= D1_MAX,
        );
        if (new Set(wrong).size < 2) continue;
        return {
          type: "multiple_choice",
          prompt: d.q.whichNumber,
          visual: { kind: "bundles", tens: t, ones: o },
          ...choices(rng, num(n), [...new Set(wrong)].slice(0, 2).map(num)),
          hint: d.hint.tens,
          workedStep: d.step.tensOnes(String(t), String(o), String(n)),
        };
      }
    },
  }),

  "pv-split": define({
    type: "multiple_choice",
    description:
      "Which is the same as a two-digit number (11 to 50)? 30 + 4 for 34; wrong: 3 + 4, and another number of tens + 4.",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).pv;
      const { n, t, o } = twoDigit(rng);
      const right = `${t * 10} + ${o}`;
      return {
        type: "multiple_choice",
        prompt: d.q.sameAs(String(n)),
        ...choices(rng, text(right), [text(`${t} + ${o}`), text(`${otherTens(t) * 10} + ${o}`)]),
        hint: d.hint.digit,
        workedStep: d.step.sameAs(String(n), right),
      };
    },
  }),

  "pv-tens-in": define({
    type: "numeric",
    description: "How many tens are in a two-digit number (11 to 50; never 20, 30 or 40)?",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).pv;
      let { n, t } = twoDigit(rng, true);
      while (LESSON_TENS.includes(n)) ({ n, t } = twoDigit(rng, true));
      return numeric(d.q.tensIn(String(n)), t, d.hint.digit, d.step.tensIn(String(n), String(t)));
    },
  }),

  // ---- the earlier skill: counting objects (Grade 2 Term 2, G2-T2-03) ----

  "cnt-objects": define({
    type: "numeric",
    description: "Count 5 to 20 pictures of one thing (not 7 or 10, the lesson's own).",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).pv;
      let count = randomInt(rng, 5, 20);
      while (LESSON_COUNTS.includes(count)) count = randomInt(rng, 5, 20);
      return numeric(d.q.howMany, count, d.hint.count, d.step.counted(String(count)), {
        kind: "objects",
        count,
        thing: pick(rng, THINGS),
      });
    },
  }),

  "cnt-tens": define({
    type: "numeric",
    description: "Count bundles of ten sticks (2, 4 or 5 bundles): how many sticks?",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).pv;
      const t = pick(rng, [2, 4, 5]); // 3 tens (30) is the lesson's own example
      return numeric(d.q.howManySticks, t * 10, d.hint.tens, d.step.counted(String(t * 10)), {
        kind: "bundles",
        tens: t,
        ones: 0,
      });
    },
  }),

  "cnt-dots": define({
    type: "numeric",
    description: "Count rows of dots (2 to 4 rows of 2 to 5, never 10 in all): how many dots?",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).pv;
      let rows = randomInt(rng, 2, 4);
      let cols = randomInt(rng, 2, 5);
      while (LESSON_COUNTS.includes(rows * cols)) {
        rows = randomInt(rng, 2, 4);
        cols = randomInt(rng, 2, 5);
      }
      return numeric(
        d.q.howManyDots,
        rows * cols,
        d.hint.count,
        d.step.counted(String(rows * cols)),
        { kind: "dots", rows, cols },
      );
    },
  }),

  "cnt-pairs": define({
    type: "numeric",
    description: "Count dots in pairs (6 to 20 dots, never 7 or 10): how many dots?",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).pv;
      let count = randomInt(rng, 6, 20);
      while (LESSON_COUNTS.includes(count)) count = randomInt(rng, 6, 20);
      return numeric(d.q.howManyDots, count, d.hint.count, d.step.counted(String(count)), {
        kind: "pairs",
        count,
      });
    },
  }),

  "cnt-ten-and-more": define({
    type: "numeric",
    description: "One bundle of ten and 1 to 9 loose sticks: how many sticks (count on from 10)?",
    params: z.object({}),
    reveals: NONE,
    generate: (_p, rng, m) => {
      const d = dpackOf(m).pv;
      const o = randomInt(rng, 1, 9);
      return numeric(d.q.howManySticks, 10 + o, d.hint.tens, d.step.counted(String(10 + o)), {
        kind: "bundles",
        tens: 1,
        ones: o,
      });
    },
  }),
} as const;
