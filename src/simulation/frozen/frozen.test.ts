/**
 * Guard for the frozen diagnostic system (DX v2), founder 10 December 2026.
 *
 * The hidden tests must run on exactly the version that was frozen. If this test fails, a frozen
 * file has changed: undo the change, or build the change in the new (separate) folder instead.
 * Never re-record the manifest to make this pass.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { changedSince, closure, DX_V2_ENTRIES, MANIFEST_PATH, type Manifest } from "./manifest";

const manifest = JSON.parse(readFileSync(MANIFEST_PATH, "utf8")) as Manifest;

describe("frozen DX v2", () => {
  it("every frozen file still matches its recorded fingerprint", () => {
    expect(changedSince(manifest)).toEqual([]);
  });

  it("freezes the rules, the questions, the learner model and the real app code they use", () => {
    const files = Object.keys(manifest.files);
    for (const f of [
      "src/simulation/dx/system/model.ts",
      "src/simulation/dx/system/probes.ts",
      "src/simulation/dx/learner/dx-learner.ts",
      "src/diagnosis/evidence.ts",
      "src/diagnosis/generators.ts",
      "src/learning/brain.ts",
      "package-lock.json",
    ])
      expect(files).toContain(f);
    expect(manifest.entries).toEqual(DX_V2_ENTRIES);
    expect(closure(DX_V2_ENTRIES).every((f) => f in manifest.files)).toBe(true);
  });

  it("keeps the S1 and DX results as recorded", () => {
    expect(Object.keys(manifest.results).sort()).toEqual([
      "data/simulation/baseline.json",
      "docs/review/simulation/dx-report.md",
      "docs/review/simulation/fractions-report.md",
    ]);
  });
});
