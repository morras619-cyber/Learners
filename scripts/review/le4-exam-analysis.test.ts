import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readBlueprints } from "@/exams/blueprints";
import { marksSeen, page, PAGE, readFacts } from "./le4-exam-analysis";

const f = readFacts();

describe("the exam analysis page (LE4.05)", () => {
  it("is up to date (run scripts/review/le4-exam-analysis.ts)", async () => {
    expect(await page()).toBe(readFileSync(PAGE, "utf8"));
  });

  it("holds each test once, and its parts add up to its marks", () => {
    const keys = f.tests.map((t) => `${t.year} ${t.grade} ${t.subject}`);
    expect(new Set(keys).size).toBe(keys.length);
    const split = f.tests.filter((t) => t.reading);
    expect(split.length).toBeGreaterThan(0);
    for (const t of split)
      expect(t.reading! + t.language! + t.writing!, `${t.year} ${t.grade} ${t.subject}`).toBe(
        t.marks,
      );
  });

  it("names a page for every mark share, topic, mistake and checked fact", () => {
    for (const t of f.tests.filter((t) => t.writing || t.multipleChoice))
      expect(t.pages, `${t.year} ${t.grade} ${t.subject}`).toBeTruthy();
    for (const r of [...f.topicsTested, ...f.commonMistakes]) expect(r.pages).toBeTruthy();
    expect(f.sampleCheck.length).toBeGreaterThanOrEqual(15);
    for (const s of f.sampleCheck) expect(s.page).toMatch(/^\d+$/);
  });

  it("says how many tests a pattern rests on, and keeps different marks apart", () => {
    const grade6 = f.tests.filter((t) => t.grade === 6 && t.subject === "ENGHL");
    expect(marksSeen(grade6)).toBe("75 marks (1 test: 2013); 70 marks (2 tests: 2014, 2015)");
  });

  it("agrees with the Mathematics exam patterns that cite the old papers", () => {
    const exams = readBlueprints().blueprints.filter(
      (b) => b.subjects.includes("MATH") && b.minutes?.basis === "past_paper",
    );
    expect(exams.length).toBeGreaterThan(0);
    for (const b of exams)
      for (const t of f.tests.filter((t) => t.subject === "MATH" && t.grade === b.grade)) {
        expect(t.marks, b.id).toBe(b.totalMarks);
        expect(t.minutes, b.id).toBe(b.minutes!.value);
      }
  });
});
