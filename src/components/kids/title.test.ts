import { describe, expect, it } from "vitest";
import { displayTitle } from "./title";

describe("displayTitle", () => {
  it("shows all-capital names in sentence case", () => {
    expect(displayTitle("COMMON FRACTIONS")).toBe("Common fractions");
    expect(displayTitle("WHOLE NUMBERS: MULTIPLICATION")).toBe("Whole numbers: multiplication");
    expect(displayTitle("GEWONE BREUKE")).toBe("Gewone breuke");
  });
  it("keeps short forms, months and numbers", () => {
    expect(displayTitle("2D SHAPES")).toBe("2D shapes");
    expect(displayTitle("HIV AND AIDS")).toBe("HIV and AIDS");
    expect(displayTitle("TEST: JUNE")).toBe("Test: June");
  });
  it("lowers words in capitals inside mixed names, and leaves normal names alone", () => {
    expect(displayTitle("WHOLE NUMBERS: Division")).toBe("Whole numbers: Division");
    expect(displayTitle("Place value of numbers 11 to 25")).toBe("Place value of numbers 11 to 25");
  });
});
