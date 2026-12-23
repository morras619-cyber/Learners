/**
 * Guard for the frozen diagnostic system, founder 10 December 2026.
 *
 * The current frozen version (CURRENT in ./manifest) must stay exactly as recorded. If this test
 * fails, a frozen file has changed: undo the change, or build it in a separate folder instead.
 * Never re-record an existing manifest to make this pass. A new frozen version needs a founder
 * decision and its own manifest file; the older ones stay as history.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  changedSince,
  closure,
  CURRENT,
  DX_V2_ENTRIES,
  MANIFESTS,
  MANIFEST_PATH,
  V2_1_MANIFEST_SHA256,
  V2_2_MANIFEST_SHA256,
  V2_COMMIT,
  V2_MANIFEST_SHA256,
  type Manifest,
} from "./manifest";

const read = (p: string) => JSON.parse(readFileSync(p, "utf8")) as Manifest;
const manifest = read(MANIFEST_PATH);
const v2 = read(MANIFESTS.v2);
const v21 = read(MANIFESTS["v2.1"]);
const v22 = read(MANIFESTS["v2.2"]);

/**
 * v2.1 (curriculum corrections, founder approval 10 December 2026): the ONLY frozen files that
 * differ from v2. Anything else differing fails this test.
 */
const V2_1_CHANGED = [
  "data/diagnostics/grade6_fractions.json", // worked-step and Afrikaans wording, two lessons
  "src/diagnosis/generators.ts", // worked step keeps the question's order (review A1)
  "src/i18n/dx-af.ts", // Afrikaans KABV terms, singular forms
  "src/i18n/dx-en.ts", // worked-step wording, singular forms
  "src/i18n/maths-af.ts", // practice step without "simplify" (Grades 5 and 6)
  "src/i18n/maths-en.ts", // practice step without "simplify" (Grades 5 and 6)
  // Recorded with v2.1 on 12 December 2026: app changes the founder approved after 10 December
  // that sit inside the frozen files but not in the diagnostic rules. The recorded results are
  // still exactly v2's (checked below).
  "src/i18n/en.ts", // the founder's ten buddy names; place-value wording keys (CF-1)
  "src/i18n/af.ts", // the same in Afrikaans
  "package-lock.json", // sharp, the image tool for the buddy pictures (development only)
];

describe("frozen diagnostic system", () => {
  it("the current version is v2.3 and every frozen file matches its fingerprint", () => {
    expect(CURRENT).toBe("v2.3");
    expect(manifest.version).toBe("v2.3");
    expect(changedSince(manifest)).toEqual([]);
  });

  it("keeps v2, v2.1 and v2.2 as history: their manifests are never re-recorded", () => {
    const sha = (p: string) => createHash("sha256").update(readFileSync(p)).digest("hex");
    expect(sha(MANIFESTS.v2)).toBe(V2_MANIFEST_SHA256);
    expect(sha(MANIFESTS["v2.1"])).toBe(V2_1_MANIFEST_SHA256);
    expect(sha(MANIFESTS["v2.2"])).toBe(V2_2_MANIFEST_SHA256);
    expect(v21).toMatchObject({ supersedes: "v2", v2Commit: V2_COMMIT });
    expect(v21.decision).toMatch(/Founder, 10 December 2026/);
    expect(v22).toMatchObject({ supersedes: "v2.1", v2Commit: V2_COMMIT });
    expect(v22.decision).toMatch(/Founder, 20 December 2026/);
    expect(manifest).toMatchObject({ supersedes: "v2.2", v2Commit: V2_COMMIT });
    expect(manifest.decision).toMatch(/Founder, 22 December 2026/);
  });

  it("v2.1 differs from v2 only in the listed files, with the same entries and results", () => {
    expect(v21.entries).toEqual(v2.entries);
    expect(Object.keys(v21.files).sort()).toEqual(Object.keys(v2.files).sort());
    const differ = Object.keys(v2.files)
      .filter((p) => v21.files[p] !== v2.files[p])
      .sort();
    expect(differ).toEqual([...V2_1_CHANGED].sort());
    // Wording only: the recorded S1 and DX results are exactly v2's.
    expect(v21.results).toEqual(v2.results);
  });

  it("v2.2 differs from v2.1 only in the Brain, with the same entries and results", () => {
    expect(v22.entries).toEqual(v21.entries);
    const differ = [...new Set([...Object.keys(v21.files), ...Object.keys(v22.files)])]
      .filter((p) => v22.files[p] !== v21.files[p])
      .sort();
    // MIF1.2: a first try after teaching on the same South African day is "after teaching".
    expect(differ).toEqual(["src/learning/brain.ts"]);
    expect(v22.results).toEqual(v21.results);
  });

  it("v2.3 differs from v2.2 only in the two brand lines, with the same entries and results", () => {
    expect(manifest.entries).toEqual(v22.entries);
    const differ = [...new Set([...Object.keys(v22.files), ...Object.keys(manifest.files)])]
      .filter((p) => manifest.files[p] !== v22.files[p])
      .sort();
    // Founder, 22 December 2026: "Learners Kids" -> "Wraggies Kids", nothing else.
    expect(differ).toEqual(["src/i18n/af.ts", "src/i18n/en.ts"]);
    expect(manifest.results).toEqual(v22.results);
    for (const f of ["src/i18n/en.ts", "src/i18n/af.ts"]) {
      const text = readFileSync(f, "utf8");
      expect(text).toContain("Wraggies Kids");
      expect(text).not.toContain("Learners Kids");
    }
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
