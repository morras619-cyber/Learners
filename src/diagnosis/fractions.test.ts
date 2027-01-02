import { describe, expect, it } from "vitest";
import {
  addFractions,
  compareFractions,
  formatFraction,
  keepMixedTogether,
  frac,
  mixed,
  parseFraction,
  sameValue,
  simplest,
} from "./fractions";

describe("fractions", () => {
  it("reads only whole numbers, fractions and mixed numbers", () => {
    expect(parseFraction("7")).toEqual({ w: 7, n: 0, d: 1 });
    expect(parseFraction("3/4")).toEqual({ w: 0, n: 3, d: 4 });
    expect(parseFraction(" 2  3/4 ")).toEqual({ w: 2, n: 3, d: 4 });
    for (const bad of ["", "3/", "/4", "1/0", "a/b", "1.5", "-1/2", "1 2 3/4", "123456/2"]) {
      expect(parseFraction(bad), bad).toBeNull();
    }
  });

  it("writes them back the way a child would", () => {
    expect(formatFraction(frac(3, 4))).toBe("3/4");
    expect(formatFraction(mixed(2, 1, 4))).toBe("2 1/4");
    expect(formatFraction(mixed(5, 0, 4))).toBe("5");
  });

  it("compares exactly", () => {
    expect(sameValue(frac(1, 2), frac(4, 8))).toBe(true);
    expect(sameValue(mixed(1, 1, 4), frac(5, 4))).toBe(true);
    expect(sameValue(frac(1, 2), frac(2, 3))).toBe(false);
    expect(compareFractions(frac(1, 4), frac(1, 8))).toBe(1);
    expect(compareFractions(frac(3, 10), frac(30, 100))).toBe(0);
  });

  it("adds and takes away over a chosen bottom number", () => {
    expect(formatFraction(addFractions(frac(1, 2), frac(1, 4), 1, 4))).toBe("3/4");
    expect(formatFraction(addFractions(frac(3, 4), frac(5, 8), 1, 8))).toBe("1 3/8");
    expect(formatFraction(addFractions(mixed(3, 1, 4), mixed(1, 3, 4), -1, 4))).toBe("1 2/4");
    expect(formatFraction(addFractions(frac(1, 3), frac(1, 4), 1))).toBe("7/12");
  });

  it("simplifies", () => {
    expect(simplest(frac(10, 8))).toEqual(mixed(1, 1, 4));
    expect(simplest(frac(4, 4))).toEqual({ w: 1, n: 0, d: 1 });
  });
});

describe("showing mixed numbers", () => {
  it("keeps the whole number and the fraction on one line", () => {
    expect(keepMixedTogether("3 1/4 − 1 3/4 = 1 2/4, and 2 + 1 = 3")).toBe(
      "3 1/4 − 1 3/4 = 1 2/4, and 2 + 1 = 3",
    );
  });
});
