import { describe, expect, it } from "vitest";
import { CURRICULUM_VERSION_REGISTRY } from "./version-registry-data";
import {
  APPLICATION_CANDIDATES,
  GRADES,
  NUMERIC_POLICIES,
  NUMERIC_SKILLS,
  checkWholeNumber,
  findAsciiMultiplication,
  maximumFor,
  minimumFor,
  randToCents,
  validateNumericRegistry,
  type GradeNumericPolicy,
  type Grade,
} from "./numeric-registry";

describe("registry shape", () => {
  it("has exactly one policy per grade, each with every skill", () => {
    expect(NUMERIC_POLICIES.map((p) => p.grade).sort()).toEqual([...GRADES]);
    for (const p of NUMERIC_POLICIES) {
      for (const skill of NUMERIC_SKILLS)
        expect(p.skills[skill], `${p.grade} ${skill}`).toBeDefined();
    }
  });

  it("is valid: every official limit has a quote and a source, and registered sources exist", () => {
    expect(validateNumericRegistry()).toEqual([]);
  });

  it("uses only sources the version registry knows about", () => {
    const ids = new Set(CURRICULUM_VERSION_REGISTRY.flatMap((r) => r.sources.map((s) => s.id)));
    for (const p of NUMERIC_POLICIES) {
      for (const skill of NUMERIC_SKILLS) {
        const s = p.skills[skill];
        if (s.status === "not_yet_sourced") continue;
        for (const l of s.limits) {
          if (l.source?.registrySourceId) expect(ids.has(l.source.registrySourceId)).toBe(true);
        }
      }
    }
  });
});

describe("official ceilings and floors (Grades 1-3 maxima, Grades 4-6 floors only)", () => {
  it("sets the Foundation Phase ceilings the existing range guard already uses", () => {
    expect(maximumFor(1, "whole_numbers")?.value).toBe(100);
    expect(maximumFor(2, "whole_numbers")?.value).toBe(200);
    expect(maximumFor(3, "whole_numbers")?.value).toBe(1000);
  });

  it("refuses a Grade 1 number above 100 and allows 100", () => {
    expect(checkWholeNumber(1, 100).ok).toBe(true);
    expect(checkWholeNumber(1, 101).ok).toBe(false);
  });

  it("refuses a Grade 3 number above 1000 and allows 1000", () => {
    expect(checkWholeNumber(3, 1000).ok).toBe(true);
    expect(checkWholeNumber(3, 1001).ok).toBe(false);
  });

  it("never treats 'at least' as a maximum: Grades 4-6 have no whole-number ceiling", () => {
    for (const g of [4, 5, 6] as Grade[]) {
      expect(maximumFor(g, "whole_numbers"), `grade ${g}`).toBeNull();
      expect(minimumFor(g, "whole_numbers")?.basis).toBe("official_minimum_only");
      expect(checkWholeNumber(g, 10 ** 12).ok, `grade ${g} large number`).toBe(true);
    }
  });

  it("does not invent a Grade 7 whole-number ceiling", () => {
    expect(maximumFor(7, "whole_numbers")).toBeNull();
    expect(checkWholeNumber(7, 10 ** 12).ok).toBe(true);
  });

  it("never returns a floor as a maximum, for any grade or skill", () => {
    for (const g of GRADES) {
      for (const skill of NUMERIC_SKILLS) {
        const max = maximumFor(g, skill);
        if (max) expect(max.basis).toBe("official_maximum");
      }
    }
  });

  it("refuses a non-whole or negative operand whatever the grade", () => {
    expect(checkWholeNumber(5, 2.5).ok).toBe(false);
    expect(checkWholeNumber(5, -1).ok).toBe(false);
  });
});

describe("application candidates are never treated as official restrictions", () => {
  it("does not make Grade 4 fraction denominators 3 to 8 an official ceiling", () => {
    expect(maximumFor(4, "fractions")).toBeNull();
  });

  it("labels every candidate as not enforced, and keeps them out of the policies", () => {
    for (const c of APPLICATION_CANDIDATES) {
      expect(c.status).toBe("candidate_not_enforced");
    }
    for (const p of NUMERIC_POLICIES) {
      for (const skill of NUMERIC_SKILLS) {
        const s = p.skills[skill];
        if (s.status === "not_yet_sourced") continue;
        for (const l of s.limits) expect(l.basis).not.toBe("application_limit");
      }
    }
  });
});

describe("money in whole cents", () => {
  it("reads rand amounts as cents", () => {
    expect(randToCents("12.50")).toBe(1250);
    expect(randToCents("12.5")).toBe(1250);
    expect(randToCents("12")).toBe(1200);
    expect(randToCents("0.99")).toBe(99);
  });

  it("refuses a fractional cent", () => {
    expect(randToCents("12.505")).toBeNull();
    expect(randToCents("0.001")).toBeNull();
  });

  it("refuses negative and non-numeric amounts", () => {
    expect(randToCents("-3")).toBeNull();
    expect(randToCents("R12")).toBeNull();
    expect(randToCents("")).toBeNull();
  });
});

describe("notation: × for multiplication, letters for variables", () => {
  it("flags the letter x between numbers", () => {
    expect(findAsciiMultiplication("What is 3 x 4?")).toEqual(["3 x 4"]);
    expect(findAsciiMultiplication("2x3")).toEqual(["2x3"]);
  });

  it("accepts × and letters used as variables", () => {
    expect(findAsciiMultiplication("What is 3 × 4?")).toEqual([]);
    expect(findAsciiMultiplication("If x + 2 = 9, then x = 7")).toEqual([]);
  });
});

describe("the validator refuses bad registry entries", () => {
  const base = NUMERIC_POLICIES.find((p) => p.grade === 4)!;
  const withSkill = (skills: Partial<GradeNumericPolicy["skills"]>): GradeNumericPolicy => ({
    ...base,
    skills: { ...base.skills, ...skills },
  });

  it("refuses an official limit with no quote", () => {
    const bad = withSkill({
      whole_numbers: {
        status: "sourced",
        limits: [
          {
            basis: "official_maximum",
            value: 50,
            source: { document: "x", page: "1", registrySourceId: "caps-maths-4-6-2011" },
            quote: null,
            note: "",
          },
        ],
      },
    });
    expect(validateNumericRegistry([bad]).join(" ")).toMatch(/needs a source and a quote/);
  });

  it("refuses a 'sourced' skill whose source is not registered", () => {
    const bad = withSkill({
      whole_numbers: {
        status: "sourced",
        limits: [
          {
            basis: "official_minimum_only",
            value: 1,
            source: { document: "x", page: "1", registrySourceId: null },
            quote: "at least",
            note: "",
          },
        ],
      },
    });
    expect(validateNumericRegistry([bad]).join(" ")).toMatch(/needs a registered source/);
  });

  it("refuses a source id that is not in the version registry", () => {
    const bad = withSkill({
      whole_numbers: {
        status: "sourced",
        limits: [
          {
            basis: "official_minimum_only",
            value: 1,
            source: { document: "x", page: "1", registrySourceId: "made-up-source" },
            quote: "at least",
            note: "",
          },
        ],
      },
    });
    expect(validateNumericRegistry([bad]).join(" ")).toMatch(/not in the version registry/);
  });

  it("refuses an application limit that claims an official source", () => {
    const bad = withSkill({
      fractions: {
        status: "cited_unregistered",
        limits: [
          {
            basis: "application_limit",
            value: 8,
            source: { document: "CAPS", page: "1", registrySourceId: null },
            quote: null,
            note: "",
          },
        ],
      },
    });
    expect(validateNumericRegistry([bad]).join(" ")).toMatch(/must not cite an official source/);
  });

  it("refuses a gap with no reason", () => {
    const bad = withSkill({ decimals: { status: "not_yet_sourced", reason: "  " } });
    expect(validateNumericRegistry([bad]).join(" ")).toMatch(/a gap needs a reason/);
  });

  it("refuses an objective-scoped policy with no objective codes", () => {
    const bad = { ...base, scope: "objective" as const, objectiveCodes: [] };
    expect(validateNumericRegistry([bad]).join(" ")).toMatch(/needs objective codes/);
  });

  it("refuses two policies for the same grade and year", () => {
    expect(validateNumericRegistry([base, base]).join(" ")).toMatch(/duplicate policy/);
  });
});
