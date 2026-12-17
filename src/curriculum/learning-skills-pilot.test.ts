import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readTopicMap } from "@/curriculum/topic-map";
import { TOPIC_MAPS } from "@/db/seed";
import { grade6Fractions } from "@/learning/packs/grade6-fractions";
import { learningSkillFor, pilotProblems, readPilot, SKILL_KEY } from "./learning-skills-pilot";

const pilot = readPilot();
const diagnostics = JSON.parse(readFileSync(pilot.diagnosticFile, "utf8")) as {
  curriculumVersion: string;
  skills: { code: string; objectiveCodes: string[] }[];
};

describe("CRA6 fractions pilot: permanent learning-skill keys (proposed only)", () => {
  it("is consistent and entirely proposed", () => {
    expect(pilotProblems(pilot)).toEqual([]);
    expect(pilot.skills.every((s) => s.status === "proposed")).toBe(true);
    expect(pilot.links.every((l) => l.verification === "proposed")).toBe(true);
  });

  it("gives every existing fraction diagnostic skill exactly one permanent key", () => {
    expect(pilot.curriculumVersion).toBe(diagnostics.curriculumVersion);
    const codes = diagnostics.skills.map((s) => s.code).sort();
    expect(pilot.skills.map((s) => s.fromDiagnosticSkill).sort()).toEqual(codes);
    for (const s of pilot.skills) expect(s.skillKey).toMatch(SKILL_KEY);
  });

  it("links each skill to exactly the objectives its diagnostic skill lists, nothing invented", () => {
    for (const d of diagnostics.skills) {
      const key = learningSkillFor(pilot, d.code)!;
      const linked = pilot.links
        .filter((l) => l.skillKey === key && l.sourceKind === "objective")
        .map((l) => (l.sourceKind === "objective" ? l.objectiveCode : ""))
        .sort();
      expect(linked, d.code).toEqual([...d.objectiveCodes].sort());
    }
  });

  it("every linked objective is a Mathematics objective in a topic map", async () => {
    const homes = new Map<string, string>();
    for (const path of TOPIC_MAPS) {
      const map = await readTopicMap(path);
      for (const o of map.objectives) homes.set(o.code, map.source.subject_code);
    }
    const subject = pilot.skills[0].subjectCode;
    for (const l of pilot.links)
      if (l.sourceKind === "objective")
        expect(homes.get(l.objectiveCode), l.objectiveCode).toBe(subject);
  }, 120_000);

  it("covers every skill the teaching engine's fraction pack teaches", () => {
    for (const d of diagnostics.skills)
      if (grade6Fractions.covers(d.code)) expect(learningSkillFor(pilot, d.code)).not.toBeNull();
  });

  it("resolves every permanent MTL difficulty's skills, keeping all 11 MTL IDs", () => {
    const ids = pilot.mtlReference.difficulties.map((d) => d.id);
    expect(ids).toEqual(
      Array.from({ length: 11 }, (_, i) => `FR-${String(i + 1).padStart(3, "0")}`),
    );
    for (const d of pilot.mtlReference.difficulties)
      for (const code of d.diagnosticCodes)
        expect(learningSkillFor(pilot, code), d.id).not.toBeNull();
  });

  it("refuses a key the database would refuse, a duplicate, or an unresolved MTL skill", () => {
    const bad = structuredClone(pilot);
    bad.skills[1].skillKey = bad.skills[0].skillKey;
    bad.mtlReference.difficulties[0].diagnosticCodes.push("FR9-NOPE");
    const problems = pilotProblems(bad);
    expect(problems.some((p) => p.startsWith("duplicate skill key"))).toBe(true);
    expect(problems.some((p) => p.includes("FR9-NOPE"))).toBe(true);
    // Keys hold no digits at all (so no grade numbers): grades belong to curriculum versions.
    expect("maths.fractions.grade6").not.toMatch(SKILL_KEY);
    expect("maths.fractions.compare_and_order").toMatch(SKILL_KEY);
    expect("Maths.fractions").not.toMatch(SKILL_KEY);
    expect("maths.fractions.compare6").not.toMatch(SKILL_KEY);
  });
});
