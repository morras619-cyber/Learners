/**
 * The Grade 6 fractions items on the founder's hold list (22 December 2026; I3 review A2, A3).
 * The data lives in the frozen data/diagnostics/grade6_fractions.json, so nothing here edits
 * it; these checks pin the state the hold list describes as "fixed, awaiting re-check":
 *  - the three Grade 7 question kinds are retired forms, never served in Grade 6;
 *  - lesson 2 of FR6-EQUIV and FR6-MIXED (both languages) teaches no simplifying and no
 *    mixed-number conversion (CAPS p.227).
 */
import { describe, expect, it } from "vitest";
import diagnostics from "../../data/diagnostics/grade6_fractions.json";
import { holdList } from "@/curriculum/approval";
import { LEFT_OUT } from "@/learning/packs/grade6-fractions";
import { isRetiredForm } from "./retired-forms";

const FORMS = ["simplify", "mixed-to-improper", "improper-to-mixed"];
const lessonText = (skill: string, explanation: number, language: string) => {
  const l = diagnostics.lessons.find(
    (x) => x.skill === skill && x.explanation === explanation && x.language === language,
  );
  expect(l, `${skill} ${explanation} ${language}`).toBeDefined();
  return l!.steps.map((s) => s.text).join("\n");
};

describe("held Grade 6 fractions items", () => {
  it("the three conversion and simplifying kinds are retired and left out of the pack", () => {
    for (const f of FORMS) {
      expect(isRetiredForm(f), f).toBe(true);
      expect(LEFT_OUT[f], f).toMatch(/p\.227/);
    }
  });

  it("lesson 2 of FR6-EQUIV teaches no simplifying, in either language", () => {
    for (const lang of ["en", "af"]) {
      const text = lessonText("FR6-EQUIV", 2, lang);
      expect(text).not.toMatch(/simplif|vereenvoudig|divide|deel .* deur/i);
      expect(text).toMatch(/9\/12/);
    }
  });

  it("lesson 2 of FR6-MIXED converts no mixed number to an improper fraction, in either language", () => {
    for (const lang of ["en", "af"]) {
      const text = lessonText("FR6-MIXED", 2, lang);
      // "2 3/4 = 11/4" style: a mixed number equal to a single fraction.
      expect(text).not.toMatch(/\d+ \d+\/\d+ = \d+\/\d+(?!\d)/);
      expect(text).not.toMatch(/improper|onegte/i);
    }
  });

  it("all five stay on the hold list, marked fixed and awaiting re-check", () => {
    const keys = [
      "FR6-EQUIV/simplify",
      "FR6-MIXED/mixed-to-improper",
      "FR6-MIXED/improper-to-mixed",
      "FR6-EQUIV/2",
      "FR6-MIXED/2",
    ];
    for (const k of keys) {
      const h = holdList().holds.find((x) => x.key === k);
      expect(h?.status, k).toBe("fixed-awaiting-recheck");
    }
  });
});
