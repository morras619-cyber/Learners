import { describe, expect, it } from "vitest";
import { CURRICULUM_VERSION_REGISTRY, REFERENCE_SOURCES } from "./version-registry-data";
import {
  APPLICATION_CANDIDATES,
  GRADES,
  NUMERIC_POLICIES,
  NUMERIC_SKILLS,
  checkWholeNumber,
  coverageFor,
  findAsciiMultiplication,
  maximumFor,
  randToCents,
  runtimeLimitFor,
  validateNumericRegistry,
  type GradeNumericPolicy,
  type Grade,
  type Limit,
} from "./numeric-registry";

const allLimits = (): Array<{ grade: Grade; skill: (typeof NUMERIC_SKILLS)[number]; l: Limit }> => {
  const out: Array<{ grade: Grade; skill: (typeof NUMERIC_SKILLS)[number]; l: Limit }> = [];
  for (const p of NUMERIC_POLICIES) {
    for (const skill of NUMERIC_SKILLS) {
      const s = p.skills[skill];
      if (s.status === "sourced") for (const l of s.limits) out.push({ grade: p.grade, skill, l });
    }
  }
  return out;
};

const registeredCoverage = (grade: Grade, operation: string) =>
  coverageFor(grade, "whole_numbers").find((l) => l.operation === operation);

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

  it("uses only sources the version registry or the reference list knows about", () => {
    const ids = new Set([
      ...CURRICULUM_VERSION_REGISTRY.flatMap((r) => r.sources.map((s) => s.id)),
      ...REFERENCE_SOURCES.map((s) => s.id),
    ]);
    for (const { l } of allLimits()) {
      if (l.source?.registrySourceId) expect(ids.has(l.source.registrySourceId)).toBe(true);
    }
  });

  it("records the S19 circular as a reference, and no numeric rule cites it", () => {
    expect(REFERENCE_SOURCES.map((s) => s.id)).toContain("s19-2026-circular");
    for (const { l } of allLimits()) {
      expect(l.source?.registrySourceId).not.toBe("s19-2026-circular");
    }
  });
});

describe("Grade 4-6 whole numbers: official 'at least' wording, not a 9-digit floor for every grade", () => {
  it("records the Grade 4 representation as at least 4-digit numbers", () => {
    expect(registeredCoverage(4, "representation")?.value).toBe(4);
    expect(registeredCoverage(4, "representation")?.quote).toBe(
      "Order, compare and represent numbers to at least 4-digit numbers.",
    );
  });

  it("records Grade 4 operations: 4-digit add/subtract, 2x2 multiply, 3-digit by 1-digit divide", () => {
    expect(registeredCoverage(4, "addition_subtraction")?.value).toBe(4);
    expect(registeredCoverage(4, "multiplication")?.value).toBe(2);
    expect(registeredCoverage(4, "division")?.value).toBe(3);
    expect(registeredCoverage(4, "division")?.note).toMatch(/one-digit/);
  });

  it("records Grade 5: 6-digit representation, 5-digit add/subtract, 3-digit by 2-digit operations", () => {
    expect(registeredCoverage(5, "representation")?.value).toBe(6);
    expect(registeredCoverage(5, "addition_subtraction")?.value).toBe(5);
    expect(registeredCoverage(5, "multiplication")?.value).toBe(3);
    expect(registeredCoverage(5, "division")?.note).toMatch(/two-digit/);
  });

  it("records Grade 6: 9-digit representation, 6-digit add/subtract, 4-digit by 3-digit operations", () => {
    expect(registeredCoverage(6, "representation")?.value).toBe(9);
    expect(registeredCoverage(6, "addition_subtraction")?.value).toBe(6);
    expect(registeredCoverage(6, "multiplication")?.value).toBe(4);
    expect(registeredCoverage(6, "division")?.note).toMatch(/three-digit/);
  });

  it("does not give Grades 4 and 5 the 9-digit expectation", () => {
    for (const g of [4, 5] as Grade[]) {
      expect(
        coverageFor(g, "whole_numbers").some((l) => l.value === 9),
        `grade ${g}`,
      ).toBe(false);
    }
  });

  it("uses the printed page and the file page for the Intermediate Phase whole-number rows", () => {
    expect(registeredCoverage(6, "representation")?.source?.page).toBe("printed p14 (PDF p19)");
  });
});

describe("coverage is never a ceiling and never a runtime limit", () => {
  it("never returns a coverage row as the maximum, for any grade or skill", () => {
    for (const g of GRADES) {
      for (const skill of NUMERIC_SKILLS) {
        const max = maximumFor(g, skill);
        if (max) expect(max.basis).toBe("official_maximum");
        const runtime = runtimeLimitFor(g, skill);
        if (runtime) expect(["official_maximum", "application_limit"]).toContain(runtime.basis);
      }
    }
  });

  it("does not let a Grade 6 coverage floor limit a number", () => {
    expect(runtimeLimitFor(6, "whole_numbers")).toBeNull();
    expect(checkWholeNumber(6, 10 ** 12).ok).toBe(false);
  });

  it("does not make Grade 4 fraction denominators 3 to 8 an official ceiling", () => {
    expect(maximumFor(4, "fractions")).toBeNull();
    expect(runtimeLimitFor(4, "fractions")).toBeNull();
  });
});

describe("Foundation Phase ceilings from the English CAPS Gr R-3 file", () => {
  it("sets the counting ceilings 100, 200 and 1000 for Grades 1, 2 and 3", () => {
    expect(maximumFor(1, "whole_numbers")?.value).toBe(100);
    expect(maximumFor(2, "whole_numbers")?.value).toBe(200);
    expect(maximumFor(3, "whole_numbers")?.value).toBe(1000);
  });

  it("cites the registered CAPS Foundation Phase source, not KABV", () => {
    for (const g of [1, 2, 3] as Grade[]) {
      expect(maximumFor(g, "whole_numbers")?.source?.registrySourceId).toBe(
        "caps-maths-fp-1-3-2011",
      );
    }
  });

  it("refuses a Grade 1 number above 100 and allows 100", () => {
    expect(checkWholeNumber(1, 100).ok).toBe(true);
    expect(checkWholeNumber(1, 101).ok).toBe(false);
  });

  it("refuses a Grade 3 number above 1000 and allows 1000", () => {
    expect(checkWholeNumber(3, 1000).ok).toBe(true);
    expect(checkWholeNumber(3, 1001).ok).toBe(false);
  });

  it("records the Foundation Phase fraction-symbol restriction for Grades 1 to 3", () => {
    for (const g of [1, 2, 3] as Grade[]) {
      const s = NUMERIC_POLICIES.find((p) => p.grade === g)!.skills.notation;
      expect(s.status, `grade ${g}`).toBe("sourced");
      if (s.status === "sourced") {
        expect(s.limits.map((l) => l.basis)).toEqual(["official_restriction"]);
        expect(s.limits[0]!.quote).toBe(
          "In this phase, learners are not expected to read or write fraction symbols.",
        );
      }
    }
  });
});

describe("fail closed: a missing runtime limit is not permission", () => {
  it("refuses every whole number for Grades 4 to 7, because none has a sourced runtime limit", () => {
    for (const g of [4, 5, 6, 7] as Grade[]) {
      expect(runtimeLimitFor(g, "whole_numbers"), `grade ${g}`).toBeNull();
      const r = checkWholeNumber(g, 1);
      expect(r.ok, `grade ${g}`).toBe(false);
      if (!r.ok) expect(r.reason).toMatch(/no sourced runtime limit/);
    }
  });

  it("refuses a non-whole or negative operand whatever the grade", () => {
    expect(checkWholeNumber(1, 2.5).ok).toBe(false);
    expect(checkWholeNumber(5, -1).ok).toBe(false);
  });
});

describe("Grade 4-7 fractions, decimals, percentages and money", () => {
  it("Grade 4 fractions: denominators named as halves to eighths, not a range", () => {
    const d = coverageFor(4, "fractions").find((l) => l.measure === "denominator_max");
    expect(d?.value).toBe(8);
    expect(d?.note).toMatch(/not 'at least'/);
  });

  it("Grade 5 fractions: at least twelfths; Grade 6 fractions include tenths and hundredths", () => {
    expect(coverageFor(5, "fractions").find((l) => l.measure === "denominator_max")?.value).toBe(
      12,
    );
    expect(coverageFor(6, "fractions").find((l) => l.measure === "denominator_max")?.value).toBe(
      100,
    );
  });

  it("Grade 4 and 5 have no decimal expectation (checked), so none is generated", () => {
    for (const g of [4, 5] as Grade[]) {
      const s = NUMERIC_POLICIES.find((p) => p.grade === g)!.skills.decimals;
      expect(s.status).toBe("sourced");
      expect(coverageFor(g, "decimals")).toEqual([]);
    }
  });

  it("Grade 6 decimals: two decimal places, and multiply by 10 and 100", () => {
    const places = coverageFor(6, "decimals").filter((l) => l.measure === "decimal_places");
    expect(places.length).toBeGreaterThan(0);
    for (const l of places) expect(l.value).toBe(2);
    expect(coverageFor(6, "decimals").some((l) => l.operation === "multiply_by_10_100")).toBe(true);
  });

  it("Grade 6 percentages: percentages of whole numbers only; percentage change not sourced", () => {
    const percent = coverageFor(6, "percentages");
    expect(percent.map((l) => l.operation)).toContain("percent_of_whole_numbers");
    expect(percent.some((l) => /change/.test(l.operation ?? ""))).toBe(false);
  });

  it("Grade 7 money and percentages: the financial contexts of the CAPS Senior Phase", () => {
    const money = coverageFor(7, "money");
    expect(money.map((l) => l.operation)).toEqual(["financial_contexts"]);
    expect(money[0]!.quote).toMatch(
      /profit, loss, discount; budgets; accounts; loans; simple interest/,
    );
    expect(coverageFor(7, "percentages").map((l) => l.operation)).toContain(
      "percentages_financial_contexts",
    );
  });

  it("Grade 4-6 money: checked, nothing expected in the Intermediate Phase text", () => {
    for (const g of [4, 5, 6] as Grade[]) {
      const s = NUMERIC_POLICIES.find((p) => p.grade === g)!.skills.money;
      expect(s.status, `grade ${g}`).toBe("sourced");
      expect(coverageFor(g, "money")).toEqual([]);
    }
  });

  it("marks the unextracted Grade 1 to 7 areas as not yet sourced, with a reason", () => {
    for (const p of NUMERIC_POLICIES) {
      for (const skill of NUMERIC_SKILLS) {
        const s = p.skills[skill];
        if (s.status === "not_yet_sourced") expect(s.reason.trim().length).toBeGreaterThan(0);
      }
    }
  });
});

describe("application candidates are never treated as official restrictions", () => {
  it("labels every candidate as not enforced, and keeps them out of the policies", () => {
    for (const c of APPLICATION_CANDIDATES) {
      expect(c.status).toBe("candidate_not_enforced");
    }
    for (const { l } of allLimits()) expect(l.basis).not.toBe("application_limit");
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
            measure: "range",
            value: 50,
            operation: null,
            source: { document: "x", page: "1", registrySourceId: "caps-maths-4-6-2011" },
            quote: null,
            note: "",
          },
        ],
      },
    });
    expect(validateNumericRegistry([bad]).join(" ")).toMatch(/needs a source and a quote/);
  });

  it("refuses an official limit with no value on a maximum", () => {
    const bad = withSkill({
      whole_numbers: {
        status: "sourced",
        limits: [
          {
            basis: "official_maximum",
            measure: "range",
            value: null,
            operation: null,
            source: { document: "x", page: "1", registrySourceId: "caps-maths-4-6-2011" },
            quote: "q",
            note: "",
          },
        ],
      },
    });
    expect(validateNumericRegistry([bad]).join(" ")).toMatch(/needs a value/);
  });

  it("refuses an official limit whose source is not registered", () => {
    const bad = withSkill({
      whole_numbers: {
        status: "sourced",
        limits: [
          {
            basis: "official_coverage",
            measure: "digits",
            value: 1,
            operation: "representation",
            source: { document: "x", page: "1", registrySourceId: null },
            quote: "at least",
            note: "",
          },
        ],
      },
    });
    expect(validateNumericRegistry([bad]).join(" ")).toMatch(/needs a registered source/);
  });

  it("refuses a source id that is not in the version registry or the reference list", () => {
    const bad = withSkill({
      whole_numbers: {
        status: "sourced",
        limits: [
          {
            basis: "official_coverage",
            measure: "digits",
            value: 1,
            operation: "representation",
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
        status: "sourced",
        limits: [
          {
            basis: "application_limit",
            measure: "denominator_max",
            value: 8,
            operation: null,
            source: { document: "CAPS", page: "1", registrySourceId: "caps-maths-4-6-2011" },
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
