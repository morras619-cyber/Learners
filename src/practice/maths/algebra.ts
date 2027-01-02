/**
 * Grade 6-7 templates: integers, squares and cubes, exponents, scientific notation, ratio and
 * rate, simple interest, and simple equations and expressions.
 */
import { z } from "zod";
import { formatNumber as f, pick, randomInt, shuffle } from "../numbers";
import { rateBoard } from "../board";
import { choicesWith, define } from "../template-kit";
import { notSameValue, power, signed, smaller, step } from "./kit";

export const ALGEBRA_TEMPLATES = {
  integers: define({
    type: "multiple_choice",
    description: "Compare, add and subtract integers (negative numbers).",
    params: z.object({
      ops: z.array(z.enum(["compare", "+", "−"])).min(1),
      max: z.number().int().min(5),
    }),
    easier: (p, level) => ({ ...p, max: smaller(p.max, level, 10) }),
    generate: ({ ops, max }, rng, m) => {
      const op = pick(rng, ops);
      const n = () => randomInt(rng, -max, max);
      let a = n();
      let b = n();
      if (op === "compare") {
        while (a === b) b = n();
        const big = Math.max(a, b);
        return {
          type: "multiple_choice",
          prompt: m.mq.biggerInteger,
          choices: [signed(a), signed(b)],
          answer: signed(big),
          // No number line before answering: it puts the bigger number on the right, which is
          // the answer (picture-leaks.test.ts).
          workedStep: m.mq.integerCompareStep(signed(big)),
          facts: {
            kind: "steps",
            steps: [step(m.mq.rightIsBigger), step(m.mq.integerCompareStep(signed(big)))],
          },
        };
      }
      if (b === 0) b = 1;
      // Integer sums always involve a negative number.
      if (a >= 0 && b > 0) {
        if (rng() < 0.5) a = -a || -1;
        else b = -b;
      }
      const ans = op === "+" ? a + b : a - b;
      const bText = b < 0 ? `(${signed(b)})` : signed(b);
      const prompt = `${signed(a)} ${op} ${bText} = ?`;
      const wrong = [
        -ans,
        op === "+" ? a - b : a + b,
        ans + 1,
        ans - 1,
        -(Math.abs(a) + Math.abs(b)),
      ].map(signed);
      return {
        type: "multiple_choice",
        prompt,
        choices: choicesWith(rng, signed(ans), wrong),
        answer: signed(ans),
        workedStep: m.mq.integerStep(
          signed(a),
          op === "+" ? b >= 0 : b < 0,
          f(Math.abs(b)),
          signed(ans),
        ),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.startAt(signed(a))),
            step(
              m.mq.integerStep(signed(a), op === "+" ? b >= 0 : b < 0, f(Math.abs(b)), signed(ans)),
              prompt.replace("?", signed(ans)),
            ),
          ],
        },
      };
    },
  }),

  "squares-cubes": define({
    type: "numeric",
    description: "Squares, cubes, square roots and cube roots of small whole numbers.",
    params: z.object({
      kinds: z.array(z.enum(["square", "cube", "sqrt", "cbrt"])).min(1),
      maxBase: z.number().int().min(2).max(20),
    }),
    easier: (p, level) => ({ ...p, maxBase: Math.min(p.maxBase, level === 1 ? 5 : 10) }),
    generate: ({ kinds, maxBase }, rng, m) => {
      const kind = pick(rng, kinds);
      const cube = kind === "cube" || kind === "cbrt";
      const b = randomInt(rng, 1, cube ? Math.min(maxBase, 10) : maxBase);
      const value = cube ? b ** 3 : b ** 2;
      const prompt =
        kind === "square"
          ? `${power(f(b), 2)} = □`
          : kind === "cube"
            ? `${power(f(b), 3)} = □`
            : kind === "sqrt"
              ? `√${f(value)} = □`
              : `∛${f(value)} = □`;
      const answer = kind === "square" || kind === "cube" ? value : b;
      const product = Array.from({ length: cube ? 3 : 2 }, () => f(b)).join(" × ");
      return {
        type: "numeric",
        prompt,
        answer,
        workedStep: m.mq.powerStep(product, f(value)),
        facts: {
          kind: "steps",
          steps: [
            step(
              kind === "sqrt" || kind === "cbrt" ? m.mq.rootMeaning(cube) : m.mq.powerMeaning(cube),
            ),
            step(m.mq.powerStep(product, f(value)), `${product} = ${f(value)}`),
          ],
        },
      };
    },
  }),

  exponents: define({
    type: "multiple_choice",
    description: "Write a repeated product in exponent form, or work out a power.",
    params: z.object({
      maxBase: z.number().int().min(2).max(12),
      maxExp: z.number().int().min(2).max(6),
    }),
    easier: (p, level) => ({
      maxBase: Math.min(p.maxBase, 5),
      maxExp: Math.min(p.maxExp, level === 1 ? 3 : 4),
    }),
    generate: ({ maxBase, maxExp }, rng, m) => {
      const b = randomInt(rng, 2, maxBase);
      const e = randomInt(rng, 2, maxExp);
      const product = Array.from({ length: e }, () => f(b)).join(" × ");
      if (rng() < 0.5) {
        const answer = power(f(b), e);
        return {
          type: "multiple_choice",
          prompt: m.mq.exponentForm(product),
          // 2 × 2 × 2 × 2: drop a wrong choice with the same value (4² beside 2⁴), so the
          // child is never marked wrong for an equal amount (accuracy guard).
          choices: choicesWith(
            rng,
            answer,
            notSameValue(answer, [
              power(f(e), b),
              f(b * e),
              `${f(b)} × ${f(e)}`,
              power(f(b), e + 1),
            ]),
          ),
          answer,
          workedStep: m.mq.exponentStep(f(b), f(e)),
          facts: {
            kind: "steps",
            steps: [step(m.mq.exponentStep(f(b), f(e)), `${product} = ${answer}`)],
          },
        };
      }
      const value = b ** e;
      const answer = f(value);
      return {
        type: "multiple_choice",
        prompt: `${power(f(b), e)} = ?`,
        choices: choicesWith(rng, answer, [f(b * e), f(e ** b), f(value * b), f(b + e)]),
        answer,
        workedStep: m.mq.powerStep(product, answer),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.exponentStep(f(b), f(e))),
            step(m.mq.powerStep(product, answer), `${product} = ${answer}`),
          ],
        },
      };
    },
  }),

  "scientific-notation": define({
    type: "multiple_choice",
    description: "Write a large number in scientific notation (a × 10ⁿ).",
    params: z.object({ maxExp: z.number().int().min(3).max(9) }),
    easier: (p) => ({ maxExp: Math.min(p.maxExp, 4) }),
    generate: ({ maxExp }, rng, m) => {
      const e = randomInt(rng, 3, maxExp);
      let lead = randomInt(rng, 11, 99); // two significant digits: 4,5 × 10ⁿ
      if (lead % 10 === 0) lead++;
      const n = lead * 10 ** (e - 1);
      const a = `${Math.floor(lead / 10)},${lead % 10}`;
      const show = (x: string, k: number) => `${x} × ${power("10", k)}`;
      const answer = show(a, e);
      return {
        type: "multiple_choice",
        prompt: m.mq.scientific(f(n)),
        choices: choicesWith(rng, answer, [
          show(a, e - 1),
          show(a, e + 1),
          show(f(lead), e),
          show(f(lead), e - 2),
        ]),
        answer,
        workedStep: m.mq.scientificStep(a, f(e)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.scientificIdea),
            step(m.mq.scientificStep(a, f(e)), `${f(n)} = ${answer}`),
          ],
        },
      };
    },
  }),

  "ratio-rate": define({
    type: "numeric",
    description: "Share an amount in a ratio, or use a rate (price per item, kilometres per hour).",
    params: z.object({
      kinds: z.array(z.enum(["share", "rate"])).min(1),
      max: z.number().int().min(10),
    }),
    easier: (p, level) => ({ ...p, max: smaller(p.max, level, 30) }),
    generate: ({ kinds, max }, rng, m) => {
      const kind = pick(rng, kinds);
      if (kind === "share") {
        const x = randomInt(rng, 1, 5);
        let y = randomInt(rng, 1, 5);
        if (y === x) y++;
        const unit = randomInt(rng, 1, Math.max(1, Math.floor(max / (x + y))));
        const total = unit * (x + y);
        const [p1, p2] = shuffle(rng, m.mq.names);
        return {
          type: "numeric",
          prompt: m.mq.shareRatio(f(total), p1, p2, `${x} : ${y}`),
          answer: unit * x,
          workedStep: m.mq.shareRatioStep(f(x + y), f(unit), f(x), f(unit * x)),
          facts: {
            kind: "steps",
            steps: [
              step(m.mq.ratioParts(f(x + y)), `${f(total)} ÷ ${f(x + y)} = ${f(unit)}`),
              step(
                m.mq.shareRatioStep(f(x + y), f(unit), f(x), f(unit * x)),
                `${f(unit)} × ${f(x)} = ${f(unit * x)}`,
              ),
            ],
          },
        };
      }
      const each = randomInt(rng, 2, Math.max(2, Math.floor(max / 5)));
      const k = randomInt(rng, 2, 5);
      const drawn = randomInt(rng, 2, 9);
      // Never ask for the price the question already gives.
      const want = drawn === k ? k + 1 : drawn;
      return {
        type: "numeric",
        prompt: m.mq.rate(f(k), f(each * k), f(want)),
        answer: each * want,
        workedStep: m.mq.rateStep(f(each), f(want), f(each * want)),
        board: rateBoard(m.mq, f, k, each, want),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.findOne, `R${f(each * k)} ÷ ${f(k)} = R${f(each)}`),
            step(
              m.mq.rateStep(f(each), f(want), f(each * want)),
              `R${f(each)} × ${f(want)} = R${f(each * want)}`,
            ),
          ],
        },
      };
    },
  }),

  "simple-interest": define({
    type: "numeric",
    description: "Simple interest earned on an amount over whole years.",
    params: z.object({
      maxAmount: z.number().int().min(100),
      maxYears: z.number().int().min(1).max(10),
    }),
    easier: (p) => ({ maxAmount: Math.min(p.maxAmount, 1000), maxYears: 1 }),
    generate: ({ maxAmount, maxYears }, rng, m) => {
      const amount = 100 * randomInt(rng, 1, Math.floor(maxAmount / 100));
      const rate = pick(rng, [2, 4, 5, 8, 10, 12]);
      const years = randomInt(rng, 1, maxYears);
      const yearly = (amount * rate) / 100;
      return {
        type: "numeric",
        prompt: m.mq.interest(f(amount), f(rate), f(years)),
        answer: yearly * years,
        workedStep: m.mq.interestStep(f(yearly), f(years), f(yearly * years)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.interestOneYear, `${f(rate)}% × R${f(amount)} = R${f(yearly)}`),
            step(
              m.mq.interestStep(f(yearly), f(years), f(yearly * years)),
              `R${f(yearly)} × ${f(years)} = R${f(yearly * years)}`,
            ),
          ],
        },
      };
    },
  }),

  "solve-equation": define({
    type: "numeric",
    description: "Find x in a simple equation (x + 5 = 12, 3x = 21, 2x + 3 = 11).",
    params: z.object({
      forms: z.array(z.enum(["x+a", "x-a", "ax", "ax+b"])).min(1),
      max: z.number().int().min(5),
    }),
    easier: (p, level) => ({
      forms:
        level === 1
          ? p.forms.filter((x) => x !== "ax+b").length
            ? p.forms.filter((x) => x !== "ax+b")
            : p.forms
          : p.forms,
      max: smaller(p.max, level, 10),
    }),
    generate: ({ forms, max }, rng, m) => {
      const form = pick(rng, forms);
      const x = randomInt(rng, 1, max);
      const a = randomInt(rng, 2, 9);
      const b = randomInt(rng, 1, 20);
      const [eq, undo] =
        form === "x+a"
          ? [`x + ${f(a)} = ${f(x + a)}`, `x = ${f(x + a)} − ${f(a)}`]
          : form === "x-a"
            ? [`x − ${f(a)} = ${f(x)}`, `x = ${f(x)} + ${f(a)}`]
            : form === "ax"
              ? [`${f(a)}x = ${f(a * x)}`, `x = ${f(a * x)} ÷ ${f(a)}`]
              : [
                  `${f(a)}x + ${f(b)} = ${f(a * x + b)}`,
                  `${f(a)}x = ${f(a * x)}\nx = ${f(a * x)} ÷ ${f(a)}`,
                ];
      const answer = form === "x-a" ? x + a : x;
      return {
        type: "numeric",
        prompt: m.mq.solveFor(eq),
        answer,
        workedStep: m.mq.solveStep(f(answer)),
        facts: {
          kind: "steps",
          steps: [step(m.mq.undoIt), step(m.mq.solveStep(f(answer)), `${undo}\nx = ${f(answer)}`)],
        },
      };
    },
  }),

  substitute: define({
    type: "numeric",
    description: "Work out an expression for a given value of x (3x + 2 when x = 4).",
    params: z.object({ max: z.number().int().min(3), squares: z.boolean() }),
    easier: (p) => ({ max: Math.min(p.max, 5), squares: false }),
    generate: ({ max, squares }, rng, m) => {
      const x = randomInt(rng, 1, max);
      const a = randomInt(rng, 2, 9);
      const b = randomInt(rng, 1, 20);
      const sq = squares && rng() < 0.4;
      const expr = sq ? `${power("x", 2)} + ${f(b)}` : `${f(a)}x + ${f(b)}`;
      const work = sq ? `${f(x)} × ${f(x)} + ${f(b)}` : `${f(a)} × ${f(x)} + ${f(b)}`;
      const answer = sq ? x * x + b : a * x + b;
      return {
        type: "numeric",
        prompt: m.mq.substitute(f(x), expr),
        answer,
        workedStep: m.mq.substituteStep(work, f(answer)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.putIn(f(x)), work),
            step(m.mq.substituteStep(work, f(answer)), `${work} = ${f(answer)}`),
          ],
        },
      };
    },
  }),
  // Grade 7 (ATP p.2): "Calculations involving all four operations using numbers in
  // exponential form", with square and cube roots.
  "powers-mixed": define({
    type: "numeric",
    description:
      "Grade 7: a calculation mixing powers or roots with +, −, × (order of operations).",
    params: z.object({ maxBase: z.number().int().min(2).max(10) }),
    easier: (p, level) => ({ maxBase: Math.min(p.maxBase, level === 1 ? 3 : 5) }),
    generate: ({ maxBase }, rng, m) => {
      const a = randomInt(rng, 2, Math.min(maxBase, 5));
      const e = a === 2 ? randomInt(rng, 2, 5) : a === 3 ? randomInt(rng, 2, 3) : 2;
      const pow = a ** e;
      const b = randomInt(rng, 2, 9);
      const c = randomInt(rng, 2, 9);
      const s = randomInt(rng, 2, maxBase);
      const form = pick(rng, ["a^e+b×c", "(a+b)²−c", "√s²×b+a^e", "a^e×b−c", "∛s³+a^e"]);
      let text: string, answer: number, first: string;
      if (form === "a^e+b×c") {
        text = `${power(f(a), e)} + ${f(b)} × ${f(c)}`;
        answer = pow + b * c;
        first = `${power(f(a), e)} = ${f(pow)}, ${f(b)} × ${f(c)} = ${f(b * c)}`;
      } else if (form === "(a+b)²−c") {
        text = `(${f(a)} + ${f(b)})² − ${f(c)}`;
        answer = (a + b) ** 2 - c;
        first = `${f(a)} + ${f(b)} = ${f(a + b)}, ${power(f(a + b), 2)} = ${f((a + b) ** 2)}`;
      } else if (form === "√s²×b+a^e") {
        text = `√${f(s * s)} × ${f(b)} + ${power(f(a), e)}`;
        answer = s * b + pow;
        first = `√${f(s * s)} = ${f(s)}, ${power(f(a), e)} = ${f(pow)}`;
      } else if (form === "a^e×b−c") {
        // Whole numbers in exponential form: 2² × 2 − 9 would go below zero.
        const less = Math.min(c, pow * b - 1);
        text = `${power(f(a), e)} × ${f(b)} − ${f(less)}`;
        answer = pow * b - less;
        first = `${power(f(a), e)} = ${f(pow)}, ${f(pow)} × ${f(b)} = ${f(pow * b)}`;
      } else {
        const t = Math.min(s, 6);
        text = `∛${f(t ** 3)} + ${power(f(a), e)}`;
        answer = t + pow;
        first = `∛${f(t ** 3)} = ${f(t)}, ${power(f(a), e)} = ${f(pow)}`;
      }
      return {
        type: "numeric",
        prompt: `${text} = □`,
        answer,
        workedStep: m.mq.orderOpsStep(first, f(answer)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.orderPowersRule),
            step(m.mq.doFirst, first),
            step(m.mq.isAnswer(f(answer)), `${text} = ${f(answer)}`),
          ],
        },
      };
    },
  }),
} as const;
