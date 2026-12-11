/**
 * Curriculum audit (CA3i-18): the Grade 7 Geography plan says COVID-19 is "not examinable"
 * (2023/24 ATP p.3, objective SSG-G7-T3-01-05), so a question about it is practice only and
 * never goes into a practice test.
 */
import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readQuestionFile } from "@/questions/import";
import { inTests } from "./practice-test";

describe("practice-only questions", () => {
  it("are left out of practice tests", () => {
    expect(inTests({ notInTests: true })).toBe(false);
    expect(inTests({})).toBe(true);
    expect(inTests(null)).toBe(true);
  });

  it("every Social Sciences question about COVID-19 is practice only", () => {
    const dir = "data/questions/ssg";
    const covid = readdirSync(dir)
      .filter((f) => f.endsWith(".json") && !f.includes("written"))
      .flatMap((f) => readQuestionFile(`${dir}/${f}`).questions)
      .filter((q) => /covid/i.test(JSON.stringify([q.en, q.af])));
    expect(covid.length).toBeGreaterThan(0);
    expect(covid.filter((q) => !q.notInTests).map((q) => q.id)).toEqual([]);
  });
});
