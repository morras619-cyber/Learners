import { describe, expect, it } from "vitest";
import { af } from "@/i18n/af";
import { en } from "@/i18n/en";
import { explain } from "../tutor";
import { seededRng } from "../numbers";
import { checkTemplateParams, generateQuestion, type GeneratedQuestion } from "../templates";
import { LEVELS, paramsForLevel } from "../levels";
import { MORE_TEMPLATES } from "./index";
import { englishNumberName } from "@/i18n/maths-en";
import { afrikaansNumberName } from "@/i18n/maths-af";

type Key = keyof typeof MORE_TEMPLATES;

/**
 * Hard settings for every Stage 23 template (the biggest an ATP mapping would use). Listing
 * every key here is required by TypeScript, so a new template cannot go untested.
 */
const SAMPLES: Record<Key, unknown[]> = {
  "count-objects": [
    { min: 1, max: 10 },
    { min: 21, max: 999 },
  ],
  "number-neighbours": [
    { min: 0, max: 20, asks: ["after", "before", "between"] },
    { min: 0, max: 1000, asks: ["more", "less"], by: [1, 2, 10, 100] },
  ],
  "order-numbers": [
    { min: 1, max: 5, count: 3 },
    { min: 100, max: 99999, count: 5 },
  ],
  "compare-symbol": [
    { min: 0, max: 20 },
    { min: 1000, max: 999999 },
  ],
  "number-names": [
    { min: 0, max: 20, direction: ["toWords", "toNumber"] },
    { min: 100, max: 999999, direction: ["toWords", "toNumber"] },
  ],
  "expand-number": [
    { min: 10, max: 99 },
    { min: 1000, max: 999999 },
  ],
  ordinal: [{ count: 3 }, { count: 10 }],
  "add-subtract-within": [
    { max: 10, ops: ["+", "−"] },
    { max: 999, ops: ["+", "−"] },
  ],
  "times-table": [
    { tables: [2, 5, 10], upTo: 10, divide: true },
    { tables: [7, 8, 9, 11, 12], upTo: 12, divide: false },
  ],
  "divide-remainder": [
    { dividend: { min: 10, max: 99 }, divisors: [2, 3, 4, 5] },
    { dividend: { min: 100, max: 9999 }, divisors: [12, 25] },
  ],
  "word-problem": [
    { ops: ["+", "−"], max: 20 },
    { ops: ["+", "−", "×", "÷"], max: 1000, factorMax: 12, money: true },
  ],
  "missing-number": [
    { ops: ["+", "−"], max: 20 },
    { ops: ["×", "÷"], max: 144 },
  ],
  "number-properties": [
    { laws: ["commutative", "zero", "one"], max: 20 },
    { laws: ["associative", "distributive"], max: 999 },
  ],
  "order-of-operations": [
    { max: 20, brackets: false },
    { max: 100, brackets: true },
  ],
  "prime-composite": [{ max: 20 }, { max: 100 }],
  "prime-factors": [{ max: 30 }, { max: 200 }],
  "lcm-hcf": [
    { which: ["lcm"], max: 12 },
    { which: ["lcm", "hcf"], max: 100 },
  ],
  "number-pattern": [
    { kinds: ["difference"], max: 20, steps: [1, 2] },
    { kinds: ["difference", "ratio", "growing"], max: 1000 },
  ],
  "flow-diagram": [
    { ops: ["+"], max: 10, twoSteps: false },
    { ops: ["+", "−", "×"], max: 100, twoSteps: true },
  ],
  "table-rule": [
    { maxMultiplier: 5, withAdd: false, farTerm: false },
    { maxMultiplier: 12, withAdd: true, farTerm: true },
  ],
  "geometric-pattern": [
    { patterns: ["squares"], maxStage: 5 },
    { patterns: ["squares", "triangles", "dotSquares"], maxStage: 20 },
  ],
  "name-fraction": [{ denominators: [2, 4] }, { denominators: [2, 3, 4, 5, 6, 8, 10, 12] }],
  "compare-fractions": [
    { denominators: [2, 4, 8], mode: ["same", "unit"] },
    { denominators: [2, 3, 4, 5, 6, 8, 10, 12], mode: ["same", "unit", "any"] },
  ],
  "equivalent-fraction": [
    { denominators: [2, 3, 4], maxFactor: 3 },
    { denominators: [3, 5, 7, 9, 12], maxFactor: 12 },
  ],
  "simplify-fraction": [
    { denominators: [2, 3, 4], maxFactor: 3 },
    { denominators: [3, 5, 7, 9, 12], maxFactor: 12 },
  ],
  "add-subtract-fractions": [
    { denominators: [2, 3, 4, 5], mode: "same", ops: ["+", "−"], mixed: false },
    { denominators: [2, 4, 8, 3, 6, 12], mode: "related", ops: ["+", "−"], mixed: true },
    { denominators: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12], mode: "any", ops: ["+", "−"], mixed: true },
  ],
  "fraction-of": [
    { denominators: [2, 4], max: 20 },
    { denominators: [3, 5, 7, 8, 12], max: 1000 },
  ],
  "multiply-fractions": [
    { denominators: [2, 3, 4], withWhole: true, withFraction: false },
    { denominators: [2, 3, 4, 5, 8, 10], withWhole: true, withFraction: true },
  ],
  "percent-of": [
    { percents: [10, 50], max: 100, change: false },
    { percents: [5, 12, 15, 25, 30, 75], max: 5000, change: true },
  ],
  "fraction-decimal-percent": [
    { pairs: ["fd", "df"], denominators: [2, 4, 10] },
    { pairs: ["fd", "df", "fp", "pf", "dp", "pd"], denominators: [2, 4, 5, 10, 20, 25, 50, 100] },
  ],
  "decimal-compare": [
    { places: 1, maxWhole: 9 },
    { places: 3, maxWhole: 999 },
  ],
  "decimal-place-value": [
    { places: 1, maxWhole: 9 },
    { places: 3, maxWhole: 999 },
  ],
  "decimal-calc": [
    { ops: ["+", "−"], places: 1, maxWhole: 10 },
    { ops: ["+", "−", "×10", "÷10", "×whole", "÷whole", "round"], places: 3, maxWhole: 100 },
  ],
  integers: [
    { ops: ["compare"], max: 10 },
    { ops: ["compare", "+", "−"], max: 50 },
  ],
  "squares-cubes": [
    { kinds: ["square", "sqrt"], maxBase: 12 },
    { kinds: ["square", "cube", "sqrt", "cbrt"], maxBase: 20 },
  ],
  exponents: [
    { maxBase: 5, maxExp: 3 },
    { maxBase: 12, maxExp: 6 },
  ],
  "scientific-notation": [{ maxExp: 4 }, { maxExp: 9 }],
  "ratio-rate": [
    { kinds: ["share"], max: 50 },
    { kinds: ["share", "rate"], max: 1000 },
  ],
  "simple-interest": [
    { maxAmount: 1000, maxYears: 1 },
    { maxAmount: 50000, maxYears: 10 },
  ],
  "solve-equation": [
    { forms: ["x+a", "x-a"], max: 20 },
    { forms: ["x+a", "x-a", "ax", "ax+b"], max: 100 },
  ],
  substitute: [
    { max: 5, squares: false },
    { max: 20, squares: true },
  ],
};

const BROKEN = /undefined|NaN|Infinity|null|\[object/;

function textOf(q: GeneratedQuestion): string {
  const steps =
    q.facts.kind === "steps" ? q.facts.steps.map((s) => `${s.say} ${s.show ?? ""}`) : [];
  return [
    q.prompt,
    q.workedStep,
    ...(q.type === "multiple_choice" ? q.choices : []),
    ...steps,
  ].join(" | ");
}

describe("Stage 23 maths templates", () => {
  for (const key of Object.keys(SAMPLES) as Key[]) {
    describe(key, () => {
      it("has valid sample settings", () => {
        for (const p of SAMPLES[key]) expect(checkTemplateParams(key, p)).toEqual({ ok: true });
      });

      for (const [lang, m] of [
        ["en", en],
        ["af", af],
      ] as const) {
        it(`makes sound questions at every level (${lang})`, () => {
          const rng = seededRng(key.length * 97 + (lang === "af" ? 1 : 0));
          for (const p of SAMPLES[key]) {
            for (const level of LEVELS) {
              const lp = paramsForLevel(key, p, level);
              expect(
                checkTemplateParams(key, lp),
                `${JSON.stringify(lp)} at level ${level}`,
              ).toEqual({ ok: true });
              for (let i = 0; i < 150; i++) {
                const q = generateQuestion(key, lp, rng, m);
                const all = textOf(q);
                expect(all, all).not.toMatch(BROKEN);
                expect(q.prompt.length).toBeGreaterThan(0);
                if (q.type === "numeric") {
                  expect(Number.isInteger(q.answer), `${q.prompt} -> ${q.answer}`).toBe(true);
                  expect(q.answer, q.prompt).toBeGreaterThanOrEqual(0);
                  expect(q.answer, q.prompt).toBeLessThanOrEqual(9_999_999); // fits the number pad
                } else {
                  expect(q.choices, q.prompt).toContain(q.answer);
                  expect(new Set(q.choices).size, `${q.prompt}: ${q.choices.join(" / ")}`).toBe(
                    q.choices.length,
                  );
                  expect(q.choices.length).toBeGreaterThanOrEqual(2);
                }
                // "Show me how" can always explain it.
                const lesson = explain(q.facts, m);
                expect(lesson.steps.length).toBeGreaterThan(0);
              }
            }
          }
        });
      }

      it("does not depend on the language for its numbers", () => {
        for (const p of SAMPLES[key]) {
          const a = generateQuestion(key, p, seededRng(5), en);
          const b = generateQuestion(key, p, seededRng(5), af);
          if (a.type === "numeric" && b.type === "numeric") expect(a.answer).toBe(b.answer);
          else expect(a.type).toBe(b.type);
        }
      });
    });
  }
});

describe("specific answers", () => {
  const all = (key: Key, p: unknown, n = 300) =>
    Array.from({ length: n }, (_, i) => generateQuestion(key, p, seededRng(i + 1), en));

  it("times tables: product or quotient is right", () => {
    for (const q of all("times-table", { tables: [7], upTo: 12, divide: true })) {
      const [a, op, b] = q.prompt.split(" ");
      const expected = op === "×" ? Number(a) * Number(b) : Number(a) / Number(b);
      expect(q.type === "numeric" && q.answer).toBe(expected);
    }
  });

  it("missing numbers make the sentence true", () => {
    for (const q of all("missing-number", { ops: ["+", "−", "×", "÷"], max: 100 })) {
      if (q.type !== "numeric") throw new Error("numeric expected");
      const s = q.prompt
        .split("\n")[1]
        .replace("□", String(q.answer))
        .replace("×", "*")
        .replace("÷", "/")
        .replace("−", "-");
      const [left, right] = s.split(" = ");
      expect(Function(`return ${left}`)(), s).toBe(Number(right));
    }
  });

  it("order of operations matches JavaScript's own order", () => {
    for (const q of all("order-of-operations", { max: 50, brackets: true })) {
      if (q.type !== "numeric") throw new Error("numeric expected");
      const expr = q.prompt
        .replace(" = □", "")
        .replaceAll("×", "*")
        .replaceAll("−", "-")
        .replace(/\s/g, "");
      expect(Function(`return ${expr}`)(), q.prompt).toBe(q.answer);
    }
  });

  it("equations: the answer solves them", () => {
    for (const q of all("solve-equation", { forms: ["x+a", "x-a", "ax", "ax+b"], max: 50 })) {
      if (q.type !== "numeric") throw new Error("numeric expected");
      const eq = q.prompt.split("\n")[1].replaceAll("−", "-").replace(/(\d)x/, "$1*x");
      const [left, right] = eq.split(" = ");
      expect(Function("x", `return ${left}`)(q.answer), eq).toBe(Number(right.replace(/\s/g, "")));
    }
  });

  it("percent of an amount", () => {
    for (const q of all("percent-of", { percents: [5, 12, 25], max: 2000, change: false })) {
      const [, p, n] = /What is (\d+)% of ([\d\s]+)\?/.exec(q.prompt)!;
      expect(q.type === "numeric" && q.answer).toBe(
        (Number(p) * Number(n.replace(/\s/g, ""))) / 100,
      );
    }
  });
});

describe("number names", () => {
  it("English", () => {
    expect(englishNumberName(0)).toBe("zero");
    expect(englishNumberName(47)).toBe("forty-seven");
    expect(englishNumberName(305)).toBe("three hundred and five");
    expect(englishNumberName(1000)).toBe("one thousand");
    expect(englishNumberName(2047)).toBe("two thousand and forty-seven");
    expect(englishNumberName(45_321)).toBe("forty-five thousand three hundred and twenty-one");
  });
  it("Afrikaans (draft, for teacher review)", () => {
    expect(afrikaansNumberName(21)).toBe("een-en-twintig");
    expect(afrikaansNumberName(100)).toBe("eenhonderd");
    expect(afrikaansNumberName(305)).toBe("driehonderd en vyf");
    expect(afrikaansNumberName(320)).toBe("driehonderd en twintig");
    expect(afrikaansNumberName(347)).toBe("driehonderd sewe-en-veertig");
    expect(afrikaansNumberName(2500)).toBe("tweeduisend vyfhonderd");
    expect(afrikaansNumberName(2005)).toBe("tweeduisend en vyf");
  });
});
