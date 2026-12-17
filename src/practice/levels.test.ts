import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LEVELS, nextLevel, paramsForLevel, questionAtLevel, rangeForLevel } from "./levels";
import { parseWholeNumber, seededRng } from "./numbers";
import { checkTemplateParams, generateQuestion, TEMPLATES } from "./templates";

const data = JSON.parse(
  readFileSync("data/curriculum/grade4_maths_question_templates.json", "utf8"),
) as {
  questions: { objectiveCode: string; templateKey: keyof typeof TEMPLATES; params: unknown }[];
};

/** Every number inside a settings object (to check easier levels never go higher). */
function biggest(params: unknown): number {
  return Math.max(0, ...(JSON.stringify(params).match(/\d+/g) ?? []).map(Number)); // 0: no numbers
}

/** The numbers a child sees in a question. */
const numbersIn = (text: string) =>
  (text.match(/\d+(?:[\s\u00a0]\d{3})*/g) ?? []).map((n) => parseWholeNumber(n) ?? 0);

describe("difficulty levels for every Grade 4 question", () => {
  for (const q of data.questions) {
    describe(`${q.objectiveCode} ${q.templateKey}`, () => {
      it("level 3 uses exactly the ATP settings", () => {
        expect(paramsForLevel(q.templateKey, q.params, 3)).toEqual(q.params);
      });

      it("levels 1 and 2 are valid and never bigger than the ATP settings", () => {
        for (const level of [1, 2] as const) {
          const p = paramsForLevel(q.templateKey, q.params, level);
          expect(checkTemplateParams(q.templateKey, p)).toEqual({ ok: true });
          expect(biggest(p)).toBeLessThanOrEqual(biggest(q.params));
        }
        expect(biggest(paramsForLevel(q.templateKey, q.params, 1))).toBeLessThanOrEqual(
          biggest(paramsForLevel(q.templateKey, q.params, 2)),
        );
      });

      it("makes good questions at every level (200 tries each)", () => {
        const rng = seededRng(7);
        for (const level of LEVELS) {
          for (let i = 0; i < 200; i++) {
            const g = questionAtLevel(q.templateKey, q.params, level, rng);
            expect(g.prompt.length).toBeGreaterThan(0);
            if (g.type === "multiple_choice") {
              expect(g.choices).toContain(g.answer);
              expect(new Set(g.choices).size).toBe(g.choices.length);
            }
            if (level === 1) expect(g.type).toBe("multiple_choice"); // tap, don't type
            expect(JSON.stringify(g.visual ?? {})).not.toContain("answer");
          }
        }
      });
    });
  }

  it("level 1 sums use 2-digit numbers, level 3 the ATP's 4-digit numbers", () => {
    const add = data.questions.find((q) => q.templateKey === "add")!;
    const rng = seededRng(3);
    for (let i = 0; i < 50; i++) {
      const easy = numbersIn(questionAtLevel("add", add.params, 1, rng).prompt);
      expect(Math.max(...easy)).toBeLessThan(100);
      const atp = numbersIn(generateQuestion("add", add.params, rng).prompt);
      expect(Math.min(...atp)).toBeGreaterThanOrEqual(1000);
    }
  });

  it("small ranges shrink to the lower part of the range", () => {
    expect(rangeForLevel({ min: 2, max: 9 }, 1)).toEqual({ min: 2, max: 5 });
    expect(rangeForLevel({ min: 1000, max: 9999 }, 2)).toEqual({ min: 100, max: 999 });
  });
});

describe("moving between levels", () => {
  it("climbs after 2 right in a row, never above 3", () => {
    let s = { level: 1 as const, streak: 0 } as ReturnType<typeof nextLevel>;
    s = nextLevel(s, true);
    expect(s).toEqual({ level: 1, streak: 1 });
    s = nextLevel(s, true);
    expect(s).toEqual({ level: 2, streak: 0 });
    for (let i = 0; i < 10; i++) s = nextLevel(s, true);
    expect(s.level).toBe(3);
  });

  it("steps down one level after a mistake, never below 1", () => {
    expect(nextLevel({ level: 3, streak: 1 }, false)).toEqual({ level: 2, streak: 0 });
    expect(nextLevel({ level: 1, streak: 1 }, false)).toEqual({ level: 1, streak: 0 });
  });
});
