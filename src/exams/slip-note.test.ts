import { describe, expect, it } from "vitest";
import { isRealSlip } from "./slip-note";

const slip = (prompt: string, given: string, nearMiss: string | null) =>
  isRealSlip({ prompt, given, nearMiss });

describe("the spelling slip note (audit WMI3, B2)", () => {
  it("is there for a real slip", () => {
    expect(slip("Which material lets heat through?", "conducter", "conductor")).toBe(true);
    expect(slip("Who was the first president after 1994?", "Mandella", "Mandela")).toBe(true);
    expect(slip("Hoe lank?", "omtrent 28 daa", "omtrent 28 dae")).toBe(true);
  });
  it("is not there for the question copied, in other quotes and capitals too", () => {
    const q = "Rewrite in the simple past tense: “Precious dances at school.”";
    expect(slip(q, "Precious dances at school.", "Precious danced at school.")).toBe(false);
    expect(slip(q, '"precious dances at school"', "Precious danced at school.")).toBe(false);
  });
  it("is not there for another number", () => {
    expect(slip("How long?", "36 minutes", "35 minutes")).toBe(false);
    expect(slip("How long?", "21 days", "28 days")).toBe(false);
  });
  it("is not there without a near miss", () => {
    expect(slip("q", "a", null)).toBe(false);
  });
});
