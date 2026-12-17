/**
 * Hidden test set 1 stays sealed (founder, 10 December 2026): the file must match the
 * fingerprint recorded when its independent author handed it over, and must stay in the
 * agreed format. This test reads the file only to fingerprint and format-check it.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fingerprint } from "../frozen/manifest";
import { hiddenSetSchema, summary } from "./schema";

const seal = JSON.parse(readFileSync("data/simulation/hidden/set-1.seal.json", "utf8")) as {
  file: string;
  sha256: string;
  counts: Record<string, number>;
};

describe("hidden set 1", () => {
  it("still matches its seal", () => {
    expect(fingerprint(seal.file)).toBe(seal.sha256);
  });

  it("is in the agreed format, with the sealed counts", () => {
    const set = hiddenSetSchema.parse(JSON.parse(readFileSync(seal.file, "utf8")));
    expect(summary(set)).toEqual(seal.counts);
  });
});

describe("hidden set 1, after its one run", () => {
  const record = JSON.parse(readFileSync("data/simulation/hidden/set-1-run.json", "utf8")) as {
    dryRun: boolean;
    hiddenSetSha256: string;
    results: Record<string, string>;
  };

  it("was run on the sealed set, not a practice set", () => {
    expect(record.dryRun).toBe(false);
    expect(record.hiddenSetSha256).toBe(seal.sha256);
  });

  it("keeps its recorded results unchanged", () => {
    expect(Object.keys(record.results).sort()).toEqual([
      "data/simulation/hidden/set-1-results.json",
      "docs/review/simulation/hidden-test/set-1-results.md",
    ]);
    for (const [path, sha] of Object.entries(record.results))
      expect(fingerprint(path), path).toBe(sha);
  });
});
