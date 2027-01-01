import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { addFractions, formatFraction, parseFraction, sameValue } from "@/diagnosis/fractions";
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
    { min: 0, max: 20, words: true },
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
    { laws: ["distributive"], max: 99, factor: { min: 100, max: 999 } },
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
  "compare-collections": [
    { asks: ["more", "fewer"], max: 5 },
    { asks: ["more", "fewer", "most", "least", "same", "order"], max: 20 },
  ],
  "compare-fractions": [
    { denominators: [2, 4, 8], mode: ["same", "unit"] },
    { denominators: [2, 3, 4, 5, 6, 8, 10, 12], mode: ["same", "unit", "any"] },
    { denominators: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 100], mode: ["related"] },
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
    {
      denominators: [2, 3, 4, 6, 8, 10, 12],
      mode: "related",
      ops: ["+", "−"],
      mixed: true,
      keepBottom: true,
    },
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
    { ops: ["×decimal"], places: 2, maxWhole: 20 },
  ],
  integers: [
    { ops: ["compare"], max: 10 },
    { ops: ["compare", "+", "−"], max: 50 },
  ],
  "read-double-bar-graph": [
    { max: 10, bars: 2 },
    { max: 200, bars: 5 },
  ],
  "share-equally": [
    { maxPeople: 4, maxThings: 3 },
    { maxPeople: 10, maxThings: 25 },
  ],
  "powers-mixed": [{ maxBase: 3 }, { maxBase: 10 }],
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
  "read-clock": [
    { kinds: ["hour", "half"] },
    { kinds: ["hour", "half", "quarter", "five", "minute"] },
  ],
  "time-24h": [
    { to24: true, from24: false },
    { to24: true, from24: true },
  ],
  "time-interval": [
    { maxMinutes: 60, step: 15 },
    { maxMinutes: 600, step: 1 },
  ],
  "time-units": [
    { pairs: ["week-day"], maxCount: 3 },
    { pairs: ["min-s", "h-min", "day-h", "week-day", "year-month"], maxCount: 20 },
  ],
  calendar: [
    { asks: ["dayAfter", "dayBefore"] },
    { asks: ["dayAfter", "dayBefore", "daysLater", "monthAfter", "monthBefore"] },
  ],
  "convert-units": [
    { pairs: ["m-cm"], maxBig: 5, bothWays: false },
    { pairs: ["cm-mm", "m-cm", "km-m", "kg-g", "l-ml", "kl-l"], maxBig: 1000, bothWays: true },
    { pairs: ["kg-g", "l-ml", "kl-l"], maxBig: 20, bothWays: true, fractions: [2, 4, 5, 8, 10] },
  ],
  "convert-decimal-units": [
    { pairs: ["kg-g"], maxBig: 9, maxPlaces: 2 },
    { pairs: ["cm-mm", "m-cm", "km-m", "kg-g", "l-ml"], maxBig: 100 },
  ],
  "compare-measures": [
    { pairs: ["kg-g"], maxBig: 3 },
    { pairs: ["cm-mm", "m-cm", "km-m", "kg-g", "l-ml"], maxBig: 100 },
  ],
  "longest-shortest": [{ count: 2 }, { count: 5 }],
  "measure-story": [
    { kinds: ["length"], ops: ["+", "−"], max: 20 },
    { kinds: ["length", "mass", "capacity"], ops: ["+", "−", "×", "÷"], max: 1000 },
  ],
  money: [
    { max: 20, change: false },
    { max: 1000, change: true },
  ],
  perimeter: [
    { shapes: ["square", "rectangle"], max: 10 },
    { shapes: ["square", "rectangle", "triangle", "pentagon", "hexagon"], max: 1000 },
  ],
  "area-count": [{ maxSide: 4 }, { maxSide: 10 }],
  "area-formula": [
    { shapes: ["square", "rectangle"], max: 10 },
    { shapes: ["square", "rectangle", "triangle"], max: 100 },
  ],
  volume: [
    { max: 4, cubes: true },
    { max: 50, cubes: false },
  ],
  "surface-area": [{ max: 5 }, { max: 30 }],
  "name-shape": [
    { shapes: ["triangle", "square", "circle", "rectangle"] },
    {
      shapes: [
        "parallelogram",
        "rhombus",
        "kite",
        "trapezium",
        "pentagon",
        "hexagon",
        "heptagon",
        "octagon",
      ],
    },
  ],
  "count-sides": [
    { shapes: ["triangle", "square", "circle"], ask: ["sides"] },
    { shapes: ["pentagon", "hexagon", "octagon", "kite"], ask: ["sides", "corners"] },
  ],
  symmetry: [
    { shapes: ["square", "rectangle"] },
    {
      shapes: [
        "square",
        "rectangle",
        "kite",
        "rhombus",
        "parallelogram",
        "equilateralTriangle",
        "isoscelesTriangle",
        "scaleneTriangle",
        "hexagon",
      ],
    },
  ],
  "name-solid": [
    { solids: ["cube", "sphere", "cylinder"] },
    {
      solids: [
        "cube",
        "rectangularPrism",
        "triangularPrism",
        "cylinder",
        "cone",
        "sphere",
        "squarePyramid",
        "tetrahedron",
      ],
    },
  ],
  "solid-properties": [
    { solids: ["cube", "rectangularPrism"], ask: ["faces"] },
    {
      solids: ["cube", "triangularPrism", "squarePyramid", "tetrahedron", "sphere"],
      ask: ["faces", "edges", "vertices"],
    },
  ],
  "angle-type": [
    { kinds: ["acute", "right", "obtuse"], showDegrees: false },
    { kinds: ["acute", "right", "obtuse", "straight", "reflex", "revolution"], showDegrees: true },
  ],
  "triangle-type": [{ by: ["sides"] }, { by: ["sides", "angles"] }],
  "unknown-angle": [{ kinds: ["straight"] }, { kinds: ["triangle", "straight", "point"] }],
  "repeated-addition": [
    { sizes: [2], maxTotal: 10 },
    { sizes: [2, 3, 5, 10], maxTotal: 50, maxGroups: 5 },
  ],
  "shape-pattern": [{ lengths: [2] }, { lengths: [2, 3, 4] }],
  "time-passed": [{ halves: false }, { halves: true, maxHours: 4 }],
  "shape-property-problem": [
    { kinds: ["equilateralSide"] },
    {
      kinds: [
        "equilateralSide",
        "isoscelesSide",
        "kiteSide",
        "rhombusSide",
        "rectangleSide",
        "squareAngle",
      ],
    },
  ],
  "circle-part": [
    { parts: ["centre", "radius", "diameter"] },
    { parts: ["centre", "radius", "diameter", "circumference", "chord"] },
  ],
  "name-lines": [
    { lines: ["parallel", "perpendicular"] },
    { lines: ["parallel", "perpendicular", "segment", "ray", "line"] },
  ],
  transformation: [{}],
  enlargement: [
    { factors: [2], reduce: false },
    { factors: [2, 3, 4, 5], reduce: true },
  ],
  position: [{ count: 3 }, { count: 6 }],
  "read-bar-graph": [
    { asks: ["value"], max: 10, bars: 3 },
    { asks: ["value", "difference", "total"], max: 1000, bars: 6 },
  ],
  "read-pictograph": [
    { asks: ["value"], per: [1], rows: 3 },
    { asks: ["value", "difference", "total"], per: [2, 5, 10], rows: 5 },
  ],
  tally: [
    { asks: ["value"], max: 10, rows: 3 },
    { asks: ["value", "difference", "total"], max: 40, rows: 5 },
  ],
  "pie-chart": [
    { parts: [2, 4], maxTotal: 40 },
    { parts: [2, 3, 4, 5, 6, 8, 10], maxTotal: 1000 },
  ],
  "data-summary": [
    { stats: ["mode"], max: 10, count: 5 },
    { stats: ["mode", "median", "mean", "range"], max: 100, count: 9 },
  ],
  chance: [{ colours: 2 }, { colours: 4 }],
  outcomes: [{ combined: false }, { combined: true }],
  "puzzle.number-chain": [
    { kinds: ["difference"], max: 50, steps: [1] },
    { kinds: ["difference", "ratio"], max: 10000 },
  ],
  "puzzle.code-breaker": [
    { ops: ["+"], max: 80 },
    { ops: ["+", "×"], max: 1000 },
  ],
  "puzzle.number-square": [{ max: 100 }, { max: 1000 }],
  "puzzle.balance": [
    { max: 144, twoStep: false },
    { max: 1000, twoStep: true },
  ],
  "ems.profit-loss": [{ max: 1000 }, { max: 1_000_000 }],
  "ems.net-worth": [{ max: 1000 }, { max: 1_000_000 }],
  "ems.budget": [{ max: 500 }, { max: 1_000_000 }],
  "ems.trading-profit": [
    { maxItems: 10, maxPrice: 20 },
    { maxItems: 500, maxPrice: 1000 },
  ],
  "ems.total-cost": [
    { maxItems: 10, maxFixed: 100 },
    { maxItems: 500, maxFixed: 10_000 },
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

  it("what fraction is shaded: the worked example shows the same strip, and says 'is' for one part", () => {
    for (const q of all("name-fraction", { denominators: [2, 3, 4, 5], words: true })) {
      if (q.type !== "multiple_choice" || q.visual?.kind !== "fractionStrips")
        throw new Error("shape");
      const steps = explain(q.facts, en).steps;
      expect(steps.length).toBeGreaterThan(0);
      for (const st of steps) {
        expect(st.scene).toEqual({ kind: "visual", visual: q.visual });
      }
      const { n } = q.visual.strips[0];
      expect(q.workedStep).toContain(n === 1 ? " is shaded" : " are shaded");
    }
  });

  it("equivalent fractions: the moving picture shows the code's answer", () => {
    for (const q of all("equivalent-fraction", SAMPLES["equivalent-fraction"][1])) {
      const steps = explain(q.facts, en).steps;
      const anims = steps.flatMap((st) => (st.scene.kind === "anim" ? [st.scene.anim] : []));
      expect(anims.map((a) => a.phase)).toEqual([1, 2]);
      const a = anims[1];
      expect(q.prompt).toContain(`${a.n}/${a.d} = `);
      expect(q.answer).toBe(a.missing === "top" ? a.n * a.k : a.d * a.k);
    }
  });

  it("Grades 5 and 6 add and subtract fractions without simplifying (CAPS IP 2011, Gr 5 and 6)", () => {
    // "It is not expected that learners know rules for simplifying fractions": the answer keeps
    // the shared bottom number, with the wholes regrouped (5 7/5 = 6 2/5).
    const p = SAMPLES["add-subtract-fractions"][3];
    expect(p).toMatchObject({ keepBottom: true });
    for (const lang of [en, af])
      for (let i = 1; i <= 300; i++) {
        const q = generateQuestion("add-subtract-fractions", p, seededRng(i), lang);
        const m = q.prompt.match(/^(.+) ([+−]) (.+) = \?$/);
        expect(m, q.prompt).toBeTruthy();
        const [a, b] = [parseFraction(m![1])!, parseFraction(m![3])!];
        const exact = addFractions(a, b, m![2] === "+" ? 1 : -1);
        expect(q.answer).toBe(formatFraction(exact));
        expect(q.workedStep).not.toMatch(/simplif|vereenvoudig/i);
        if (q.type !== "multiple_choice") throw new Error("multiple choice expected");
        expect(q.choices.filter((c) => sameValue(parseFraction(c)!, exact))).toEqual([q.answer]);
      }
  });

  it("the Grade 5 and 6 files never ask for simplifying (Grade 7 keeps it)", () => {
    const file = (g: number) =>
      (
        JSON.parse(
          readFileSync(`data/curriculum/grade${g}_maths_question_templates.json`, "utf8"),
        ) as { questions: { templateKey: string; params: Record<string, unknown> }[] }
      ).questions;
    for (const g of [5, 6]) {
      expect(
        file(g).some((q) => q.templateKey === "simplify-fraction"),
        `${g}`,
      ).toBe(false);
      for (const q of file(g).filter((x) => x.templateKey === "add-subtract-fractions"))
        expect(q.params.keepBottom, `${g}`).toBe(true);
    }
    expect(file(7).some((q) => q.templateKey === "simplify-fraction")).toBe(true);
  });

  it("a percent or decimal written as a fraction never offers a second right answer (audit P0 #3)", () => {
    // "Write 20% as a fraction" once offered 4/20 beside the key 1/5: a right answer marked wrong.
    const p = SAMPLES["fraction-decimal-percent"][1];
    let toFraction = 0;
    for (const lang of [en, af])
      for (let i = 1; i <= 4000; i++) {
        const q = generateQuestion("fraction-decimal-percent", p, seededRng(i), lang);
        if (q.type !== "multiple_choice") throw new Error("multiple choice expected");
        const key = parseFraction(q.answer);
        if (!key || !q.answer.includes("/")) continue;
        toFraction++;
        const sameAmount = q.choices.filter((c) => {
          const v = parseFraction(c);
          return v !== null && sameValue(v, key);
        });
        expect(sameAmount, q.prompt).toEqual([q.answer]);
      }
    expect(toFraction).toBeGreaterThan(500);
  });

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

describe("Stage 34 puzzles: the code's answer is right", () => {
  const all = (key: Key, p: unknown, n = 300) =>
    Array.from({ length: n }, (_, i) => generateQuestion(key, p, seededRng(i + 1), en));
  const num = (q: GeneratedQuestion) => {
    if (q.type !== "numeric") throw new Error("numeric expected");
    return q.answer;
  };
  const nums = (s: string) =>
    s
      .replace(/(\d)\s(?=\d{3})/g, "$1")
      .match(/\d+/g)!
      .map(Number);

  it("number chain: the gap keeps the same step (or the same times)", () => {
    for (const p of SAMPLES["puzzle.number-chain"]) {
      for (const q of all("puzzle.number-chain", p)) {
        const line = q.prompt.split("\n")[1];
        const parts = line.split(", ");
        const gap = parts.indexOf("□");
        expect(gap).toBeGreaterThan(0);
        expect(gap).toBeLessThan(4);
        const seq = parts.map((x, i) => (i === gap ? num(q) : nums(x)[0]));
        const d = seq[1] - seq[0];
        const r = seq[1] / seq[0];
        const same = seq.every((x, i) => i === 0 || x - seq[i - 1] === d);
        const times = seq.every((x, i) => i === 0 || x === seq[i - 1] * r);
        expect(same || times, line).toBe(true);
      }
    }
  });

  it("code breaker: both clues are true with the answer", () => {
    for (const p of SAMPLES["puzzle.code-breaker"]) {
      for (const q of all("puzzle.code-breaker", p)) {
        const [c1, c2] = q.prompt.split("\n").slice(1, 3);
        const first = nums(c1);
        const a = c1.includes("×") ? first[1] / first[0] : first[0] / 2;
        expect(Number.isInteger(a)).toBe(true);
        expect(a + num(q)).toBe(nums(c2)[0]);
        expect(num(q)).toBeGreaterThan(0);
      }
    }
  });

  it("number square: with the answer, every row, column and diagonal has the same total", () => {
    for (const p of SAMPLES["puzzle.number-square"]) {
      for (const q of all("puzzle.number-square", p)) {
        const rows = q.prompt
          .split("\n")
          .filter((l) => l.includes("|"))
          .map((l) => l.split("|").map((c) => (c.trim() === "□" ? num(q) : nums(c)[0])));
        expect(rows).toHaveLength(3);
        const lines = [
          ...rows,
          ...[0, 1, 2].map((j) => rows.map((r) => r[j])),
          [rows[0][0], rows[1][1], rows[2][2]],
          [rows[0][2], rows[1][1], rows[2][0]],
        ];
        const totals = new Set(lines.map((l) => l.reduce((x, y) => x + y, 0)));
        expect(totals.size, q.prompt).toBe(1);
        expect(Math.max(...rows.flat())).toBeLessThanOrEqual((p as { max: number }).max);
      }
    }
  });

  it("balance: the boxes and marbles really balance", () => {
    for (const p of SAMPLES["puzzle.balance"]) {
      for (const q of all("puzzle.balance", p)) {
        const n = nums(q.prompt);
        // "3 boxes balance 24" or "2 boxes and 5 marbles balance 17"
        const [boxes, extra, right] = n.length === 3 ? n : [n[0], 0, n[1]];
        expect(boxes * num(q) + extra).toBe(right);
        expect(right).toBeLessThanOrEqual((p as { max: number }).max);
      }
    }
  });
});

describe("Stage 38 EMS money sums: the code's answer is right", () => {
  const all = (key: Key, p: unknown, n = 300) =>
    Array.from({ length: n }, (_, i) => generateQuestion(key, p, seededRng(i + 1), en));
  const rands = (s: string) =>
    [...s.replace(/(\d)\s(?=\d{3})/g, "$1").matchAll(/R(\d+)/g)].map((m) => Number(m[1]));

  it("profit or loss: income minus expenses, with the right word", () => {
    for (const p of SAMPLES["ems.profit-loss"]) {
      for (const q of all("ems.profit-loss", p)) {
        if (q.type !== "multiple_choice") throw new Error("multiple choice expected");
        const [income, expenses] = rands(q.prompt);
        const diff = Math.abs(income - expenses);
        expect(diff).toBeGreaterThan(0);
        expect(rands(q.answer)).toEqual([diff]);
        expect(q.answer.startsWith(income > expenses ? "Profit" : "Loss")).toBe(true);
        expect(new Set(q.choices).size).toBe(q.choices.length);
      }
    }
  });

  it("net worth: assets minus liabilities, never below zero", () => {
    for (const p of SAMPLES["ems.net-worth"]) {
      for (const q of all("ems.net-worth", p)) {
        if (q.type !== "numeric") throw new Error("numeric expected");
        const [x, y, owe] = rands(q.prompt);
        expect(q.answer).toBe(x + y - owe);
        expect(q.answer).toBeGreaterThanOrEqual(10);
      }
    }
  });

  it("budget: income minus the two expenses", () => {
    for (const p of SAMPLES["ems.budget"]) {
      for (const q of all("ems.budget", p)) {
        if (q.type !== "numeric") throw new Error("numeric expected");
        const [income, a, b] = rands(q.prompt);
        expect(q.answer).toBe(income - a - b);
        expect(q.answer).toBeGreaterThanOrEqual(10);
      }
    }
  });

  it("trading profit and total cost", () => {
    for (const p of SAMPLES["ems.trading-profit"]) {
      for (const q of all("ems.trading-profit", p)) {
        if (q.type !== "numeric") throw new Error("numeric expected");
        const [cost, sell] = rands(q.prompt);
        const n = Number(q.prompt.replace(/(\d)\s(?=\d{3})/g, "$1").match(/(?<!R)\b(\d+)\b/)![1]);
        expect(q.answer).toBe(n * (sell - cost));
        expect(sell).toBeGreaterThan(cost);
      }
    }
    for (const p of SAMPLES["ems.total-cost"]) {
      for (const q of all("ems.total-cost", p)) {
        if (q.type !== "numeric") throw new Error("numeric expected");
        const [fixed, each] = rands(q.prompt);
        const n = Number(q.prompt.replace(/(\d)\s(?=\d{3})/g, "$1").match(/(?<!R)\b(\d+)\b/)![1]);
        expect(q.answer).toBe(fixed + n * each);
      }
    }
  });
});

describe("powers in a longer sum (Grade 7: whole numbers in exponential form)", () => {
  it("never goes below zero: 2² × 2 − 9 is not asked", () => {
    let taken = 0;
    for (let seed = 1; seed <= 6000; seed++) {
      const q = generateQuestion("powers-mixed", { maxBase: 6 }, seededRng(seed));
      expect(Number(q.answer), q.prompt).toBeGreaterThan(0);
      if (q.prompt.replace(/\u00a0/g, " ").startsWith("2² × 2 − 7")) taken++;
    }
    expect(taken).toBeGreaterThan(0);
  });
});
