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
import { af } from "@/i18n/af";
import { en } from "@/i18n/en";
import { readTemplateFile } from "../import-templates";
import { LEVELS, paramsForLevel } from "../levels";
import { seededRng } from "../numbers";
import { checkTemplateParams, generateQuestion, type TemplateKey } from "../templates";

const LIMIT: Record<number, number> = { 1: 100, 2: 200, 3: 1000 };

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
          if (q.type === "multiple_choice") parts.push(...q.choices);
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

/**
 * Founder decisions, 10 December 2026. (1) Grades 1-3 never show fraction symbols: words and
 * pictures only (CAPS FP p9: "learners are not expected to read or write fraction symbols").
 * (2) Number-names wrong options stay inside the range the link teaches (never 110 for
 * "eleven" in Grade 1). (3) Grades 1-2 compare numbers in words, never with < or > (CAPS FP
 * 2011 and the Grade 1-2 2023/24 ATPs use only "smaller than, greater than, more than, less than,
 * is equal to"; the signs first appear in the Grade 3 ATP, Term 1 p1). Checked in English and
 * Afrikaans.
 */
describe.each([1, 2, 3])("Grade %i maths follows the Foundation Phase decisions", (grade) => {
  it.each([
    ["en", en],
    ["af", af],
  ] as const)(
    "in %s",
    (_lang, messages) => {
      const file = readTemplateFile(`data/curriculum/grade${grade}_maths_question_templates.json`);
      const rng = seededRng(grade * 71);
      const problems: string[] = [];
      for (const link of file.questions) {
        const key = link.templateKey as TemplateKey;
        for (const level of LEVELS) {
          const p = paramsForLevel(key, link.params, level);
          if (!checkTemplateParams(key, p).ok) continue;
          for (let i = 0; i < DRAWS; i++) {
            const q = generateQuestion(key, p, rng, messages);
            const answer = q.type === "numeric" ? String(q.answer) : q.answer;
            const choices = q.type === "multiple_choice" ? q.choices : [];
            const seen = [
              q.prompt,
              answer,
              ...choices,
              q.workedStep ?? "",
              JSON.stringify(q.facts),
              // The Smart Teaching Board text the child sees (MIF1.1, framework section 9.3).
              JSON.stringify("board" in q ? (q.board ?? null) : null),
            ];
            if (seen.some((t) => /\d\s*\/\s*\d/.test(t)) && problems.length < 10) {
              problems.push(
                `${link.objectiveCode} ${key}: fraction symbol in "${seen.join(" | ")}"`,
              );
            }
            // (4) Signs follow CAPS FP 2011 (researcher report, 11 Dec 2026): Grade 1 has no ×
            // or ÷ (repeated addition and sharing in words, p27, p48, p112); Grade 2 has no ÷
            // (p27, p363). Grade 2's × sign is introduced in Term 1 by CAPS (p236) but only in
            // Term 3 by the ATP (p8): an open founder question, so the multiplication objective
            // keeps it and story problems before Term 3 use repeated addition.
            // "Remainder" is written only in Grade 3 (p432, p474).
            const term = Number(link.objectiveCode.split("-")[1].slice(1));
            const signs =
              grade === 1
                ? /[×÷]/
                : grade === 2
                  ? key === "word-problem" && term < 3
                    ? /[×÷]/
                    : /÷/
                  : null;
            if (signs && seen.some((t) => signs.test(t)) && problems.length < 10) {
              problems.push(`${link.objectiveCode} ${key}: × or ÷ sign in "${seen.join(" | ")}"`);
            }
            if (
              grade < 3 &&
              seen.some((t) => /remainder|res\b|\d r \d/i.test(t)) &&
              problems.length < 10
            ) {
              problems.push(`${link.objectiveCode} ${key}: remainder notation in "${seen[0]}"`);
            }
            if (grade < 3 && seen.some((t) => /[<>]/.test(t)) && problems.length < 10) {
              problems.push(`${link.objectiveCode} ${key}: < or > sign in "${seen.join(" | ")}"`);
            }
            if (key === "number-names") {
              const { min, max } = p as { min: number; max: number };
              const toNumber = (c: string) => (/^\d/.test(c) ? Number(c.replace(/\s/g, "")) : NaN);
              for (const c of choices.map(toNumber).filter((x) => !Number.isNaN(x))) {
                if ((c < min || c > max) && problems.length < 10) {
                  problems.push(`${link.objectiveCode} level ${level}: ${c} outside ${min}-${max}`);
                }
              }
            }
          }
        }
      }
      expect(problems).toEqual([]);
    },
    120_000,
  );
});

/**
 * Grades 4-6 name angles by comparing them with a right angle; measuring in degrees starts in
 * Grade 7 (CAPS IP 2011 Gr 6 "recognise, describe and name angles"; CAPS SP 2011 Gr 7
 * "use a protractor to measure and classify angles"). Grade 7 has no Grade 8 work: scientific
 * notation and angle sums on straight lines (CAPS SP 2011 phase overview, Grade 8 column; Grade 7
 * clarification notes p.46-47 limit unknown angles to quadrilaterals).
 */
describe("Intermediate and Senior Phase grade fit", () => {
  it.each([4, 5, 6])("Grade %i angle questions use no degrees", (grade) => {
    const file = readTemplateFile(`data/curriculum/grade${grade}_maths_question_templates.json`);
    const rng = seededRng(grade * 13);
    const problems: string[] = [];
    for (const link of file.questions.filter((l) => l.templateKey === "angle-type")) {
      for (const messages of [en, af]) {
        for (let i = 0; i < DRAWS; i++) {
          const q = generateQuestion("angle-type", link.params, rng, messages);
          const seen = [q.prompt, q.workedStep ?? "", JSON.stringify(q.facts)].join(" | ");
          if (seen.includes("°") && problems.length < 10)
            problems.push(`${link.objectiveCode}: ${seen}`);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it("Grade 7 links no Grade 8 templates", () => {
    const file = readTemplateFile("data/curriculum/grade7_maths_question_templates.json");
    const grade8 = new Set(["scientific-notation", "unknown-angle"]);
    expect(
      file.questions.filter((l) => grade8.has(l.templateKey)).map((l) => l.objectiveCode),
    ).toEqual([]);
  });
  it("isosceles triangles can exist: the base is shorter than the two equal sides together", () => {
    const rng = seededRng(77);
    const bad: string[] = [];
    for (let i = 0; i < 300; i++) {
      const q = generateQuestion("shape-property-problem", { kinds: ["isoscelesSide"] }, rng, en);
      const [pq, qr] = numbersIn(q.prompt);
      if (!(qr < 2 * pq) || qr === pq) bad.push(q.prompt);
    }
    expect(bad.slice(0, 5)).toEqual([]);
  });
  it.each([4, 5, 6])(
    "Grade %i compares fractions with different bottom numbers only where one is a multiple of the other (unit fractions aside)",
    (grade) => {
      // CAPS IP 2011 p.16 (PDF p.21): "fractions in which one denominator is a multiple of another".
      const file = readTemplateFile(`data/curriculum/grade${grade}_maths_question_templates.json`);
      const rng = seededRng(grade * 31);
      const bad: string[] = [];
      for (const link of file.questions.filter((l) => l.templateKey === "compare-fractions")) {
        for (let i = 0; i < 200; i++) {
          const q = generateQuestion("compare-fractions", link.params, rng, en);
          const choices = q.type === "multiple_choice" ? q.choices : [];
          const [a, b] = choices.map((c) => String(c).split("/").map(Number));
          const unit = a[0] === 1 && b[0] === 1;
          if (!unit && a[1] !== b[1] && a[1] % b[1] && b[1] % a[1]) bad.push(String(choices));
        }
      }
      expect(bad.slice(0, 5)).toEqual([]);
    },
  );
});
