/**
 * MIF1: the maths skill and prerequisite map and the difficulty registry.
 *  - the committed map is exactly what the builder makes from the existing data (never hand-edited);
 *  - every ATP maths objective (Grades 1-7) is in it once, word for word, with its page;
 *  - every link points at real records, points backwards in the curriculum, has no cycle, and
 *    carries its source and a "not teacher-reviewed" label;
 *  - the difficulty registry holds exactly the MTL fraction difficulties and accounts for every
 *    existing mix-up code; nothing in it is approved.
 */
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import {
  buildMathsSkillMap,
  findCycles,
  MAP_FILE,
  mapProblems,
  readDiagnostics,
  readDifficultyRegistry,
  registryProblems,
  type MathsSkillMap,
} from "./maths-skill-map";

const MTL = JSON.parse(
  readFileSync("docs/specs/master-teaching-library/fractions.json", "utf8"),
) as {
  entries: { id: string; title: { en: string; af: string }; skills: string[]; lessonId: string }[];
};

let built: MathsSkillMap;
beforeAll(async () => {
  built = await buildMathsSkillMap();
}, 60_000);

describe("maths skill map (MIF1)", () => {
  it("the committed file is exactly what the builder makes", () => {
    const committed = JSON.parse(readFileSync(MAP_FILE, "utf8"));
    expect(committed).toEqual(JSON.parse(JSON.stringify(built)));
  });

  it("passes every check", () => {
    expect(mapProblems(built)).toEqual([]);
  });

  it("holds all 1,037 ATP maths objectives, Grades 1-7, each once with a page", () => {
    expect(built.objectives).toHaveLength(1037);
    expect(new Set(built.objectives.map((o) => o.code)).size).toBe(1037);
    expect(built.grades.map((g) => g.grade)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(built.objectives.every((o) => o.page > 0 && o.text.length > 0)).toBe(true);
  });

  it("keeps every ATP prior-knowledge statement and reviews each one", () => {
    const statements = built.topics.reduce((n, t) => n + t.priorKnowledge.length, 0);
    expect(statements).toBe(built.summary.priorKnowledgeStatements);
    expect(built.summary.priorKnowledgeMatched + built.summary.priorKnowledgeUnmatched).toBe(
      statements,
    );
    for (const u of built.unmatchedPriorKnowledge) expect(u.reason.length).toBeGreaterThan(2);
  });

  it("no link claims teacher approval", () => {
    for (const l of built.links) expect(l.verification).toMatch(/not-teacher-reviewed$/);
    expect(built.status).toBe("draft");
  });

  it("joins the fraction skills and difficulty IDs, and keeps the inactive CRA6 pilot out", () => {
    expect(JSON.stringify(built)).not.toMatch(/learningSkill|fractions-pilot/);
    const g6compare = built.objectives.find((o) => o.code === "G6-T2-05-01")!;
    expect(g6compare.diagnosticSkills).toContain("FR6-COMPARE");
    expect(g6compare.difficultyIds).toContain("FR-003");
  });

  it("refuses links that point forwards, at nothing, or round in a circle", () => {
    const bad: MathsSkillMap = JSON.parse(JSON.stringify(built));
    bad.links.push({
      kind: "atp-prior-knowledge",
      topicCode: "G4-T1-01",
      priorIndex: 0,
      requires: "G7-T1-01-01",
      fit: "part",
      why: "test only",
      verification: "ai-proposed-not-teacher-reviewed",
    });
    bad.links.push({
      kind: "atp-prior-knowledge",
      topicCode: "G4-T1-01",
      priorIndex: 0,
      requires: "G3-T9-99-99",
      fit: "part",
      why: "test only",
      verification: "ai-proposed-not-teacher-reviewed",
    });
    bad.links.push({
      kind: "diagnostic-earlier",
      skill: "FR5-COMPARE",
      requiresSkill: "FR6-COMPARE",
      verification: "existing-draft-not-teacher-reviewed",
    });
    const p = mapProblems(bad);
    expect(p).toContain("link G4-T1-01 -> G7-T1-01-01: required objective is not earlier");
    expect(p).toContain("link G4-T1-01: unknown objective G3-T9-99-99");
    expect(findCycles(bad).length).toBeGreaterThan(0);
  });
});

describe("difficulty registry (MIF1)", () => {
  const reg = readDifficultyRegistry();
  const mtl = MTL.entries.map((e) => ({ id: e.id, diagnosticCodes: e.skills }));

  it("passes every check against the diagnostic file and the MTL", () => {
    expect(registryProblems(reg, readDiagnostics(), mtl)).toEqual([]);
  });

  it("holds exactly the eleven MTL fraction difficulties, same titles and lessons", () => {
    expect(reg.difficulties.map((d) => d.id)).toEqual(MTL.entries.map((e) => e.id));
    for (const e of MTL.entries) {
      const d = reg.difficulties.find((x) => x.id === e.id)!;
      expect(d.title).toEqual(e.title);
      expect(d.mtlLessons).toEqual([e.lessonId]);
      expect(d.status).toBe("draft");
    }
  });

  it("refuses duplicates, approval, unknown codes and missing mix-ups", () => {
    const bad = JSON.parse(JSON.stringify(reg)) as typeof reg;
    bad.difficulties[0].status = "approved";
    bad.difficulties[1].mixUpCodes.push("NOT_A_CODE");
    bad.difficulties[2].mixUpCodes = [];
    bad.difficulties.push({ ...bad.difficulties[3] });
    const p = registryProblems(bad, readDiagnostics(), mtl);
    expect(p).toContain("FR-001: approved in MIF1 (only a teacher approves)");
    expect(p).toContain("FR-002: unknown mix-up code NOT_A_CODE");
    expect(p).toContain("mix-up WHOLE_NUMBER_THINKING not accounted for");
    expect(p).toContain("duplicate difficulty IDs");
  });
});
