/**
 * Every template is run thousands of times with different random numbers. For each question
 * the test works the answer out AGAIN from the question text, and checks the number ranges.
 */
import { describe, expect, it } from "vitest";
import { formatNumber, parseWholeNumber, seededRng } from "./numbers";
import { generateQuestion, TEMPLATE_KEYS as ALL_KEYS, type GeneratedQuestion } from "./templates";
import { MORE_TEMPLATES } from "./maths";

/** The Grade 4 originals. The Stage 23 templates are tested in maths/maths.test.ts. */
const TEMPLATE_KEYS = ALL_KEYS.filter((k) => !(k in MORE_TEMPLATES));

const RUNS = 2000;
const nums = (s: string) => [...s.replace(/ /g, "").matchAll(/\d+/g)].map((m) => Number(m[0]));

function many(key: string, params: unknown) {
  const rng = seededRng(42);
  return Array.from({ length: RUNS }, () => generateQuestion(key, params, rng));
}

function numeric(q: GeneratedQuestion) {
  if (q.type !== "numeric") throw new Error("expected numeric");
  return q;
}
function mc(q: GeneratedQuestion) {
  if (q.type !== "multiple_choice") throw new Error("expected multiple choice");
  return q;
}

describe("every template", () => {
  it("is covered by these tests or by maths/maths.test.ts", () => {
    expect(TEMPLATE_KEYS.sort()).toEqual(
      [
        "add",
        "add-fractions",
        "add-zero",
        "compare-numbers",
        "count-on",
        "divide",
        "factor-of",
        "missing-addend",
        "multiple-of",
        "multiply",
        "odd-even",
        "place-value",
        "round-off",
        "subtract",
      ].sort(),
    );
  });
});

describe("arithmetic answers are always right", () => {
  it("add", () => {
    for (const q of many("add", { min: 1000, max: 9999 }).map(numeric)) {
      const [a, b] = nums(q.prompt);
      expect(a).toBeGreaterThanOrEqual(1000);
      expect(b).toBeLessThanOrEqual(9999);
      expect(q.answer).toBe(a + b);
      expect(nums(q.workedStep).at(-1)).toBe(a + b);
    }
  });

  it("subtract (never negative)", () => {
    for (const q of many("subtract", { min: 1000, max: 9999 }).map(numeric)) {
      const [a, b] = nums(q.prompt);
      expect(a).toBeGreaterThan(b);
      expect(q.answer).toBe(a - b);
    }
  });

  it("multiply, for each ATP range", () => {
    const ranges = [
      { a: { min: 2, max: 9 }, b: { min: 1, max: 10 } },
      { a: { min: 10, max: 99 }, b: { min: 2, max: 9 } },
      { a: { min: 10, max: 99 }, b: { min: 10, max: 99 } },
    ];
    for (const params of ranges) {
      for (const q of many("multiply", params).map(numeric)) {
        const [a, b] = nums(q.prompt);
        expect(a).toBeGreaterThanOrEqual(params.a.min);
        expect(a).toBeLessThanOrEqual(params.a.max);
        expect(b).toBeGreaterThanOrEqual(params.b.min);
        expect(b).toBeLessThanOrEqual(params.b.max);
        expect(q.answer).toBe(a * b);
        expect(nums(q.workedStep).at(-1)).toBe(a * b);
      }
    }
  });

  it("divide: exact, in range", () => {
    for (const params of [
      { dividend: { min: 10, max: 99 }, divisor: { min: 2, max: 9 } },
      { dividend: { min: 100, max: 999 }, divisor: { min: 2, max: 9 } },
    ]) {
      for (const q of many("divide", params).map(numeric)) {
        const [n, d] = nums(q.prompt);
        expect(n).toBeGreaterThanOrEqual(params.dividend.min);
        expect(n).toBeLessThanOrEqual(params.dividend.max);
        expect(n % d).toBe(0);
        expect(q.answer).toBe(n / d);
      }
    }
  });

  it("count-on: a steady step within 0 to 10 000", () => {
    for (const q of many("count-on", { steps: [2, 3, 5, 10, 25, 50, 100], max: 10000 }).map(
      numeric,
    )) {
      const step = nums(q.prompt)[0];
      const seq = nums(q.prompt.split("\n")[1]);
      const diff = seq[1] - seq[0];
      expect(Math.abs(diff)).toBe(step);
      expect(seq[2] - seq[1]).toBe(diff);
      expect(q.answer).toBe(seq[2] + diff);
      expect(q.prompt.includes("backwards")).toBe(diff < 0);
      for (const n of [...seq, q.answer]) {
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThanOrEqual(10000);
      }
    }
  });

  it("place value", () => {
    for (const q of many("place-value", { min: 1000, max: 9999 }).map(numeric)) {
      const [d, n] = nums(q.prompt);
      const s = String(n);
      const pos = s.length - 1 - s.indexOf(String(d));
      expect(s.split(String(d))).toHaveLength(2); // the digit appears once
      expect(q.answer).toBe(d * 10 ** pos);
    }
  });

  it("round off (5 rounds up)", () => {
    for (const q of many("round-off", { to: [10, 100, 1000], min: 1000, max: 9999 }).map(numeric)) {
      const [n, unit] = nums(q.prompt);
      expect(q.answer).toBe(Math.floor((n + unit / 2) / unit) * unit);
    }
  });

  it("missing number and adding 0", () => {
    for (const q of many("missing-addend", { max: 100 }).map(numeric)) {
      const [a, total] = nums(q.prompt.split("\n")[1]);
      expect(a + q.answer).toBe(total);
      expect(total).toBeLessThanOrEqual(100);
      expect(q.answer).toBeGreaterThan(0);
    }
    for (const q of many("add-zero", { max: 9999 }).map(numeric)) {
      expect(q.answer).toBe(nums(q.prompt).find((n) => n !== 0));
    }
  });
});

describe("multiple-choice questions have exactly one right answer", () => {
  function common(q: ReturnType<typeof mc>) {
    expect(q.choices).toContain(q.answer);
    expect(new Set(q.choices).size).toBe(q.choices.length);
  }

  it("compare numbers", () => {
    for (const q of many("compare-numbers", { min: 1000, max: 9999 }).map(mc)) {
      common(q);
      const [a, b] = q.choices.map((c) => parseWholeNumber(c)!);
      const want = q.prompt.includes("bigger") ? Math.max(a, b) : Math.min(a, b);
      expect(parseWholeNumber(q.answer)).toBe(want);
    }
  });

  it("odd or even", () => {
    for (const q of many("odd-even", { min: 0, max: 1000 }).map(mc)) {
      common(q);
      expect(q.answer).toBe(nums(q.prompt)[0] % 2 === 0 ? "Even" : "Odd");
    }
  });

  it("multiples", () => {
    for (const q of many("multiple-of", { divisor: { min: 2, max: 9 }, max: 100 }).map(mc)) {
      common(q);
      const d = nums(q.prompt)[0];
      const multiples = q.choices.filter((c) => parseWholeNumber(c)! % d === 0);
      expect(multiples).toEqual([q.answer]);
      expect(parseWholeNumber(q.answer)).toBeLessThanOrEqual(100);
    }
  });

  it("factors", () => {
    for (const params of [
      { min: 2, max: 10 },
      { min: 10, max: 100 },
    ]) {
      for (const q of many("factor-of", params).map(mc)) {
        common(q);
        expect(q.choices).toHaveLength(4);
        const n = nums(q.prompt)[0];
        const factors = q.choices.filter((c) => n % parseWholeNumber(c)! === 0);
        expect(factors).toEqual([q.answer]);
      }
    }
  });

  it("adding fractions with the same denominator", () => {
    for (const q of many("add-fractions", { denominators: [3, 4, 5, 6, 7, 8] }).map(mc)) {
      common(q);
      expect(q.choices).toHaveLength(4);
      const [a, d, b] = nums(q.prompt);
      expect(q.answer).toBe(`${a + b}/${d}`);
      expect(a + b).toBeLessThan(d);
      // No other choice is the same value (e.g. 2/8 vs 1/4 would be unfair)
      const value = (c: string) => Number(c.split("/")[0]) / Number(c.split("/")[1]);
      expect(q.choices.filter((c) => value(c) === (a + b) / d)).toEqual([q.answer]);
    }
  });
});

describe("questions are well-formed", () => {
  it("never show 'undefined' or 'NaN', and always have a worked step", () => {
    const params: Record<string, unknown> = {
      add: { min: 1000, max: 9999 },
      subtract: { min: 1000, max: 9999 },
      multiply: { a: { min: 10, max: 99 }, b: { min: 2, max: 9 } },
      divide: { dividend: { min: 100, max: 999 }, divisor: { min: 2, max: 9 } },
      "count-on": { steps: [2, 25], max: 10000 },
      "place-value": { min: 1000, max: 9999 },
      "round-off": { to: [10, 100, 1000], min: 1000, max: 9999 },
      "missing-addend": { max: 100 },
      "add-zero": { max: 9999 },
      "compare-numbers": { min: 1000, max: 9999 },
      "odd-even": { min: 0, max: 1000 },
      "multiple-of": { divisor: { min: 2, max: 9 }, max: 100 },
      "factor-of": { min: 10, max: 100 },
      "add-fractions": { denominators: [3, 8] },
    };
    for (const key of TEMPLATE_KEYS) {
      for (const q of many(key, params[key]).slice(0, 300)) {
        const text = JSON.stringify(q);
        expect(text).not.toMatch(/undefined|NaN|Infinity/);
        expect(q.workedStep.length).toBeGreaterThan(10);
      }
    }
  });

  it("rejects bad settings and unknown templates", () => {
    expect(() => generateQuestion("add", { min: 10, max: 5 }, Math.random)).toThrow();
    expect(() => generateQuestion("guess", {}, Math.random)).toThrow(/Unknown/);
  });

  it("formats numbers the South African way and reads typed answers", () => {
    expect(formatNumber(4732)).toBe("4 732");
    expect(formatNumber(100)).toBe("100");
    expect(parseWholeNumber("4 732")).toBe(4732);
    expect(parseWholeNumber(" 4732 ")).toBe(4732);
    expect(parseWholeNumber("4,732")).toBeNull();
    expect(parseWholeNumber("-3")).toBeNull();
    expect(parseWholeNumber("12a")).toBeNull();
    expect(parseWholeNumber("")).toBeNull();
  });
});
