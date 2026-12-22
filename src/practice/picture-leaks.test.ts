/**
 * NO ANSWER IN A PICTURE BEFORE THE CHILD ANSWERS (bank-wide guard, 22 December 2026). Every
 * practice template, with every setting the question bank uses (data/curriculum/*
 * _question_templates.json), at every level, for many seeds, in English and Afrikaans: the
 * picture shown with the question never shows the answer, or the question already solved.
 *
 * A picture leaks when:
 *   - it holds the typed answer as a number (a number line ending on it), unless that number is
 *     also written in the question itself (a given, such as a side length);
 *   - it is a counting model of a calculation whose count is the answer (dots for 4 × 3,
 *     12 ÷ 4, 3 + 3 + 3; fraction bars for 1/5 + 2/5; pairs for "odd or even?");
 *   - it solves a comparison or a rounding (a number line with the bigger number on the right,
 *     strips of two fractions, a round line ending on both possible answers);
 *   - a second fraction strip is coloured or cut to the missing number.
 * The help after a wrong answer (tutor.ts) may draw these pictures: it is shown after answering.
 *
 * Pictures that ARE the question are not leaks: counting objects ("How many are there?"),
 * reading a graph, tally or pie chart, naming a shape, counting cubes or squares, comparing drawn
 * lengths, reading a clock. They are listed below with the reason.
 */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { LEVELS, paramsForLevel } from "./levels";
import { seededRng } from "./numbers";
import { bankCases, leakOf } from "./picture-leaks";
import { generateQuestion, TEMPLATES } from "./templates";

const cases = bankCases();

const SEEDS = 40;

describe("no practice picture shows the answer before the child answers", () => {
  it("covers every template", () => {
    const covered = new Set(cases.map((c) => c.template));
    expect(Object.keys(TEMPLATES).filter((k) => !covered.has(k))).toEqual([]);
  });

  it("catches the leaks it promises to catch", () => {
    const q = (visual: object, answer: number | string, prompt = "4 × 3 = □") =>
      ({
        type: typeof answer === "number" ? "numeric" : "multiple_choice",
        prompt,
        answer,
        visual,
      }) as never;
    expect(leakOf("multiply", q({ kind: "dots", rows: 4, cols: 3 }, 12))).not.toBeNull();
    expect(
      leakOf(
        "x",
        q({ kind: "numberLine", numbers: [3, 5], step: 2, forwards: true }, 5, "3 + 2 = □"),
      ),
    ).not.toBeNull();
    expect(
      leakOf(
        "x",
        q({ kind: "numberLine", numbers: [3, null], step: 2, forwards: true }, 5, "3 + 2 = □"),
      ),
    ).toBeNull();
    expect(
      leakOf(
        "x",
        q(
          {
            kind: "fractionStrips",
            strips: [
              { n: 1, d: 2 },
              { n: 2, d: 4 },
            ],
          },
          2,
          "1/2 = □/4",
        ),
      ),
    ).not.toBeNull();
    expect(
      leakOf(
        "x",
        q(
          {
            kind: "fractionStrips",
            strips: [
              { n: 1, d: 2 },
              { n: 0, d: 4 },
            ],
          },
          2,
          "1/2 = □/4",
        ),
      ),
    ).toBeNull();
    expect(
      leakOf("count-objects", q({ kind: "objects", count: 4, thing: "apple" }, 4, "How many?")),
    ).toBeNull();
  });

  it.each([...new Set(cases.map((c) => c.template))].sort().map((t) => [t]))("%s", (template) => {
    const problems = new Set<string>();
    for (const c of cases.filter((x) => x.template === template))
      for (const level of LEVELS) {
        const params = paramsForLevel(template, c.params, level);
        for (let seed = 1; seed <= SEEDS; seed++)
          for (const lang of ["en", "af"] as const) {
            const q = generateQuestion(template, params, seededRng(seed), messagesFor(lang));
            const leak = leakOf(template, q);
            if (leak) problems.add(`${c.where} level ${level}: ${leak} (${q.prompt.slice(0, 60)})`);
          }
      }
    expect([...problems].slice(0, 5)).toEqual([]);
  });
});
