import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { isLightChange, isLightPath } from "./ci-scope.mjs";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (name === "node_modules" || name === "generated") return [];
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

describe("CI scope: only documentation and graphics nothing tests read are light", () => {
  it("documentation and pictures are light", () => {
    for (const f of [
      "docs/integration/wui1-reconciliation-audit.md",
      "docs/specs/cra5e3/a2-database-changes.md",
      "design/reading-drama/scene.png",
      "mobile/assets/mascots/lion-happy.png",
      "README.md",
      ".github/test-environment-request",
    ])
      expect(isLightPath(f), f).toBe(true);
  });

  it("code, content, schema, workflows, settings and tested documents are full", () => {
    for (const f of [
      "src/lib/config.ts",
      "data/questions/afrfal/grade7.json",
      "data/questions/README.md",
      "prisma/schema.prisma",
      "prisma/migrations/x/migration.sql",
      ".github/workflows/ci.yml",
      ".github/workflows/test-environment.yml",
      "package.json",
      "package-lock.json",
      "vercel.json",
      "public/icon.png",
      "src/app/fonts/x.woff2",
      "mobile/App.js",
      "mobile/assets/mascots/inventory.json",
      "mobile/assets/mascots/poses/lion/welcoming.webp",
      ".claude/agents/content-auditor.md",
      "docs/review/fractions-loop-content.md",
      "docs/sources/KABV_IF_Wiskunde_Gr4-6_2011.pdf",
      "docs/standards/educational-standards.md",
      "docs/specs/master-teaching-library/fractions.json",
      "deploy/database-approval.json",
    ])
      expect(isLightPath(f), f).toBe(false);
  });

  it("a mixed change, or no change at all, runs the full CI", () => {
    expect(isLightChange(["docs/a.md", "src/lib/config.ts"])).toBe(false);
    expect(isLightChange([])).toBe(false);
  });

  it("every docs/ or design/ path that app code or tests read is classed full", () => {
    // App code (src/) and every test file. Report scripts that only WRITE into docs/ are not
    // included; comment lines are skipped. Fixture lists of example paths are excluded by name.
    const fixtures = ["ci-scope.test.ts", "vercel-ignore.test.ts", "evidence-path.test.ts"];
    const sources = [
      ...files("src").filter((f) => /\.(ts|tsx|mjs|cjs|js)$/.test(f)),
      ...files("scripts").filter((f) => /\.test\.(ts|mjs|cjs)$/.test(f)),
      ...files("e2e").filter((f) => /\.ts$/.test(f)),
    ].filter((f) => !fixtures.some((x) => f.endsWith(x)));
    const read = new Set<string>();
    for (const f of sources) {
      const code = readFileSync(f, "utf8")
        .split("\n")
        .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))
        .join("\n");
      for (const m of code.matchAll(/["'`](?:\.\.\/)*((?:docs|design)\/[^"'`$\s]*)/g))
        read.add(m[1]);
    }
    expect(read.size).toBeGreaterThan(0);
    for (const p of read) {
      // A folder or file prefix that is read: any file under it must be full.
      const probe = /\.[a-z0-9]+$/i.test(p) ? p : `${p.replace(/\/$/, "")}/probe.md`;
      expect(isLightPath(probe), `${p} is read by code or tests`).toBe(false);
    }
  });
});
