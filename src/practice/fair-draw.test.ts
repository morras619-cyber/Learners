import { globSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { seedSourceFiles } from "../../scripts/db/content-fingerprint";
import "./fair-draw";
import { questionAtLevel } from "./levels";
import { seededRng } from "./numbers";
import { digitStandsOnce, NAME_KINDS } from "./one-true";
import { choiceDraws, SETTINGS, unfairDraws } from "./true-draws";

/** Other numbers on every run; put the number in LIKE_SEED to see a fault again. */
const seed = Number(process.env.LIKE_SEED ?? Math.floor(Math.random() * 1e9));

it(`offers exactly one true choice (LIKE_SEED=${seed})`, () => {
  // Names have many settings and few faults: more of them.
  const { out, judged } = unfairDraws(25, seed);
  out.push(...unfairDraws(80, seed, [...NAME_KINDS]).out);
  const faults = out.map((x) => `${x.key}: ${x.q.prompt} true: ${x.found.join(" | ")}`);
  expect(faults).toEqual([]);
  // The kinds with an answer that can be worked out from the question are all looked at.
  expect(judged.size).toBeGreaterThanOrEqual(28);
}, 60_000);

it("a false name takes the place of a second true one", () => {
  const seen = new Set<string>();
  for (const { key, q, m } of choiceDraws(60, seed, [
    "name-shape",
    "name-solid",
    "triangle-type",
  ])) {
    if (q.type !== "multiple_choice") continue;
    const { shapeName: s, solidName: d } = m.mq;
    const never: Record<string, string[]> = {
      [s.square]: [s.rectangle, s.rhombus, s.kite, s.parallelogram, s.irregularQuadrilateral],
      [s.rhombus]: [s.kite, s.parallelogram, s.irregularQuadrilateral],
      [d.cube]: [d.rectangularPrism],
      [s.equilateralTriangle]: [s.isoscelesTriangle],
    };
    for (const name of never[q.answer] ?? [])
      expect(q.choices, `${key} ${q.answer}`).not.toContain(name);
    if (q.answer === s.equilateralTriangle) expect(q.choices).toContain(s.rightTriangle);
    // The contrast children must learn stays, where the second name is false.
    if (q.answer === s.rectangle && q.choices.includes(s.square))
      seen.add("square for a rectangle");
    if (q.answer === d.rectangularPrism && q.choices.includes(d.cube)) seen.add("cube for a prism");
    if (q.answer === s.isoscelesTriangle && q.choices.includes(s.equilateralTriangle))
      seen.add("equilateral for isosceles");
  }
  expect(seen.size).toBe(3);
}, 60_000);

it("right-angled does not point at three equal sides, and is never true where it is offered", () => {
  const offered = new Map<string, number[]>();
  for (const { q, m } of choiceDraws(200, seed, ["triangle-type"])) {
    if (q.type !== "multiple_choice" || /°/.test(q.prompt)) continue;
    const s = m.mq.shapeName;
    const kind = Object.keys(s).find((k) => s[k as keyof typeof s] === q.answer)!;
    const has = q.choices.includes(s.rightTriangle);
    offered.set(kind, [...(offered.get(kind) ?? []), has ? 1 : 0]);
    expect(new Set(q.choices).size, q.prompt).toBe(3);
    const [a, b, c] = (q.prompt.match(/\d+/g) ?? []).map(Number).sort((x, y) => x - y);
    if (has) expect(a * a + b * b, q.prompt).not.toBe(c * c);
  }
  const share = (kind: string) => {
    const all = offered.get(kind)!;
    return all.reduce((x, y) => x + y, 0) / all.length;
  };
  expect(share("equilateralTriangle")).toBe(1);
  expect(share("isoscelesTriangle")).toBeGreaterThan(0.3);
  expect(share("isoscelesTriangle")).toBeLessThan(0.7);
  expect(share("scaleneTriangle")).toBe(0);
}, 60_000);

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
