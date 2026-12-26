import { existsSync, globSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { seedSourceFiles } from "../../scripts/db/content-fingerprint";
import { tapItem } from "@/exams/practice-test";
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

/** What a file loads itself, and everything that those files load. */
function loads(file: string, seen = new Map<string, string[]>()): Set<string> {
  const of = (f: string) => {
    if (!seen.has(f)) {
      const text = readFileSync(f, "utf8");
      const paths = [
        ...[...text.matchAll(/(?:import|export)\s+(type\s)?[^;"]*?from\s+"([^"]+)"/g)].flatMap(
          ([, type, p]) => (type ? [] : [p]),
        ),
        ...[...text.matchAll(/import\(?\s*"([^"]+)"/g)].map(([, p]) => p),
      ];
      seen.set(
        f,
        paths.flatMap((p) => {
          const base = p.startsWith("@/")
            ? `src/${p.slice(2)}`
            : p.startsWith(".")
              ? join(dirname(f), p)
              : null;
          const found = [".ts", ".tsx", "/index.ts"].map((e) => base + e).find(existsSync);
          return base && found && !found.includes("generated") ? [found] : [];
        }),
      );
    }
    return seen.get(f)!;
  };
  const all = new Set([file]);
  for (const f of all) for (const x of of(f)) all.add(x);
  return all;
}

it("every page, action and route with the templates behind it has the fair draws and KABV words", () => {
  const seen = new Map<string, string[]>();
  let reached = 0;
  const bare = globSync("src/app/**/{page,route,actions,layout}.{ts,tsx}").filter((f) => {
    const all = loads(f, seen);
    if (!all.has("src/practice/templates.ts")) return false;
    reached++;
    return !all.has("src/practice/fair-draw.ts");
  });
  // Practice tests and exams did not: they are made in a file of the content version.
  expect(bare).toEqual([]);
  expect(reached).toBeGreaterThan(80);
}, 60_000);

it("a question of a practice test has the KABV words too", () => {
  const ask = (templateKey: string, params: object) =>
    Array.from({ length: 12 }, (_, i) => {
      const stored = { id: "q", objectiveId: "o", source: "template", authoredKey: null };
      const item = tapItem(
        { ...stored, templateKey, params: params as never, content: null },
        "t",
        "af",
        seededRng(i + 1),
      );
      return JSON.stringify(item);
    }).join("\n");
  const of = (key: string) => SETTINGS.find((s) => s.templateKey === key)!.params as object;
  expect(ask("lcm-hcf", of("lcm-hcf"))).toContain("(GGD)");
  expect(ask("lcm-hcf", of("lcm-hcf"))).not.toMatch(/GGF|gemene faktor/);
  expect(ask("table-rule", of("table-rule"))).toContain("Inset");
  expect(ask("table-rule", of("table-rule"))).not.toContain("Invoer");
});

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
