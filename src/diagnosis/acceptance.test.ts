/**
 * Stage 24f: acceptance tests 11 and 12 of docs/specs/stage-24-fractions-learning-loop.md
 * section 10 (tests 1-10 are in acceptance.db.test.ts).
 *
 * 11. Content checks: every skill has 2 lessons in both languages, every mix-up has child
 *     feedback, and every question form makes correct questions 200 times in both languages
 *     with wrong answers pointing to their mix-up: content.test.ts and generators.test.ts.
 *     Here: one summary check that the content file has all of it.
 * 12. Wording checks: below.
 */
import { describe, expect, it } from "vitest";
import { af } from "@/i18n/af";
import { en } from "@/i18n/en";
import { DIAGNOSTIC_FILES } from "@/db/seed";
import { seededRng } from "@/practice/numbers";
import { generateDx, MISCONCEPTIONS } from "./generators";
import { readDiagnosticFile } from "./import";

const file = readDiagnosticFile(DIAGNOSTIC_FILES[0]);

/** Every text in a message group (functions called with a sample value). */
function texts(group: Record<string, unknown>): string[] {
  return Object.values(group).flatMap((v) =>
    typeof v === "string"
      ? [v]
      : typeof v === "function"
        ? [String((v as (...a: unknown[]) => unknown)("Sam", 2))]
        : [],
  );
}

describe("11. content for the whole loop", () => {
  it("every skill has 2 lessons in 2 languages, re-check forms, and parent texts", () => {
    for (const s of file.skills) {
      for (const lang of ["en", "af"]) {
        for (const e of [1, 2]) {
          expect(
            file.lessons.some(
              (l) => l.skill === s.code && l.language === lang && l.explanation === e,
            ),
            `${s.code} ${lang} ${e}`,
          ).toBe(true);
        }
      }
      expect(
        file.items.filter((i) => i.skill === s.code && i.use === "recheck").length,
      ).toBeGreaterThanOrEqual(3);
      expect(s.workOnNext.length).toBeGreaterThan(20);
      expect(s.tryTogether.length).toBeGreaterThan(20);
    }
    for (const code of MISCONCEPTIONS) {
      expect(en.dx.mixUp[code]).toBeTruthy();
      expect(af.dx.mixUp[code]).toBeTruthy();
    }
  });
});

/**
 * Spec section 7 asks for at least 4 practice forms per skill, one of each kind. These are
 * missing today (open question 60): mostly the Grades 4-5 skills, which were made as quick
 * checks in Stage 22 and became practice skills ("go back a step") in Stage 24d. Several need
 * a new question maker. This list must match the content file exactly: a new gap fails, and so
 * does a filled one (then take it off the list).
 */
const KNOWN_GAPS = [
  "FR6-COMPARE application",
  "FR6-OF misconception_check",
  "FR5-COMPARE application",
  "FR5-EQUIV application",
  "FR5-EQUIV misconception_check",
  "FR5-ADDSUB conceptual",
  "FR5-ADDSUB application",
  "FR5-ADDSUB misconception_check",
  "FR5-OF conceptual",
  "FR5-OF application",
  "FR5-OF misconception_check",
];

describe("11. practice forms of every kind", () => {
  it("every skill has a practice form of each kind, except the known gaps", () => {
    const kinds = ["conceptual", "procedural", "application", "misconception_check"];
    const missing = file.skills.flatMap((s) =>
      kinds
        .filter(
          (k) =>
            !file.items.some((i) => i.skill === s.code && i.use === "practice" && i.category === k),
        )
        .map((k) => `${s.code} ${k}`),
    );
    expect(missing).toEqual(KNOWN_GAPS);
  });
});

/**
 * One lesson screen says "something went wrong" about the working (FR5-OF, English, first
 * explanation). Stored lessons only change through review, so it waits for the teacher review
 * (24g). Any other occurrence fails.
 */
const KNOWN_WORDING = ["If your answer is bigger than 12, something went wrong."];

describe("12. wording on the child's screens", () => {
  const LABELS = {
    en: /\b(needs help|weak|wrong|fail(ed)?)\b/i,
    af: /\b(hulp nodig|swak|verkeerd|gedruip)\b/i,
  };

  it("the loop's own words: no labels, no 'wrong', no percentage score", () => {
    for (const [lang, m] of [
      ["en", en],
      ["af", af],
    ] as const) {
      for (const t of texts(m.dx.ui)) {
        expect(t, t).not.toMatch(LABELS[lang]);
        expect(t, t).not.toMatch(/%/);
      }
    }
  });

  it("lessons, hints and mix-up feedback never call the child weak or wrong", () => {
    for (const l of file.lessons) {
      for (const step of l.steps) {
        if (KNOWN_WORDING.some((w) => step.text.includes(w))) continue;
        expect(step.text, step.text).not.toMatch(LABELS[l.language as "en" | "af"]);
      }
    }
    for (const [lang, m] of [
      ["en", en],
      ["af", af],
    ] as const) {
      for (const t of Object.values(m.dx.mixUp)) expect(t, t).not.toMatch(LABELS[lang]);
      for (const item of file.items) {
        const q = generateDx(item.generator, item.params, seededRng(1), m);
        expect(q.hint, q.hint).not.toMatch(LABELS[lang]);
      }
    }
  });
});
