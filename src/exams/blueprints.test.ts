import { describe, expect, it } from "vitest";
import { Blueprint, blueprintsFor, mathsContentArea, readBlueprints } from "./blueprints";

const file = readBlueprints();

describe("test blueprints (data/exams/blueprints.json)", () => {
  it("passes every check in the schema", () => {
    expect(file.status).toBe("draft");
    expect(file.blueprints.length).toBeGreaterThan(80);
  });

  it("covers every subject with a written school test in Grades 4-7", () => {
    const want: [string, number[]][] = [
      ["MATH", [4, 5, 6, 7]],
      ["ENGHL", [4, 5, 6, 7]],
      ["ENGFAL", [4, 5, 6, 7]],
      ["AFRHL", [4, 5, 6, 7]],
      ["AFRFAL", [4, 5, 6, 7]],
      ["NST", [4, 5, 6]],
      ["NS", [7]],
      ["SSG", [4, 5, 6, 7]],
      ["SSH", [4, 5, 6, 7]],
      ["LS", [4, 5, 6]],
      ["EMS", [7]],
      ["TECH", [7]],
      ["LO", [7]],
    ];
    for (const [subject, grades] of want) {
      for (const g of grades)
        expect(blueprintsFor(subject, g), `${subject} ${g}`).not.toHaveLength(0);
    }
  });

  it("follows the ATP's response-to-texts marks for the languages", () => {
    const june = (s: string, g: number) => blueprintsFor(s, g, 2)[0];
    for (const s of ["ENGHL", "ENGFAL", "AFRHL", "AFRFAL"]) {
      expect(june(s, 4).totalMarks).toBe(40);
      expect(june(s, 6).sections.map((x) => x.marks)).toEqual([20, 10, 5, 15]);
      expect(june(s, 7).totalMarks).toBe(60);
      expect(june(s, 6).sections.find((x) => x.pool === "summary")?.markedBy).toBe("paper");
    }
  });

  it("uses the official mathematics content-area weights", () => {
    const [g6] = blueprintsFor("MATH", 6).filter((b) => b.kind === "exam");
    expect(g6.sections.map((s) => s.weightPercent)).toEqual([50, 10, 15, 15, 10]);
    const [g7] = blueprintsFor("MATH", 7).filter((b) => b.kind === "exam");
    expect(g7.sections.map((s) => s.marks)).toEqual([30, 25, 25, 10, 10]);
  });

  it("says where a time comes from whenever it gives one", () => {
    for (const b of file.blueprints) {
      if (b.minutes?.basis === "app_suggestion") expect(b.minutes.note, b.id).toBeTruthy();
    }
  });

  it("rejects a blueprint whose sections do not add up", () => {
    const ok = file.blueprints[0];
    const bad = { ...ok, totalMarks: ok.totalMarks + 1 };
    expect(Blueprint.safeParse(ok).success).toBe(true);
    expect(Blueprint.safeParse(bad).success).toBe(false);
  });

  it("rejects a blueprint with no ATP or CAPS source", () => {
    const ok = file.blueprints[0];
    const bad = { ...ok, sources: [{ kind: "past_paper", document: "ANA 2015" }] };
    expect(Blueprint.safeParse(bad).success).toBe(false);
  });

  it("puts mathematics topics in their CAPS content area", () => {
    expect(mathsContentArea("WHOLE NUMBERS: Multiplication")).toBe("maths_numbers");
    expect(mathsContentArea("NUMBER SENTENCES")).toBe("maths_patterns");
    expect(mathsContentArea("GEOMETRIC PATTERNS:")).toBe("maths_patterns");
    expect(mathsContentArea("AREA AND PERIMETER OF 2D SHAPES")).toBe("maths_measurement");
    expect(mathsContentArea("PROPERTIES OF 3D OBJECTS:")).toBe("maths_space_shape");
    expect(mathsContentArea("DATA CYCLE")).toBe("maths_data");
    expect(mathsContentArea("REVISION")).toBeNull();
  });
});
