/**
 * Accuracy guard (curriculum audit, step 2): Foundation Phase maths questions stay inside the
 * number range the curriculum sets for the grade. No Grade 1 question asks about 500.
 *
 * The limit per grade is the LARGEST number either official document allows anywhere in that
 * year, so the test never calls a question wrong that the documents allow. (Where the KABV and
 * the ATP disagree, or a term has a smaller range, that is a founder decision, not this test:
 * docs/review/curriculum-audit/10-correction-plan.md.)
 *
 *   Grade 1: 100   KABV GF Wiskunde Gr 1-3 (2011) p23/18 "Tel in eens aan (en terug) vanaf enige
 *                  getal tussen 0 en 100"; 2023/24 ATP Gr 1 p10 "from any number between 1-100".
 *   Grade 2: 200   KABV p23/18 "tussen 0 en 200"; 2023/24 ATP Gr 2 p10 "0 to 200".
 *   Grade 3: 1000  KABV p23/18 "tussen 0 en 1000"; 2023/24 ATP Gr 3 p10 "0 to 1000".
 *
 * Grades 4-7 have no such test: their documents give only minimums ("at least 9-digit numbers",
 * CAPS IP p19/14), so there is no official ceiling to check against yet (founder decision).
 *
 * Every number the child sees is checked, at every level: prompt, answer, choices, worked step
 * and explanation steps.
 */
import { describe, expect, it } from "vitest";
import { en } from "@/i18n/en";
import { readTemplateFile } from "../import-templates";
import { LEVELS, paramsForLevel } from "../levels";
import { seededRng } from "../numbers";
import { checkTemplateParams, generateQuestion, type TemplateKey } from "../templates";

const LIMIT: Record<number, number> = { 1: 100, 2: 200, 3: 1000 };

/**
 * Known and waiting for a Foundation Phase teacher (not hidden): "Which number is 'eleven'?"
 * offers the number times ten (110) as a wrong choice, which can be above the grade's range
 * (270 for "twenty-seven" in Grade 1). The prompt and the answer are always inside the range.
 */
const WRONG_CHOICES_ABOVE_RANGE_FOR_TEACHER_REVIEW: readonly string[] = ["number-names"];

const DRAWS = 40;

/** Every whole number in a text, reading "1 000" as one number. */
const numbersIn = (text: string) =>
  (text.match(/\d{1,3}(?:[ \u00a0]\d{3})+(?!\d)|\d+/g) ?? []).map((n) =>
    Number(n.replace(/[ \u00a0]/g, "")),
  );

describe("numbersIn", () => {
  it("reads numbers written with spaces", () => {
    expect(numbersIn("Count from 1 000 to 1 010, then 7.")).toEqual([1000, 1010, 7]);
    expect(numbersIn("Is 1 000 000 bigger?")).toEqual([1000000]);
  });
});

describe.each([1, 2, 3])("Grade %i maths stays in the grade's number range", (grade) => {
  it("prompts, answers and choices", () => {
    const file = readTemplateFile(`data/curriculum/grade${grade}_maths_question_templates.json`);
    const rng = seededRng(grade * 53);
    const problems: string[] = [];
    for (const link of file.questions) {
      const key = link.templateKey as TemplateKey;
      for (const level of LEVELS) {
        const p = paramsForLevel(key, link.params, level);
        if (!checkTemplateParams(key, p).ok) continue;
        for (let i = 0; i < DRAWS; i++) {
          const q = generateQuestion(key, p, rng, en);
          const answer = q.type === "numeric" ? String(q.answer) : q.answer;
          // Everything the child sees: the question, the answer, the worked step and the
          // explanation steps.
          const parts = [q.prompt, answer, q.workedStep ?? "", JSON.stringify(q.facts)];
          if (
            q.type === "multiple_choice" &&
            !WRONG_CHOICES_ABOVE_RANGE_FOR_TEACHER_REVIEW.includes(key)
          ) {
            parts.push(...q.choices);
          }
          const biggest = Math.max(0, ...numbersIn(parts.join(" | ")));
          if (biggest > LIMIT[grade] && problems.length < 10) {
            problems.push(
              `${link.objectiveCode} ${key} level ${level}: ${biggest} in "${parts.join(" | ")}"`,
            );
          }
        }
      }
    }
    expect(problems).toEqual([]);
  }, 120_000);
});
