/**
 * MIF2 (founder, 20 December 2026): the difficulty reader is FROZEN at freeze r1, the version
 * held-out set 4 was scored against. Any change to these files needs founder approval, a new
 * freeze and a fresh, independently written set; it is never tuned against cases already seen.
 * The held-out cases, their first-run results and the adjudication records are permanent too
 * (records.sha256): later scores on them are development results, kept in development/.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "../../..");
const lines = (file: string) =>
  readFileSync(join(root, "data/simulation/difficulty", file), "utf8")
    .trim()
    .split("\n")
    .map((line) => line.split(/\s+/));
const sha256 = (path: string) =>
  createHash("sha256")
    .update(readFileSync(join(root, path)))
    .digest("hex");
const manifest = lines("freeze-r1.sha256")
  // The two scoring scripts of the run now live in scripts/review/difficulty-heldout-score.ts.
  .filter(([, path]) => !path.startsWith("scripts/"));

describe("MIF2 reader freeze r1", () => {
  it("lists the reader, the contrast module and the taxonomy", () => {
    expect(manifest.map(([, path]) => path).sort()).toEqual([
      "data/curriculum/difficulties/maths-difficulty-taxonomy.json",
      "src/teaching/difficulty/across.ts",
      "src/teaching/difficulty/contrast.ts",
      "src/teaching/difficulty/hypotheses.ts",
      "src/teaching/difficulty/taxonomy.ts",
    ]);
  });

  it.each(manifest.map(([hash, path]) => ({ hash, path })))(
    "$path is unchanged",
    ({ hash, path }) => {
      expect(sha256(path)).toBe(hash);
    },
  );
});

describe("MIF2 permanent held-out records", () => {
  const records = lines("records.sha256");

  it("keeps all four held-out sets, their first runs and the adjudications", () => {
    const paths = records.map(([, path]) => path);
    for (const n of [1, 2, 3, 4])
      expect(paths).toContain(`data/simulation/difficulty/heldout-cases-${n}.json`);
    expect(paths.filter((p) => p.includes("/adjudication/")).length).toBeGreaterThanOrEqual(9);
    expect(paths.filter((p) => p.includes("/results/")).length).toBeGreaterThanOrEqual(6);
  });

  it.each(records.map(([hash, path]) => ({ hash, path })))(
    "$path is unchanged",
    ({ hash, path }) => {
      expect(sha256(path)).toBe(hash);
    },
  );
});
