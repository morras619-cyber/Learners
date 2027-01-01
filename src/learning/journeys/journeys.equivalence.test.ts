/**
 * D1, D2 and D3 in the journey file format give EXACTLY what the hand-written packs gave
 * (recorded in d-equivalence.fixture.json from rc/journeys 07d1fb3, before the change): the same
 * check-up content as the importer reads it, the same lesson rows, the same questions for 40
 * fixed seeds per kind in both languages, the same pack decisions, the same questions for a long
 * run of journey requests, and the same 120 whole engine journeys per pack (decisions, steps,
 * outcome and every question asked). Fingerprints: fingerprint.ts.
 *
 * D2 asks other questions since 1 January 2027 (d2-pool-2: three kinds retired, four added, #6).
 * Its record from the hand-written pack ("D2") is kept and still checked: with the old list of
 * kinds the content file, the lessons and every question are exactly the same, so nothing about a
 * published kind has changed. "D2-pool-2" is the record of the new list.
 */
import { describe, expect, it } from "vitest";
import fixture from "./d-equivalence.fixture.json";
import { fingerprint } from "./fingerprint";
import { journeyByKey } from "./load";

const CASES = [
  ["D1", "grade2-place-value"],
  ["D2-pool-2", "grade6-decimals"],
  ["D3", "grade7-operations"],
] as const;

describe("D1-D3 as journey files are equivalent to the hand-written packs", () => {
  it.each(CASES)("%s (%s)", (name, key) => {
    const j = journeyByKey(key);
    expect(fingerprint(j.pack, j.diagnostics)).toEqual(fixture[name]);
  });

  it("D2 with its first list of kinds: the same file, lessons and questions as ever", () => {
    const { pack, diagnostics } = journeyByKey("grade6-decimals");
    const [about, place] = ["G6-T2-06-02", "G6-T2-06-03"];
    const old = (
      generator: string,
      category: string,
      objectiveCode: string,
      use: string,
      params: object,
    ) => ({ skill: "DEC6-COMPARE", category, objectiveCode, generator, params, use });
    const items = [
      old("dec-compare-pair", "conceptual", about, "practice", { maxWhole: 5 }),
      old("dec-hundredths", "procedural", place, "practice", { tenthsShare: 0.4 }),
      old("dec-order", "procedural", about, "practice", { maxWhole: 5 }),
      old("dec-compare-story", "application", "G6-T2-06-06", "practice", { maxWhole: 5 }),
      old("dec-grid-decimal", "conceptual", place, "recheck", {}),
      old("dec-digit-value", "procedural", place, "recheck", {}),
      old("dec-between", "conceptual", about, "recheck", { maxWhole: 5 }),
      ...diagnostics.items.filter((i) => i.skill !== "DEC6-COMPARE"),
    ];
    const now = fingerprint(pack, { ...diagnostics, items });
    expect({ file: now.file, lessons: now.lessons, questions: now.questions }).toEqual({
      file: fixture.D2.file,
      lessons: fixture.D2.lessons,
      questions: fixture.D2.questions,
    });
  });
});
