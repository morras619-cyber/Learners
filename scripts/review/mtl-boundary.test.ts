import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * WUI5 (founder, 17 December 2026): one marking and learner-evidence system.
 * The Master Teaching Library is a review-only authoring library. No app code (web or
 * native) may import it, its fraction reader or its compiled lessons, so it can never become
 * a second marking or evidence path. Live marking stays in src/questions under the marking lock.
 */
const MTL = /master-teaching-library|mtl-fraction|mtl5b|consolidate\.cjs/;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (name === "node_modules" || name.startsWith(".")) return [];
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

describe("Master Teaching Library stays outside the app", () => {
  it("no web app or native app source refers to it", () => {
    const app = [...files("src"), ...files("mobile")].filter(
      (f) => /\.(ts|tsx|js|jsx|cjs|mjs|json)$/.test(f) && !/\.test\.[cm]?[jt]sx?$/.test(f),
    );
    expect(app.length).toBeGreaterThan(100);
    const hits = app.filter((f) => MTL.test(readFileSync(f, "utf8")));
    expect(hits).toEqual([]);
  });

  it("the library itself declares it is not a marking or evidence system", () => {
    const doc = readFileSync("docs/specs/master-teaching-library/mtl5b/MTL5B5.md", "utf8");
    expect(doc).toMatch(/not\*\* an app asset, production schema, backend API or marking system/);
    const lib = readFileSync("scripts/review/master-teaching-library.ts", "utf8");
    expect(lib).not.toMatch(/ei3-|first-day|prisma|@\/db|src\/questions/);
  });

  it("the MTL review harness never uses the recovered auto-chalk parser (WUI5c)", () => {
    // The parser's heuristics await teacher review. They must never run in MTL lessons,
    // predictions or assessments; the desk that uses them is limited to practice rounds.
    // WUI5d: the teaching prepare script copies the file only because the shared desk imports
    // it; the scene switches auto-chalk off, so no harness code ever calls it.
    const harness = files("review").filter((f) => /\.(js|cjs|mjs|patch|sh)$/.test(f));
    expect(harness.length).toBeGreaterThan(5);
    const hits = harness.filter(
      (f) =>
        f !== join("review", "teaching", "prepare.sh") &&
        /chalkExpression/.test(readFileSync(f, "utf8")),
    );
    expect(hits).toEqual([]);
    const scene = readFileSync("review/teaching/TeachingScene.js", "utf8");
    expect(scene).toMatch(/autoChalk=\{false\}/);
    const desk = readFileSync("mobile/practiceDesk.cjs", "utf8");
    expect(desk).toMatch(/const auto = maths \? chalkExpression/);
    expect(desk).toMatch(/\["round", "quick", "puzzle"\]\.includes\(view\.activity\)/);
  });

  it("the eleven-lesson teaching harness bundles renderer envelopes only (WUI5d)", () => {
    // prepare.sh copies these files into a temporary review project. None may read the
    // private library, the compiler or the maintainer-only walk and sweep tools.
    const prepare = readFileSync("review/teaching/prepare.sh", "utf8");
    const copied = /cp "\$here"\/\{([^}]+)\}/.exec(prepare)?.[1].split(",") ?? [];
    expect(copied).toEqual(expect.arrayContaining(["TeachingScene.js", "envelope.cjs"]));
    expect(copied).not.toContain("walks.cjs");
    expect(copied).not.toContain("sweep.cjs");
    for (const name of copied) {
      const text = readFileSync(join("review", "teaching", name), "utf8");
      expect(text, name).not.toMatch(MTL);
      expect(text, name).not.toMatch(/walks\.cjs|sweep\.cjs|compile\(/);
      // Only the validator names private keys, in the list of keys it refuses.
      if (name !== "envelope.cjs") expect(text, name).not.toMatch(/correctOptionId|onCorrect/);
      expect(text, name).not.toMatch(/require\(["'][./]*(docs|scripts|src)\//);
    }
    // The learner apps never import the review harness or its envelopes.
    const app = [...files("src"), ...files("mobile")].filter((f) =>
      /\.(ts|tsx|js|jsx|cjs|mjs)$/.test(f),
    );
    const hits = app.filter((f) =>
      /review\/teaching|mtl\.review-frame|mtl\.review-independent/.test(readFileSync(f, "utf8")),
    );
    expect(hits).toEqual([]);
  });
});
