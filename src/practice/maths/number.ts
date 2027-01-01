/**
 * Whole-number templates for Grades 1-7: counting, number names, comparing and ordering,
 * the four operations, number sentences, properties, primes, factors and multiples.
 * CODE computes every answer. Which objective uses which template, with which numbers, is data
 * (data/curriculum/grade{N}_maths_question_templates.json).
 */
import { z } from "zod";
import { formatNumber as f, pick, randomInt, shuffle } from "../numbers";
import { choicesWith, define, range } from "../template-kit";
import { THINGS } from "../visuals";
import {
  firstPart,
  notSameValue,
  numberList,
  smaller,
  smallerRange,
  step,
  twoDifferent,
} from "./kit";

const max = z.number().int().positive();

export const NUMBER_TEMPLATES = {
  "count-objects": define({
    type: "numeric",
    description:
      "Count a picture of objects (up to 20) or of bundles of tens and hundreds (bigger numbers).",
    params: range,
    easier: (p, level) => smallerRange(p, level),
    generate: ({ min, max }, rng, m) => {
      const n = randomInt(rng, min, max);
      if (n <= 20) {
        const thing = pick(rng, THINGS);
        return {
          type: "numeric",
          prompt: m.mq.howMany,
          answer: n,
          visual: { kind: "objects", count: n, thing },
          workedStep: m.mq.countedOne(f(n)),
          facts: {
            kind: "steps",
            steps: [
              step(m.mq.countOneByOne),
              step(m.mq.countedOne(f(n)), Array.from({ length: n }, (_, i) => i + 1).join(" ")),
            ],
          },
        };
      }
      const hundreds = Math.floor(n / 100);
      const tens = Math.floor((n % 100) / 10);
      const ones = n % 10;
      const parts = [hundreds * 100, tens * 10, ones].filter((p) => p > 0);
      return {
        type: "numeric",
        prompt: m.mq.howManySticks,
        answer: n,
        visual: { kind: "bundles", hundreds: hundreds || undefined, tens, ones },
        workedStep: m.mq.bundlesStep(f(hundreds), f(tens), f(ones), f(n)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.bundlesStep(f(hundreds), f(tens), f(ones), f(n))),
            step(m.mq.addParts, `${parts.map(f).join(" + ")} = ${f(n)}`),
          ],
        },
      };
    },
  }),

  "number-neighbours": define({
    type: "numeric",
    description:
      "The number just before or after, between two numbers, or a few more / less than a number.",
    params: range.and(
      z.object({
        asks: z.array(z.enum(["after", "before", "between", "more", "less"])).min(1),
        by: numberList.optional(),
      }),
    ),
    easier: (p, level) => ({ ...p, ...smallerRange(p, level) }),
    generate: ({ min, max, asks, by }, rng, m) => {
      const ask = pick(rng, asks);
      const k = ask === "more" || ask === "less" ? pick(rng, by ?? [1, 2]) : 1;
      const lo = ask === "before" || ask === "between" || ask === "less" ? min + k : min;
      const hi = ask === "after" || ask === "between" || ask === "more" ? max - k : max;
      const n = randomInt(rng, lo, Math.max(lo, hi));
      const answer = ask === "after" || ask === "more" ? n + k : ask === "between" ? n : n - k;
      const line = [n - 2, n - 1, n, n + 1, n + 2].filter((x) => x >= 0 && x <= max);
      const prompt =
        ask === "after"
          ? m.mq.after(f(n))
          : ask === "before"
            ? m.mq.before(f(n))
            : ask === "between"
              ? m.mq.between(f(n - 1), f(n + 1))
              : ask === "more"
                ? m.mq.more(f(k), f(n))
                : m.mq.less(f(k), f(n));
      const show =
        ask === "between"
          ? `${f(n - 1)}, ${f(n)}, ${f(n + 1)}`
          : k > 1
            ? `${f(n)} ${ask === "less" ? "−" : "+"} ${f(k)} = ${f(answer)}`
            : line.map(f).join(", ");
      return {
        type: "numeric",
        prompt,
        answer,
        workedStep: m.mq.neighboursStep(show, f(answer)),
        facts: {
          kind: "steps",
          steps: [step(m.mq.lookAtLine, show), step(m.mq.isAnswer(f(answer)))],
        },
      };
    },
  }),

  "order-numbers": define({
    type: "multiple_choice",
    description: "Choose the list that goes from smallest to biggest (or biggest to smallest).",
    params: range.and(z.object({ count: z.number().int().min(3).max(5) })),
    easier: (p, level) => ({ ...p, count: 3, ...smallerRange(p, level, 6) }),
    generate: ({ min, max, count }, rng, m) => {
      const pool = new Set<number>();
      while (pool.size < Math.min(count, max - min + 1)) pool.add(randomInt(rng, min, max));
      const sorted = [...pool].sort((a, b) => a - b);
      const up = rng() < 0.5;
      const right = up ? sorted : [...sorted].reverse();
      const text = (xs: number[]) => xs.map(f).join(", ");
      const wrong = [
        [...right].reverse(),
        [right[1], right[0], ...right.slice(2)],
        [...right.slice(0, -2), right.at(-1)!, right.at(-2)!],
        shuffle(rng, right),
      ].map(text);
      return {
        type: "multiple_choice",
        prompt: up ? m.mq.orderUp : m.mq.orderDown,
        choices: choicesWith(rng, text(right), wrong),
        answer: text(right),
        workedStep: m.mq.orderStep(up, text(right)),
        facts: {
          kind: "steps",
          steps: [
            step(up ? m.mq.findSmallest : m.mq.findBiggest),
            step(m.mq.thenNext, text(right)),
          ],
        },
      };
    },
  }),

  "compare-symbol": define({
    type: "multiple_choice",
    description:
      "Choose <, > or = between two numbers (or, with words, more than / less than / equal to).",
    // words: Grades 1-3 compare in words, never with < or > (CAPS FP 2011).
    params: range.and(z.object({ words: z.boolean().optional() })),
    easier: (p, level) => ({ ...p, ...smallerRange(p, level) }),
    generate: ({ min, max, words }, rng, m) => {
      const a = randomInt(rng, min, max);
      const b = rng() < 0.2 ? a : randomInt(rng, min, max);
      if (words) {
        const said = m.mq.compareWord[a > b ? "more" : a < b ? "less" : "equal"];
        return {
          type: "multiple_choice",
          prompt: m.mq.compareWordsPrompt(f(a), f(b)),
          choices: [m.mq.compareWord.more, m.mq.compareWord.equal, m.mq.compareWord.less],
          answer: said,
          workedStep: m.mq.compareWordsStep(f(a), said, f(b)),
          facts: {
            kind: "steps",
            steps: [step(m.mq.compareWordsMeaning), step(m.mq.compareWordsStep(f(a), said, f(b)))],
          },
        };
      }
      const answer = a < b ? "<" : a > b ? ">" : "=";
      return {
        type: "multiple_choice",
        prompt: m.mq.whichSign(f(a), f(b)),
        choices: ["<", "=", ">"],
        answer,
        workedStep: m.mq.signStep(f(a), answer, f(b)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.signMeaning),
            step(m.mq.signStep(f(a), answer, f(b)), `${f(a)} ${answer} ${f(b)}`),
          ],
        },
      };
    },
  }),

  "number-names": define({
    type: "multiple_choice",
    description: "Match a number to its number name, or a number name to its number.",
    params: range.and(z.object({ direction: z.array(z.enum(["toWords", "toNumber"])).min(1) })),
    easier: (p, level) => ({ ...p, ...smallerRange(p, level, 10) }),
    generate: ({ min, max, direction }, rng, m) => {
      const n = randomInt(rng, min, max);
      // Wrong options stay inside the range taught (founder, 10 Dec 2026: never 110 for
      // "eleven" in Grade 1). Close numbers first, then a few more if the range is small.
      const inRange = (x: number) => x >= min && x <= max && x !== n;
      const near = [
        ...new Set([
          ...[n + 1, n - 1, n + 10, n - 10, Number([...String(n)].reverse().join(""))].filter(
            inRange,
          ),
          ...[n + 2, n - 2, n + 11, n - 11, n + 3, n - 3].filter(inRange),
        ]),
      ].slice(0, 5);
      const toWords = pick(rng, direction) === "toWords";
      const say = (x: number) => (toWords ? m.mq.numberName(x) : f(x));
      return {
        type: "multiple_choice",
        prompt: toWords ? m.mq.nameOf(f(n)) : m.mq.numberFor(m.mq.numberName(n)),
        choices: choicesWith(rng, say(n), near.map(say)),
        answer: say(n),
        workedStep: m.mq.nameStep(f(n), m.mq.numberName(n)),
        facts: { kind: "steps", steps: [step(m.mq.nameStep(f(n), m.mq.numberName(n)))] },
      };
    },
  }),

  "expand-number": define({
    type: "numeric",
    description:
      "Fill in the missing part when a number is broken up by place value (347 = 300 + □ + 7).",
    params: range,
    easier: (p, level) => smallerRange(p, level, 90),
    generate: ({ min, max }, rng, m) => {
      let n = randomInt(rng, Math.max(min, 10), max);
      const digits = [...String(n)].map(Number);
      // Every place needs a digit other than 0 so each part shows.
      digits.forEach((d, i) => (digits[i] = d === 0 ? 1 + i : d));
      n = Number(digits.join(""));
      const parts = digits.map((d, i) => d * 10 ** (digits.length - 1 - i));
      const hide = randomInt(rng, 0, parts.length - 1);
      const sum = parts.map((p, i) => (i === hide ? "□" : f(p))).join(" + ");
      return {
        type: "numeric",
        prompt: m.mq.fillBox(`${f(n)} = ${sum}`),
        answer: parts[hide],
        visual: { kind: "placeValue", numbers: [n], highlightPlace: parts.length - 1 - hide },
        workedStep: m.mq.expandStep(f(n), parts.map(f).join(" + ")),
        facts: { kind: "steps", steps: [step(m.mq.expandStep(f(n), parts.map(f).join(" + ")))] },
      };
    },
  }),

  ordinal: define({
    type: "multiple_choice",
    description: "Say the position (1st, 2nd, ...) of the marked thing in a row.",
    params: z.object({ count: z.number().int().min(3).max(10) }),
    easier: ({ count }, level) => ({ count: Math.min(count, level === 1 ? 5 : 7) }),
    generate: ({ count }, rng, m) => {
      const thing = pick(rng, THINGS);
      const marked = randomInt(rng, 1, count);
      const near = [marked - 1, marked + 1, marked + 2, count + 1 - marked].filter(
        (x) => x >= 1 && x <= count,
      );
      return {
        type: "multiple_choice",
        prompt: m.mq.whichPosition,
        choices: choicesWith(rng, m.mq.ordinal(marked), near.map(m.mq.ordinal)),
        answer: m.mq.ordinal(marked),
        visual: { kind: "row", things: Array.from({ length: count }, () => thing), marked },
        workedStep: m.mq.ordinalStep(m.mq.ordinal(marked)),
        facts: {
          kind: "steps",
          steps: [step(m.mq.countFromLeft), step(m.mq.ordinalStep(m.mq.ordinal(marked)))],
        },
      };
    },
  }),

  "add-subtract-within": define({
    type: "numeric",
    description: "Add or subtract with every number (and the answer) no bigger than max.",
    params: z.object({ max, ops: z.array(z.enum(["+", "−"])).min(1) }),
    easier: (p, level) => ({ ...p, max: smaller(p.max, level) }),
    generate: ({ max, ops }, rng, m) => {
      const op = pick(rng, ops);
      const total = randomInt(rng, 2, max);
      const a = randomInt(rng, 1, total - 1);
      const b = total - a;
      const [x, y, answer] = op === "+" ? [a, b, total] : [total, a, b];
      return {
        type: "numeric",
        prompt: `${f(x)} ${op} ${f(y)} = □`,
        answer,
        visual:
          max <= 20
            ? // The answer box stays empty ("?") until the child answers (picture-leaks.test.ts).
              { kind: "numberLine", numbers: [x, null], step: y, forwards: op === "+" }
            : undefined,
        workedStep: m.mq.opStep(f(x), op, f(y), f(answer)),
        facts: {
          kind: "steps",
          steps: [
            step(op === "+" ? m.mq.countOnFrom(f(x), f(y)) : m.mq.countBackFrom(f(x), f(y))),
            step(m.mq.isAnswer(f(answer)), `${f(x)} ${op} ${f(y)} = ${f(answer)}`),
            step(
              m.mq.checkInverse,
              op === "+" ? `${f(answer)} − ${f(y)} = ${f(x)}` : `${f(answer)} + ${f(y)} = ${f(x)}`,
            ),
          ],
        },
      };
    },
  }),

  "times-table": define({
    type: "numeric",
    description: "Multiplication and division facts from the given tables.",
    params: z.object({
      tables: numberList,
      upTo: z.number().int().min(2).max(12),
      divide: z.boolean(),
      /** Biggest product allowed ("... to a total of 50", CAPS FP 2011 p81). */
      maxProduct: z.number().int().min(2).optional(),
    }),
    easier: (p, level) => ({
      ...p,
      tables: firstPart(p.tables, level),
      upTo: Math.min(p.upTo, level === 1 ? 5 : 10),
    }),
    generate: ({ tables, upTo, divide, maxProduct }, rng, m) => {
      const t = pick(rng, tables);
      const k = randomInt(
        rng,
        1,
        maxProduct ? Math.max(1, Math.min(upTo, Math.floor(maxProduct / t))) : upTo,
      );
      const product = t * k;
      const asDivide = divide && rng() < 0.5;
      const prompt = asDivide ? `${f(product)} ÷ ${f(t)} = □` : `${f(k)} × ${f(t)} = □`;
      const answer = asDivide ? k : product;
      const counting = Array.from({ length: k }, (_, i) => f(t * (i + 1))).join(", ");
      return {
        type: "numeric",
        prompt,
        answer,
        // No picture before answering: it would show the answer (review 22 December 2026, bank-wide
        // guard in picture-leaks.test.ts). The help after a wrong answer still draws it (tutor.ts).
        workedStep: asDivide
          ? m.mq.divideFact(f(t), f(k), f(product))
          : m.mq.groupsOf(f(k), f(t), f(product)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.countInGroups(f(t)), counting),
            step(m.mq.isAnswer(f(answer)), prompt.replace("□", f(answer))),
          ],
        },
      };
    },
  }),

  "divide-remainder": define({
    type: "multiple_choice",
    description: "Divide and give the remainder (answers like 7 r 3).",
    params: z.object({ dividend: range, divisors: numberList }),
    easier: (p, level) => ({
      divisors: firstPart(p.divisors, level),
      dividend: smallerRange(p.dividend, level, 10),
    }),
    generate: ({ dividend, divisors }, rng, m) => {
      const d = pick(
        rng,
        divisors.filter((x) => x > 1).length ? divisors.filter((x) => x > 1) : [2],
      );
      let n = randomInt(rng, Math.max(dividend.min, d + 1), Math.max(dividend.max, d + 2));
      if (n % d === 0) n += 1;
      const q = Math.floor(n / d);
      const r = n % d;
      const say = (a: number, b: number) => m.mq.remainder(f(a), f(b));
      return {
        type: "multiple_choice",
        prompt: `${f(n)} ÷ ${f(d)} = ?`,
        choices: choicesWith(
          rng,
          say(q, r),
          [say(q + 1, r), say(q, r + 1), say(q - 1, r + d), say(q, 0), say(q + 1, d - r)].filter(
            (s) => !s.includes("−"),
          ),
        ),
        answer: say(q, r),
        workedStep: m.mq.remainderStep(f(d), f(q), f(d * q), f(n), f(r)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.howManyFit(f(d), f(n)), `${f(d)} × ${f(q)} = ${f(d * q)}`),
            step(m.mq.leftOver, `${f(n)} − ${f(d * q)} = ${f(r)}`),
            step(m.mq.isAnswer(say(q, r))),
          ],
        },
      };
    },
  }),

  "word-problem": define({
    type: "numeric",
    description:
      "A short story sum with things or rand: add, take away, groups of (×), share equally (÷).",
    params: z.object({
      ops: z.array(z.enum(["+", "−", "×", "÷"])).min(1),
      max,
      /** Biggest number of groups / biggest group for × and ÷. */
      factorMax: z.number().int().min(2).max(100).default(10),
      money: z.boolean().default(false),
      /**
       * Foundation Phase settings (CAPS FP 2011 p47, 63-64, 80-81; researcher report 11 Dec
       * 2026). groupMax: biggest total for × and ÷ stories (grouping and sharing have their own
       * range). tables: group sizes allowed for ×. divisors: how many children share in ÷.
       * noSigns: "times-divide" writes × and ÷ stories as repeated addition (Grade 1, and Grade 2
       * before the × sign); "divide" does that for ÷ only (no ÷ sign before Grade 3).
       * remainders: some sharing stories leave a few over (all FP grades, said in words).
       */
      groupMax: z.number().int().min(2).optional(),
      tables: z.array(z.number().int().min(1).max(10)).min(1).optional(),
      divisors: z.array(z.number().int().min(2).max(10)).min(1).optional(),
      noSigns: z.enum(["times-divide", "divide"]).optional(),
      remainders: z.boolean().optional(),
    }),
    easier: (p, level) => ({
      ...p,
      max: smaller(p.max, level),
      factorMax: Math.min(p.factorMax, level === 1 ? 5 : 10),
      ...(p.groupMax !== undefined ? { groupMax: Math.max(4, smaller(p.groupMax, level)) } : {}),
    }),
    generate: (
      { ops, max, factorMax, money, groupMax, tables, divisors, noSigns, remainders },
      rng,
      m,
    ) => {
      const op = pick(rng, ops);
      const who = pick(rng, m.mq.names);
      const thing = pick(rng, m.mq.storyThings);
      let a: number, b: number, answer: number, prompt: string, sum: string;
      if (op === "+" || op === "−") {
        const total = randomInt(rng, 3, max);
        b = randomInt(rng, 1, total - 1);
        a = total - b;
        if (op === "+") {
          answer = total;
          prompt = money
            ? m.mq.storyAddMoney(who, f(a), f(b))
            : m.mq.storyAdd(who, f(a), f(b), thing);
          sum = `${f(a)} + ${f(b)} = ${f(answer)}`;
        } else {
          answer = a;
          prompt = money
            ? m.mq.storySubMoney(who, f(total), f(b))
            : m.mq.storySub(who, f(total), f(b), thing);
          sum = `${f(total)} − ${f(b)} = ${f(answer)}`;
        }
      } else if (groupMax !== undefined || tables || divisors || noSigns || remainders) {
        // Foundation Phase stories: a = number of bags (×) or children (÷), b = how many in
        // each. Totals stay within groupMax (or max).
        const cap = groupMax ?? max;
        const noSign = noSigns === "times-divide" || (noSigns === "divide" && op === "÷");
        if (op === "×") {
          const fits = (tables ?? []).filter((t) => t >= 2 && 2 * t <= cap);
          b = fits.length
            ? pick(rng, fits)
            : randomInt(rng, 2, Math.max(2, Math.min(factorMax, Math.floor(cap / 2))));
          a = randomInt(rng, 2, Math.max(2, Math.min(factorMax, Math.floor(cap / b))));
          answer = a * b;
          prompt = money
            ? m.mq.storyTimesMoney(who, f(a), f(b))
            : m.mq.storyTimes(f(a), f(b), thing);
          sum = noSign
            ? `${Array.from({ length: a }, () => f(b)).join(" + ")} = ${f(answer)}`
            : `${f(a)} × ${f(b)} = ${f(answer)}`;
        } else {
          const ds = (divisors ?? tables ?? []).filter((d) => d >= 2 && 2 * d <= cap);
          a = ds.length
            ? pick(rng, ds)
            : randomInt(rng, 2, Math.max(2, Math.min(factorMax, Math.floor(cap / 2))));
          b = randomInt(rng, 1, Math.max(1, Math.min(factorMax, Math.floor(cap / a))));
          const left =
            remainders && !money && rng() < 0.5 && a * b + 1 <= cap
              ? randomInt(rng, 1, Math.min(a - 1, cap - a * b))
              : 0;
          const n = a * b + left;
          answer = b;
          prompt = money
            ? m.mq.storyShareMoney(f(n), f(a))
            : left
              ? m.mq.storyShareLeft(f(n), thing, f(a))
              : m.mq.storyShare(f(n), thing, f(a));
          const each = noSign
            ? `${Array.from({ length: a }, () => f(b)).join(" + ")} = ${f(a * b)}`
            : `${f(a * b)} ÷ ${f(a)} = ${f(b)}`;
          sum = left ? m.mq.leftOverWords(each, f(left)) : each;
        }
        return {
          type: "numeric",
          prompt,
          answer,
          workedStep: m.mq.storyStep(sum),
          facts: {
            kind: "steps",
            steps: [
              step(noSign ? m.mq.whatHappensWords(op) : m.mq.whatHappens(op)),
              step(m.mq.storyStep(sum), sum),
            ],
          },
        };
      } else {
        a = randomInt(rng, 2, factorMax);
        b = randomInt(rng, 2, Math.max(2, Math.min(factorMax, Math.floor(max / a))));
        if (op === "×") {
          answer = a * b;
          prompt = money
            ? m.mq.storyTimesMoney(who, f(a), f(b))
            : m.mq.storyTimes(f(a), f(b), thing);
          sum = `${f(a)} × ${f(b)} = ${f(answer)}`;
        } else {
          answer = b;
          prompt = money
            ? m.mq.storyShareMoney(f(a * b), f(a))
            : m.mq.storyShare(f(a * b), thing, f(a));
          sum = `${f(a * b)} ÷ ${f(a)} = ${f(answer)}`;
        }
      }
      return {
        type: "numeric",
        prompt,
        answer,
        workedStep: m.mq.storyStep(sum),
        facts: {
          kind: "steps",
          steps: [step(m.mq.whatHappens(op)), step(m.mq.storyStep(sum), sum)],
        },
      };
    },
  }),

  "missing-number": define({
    type: "numeric",
    description: "Find the number in the box in a number sentence (□ + 5 = 12, 28 ÷ □ = 4, ...).",
    params: z.object({ ops: z.array(z.enum(["+", "−", "×", "÷"])).min(1), max }),
    easier: (p, level) => ({ ...p, max: smaller(p.max, level, 10) }),
    generate: ({ ops, max }, rng, m) => {
      const op = pick(rng, ops);
      let a: number, b: number, c: number;
      if (op === "+" || op === "−") {
        c = randomInt(rng, 2, max);
        a = randomInt(rng, 1, c - 1);
        b = c - a; // a + b = c
      } else {
        const lim = Math.max(2, Math.floor(Math.sqrt(max)));
        a = randomInt(rng, 2, Math.max(2, Math.min(12, lim)));
        b = randomInt(rng, 2, Math.max(2, Math.floor(max / a)));
        c = a * b; // a × b = c
      }
      const slot = randomInt(rng, 0, 1);
      const sentence =
        op === "+"
          ? slot
            ? `${f(a)} + □ = ${f(c)}`
            : `□ + ${f(b)} = ${f(c)}`
          : op === "−"
            ? slot
              ? `${f(c)} − □ = ${f(a)}`
              : `□ − ${f(b)} = ${f(a)}`
            : op === "×"
              ? slot
                ? `${f(a)} × □ = ${f(c)}`
                : `□ × ${f(b)} = ${f(c)}`
              : slot
                ? `${f(c)} ÷ □ = ${f(a)}`
                : `□ ÷ ${f(b)} = ${f(a)}`;
      const answer = op === "+" || op === "×" ? (slot ? b : a) : slot ? b : c;
      return {
        type: "numeric",
        prompt: m.mq.fillBox(sentence),
        answer,
        workedStep: m.mq.checkSentence(sentence.replace("□", f(answer))),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.useInverse),
            step(
              m.mq.checkSentence(sentence.replace("□", f(answer))),
              sentence.replace("□", f(answer)),
            ),
          ],
        },
      };
    },
  }),

  "number-properties": define({
    type: "multiple_choice",
    description:
      "Which calculation has the same answer: swap order, regroup, break up (distributive), add 0, times 1.",
    params: z.object({
      laws: z.array(z.enum(["commutative", "associative", "distributive", "zero", "one"])).min(1),
      max,
      /** Distributive only: the number that is not broken up (default 2 to 9). 234 × 12 from Grade 5. */
      factor: range.optional(),
    }),
    easier: (p, level) => ({ ...p, max: smaller(p.max, level, 10) }),
    generate: ({ laws, max, factor }, rng, m) => {
      const law = pick(rng, laws);
      const n = () => randomInt(rng, 2, Math.max(3, max));
      let given: string, right: string, wrong: string[];
      if (law === "commutative") {
        const [a, b] = twoDifferent(rng, 2, Math.max(3, max));
        const op = pick(rng, ["+", "×"]);
        given = `${f(a)} ${op} ${f(b)}`;
        right = `${f(b)} ${op} ${f(a)}`;
        wrong = [
          `${f(b)} − ${f(a)}`,
          `${f(a)} − ${f(b)}`,
          `${f(b)} ${op} ${f(a + 1)}`,
          `${f(a)} ${op === "+" ? "×" : "+"} ${f(b)}`,
        ];
      } else if (law === "associative") {
        const [a, b, c] = [n(), n(), n()];
        const op = pick(rng, ["+", "×"]);
        given = `(${f(a)} ${op} ${f(b)}) ${op} ${f(c)}`;
        right = `${f(a)} ${op} (${f(b)} ${op} ${f(c)})`;
        const other = op === "+" ? "×" : "+";
        wrong = [
          `${f(a)} ${other} (${f(b)} ${op} ${f(c)})`,
          `(${f(a)} ${op} ${f(b)}) ${other} ${f(c)}`,
          `${f(a)} ${op} ${f(b)}`,
        ];
      } else if (law === "distributive") {
        const a = factor ? randomInt(rng, factor.min, factor.max) : randomInt(rng, 2, 9);
        const tens = randomInt(rng, 1, Math.max(1, Math.floor(Math.min(max, 99) / 10))) * 10;
        const u = randomInt(rng, 1, 9);
        given = `${f(a)} × ${f(tens + u)}`;
        right = `${f(a)} × ${f(tens)} + ${f(a)} × ${f(u)}`;
        wrong = factor
          ? [
              `${f(a)} × ${f(tens)} + ${f(u)}`, // the ones were never multiplied
              `${f(a)} × ${f(tens / 10)} + ${f(a)} × ${f(u)}`, // the tens digit read as ones
              `${f(a)} × ${f(tens)} × ${f(u)}`, // the parts multiplied, not added
            ]
          : [
              `${f(a)} × ${f(tens)} + ${f(u)}`,
              `${f(a)} + ${f(tens)} × ${f(u)}`,
              `${f(a)} × ${f(tens)} × ${f(u)}`,
              `${f(a)} × ${f(tens)} + ${f(a)} + ${f(u)}`,
            ];
      } else if (law === "zero") {
        const a = n();
        given = pick(rng, [`${f(a)} + 0`, `0 + ${f(a)}`]);
        right = f(a);
        wrong = ["0", f(a + 1), f(a * 10), f(a - 1)];
      } else {
        const a = n();
        given = pick(rng, [`${f(a)} × 1`, `1 × ${f(a)}`]);
        right = f(a);
        wrong = ["1", f(a + 1), f(a * 10), "0"];
      }
      return {
        type: "multiple_choice",
        prompt: m.mq.sameAnswer(given),
        // "Same answer" questions: a wrong choice that happens to give the same answer is a second
        // right answer (4 × 16: "4 + 10 × 6" is also 64), so it is dropped (accuracy guard).
        choices: choicesWith(rng, right, notSameValue(right, wrong)),
        answer: right,
        workedStep: m.mq.law(law, given, right),
        facts: { kind: "steps", steps: [step(m.mq.law(law, given, right), `${given} = ${right}`)] },
      };
    },
  }),

  "order-of-operations": define({
    type: "numeric",
    description:
      "Work out a calculation with two operations, using brackets and the order of operations.",
    params: z.object({ max, brackets: z.boolean() }),
    easier: (p, level) => ({ ...p, max: smaller(p.max, level, 10) }),
    generate: ({ max, brackets }, rng, m) => {
      const small = Math.max(2, Math.min(12, max));
      const a = randomInt(rng, 2, Math.max(2, max));
      const b = randomInt(rng, 2, small);
      const c = randomInt(rng, 2, small);
      const form = pick(
        rng,
        brackets ? ["a+b×c", "(a+b)×c", "a×b−c", "a×(b+c)"] : ["a+b×c", "a×b−c", "a+b×c"],
      );
      let text: string, answer: number, first: string;
      if (form === "a+b×c") {
        text = `${f(a)} + ${f(b)} × ${f(c)}`;
        answer = a + b * c;
        first = `${f(b)} × ${f(c)} = ${f(b * c)}`;
      } else if (form === "(a+b)×c") {
        text = `(${f(a)} + ${f(b)}) × ${f(c)}`;
        answer = (a + b) * c;
        first = `${f(a)} + ${f(b)} = ${f(a + b)}`;
      } else if (form === "a×(b+c)") {
        text = `${f(c)} × (${f(a)} + ${f(b)})`;
        answer = c * (a + b);
        first = `${f(a)} + ${f(b)} = ${f(a + b)}`;
      } else {
        const c2 = Math.min(c, a * b);
        text = `${f(a)} × ${f(b)} − ${f(c2)}`;
        answer = a * b - c2;
        first = `${f(a)} × ${f(b)} = ${f(a * b)}`;
      }
      return {
        type: "numeric",
        prompt: `${text} = □`,
        answer,
        workedStep: m.mq.orderOpsStep(first, f(answer)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.orderOpsRule),
            step(m.mq.doFirst, first),
            step(m.mq.isAnswer(f(answer)), `${text} = ${f(answer)}`),
          ],
        },
      };
    },
  }),

  "prime-composite": define({
    type: "multiple_choice",
    description: "Is the number prime or composite?",
    params: z.object({ max: z.number().int().min(10) }),
    easier: (p, level) => ({ max: smaller(p.max, level, 20) }),
    generate: ({ max }, rng, m) => {
      const n = randomInt(rng, 2, max);
      const factor = smallestFactor(n);
      const prime = factor === n;
      const answer = prime ? m.mq.prime : m.mq.composite;
      return {
        type: "multiple_choice",
        prompt: m.mq.primeOrComposite(f(n)),
        choices: [m.mq.prime, m.mq.composite],
        answer,
        workedStep: prime
          ? m.mq.isPrimeStep(f(n))
          : m.mq.isCompositeStep(f(n), f(factor), f(n / factor)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.primeMeaning),
            step(
              prime ? m.mq.isPrimeStep(f(n)) : m.mq.isCompositeStep(f(n), f(factor), f(n / factor)),
            ),
          ],
        },
      };
    },
  }),

  "prime-factors": define({
    type: "multiple_choice",
    description: "Choose the prime factors of a number (written as a product).",
    params: z.object({ max: z.number().int().min(12) }),
    easier: (p, level) => ({ max: smaller(p.max, level, 30) }),
    generate: ({ max }, rng, m) => {
      let n = randomInt(rng, 6, max);
      while (smallestFactor(n) === n) n++;
      const fs = primeFactors(n);
      const text = (xs: number[]) => xs.map(f).join(" × ");
      const right = text(fs);
      const wrong = [
        text([...fs.slice(0, -1), fs.at(-1)! + 1]),
        text(fs.slice(1)),
        text([fs[0], n / fs[0]]),
        text([...fs, 2]),
      ].filter((w) => w !== right);
      return {
        type: "multiple_choice",
        prompt: m.mq.primeFactorsOf(f(n)),
        choices: choicesWith(rng, right, wrong),
        answer: right,
        workedStep: m.mq.primeFactorsStep(f(n), right),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.divideByPrimes),
            step(m.mq.primeFactorsStep(f(n), right), `${f(n)} = ${right}`),
          ],
        },
      };
    },
  }),

  "lcm-hcf": define({
    type: "numeric",
    description: "Lowest common multiple or highest common factor of two numbers.",
    params: z.object({
      which: z.array(z.enum(["lcm", "hcf"])).min(1),
      max: z.number().int().min(6),
    }),
    easier: (p, level) => ({ ...p, max: smaller(p.max, level, 20) }),
    generate: ({ which, max }, rng, m) => {
      const kind = pick(rng, which);
      const g = randomInt(rng, 2, Math.max(2, Math.floor(max / 4)));
      const [x, y] = twoDifferent(rng, 1, Math.max(2, Math.floor(max / g)));
      const a = g * x;
      const b = g * y;
      const hcf = gcdOf(a, b);
      const answer = kind === "hcf" ? hcf : (a * b) / hcf;
      const list = (n: number) =>
        kind === "hcf"
          ? Array.from({ length: n }, (_, i) => i + 1)
              .filter((d) => n % d === 0)
              .map(f)
              .join(", ")
          : Array.from({ length: Math.min(8, answer / n + 1) }, (_, i) => f(n * (i + 1))).join(
              ", ",
            );
      return {
        type: "numeric",
        prompt: kind === "hcf" ? m.mq.hcfOf(f(a), f(b)) : m.mq.lcmOf(f(a), f(b)),
        answer,
        workedStep: m.mq.lcmHcfStep(kind === "hcf", f(answer)),
        facts: {
          kind: "steps",
          steps: [
            step(kind === "hcf" ? m.mq.listFactors(f(a)) : m.mq.listMultiples(f(a)), list(a)),
            step(kind === "hcf" ? m.mq.listFactors(f(b)) : m.mq.listMultiples(f(b)), list(b)),
            step(m.mq.lcmHcfStep(kind === "hcf", f(answer))),
          ],
        },
      };
    },
  }),
} as const;

function smallestFactor(n: number): number {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return n;
}

function primeFactors(n: number): number[] {
  const out: number[] = [];
  let rest = n;
  while (rest > 1) {
    const d = smallestFactor(rest);
    out.push(d);
    rest /= d;
  }
  return out;
}

function gcdOf(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}
