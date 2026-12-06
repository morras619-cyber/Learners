import { describe, expect, it } from "vitest";
import { DEFAULT_SECONDS, secondsPerQuestion } from "./pace";

describe("the child's pace", () => {
  it("is a minute for a new child or too few answers", () => {
    expect(secondsPerQuestion([])).toBe(DEFAULT_SECONDS);
    expect(secondsPerQuestion([10_000, 20_000, null, undefined])).toBe(DEFAULT_SECONDS);
  });

  it("is the median of the recent answers, in seconds", () => {
    expect(secondsPerQuestion([40_000, 50_000, 45_000, 60_000, 44_000])).toBe(45);
    expect(secondsPerQuestion([40_000, 50_000, 44_000, 60_000])).toBe(DEFAULT_SECONDS);
    expect(secondsPerQuestion([40_000, 50_000, 44_000, 60_000, 46_000, 48_000])).toBe(47);
  });

  it("leaves out breaks of more than 3 minutes", () => {
    expect(secondsPerQuestion([40_000, 40_000, 40_000, 40_000, 40_000, 900_000, 900_000])).toBe(40);
  });

  it("stays between 30 seconds and 2 minutes", () => {
    expect(secondsPerQuestion(Array(10).fill(5_000))).toBe(30);
    expect(secondsPerQuestion(Array(10).fill(170_000))).toBe(120);
  });

  it("only looks at the newest 50 answers", () => {
    const newest = Array(50).fill(40_000);
    const older = Array(100).fill(110_000);
    expect(secondsPerQuestion([...newest, ...older])).toBe(40);
  });
});
