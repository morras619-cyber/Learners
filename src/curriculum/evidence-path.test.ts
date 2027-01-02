import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { EVIDENCE_PATH_PATTERN, checkEvidencePath, evidencePathShapeOk } from "./evidence-path";

const REPO = path.resolve(__dirname, "../..");

describe("evidence path shape (same rule as the database CHECK)", () => {
  it.each([
    "docs/specs/cra5e1/tests/fixture-evidence.md",
    "data/curriculum/maths/grade-6.json",
    "docs/a.md",
  ])("accepts the complete file path %s", (p) => expect(evidencePathShapeOk(p)).toBe(true));

  it.each([
    "docs/",
    "docs/specs/",
    "docs/../secret.md",
    "docs/specs/notes",
    "docs/.hidden/x.md",
    " docs/specs/x.md",
    "docs//x.md",
    "src/curriculum/x.ts",
    "docs/specs/x.md/",
    "/docs/x.md",
    "docs\\x.md",
    `docs/${"a".repeat(300)}.md`,
  ])("refuses %j", (p) => expect(evidencePathShapeOk(p)).toBe(false));

  it("uses exactly the regular expression written in the proposed SQL", () => {
    const sqlRegex = EVIDENCE_PATH_PATTERN.source.replaceAll("\\/", "/");
    for (const file of ["proposed-migration.sql", "proposed-skill-identity.sql"]) {
      const sql = readFileSync(path.join(REPO, "docs/specs/cra5e1", file), "utf8");
      expect(sql, file).toContain(`'${sqlRegex}'`);
    }
  });
});

describe("evidence path against the repository", () => {
  const tmp = mkdtempSync(path.join(tmpdir(), "evidence-"));
  const outside = mkdtempSync(path.join(tmpdir(), "outside-"));
  afterAll(() => {
    rmSync(tmp, { recursive: true, force: true });
    rmSync(outside, { recursive: true, force: true });
  });
  mkdirSync(path.join(tmp, "docs/specs/dir.md"), { recursive: true });
  writeFileSync(path.join(tmp, "docs/specs/real.md"), "x");
  writeFileSync(path.join(outside, "secret.md"), "x");
  symlinkSync(path.join(outside, "secret.md"), path.join(tmp, "docs/specs/escape.md"));

  it("accepts a real file", () =>
    expect(checkEvidencePath("docs/specs/real.md", tmp)).toEqual({ ok: true }));
  it("refuses a missing file", () =>
    expect(checkEvidencePath("docs/specs/missing.md", tmp)).toEqual({
      ok: false,
      reason: "file does not exist",
    }));
  it("refuses a folder that looks like a file", () =>
    expect(checkEvidencePath("docs/specs/dir.md", tmp)).toEqual({
      ok: false,
      reason: "not a regular file",
    }));
  it("refuses a symbolic link that leads outside the repository", () =>
    expect(checkEvidencePath("docs/specs/escape.md", tmp)).toEqual({
      ok: false,
      reason: "path leads outside the repository",
    }));
  it("refuses a bad shape before touching the disk", () =>
    expect(checkEvidencePath("docs/../etc/passwd", tmp).ok).toBe(false));
  it("the synthetic evidence path used by the SQL tests is a real file in this repository", () =>
    expect(checkEvidencePath("docs/specs/cra5e1/tests/fixture-evidence.md", REPO)).toEqual({
      ok: true,
    }));
});
