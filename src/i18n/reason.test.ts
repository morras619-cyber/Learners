import { describe, expect, it } from "vitest";
import { reasonMessagesFor } from "./reason";
import { reasonAf } from "./reason-af";
import { reasonEn } from "./reason-en";

describe("check-up reason words (decision 271)", () => {
  it("English and Afrikaans have the same shape, with nothing empty", () => {
    expect(Object.keys(reasonAf).sort()).toEqual(Object.keys(reasonEn).sort());
    for (const words of [reasonEn, reasonAf])
      for (const w of Object.values(words)) expect(w.trim().length).toBeGreaterThan(0);
  });

  it("follows the child's language", () => {
    expect(reasonMessagesFor("af")).toBe(reasonAf);
    expect(reasonMessagesFor("en")).toBe(reasonEn);
    expect(reasonMessagesFor(undefined)).toBe(reasonEn);
  });

  it("never gives a mark or judges the child", () => {
    for (const w of Object.values(reasonEn))
      expect(w.toLowerCase()).not.toMatch(/wrong|right|correct|mistake|careless|silly/);
    for (const w of Object.values(reasonAf))
      expect(w.toLowerCase()).not.toMatch(/verkeerd|reg\b|korrek|fout|dom/);
  });
});
