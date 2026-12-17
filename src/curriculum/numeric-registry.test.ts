import { describe, expect, it } from "vitest";
import { CURRICULUM_VERSION_REGISTRY, REFERENCE_SOURCES } from "./version-registry-data";
import type { CurriculumVersionRecord } from "./version-registry";
import {
  numericRegistryReport,
  numericReportSummary,
  RUNTIME_BLOCKED_REASON,
} from "./numeric-registry-report";
import {
  AFRIKAANS_TERMS,
  APPLICATION_CANDIDATES,
  GRADES,
  MAX_PERCENT_HUNDREDTHS,
  MAX_RAND_CENTS,
  NUMERIC_POLICIES,
  NUMERIC_SKILLS,
  PROPOSED_OPERATION_LIMITS,
  REGISTRY_YEAR,
  authoriseNumeric,
  centsToRandText,
  checkWholeNumber,
  coverageFor,
  denominatorRelationshipsFor,
  findAsciiMultiplication,
  parseMathsObjectiveCode,
  percentOfCents,
  REVIEWER_ROLES,
  type ObjectiveMembership,
  VERIFIED_OBJECTIVE_MEMBERSHIP,
  randToCents,
  resolveNumeric,
  validateNumericRegistry,
  type GradeNumericPolicy,
  type Grade,
  type Limit,
  type NumericContext,
  type NumericSkill,
  type RuntimeRequest,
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

  it("applies the stricter operation bound: 50 may be counted, but not used as an addition result in Grade 1", () => {
    expect(checkWholeNumber(1, 50, "counting_objects").ok).toBe(true);
    expect(checkWholeNumber(1, 50, "addition_subtraction_results").ok).toBe(false);
    expect(checkWholeNumber(1, 20, "addition_subtraction_results").ok).toBe(true);
    // No operation stated: the strictest Grade 1 bound (20) applies, so 50 is refused.
    expect(checkWholeNumber(1, 50).ok).toBe(false);
  });

  it("refuses a Grade 1 comparison above 20 and a Grade 2 addition result above 99", () => {
    expect(checkWholeNumber(1, 21, "comparing_ordering").ok).toBe(false);
    expect(checkWholeNumber(2, 100, "addition_subtraction_results").ok).toBe(false);
    expect(checkWholeNumber(2, 99, "addition_subtraction_results").ok).toBe(true);
  });

  it("refuses a Grade 1 count above the 100 safeguard", () => {
    expect(checkWholeNumber(1, 100, "counting_objects").ok).toBe(true);
    expect(checkWholeNumber(1, 101, "counting_objects").ok).toBe(false);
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
    // Grade 7 decimal division by decimals is in Grade 8, not in the Grade 7 column.
    expect(resolveNumeric(ctx(7, "decimals", "division_decimal_by_decimal")).status).toBe(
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

  it("Grade 7 general percentage operations are checked coverage: listed, but no bound, so refused", () => {
    // Checked on SP printed p18 (PDF p22) in CRA5C.3. Coverage is not a generation limit.
    const r = resolveNumeric(ctx(7, "percentages", "percentage_increase_decrease"));
    expect(r.status).toBe("confirmed_no_bound");
  });
});

// ---- CRA5C.3: safeguards -------------------------------------------------------------------------

const bLimit = (over: Partial<Limit>): Limit => ({
  basis: "official_maximum",
  measure: "range",
  value: 50,
  operation: "comparing",
  terms: null,
  source: { document: "test fixture", page: "1", registrySourceId: "caps-maths-7-9-2011" },
  quote: "test fixture quote",
  note: "",
  approval: null,
  role: "any",
  ...over,
});

const g7 = NUMERIC_POLICIES.find((p) => p.grade === 7)!;
const g4 = NUMERIC_POLICIES.find((p) => p.grade === 4)!;

/** A copy of a policy with one skill replaced by the given limits. Test fixtures only. */
const withLimits = (
  base: GradeNumericPolicy,
  skill: NumericSkill,
  limits: Limit[],
  over: Partial<GradeNumericPolicy> = {},
): GradeNumericPolicy => ({
  ...base,
  ...over,
  skills: { ...base.skills, [skill]: { status: "sourced", limits } },
});

/** A version record that passes every activation rule. Test fixture only. */
function versionRecord(
  id: string,
  over: Partial<CurriculumVersionRecord> = {},
): CurriculumVersionRecord {
  const area = {
    status: "complete" as const,
    evidence: ["docs/review/fixture.md"],
    openIssues: [] as string[],
  };
  const qualityEvidence: CurriculumVersionRecord["qualityEvidence"] = {
    sourceAlignment: area,
    contentAudit: area,
    bilingualVerification: area,
    mathematicalAccuracy: area,
    ageAppropriateWording: area,
    simulatedLearnerReasoning: area,
    learnerUsability: area,
    technicalValidation: area,
  };
  return {
    id,
    academicYear: REGISTRY_YEAR,
    grades: [7],
    subjects: ["MATH"],
    sourceAtp: "fixture ATP",
    sources: [
      {
        id: "fixture-atp",
        title: "Fixture ATP",
        path: "docs/sources/fixture.pdf",
        sha256: "a".repeat(64),
        role: "official_atp",
      },
    ],
    missingSources: [],
    status: "approved",
    isActive: true,
    gates: {
      sourcesVerified: true,
      contentAudited: true,
      educationalQualityAssured: true,
      founderApproved: true,
    },
    qualityEvidence,
    educatorFeedback: [],
    notes: [],
    ...over,
  };
}

const APPROVED = [versionRecord("caps-2027-g7-maths")];
const MEMBERS: ObjectiveMembership = {
  "caps-2027-g7-maths": [
    { objectiveCode: "MA-G7-T1-01-02", skill: "fractions", operation: "comparing", term: 1 },
  ],
};
/** Runtime authorisation with the membership map the fixtures use. */
const authorise = (
  r: RuntimeRequest,
  policies: readonly GradeNumericPolicy[] = NUMERIC_POLICIES,
  versions: readonly CurriculumVersionRecord[] = APPROVED,
) => authoriseNumeric(r, policies, versions, MEMBERS);

const req = (over: Partial<RuntimeRequest> = {}): RuntimeRequest => ({
  academicYear: REGISTRY_YEAR,
  grade: 7,
  skill: "fractions",
  operation: "comparing",
  curriculumVersionId: "caps-2027-g7-maths",
  term: 1,
  objectiveCode: "MA-G7-T1-01-02",
  measure: "denominator_max",
  role: "operand",
  ...over,
});

describe("CRA5C.3: objective-specific policy selection", () => {
  const objectivePolicy: GradeNumericPolicy = {
    ...g7,
    scope: "objective",
    objectiveCodes: ["MA-G7-T1-01-02"],
    skills: { ...g7.skills, fractions: { status: "sourced", limits: [bLimit({ value: 50 })] } },
  };

  it("reads grade and term from a maths objective code, and nothing else", () => {
    expect(parseMathsObjectiveCode("MA-G7-T1-01-02")).toEqual({ grade: 7, term: 1 });
    expect(parseMathsObjectiveCode("AFRFAL-G3-T2-02")).toBeNull();
    expect(parseMathsObjectiveCode("MA-G9-T1-01")).toBeNull();
  });

  it("an objective-specific policy applies to its own objective only", () => {
    const policies = [g7, objectivePolicy];
    const own = resolveNumeric(
      ctx(7, "fractions", null, { objectiveCode: "MA-G7-T1-01-02", term: 1 }),
      policies,
    );
    expect(own.status === "bounded" && own.strictest.value).toBe(50);
    const other = resolveNumeric(
      ctx(7, "fractions", null, { objectiveCode: "MA-G7-T2-01-01", term: 2 }),
      policies,
    );
    expect(other.status).toBe("confirmed_no_bound");
  });

  it("refuses an objective from another grade", () => {
    const r = resolveNumeric(ctx(7, "fractions", null, { objectiveCode: "MA-G6-T1-01-01" }));
    expect(r.status).toBe("missing_evidence");
    expect(r.status === "missing_evidence" && r.reason).toContain("belongs to Grade 6");
  });

  it("refuses an objective whose term does not match the stated term", () => {
    const r = resolveNumeric(
      ctx(7, "fractions", null, { objectiveCode: "MA-G7-T1-01-02", term: 2 }),
    );
    expect(r.status === "missing_evidence" && r.reason).toContain("is in term 1");
  });

  it("refuses an invalid term: 0, 5, and a fraction", () => {
    for (const term of [0, 5, 1.5]) {
      const r = resolveNumeric(ctx(7, "fractions", null, { term }));
      expect(r.status, `term ${term}`).toBe("missing_evidence");
    }
  });

  it("refuses a code that is not a maths objective code", () => {
    const r = resolveNumeric(
      ctx(3, "whole_numbers", null, { objectiveCode: "AFRFAL-G3-T2-02-01" }),
    );
    expect(r.status === "missing_evidence" && r.reason).toContain("not a maths objective code");
  });

  it("refuses when two policies claim the same objective", () => {
    const r = resolveNumeric(ctx(7, "fractions", null, { objectiveCode: "MA-G7-T1-01-02" }), [
      g7,
      objectivePolicy,
      objectivePolicy,
    ]);
    expect(r.status === "missing_evidence" && r.reason).toContain("more than one policy");
  });
});

describe("CRA5C.3: bounds are compared only within one measure", () => {
  const mixed = withLimits(g7, "fractions", [
    bLimit({ value: 50, measure: "range", operation: "comparing" }),
    bLimit({ value: 2, measure: "decimal_places", operation: "comparing" }),
  ]);

  it("refuses when the measure is not stated and bounds of several measures exist", () => {
    const r = resolveNumeric(ctx(7, "fractions", "comparing"), [mixed]);
    expect(r.status === "missing_evidence" && r.reason).toContain("more than one measure");
  });

  it("returns only the bound of the measure asked for", () => {
    const range = resolveNumeric(ctx(7, "fractions", "comparing", { measure: "range" }), [mixed]);
    expect(range.status === "bounded" && range.strictest.value).toBe(50);
    const places = resolveNumeric(ctx(7, "fractions", "comparing", { measure: "decimal_places" }), [
      mixed,
    ]);
    expect(places.status === "bounded" && places.strictest.value).toBe(2);
  });

  it("with no bound of the measure asked for, the answer is confirmed_no_bound", () => {
    const r = resolveNumeric(ctx(7, "fractions", "comparing", { measure: "digits" }), [mixed]);
    expect(r.status).toBe("confirmed_no_bound");
  });
});

describe("CRA5C.3: operand and result restrictions are kept apart", () => {
  const fp = withLimits(g4, "whole_numbers", [
    bLimit({ value: 20, role: "result", operation: "addition_subtraction_results" }),
    bLimit({ value: 100, role: "operand", operation: "addition_subtraction_results" }),
  ]);

  it("a result bound does not limit operands", () => {
    const operands = resolveNumeric(
      ctx(4, "whole_numbers", "addition_subtraction_results", { role: "operand" }),
      [fp],
    );
    expect(operands.status === "bounded" && operands.strictest.value).toBe(100);
  });

  it("a result bound limits results", () => {
    const results = resolveNumeric(
      ctx(4, "whole_numbers", "addition_subtraction_results", { role: "result" }),
      [fp],
    );
    expect(results.status === "bounded" && results.strictest.value).toBe(20);
  });

  it("with no role stated, every bound applies (the strictest wins)", () => {
    const any = resolveNumeric(ctx(4, "whole_numbers", "addition_subtraction_results"), [fp]);
    expect(any.status === "bounded" && any.strictest.value).toBe(20);
  });

  it("a general query with no operation still applies the operation-specific bounds (fail-closed)", () => {
    // Grade 1: the official comparison and result ranges (20) are stricter than the safeguard (100).
    const general = resolveNumeric(ctx(1, "whole_numbers", null));
    expect(general.status === "bounded" && general.strictest.value).toBe(20);
    expect(checkWholeNumber(1, 21).ok).toBe(false);
  });

  it("a result-only bound leaves the operands with no bound", () => {
    const onlyResult = withLimits(g4, "whole_numbers", [
      bLimit({ value: 20, role: "result", operation: "addition_subtraction_results" }),
    ]);
    const r = resolveNumeric(
      ctx(4, "whole_numbers", "addition_subtraction_results", { role: "operand" }),
      [onlyResult],
    );
    expect(r.status).toBe("confirmed_no_bound");
  });

  it("checkWholeNumber applies the role it is given", () => {
    expect(checkWholeNumber(1, 20, "addition_subtraction_results", "result").ok).toBe(true);
    expect(checkWholeNumber(1, 21, "addition_subtraction_results", "result").ok).toBe(false);
    expect(checkWholeNumber(1, 21, "addition_subtraction_results").ok).toBe(false);
  });

  it("a rule can only limit an operand or result if it is a range rule (validator)", () => {
    const errors = validateNumericRegistry([
      withLimits(g4, "whole_numbers", [bLimit({ measure: "digits", role: "result", value: 4 })]),
    ]);
    expect(errors.join("\n")).toContain("only a range rule");
  });
});

describe("CRA5C.3: runtime generation permission is stricter than lookup", () => {
  it("refuses everything on the live registry, because no version is approved", () => {
    const r = authoriseNumeric(req());
    expect(r.status).toBe("refused");
    expect(r.status === "refused" && r.reason).toContain("draft, not approved");
  });

  it("refuses an approved version when the lookup has no bound (coverage is not permission)", () => {
    const r = authorise(req({ operation: "comparing" }), NUMERIC_POLICIES, APPROVED);
    expect(r.status === "refused" && r.reason).toContain("confirmed_no_bound");
  });

  it("permits a bound that is linked to an approved version", () => {
    const linked = withLimits(
      g7,
      "fractions",
      [bLimit({ value: 50, operation: "comparing", measure: "denominator_max" })],
      { versionIds: ["caps-2027-g7-maths"] },
    );
    const r = authorise(req(), [linked], APPROVED);
    expect(r.status === "permitted" && r.bound.value).toBe(50);
  });

  it("refuses a bound that is not linked to the version asked for", () => {
    const unlinked = withLimits(
      g7,
      "fractions",
      [bLimit({ operation: "comparing", measure: "denominator_max" })],
      {
        versionIds: [],
      },
    );
    const r = authorise(req(), [unlinked], APPROVED);
    expect(r.status === "refused" && r.reason).toContain("is linked to curriculum version");
  });

  it("never permits a provisional offline value", () => {
    const provisional = withLimits(
      g7,
      "fractions",
      [
        bLimit({
          basis: "application_limit",
          value: 50,
          source: null,
          approval: "provisional_offline",
          operation: "comparing",
          measure: "denominator_max",
        }),
      ],
      { versionIds: ["caps-2027-g7-maths"] },
    );
    const r = authorise(req(), [provisional], APPROVED);
    expect(r.status === "refused" && r.reason).toContain("provisional offline");
  });

  it("permits a founder-accepted application limit only through an approved version", () => {
    const accepted = withLimits(
      g7,
      "fractions",
      [
        bLimit({
          basis: "application_limit",
          value: 50,
          source: null,
          approval: "founder_accepted",
          operation: "comparing",
          measure: "denominator_max",
        }),
      ],
      { versionIds: ["caps-2027-g7-maths"] },
    );
    expect(authorise(req(), [accepted], APPROVED).status).toBe("permitted");
    expect(
      authorise(
        req(),
        [accepted],
        [versionRecord("caps-2027-g7-maths", { status: "draft", isActive: false })],
      ).status,
    ).toBe("refused");
  });

  it("refuses an unknown curriculum version", () => {
    const r = authorise(req({ curriculumVersionId: "not-a-version" }), NUMERIC_POLICIES, APPROVED);
    expect(r.status === "refused" && r.reason).toContain("is not in the registry");
  });

  it("permits only the exact verified scope: wrong operation, term or skill is refused", () => {
    const linked = withLimits(
      g7,
      "fractions",
      [bLimit({ value: 50, operation: "comparing", measure: "denominator_max" })],
      { versionIds: ["caps-2027-g7-maths"] },
    );
    expect(authorise(req(), [linked], APPROVED).status).toBe("permitted");
    const wrongOp = authorise(req({ operation: "ordering" }), [linked], APPROVED);
    expect(wrongOp.status === "refused" && wrongOp.reason).toContain(
      "not verified for fractions / ordering",
    );
    const wrongSkill = authorise(req({ skill: "decimals" }), [linked], APPROVED);
    expect(wrongSkill.status === "refused" && wrongSkill.reason).toContain(
      "not verified for decimals",
    );
    const wrongTerm = authorise(req({ term: 3 }), [linked], APPROVED);
    expect(wrongTerm.status === "refused" && wrongTerm.reason).toContain("term 3");
  });

  it("a null or blank operation can never match a verified scope", () => {
    const linked = withLimits(
      g7,
      "fractions",
      [bLimit({ value: 50, operation: "comparing", measure: "denominator_max" })],
      { versionIds: ["caps-2027-g7-maths"] },
    );
    for (const operation of [null, undefined, "", "   "] as const) {
      const r = authorise(req({ operation: operation as unknown as string }), [linked], APPROVED);
      expect(r.status, String(operation)).toBe("refused");
    }
  });

  it("the reviewer roles are the stored roles, not personal names (D4)", () => {
    expect([...REVIEWER_ROLES]).toEqual(["cra6-reviewer", "numeric-reviewer", "founder"]);
  });

  it("refuses each missing runtime field, even when the caller ignores the type", () => {
    const cases: Partial<Record<keyof RuntimeRequest, unknown>>[] = [
      { curriculumVersionId: "" },
      { term: undefined },
      { objectiveCode: "" },
      { operation: "" },
      { operation: "   " },
      { measure: undefined },
      { role: undefined },
    ];
    for (const over of cases) {
      const r = authorise({ ...req(), ...over } as RuntimeRequest, NUMERIC_POLICIES, APPROVED);
      expect(r.status, JSON.stringify(over)).toBe("refused");
    }
  });

  it("refuses a request whose objective is in another term", () => {
    const r = authorise(req({ term: 2 }), NUMERIC_POLICIES, APPROVED);
    expect(r.status === "refused" && r.reason).toContain(
      "not verified for fractions / comparing / term 2",
    );
  });
});

describe("CRA5C.3: source findings from the rendered PDFs", () => {
  it("Grade 6 percentages of whole numbers: IP printed p16 (PDF p21)", () => {
    const l = coverageFor(6, "percentages")[0];
    expect(l.operation).toBe("percent_of_whole_numbers");
    expect(l.source?.page).toContain("PDF p21");
  });

  it("Grade 7 fractions extend to thousandths: SP printed p17 (PDF p21)", () => {
    const l = coverageFor(7, "fractions").find((x) => x.quote === "Extend to thousandths");
    expect(l?.source?.page).toContain("PDF p21");
  });

  it("Grade 7 percentages: the three general rows, SP printed p18 (PDF p22)", () => {
    const ops = [
      "percent_of_part_of_whole",
      "percentage_increase_decrease",
      "contextual_percentage_problems",
    ];
    const rows = coverageFor(7, "percentages");
    for (const op of ops) {
      const row = rows.find((l) => l.operation === op);
      expect(row, op).toBeDefined();
      expect(row?.source?.page).toContain("PDF p22");
    }
  });

  it("Grade 7 decimal calculations: addition, subtraction and multiplication listed (SP printed p19)", () => {
    const ops = [
      "addition_subtraction",
      "multiply_decimal_by_whole_number",
      "multiply_decimal_by_decimal",
      "divide_decimal_by_whole_number",
    ];
    const rows = coverageFor(7, "decimals");
    for (const op of ops) {
      const row = rows.find((l) => l.operation === op);
      expect(row, op).toBeDefined();
      expect(row?.source?.page).toContain("PDF p23");
    }
    expect(rows.find((l) => l.operation === "addition_subtraction")?.value).toBe(3);
    expect(rows.find((l) => l.operation === "divide_decimal_by_whole_number")?.value).toBe(3);
  });

  it("Grade 7 division of decimals by decimals is not in the Grade 7 column: refused", () => {
    const r = resolveNumeric(ctx(7, "decimals", "division_decimal_by_decimal"));
    expect(r.status).toBe("missing_evidence");
  });

  it("coverage is never a ceiling: every Grade 7 decimal and percentage coverage row is refused for generation", () => {
    const rows: { skill: NumericSkill; op: string | null }[] = [
      ...coverageFor(7, "decimals").map((l) => ({ skill: "decimals" as const, op: l.operation })),
      ...coverageFor(7, "percentages").map((l) => ({
        skill: "percentages" as const,
        op: l.operation,
      })),
    ];
    expect(rows.length).toBeGreaterThan(0);
    for (const { skill, op } of rows) {
      const r = resolveNumeric(ctx(7, skill, op));
      expect(r.status, `${skill} ${op}`).toBe("confirmed_no_bound");
    }
  });
});

describe("CRA5C.3: integer-cent money", () => {
  it("parses English and Afrikaans decimal marks to the same cents", () => {
    expect(randToCents("12.50")).toBe(1250);
    expect(randToCents("12,50")).toBe(1250);
    expect(randToCents("12.5")).toBe(1250);
    expect(randToCents("12")).toBe(1200);
    expect(randToCents("0,05")).toBe(5);
  });

  it("refuses sign, thousands separators, a third decimal place, empty and oversize text", () => {
    for (const bad of [
      "R12",
      "-1",
      "1 000",
      "12.345",
      "",
      "1000000000",
      "1234567890123",
      "12.5.0",
    ]) {
      expect(randToCents(bad), bad).toBeNull();
    }
  });

  it("accepts the largest amount and refuses one cent more", () => {
    expect(randToCents("999999999.99")).toBe(MAX_RAND_CENTS);
    expect(randToCents("1000000000.00")).toBeNull();
  });

  it("formats with the decimal mark of the locale, and round-trips", () => {
    expect(centsToRandText(1250)).toBe("R12.50");
    expect(centsToRandText(1250, "af")).toBe("R12,50");
    expect(centsToRandText(0)).toBe("R0.00");
    expect(centsToRandText(MAX_RAND_CENTS)).toBe("R999999999.99");
    // The "R" sign is for display only; the parser takes the number itself.
    const number = (s: string | null) => (s ?? "").replace(/^R/, "");
    for (const c of [0, 1, 5, 99, 100, 1250, 123456789]) {
      expect(randToCents(number(centsToRandText(c, "af")))).toBe(c);
      expect(randToCents(number(centsToRandText(c, "en")))).toBe(c);
    }
  });

  it("refuses formatting for non-cents, negatives, unsafe numbers and amounts above the ceiling", () => {
    for (const bad of [
      -1,
      1.5,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      MAX_RAND_CENTS + 1,
      Number.MAX_SAFE_INTEGER,
    ]) {
      expect(centsToRandText(bad), String(bad)).toBeNull();
    }
  });

  it("rounds a percentage of cents half up (a half cent goes up)", () => {
    expect(percentOfCents(50, 5000)).toBe(25);
    expect(percentOfCents(1, 5000)).toBe(1);
    expect(percentOfCents(1, 4999)).toBe(0);
    expect(percentOfCents(2, 2500)).toBe(1);
    expect(percentOfCents(3, 3333)).toBe(1);
  });

  it("is exact at the largest amount, where a floating-point product would lose cents", () => {
    // 1% of R999 999 999.99 is 1 000 000 000 cents (half up from 999 999 999.99).
    expect(percentOfCents(MAX_RAND_CENTS, 100)).toBe(1_000_000_000);
  });

  it("refuses a result above the money ceiling, even when both inputs are in range", () => {
    // 10 000% of the largest amount would be 100 times the ceiling: refused, not returned.
    expect(percentOfCents(MAX_RAND_CENTS, MAX_PERCENT_HUNDREDTHS)).toBeNull();
    // 100.01% of the largest amount is just above the ceiling: refused.
    expect(percentOfCents(MAX_RAND_CENTS, 10001)).toBeNull();
  });

  it("allows a result exactly at the ceiling", () => {
    expect(percentOfCents(MAX_RAND_CENTS, 10000)).toBe(MAX_RAND_CENTS);
    expect(percentOfCents(MAX_RAND_CENTS - 1, 10000)).toBe(MAX_RAND_CENTS - 1);
  });

  it("refuses out-of-range inputs to percentOfCents", () => {
    expect(percentOfCents(MAX_RAND_CENTS + 1, 100)).toBeNull();
    expect(percentOfCents(Number.MAX_SAFE_INTEGER, 100)).toBeNull();
    expect(percentOfCents(10, MAX_PERCENT_HUNDREDTHS + 1)).toBeNull();
    expect(percentOfCents(1.5, 100)).toBeNull();
    expect(percentOfCents(-1, 100)).toBeNull();
  });
});

describe("CRA5C.3: validator refuses each new unsafe shape", () => {
  const lim = (over: Partial<Limit>): Limit => bLimit({ ...over });
  const errorsFor = (policy: GradeNumericPolicy) => validateNumericRegistry([policy]).join("\n");

  it("an objective policy whose code belongs to another grade", () => {
    expect(errorsFor({ ...g4, scope: "objective", objectiveCodes: ["MA-G6-T1-01-01"] })).toContain(
      "belongs to Grade 6",
    );
  });

  it("a grade-level policy that lists objective codes", () => {
    expect(errorsFor({ ...g4, objectiveCodes: ["MA-G4-T1-01-01"] })).toContain(
      "grade scope must not list objective codes",
    );
  });

  it("an objective code that is not a maths code", () => {
    expect(errorsFor({ ...g4, scope: "objective", objectiveCodes: ["AFRFAL-G4-T1-01"] })).toContain(
      "not a maths objective code",
    );
  });

  it("a rule with no measure that still has a value", () => {
    expect(
      errorsFor(withLimits(g4, "whole_numbers", [lim({ measure: "none", value: 3 })])),
    ).toContain("takes no value");
  });

  it("an application limit with no value", () => {
    expect(
      errorsFor(
        withLimits(g4, "whole_numbers", [
          lim({
            basis: "application_limit",
            value: null,
            source: null,
            approval: "founder_accepted",
          }),
        ]),
      ),
    ).toContain("an application limit needs a value");
  });

  it("the live registry is still valid", () => {
    expect(validateNumericRegistry()).toEqual([]);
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
    role: "any",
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

describe("CRA5D: runtime safeguards", () => {
  const gradeBounds = (limits: Limit[]) =>
    withLimits(g7, "fractions", limits, { versionIds: ["caps-2027-g7-maths"] });

  it("1. refuses a version that passes status but fails a gate, is inactive, or is a different year, grade or subject", () => {
    const cases: [CurriculumVersionRecord, string][] = [
      [
        versionRecord("caps-2027-g7-maths", {
          gates: { ...versionRecord("x").gates, founderApproved: false },
        }),
        'gate "founderApproved" not passed',
      ],
      [versionRecord("caps-2027-g7-maths", { isActive: false }), "not usable"],
      [versionRecord("caps-2027-g7-maths", { academicYear: 2026 }), "is for 2026"],
      [versionRecord("caps-2027-g7-maths", { grades: [6] }), "does not cover Grade 7"],
      [versionRecord("caps-2027-g7-maths", { subjects: ["ENG"] }), "does not cover Mathematics"],
      [
        versionRecord("caps-2027-g7-maths", {
          qualityEvidence: {
            ...versionRecord("x").qualityEvidence,
            contentAudit: { status: "partial", evidence: [], openIssues: [] },
          },
        }),
        "quality evidence",
      ],
    ];
    for (const [version, text] of cases) {
      const linked = gradeBounds([
        bLimit({ value: 50, operation: "comparing", measure: "denominator_max" }),
      ]);
      const r = authorise(req(), [linked], [version]);
      expect(r.status, text).toBe("refused");
      expect(r.status === "refused" && r.reason).toContain(text);
    }
  });

  it("1b. a retired version is never usable, even when everything else passes", () => {
    const linked = gradeBounds([
      bLimit({ value: 50, operation: "comparing", measure: "denominator_max" }),
    ]);
    const r = authorise(
      req(),
      [linked],
      [versionRecord("caps-2027-g7-maths", { status: "retired", isActive: false })],
    );
    expect(r.status).toBe("refused");
  });

  it("2. refuses an objective code that is well formed but not verified in the version", () => {
    const linked = gradeBounds([
      bLimit({ value: 50, operation: "comparing", measure: "denominator_max" }),
    ]);
    const r = authoriseNumeric(req(), [linked], APPROVED, {});
    expect(r.status === "refused" && r.reason).toContain(
      "is not verified for fractions / comparing / term 1",
    );
    const other = authoriseNumeric(
      req({ objectiveCode: "MA-G7-T1-09-09" }),
      [linked],
      APPROVED,
      MEMBERS,
    );
    expect(other.status === "refused" && other.reason).toContain("not verified");
  });

  it("2b. the live membership map is empty, so no objective is verified yet", () => {
    expect(Object.keys(VERIFIED_OBJECTIVE_MEMBERSHIP)).toHaveLength(0);
  });

  it("3. an objective-specific bound cannot loosen a grade-level bound", () => {
    const gradeLevel = gradeBounds([
      bLimit({ value: 20, operation: null, measure: "denominator_max" }),
    ]);
    const objective: GradeNumericPolicy = {
      ...g7,
      scope: "objective",
      objectiveCodes: ["MA-G7-T1-01-02"],
      versionIds: ["caps-2027-g7-maths"],
      skills: {
        ...g7.skills,
        fractions: {
          status: "sourced",
          limits: [bLimit({ value: 50, operation: null, measure: "denominator_max" })],
        },
      },
    };
    const r = resolveNumeric(
      ctx(7, "fractions", null, {
        objectiveCode: "MA-G7-T1-01-02",
        term: 1,
        curriculumVersionId: "caps-2027-g7-maths",
      }),
      [gradeLevel, objective],
    );
    expect(r.status === "bounded" && r.strictest.value).toBe(20);
  });

  it("3b. a grade-level restriction is still applied when an objective policy is selected", () => {
    const restriction = bLimit({
      basis: "official_restriction",
      value: null,
      measure: "none",
      operation: null,
      quote: "restriction fixture",
    });
    const gradeLevel = gradeBounds([
      restriction,
      bLimit({ value: 100, operation: null, measure: "denominator_max" }),
    ]);
    const objective: GradeNumericPolicy = {
      ...g7,
      scope: "objective",
      objectiveCodes: ["MA-G7-T1-01-02"],
      versionIds: ["caps-2027-g7-maths"],
      skills: {
        ...g7.skills,
        fractions: {
          status: "sourced",
          limits: [bLimit({ value: 500, operation: null, measure: "denominator_max" })],
        },
      },
    };
    const r = resolveNumeric(
      ctx(7, "fractions", null, { objectiveCode: "MA-G7-T1-01-02", term: 1 }),
      [gradeLevel, objective],
    );
    expect(r.status === "bounded" && r.restrictions.map((l) => l.quote)).toContain(
      "restriction fixture",
    );
    expect(r.status === "bounded" && r.strictest.value).toBe(100);
  });

  it("3c. an objective policy cannot stand alone when the grade-level evidence is not sourced", () => {
    const gradeLevel: GradeNumericPolicy = {
      ...g7,
      skills: { ...g7.skills, fractions: { status: "not_yet_sourced", reason: "fixture" } },
    };
    const objective: GradeNumericPolicy = {
      ...g7,
      scope: "objective",
      objectiveCodes: ["MA-G7-T1-01-02"],
      skills: {
        ...g7.skills,
        fractions: {
          status: "sourced",
          limits: [bLimit({ value: 50, operation: null, measure: "denominator_max" })],
        },
      },
    };
    const r = resolveNumeric(
      ctx(7, "fractions", null, { objectiveCode: "MA-G7-T1-01-02", term: 1 }),
      [gradeLevel, objective],
    );
    expect(r.status === "missing_evidence" && r.reason).toContain("cannot stand alone");
  });

  it("4. an operation available only in another term gets no permission from general bounds", () => {
    const limits = [
      bLimit({
        value: 100,
        operation: "division",
        terms: [2],
        measure: "denominator_max",
        role: "any",
      }),
      bLimit({ value: 999, operation: null, measure: "denominator_max" }),
    ];
    const policies = [gradeBounds(limits)];
    const inTerm1 = resolveNumeric(
      ctx(7, "fractions", "division", { term: 1, objectiveCode: "MA-G7-T1-01-02" }),
      policies,
    );
    expect(inTerm1.status).toBe("missing_evidence");
    expect(inTerm1.status === "missing_evidence" && inTerm1.reason).toContain(
      "not available in term 1",
    );
    const inTerm2 = resolveNumeric(ctx(7, "fractions", "division", { term: 2 }), policies);
    expect(inTerm2.status === "bounded" && inTerm2.strictest.value).toBe(100);
  });

  it("4b. a term-restricted rule is not silently dropped when no term is stated", () => {
    const limits = [
      bLimit({ value: 100, operation: "division", terms: [2], measure: "denominator_max" }),
      bLimit({ value: 999, operation: null, measure: "denominator_max" }),
    ];
    const policies = [gradeBounds(limits)];
    const noTerm = resolveNumeric(ctx(7, "fractions", "division", { term: null }), policies);
    expect(noTerm.status === "missing_evidence" && noTerm.reason).toContain("state the term");
    const noTermGeneral = resolveNumeric(ctx(7, "fractions", null, { term: null }), policies);
    expect(noTermGeneral.status).toBe("missing_evidence");
  });

  it("4c. a general bound with no term-restricted rule still answers when no term is stated", () => {
    const policies = [
      gradeBounds([bLimit({ value: 999, operation: null, measure: "denominator_max" })]),
    ];
    const r = resolveNumeric(ctx(7, "fractions", null, { term: null }), policies);
    expect(r.status === "bounded" && r.strictest.value).toBe(999);
  });
});

describe("CRA5D: read-only report", () => {
  it("has one row per grade and skill, every row blocked, and totals that add up", () => {
    const rows = numericRegistryReport();
    expect(rows).toHaveLength(GRADES.length * NUMERIC_SKILLS.length);
    const summary = numericReportSummary(rows);
    expect(summary.rows).toBe(rows.length);
    expect(summary.sourced + summary.notYetSourced).toBe(rows.length);
    expect(summary.runtimeBlocked).toBe(rows.length);
    expect(rows.every((r) => r.runtime === "blocked")).toBe(true);
  });

  it("shows coverage-only skills as sourced with no bound, and some skills with a bound", () => {
    const rows = numericRegistryReport();
    // Grade 7 fractions are sourced for coverage ("extend to thousandths"), with no generation bound.
    const g7Fractions = rows.find((r) => r.grade === 7 && r.skill === "fractions");
    expect(g7Fractions?.status).toBe("sourced");
    expect(g7Fractions?.boundCount).toBe(0);
    expect(rows.some((r) => r.boundCount > 0)).toBe(true);
    const none = numericRegistryReport([]);
    expect(none.every((r) => r.status === "not_yet_sourced" && r.boundCount === 0)).toBe(true);
  });

  it("reports the blocked reason as a CRA6 dependency", () => {
    expect(RUNTIME_BLOCKED_REASON).toContain("CRA6");
  });
});
