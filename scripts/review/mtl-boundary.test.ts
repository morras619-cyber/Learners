import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * WUI5 (founder, 17 December 2026): one marking and learner-evidence system.
 * The Master Teaching Library is an authoring library. No app code (web or native) may import
 * it, its fraction reader or its compiler, so it can never become a second marking or evidence
 * path. Live marking stays in src/questions under the marking lock.
 *
 * Trusted server delivery (founder, 19 December 2026): the approved scenes may now reach
 * children, but only through the server. The build script turns the library's own renderer
 * projections into src/teaching/scene-library.json; only src/teaching/scenes.ts (server code)
 * reads it, only the teaching sitting uses that, and the phone gets one frame at a time from
 * the journey scene route. The phone keeps a byte-identical copy of the approved renderer and
 * nothing else: no scenes, routes, answers, walks or sweeps.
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
      // Only the validator (and its MIF3.2 D1 draft copy) names private keys, in the list of
      // keys it refuses.
      if (!["envelope.cjs", "d1Envelope.cjs"].includes(name))
        expect(text, name).not.toMatch(/correctOptionId|onCorrect/);
      expect(text, name).not.toMatch(/require\(["'][./]*(docs|scripts|src)\//);
    }
    // The learner apps never import the review harness. Its envelope names appear only in the
    // server's scene library and in the phone's byte-identical renderer copy.
    const app = [...files("src"), ...files("mobile")].filter(
      (f) => /\.(ts|tsx|js|jsx|cjs|mjs|json)$/.test(f) && !TEST.test(f),
    );
    const hits = app.filter(
      (f) =>
        f !== LIBRARY &&
        !f.startsWith(join("mobile", "teaching") + "/") &&
        /review\/teaching|mtl\.review-frame|mtl\.review-independent/.test(readFileSync(f, "utf8")),
    );
    expect(hits).toEqual([]);
  });
});

const TEST = /\.test\.[cm]?[jt]sx?$/;
const LIBRARY = join("src", "teaching", "scene-library.json");
const RENDERER = [
  "TeachingScene.js",
  "Models.js",
  "envelope.cjs",
  "transitions.cjs",
  "layout.cjs",
  "inputs.cjs",
];
const LINKS: Record<string, string> = {
  "PracticeDesk.js": 'export { default } from "../PracticeDesk";',
  "BuddyPortrait.js": 'export { default } from "../BuddyPortrait";',
  "brandTheme.js": 'export * from "../brandTheme";',
  "LearningMotion.js": 'export * from "../LearningMotion";',
};
const code = (f: string) => readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");

describe("trusted server delivery of the teaching scenes (19 December 2026)", () => {
  const src = files("src").filter((f) => /\.(ts|tsx)$/.test(f) && !TEST.test(f));

  it("only the server scene module reads the scene library", () => {
    const readers = src.filter((f) => /scene-library(\.json)?["']/.test(code(f)));
    expect(readers).toEqual([join("src", "teaching", "scenes.ts")]);
  });

  it("only the teaching sitting uses the scene module", () => {
    const users = src.filter((f) => /["']@\/teaching\/scenes["']|["']\.\/scenes["']/.test(code(f)));
    expect(users).toEqual([join("src", "learning", "engine", "sitting.ts")]);
    // No browser component reaches the sitting, the scenes or the library.
    const client = src.filter((f) => /^["']use client["']/m.test(readFileSync(f, "utf8")));
    expect(client.length).toBeGreaterThan(10);
    for (const f of client)
      expect(code(f), f).not.toMatch(/engine\/sitting|teaching\/scenes|scene-library/);
  });

  it("the library holds renderer frames only: no independent tasks, answers in routes only", () => {
    const lib = JSON.parse(readFileSync(LIBRARY, "utf8"));
    expect(lib.lessons).toHaveLength(11);
    const text = JSON.stringify(lib.lessons.map((l: { frames: object }) => l.frames));
    expect(text).not.toMatch(/mtl\.review-independent|"independent"\s*:/);
    for (const lesson of lib.lessons)
      for (const frame of Object.values(lesson.frames) as { en: object; af: object }[])
        for (const shown of [frame.en, frame.af])
          expect(JSON.stringify(shown)).not.toMatch(
            /"(correctOptionId|onCorrect|onOther|answer|solution|route|next)":/,
          );
  });

  it("the phone has the approved renderer byte for byte, and nothing else of the library", () => {
    const here = join("mobile", "teaching");
    const names = readdirSync(here).sort();
    expect(names).toEqual([...RENDERER, ...Object.keys(LINKS)].sort());
    for (const name of RENDERER)
      expect(readFileSync(join(here, name), "utf8"), name).toBe(
        readFileSync(join("review", "teaching", name), "utf8"),
      );
    for (const [name, line] of Object.entries(LINKS))
      expect(code(join(here, name)).trim(), name).toBe(line);
    const phone = files("mobile").filter(
      (f) => /\.(js|jsx|cjs|mjs|json)$/.test(f) && !TEST.test(f),
    );
    for (const f of phone) {
      if (f.startsWith(here + "/")) continue;
      const text = readFileSync(f, "utf8");
      expect(text, f).not.toMatch(
        /walks\.(cjs|json)|sweep\.cjs|scene-library|correctOptionId|onCorrect/,
      );
    }
  });
});
