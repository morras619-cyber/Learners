import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isBuildIrrelevant, isNeverBuiltBranch, shouldBuild } from "./vercel-ignore.mjs";

describe("Vercel ignored build step", () => {
  it("skips builds for documentation and phone-app changes only", () => {
    expect(shouldBuild(["docs/mobile/api-v1.md", "mobile/App.js", "README.md"])).toBe(false);
    expect(shouldBuild([".github/workflows/mobile-ci.yml"])).toBe(false);
  });

  it("builds whenever website code, content, schema or settings change", () => {
    for (const f of [
      "src/app/page.tsx",
      "data/questions/maths/grade6.json",
      "prisma/schema.prisma",
      "package.json",
      "vercel.json",
      "scripts/db/seed.ts",
      "next.config.ts",
    ]) {
      expect(shouldBuild(["docs/x.md", f])).toBe(true);
    }
  });

  it("treats Markdown inside src/ or data/ as relevant", () => {
    expect(isBuildIrrelevant("data/questions/README.md")).toBe(false);
    expect(isBuildIrrelevant("src/learning/notes.md")).toBe(false);
  });

  it("builds when there is nothing to compare", () => {
    expect(shouldBuild([])).toBe(true);
  });

  it("never builds the website from the phone app's branch, whatever changed", () => {
    expect(isNeverBuiltBranch("learners-mobile-development")).toBe(true);
    for (const b of ["integration", "main", "claude/hopeful-planck-40qwru", "", undefined]) {
      expect(isNeverBuiltBranch(b)).toBe(false);
    }
  });

  it("vercel.json switches off deployments from the phone branch, and keeps this skip rule", () => {
    const config = JSON.parse(readFileSync("vercel.json", "utf8"));
    expect(config.git.deploymentEnabled["learners-mobile-development"]).toBe(false);
    expect(config.ignoreCommand).toBe("node scripts/build/vercel-ignore.mjs");
  });

  it("never builds or deploys the isolated CRA branch or the WUI unified candidate", () => {
    const config = JSON.parse(readFileSync("vercel.json", "utf8"));
    for (const b of ["learners-cra5a-academic-calendar", "wraggies-unified-candidate"]) {
      expect(isNeverBuiltBranch(b)).toBe(true);
      expect(config.git.deploymentEnabled[b]).toBe(false);
    }
  });

  it("builds when only the database approval changes (so an approval takes effect)", () => {
    expect(shouldBuild(["deploy/database-approval.json"])).toBe(true);
  });
});
