/**
 * Grade profiles: the format refuses invented values, and every profile in
 * data/curriculum/profiles/ is in that format. (Whether each quote is really on its page is
 * checked by scripts/curriculum/check-profile-quotes.ts, which needs the PDFs.)
 */
import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GradeProfileSchema, LimitSchema, NUMBER_SKILLS, readGradeProfile } from "./grade-profile";

const cite = { source: "CAPS_FP_Mathematics_Gr1-3_2011.pdf", page: 14, quote: "to 20" };

describe("a number limit", () => {
  it("needs a citation for any number", () => {
    expect(LimitSchema.safeParse({ max: 20, cites: [] }).success).toBe(false);
    expect(LimitSchema.safeParse({ max: 20, cites: [cite] }).success).toBe(true);
  });
  it("can be unspecified (null), with no citation", () => {
    expect(LimitSchema.parse({ max: null, cites: [] })).toEqual({
      max: null,
      min: null,
      cites: [],
    });
  });
  it("keeps 'at least' as a minimum, separate from a maximum", () => {
    expect(LimitSchema.parse({ max: null, min: 50, cites: [cite] }).min).toBe(50);
  });
  it("refuses a minimum above the maximum (two different skills in one limit)", () => {
    expect(LimitSchema.safeParse({ max: 200, min: 500, cites: [cite] }).success).toBe(false);
  });
});

describe("a profile", () => {
  const none = Object.fromEntries(NUMBER_SKILLS.map((k) => [k, { max: null, cites: [] }]));
  const term = (n: number) => ({
    term: n,
    numbers: none,
    fractions: { taught: false, parts: [], symbols: "not used", cites: [] },
  });
  const profile = (extra = {}) => ({
    grade: 1,
    subject: "MATHS",
    status: "draft",
    sources: ["CAPS_FP_Mathematics_Gr1-3_2011.pdf"],
    year: none,
    terms: [1, 2, 3, 4].map(term),
    conflicts: [],
    unresolved: [],
    ...extra,
  });

  it("accepts a complete profile", () => {
    expect(GradeProfileSchema.safeParse(profile()).success).toBe(true);
  });
  it("refuses a citation of a document not listed in sources", () => {
    const year = { ...none, count: { max: 100, cites: [{ ...cite, source: "other.pdf" }] } };
    expect(GradeProfileSchema.safeParse(profile({ year })).success).toBe(false);
  });
  it("needs all four terms in order", () => {
    expect(GradeProfileSchema.safeParse(profile({ terms: [1, 2, 3].map(term) })).success).toBe(
      false,
    );
    expect(GradeProfileSchema.safeParse(profile({ terms: [2, 1, 3, 4].map(term) })).success).toBe(
      false,
    );
  });
  it("a conflict needs both sides", () => {
    const conflicts = [{ topic: "Write numbers", term: 1, sides: [cite], note: "differs" }];
    expect(GradeProfileSchema.safeParse(profile({ conflicts })).success).toBe(false);
  });
});

const DIR = "data/curriculum/profiles";
const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith(".json")) : [];

describe.runIf(files.length > 0)("the profile files", () => {
  it.each(files)("%s", (f) => {
    const p = readGradeProfile(`${DIR}/${f}`);
    expect(f).toBe(`grade${p.grade}_maths_profile.json`);
    for (const s of p.sources) expect(s).toMatch(/\.pdf$/);
  });
  it.each(files)("%s: no limit drops from one term to the next without a note", (f) => {
    const p = readGradeProfile(`${DIR}/${f}`);
    for (const skill of NUMBER_SKILLS) {
      for (let t = 1; t < 4; t++) {
        const before = p.terms[t - 1].numbers[skill].max;
        const now = p.terms[t].numbers[skill];
        if (before !== null && now.max !== null && now.max < before) {
          expect(
            now.note,
            `term ${t + 1} ${skill} drops from ${before} to ${now.max}`,
          ).toBeTruthy();
        }
      }
    }
  });
});
