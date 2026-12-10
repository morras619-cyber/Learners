/**
 * Accuracy guard (curriculum audit, step 2): a maths question never offers a second right
 * answer. Every link in every maths link file (and the Grade 7 EMS money sums), at every
 * level, in English and Afrikaans: no wrong choice is the same amount as the answer, even when
 * it is written differently ("4/20" beside "1/5", "0,50" beside "0,5", "R5" beside "R5,00").
 *
 * One justified exception: "Write ... in its simplest form" offers the same amount written
 * not in simplest form (2/4 for 1/2). That choice is truly wrong for the question asked, and the
 * test checks that it really is not in simplest form.
 */
import { describe, expect, it } from "vitest";
import { af } from "@/i18n/af";
import { en } from "@/i18n/en";
import { gcd, parseFraction } from "@/diagnosis/fractions";
import { readTemplateFile } from "../import-templates";
import { LEVELS, paramsForLevel } from "../levels";
import { seededRng } from "../numbers";
import { checkTemplateParams, generateQuestion, type TemplateKey } from "../templates";

const FILES = [
  ...[1, 2, 3, 4, 5, 6, 7].map((g) => `grade${g}_maths_question_templates.json`),
  "grade7_ems_question_templates.json",
];

/** Questions per link, level and language (seeded, so every run checks the same ones). */
const DRAWS = 40;

/**
 * The amount a choice stands for, with its unit, or null when it is not a plain amount
 * (a word, a shape, a time of day...). Handles whole numbers with spaces ("1 000"), decimal
 * commas, percentages, rand, units after the number, fractions and mixed numbers.
 */
function amountOf(choice: string): { value: number; unit: string } | null {
  const t = choice.replace(/ /g, " ").trim();
  if (t.includes("/")) {
    const f = parseFraction(t);
    return f && f.d > 0 ? { value: f.w + f.n / f.d, unit: "" } : null;
  }
  const m = /^(R ?)?(-?\d{1,3}(?: \d{3})*|-?\d+)(?:,(\d+))?\s*(%|[^\d\s].*)?$/.exec(t);
  if (!m) return null;
  const value = Number(m[2].replace(/ /g, "") + (m[3] ? `.${m[3]}` : ""));
  return { value, unit: `${m[1]?.trim() ?? ""}${m[4]?.trim() ?? ""}` };
}

const sameAmount = (a: string, b: string) => {
  const x = amountOf(a);
  const y = amountOf(b);
  return !!x && !!y && x.unit === y.unit && Math.abs(x.value - y.value) < 1e-9;
};

/** "2/4" is not in simplest form; "1/2" is. */
const notSimplest = (choice: string) => {
  const f = parseFraction(choice);
  return !!f && f.n > 0 && gcd(f.n, f.d) > 1;
};

describe("amountOf reads the ways an amount is written", () => {
  it.each([
    ["1 000", 1000, ""],
    ["0,5", 0.5, ""],
    ["0,50", 0.5, ""],
    ["20%", 20, "%"],
    ["R5,00", 5, "R"],
    ["R 5", 5, "R"],
    ["3 kg", 3, "kg"],
    ["4/20", 0.2, ""],
    ["1 1/2", 1.5, ""],
  ])("%s", (text, value, unit) => {
    expect(amountOf(text)).toEqual({ value, unit });
  });
  it("words are not amounts", () => {
    expect(amountOf("triangle")).toBeNull();
    expect(amountOf("half past 3")).toBeNull();
  });
  it("spots the audit P0 #3 mistake", () => {
    expect(sameAmount("4/20", "1/5")).toBe(true);
    expect(sameAmount("0,5", "0,50")).toBe(true);
    expect(sameAmount("20%", "0,2")).toBe(false);
  });
});

describe.each(FILES)("%s never offers a second right answer", (name) => {
  const file = readTemplateFile(`data/curriculum/${name}`);
  it.each([
    ["en", en],
    ["af", af],
  ] as const)(
    "%s",
    (lang, m) => {
      const rng = seededRng(name.length * 97 + (lang === "af" ? 1 : 0));
      const problems: string[] = [];
      let checked = 0;
      for (const link of file.questions) {
        const key = link.templateKey as TemplateKey;
        for (const level of LEVELS) {
          const p = paramsForLevel(key, link.params, level);
          // Broken settings are reported by mapping.test.ts.
          if (!checkTemplateParams(key, p).ok) continue;
          for (let i = 0; i < DRAWS; i++) {
            const q = generateQuestion(key, p, rng, m);
            if (q.type !== "multiple_choice") continue;
            checked++;
            for (const c of q.choices) {
              if (c === q.answer || !sameAmount(c, q.answer)) continue;
              if (key === "simplify-fraction" && notSimplest(c)) continue;
              if (problems.length < 10) {
                problems.push(
                  `${link.objectiveCode} ${key} level ${level}: "${q.prompt}" key ${q.answer}, also right: ${c}`,
                );
              }
            }
          }
        }
      }
      expect(problems).toEqual([]);
      // The Grade 7 EMS money sums are typed answers, so only the maths files must have choices.
      if (name.includes("_maths_")) expect(checked).toBeGreaterThan(0);
    },
    120_000,
  );
});
