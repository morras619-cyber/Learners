import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { hashFiles, listFiles, seedSourceFiles } from "./content-fingerprint";

function tempProject() {
  const root = mkdtempSync(join(tmpdir(), "fingerprint-"));
  mkdirSync(join(root, "data/questions/maths"), { recursive: true });
  mkdirSync(join(root, "data/simulation/hidden"), { recursive: true });
  writeFileSync(join(root, "data/questions/maths/grade6.json"), '{"q":1}');
  writeFileSync(join(root, "data/simulation/hidden/set.json"), "sealed");
  return root;
}

describe("content fingerprint", () => {
  it("lists every data file except the simulation folder", () => {
    const root = tempProject();
    expect(listFiles(root, "data", ["data/simulation"])).toEqual([
      "data/questions/maths/grade6.json",
    ]);
  });

  it("changes when any content file changes, and only then", () => {
    const root = tempProject();
    const files = listFiles(root, "data", ["data/simulation"]);
    const before = hashFiles(root, files, "production:false");
    expect(hashFiles(root, files, "production:false")).toBe(before);
    writeFileSync(join(root, "data/questions/maths/grade6.json"), '{"q":2}');
    expect(hashFiles(root, files, "production:false")).not.toBe(before);
  });

  it("changes between production and other databases", () => {
    const root = tempProject();
    const files = listFiles(root, "data", ["data/simulation"]);
    expect(hashFiles(root, files, "production:true")).not.toBe(
      hashFiles(root, files, "production:false"),
    );
  });

  it("covers the importers and rules the seed loads", async () => {
    const files = await seedSourceFiles(process.cwd());
    for (const f of [
      "scripts/db/seed.ts",
      "src/db/seed.ts",
      "src/questions/import.ts",
      "src/questions/import-written.ts",
      "src/curriculum/import.ts",
      "src/practice/import-templates.ts",
      "src/diagnosis/import.ts",
      "src/learning/engine/store.ts",
    ]) {
      expect(files).toContain(f);
    }
    expect(files.some((f) => f.includes("node_modules"))).toBe(false);
  }, 30_000);
});
