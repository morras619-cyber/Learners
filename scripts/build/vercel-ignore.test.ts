import { describe, expect, it } from "vitest";
import { isBuildIrrelevant, shouldBuild } from "./vercel-ignore.mjs";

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
});
