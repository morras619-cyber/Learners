/**
 * Fraction, decimal and percentage templates (Grades 1-7). Fractions are written as a child
 * writes them ("3/4", "2 1/4"); decimals with a comma ("0,75").
 */
import { fractionOfBoard } from "../board";
import { z } from "zod";
import { formatNumber as f, pick, randomInt } from "../numbers";
import { choicesWith, define } from "../template-kit";
import {
  addFractions,
  compareFractions,
  formatFraction,
  frac,
  gcd,
  improper,
  sameValue,
  simplest,
  toMixed,
  type Fraction,
} from "@/diagnosis/fractions";
import { decimal, firstPart, numberList, shortDecimal, smaller, step } from "./kit";

const ft = formatFraction;
const denominators = numberList;
/**
 * Grades 1-3: fractions in words and pictures, never symbols ("one half", not "1/2").
 * CAPS FP p9: "learners are not expected to read or write fraction symbols"; founder, 10 Dec 2026.
 */
const words = z.boolean().optional();
const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Wrong options that are not secretly the same amount as the answer. */
const notEqual = (answer: Fraction, wrong: Fraction[]) =>
  wrong.filter((w) => w.d > 0 && improper(w).n >= 0 && !sameValue(w, answer)).map(ft);

export const FRACTION_TEMPLATES = {
  "name-fraction": define({
    type: "multiple_choice",
    description: "What fraction of the strip is shaded? words: fraction names, no symbols.",
    params: z.object({ denominators, words }),
    easier: (p, level) => ({ ...p, denominators: firstPart(p.denominators, level) }),
    generate: ({ denominators, words }, rng, m) => {
      const d = pick(
        rng,
        denominators.filter((x) => x >= 2).length ? denominators.filter((x) => x >= 2) : [2],
      );
      const n = randomInt(rng, 1, d - 1);
      const say = (top: number, bottom: number) =>
        words ? m.mq.fractionName(top, bottom) : `${top}/${bottom}`;
      const answer = say(n, d);
      const wrong: [number, number][] = [
        [d, n],
        [n, d + 1],
        [d - n, d],
        [n, d - n],
        [n + 1, d],
      ];
      // In words only proper parts of a whole the child knows ("two fifths", never "five twos").
      const known = denominators.filter((x) => x >= 2);
      const usable = words
        ? wrong.filter(([t, b]) => t >= 1 && t <= b && known.includes(b))
        : wrong;
      return {
        type: "multiple_choice",
        prompt: m.mq.whatFractionShaded,
        choices: choicesWith(
          rng,
          answer,
          usable.map(([t, b]) => say(t, b)),
        ),
        answer,
        visual: { kind: "fractionStrips", strips: [{ n, d }] },
        workedStep: m.mq.nameFractionStep(f(d), f(n), answer),
        facts: {
          kind: "steps",
          // The worked example shows the same shaded strip as the question.
          steps: [
            {
              ...step(m.mq.countParts(f(d))),
              visual: { kind: "fractionStrips", strips: [{ n, d }] },
            },
            {
              ...step(m.mq.nameFractionStep(f(d), f(n), answer)),
              visual: { kind: "fractionStrips", strips: [{ n, d }] },
            },
          ],
        },
      };
    },
  }),

  "compare-fractions": define({
    type: "multiple_choice",
    description:
      "Which fraction is bigger? same: same bottom number; unit: unit fractions; related: one bottom number a multiple of the other (CAPS IP p.16); any: different bottom numbers.",
    params: z.object({
      denominators,
      mode: z.array(z.enum(["same", "unit", "related", "any"])).min(1),
    }),
    easier: (p, level) => ({
      denominators: firstPart(p.denominators, level),
      mode: level === 1 ? (["same"] as ("same" | "unit" | "related" | "any")[]) : p.mode,
    }),
    generate: ({ denominators, mode }, rng, m) => {
      const ds = denominators.filter((x) => x >= 2).length
        ? denominators.filter((x) => x >= 2)
        : [2, 4];
      const kind = pick(rng, mode);
      let a: Fraction, b: Fraction;
      do {
        if (kind === "same") {
          const d = Math.max(3, pick(rng, ds));
          a = frac(randomInt(rng, 1, d - 1), d);
          b = frac(randomInt(rng, 1, d - 1), d);
        } else if (kind === "unit") {
          a = frac(1, pick(rng, ds));
          b = frac(1, pick(rng, ds));
        } else {
          // related: one bottom number is a multiple of the other (thirds and sixths).
          const partnersOf = (d: number) =>
            ds.filter((x) => x !== d && (x % d === 0 || d % x === 0));
          const paired = ds.filter((d) => partnersOf(d).length > 0);
          const related = kind === "related" && paired.length > 0;
          const d1 = pick(rng, related ? paired : ds);
          const d2 = related ? pick(rng, partnersOf(d1)) : pick(rng, ds);
          a = frac(randomInt(rng, 1, d1 - 1), d1);
          b = frac(randomInt(rng, 1, d2 - 1), d2);
        }
      } while (compareFractions(a, b) === 0);
      const big = compareFractions(a, b) > 0 ? a : b;
      // Different bottom numbers: write both over the smallest common bottom number, shown.
      const common = (a.d * b.d) / gcd(a.d, b.d);
      const over = (x: Fraction) => ft(frac((x.n * common) / x.d, common));
      const rewrite = [a, b]
        .filter((x) => x.d !== common)
        .map((x) => `${ft(x)} = ${over(x)}`)
        .join(", ");
      const reason =
        kind === "same" || a.d === b.d
          ? m.mq.sameBottomStep(ft(big))
          : kind === "unit"
            ? m.mq.unitFractionStep(ft(big))
            : m.mq.commonBottomWorked(f(common), rewrite, over(big), ft(big));
      return {
        type: "multiple_choice",
        prompt: m.mq.biggerFraction,
        choices: [ft(a), ft(b)],
        answer: ft(big),
        // No strips before answering: the longer coloured part is the answer
        // (picture-leaks.test.ts). The help's own steps still compare them.
        workedStep: reason,
        facts: { kind: "steps", steps: [step(m.mq.compareStrips), step(reason)] },
      };
    },
  }),

  "equivalent-fraction": define({
    type: "numeric",
    description:
      "Fill in the missing top or bottom number of an equivalent fraction (2/3 = □/12). words: one half = □ quarters.",
    params: z.object({ denominators, maxFactor: z.number().int().min(2).max(12), words }),
    easier: (p, level) => ({
      ...p,
      denominators: firstPart(p.denominators, level),
      maxFactor: Math.min(p.maxFactor, level === 1 ? 2 : 5),
    }),
    generate: ({ denominators, maxFactor, words }, rng, m) => {
      const d = Math.max(2, pick(rng, denominators));
      const n = randomInt(rng, 1, d - 1);
      const k = randomInt(rng, 2, maxFactor);
      if (words) {
        // "One half = □ quarters": how many of the smaller parts make the same amount.
        const same = `${m.mq.fractionName(n, d)} = ${m.mq.fractionName(n * k, d * k)}`;
        const say = m.mq.equivalentWordsStep(f(k), m.mq.fractionPartName(d), same);
        return {
          type: "numeric",
          prompt: m.mq.fillBox(
            `${capital(m.mq.fractionName(n, d))} = □ ${m.mq.fractionPlural(d * k)}`,
          ),
          answer: n * k,
          // The second strip is cut into its parts but not coloured: colouring it would show the
          // answer (picture-leaks.test.ts).
          visual: {
            kind: "fractionStrips",
            strips: [
              { n, d },
              { n: 0, d: d * k },
            ],
          },
          workedStep: say,
          facts: { kind: "steps", steps: [step(m.mq.equivalentWordsIdea), step(say)] },
        };
      }
      const top = rng() < 0.5;
      const sentence = top ? `${n}/${d} = □/${d * k}` : `${n}/${d} = ${n * k}/□`;
      const answer = top ? n * k : d * k;
      return {
        type: "numeric",
        prompt: m.mq.fillBox(sentence),
        answer,
        // Never the answer in the picture (picture-leaks.test.ts): a missing top number shows the
        // second strip cut but not coloured; a missing bottom number shows the first strip only.
        visual: {
          kind: "fractionStrips",
          strips: top
            ? [
                { n, d },
                { n: 0, d: d * k },
              ]
            : [{ n, d }],
        },
        workedStep: m.mq.equivalentStep(f(k), `${n}/${d} = ${n * k}/${d * k}`),
        facts: {
          kind: "steps",
          steps: [
            {
              ...step(m.mq.equivalentIdea),
              anim: { kind: "equivalent", n, d, k, missing: top ? "top" : "bottom", phase: 1 },
            },
            {
              ...step(
                m.mq.equivalentStep(f(k), `${n}/${d} = ${n * k}/${d * k}`),
                `${n} × ${k} = ${n * k}\n${d} × ${k} = ${d * k}`,
              ),
              anim: { kind: "equivalent", n, d, k, missing: top ? "top" : "bottom", phase: 2 },
            },
          ],
        },
      };
    },
  }),

  "simplify-fraction": define({
    type: "multiple_choice",
    description: "Write a fraction in its simplest form.",
    params: z.object({ denominators, maxFactor: z.number().int().min(2).max(12) }),
    easier: (p, level) => ({
      denominators: firstPart(p.denominators, level),
      maxFactor: Math.min(p.maxFactor, 3),
    }),
    generate: ({ denominators, maxFactor }, rng, m) => {
      const d = Math.max(2, pick(rng, denominators));
      let n = randomInt(rng, 1, d - 1);
      while (gcd(n, d) !== 1) n--;
      const k = randomInt(rng, 2, maxFactor);
      const given = `${n * k}/${d * k}`;
      const answer = `${n}/${d}`;
      const half = k % 2 === 0 && k > 2 ? `${(n * k) / 2}/${(d * k) / 2}` : `${n + 1}/${d}`;
      return {
        type: "multiple_choice",
        prompt: m.mq.simplest(given),
        choices: choicesWith(rng, answer, [half, `${n}/${d * k}`, `${n * k}/${d}`, `${d}/${n}`]),
        answer,
        workedStep: m.mq.simplifyStep(f(k), `${given} = ${answer}`),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.commonFactor(f(k))),
            step(
              m.mq.simplifyStep(f(k), `${given} = ${answer}`),
              `${n * k} ÷ ${k} = ${n}\n${d * k} ÷ ${k} = ${d}`,
            ),
          ],
        },
      };
    },
  }),

  "add-subtract-fractions": define({
    type: "multiple_choice",
    description:
      "Add or subtract fractions. same: same bottom numbers; related: one bottom number a multiple of the other; any. mixed: with whole numbers. keepBottom: the answer keeps the shared bottom number and is not simplified (Grades 5 and 6: CAPS IP 2011 says learners are not expected to know rules for simplifying).",
    params: z.object({
      denominators,
      mode: z.enum(["same", "related", "any"]),
      ops: z.array(z.enum(["+", "−"])).min(1),
      mixed: z.boolean(),
      keepBottom: z.boolean().optional(),
    }),
    easier: (p, level) => ({
      ...p,
      denominators: firstPart(p.denominators, level),
      mixed: level === 2 && p.mixed,
      mode: level === 1 ? "same" : p.mode,
    }),
    generate: ({ denominators, mode, ops, mixed, keepBottom }, rng, m) => {
      const ds = denominators.filter((x) => x >= 2).length
        ? denominators.filter((x) => x >= 2)
        : [2, 4];
      const op = pick(rng, ops);
      let a: Fraction, b: Fraction;
      for (;;) {
        const d1 = pick(rng, ds);
        const d2 =
          mode === "same"
            ? d1
            : mode === "related"
              ? (pick(
                  rng,
                  ds.filter((d) => d !== d1 && (d % d1 === 0 || d1 % d === 0)),
                ) ?? d1)
              : pick(rng, ds);
        a = { w: mixed ? randomInt(rng, 1, 5) : 0, n: randomInt(rng, 1, d1 - 1), d: d1 };
        b = { w: mixed ? randomInt(rng, 0, 3) : 0, n: randomInt(rng, 1, d2 - 1), d: d2 };
        if (op === "+" || compareFractions(a, b) > 0) break;
      }
      // exact keeps the shared bottom number, with the wholes regrouped (5 7/5 = 6 2/5).
      const exact = addFractions(a, b, op === "+" ? 1 : -1);
      const tidy = (x: Fraction) => (keepBottom ? toMixed(improper(x).n, x.d) : simplest(x));
      const answer = keepBottom ? exact : simplest(exact);
      const wrong: Fraction[] = [
        toMixed(improper(a).n + (op === "+" ? 1 : -1) * improper(b).n, a.d + b.d),
        { ...answer, w: answer.w + 1 },
        tidy(addFractions(a, b, op === "+" ? -1 : 1)),
        { w: answer.w, n: answer.n + 1, d: answer.d },
        { w: answer.w, n: Math.max(1, answer.n), d: answer.d + 1 },
      ];
      const lcd = exact.d;
      const sumStep = keepBottom ? m.mq.fractionSumKeepStep : m.mq.fractionSumStep;
      return {
        type: "multiple_choice",
        prompt: `${ft(a)} ${op} ${ft(b)} = ?`,
        choices: choicesWith(
          rng,
          ft(answer),
          notEqual(
            answer,
            wrong.map((w) => (w.n >= w.d ? tidy(w) : w)),
          ),
        ),
        answer: ft(answer),
        workedStep: sumStep(f(lcd), ft(answer)),
        facts: {
          kind: "steps",
          steps: [
            step(a.d === b.d ? m.mq.sameBottomAdd : m.mq.makeSameBottom(f(lcd))),
            step(
              sumStep(f(lcd), ft(answer)),
              keepBottom
                ? `${ft(a)} ${op} ${ft(b)} = ${ft(exact)}`
                : `${ft(a)} ${op} ${ft(b)} = ${ft(exact)} = ${ft(answer)}`,
            ),
          ],
        },
      };
    },
  }),

  // Grades 4-6 ATP: "Solve problems in contexts involving fractions, including grouping and
  // equal sharing" - sharing whole things gives a fraction (3 pizzas among 4: 3/4 each).
  "share-equally": define({
    type: "multiple_choice",
    description:
      "Equal sharing with a fraction answer: N things shared among P people (N/P each, or a mixed number).",
    params: z.object({
      maxPeople: z.number().int().min(2).max(12),
      maxThings: z.number().int().min(2).max(30),
      /** Grade 4: less than one each (a proper fraction), no mixed numbers. */
      properOnly: z.boolean().optional(),
    }),
    easier: (p, level) => ({
      ...p,
      maxPeople: Math.min(p.maxPeople, level === 1 ? 4 : 6),
      maxThings: Math.min(p.maxThings, level === 1 ? 3 : 8),
    }),
    generate: ({ maxPeople, maxThings, properOnly }, rng, m) => {
      // At least 2 things (so the plural reads right) and never a whole-number share.
      const people = randomInt(rng, 3, Math.max(3, maxPeople));
      let things = properOnly
        ? randomInt(rng, 2, Math.min(people - 1, maxThings))
        : randomInt(rng, 2, Math.max(2, maxThings));
      if (things % people === 0) things += 1;
      const answer = toMixed(things, people);
      const wrong = notEqual(answer, [
        { w: 0, n: people, d: things },
        { w: 0, n: 1, d: people },
        { w: 0, n: things, d: things + people },
        { w: Math.floor(things / people), n: 1, d: people },
        { w: 0, n: things - 1 > 0 ? things - 1 : 1, d: people },
      ]);
      const ans = ft(answer);
      const thing = randomInt(rng, 0, 3);
      return {
        type: "multiple_choice",
        prompt: m.mq.shareEqually(f(people), f(things), thing),
        choices: choicesWith(rng, ans, wrong),
        answer: ans,
        workedStep: m.mq.shareEquallyStep(f(things), f(people), `${things}/${people}`, ans),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.shareInto(f(people)), `${f(things)} ÷ ${f(people)} = ${things}/${people}`),
            step(m.mq.isAnswer(ans)),
          ],
        },
      };
    },
  }),

  "fraction-of": define({
    type: "numeric",
    description: "A fraction of a whole number (3/4 of 20).",
    params: z.object({ denominators, max: z.number().int().min(4), words }),
    easier: (p, level) => ({
      ...p,
      denominators: firstPart(p.denominators, level),
      max: smaller(p.max, level, 12),
    }),
    generate: ({ denominators, max, words }, rng, m) => {
      const fit = denominators.filter((d) => d >= 2 && d <= max);
      const d = pick(rng, fit.length ? fit : [2]);
      const n = randomInt(rng, 1, d - 1);
      const whole = d * randomInt(rng, 1, Math.max(1, Math.floor(max / d)));
      const one = whole / d;
      const fraction = words ? m.mq.fractionName(n, d) : `${n}/${d}`;
      return {
        type: "numeric",
        prompt: m.mq.fractionOfNumber(fraction, f(whole)),
        answer: one * n,
        workedStep: m.mq.fractionOfStep(f(whole), f(d), f(one), f(n), f(one * n)),
        board: fractionOfBoard(m.mq, f, fraction, n, d, whole),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.shareInto(f(d)), `${f(whole)} ÷ ${f(d)} = ${f(one)}`),
            step(m.mq.takeParts(f(n)), `${f(one)} × ${f(n)} = ${f(one * n)}`),
          ],
        },
      };
    },
  }),

  "multiply-fractions": define({
    type: "multiple_choice",
    description: "Multiply a fraction by a whole number or by another fraction.",
    params: z.object({ denominators, withWhole: z.boolean(), withFraction: z.boolean() }),
    easier: (p, level) => ({ ...p, denominators: firstPart(p.denominators, level) }),
    generate: ({ denominators, withWhole, withFraction }, rng, m) => {
      const ds = denominators.filter((x) => x >= 2).length
        ? denominators.filter((x) => x >= 2)
        : [2, 4];
      const kind =
        withWhole && withFraction
          ? pick(rng, ["whole", "fraction"])
          : withFraction
            ? "fraction"
            : "whole";
      const d1 = pick(rng, ds);
      const a = frac(randomInt(rng, 1, d1 - 1), d1);
      let given: string, exact: Fraction, work: string;
      if (kind === "whole") {
        const k = randomInt(rng, 2, 9);
        given = `${f(k)} × ${ft(a)}`;
        exact = toMixed(k * a.n, a.d);
        work = `${f(k)} × ${a.n} = ${f(k * a.n)}`;
      } else {
        const d2 = pick(rng, ds);
        const b = frac(randomInt(rng, 1, d2 - 1), d2);
        given = `${ft(a)} × ${ft(b)}`;
        exact = toMixed(a.n * b.n, a.d * b.d);
        work = `${a.n} × ${b.n} = ${a.n * b.n}\n${a.d} × ${b.d} = ${a.d * b.d}`;
      }
      const answer = simplest(exact);
      const ex = improper(exact);
      const wrong: Fraction[] = [
        toMixed(ex.n, ex.d + 1),
        { ...answer, w: answer.w + 1 },
        toMixed(ex.n + 1, ex.d),
        frac(a.n, a.d * 2),
      ];
      return {
        type: "multiple_choice",
        prompt: `${given} = ?`,
        choices: choicesWith(
          rng,
          ft(answer),
          notEqual(
            answer,
            wrong.map((w) => simplest(w)),
          ),
        ),
        answer: ft(answer),
        workedStep: m.mq.multiplyFractionStep(ft(answer)),
        facts: {
          kind: "steps",
          steps: [
            step(kind === "whole" ? m.mq.timesTop : m.mq.topsAndBottoms, work),
            step(m.mq.multiplyFractionStep(ft(answer))),
          ],
        },
      };
    },
  }),

  "percent-of": define({
    type: "numeric",
    description:
      "A percentage of an amount, or the new amount after a percentage increase or decrease.",
    params: z.object({ percents: numberList, max: z.number().int().min(10), change: z.boolean() }),
    easier: (p, level) => ({
      percents: p.percents.filter((x) => [10, 25, 50].includes(x)).length
        ? p.percents.filter((x) => [10, 25, 50].includes(x))
        : p.percents.slice(0, 1),
      max: smaller(p.max, level, 100),
      change: false,
    }),
    generate: ({ percents, max, change }, rng, m) => {
      const pc = pick(rng, percents);
      const unit = 100 / gcd(pc, 100); // amounts that give a whole-number answer
      const amount = unit * randomInt(rng, 1, Math.max(1, Math.floor(max / unit)));
      const part = (amount * pc) / 100;
      const kind = change ? pick(rng, ["of", "up", "down"] as const) : "of";
      const answer = kind === "of" ? part : kind === "up" ? amount + part : amount - part;
      return {
        type: "numeric",
        prompt:
          kind === "of"
            ? m.mq.percentOf(f(pc), f(amount))
            : kind === "up"
              ? m.mq.priceUp(f(amount), f(pc))
              : m.mq.priceDown(f(amount), f(pc)),
        answer,
        workedStep: m.mq.percentStep(f(pc), f(amount), f(part)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.percentMeaning(f(pc))),
            step(
              m.mq.percentStep(f(pc), f(amount), f(part)),
              `${f(pc)}/100 × ${f(amount)} = ${f(part)}`,
            ),
            ...(kind === "of"
              ? []
              : [
                  step(
                    m.mq.isAnswer(f(answer)),
                    `${f(amount)} ${kind === "up" ? "+" : "−"} ${f(part)} = ${f(answer)}`,
                  ),
                ]),
          ],
        },
      };
    },
  }),

  "fraction-decimal-percent": define({
    type: "multiple_choice",
    description: "Change between common fractions, decimals and percentages.",
    params: z.object({
      pairs: z.array(z.enum(["fd", "df", "fp", "pf", "dp", "pd"])).min(1),
      denominators,
    }),
    easier: (p, level) => ({ ...p, denominators: firstPart(p.denominators, level) }),
    generate: ({ pairs, denominators }, rng, m) => {
      const ds = denominators.filter((d) => 100 % d === 0 && d >= 2);
      const d = pick(rng, ds.length ? ds : [2, 4, 10]);
      const n = randomInt(rng, 1, d - 1);
      const hundredths = (n * 100) / d;
      const forms = {
        f: (n2: number, d2: number) => `${n2}/${d2}`,
        d: (h: number) => shortDecimal(h, 2),
        p: (h: number) => `${f(h)}%`,
      };
      const pair = pick(rng, pairs);
      const [from, to] = [pair[0], pair[1]] as ["f" | "d" | "p", "f" | "d" | "p"];
      const show = (k: "f" | "d" | "p") => (k === "f" ? forms.f(n, d) : forms[k](hundredths));
      const s = simplest(frac(n, d));
      const answer = to === "f" ? ft(s) : show(to);
      const wrongH = [
        hundredths * 10,
        hundredths + 10,
        n * 10 + d,
        Math.round(hundredths / 10),
        n,
      ].filter((h) => h !== hundredths && h > 0);
      // Wrong fractions are written as the child would see them ("4/20", not "1/5"), but one
      // that is the same amount as the answer is dropped: "20% as a fraction" must never offer
      // 4/20 beside the key 1/5 and mark it wrong (curriculum audit P0 #3).
      const wrong =
        to === "f"
          ? (
              [
                [d, n],
                [n, hundredths],
                [s.n, s.d * 10],
                [s.n + 1, s.d],
              ] as const
            )
              .filter(([a, b]) => b > 0 && !sameValue(frac(a, b), s))
              .map(([a, b]) => `${a}/${f(b)}`)
          : wrongH.map((h) => (to === "d" ? forms.d(h) : forms.p(h)));
      return {
        type: "multiple_choice",
        prompt: m.mq.writeAs(show(from), to),
        choices: choicesWith(rng, answer, wrong),
        answer,
        workedStep: m.mq.fdpStep(
          `${n}/${d}`,
          `${f(hundredths)}/100`,
          forms.d(hundredths),
          forms.p(hundredths),
        ),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.outOf100),
            step(
              m.mq.fdpStep(
                `${n}/${d}`,
                `${f(hundredths)}/100`,
                forms.d(hundredths),
                forms.p(hundredths),
              ),
            ),
          ],
        },
      };
    },
  }),

  "decimal-compare": define({
    type: "multiple_choice",
    description: "Which decimal is bigger (e.g. 0,5 or 0,45)?",
    params: z.object({ places: z.number().int().min(1).max(3), maxWhole: z.number().int().min(0) }),
    easier: (p, level) => ({
      places: level === 1 ? 1 : Math.min(p.places, 2),
      maxWhole: Math.min(p.maxWhole, 9),
    }),
    generate: ({ places, maxWhole }, rng, m) => {
      const w = randomInt(rng, 0, maxWhole);
      const pa = randomInt(rng, 1, places);
      const pb = randomInt(rng, 1, places);
      const scale = 10 ** places;
      let a = 0,
        b = 0;
      while (a === b) {
        a = w * scale + randomInt(rng, 1, 10 ** pa - 1) * 10 ** (places - pa);
        b = w * scale + randomInt(rng, 1, 10 ** pb - 1) * 10 ** (places - pb);
      }
      const big = Math.max(a, b);
      return {
        type: "multiple_choice",
        prompt: m.mq.biggerDecimal,
        choices: [shortDecimal(a, places), shortDecimal(b, places)],
        answer: shortDecimal(big, places),
        workedStep: m.mq.decimalCompareStep(
          decimal(a, places),
          decimal(b, places),
          shortDecimal(big, places),
        ),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.samePlaces, `${decimal(a, places)}\n${decimal(b, places)}`),
            step(
              m.mq.decimalCompareStep(
                decimal(a, places),
                decimal(b, places),
                shortDecimal(big, places),
              ),
            ),
          ],
        },
      };
    },
  }),

  "decimal-place-value": define({
    type: "multiple_choice",
    description: "The value of a digit in a decimal number.",
    params: z.object({ places: z.number().int().min(1).max(3), maxWhole: z.number().int().min(0) }),
    easier: (p, level) => ({
      places: level === 1 ? 1 : Math.min(p.places, 2),
      maxWhole: Math.min(p.maxWhole, 9),
    }),
    generate: ({ places, maxWhole }, rng, m) => {
      const digits = Array.from({ length: places }, () => randomInt(rng, 1, 9));
      const w = randomInt(rng, 0, maxWhole);
      const units = w * 10 ** places + Number(digits.join(""));
      const at = randomInt(rng, 0, places - 1);
      const dgt = digits[at];
      const value = (p: number) => shortDecimal(dgt * 10 ** (places - 1 - p), places);
      const answer = value(at);
      const wrong = [
        f(dgt),
        f(dgt * 10),
        ...[0, 1, 2].filter((p) => p < places && p !== at).map(value),
        shortDecimal(dgt, 3),
      ];
      return {
        type: "multiple_choice",
        prompt: m.mq.decimalDigitValue(f(dgt), decimal(units, places)),
        choices: choicesWith(rng, answer, wrong),
        answer,
        workedStep: m.mq.decimalPlaceStep(f(dgt), m.mq.decimalPlace(at), answer),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.afterComma),
            step(m.mq.decimalPlaceStep(f(dgt), m.mq.decimalPlace(at), answer)),
          ],
        },
      };
    },
  }),

  "decimal-calc": define({
    type: "multiple_choice",
    description:
      "Add, subtract, multiply or divide decimals (by whole numbers, or by 10, 100, 1 000); ×decimal: a decimal times a decimal (Grade 7).",
    params: z.object({
      ops: z
        .array(z.enum(["+", "−", "×10", "÷10", "×whole", "÷whole", "×decimal", "round"]))
        .min(1),
      places: z.number().int().min(1).max(3),
      maxWhole: z.number().int().min(1),
      /** For ×10 and ÷10: which of 10, 100 and 1 000 to use. */
      powers: z
        .array(z.union([z.literal(10), z.literal(100), z.literal(1000)]))
        .min(1)
        .default([10, 100, 1000]),
    }),
    easier: (p, level) => ({
      ...p,
      places: level === 1 ? 1 : Math.min(p.places, 2),
      maxWhole: Math.min(p.maxWhole, 20),
    }),
    generate: ({ ops, places, maxWhole, powers }, rng, m) => {
      const op = pick(rng, ops);
      const s = 10 ** places;
      const num = () => randomInt(rng, 1, maxWhole * s);
      let prompt: string,
        ans: number,
        ansPlaces = places,
        work: string;
      if (op === "+" || op === "−") {
        let a = num();
        let b = num();
        if (op === "−" && b > a) [a, b] = [b, a];
        ans = op === "+" ? a + b : a - b;
        prompt = `${shortDecimal(a, places)} ${op} ${shortDecimal(b, places)} = ?`;
        work = m.mq.lineUpCommas;
      } else if (op === "×10" || op === "÷10") {
        const k = pick(rng, powers);
        const a = num();
        const kp = Math.log10(k);
        if (op === "×10") {
          ans = a * k;
          prompt = `${shortDecimal(a, places)} × ${f(k)} = ?`;
        } else {
          ans = a;
          ansPlaces = places + kp;
          prompt = `${shortDecimal(a, places)} ÷ ${f(k)} = ?`;
        }
        work = op === "×10" ? m.mq.digitsLeft(f(kp)) : m.mq.digitsRight(f(kp));
      } else if (op === "×decimal") {
        // Grade 7 (ATP p.1): a decimal (1 or 2 places) times a decimal with 1 place.
        const ap = Math.min(places, 2);
        let a = randomInt(rng, 2, Math.min(maxWhole, 20) * 10 ** ap - 1);
        let b = randomInt(rng, 2, 99);
        if (b % 10 === 0) b += 1; // keep a real decimal place (no "2,0")
        if (a % 10 === 0) a += 1;
        ans = a * b;
        ansPlaces = ap + 1;
        prompt = `${shortDecimal(a, ap)} × ${shortDecimal(b, 1)} = ?`;
        work = m.mq.decimalTimesDecimal(f(a), f(b), f(a * b), f(ansPlaces));
      } else if (op === "×whole" || op === "÷whole") {
        const k = randomInt(rng, 2, 9);
        const a = num();
        if (op === "×whole") {
          ans = a * k;
          prompt = `${shortDecimal(a, places)} × ${f(k)} = ?`;
        } else {
          ans = a;
          prompt = `${shortDecimal(a * k, places)} ÷ ${f(k)} = ?`;
        }
        work = m.mq.workWithoutComma(f(places));
      } else {
        const a = num() * 10 + randomInt(rng, 1, 9); // one more place than the answer
        ans = Math.round(a / 10);
        prompt = m.mq.roundDecimal(shortDecimal(a, places + 1), m.mq.decimalPlaces(places));
        work = m.mq.roundDecimalStep;
        return {
          type: "multiple_choice",
          prompt,
          choices: choicesWith(
            rng,
            decimal(ans, places),
            [
              decimal(ans - 1, places),
              decimal(ans + 1, places),
              decimal(Math.floor(a / 10), places + 1),
              decimal(a, places + 1),
            ].filter((x) => !x.startsWith("−")),
          ),
          answer: decimal(ans, places),
          workedStep: work,
          facts: { kind: "steps", steps: [step(work), step(m.mq.isAnswer(decimal(ans, places)))] },
        };
      }
      const answer = shortDecimal(ans, ansPlaces);
      const wrong = [
        ans * 10,
        Math.floor(ans / 10),
        ans + 1,
        ans + 10 ** Math.max(0, ansPlaces - 1),
      ].map((x) => shortDecimal(x, ansPlaces));
      return {
        type: "multiple_choice",
        prompt,
        choices: choicesWith(rng, answer, wrong),
        answer,
        workedStep: work,
        facts: {
          kind: "steps",
          steps: [step(work), step(m.mq.isAnswer(answer), prompt.replace("?", answer))],
        },
      };
    },
  }),
} as const;
