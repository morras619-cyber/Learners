import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { af } from "@/i18n/af";
import { en } from "@/i18n/en";
import { LEVELS, questionAtLevel } from "./levels";
import { formatNumber, seededRng } from "./numbers";
import type { TEMPLATES } from "./templates";
import { countUpJumps, explain, placeParts, type Scene } from "./tutor";

const data = JSON.parse(
  readFileSync("data/curriculum/grade4_maths_question_templates.json", "utf8"),
) as {
  questions: { objectiveCode: string; templateKey: keyof typeof TEMPLATES; params: unknown }[];
};

const NUM = String.raw`\d{1,3}(?:\u00a0\d{3})*`; // numbers use a non-breaking space
const OP = "[+−×÷]";
const EQUATION = new RegExp(
  // The right side must be a plain number: "3 × 25 = 25 × 3" (a law) is not a sum to check.
  String.raw`(?<![\d/(])(${NUM}(?: ${OP} ${NUM})+) = (${NUM})(?![\d/]| ${OP})`,
  "g",
);
const num = (s: string) => Number(s.replace(/\u00a0/g, ""));

/** Work out "4 + 3 × 2" left to right, the way the tutor writes its sums (never mixed). */
function evaluate(expr: string): number {
  const parts = expr.split(new RegExp(` (${OP}) `));
  let total = num(parts[0]);
  for (let i = 1; i < parts.length; i += 2) {
    const n = num(parts[i + 1]);
    const op = parts[i];
    total = op === "+" ? total + n : op === "−" ? total - n : op === "×" ? total * n : total / n;
  }
  return total;
}

/** Every "a op b = c" in some sentences. */
function equations(sentences: string[]) {
  return sentences.flatMap((say) =>
    [...say.matchAll(EQUATION)].map((m) => ({ text: m[0], left: m[1], right: m[2] })),
  );
}

function sceneNumbers(scene: Scene): number[] {
  if (scene.kind === "jumps") return scene.stops;
  if (scene.kind === "area") return [...scene.rowParts, ...scene.colParts];
  return [];
}

describe.each([
  ["English", en],
  ["Afrikaans", af],
])("the tutor explains every Grade 4 question at every level, in %s", (_name, m) => {
  for (const q of data.questions) {
    it(`${q.objectiveCode} ${q.templateKey}: correct sums, ends with the answer (200 tries a level)`, () => {
      const rng = seededRng(11);
      for (const level of LEVELS) {
        for (let i = 0; i < 200; i++) {
          const g = questionAtLevel(q.templateKey, q.params, level, rng, m);
          const lesson = explain(g.facts, m);
          expect(lesson.steps.length).toBeGreaterThan(0);
          expect(lesson.steps.length).toBeLessThanOrEqual(12);
          expect(lesson.method.length).toBeGreaterThan(0);

          // Every sum in the question's worked step and in the tutor's words is right.
          const said = [g.workedStep, ...lesson.steps.map((s) => s.say)];
          for (const e of equations(said)) {
            expect(evaluate(e.left), `"${e.text}" in ${g.prompt}`).toBe(num(e.right));
          }
          for (const text of [g.prompt, ...said]) {
            expect(text).not.toMatch(/undefined|NaN|null|\[object/);
          }
          for (const step of lesson.steps) {
            for (const n of sceneNumbers(step.scene)) expect(Number.isFinite(n)).toBe(true);
          }

          // The last two steps name the answer (the final step may be a check or a tip).
          const plain = (text: string) => text.toLowerCase().replace(/\u00a0/g, " ");
          const ending = plain(
            lesson.steps
              .slice(-2)
              .map((s) => s.say + " " + JSON.stringify(s.scene))
              .join(" "),
          );
          const expected = plain(typeof g.answer === "number" ? formatNumber(g.answer) : g.answer);
          expect(
            ending.includes(expected),
            `${g.prompt} -> ${expected}\n${lesson.steps.map((s) => s.say).join("\n")}`,
          ).toBe(true);
        }
      }
    });
  }
});

describe("tutor building blocks", () => {
  it("breaks numbers into place value parts", () => {
    expect(placeParts(8964).map((p) => p.value)).toEqual([8000, 900, 60, 4]);
    expect(placeParts(4050).map((p) => p.value)).toEqual([4000, 50]);
  });

  it("counts up via friendly round numbers", () => {
    expect(countUpJumps(2768, 5000)).toEqual([2768, 2770, 2800, 3000, 5000]);
    expect(countUpJumps(38, 52)).toEqual([38, 40, 50, 52]);
    expect(countUpJumps(40, 70)).toEqual([40, 70]);
  });

  it("uses the smart tricks for times tables", () => {
    const lesson = (a: number, b: number) => explain({ kind: "multiply", a, b }, en);
    expect(
      lesson(7, 9)
        .steps.map((s) => s.say)
        .join(" "),
    ).toContain("7 × 10 = 70");
    expect(
      lesson(7, 9)
        .steps.map((s) => s.say)
        .join(" "),
    ).toContain("70 − 7 = 63");
    expect(
      lesson(6, 5)
        .steps.map((s) => s.say)
        .join(" "),
    ).toContain("Half of 60 is 30.");
    expect(
      lesson(3, 4)
        .steps.map((s) => s.say)
        .join(" "),
    ).toContain("Double 6: 6 + 6 = 12");
    expect(lesson(6, 7).method).toBe("Building up and breaking down numbers");
    expect(lesson(43, 6).steps.some((s) => s.scene.kind === "area")).toBe(true);
  });

  it("checks a subtraction by adding", () => {
    const l = explain({ kind: "subtract", a: 5000, b: 2768 }, en);
    expect(l.steps.at(-1)!.say).toBe("Check: 2\u00a0768 + 2\u00a0232 = 5\u00a0000 ✓");
  });

  it("rounds with a halfway mark", () => {
    const l = explain({ kind: "round-off", n: 365, unit: 10, below: 360, above: 370 }, en);
    expect(l.steps.map((s) => s.say)).toContain("365 is halfway or past it, so round up to 370.");
  });
});
