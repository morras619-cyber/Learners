import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  eligible,
  hierarchyProblems,
  readTaxonomyR2,
  skillMapRequires,
  TAXONOMY_R2_FILE,
} from "./taxonomy";

const t = readTaxonomyR2();

describe("MIF2 r2 taxonomy: the hierarchy", () => {
  it("every level is defined once and every reference resolves", () => {
    expect(hierarchyProblems(t)).toEqual([]);
  });

  it("keeps several manifestations under one underlying difficulty instead of duplicating IDs", () => {
    const u = t.underlying.find((x) => x.id === "U-WHOLE-NUMBER-RULES")!;
    expect(u.manifestations).toEqual(["DEC-001", "DEC-002", "OP-001"]);
    // one ID across grades: EQ-001 covers Grades 1-7 once, not per grade
    expect(t.manifestations.filter((m) => m.id.startsWith("EQ-")).map((m) => m.id)).toEqual([
      "EQ-001",
      "EQ-002",
    ]);
  });

  it("detects a duplicated manifestation and an orphan error code", () => {
    const bad = structuredClone(t);
    bad.errorPatterns.push({ ...bad.errorPatterns[0], code: "EQ_ORPHAN_CODE", of: "NOPE-001" });
    bad.underlying[0].manifestations.push("PV-001");
    const problems = hierarchyProblems(bad).join(" | ");
    expect(problems).toContain("EQ_ORPHAN_CODE: owner NOPE-001 unknown");
    expect(problems).toContain("U-EQUALITY: lists PV-001");
  });

  it("prerequisites are never rivals", () => {
    for (const m of t.manifestations)
      for (const p of m.prerequisites) expect(m.rivals.map((r) => r.id)).not.toContain(p.id);
  });
});

describe("MIF2 r2 taxonomy: prerequisites follow the MIF1 skill map", () => {
  const requires = skillMapRequires();
  it("every prerequisite link has a path in the skill map, step by step", () => {
    for (const m of t.manifestations)
      for (const p of m.prerequisites) {
        const path = p.skillMapPath;
        expect(path, `${m.id} -> ${p.id}`).not.toBeNull();
        const pre = t.manifestations.find((x) => x.id === p.id)!;
        expect(m.objectives).toContain(path![0]);
        expect(pre.objectives).toContain(path![path!.length - 1]);
        for (let i = 0; i + 1 < path!.length; i++)
          expect(
            requires.get(path![i])?.has(path![i + 1]),
            `${path![i]} requires ${path![i + 1]}`,
          ).toBe(true);
      }
  });
});

describe("MIF2 r2 taxonomy: diagnostic question integrity", () => {
  it("no question is eligible for live use: none has passed teacher review", () => {
    expect(t.probes.filter((p) => eligible(p, "live"))).toEqual([]);
  });

  it("incomplete or defective questions are quarantined", () => {
    const q = t.probes
      .filter((p) => p.quarantined)
      .map((p) => p.id)
      .sort();
    expect(q).toEqual(["cnt-how-many-after", "meas-paper-clips", "pv-blocks", "pv-ten-more"]);
    for (const id of q)
      expect(
        eligible(
          t.probes.find((p) => p.id === id)!,
          "simulation",
        ),
      ).toBe(false);
  });

  it("a usable tap question must list its choices, with exactly one right (content audit of r2)", () => {
    const bad = structuredClone(t);
    const tap = bad.probes.find((p) => p.id === "dec-pair-longer-smaller")!;
    delete tap.options;
    expect(hierarchyProblems(bad).join(" | ")).toContain(
      "dec-pair-longer-smaller: tap probe without its choices",
    );
    tap.options = [
      { value: "0,5", code: "correct" },
      { value: "0,25", code: "correct" },
    ];
    expect(hierarchyProblems(bad).join(" | ")).toContain("needs exactly one right choice");
  });

  it("a failed check makes a question ineligible even in simulation", () => {
    const p = structuredClone(t.probes[0]);
    p.validation.mathematicalAccuracy.status = "failed";
    expect(eligible(p, "simulation")).toBe(false);
  });

  it("every question has a full validation record (the five checks of the standard)", () => {
    for (const p of t.probes)
      expect(Object.keys(p.validation).sort()).toEqual(
        [
          "bilingualEquivalence",
          "curriculumSuitability",
          "developmentalAppropriateness",
          "diagnosticDiscrimination",
          "mathematicalAccuracy",
        ].sort(),
      );
  });

  it("the taxonomy names no medical or psychological condition as a difficulty", () => {
    const text = readFileSync(TAXONOMY_R2_FILE, "utf8")
      .replace(/"doNotInfer": "[^"]*"/g, "")
      .replace(/"(citation|findingsRead|limitations|supports)": "[^"]*"/g, "");
    expect(text).not.toMatch(/dyscalculia|dyslexia|adhd|disorder|lazy|careless/i);
  });
});

describe("MIF2 r2 stays inactive", () => {
  it("no app code imports the difficulty readers", () => {
    const hits: string[] = [];
    const walk = (dir: string) => {
      for (const f of readdirSync(dir)) {
        const p = join(dir, f);
        if (statSync(p).isDirectory()) {
          if (p !== join("src", "teaching", "difficulty")) walk(p);
        } else if (/\.(ts|tsx)$/.test(f) && readFileSync(p, "utf8").includes("teaching/difficulty"))
          hits.push(p);
      }
    };
    walk("src");
    expect(hits).toEqual([]);
  });
});
