/**
 * Guard for the known v4.3 defects (founder, Option A, 23 December 2026; open question 316,
 * 24 December 2026). The CI gate runs every check of the engine regression standard under v4.3,
 * in every scenario; a known defect is left out only in the scenarios where it fails, and only
 * for the children it fails for. This test makes sure the list and those exceptions cannot
 * quietly grow, shrink or lose their #51 release-blocker status, and that the known defects still
 * run, unchanged and for every child, in the known-defect file. It lives in the db project so CI
 * runs it.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  BAD_DAY_DEFECT_CHILDREN,
  checkTitles,
  DEFAULT_ENGINE,
  knownDefectChildren,
  PERSONAS,
  SCENARIOS,
  SEEDS,
  V43_BASELINE_CHECKS,
  V43_KNOWN_DEFECT_FILES,
  V43_KNOWN_DEFECT_NAMES,
  V43_KNOWN_DEFECTS,
  LERATO_B_CLAIMS,
} from "./standard";

const here = path.dirname(new URL(import.meta.url).pathname);
const source = (file: string) => readFileSync(path.join(here, file), "utf8");
const root = path.resolve(here, "../../..");

/** Every check of the standard (round 4, F6; the FD-0072 check added in round 5): deleting or renaming any one fails the guard. */
// The FD-0067 3b and memory checks were corrected after ChatGPT's review (#51 comment
// 8031223811, founder approval of open questions 323 and 324, 24 December 2026): they now gate
// CI in every scenario, and are no longer known defects. Their history stays in git.
const ALL_CHECKS = [
  "runs v4.3 for every new journey",
  "every journey's mix-up is one the child really shows; a skill gap is never recorded as a mix-up",
  "no answer before answering, and no refused step (the driver checks every screen)",
  "the earlier idea is taught first (Lerato: equivalent fractions before more adding, then adding works)",
  "no grown-up is called in before the earlier idea is taught, checked, and the original skill reassessed (FD-0067 3a)",
  "a mix-up journey with no earlier-skill gap gets targeted teaching and a meaningful reassessment of the main skill alone before any grown-up is called in (FD-0072)",
  "right answers only on an earlier skill never lift the bad-day stop (FD-0067 3b)",
  "the bad-day stop holds: never practice again straight after one with nothing right; one practice a day",
  "after a grown-up is called in, the skill rests 14 days, whatever the journey type",
  "no automatic restart of the same unsuccessful cycle after the rest",
  "the parent's heads-up comes before, and separately from, every request for a grown-up",
  "Sipho: no grown-up is called in, and he can do it alone by the end",
  "success on the earlier, easier skill never counts as improvement in the target skill (FD-0067 3b)",
  "supported or helped answers never become independent evidence (FD-0067 point 8)",
  "memory checks follow the approved schedule from each 'can do it alone' (day 7; day 21 only after a passed first; catch-ups never memory), never with a scene",
];

describe("the known v4.3 defects (mandatory #51 release blockers)", () => {
  it("are exactly these five confirmed checks, each failing only where and for whom it was found", () => {
    expect(DEFAULT_ENGINE).toBe("v4.3");
    // The seeds were fixed before any run and are never swapped for a passing one.
    expect([...SEEDS]).toEqual([20270301, 20270302, 20270303]);
    // Where Lerato-B makes her claim under v4.3 (OQ316 closeout, B1): an observed fact, pinned
    // here so any edit to it is a guard change in review.
    expect(LERATO_B_CLAIMS).toEqual({
      "20270301 asc": true,
      "20270301 desc": true,
      "20270302 asc": false,
      "20270302 desc": false,
      "20270303 asc": false,
      "20270303 desc": false,
    });
    expect([...SCENARIOS]).toEqual([
      "20270301 asc",
      "20270301 desc",
      "20270302 asc",
      "20270302 desc",
      "20270303 asc",
      "20270303 desc",
    ]);
    const all3 = ["Marike", "Thando", "Lerato-B"];
    const lb = ["Lerato-B"];
    expect(
      V43_KNOWN_DEFECTS.map((d) => ({ name: d.name, verdict: d.verdict, fails: d.fails })),
    ).toEqual([
      {
        name: "no grown-up is called in before the earlier idea is taught, checked, and the original skill reassessed (FD-0067 3a)",
        verdict: "confirmed",
        fails: {
          "20270302 asc": lb,
          "20270302 desc": lb,
          "20270303 asc": lb,
          "20270303 desc": lb,
        },
      },
      {
        name: "the bad-day stop holds: never practice again straight after one with nothing right; one practice a day",
        verdict: "confirmed",
        fails: { "20270301 desc": lb, "20270302 desc": lb, "20270303 desc": lb },
      },
      {
        name: "after a grown-up is called in, the skill rests 14 days, whatever the journey type",
        verdict: "confirmed",
        fails: {
          "20270301 asc": lb,
          "20270301 desc": lb,
          "20270303 asc": lb,
          "20270303 desc": lb,
        },
      },
      {
        name: "no automatic restart of the same unsuccessful cycle after the rest",
        verdict: "confirmed",
        fails: Object.fromEntries(SCENARIOS.map((s) => [s, all3])),
      },
      {
        name: "the parent's heads-up comes before, and separately from, every request for a grown-up",
        verdict: "confirmed",
        fails: {
          "20270302 asc": lb,
          "20270302 desc": lb,
          "20270303 asc": lb,
          "20270303 desc": lb,
        },
      },
    ]);
    // Every listed child is a real child of the run, and no exception covers every child.
    const names = PERSONAS.map((p) => p.name);
    for (const d of V43_KNOWN_DEFECTS)
      for (const s of SCENARIOS) {
        const kids = knownDefectChildren(d.name, s);
        for (const k of kids) expect(names).toContain(k);
        expect(kids.length).toBeLessThan(names.length);
      }
  });

  it("the standard has exactly these 15 checks, and the gate adds the four v4.3 baseline checks", () => {
    expect(checkTitles(DEFAULT_ENGINE)).toEqual(ALL_CHECKS);
    expect([...V43_BASELINE_CHECKS]).toEqual([
      "v4.3 baseline: Marike and Thando each get a heads-up before their first request for a grown-up",
      "v4.3 baseline: at most one practice a day, for every child",
      "v4.3 baseline: every child whose evidence shows a missing earlier idea gets a look-back",
      "v4.3 baseline: at most one practice with nothing right, for every child except Lerato-B in the descending order (where her bad-day stop, a known defect, fails)",
    ]);
    // The one exclusion (round 5, N2; closeout F6): Lerato-B, and only in the descending order,
    // where the bad-day known defect fails for her.
    expect(BAD_DAY_DEFECT_CHILDREN).toEqual({ asc: [], desc: ["Lerato-B"] });
  });

  it("each carries its #51 reference and the words 'mandatory #51 release blocker'", () => {
    for (const d of V43_KNOWN_DEFECTS) {
      expect(d.issue).toBe("#51");
      expect(d.note).toContain("mandatory #51 release blocker");
    }
  });

  it("each is a real check of the standard", () => {
    const all = checkTitles(DEFAULT_ENGINE);
    for (const name of V43_KNOWN_DEFECT_NAMES) expect(all).toContain(name);
    expect(knownDefectChildren("runs v4.3 for every new journey", "20270301 asc")).toEqual([]);
  });

  it("the known-defect file runs the known defects unchanged, and the gate runs every check", () => {
    const knownFile = source("default-known-defects.engine-regression.test.ts");
    expect(knownFile).toContain('engineStandardSuite(DEFAULT_ENGINE, { knownDefects: "known" });');
    const gateFile = source("default.db.test.ts");
    expect(gateFile).toContain(
      'engineStandardSuite(DEFAULT_ENGINE, { knownDefects: "gate", baseline: true });',
    );
    // No other way into the suite in either file (no second call with a different selection).
    expect(knownFile.match(/engineStandardSuite\(/g)).toHaveLength(1);
    expect(gateFile.match(/engineStandardSuite\(/g)).toHaveLength(1);
    // The gate names no check to leave out.
    expect(gateFile).not.toMatch(/except:|only:/);
  });

  it("the known-defect file is picked up by the engine-regression project, the gate by the db project", () => {
    const config = readFileSync(path.join(root, "vitest.config.mts"), "utf8");
    const include = (name: string) => {
      const block = new RegExp(`name: "${name}",\\s*include: \\[([^\\]]*)\\]`).exec(config);
      expect(block, `no include for the ${name} project`).not.toBeNull();
      return [...block![1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    };
    const rel = (file: string) => path.relative(root, path.join(here, file));
    const matches = (file: string, globs: string[]) =>
      globs.some((g) => path.matchesGlob(rel(file), g));
    expect(
      matches("default-known-defects.engine-regression.test.ts", include("engine-regression")),
    ).toBe(true);
    expect(matches("default-known-defects.engine-regression.test.ts", include("db"))).toBe(false);
    expect(matches("default.db.test.ts", include("db"))).toBe(true);
    expect(matches("known-defects-guard.db.test.ts", include("db"))).toBe(true);
  });

  it("the fifth release blocker (FD-0073): the earlier-skill bad-day test, outside the db project", () => {
    const config = readFileSync(path.join(root, "vitest.config.mts"), "utf8");
    const include = (name: string) => {
      const block = new RegExp(`name: "${name}",\\s*include: \\[([^\\]]*)\\]`).exec(config);
      expect(block, `no include for the ${name} project`).not.toBeNull();
      return [...block![1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    };
    expect(V43_KNOWN_DEFECT_FILES).toHaveLength(1);
    const [blocker] = V43_KNOWN_DEFECT_FILES;
    expect(blocker.file).toBe(
      "src/learning/engine/bad-day-earlier-skill.engine-regression.test.ts",
    );
    expect(blocker.issue).toBe("#51");
    expect(blocker.note).toContain("mandatory #51 release blocker");
    // The file exists, the engine-regression project picks it up, the db project does not.
    expect(existsSync(path.join(root, blocker.file))).toBe(true);
    expect(include("engine-regression").some((g) => path.matchesGlob(blocker.file, g))).toBe(true);
    expect(include("db").some((g) => path.matchesGlob(blocker.file, g))).toBe(false);
    // Its tests, pinned: both tie orders of the one check.
    expect([...blocker.tests]).toEqual([
      "FD-0072 A, engine v4.3 (the default), drafts off, ties asc > right answers on the earlier skill alone never lift the bad-day stop on the main skill",
      "FD-0072 A, engine v4.3 (the default), drafts off, ties desc > right answers on the earlier skill alone never lift the bad-day stop on the main skill",
    ]);
    const text = readFileSync(path.join(root, blocker.file), "utf8");
    expect(text).toContain("for (const order of ORDERS)");
    expect(text).toContain(
      "describe(`FD-0072 A, engine v4.3 (the default), drafts off, ties ${order}`",
    );
    expect(text).toContain(
      'it("right answers on the earlier skill alone never lift the bad-day stop on the main skill"',
    );
    expect(text.match(/\bit\(/g)).toHaveLength(1);
    expect(text).toContain(
      "control: no practice offered even after a right answer on the main skill",
    );
    // No db-project file runs it (none imports or names it), and its old db name is gone.
    expect(
      existsSync(path.join(root, "src/learning/engine/bad-day-earlier-skill.db.test.ts")),
    ).toBe(false);
    const dbFiles = (readdirSync(path.join(root, "src"), { recursive: true }) as string[])
      .map((f) => path.join("src", f))
      .filter((f) => include("db").some((g) => path.matchesGlob(f, g)));
    expect(dbFiles.length).toBeGreaterThan(0);
    const runners = dbFiles.filter(
      (f) =>
        f !== path.relative(root, path.join(here, "known-defects-guard.db.test.ts")) &&
        readFileSync(path.join(root, f), "utf8").includes("bad-day-earlier-skill"),
    );
    expect(runners).toEqual([]);
  });
});
