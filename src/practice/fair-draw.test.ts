import { globSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { seedSourceFiles } from "../../scripts/db/content-fingerprint";
import "./fair-draw";
import { questionAtLevel } from "./levels";
import { seededRng } from "./numbers";
import { digitStandsOnce } from "./one-true";
import { BEST_NAME_MEANT } from "./true-choices";
import { SETTINGS, unfairDraws } from "./true-draws";

/** Other numbers on every run; put the number in LIKE_SEED to see a fault again. */
const seed = Number(process.env.LIKE_SEED ?? Math.floor(Math.random() * 1e9));

it(`offers exactly one true choice (LIKE_SEED=${seed})`, () => {
  const { out, judged } = unfairDraws(25, seed);
  const faults = out
    .filter((x) => !BEST_NAME_MEANT.includes(x.key))
    .map((x) => `${x.key}: ${x.q.prompt} true: ${x.found.join(" | ")}`);
  expect(faults).toEqual([]);
  // The kinds with an answer that can be worked out from the question are all looked at.
  expect(judged.size).toBeGreaterThanOrEqual(28);
}, 60_000);

it("a wider name is never offered beside the name of a shape", () => {
  const { out } = unfairDraws(25, seed, ["name-shape"]);
  for (const { q, m, found } of out) {
    const names = m.mq.shapeName;
    expect(found).not.toContain(names.irregularQuadrilateral);
    expect(found).not.toContain(names.parallelogram === q.answer ? "" : names.parallelogram);
  }
});

it("the same start gives the same question, and a stuck source of numbers still ends", () => {
  const { params } = SETTINGS.find((s) => s.templateKey === "decimal-place-value")!;
  const draw = (s: number) => questionAtLevel("decimal-place-value", params, 3, seededRng(s));
  for (let s = 1; s < 60; s++) expect(draw(s)).toEqual(draw(s));
  for (const level of [1, 2, 3] as const) {
    const q = questionAtLevel("decimal-place-value", params, level, () => 0.5);
    expect(digitStandsOnce(q.prompt)).toBe(true);
  }
});

/** The functions that make a question, or a round of them. */
const MAKERS =
  "startPractice|createSession|submitAnswer|submitHelp|boardHelp|tutorExample|templateVariant|" +
  "questionAtLevel|generateQuestion|startQuick|startMemory|startMastery|startPuzzles";

it("every file that makes questions loads fair-draw.ts, and the content version does not", async () => {
  const seedFiles = await seedSourceFiles(process.cwd());
  expect(seedFiles).not.toContain("src/practice/fair-draw.ts");
  expect(seedFiles).toContain("src/practice/session.ts");
  const bare = globSync("src/**/*.{ts,tsx}")
    .filter((f) => !/\.test\.tsx?$|generated/.test(f) && !seedFiles.includes(f))
    .filter((f) => {
      const text = readFileSync(f, "utf8");
      const imports = [...text.matchAll(/import \{([^}]*)\} from "([^"]+)"/g)].filter(([, , p]) =>
        /(practice|\.)\/(session|activities|levels|templates)$/.test(p),
      );
      return (
        imports.some(([, names]) => new RegExp(`\\b(${MAKERS})\\b`).test(names)) &&
        !/import "(@\/practice|\.)\/fair-draw"/.test(text)
      );
    });
  // The control's own drawer, and the check of the journey files (a tool, never in the app).
  expect(bare.sort()).toEqual(["src/learning/journeys/validate.ts", "src/practice/true-draws.ts"]);
}, 30_000);
