/**
 * Numerical policy registry (CRA5C, corrected in CRA5C.1 and CRA5C.2). The shared curriculum
 * reference for the Practice Centre, the teaching engine and educational games: what the curriculum
 * expects, what a generated question may use, and where each rule comes from.
 *
 * Three kinds of answer are kept apart, because none of them is permission on its own:
 * - Coverage: what the official document expects learners to work with ("at least 4-digit numbers").
 *   It describes the curriculum. It is never a ceiling.
 * - Restriction: something the curriculum confirms learners are not expected to do.
 * - Bound: the largest size a generated question may use. Only an official maximum, or an
 *   application limit that the founder has accepted, gives a bound.
 *
 * Lookup (`resolveNumeric`) asks for one context: academic year, grade, skill, operation, term and
 * objective. It returns one of four results. Only `bounded` lets a generator go up to a value.
 * `missing_evidence` (not checked, or the operation is not listed) and `confirmed_no_bound` (checked,
 * but no bound recorded) both refuse generation. A missing record is never permission.
 *
 * Pure functions and data only. No database, no clock, no environment variables.
 */
import { CURRICULUM_VERSION_REGISTRY, REFERENCE_SOURCES } from "./version-registry-data";

export type Grade = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const GRADES: readonly Grade[] = [1, 2, 3, 4, 5, 6, 7];

/** The academic year the registry's policies are written for. */
export const REGISTRY_YEAR = 2027;

export const NUMERIC_SKILLS = [
  "whole_numbers",
  "fractions",
  "decimals",
  "percentages",
  "money",
  "notation",
] as const;
export type NumericSkill = (typeof NUMERIC_SKILLS)[number];

/**
 * What a rule measures:
 * - `digits`: the number of digits of a whole number.
 * - `range`: a number range, up to a value (counting, comparing, ordering, adding to a total).
 * - `denominator_max`: the largest denominator named.
 * - `denominator_digits`: the number of digits of a denominator.
 * - `decimal_places`: the number of decimal places.
 * - `none`: a non-numeric expectation (a list of operations or contexts).
 */
export const MEASURES = [
  "digits",
  "range",
  "denominator_max",
  "denominator_digits",
  "decimal_places",
  "none",
] as const;
export type Measure = (typeof MEASURES)[number];

export type Basis =
  | "official_maximum"
  | "official_coverage"
  | "official_restriction"
  | "application_limit"
  | "founder_decision";

/** Who accepted an application limit. Missing for every other kind of rule. */
export const APPROVALS = ["founder_accepted", "provisional_offline"] as const;
export type Approval = (typeof APPROVALS)[number];

/** Where a rule comes from. `registrySourceId` must be in the version registry or the reference list. */
export interface SourceRef {
  document: string;
  page: string;
  registrySourceId: string | null;
}

export interface Limit {
  basis: Basis;
  measure: Measure;
  value: number | null;
  /** The operation the rule is about, for example "addition_subtraction_results". Null = any operation. */
  operation: string | null;
  /** The terms the rule applies to. Null = every term. Not yet extracted for any rule. */
  terms: readonly number[] | null;
  source: SourceRef | null;
  /** The official wording, copied from the source. Null for app choices and founder decisions. */
  quote: string | null;
  note: string;
  approval: Approval | null;
}

export type SkillStatus =
  /** The source was checked for this skill. Operations not listed are missing evidence. */
  | { status: "sourced"; limits: Limit[]; note?: string }
  /** Not checked yet. A reason is required, so a gap is never mistaken for a rule. */
  | { status: "not_yet_sourced"; reason: string };

export interface GradeNumericPolicy {
  grade: Grade;
  academicYear: number;
  /** Curriculum version records this policy is linked to. Empty = not yet linked to any version. */
  versionIds: readonly string[];
  /** "grade": applies to every objective of the grade. "objective": only the listed codes. */
  scope: "grade" | "objective";
  objectiveCodes: string[];
  skills: Record<NumericSkill, SkillStatus>;
}

/** Rules that apply to every grade, for every skill that uses them. */
export const GLOBAL_RULES: readonly {
  id: string;
  skill: NumericSkill;
  basis: Basis;
  rule: string;
  note: string;
}[] = [
  {
    id: "multiplication-sign",
    skill: "notation",
    basis: "founder_decision",
    rule: "Multiplication is written with the sign ×, never with the letter x between numbers.",
    note: "Founder decision (CRA5 message). The letter x is for algebraic variables only.",
  },
  {
    id: "money-integer-cents",
    skill: "money",
    basis: "founder_decision",
    rule: "Stored and payable amounts are integer cents. Percentage calculations round half up to whole cents.",
    note: "Founder approved the whole-cent rule (CRA5C.2). Helpers: randToCents, percentOfCents, centsToRandText.",
  },
];

/**
 * Pizza Shop denominator ranges (mobile branch, read-only review). Kept as provisional offline
 * generator settings. They are not live curriculum permissions and runtime lookup never returns them.
 */
export const APPLICATION_CANDIDATES: readonly {
  id: string;
  grade: Grade;
  skill: NumericSkill;
  status: "provisional_offline";
  description: string;
  values: number[];
}[] = [
  {
    id: "g4-same-denominator-addition",
    grade: 4,
    skill: "fractions",
    status: "provisional_offline",
    description:
      "Same-denominator addition: template denominators 3 to 8 (a template choice, not a curriculum ceiling)",
    values: [3, 4, 5, 6, 7, 8],
  },
  {
    id: "g5-fraction-templates",
    grade: 5,
    skill: "fractions",
    status: "provisional_offline",
    description: "Fraction templates: denominators 2 to 12",
    values: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
  {
    id: "g6-related-denominators",
    grade: 6,
    skill: "fractions",
    status: "provisional_offline",
    description:
      "Related-denominator addition: 2, 3, 4, 6, 8, 10, 12 (CAPS allows one denominator to be a multiple of the other)",
    values: [2, 3, 4, 6, 8, 10, 12],
  },
  {
    id: "g7-unrelated-denominators",
    grade: 7,
    skill: "fractions",
    status: "provisional_offline",
    description:
      "Unrelated-denominator addition: 2 to 12 (CAPS allows unrelated denominators from Grade 7; the 2 to 12 range is not sourced)",
    values: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
];

/**
 * Proposed objective-level operation limits for Grades 4 to 7. They are derived from the CAPS
 * "at least N-digit" coverage for each operation: the largest number of digits the curriculum names.
 * They are proposals for the founder. They are not CAPS maxima, not enforced, and not yet mapped to
 * objective codes (CRA6 maps them to the topic map).
 */
export const PROPOSED_OPERATION_LIMITS: readonly {
  id: string;
  grade: Grade;
  operation: string;
  status: "proposed_not_enforced";
  description: string;
  maxima: Record<string, number>;
  derivedFrom: string;
}[] = [
  {
    id: "g4-whole-addsub",
    grade: 4,
    operation: "addition_subtraction",
    status: "proposed_not_enforced",
    description: "Operands and results up to 4 digits (9 999)",
    maxima: { operand: 9999 },
    derivedFrom: "Addition and subtraction of whole numbers of at least 4 digits.",
  },
  {
    id: "g4-whole-mult",
    grade: 4,
    operation: "multiplication",
    status: "proposed_not_enforced",
    description: "Factors up to 2 digits (99 × 99)",
    maxima: { factor: 99 },
    derivedFrom: "Multiplication of at least whole 2-digit by 2-digit numbers.",
  },
  {
    id: "g4-whole-div",
    grade: 4,
    operation: "division",
    status: "proposed_not_enforced",
    description: "Dividend up to 3 digits (999), divisor one digit (9)",
    maxima: { dividend: 999, divisor: 9 },
    derivedFrom: "Division of at least whole 3-digit by 1-digit numbers.",
  },
  {
    id: "g5-whole-addsub",
    grade: 5,
    operation: "addition_subtraction",
    status: "proposed_not_enforced",
    description: "Operands and results up to 5 digits (99 999)",
    maxima: { operand: 99999 },
    derivedFrom: "Addition and subtraction of whole numbers of at least 5 digits.",
  },
  {
    id: "g5-whole-mult",
    grade: 5,
    operation: "multiplication",
    status: "proposed_not_enforced",
    description: "3-digit by 2-digit (999 × 99)",
    maxima: { factorA: 999, factorB: 99 },
    derivedFrom: "Multiplication of at least whole 3-digit by 2-digit numbers.",
  },
  {
    id: "g5-whole-div",
    grade: 5,
    operation: "division",
    status: "proposed_not_enforced",
    description: "3-digit by 2-digit (dividend 999, divisor 99)",
    maxima: { dividend: 999, divisor: 99 },
    derivedFrom: "Division of at least whole 3-digit by 2-digit numbers.",
  },
  {
    id: "g6-whole-addsub",
    grade: 6,
    operation: "addition_subtraction",
    status: "proposed_not_enforced",
    description: "Operands and results up to 6 digits (999 999)",
    maxima: { operand: 999999 },
    derivedFrom: "Addition and subtraction of whole numbers of at least 6 digits.",
  },
  {
    id: "g6-whole-mult",
    grade: 6,
    operation: "multiplication",
    status: "proposed_not_enforced",
    description: "4-digit by 3-digit (9 999 × 999)",
    maxima: { factorA: 9999, factorB: 999 },
    derivedFrom: "Multiplication of at least whole 4-digit by 3-digit numbers.",
  },
  {
    id: "g6-whole-div",
    grade: 6,
    operation: "division",
    status: "proposed_not_enforced",
    description: "4-digit by 3-digit (dividend 9 999, divisor 999)",
    maxima: { dividend: 9999, divisor: 999 },
    derivedFrom: "Division of at least whole 4-digit by 3-digit numbers.",
  },
  {
    id: "g7-whole-addsub",
    grade: 7,
    operation: "addition_subtraction",
    status: "proposed_not_enforced",
    description: "Operands and results up to 6 digits (999 999)",
    maxima: { operand: 999999 },
    derivedFrom: "Addition and subtraction of whole numbers to at least 6-digit numbers",
  },
  {
    id: "g7-whole-mult",
    grade: 7,
    operation: "multiplication",
    status: "proposed_not_enforced",
    description: "4-digit by 2-digit (9 999 × 99)",
    maxima: { factorA: 9999, factorB: 99 },
    derivedFrom: "Multiplication of at least whole 4-digit by 2-digit numbers",
  },
  {
    id: "g7-whole-div",
    grade: 7,
    operation: "division",
    status: "proposed_not_enforced",
    description: "4-digit by 2-digit (dividend 9 999, divisor 99)",
    maxima: { dividend: 9999, divisor: 99 },
    derivedFrom: "Division of at least whole 4-digit by 2-digit numbers",
  },
];

/** Afrikaans terms from the KABV Intermediate Phase file (registered reference source). */
export const AFRIKAANS_TERMS: readonly {
  english: string;
  afrikaans: string;
  source: string;
  note: string;
}[] = [
  {
    english: "financial contexts",
    afrikaans: "finansiële kontekste",
    source: "kabv-if-wiskunde-4-6-2011",
    note: "Found in the Grade 4-5 Solving problems rows (page to confirm).",
  },
  {
    english: "common fractions",
    afrikaans: "gewone breuke",
    source: "kabv-if-wiskunde-4-6-2011",
    note: "Fractions topic heading (page to confirm).",
  },
  {
    english: "decimal fractions",
    afrikaans: "desimale breuke",
    source: "kabv-if-wiskunde-4-6-2011",
    note: "Decimal topic heading (page to confirm).",
  },
  {
    english: "percentages",
    afrikaans: "persentasies",
    source: "kabv-if-wiskunde-4-6-2011",
    note: "Percentage topic heading (page to confirm).",
  },
  {
    english: "at least",
    afrikaans: "minstens",
    source: "kabv-if-wiskunde-4-6-2011",
    note: "Used for every 'at least' coverage row (page to confirm).",
  },
];

const notYet = (reason: string): SkillStatus => ({ status: "not_yet_sourced", reason });
const checkedEmpty = (note: string): SkillStatus => ({ status: "sourced", limits: [], note });

type LimitInit = Pick<
  Limit,
  "basis" | "measure" | "value" | "operation" | "source" | "quote" | "note"
> &
  Partial<Pick<Limit, "approval" | "terms">>;

function L(init: LimitInit): Limit {
  return { terms: null, approval: null, ...init };
}

const FP_SRC = "CAPS Mathematics Foundation Phase Grades R-3 (2011), English";
const IP_SRC = "CAPS Mathematics Intermediate Phase Grades 4-6 (2011)";
const SP_SRC = "CAPS Mathematics Senior Phase Grades 7-9 (2011)";
const fp = (page: string): SourceRef => ({
  document: FP_SRC,
  page,
  registrySourceId: "caps-maths-fp-1-3-2011",
});
const ip = (page: string): SourceRef => ({
  document: IP_SRC,
  page,
  registrySourceId: "caps-maths-4-6-2011",
});
const sp = (page: string): SourceRef => ({
  document: SP_SRC,
  page,
  registrySourceId: "caps-maths-7-9-2011",
});

const FP_COUNTING = fp("PDF p23 (printed p18)");
const FP_COMPARE = fp("PDF p25 (printed p20)");
const FP_ADD_ROW = fp("PDF p27 (printed p22)");
const FP_NAMING = fp("PDF p28 (printed p23)");
const IP_WHOLE = ip("printed p14 (PDF p19)");
const IP_FRACTIONS = ip("printed p16 (PDF p21)");
const IP_DECIMALS = ip("printed p17 (PDF p22)");
const IP_FINANCE = ip("printed p15 (PDF p20)");
const SP_WHOLE = sp("printed p13 (PDF p17)");
const SP_FIN = sp("printed p14 (PDF p18)");
const SP_EQUIV = sp("printed p18 (PDF p22)");
const SP_FRACTIONS = sp("printed p17 (PDF p21)");
const SP_DECIMALS = sp("printed p19 (PDF p23)");

const COUNTING_SAFEGUARD = (max: number, grade: number): LimitInit => ({
  basis: "application_limit",
  measure: "range",
  value: max,
  operation: null,
  source: null,
  quote: null,
  approval: "founder_accepted",
  note: `Conservative application-wide counting safeguard (founder accepted, CRA5C.2). Grade ${grade} counting is set out in CAPS Foundation Phase (${FP_COUNTING.page}). This is NOT a universal official ceiling.`,
});

/** Grade 1-3 operation rows from the Foundation Phase: comparing, place value and results. */
function fpRanges(
  max: number,
  placeValueQuote: string,
  compareQuote: string,
  orderQuote: string,
  addQuote: string,
  subQuote: string,
  comparePage: string,
): Limit[] {
  return [
    L({
      basis: "official_maximum",
      measure: "range",
      value: max,
      operation: "comparing_ordering",
      source: { ...FP_COMPARE, page: comparePage },
      quote: compareQuote,
      note: `Comparison range (${max}). ${orderQuote}`,
    }),
    L({
      basis: "official_maximum",
      measure: "range",
      value: max,
      operation: "addition_subtraction_results",
      source: FP_ADD_ROW,
      quote: `${addQuote}; ${subQuote}`,
      note: `Addition and subtraction answers up to ${max} (row 1.13).`,
    }),
    L({
      basis: "official_coverage",
      measure: "range",
      value: max,
      operation: "place_value",
      source: { ...FP_COMPARE, page: comparePage },
      quote: placeValueQuote,
      note: "Coverage only.",
    }),
  ];
}

const FOUNDATION_FRACTION_NOTE =
  "Naming in words. Fraction symbols are a restriction in the Foundation Phase (see notation).";
const FP_SYMBOL_RESTRICTION: Limit = L({
  basis: "official_restriction",
  measure: "none",
  value: null,
  operation: "fraction_symbols",
  source: fp("PDF p14"),
  quote: "In this phase, learners are not expected to read or write fraction symbols.",
  note: "Applies to Grades 1-3.",
});

/**
 * The numerical policy per grade, from the official documents in the version registry. Anything not
 * checked yet says so. "printed pN (PDF pM)" was checked against the page footer in the rendered file.
 */
export const NUMERIC_POLICIES: readonly GradeNumericPolicy[] = [
  {
    grade: 1,
    academicYear: REGISTRY_YEAR,
    versionIds: [],
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "sourced",
        limits: [
          L({
            ...COUNTING_SAFEGUARD(100, 1),
            basis: "application_limit",
            measure: "range",
            value: 100,
            operation: null,
            source: null,
            quote: null,
          }),
          L({
            basis: "official_coverage",
            measure: "range",
            value: 50,
            operation: "counting_objects",
            source: FP_COUNTING,
            quote: "Estimate and count to at least 50 everyday objects reliably.",
            note: "Coverage only.",
          }),
          ...fpRanges(
            20,
            "Begin to recognise the place value of at least two-digit numbers to 20",
            "Describe, compare and order numbers to 20",
            "Describe and order numbers from smallest to greatest and greatest to smallest (Grade 1 column).",
            "Add to 20",
            "Subtract from 20",
            "PDF p25 (printed p20)",
          ),
        ],
      },
      fractions: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "unitary_fraction_naming",
            source: FP_NAMING,
            quote: "Use and name unitary fractions including halves, quarters, thirds and fifths",
            note: FOUNDATION_FRACTION_NOTE,
          }),
        ],
      },
      decimals: notYet("Foundation Phase decimal content not extracted (CRA6)."),
      percentages: notYet("Foundation Phase percentage content not extracted (CRA6)."),
      money: notYet("Grade 1 money rows (cents up to 20c, Measurement) not extracted (CRA6)."),
      notation: { status: "sourced", limits: [FP_SYMBOL_RESTRICTION] },
    },
  },
  {
    grade: 2,
    academicYear: REGISTRY_YEAR,
    versionIds: [],
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "sourced",
        limits: [
          L({
            ...COUNTING_SAFEGUARD(200, 2),
            basis: "application_limit",
            measure: "range",
            value: 200,
            operation: null,
            source: null,
            quote: null,
          }),
          L({
            basis: "official_coverage",
            measure: "range",
            value: 200,
            operation: "counting_objects",
            source: FP_COUNTING,
            quote: "Estimate and count to at least 200 everyday objects reliably.",
            note: "Coverage only.",
          }),
          ...fpRanges(
            99,
            "Recognise the place value of at least two-digit numbers to 99",
            "Describe and compare whole numbers up to 99 using smaller than, greater than, more than, less than and equal to",
            "Describe and order whole numbers up to 99 from smallest to greatest, and greatest to smallest.",
            "Add to 99",
            "Subtract from 99",
            "PDF p25 (printed p20)",
          ),
        ],
      },
      fractions: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "unitary_and_non_unitary_fraction_naming",
            source: FP_NAMING,
            quote:
              "Use and name unitary and non-unitary fractions including halves, quarters, eighths, thirds, sixths",
            note:
              "The source list continues beyond this quote; verify the full list on the rendered page (CRA6). " +
              FOUNDATION_FRACTION_NOTE,
          }),
        ],
      },
      decimals: notYet("Foundation Phase decimal content not extracted (CRA6)."),
      percentages: notYet("Foundation Phase percentage content not extracted (CRA6)."),
      money: notYet("Grade 2 money rows not extracted (CRA6)."),
      notation: { status: "sourced", limits: [FP_SYMBOL_RESTRICTION] },
    },
  },
  {
    grade: 3,
    academicYear: REGISTRY_YEAR,
    versionIds: [],
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "sourced",
        limits: [
          L({
            ...COUNTING_SAFEGUARD(1000, 3),
            basis: "application_limit",
            measure: "range",
            value: 1000,
            operation: null,
            source: null,
            quote: null,
          }),
          L({
            basis: "official_coverage",
            measure: "range",
            value: 1000,
            operation: "counting_objects",
            source: FP_COUNTING,
            quote: "Estimate and counts to at least 1000 everyday objects reliably.",
            note: "Coverage only.",
          }),
          ...fpRanges(
            999,
            "Recognise the place value of three-digit numbers to 999",
            "Describe and compare whole numbers up to 999 using smaller than, greater than, more than, less than and equal to",
            "Describe and order whole numbers up to 999 from smallest to greatest, and greatest to smallest.",
            "Add to 999",
            "Subtract from 999",
            "PDF p25 (printed p20)",
          ),
        ],
      },
      fractions: notYet(
        "Grade 3 fraction content in the Foundation Phase row 1.17 not yet extracted for Grade 3 (CRA6).",
      ),
      decimals: notYet("Foundation Phase decimal content not extracted (CRA6)."),
      percentages: notYet("Foundation Phase percentage content not extracted (CRA6)."),
      money: notYet("Grade 3 money rows (convert between rands and cents) not extracted (CRA6)."),
      notation: { status: "sourced", limits: [FP_SYMBOL_RESTRICTION] },
    },
  },
  {
    grade: 4,
    academicYear: REGISTRY_YEAR,
    versionIds: ["caps-2027-g4-maths-provisional"],
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "digits",
            value: 4,
            operation: "representation",
            source: IP_WHOLE,
            quote: "Order, compare and represent numbers to at least 4-digit numbers.",
            note: "Coverage only. No ceiling.",
          }),
          L({
            basis: "official_coverage",
            measure: "digits",
            value: 4,
            operation: "addition_subtraction",
            source: IP_WHOLE,
            quote: "Addition and subtraction of whole numbers of at least 4 digits.",
            note: "Coverage only.",
          }),
          L({
            basis: "official_coverage",
            measure: "digits",
            value: 2,
            operation: "multiplication",
            source: IP_WHOLE,
            quote: "Multiplication of at least whole 2-digit by 2-digit numbers.",
            note: "Two-digit by two-digit. Coverage only.",
          }),
          L({
            basis: "official_coverage",
            measure: "digits",
            value: 3,
            operation: "division",
            source: IP_WHOLE,
            quote: "Division of at least whole 3-digit by 1-digit numbers.",
            note: "Three-digit by one-digit. Coverage only.",
          }),
        ],
      },
      fractions: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "denominator_max",
            value: 8,
            operation: "comparing",
            source: IP_FRACTIONS,
            quote:
              "Compare and order common fractions with different denominators (halves; thirds, quarters; fifths; sixths; sevenths; eighths).",
            note: "A listed set of denominators (2 to 8), not 'at least'.",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "same_denominator_addition",
            source: IP_FRACTIONS,
            quote: "Addition of common fractions with the same denominators.",
            note: "",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "fraction_division_equivalence",
            source: IP_FRACTIONS,
            quote: "Recognize, describe and use the equivalence of division and fractions.",
            note: "",
          }),
        ],
      },
      decimals: checkedEmpty(
        "CAPS IP Gr 4-6: decimal fractions appear only in the Grade 6 column (checked). Nothing is expected in Grade 4.",
      ),
      percentages: notYet("Grade 4 percentage expectations not yet extracted (CRA6)."),
      money: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "financial_contexts",
            source: IP_FINANCE,
            quote:
              "Solve problems in contexts involving whole numbers, including: financial contexts",
            note: "Financial problems with whole numbers only (Topic 1.1, Solving problems).",
          }),
        ],
      },
      notation: notYet(
        "Grade 4 symbol expectations (fraction, decimal, percentage) not yet extracted (CRA6). The × rule is global.",
      ),
    },
  },
  {
    grade: 5,
    academicYear: REGISTRY_YEAR,
    versionIds: [],
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "digits",
            value: 6,
            operation: "representation",
            source: IP_WHOLE,
            quote: "Order, compare and represent numbers to at least 6-digit numbers.",
            note: "Coverage only. No ceiling.",
          }),
          L({
            basis: "official_coverage",
            measure: "digits",
            value: 5,
            operation: "addition_subtraction",
            source: IP_WHOLE,
            quote: "Addition and subtraction of whole numbers of at least 5 digits.",
            note: "Coverage only.",
          }),
          L({
            basis: "official_coverage",
            measure: "digits",
            value: 3,
            operation: "multiplication",
            source: IP_WHOLE,
            quote: "Multiplication of at least whole 3-digit by 2-digit numbers.",
            note: "Three-digit by two-digit. Coverage only.",
          }),
          L({
            basis: "official_coverage",
            measure: "digits",
            value: 3,
            operation: "division",
            source: IP_WHOLE,
            quote: "Division of at least whole 3-digit by 2-digit numbers.",
            note: "Three-digit by two-digit. Coverage only.",
          }),
        ],
      },
      fractions: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "denominator_max",
            value: 12,
            operation: "comparing",
            source: IP_FRACTIONS,
            quote: "Compare and order common fractions to at least twelfths.",
            note: "Coverage only.",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "same_denominator_addition_subtraction",
            source: IP_FRACTIONS,
            quote: "Addition and subtraction of common fractions with the same denominators.",
            note: "Denominator relationship: the same denominator.",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "mixed_numbers",
            source: IP_FRACTIONS,
            quote: "Addition and subtraction of mixed numbers.",
            note: "",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "fractions_of_whole_numbers",
            source: IP_FRACTIONS,
            quote: "Fractions of whole numbers which result in whole numbers.",
            note: "",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "equivalent_forms",
            source: IP_FRACTIONS,
            quote: "fractions in which one denominator is a multiple of another",
            note: "Equivalent forms: a denominator relationship.",
          }),
        ],
      },
      decimals: checkedEmpty(
        "CAPS IP Gr 4-6: decimal fractions appear only in the Grade 6 column (checked). Nothing is expected in Grade 5.",
      ),
      percentages: notYet("Grade 5 percentage expectations not yet extracted (CRA6)."),
      money: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "financial_contexts",
            source: IP_FINANCE,
            quote:
              "Solve problems in contexts involving whole numbers, including: financial contexts",
            note: "Financial problems with whole numbers only (Topic 1.1, Solving problems).",
          }),
        ],
      },
      notation: notYet(
        "Grade 5 symbol expectations not yet extracted (CRA6). The × rule is global.",
      ),
    },
  },
  {
    grade: 6,
    academicYear: REGISTRY_YEAR,
    versionIds: ["caps-2027-g6-maths"],
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "digits",
            value: 9,
            operation: "representation",
            source: IP_WHOLE,
            quote: "Order, compare and represent numbers to at least 9-digit numbers.",
            note: "Grade 6 only. Coverage, not a ceiling.",
          }),
          L({
            basis: "official_coverage",
            measure: "digits",
            value: 6,
            operation: "addition_subtraction",
            source: IP_WHOLE,
            quote: "Addition and subtraction of whole numbers of at least 6 digits.",
            note: "Coverage only.",
          }),
          L({
            basis: "official_coverage",
            measure: "digits",
            value: 4,
            operation: "multiplication",
            source: IP_WHOLE,
            quote: "Multiplication of at least whole 4-digit by 3-digit numbers.",
            note: "Four-digit by three-digit. Coverage only.",
          }),
          L({
            basis: "official_coverage",
            measure: "digits",
            value: 4,
            operation: "division",
            source: IP_WHOLE,
            quote: "Division of at least whole 4-digit by 3-digit numbers.",
            note: "Four-digit by three-digit. Coverage only.",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "multiple_operations",
            source: IP_WHOLE,
            quote: "Multiple operations on whole numbers with or without brackets.",
            note: "",
          }),
        ],
      },
      fractions: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "denominator_max",
            value: 100,
            operation: "comparing",
            source: IP_FRACTIONS,
            quote: "Compare and order common fractions, including tenths and hundredths.",
            note: "Denominators 10 and 100.",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "addition_subtraction_multiple_denominator",
            source: IP_FRACTIONS,
            quote:
              "Addition and subtraction of common fractions in which one denominator is a multiple of another.",
            note: "Denominator relationship: one a multiple of the other only.",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "mixed_numbers",
            source: IP_FRACTIONS,
            quote: "Addition and subtraction of mixed numbers.",
            note: "",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "fractions_of_whole_numbers",
            source: IP_FRACTIONS,
            quote: "Fractions of whole numbers.",
            note: "",
          }),
          L({
            basis: "official_coverage",
            measure: "denominator_digits",
            value: 2,
            operation: "equivalent_forms",
            source: IP_FRACTIONS,
            quote:
              "fractions with 1-digit or 2-digit denominators (fractions in which one denominator is a multiple of another)",
            note: "Equivalent forms with one- or two-digit denominators.",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "fraction_decimal_percentage_equivalence",
            source: IP_FRACTIONS,
            quote:
              "Recognize equivalence between common fraction, decimal fraction and percentage forms of the same number.",
            note: "",
          }),
        ],
      },
      decimals: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "decimal_places",
            value: 2,
            operation: "counting",
            source: IP_DECIMALS,
            quote:
              "Count forwards and backwards in decimal fractions to at least two decimal places.",
            note: "Coverage only.",
          }),
          L({
            basis: "official_coverage",
            measure: "decimal_places",
            value: 2,
            operation: "comparing",
            source: IP_DECIMALS,
            quote: "Compare and order decimal fractions to at least two decimal places.",
            note: "Coverage only.",
          }),
          L({
            basis: "official_coverage",
            measure: "decimal_places",
            value: 2,
            operation: "addition_subtraction",
            source: IP_DECIMALS,
            quote:
              "Addition and subtraction of decimal fractions with at least two decimal places.",
            note: "Coverage only.",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "multiply_by_10_100",
            source: IP_DECIMALS,
            quote: "Multiply decimal fractions by 10 and 100.",
            note: "",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "financial_contexts",
            source: IP_FINANCE,
            quote:
              "Solve problems involving whole numbers and decimal fractions, including: financial contexts",
            note: "Financial problems with decimal fractions (Topic 1.1, Solving problems).",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "decimal_context_problems",
            source: IP_DECIMALS,
            quote: "Solve problems in context involving decimal fractions.",
            note: "",
          }),
        ],
      },
      percentages: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "percent_of_whole_numbers",
            source: ip("printed p16 (Gr 6 column; page to confirm)"),
            quote: "Find percentages of whole numbers.",
            note: "Coverage only. Percentage change is not sourced for Grade 6.",
          }),
        ],
      },
      money: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "financial_contexts",
            source: IP_FINANCE,
            quote:
              "Solve problems involving whole numbers and decimal fractions, including: financial contexts",
            note: "Financial problems with whole numbers and decimal fractions.",
          }),
        ],
      },
      notation: notYet(
        "Grade 6 symbol expectations beyond the equivalence rows not yet extracted (CRA6). The × rule is global.",
      ),
    },
  },
  {
    grade: 7,
    academicYear: REGISTRY_YEAR,
    versionIds: ["caps-2027-g7-maths"],
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "digits",
            value: 6,
            operation: "addition_subtraction",
            source: SP_WHOLE,
            quote: "Addition and subtraction of whole numbers to at least 6-digit numbers",
            note: "Coverage only. No ceiling.",
          }),
          L({
            basis: "official_coverage",
            measure: "digits",
            value: 4,
            operation: "multiplication",
            source: SP_WHOLE,
            quote: "Multiplication of at least whole 4-digit by 2-digit numbers",
            note: "Four-digit by two-digit. Coverage only.",
          }),
          L({
            basis: "official_coverage",
            measure: "digits",
            value: 4,
            operation: "division",
            source: SP_WHOLE,
            quote: "Division of at least whole 4-digit by 2-digit numbers",
            note: "Four-digit by two-digit. Coverage only.",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "four_operations",
            source: SP_WHOLE,
            quote:
              "Perform calculations using all four operations on whole numbers, estimating and using calculators where appropriate.",
            note: "",
          }),
        ],
      },
      fractions: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "denominator_max",
            value: 100,
            operation: "comparing",
            source: SP_FRACTIONS,
            quote:
              "compare and order common fractions, including specifically tenths and hundredths",
            note: "Revised from Grade 6.",
          }),
          L({
            basis: "official_coverage",
            measure: "denominator_max",
            value: 1000,
            operation: "comparing",
            source: SP_FRACTIONS,
            quote: "Extend to thousandths",
            note: "Stated as an extension in the Grade 7 column (rendered-page check: left column).",
          }),
          L({
            basis: "official_coverage",
            measure: "denominator_digits",
            value: 2,
            operation: "equivalent_forms",
            source: SP_EQUIV,
            quote:
              "recognize and use equivalent forms of common fractions with 1-digit or 2-digit denominators (fractions where one denominator is a multiple of the other)",
            note: "Revised from Grade 6.",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "addition_subtraction_unrelated_denominators",
            source: SP_FRACTIONS,
            quote:
              "Extend addition and subtraction to fractions where one denominator is not a multiple of the other",
            note: "Denominator relationship: unrelated denominators are expected from Grade 7. The 2 to 12 range is not sourced.",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "multiplication_any_denominators",
            source: SP_FRACTIONS,
            quote:
              "Multiplication of common fractions, including mixed numbers, not limited to fractions where one denominator is a multiple of another",
            note: "Denominator relationship: any denominators.",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "fraction_decimal_percentage_equivalence",
            source: SP_EQUIV,
            quote:
              "recognize equivalence between common fraction, decimal fraction and percentage forms of the same number",
            note: "",
          }),
        ],
      },
      decimals: {
        status: "sourced",
        note: "Grade 7 decimal calculations (addition, subtraction, multiplication, division) are not extracted: missing evidence for those operations.",
        limits: [
          L({
            basis: "official_coverage",
            measure: "decimal_places",
            value: 2,
            operation: "counting",
            source: SP_DECIMALS,
            quote:
              "count forwards and backwards in decimal fractions to at least two decimal places",
            note: "Revised from Grade 6.",
          }),
          L({
            basis: "official_coverage",
            measure: "decimal_places",
            value: 2,
            operation: "comparing",
            source: SP_DECIMALS,
            quote: "compare and order decimal fractions to at least two decimal places",
            note: "Revised from Grade 6.",
          }),
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "financial_contexts",
            source: SP_FIN,
            quote:
              "Solve problems that involve whole numbers, percentages and decimal fractions in financial contexts such as: profit, loss, discount; budgets; accounts; loans; simple interest",
            note: "Decimal fractions in financial contexts.",
          }),
        ],
      },
      percentages: {
        status: "sourced",
        note: "General percentage operations for Grade 7 (finding percentages of whole numbers, percentage increase or decrease) are not confirmed against the rendered column: missing evidence.",
        limits: [
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "percentages_financial_contexts",
            source: SP_FIN,
            quote:
              "Solve problems that involve whole numbers, percentages and decimal fractions in financial contexts such as: profit, loss, discount; budgets; accounts; loans; simple interest",
            note: "Financial contexts only.",
          }),
        ],
      },
      money: {
        status: "sourced",
        limits: [
          L({
            basis: "official_coverage",
            measure: "none",
            value: null,
            operation: "financial_contexts",
            source: SP_FIN,
            quote:
              "Solve problems that involve whole numbers, percentages and decimal fractions in financial contexts such as: profit, loss, discount; budgets; accounts; loans; simple interest",
            note: "Calculation precision is the global integer-cents rule.",
          }),
        ],
      },
      notation: notYet(
        "Grade 7 symbol expectations not yet extracted (CRA6). The × rule is global.",
      ),
    },
  },
];

/** The policy for a grade and academic year, or null. */
function policyFor(grade: Grade, academicYear: number): GradeNumericPolicy | null {
  return NUMERIC_POLICIES.find((p) => p.grade === grade && p.academicYear === academicYear) ?? null;
}

export interface NumericContext {
  academicYear: number;
  grade: Grade;
  skill: NumericSkill;
  /** Operation or topic, for example "addition_subtraction_results". Null/undefined = skill in general. */
  operation?: string | null;
  term?: number | null;
  /** Curriculum version record id, if the caller is working from one. */
  curriculumVersionId?: string | null;
  objectiveCode?: string | null;
}

export type Resolution =
  /** Not checked, the year or version is not covered, or the operation is not listed. Refused. */
  | { status: "missing_evidence"; reason: string }
  /** Checked: the curriculum lists the operation, but no bound is recorded. Refused. */
  | { status: "confirmed_no_bound"; reason: string; coverage: Limit[]; restrictions: Limit[] }
  /** A bound applies. The strictest matching bound is `strictest`. */
  | {
      status: "bounded";
      strictest: Limit;
      bounds: Limit[];
      coverage: Limit[];
      restrictions: Limit[];
    };

/**
 * Resolve the numerical policy for one context. See the header: only `bounded` allows generation up
 * to a value. Operation-specific bounds are combined with the general (operation-free) bounds.
 */
export function resolveNumeric(ctx: NumericContext): Resolution {
  const policy = policyFor(ctx.grade, ctx.academicYear);
  if (!policy)
    return {
      status: "missing_evidence",
      reason: `no numeric policy for Grade ${ctx.grade} in ${ctx.academicYear}`,
    };
  if (ctx.curriculumVersionId && !policy.versionIds.includes(ctx.curriculumVersionId)) {
    return {
      status: "missing_evidence",
      reason: `no numeric policy is linked to curriculum version ${ctx.curriculumVersionId}`,
    };
  }
  const s = policy.skills[ctx.skill];
  if (s.status === "not_yet_sourced") return { status: "missing_evidence", reason: s.reason };

  const termOk = (l: Limit) => l.terms === null || (ctx.term != null && l.terms.includes(ctx.term));
  const limits = s.limits.filter(termOk);
  const op = ctx.operation ?? null;

  if (op !== null && !s.limits.some((l) => l.operation === op)) {
    return {
      status: "missing_evidence",
      reason: `operation "${op}" is not listed for Grade ${ctx.grade} ${ctx.skill}`,
    };
  }
  const relevant = limits.filter((l) => l.operation === null || l.operation === op);
  const bounds = relevant.filter(
    (l) => (l.basis === "official_maximum" || l.basis === "application_limit") && l.value !== null,
  );
  if (bounds.length === 0) {
    return {
      status: "confirmed_no_bound",
      reason: `checked: no generation bound is recorded for Grade ${ctx.grade} ${ctx.skill}${op ? ` (${op})` : ""}`,
      coverage: relevant.filter((l) => l.basis === "official_coverage"),
      restrictions: relevant.filter((l) => l.basis === "official_restriction"),
    };
  }
  const strictest = bounds.reduce((a, b) =>
    (b.value ?? Infinity) < (a.value ?? Infinity) ? b : a,
  );
  return {
    status: "bounded",
    strictest,
    bounds,
    coverage: relevant.filter((l) => l.basis === "official_coverage"),
    restrictions: relevant.filter((l) => l.basis === "official_restriction"),
  };
}

/** Coverage (what is expected) for a grade and skill, optionally for one operation. Never a ceiling. */
export function coverageFor(grade: Grade, skill: NumericSkill, operation?: string): Limit[] {
  const s = policyFor(grade, REGISTRY_YEAR)?.skills[skill];
  if (!s || s.status === "not_yet_sourced") return [];
  return s.limits.filter(
    (l) =>
      l.basis === "official_coverage" && (operation === undefined || l.operation === operation),
  );
}

/** The official maximum for a grade and skill, or null. */
export function maximumFor(grade: Grade, skill: NumericSkill): Limit | null {
  const s = policyFor(grade, REGISTRY_YEAR)?.skills[skill];
  if (!s || s.status === "not_yet_sourced") return null;
  return s.limits.find((l) => l.basis === "official_maximum") ?? null;
}

/** Denominator relationships the curriculum permits for an operation (Grades 5 to 7). */
export function denominatorRelationshipsFor(grade: Grade, operation: string): string[] {
  return coverageFor(grade, "fractions")
    .filter((l) => l.operation?.includes(operation) || l.operation === operation)
    .map((l) => l.operation as string);
}

/**
 * Whether a whole number may be used for a grade, optionally for one operation. Fails closed: only a
 * bounded result allows it.
 */
export function checkWholeNumber(
  grade: Grade,
  n: number,
  operation?: string,
): { ok: true; bound: Limit } | { ok: false; reason: string } {
  if (!Number.isInteger(n) || n < 0)
    return { ok: false, reason: "must be a whole number, zero or more" };
  const r = resolveNumeric({
    academicYear: REGISTRY_YEAR,
    grade,
    skill: "whole_numbers",
    operation: operation ?? null,
  });
  if (r.status !== "bounded") return { ok: false, reason: `${r.status}: ${r.reason}` };
  if (r.strictest.value !== null && n > r.strictest.value) {
    return {
      ok: false,
      reason: `${n} is above the Grade ${grade} bound of ${r.strictest.value} (${r.strictest.basis})`,
    };
  }
  return { ok: true, bound: r.strictest };
}

/** Parse a rand amount to integer cents. Refuses fractional cents, negatives and non-amounts. */
export function randToCents(text: string): number | null {
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!m) return null;
  return Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0"));
}

/** Format integer cents as rand text, for example 1250 -> "R12.50". Null for non-integer or negative. */
export function centsToRandText(cents: number): string | null {
  if (!Number.isInteger(cents) || cents < 0) return null;
  return `R${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
}

/**
 * A percentage of an integer amount of cents, rounded half up to whole cents, in integer arithmetic.
 * `percentHundredths` is the percentage times 100 (12.5% = 1250). Null for non-integer inputs.
 */
export function percentOfCents(cents: number, percentHundredths: number): number | null {
  if (
    !Number.isInteger(cents) ||
    cents < 0 ||
    !Number.isInteger(percentHundredths) ||
    percentHundredths < 0
  )
    return null;
  return Math.floor((cents * percentHundredths + 5000) / 10000);
}

/** Where the letter x is used between numbers ("3 x 4"). Such a multiplication must use ×. */
export function findAsciiMultiplication(text: string): string[] {
  return text.match(/\d\s?x\s?\d/g) ?? [];
}

/**
 * The reference check for a registry: returns problems, an empty list means it is consistent.
 */
export function validateNumericRegistry(
  policies: readonly GradeNumericPolicy[] = NUMERIC_POLICIES,
  versionRegistry = CURRICULUM_VERSION_REGISTRY,
  references = REFERENCE_SOURCES,
): string[] {
  const errors: string[] = [];
  const registrySourceIds = new Set([
    ...versionRegistry.flatMap((r) => r.sources.map((s) => s.id)),
    ...references.map((s) => s.id),
  ]);
  const versionIds = new Set(versionRegistry.map((r) => r.id));
  const seen = new Set<string>();
  for (const p of policies) {
    const key = `${p.grade}-${p.academicYear}-${p.scope}`;
    if (seen.has(key)) errors.push(`duplicate policy ${key}`);
    seen.add(key);
    if (p.scope === "objective" && p.objectiveCodes.length === 0)
      errors.push(`${key}: objective scope needs objective codes`);
    for (const v of p.versionIds)
      if (!versionIds.has(v)) errors.push(`${key}: version ${v} is not in the version registry`);
    for (const skill of NUMERIC_SKILLS) {
      const s = p.skills[skill];
      if (s.status === "not_yet_sourced") {
        if (!s.reason.trim()) errors.push(`${key} ${skill}: a gap needs a reason`);
        continue;
      }
      for (const l of s.limits) {
        const official = l.basis.startsWith("official_");
        if (official && (!l.source || !l.quote))
          errors.push(`${key} ${skill}: an official limit needs a source and a quote`);
        if (official && l.source && l.source.registrySourceId == null)
          errors.push(`${key} ${skill}: "sourced" needs a registered source`);
        if (l.basis === "official_maximum" && l.value === null)
          errors.push(`${key} ${skill}: an official maximum needs a value`);
        if (l.source?.registrySourceId && !registrySourceIds.has(l.source.registrySourceId)) {
          errors.push(
            `${key} ${skill}: source ${l.source.registrySourceId} is not in the version registry`,
          );
        }
        if (l.basis === "application_limit") {
          if (l.source)
            errors.push(`${key} ${skill}: an application limit must not cite an official source`);
          if (!l.approval)
            errors.push(
              `${key} ${skill}: an application limit needs an approval (founder_accepted or provisional_offline)`,
            );
        } else if (l.approval) {
          errors.push(`${key} ${skill}: only an application limit may carry an approval`);
        }
      }
    }
  }
  return errors;
}
