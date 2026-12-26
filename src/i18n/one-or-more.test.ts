import { expect, test } from "vitest";
import { mobileJson } from "@/lib/mobile-api";
import { oneOrMore } from "./one-or-more";

test("a number and its noun agree, on the website and in what the phone gets", async () => {
  expect(oneOrMore("earned in 1 year(s)?")).toBe("earned in 1 year?");
  expect(oneOrMore("R40 each year for 3 year(s) is R120.")).toBe(
    "R40 each year for 3 years is R120.",
  );
  expect(oneOrMore("put back 1 decimal place(s).")).toBe("put back 1 decimal place.");
  expect(oneOrMore("11 place(s) to the left")).toBe("11 places to the left");
  expect(oneOrMore("Tap the odd one(s)")).toBe("Tap the odd one(s)");
  const reply = await mobileJson({ prompt: 'earned in 1 year(s)? "Yes"', n: 1 }).json();
  expect(reply).toEqual({ prompt: 'earned in 1 year? "Yes"', n: 1 });
});
