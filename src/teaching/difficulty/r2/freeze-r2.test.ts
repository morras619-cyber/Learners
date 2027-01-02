/**
 * MIF2 r2 (founder, 20 December 2026): the revised reader, its taxonomy, contrast sets, scorer,
 * scoring policy and the set 5 brief are FROZEN at freeze r2 before held-out set 5 is written.
 * Any change needs founder approval, a new freeze and a fresh, independently written set.
 * Freeze r1 stays as it was (../freeze.test.ts).
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "../../../..");
const manifest = readFileSync(join(root, "data/simulation/difficulty/freeze-r2.sha256"), "utf8")
  .trim()
  .split("\n")
  .map((line) => line.split(/\s+/));
const sha256 = (path: string) =>
  createHash("sha256")
    .update(readFileSync(join(root, path)))
    .digest("hex");

describe("MIF2 reader freeze r2", () => {
  it("lists the reader, taxonomy, contrast sets, scorer, validator, policy and brief", () => {
    const paths = manifest.map(([, path]) => path);
    for (const f of ["reader", "origin", "contrast", "across", "select", "taxonomy"])
      expect(paths).toContain(`src/teaching/difficulty/r2/${f}.ts`);
    expect(paths).toContain("data/curriculum/difficulties/r2/maths-difficulty-taxonomy-r2.json");
    expect(paths).toContain("data/curriculum/difficulties/r2/contrast-sets-r2.json");
    expect(paths).toContain("scripts/review/difficulty-heldout-score-r2.ts");
    expect(paths).toContain("scripts/review/difficulty-set5-validate.ts");
    expect(paths).toContain("docs/standards/difficulty-scoring-policy-r2.md");
    expect(paths).toContain("data/simulation/difficulty/heldout-5-brief.md");
  });

  it.each(manifest.map(([hash, path]) => ({ hash, path })))(
    "$path is unchanged",
    ({ hash, path }) => {
      expect(sha256(path)).toBe(hash);
    },
  );
});

// Held-out set 5 and its first and only run (20 December 2026) are permanent records.
const records = readFileSync(join(root, "data/simulation/difficulty/records-r2.sha256"), "utf8")
  .trim()
  .split("\n")
  .map((line) => line.split(/\s+/));

describe("MIF2 r2 permanent records (set 5)", () => {
  it("lists the set 5 cases and its first-run results", () => {
    const paths = records.map(([, path]) => path);
    expect(paths).toContain("data/simulation/difficulty/heldout-cases-5.json");
    expect(paths).toContain("data/simulation/difficulty/results/set5-run1.txt");
    expect(paths).toContain("data/simulation/difficulty/results/set5-run1-README.md");
  });

  it.each(records.map(([hash, path]) => ({ hash, path })))(
    "$path is unchanged",
    ({ hash, path }) => {
      expect(sha256(path)).toBe(hash);
    },
  );
});
