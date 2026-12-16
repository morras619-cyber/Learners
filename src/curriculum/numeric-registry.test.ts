import { describe, expect, it } from "vitest";
import { CURRICULUM_VERSION_REGISTRY, REFERENCE_SOURCES } from "./version-registry-data";
import {
  AFRIKAANS_TERMS,
  APPLICATION_CANDIDATES,
  GRADES,
  NUMERIC_POLICIES,
  NUMERIC_SKILLS,
  PROPOSED_OPERATION_LIMITS,
  REGISTRY_YEAR,
  centsToRandText,
  checkWholeNumber,
  coverageFor,
  denominatorRelationshipsFor,
  findAsciiMultiplication,
  percentOfCents,
  randToCents,
  resolveNumeric,
  validateNumericRegistry,
  type GradeNumericPolicy,
  type Grade,
  type Limit,
  type NumericContext,
  type NumericSkill,
} from "./numeric-registry";

const allLimits = () =>
  NUMERIC_POLICIES.flatMap((p) =>
    NUMERIC_SKILLS.flatMap((skill) => {
      const s = p.skills[skill];
      return s.status === "sourced" ? s.limits.map((l) => ({ grade: p.grade, skill, l })) : [];
    }),
  );

const ctx = (
  grade: Grade,
  skill: NumericSkill,
  operation?: string | null,
  extra: Partial<NumericContext> = {},
): NumericContext => ({
  academicYear: REGISTRY_YEAR,
  grade,
  skill,
  operation: operation ?? null,
  ...extra,
});

const bound = (grade: Grade, skill: NumericSkill, operation?: string | null) => {
  const r = resolveNumeric(ctx(grade, skill, operation));
  return r.status === "bounded" ? r.strictest.value : r.status;
};

describe("registry shape", () => {
  it("has exactly one policy per grade, each with every skill", () => {
    expect(NUMERIC_POLICIES.map((p) => p.grade).sort()).toEqual([...GRADES]);
    for (const p of NUMERIC_POLICIES)
      for (const skill of NUMERIC_SKILLS) expect(p.skills[skill]).toBeDefined();
  });

  it("is valid: every official limit has a quote and a source, and every source is registered", () => {
    expect(validateNumericRegistry()).toEqual([]);
  });

  it("uses only sources the version registry or the reference list knows about", () => {
    const ids = new Set([
      ...CURRICULUM_VERSION_REGISTRY.flatMap((r) => r.sources.map((s) => s.id)),
      ...REFERENCE_SOURCES.map((s) => s.id),
    ]);
    for (const { l } of allLimits())
      if (l.source?.registrySourceId) expect(ids.has(l.source.registrySourceId)).toBe(true);
  });

  it("records the S19 circular as a reference only: no numeric rule cites it", () => {
    expect(REFERENCE_SOURCES.map((s) => s.id)).toContain("s19-2026-circular");
    for (const { l } of allLimits())
      expect(l.source?.registrySourceId).not.toBe("s19-2026-circular");
  });

  it("registers the Afrikaans Intermediate Phase KABV file as a reference source", () => {
    expect(REFERENCE_SOURCES.map((s) => s.id)).toContain("kabv-if-wiskunde-4-6-2011");
    for (const t of AFRIKAANS_TERMS) expect(t.source).toBe("kabv-if-wiskunde-4-6-2011");
  });

  it("applies a policy only to the registry year", () => {
    expect(
      resolveNumeric({ academicYear: 2026, grade: 4, skill: "whole_numbers", operation: null })
        .status,
    ).toBe("missing_evidence");
  });
});

describe("Intermediate Phase financial contexts start in Grade 4, not Grade 7", () => {
  it("records financial contexts with whole numbers for Grades 4 and 5", () => {
    for (const g of [4, 5] as Grade[]) {
      const f = coverageFor(g, "money", "financial_contexts");
      expect(f, `grade ${g}`).toHaveLength(1);
      expect(f[0]!.quote).toBe(
        "Solve problems in contexts involving whole numbers, including: financial contexts",
      );
      expect(f[0]!.source?.page).toBe("printed p15 (PDF p20)");
    }
  });

  it("records financial contexts with whole numbers and decimal fractions for Grade 6", () => {
    expect(coverageFor(6, "money", "financial_contexts")[0]!.quote).toBe(
      "Solve problems involving whole numbers and decimal fractions, including: financial contexts",
    );
    expect(coverageFor(6, "decimals", "financial_contexts")).toHaveLength(1);
  });

  it("does not give Grades 4 and 5 decimal financial problems (no decimals before Grade 6)", () => {
    for (const g of [4, 5] as Grade[]) {
      expect(resolveNumeric(ctx(g, "decimals", "financial_contexts")).status).toBe(
        "missing_evidence",
      );
    }
  });

  it("keeps Grade 7 financial contexts, with percentages and decimal fractions", () => {
    expect(coverageFor(7, "money", "financial_contexts")).toHaveLength(1);
    expect(coverageFor(7, "percentages", "percentages_financial_contexts")).toHaveLength(1);
  });
});

describe("Foundation Phase: operation-specific ranges, not one universal ceiling", () => {
  it("records the comparison and ordering ranges 20, 99 and 999 for Grades 1, 2 and 3", () => {
    expect(bound(1, "whole_numbers", "comparing_ordering")).toBe(20);
    expect(bound(2, "whole_numbers", "comparing_ordering")).toBe(99);
    expect(bound(3, "whole_numbers", "comparing_ordering")).toBe(999);
  });

  it("records the addition and subtraction results 20, 99 and 999 for Grades 1, 2 and 3", () => {
    expect(bound(1, "whole_numbers", "addition_subtraction_results")).toBe(20);
    expect(bound(2, "whole_numbers", "addition_subtraction_results")).toBe(99);
    expect(bound(3, "whole_numbers", "addition_subtraction_results")).toBe(999);
  });

  it("cites the Foundation Phase comparison and addition rows to their rendered pages", () => {
    const r = resolveNumeric(ctx(2, "whole_numbers", "comparing_ordering"));
    expect(r.status === "bounded" && r.strictest.source?.page).toBe("PDF p25 (printed p20)");
    const a = resolveNumeric(ctx(3, "whole_numbers", "addition_subtraction_results"));
    expect(a.status === "bounded" && a.strictest.quote).toBe("Add to 999; Subtract from 999");
  });

  it("treats 100, 200 and 1000 as application safeguards, not official ceilings", () => {
    for (const [g, v] of [
      [1, 100],
      [2, 200],
      [3, 1000],
    ] as const) {
      const counting = NUMERIC_POLICIES.find((p) => p.grade === g)!.skills.whole_numbers;
      const app =
        counting.status === "sourced"
          ? counting.limits.find((l) => l.value === v && l.operation === null)
          : undefined;
      expect(app?.basis, `grade ${g}`).toBe("application_limit");
      expect(app?.approval).toBe("founder_accepted");
      expect(app?.source).toBeNull();
    }
  });

  it("never records 100, 200 or 1000 as an official maximum", () => {
    for (const { l } of allLimits()) {
      if (l.basis === "official_maximum") expect([100, 200, 1000]).not.toContain(l.value);
    }
  });

  it("applies the stricter operation bound: 50 is allowed to count but refused as an addition result in Grade 1", () => {
    expect(checkWholeNumber(1, 50).ok).toBe(true);
    expect(checkWholeNumber(1, 50, "addition_subtraction_results").ok).toBe(false);
    expect(checkWholeNumber(1, 20, "addition_subtraction_results").ok).toBe(true);
  });

  it("refuses a Grade 1 comparison above 20 and a Grade 2 addition result above 99", () => {
    expect(checkWholeNumber(1, 21, "comparing_ordering").ok).toBe(false);
    expect(checkWholeNumber(2, 100, "addition_subtraction_results").ok).toBe(false);
    expect(checkWholeNumber(2, 99, "addition_subtraction_results").ok).toBe(true);
  });

  it("refuses a Grade 1 count above the 100 safeguard", () => {
    expect(checkWholeNumber(1, 100).ok).toBe(true);
    expect(checkWholeNumber(1, 101).ok).toBe(false);
  });

  it("records the place-value coverage: two-digit to 20, two-digit to 99, three-digit to 999", () => {
    expect(coverageFor(1, "whole_numbers", "place_value")[0]!.quote).toBe(
      "Begin to recognise the place value of at least two-digit numbers to 20",
    );
    expect(coverageFor(2, "whole_numbers", "place_value")[0]!.quote).toBe(
      "Recognise the place value of at least two-digit numbers to 99",
    );
    expect(coverageFor(3, "whole_numbers", "place_value")[0]!.quote).toBe(
      "Recognise the place value of three-digit numbers to 999",
    );
  });

  it("records the Grade 1 unitary fractions and the fraction-symbol restriction", () => {
    expect(coverageFor(1, "fractions", "unitary_fraction_naming")[0]!.quote).toMatch(
      /halves, quarters, thirds and fifths/,
    );
    for (const g of [1, 2, 3] as Grade[]) {
      expect(resolveNumeric(ctx(g, "notation", "fraction_symbols")).status).toBe(
        "confirmed_no_bound",
      );
      const r = resolveNumeric(ctx(g, "notation", "fraction_symbols"));
      expect(r.status === "confirmed_no_bound" && r.restrictions[0]?.quote).toBe(
        "In this phase, learners are not expected to read or write fraction symbols.",
      );
    }
  });
});

describe("Grades 4-6 whole numbers: official 'at least' wording, not a 9-digit floor for every grade", () => {
  it("records Grade 4: 4-digit representation, 4-digit add/subtract, 2x2 multiply, 3-by-1 divide", () => {
    expect(coverageFor(4, "whole_numbers", "representation")[0]!.value).toBe(4);
    expect(coverageFor(4, "whole_numbers", "addition_subtraction")[0]!.value).toBe(4);
    expect(coverageFor(4, "whole_numbers", "multiplication")[0]!.value).toBe(2);
    expect(coverageFor(4, "whole_numbers", "division")[0]!.note).toMatch(/one-digit/);
  });

  it("records Grade 5 and Grade 6 whole-number expectations", () => {
    expect(coverageFor(5, "whole_numbers", "representation")[0]!.value).toBe(6);
    expect(coverageFor(5, "whole_numbers", "multiplication")[0]!.note).toMatch(/two-digit/);
    expect(coverageFor(6, "whole_numbers", "representation")[0]!.value).toBe(9);
    expect(coverageFor(6, "whole_numbers", "division")[0]!.note).toMatch(/three-digit/);
  });

  it("does not give Grades 4 and 5 the 9-digit expectation", () => {
    for (const g of [4, 5] as Grade[])
      expect(coverageFor(g, "whole_numbers").some((l) => l.value === 9)).toBe(false);
  });
});

describe("coverage is never a ceiling, and refusal is the default", () => {
  it("never returns a coverage row as a bound, for any grade or skill", () => {
    for (const g of GRADES) {
      for (const skill of NUMERIC_SKILLS) {
        const r = resolveNumeric(ctx(g, skill, null));
        if (r.status === "bounded")
          for (const b of r.bounds)
            expect(["official_maximum", "application_limit"]).toContain(b.basis);
      }
    }
  });

  it("refuses every general whole number for Grades 4 to 7 (checked, no bound recorded)", () => {
    for (const g of [4, 5, 6, 7] as Grade[]) {
      const r = resolveNumeric(ctx(g, "whole_numbers", null));
      expect(r.status, `grade ${g}`).toBe("confirmed_no_bound");
      const c = checkWholeNumber(g, 1);
      expect(c.ok).toBe(false);
    }
  });

  it("refuses a Grade 6 multiplication of any size: the curriculum lists it, but no bound is recorded", () => {
    expect(checkWholeNumber(6, 10 ** 12, "multiplication").ok).toBe(false);
    expect(resolveNumeric(ctx(6, "whole_numbers", "multiplication")).status).toBe(
      "confirmed_no_bound",
    );
  });

  it("treats an operation that is not listed as missing evidence, not permission", () => {
    expect(resolveNumeric(ctx(7, "decimals", "addition_subtraction")).status).toBe(
      "missing_evidence",
    );
    expect(resolveNumeric(ctx(4, "whole_numbers", "percentages_of_amounts")).status).toBe(
      "missing_evidence",
    );
  });

  it("treats a skill not yet sourced as missing evidence", () => {
    expect(resolveNumeric(ctx(1, "decimals", null)).status).toBe("missing_evidence");
  });

  it("refuses a non-whole or negative operand whatever the grade", () => {
    expect(checkWholeNumber(1, 2.5).ok).toBe(false);
    expect(checkWholeNumber(5, -1).ok).toBe(false);
  });
});

describe("lookup distinguishes year, version, term and operation", () => {
  it("refuses a Grade 1 lookup that names a curriculum version with no numeric policy", () => {
    const r = resolveNumeric(
      ctx(1, "whole_numbers", null, { curriculumVersionId: "caps-2027-g6-maths" }),
    );
    expect(r.status).toBe("missing_evidence");
  });

  it("accepts a Grade 6 lookup for a version the policy is linked to", () => {
    const r = resolveNumeric(
      ctx(6, "whole_numbers", "multiplication", { curriculumVersionId: "caps-2027-g6-maths" }),
    );
    expect(r.status).toBe("confirmed_no_bound");
  });

  it("has no term-specific rule recorded yet, so every rule applies to every term", () => {
    for (const { l } of allLimits()) expect(l.terms).toBeNull();
    expect(resolveNumeric(ctx(2, "whole_numbers", "comparing_ordering", { term: 3 })).status).toBe(
      "bounded",
    );
  });
});

describe("fractions: denominator relationships and ranges", () => {
  it("Grade 4 names halves to eighths (a listed set, not 'at least')", () => {
    const d = coverageFor(4, "fractions", "comparing")[0]!;
    expect(d.value).toBe(8);
    expect(d.note).toMatch(/not 'at least'/);
  });

  it("Grade 5 goes to at least twelfths; Grade 6 includes tenths and hundredths; Grade 7 extends to thousandths", () => {
    expect(coverageFor(5, "fractions", "comparing")[0]!.value).toBe(12);
    expect(coverageFor(6, "fractions", "comparing")[0]!.value).toBe(100);
    expect(coverageFor(7, "fractions", "comparing").map((l) => l.value)).toEqual([100, 1000]);
  });

  it("Grade 6 permits addition only where one denominator is a multiple of the other", () => {
    expect(denominatorRelationshipsFor(6, "addition_subtraction")).toEqual([
      "addition_subtraction_multiple_denominator",
    ]);
  });

  it("Grade 7 extends addition to unrelated denominators and allows any denominators in multiplication", () => {
    expect(denominatorRelationshipsFor(7, "addition_subtraction")).toEqual([
      "addition_subtraction_unrelated_denominators",
    ]);
    expect(coverageFor(7, "fractions", "multiplication_any_denominators")).toHaveLength(1);
  });

  it("Grade 6 equivalent forms use one- or two-digit denominators", () => {
    expect(coverageFor(6, "fractions", "equivalent_forms")[0]!.value).toBe(2);
  });

  it("Grade 7 unrelated-denominator addition has no bound, so the 2 to 12 candidate is not a permission", () => {
    expect(
      resolveNumeric(ctx(7, "fractions", "addition_subtraction_unrelated_denominators")).status,
    ).toBe("confirmed_no_bound");
  });
});

describe("decimals and percentages", () => {
  it("Grades 4 and 5 have no decimal expectation, so none is generated", () => {
    for (const g of [4, 5] as Grade[]) expect(coverageFor(g, "decimals")).toEqual([]);
  });

  it("Grade 6 decimals: two decimal places, and multiply by 10 and 100", () => {
    const places = coverageFor(6, "decimals").filter((l) => l.measure === "decimal_places");
    expect(places.length).toBeGreaterThan(0);
    for (const l of places) expect(l.value).toBe(2);
    expect(coverageFor(6, "decimals", "multiply_by_10_100")).toHaveLength(1);
  });

  it("Grade 7 decimals: counting and comparing to two places; calculations are missing evidence", () => {
    expect(coverageFor(7, "decimals", "comparing")[0]!.value).toBe(2);
    expect(resolveNumeric(ctx(7, "decimals", "multiplication")).status).toBe("missing_evidence");
  });

  it("Grade 6 percentages are percentages of whole numbers; percentage change is not sourced", () => {
    expect(coverageFor(6, "percentages", "percent_of_whole_numbers")).toHaveLength(1);
    expect(resolveNumeric(ctx(6, "percentages", "percentage_change")).status).toBe(
      "missing_evidence",
    );
  });

  it("Grade 7 general percentage operations are missing evidence until checked on the rendered page", () => {
    expect(resolveNumeric(ctx(7, "percentages", "percentage_increase_decrease")).status).toBe(
      "missing_evidence",
    );
  });
});

describe("application candidates are never runtime permissions", () => {
  it("labels every candidate as provisional and offline", () => {
    for (const c of APPLICATION_CANDIDATES) expect(c.status).toBe("provisional_offline");
  });

  it("keeps every candidate out of the live policies: no live limit carries the provisional approval", () => {
    for (const { l } of allLimits()) expect(l.approval).not.toBe("provisional_offline");
  });

  it("does not make the Grade 4 denominators 3 to 8 a bound", () => {
    expect(resolveNumeric(ctx(4, "fractions", "same_denominator_addition")).status).toBe(
      "confirmed_no_bound",
    );
  });
});

describe("proposed objective-level limits are derived from CAPS coverage, not invented", () => {
  it("labels every proposal as proposed and not enforced", () => {
    for (const p of PROPOSED_OPERATION_LIMITS) expect(p.status).toBe("proposed_not_enforced");
  });

  it("derives every proposal from an exact coverage quote for that grade", () => {
    for (const p of PROPOSED_OPERATION_LIMITS) {
      const quotes = coverageFor(p.grade, "whole_numbers").map((l) => l.quote);
      expect(quotes, p.id).toContain(p.derivedFrom);
    }
  });

  it("does not turn a proposal into a bound", () => {
    for (const p of PROPOSED_OPERATION_LIMITS) {
      expect(resolveNumeric(ctx(p.grade, "whole_numbers", p.operation)).status, p.id).toBe(
        "confirmed_no_bound",
      );
    }
  });
});

describe("money in integer cents", () => {
  it("reads rand amounts as cents", () => {
    expect(randToCents("12.50")).toBe(1250);
    expect(randToCents("12.5")).toBe(1250);
    expect(randToCents("12")).toBe(1200);
    expect(randToCents("0.99")).toBe(99);
  });

  it("refuses a fractional cent, negatives and non-amounts", () => {
    expect(randToCents("12.505")).toBeNull();
    expect(randToCents("-3")).toBeNull();
    expect(randToCents("R12")).toBeNull();
    expect(randToCents("")).toBeNull();
  });

  it("formats integer cents as rand text", () => {
    expect(centsToRandText(1250)).toBe("R12.50");
    expect(centsToRandText(7)).toBe("R0.07");
    expect(centsToRandText(-1)).toBeNull();
    expect(centsToRandText(1.5)).toBeNull();
  });

  it("rounds a percentage of cents half up, in integer arithmetic", () => {
    expect(percentOfCents(999, 3333)).toBe(333); // 332.97 cents -> 333
    expect(percentOfCents(10, 500)).toBe(1); // 0.5 cents -> 1 (half up)
    expect(percentOfCents(1000, 1250)).toBe(125); // exact
    expect(percentOfCents(1.5, 1250)).toBeNull();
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
  const lim = (over: Partial<Limit>): Limit => ({
    basis: "official_coverage",
    measure: "digits",
    value: 4,
    operation: "representation",
    terms: null,
    source: { document: "x", page: "1", registrySourceId: "caps-maths-4-6-2011" },
    quote: "q",
    note: "",
    approval: null,
    ...over,
  });
  const withWhole = (limits: Limit[]): GradeNumericPolicy => ({
    ...base,
    skills: { ...base.skills, whole_numbers: { status: "sourced", limits } },
  });

  it("refuses an official limit with no quote", () => {
    expect(
      validateNumericRegistry([
        withWhole([lim({ basis: "official_maximum", measure: "range", quote: null })]),
      ]).join(" "),
    ).toMatch(/needs a source and a quote/);
  });

  it("refuses an official maximum with no value", () => {
    expect(
      validateNumericRegistry([
        withWhole([lim({ basis: "official_maximum", measure: "range", value: null })]),
      ]).join(" "),
    ).toMatch(/needs a value/);
  });

  it("refuses an official limit whose source is not registered", () => {
    expect(
      validateNumericRegistry([
        withWhole([lim({ source: { document: "x", page: "1", registrySourceId: null } })]),
      ]).join(" "),
    ).toMatch(/needs a registered source/);
  });

  it("refuses a source id that is not in the version registry or the reference list", () => {
    expect(
      validateNumericRegistry([
        withWhole([lim({ source: { document: "x", page: "1", registrySourceId: "made-up" } })]),
      ]).join(" "),
    ).toMatch(/not in the version registry/);
  });

  it("refuses an application limit with no approval", () => {
    expect(
      validateNumericRegistry([
        withWhole([
          lim({
            basis: "application_limit",
            measure: "range",
            value: 10,
            source: null,
            quote: null,
            approval: null,
          }),
        ]),
      ]).join(" "),
    ).toMatch(/needs an approval/);
  });

  it("refuses an application limit that claims an official source", () => {
    expect(
      validateNumericRegistry([
        withWhole([
          lim({
            basis: "application_limit",
            measure: "range",
            value: 10,
            quote: null,
            approval: "founder_accepted",
          }),
        ]),
      ]).join(" "),
    ).toMatch(/must not cite an official source/);
  });

  it("refuses an approval on an official limit", () => {
    expect(
      validateNumericRegistry([withWhole([lim({ approval: "founder_accepted" })])]).join(" "),
    ).toMatch(/only an application limit may carry an approval/);
  });

  it("refuses a policy linked to a curriculum version that does not exist", () => {
    expect(
      validateNumericRegistry([{ ...base, versionIds: ["no-such-version"] }]).join(" "),
    ).toMatch(/is not in the version registry/);
  });

  it("refuses a gap with no reason", () => {
    expect(
      validateNumericRegistry([
        {
          ...base,
          skills: { ...base.skills, decimals: { status: "not_yet_sourced", reason: "  " } },
        },
      ]).join(" "),
    ).toMatch(/a gap needs a reason/);
  });

  it("refuses an objective-scoped policy with no objective codes, and a duplicate policy", () => {
    expect(
      validateNumericRegistry([{ ...base, scope: "objective" as const, objectiveCodes: [] }]).join(
        " ",
      ),
    ).toMatch(/needs objective codes/);
    expect(validateNumericRegistry([base, base]).join(" ")).toMatch(/duplicate policy/);
  });
});
