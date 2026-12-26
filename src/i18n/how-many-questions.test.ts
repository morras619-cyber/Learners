import { expect, test } from "vitest";
import { howManyFirst } from "./how-many-questions";

test("one question is called one question, and three or more stay a few", () => {
  expect(howManyFirst("en", 1, "Sums")).toBe("One question first: Sums");
  expect(howManyFirst("af", 1, "Somme")).toBe("Eers een vraag: Somme");
  expect(howManyFirst("en", 2, null)).toBe("Two questions first.");
  for (const n of [0, 3, 4, null]) expect(howManyFirst("en", n, "Sums")).toBeNull();
});
