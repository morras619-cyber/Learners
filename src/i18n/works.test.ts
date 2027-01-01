import { describe, expect, it } from "vitest";
import { workName } from "./works";

describe("a prescribed work by its name", () => {
  it("says which part, in both languages, and nothing about what is in it", () => {
    const of = (range: "all" | "chapters" | "pages", from: number | null, to: number | null) =>
      (["en", "af"] as const).map((l) => workName({ title: "Die Boek", range, from, to }, l));
    expect(of("all", null, null)).toEqual(["“Die Boek”", "“Die Boek”"]);
    expect(of("chapters", 3, 5)).toEqual([
      "“Die Boek”, chapters 3 to 5",
      "“Die Boek”, hoofstukke 3 tot 5",
    ]);
    expect(of("pages", 7, 7)).toEqual(["“Die Boek”, page 7", "“Die Boek”, bladsy 7"]);
  });
});
