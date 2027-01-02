/** The ideas and their flexible links to mix-ups (Stage 49b-2, plan 3.2). */
import { describe, expect, it } from "vitest";
import { MISCONCEPTIONS } from "@/diagnosis/generators";
import {
  BASIC_FIRST,
  IDEAS,
  IDEA_NAMES,
  MIX_UP_IDEAS,
  REASON_IDEAS,
  possibleIdeas,
} from "./fractions-ideas";

describe("ideas and mix-ups", () => {
  it("every mix-up has at least one main idea; no idea is both main and also", () => {
    for (const m of MISCONCEPTIONS) {
      const link = MIX_UP_IDEAS[m];
      expect(link.main.length, m).toBeGreaterThan(0);
      for (const i of link.also) expect(link.main, m).not.toContain(i);
    }
  });

  it("every idea is named, ordered, and the main idea of some mix-up", () => {
    expect([...BASIC_FIRST].sort()).toEqual([...IDEAS].sort());
    for (const i of IDEAS) {
      expect(IDEA_NAMES[i]).toBeTruthy();
      expect(
        MISCONCEPTIONS.some((m) => MIX_UP_IDEAS[m].main.includes(i)),
        i,
      ).toBe(true);
    }
  });

  it("one mix-up can point to more than one idea (founder decision 1)", () => {
    expect(possibleIdeas(["ADDS_TOPS_AND_BOTTOMS"], "procedural")).toEqual([
      { idea: "I1", why: "main" },
      { idea: "I3", why: "also" },
      { idea: "I7", why: "also" },
    ]);
  });

  it("clashing mix-ups: main ideas first, each idea once", () => {
    const ideas = possibleIdeas(["NO_COMMON_DENOMINATOR", "ADDS_TOPS_AND_BOTTOMS"], "procedural");
    expect(ideas.map((c) => c.idea)).toEqual(["I3", "I1", "I2", "I7"]);
  });

  it("a word problem adds the story; a reason adds its ideas; skipping adds nothing", () => {
    expect(possibleIdeas(["OF_DIVIDES_ONLY"], "application").map((c) => c.idea)).toEqual([
      "I5",
      "I8",
    ]);
    expect(possibleIdeas([], "procedural", "kept_the_bottom_number")).toEqual([
      { idea: "I3", why: "reason" },
      { idea: "I2", why: "reason" },
    ]);
    expect(possibleIdeas([], "procedural", "skipped")).toEqual([]);
    expect(possibleIdeas(["NOT_A_MIX_UP"], "procedural")).toEqual([]);
  });

  it("reasons only point to known ideas", () => {
    for (const ideas of Object.values(REASON_IDEAS))
      for (const i of ideas) expect(IDEAS).toContain(i);
  });
});
