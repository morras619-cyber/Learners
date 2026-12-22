/**
 * D1, D2 and D3 in the journey file format give EXACTLY what the hand-written packs gave
 * (recorded in d-equivalence.fixture.json from rc/journeys 07d1fb3, before the change): the same
 * check-up content as the importer reads it, the same lesson rows, the same questions for 40
 * fixed seeds per kind in both languages, the same pack decisions, the same questions for a long
 * run of journey requests, and the same 120 whole engine journeys per pack (decisions, steps,
 * outcome and every question asked). Fingerprints: fingerprint.ts.
 */
import { describe, expect, it } from "vitest";
import fixture from "./d-equivalence.fixture.json";
import { fingerprint } from "./fingerprint";
import { journeyByKey } from "./load";

const CASES = [
  ["D1", "grade2-place-value"],
  ["D2", "grade6-decimals"],
  ["D3", "grade7-operations"],
] as const;

describe("D1-D3 as journey files are equivalent to the hand-written packs", () => {
  it.each(CASES)("%s (%s)", (name, key) => {
    const j = journeyByKey(key);
    expect(fingerprint(j.pack, j.diagnostics)).toEqual(fixture[name]);
  });
});
