import { describe, expect, it } from "vitest";
import { parseDraftFraction } from "./mtl-fraction";

// The cases the EI3 prototype tests checked, plus the grammar limits in the doc comment.
describe("MTL fraction reader", () => {
  it("reads whole numbers, fractions and proper mixed numbers", () => {
    expect(parseDraftFraction("3")).toEqual({ n: BigInt(3), d: BigInt(1) });
    expect(parseDraftFraction("3 / 4")).toEqual({ n: BigInt(3), d: BigInt(4) });
    expect(parseDraftFraction("1\u00a01/2")).toEqual({ n: BigInt(3), d: BigInt(2) });
    expect(parseDraftFraction("0 1/2")).toEqual({ n: BigInt(1), d: BigInt(2) });
    expect(parseDraftFraction("999999999 999999998/999999999")).toEqual({
      n: BigInt(999999999) * BigInt(999999999) + BigInt(999999998),
      d: BigInt(999999999),
    });
  });
  it("rejects anything outside the grammar instead of guessing", () => {
    for (const bad of [
      "",
      "1/0",
      "-1/2",
      "0.5",
      "50%",
      "1+1",
      "1 3/2",
      "1\n/2",
      "1/2/3",
      "a/b",
      "1234567890",
      "1".repeat(65),
    ]) {
      expect(parseDraftFraction(bad), JSON.stringify(bad)).toBeNull();
    }
  });
});
