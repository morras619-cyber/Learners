/**
 * Numerical range registry (CRA5C, corrected in CRA5C.1). The shared curriculum reference for the
 * Practice Centre, the teaching engine and educational games: what the curriculum expects for each
 * grade, what a question may use at runtime, and where each rule comes from.
 *
 * Two different questions are kept apart, because they have different answers:
 * - Coverage (`coverageFor`): what the official document says learners are expected to work with,
 *   for example "at least 4-digit numbers". This describes the curriculum. It is never a ceiling and
 *   never permission to use only that size.
 * - Runtime limit (`runtimeLimitFor`): the largest size a generated question may use. Only an
 *   official maximum or an approved application limit gives one. A missing limit is NOT permission:
 *   generation is refused (fail closed).
 *
 * Pure functions and data only. No database, no clock, no environment variables.
 */
import { CURRICULUM_VERSION_REGISTRY, REFERENCE_SOURCES } from "./version-registry-data";

export type Grade = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const GRADES: readonly Grade[] = [1, 2, 3, 4, 5, 6, 7];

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
 * What a rule describes:
 * - `digits`: the number of digits of a whole number.
 * - `range`: counting or number range, up to a value.
 * - `denominator_max`: the largest denominator named.
 * - `denominator_digits`: the number of digits of a denominator.
 * - `decimal_places`: the number of decimal places.
 * - `none`: a non-numeric expectation (for example a list of operations or contexts).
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

/**
 * The kind of rule. The kinds are never mixed:
 * - `official_maximum`: the official document sets a ceiling. The only official kind that limits
 *   generation.
 * - `official_coverage`: the document says learners are expected to work at this level ("at least
 *   4-digit numbers", "to at least twelfths"). Never a ceiling, never a runtime limit.
 * - `official_restriction`: the document says learners are not expected to do something (for
 *   example read or write fraction symbols in the Foundation Phase). Generators should avoid it.
 * - `application_limit`: a limit the app chooses for generating questions. Labelled as the app's
 *   choice, never as curriculum. None is approved yet.
 * - `founder_decision`: a rule the founder has decided (for example × for multiplication).
 */
export type Basis =
  | "official_maximum"
  | "official_coverage"
  | "official_restriction"
  | "application_limit"
  | "founder_decision";

/** Where a rule comes from. `registrySourceId` must be a source in the version registry. */
export interface SourceRef {
  document: string;
  page: string;
  registrySourceId: string | null;
}

export interface Limit {
  basis: Basis;
  measure: Measure;
  value: number | null;
  /** The operation or topic the rule is about, for example "addition_subtraction". */
  operation: string | null;
  source: SourceRef | null;
  /** The official wording, copied from the source. Null for app choices and founder decisions. */
  quote: string | null;
  note: string;
}

export type SkillStatus =
  /** The source was checked for this skill. Empty `limits` means checked and nothing expected. */
  | { status: "sourced"; limits: Limit[]; note?: string }
  /** Not checked yet. A reason is required, so a gap is never mistaken for a rule. */
  | { status: "not_yet_sourced"; reason: string };

export interface GradeNumericPolicy {
  grade: Grade;
  academicYear: number;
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
    id: "money-whole-cents",
    skill: "money",
    basis: "application_limit",
    rule: "Money is calculated in whole cents. No fractional cent is ever shown or used.",
    note: "App rule for exact currency arithmetic. Not an official restriction. Founder to confirm.",
  },
];

/**
 * Candidate limits from the Pizza Shop mapping (mobile branch, read-only review, CRA5C). They are
 * candidates for the generator, not permissions. They are never enforced until the founder approves
 * them, and they are never presented as curriculum requirements.
 */
export const APPLICATION_CANDIDATES: readonly {
  id: string;
  grade: Grade;
  skill: NumericSkill;
  status: "candidate_not_enforced";
  description: string;
  values: number[];
}[] = [
  {
    id: "g4-same-denominator-addition",
    grade: 4,
    skill: "fractions",
    status: "candidate_not_enforced",
    description:
      "Same-denominator addition: template denominators 3 to 8 (a template choice, not an official ceiling)",
    values: [3, 4, 5, 6, 7, 8],
  },
  {
    id: "g5-fraction-templates",
    grade: 5,
    skill: "fractions",
    status: "candidate_not_enforced",
    description: "Fraction templates: denominators 2 to 12",
    values: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
  {
    id: "g6-related-denominators",
    grade: 6,
    skill: "fractions",
    status: "candidate_not_enforced",
    description: "Related-denominator addition: 2, 3, 4, 6, 8, 10, 12",
    values: [2, 3, 4, 6, 8, 10, 12],
  },
  {
    id: "g7-unrelated-denominators",
    grade: 7,
    skill: "fractions",
    status: "candidate_not_enforced",
    description: "Unrelated-denominator addition: 2 to 12",
    values: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
];

const notYet = (reason: string): SkillStatus => ({ status: "not_yet_sourced", reason });
const checkedEmpty = (note: string): SkillStatus => ({ status: "sourced", limits: [], note });

function limit(
  basis: Basis,
  measure: Measure,
  value: number | null,
  operation: string | null,
  source: SourceRef | null,
  quote: string | null,
  note: string,
): Limit {
  return { basis, measure, value, operation, source, quote, note };
}

const FP: SourceRef = {
  document: "CAPS Mathematics Foundation Phase Grades R-3 (2011), English",
  page: "",
  registrySourceId: "caps-maths-fp-1-3-2011",
};
const IP: SourceRef = {
  document: "CAPS Mathematics Intermediate Phase Grades 4-6 (2011)",
  page: "",
  registrySourceId: "caps-maths-4-6-2011",
};
const SP: SourceRef = {
  document: "CAPS Mathematics Senior Phase Grades 7-9 (2011)",
  page: "",
  registrySourceId: "caps-maths-7-9-2011",
};
const at = (ref: SourceRef, page: string): SourceRef => ({ ...ref, page });

const COUNTING_PAGE = "PDF p23 (topics 1.1 and 1.2)";
const NOTATION_PAGE = "PDF p14 (Foundation Phase overview)";

/**
 * The numerical policy per grade, from the official documents in the version registry. Anything not
 * checked yet says so. Printed page numbers are given where they were checked; "PDF pN" is the
 * page of the file in the repository.
 */
export const NUMERIC_POLICIES: readonly GradeNumericPolicy[] = [
  {
    grade: 1,
    academicYear: 2027,
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "sourced",
        limits: [
          limit(
            "official_maximum",
            "range",
            100,
            "counting",
            at(FP, COUNTING_PAGE),
            "Count forwards and backwards in ones from any number between 0 and 100.",
            "Counting range for Grade 1, recorded as the Grade 1 whole-number ceiling (the same ceiling the earlier range guard used). Founder to confirm that CAPS means a ceiling, not only an example range.",
          ),
          limit(
            "official_coverage",
            "range",
            50,
            "counting_objects",
            at(FP, COUNTING_PAGE),
            "Estimate and count to at least 50 everyday objects reliably.",
            "Coverage only. Not a ceiling.",
          ),
        ],
      },
      fractions: notYet(
        "Grade 1 fraction content not yet extracted from the CAPS R-3 file (CRA6).",
      ),
      decimals: notYet("Grade 1 decimal content not yet extracted (CRA6)."),
      percentages: notYet("Grade 1 percentage content not yet extracted (CRA6)."),
      money: notYet("Grade 1 money content not yet extracted (CRA6)."),
      notation: {
        status: "sourced",
        limits: [
          limit(
            "official_restriction",
            "none",
            null,
            "fraction_symbols",
            at(FP, NOTATION_PAGE),
            "In this phase, learners are not expected to read or write fraction symbols.",
            "Applies to Grades 1-3. Generators must not show fraction symbols.",
          ),
        ],
      },
    },
  },
  {
    grade: 2,
    academicYear: 2027,
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "sourced",
        limits: [
          limit(
            "official_maximum",
            "range",
            200,
            "counting",
            at(FP, COUNTING_PAGE),
            "1s from any number between 0 and 200",
            "Counting range for Grade 2, recorded as the Grade 2 whole-number ceiling. Founder to confirm, as for Grade 1.",
          ),
          limit(
            "official_coverage",
            "range",
            200,
            "counting_objects",
            at(FP, COUNTING_PAGE),
            "Estimate and count to at least 200 everyday objects reliably.",
            "Coverage only.",
          ),
        ],
      },
      fractions: notYet("Grade 2 fraction content not yet extracted (CRA6)."),
      decimals: notYet("Grade 2 decimal content not yet extracted (CRA6)."),
      percentages: notYet("Grade 2 percentage content not yet extracted (CRA6)."),
      money: notYet("Grade 2 money content not yet extracted (CRA6)."),
      notation: {
        status: "sourced",
        limits: [
          limit(
            "official_restriction",
            "none",
            null,
            "fraction_symbols",
            at(FP, NOTATION_PAGE),
            "In this phase, learners are not expected to read or write fraction symbols.",
            "Applies to Grades 1-3.",
          ),
        ],
      },
    },
  },
  {
    grade: 3,
    academicYear: 2027,
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "sourced",
        limits: [
          limit(
            "official_maximum",
            "range",
            1000,
            "counting",
            at(FP, COUNTING_PAGE),
            "1s from any number between 0 and 1000",
            "Counting range for Grade 3, recorded as the Grade 3 whole-number ceiling. Founder to confirm, as for Grade 1.",
          ),
          limit(
            "official_coverage",
            "range",
            1000,
            "counting_objects",
            at(FP, COUNTING_PAGE),
            "Estimate and counts to at least 1000 everyday objects reliably.",
            "Coverage only.",
          ),
        ],
      },
      fractions: notYet("Grade 3 fraction content not yet extracted (CRA6)."),
      decimals: notYet("Grade 3 decimal content not yet extracted (CRA6)."),
      percentages: notYet("Grade 3 percentage content not yet extracted (CRA6)."),
      money: notYet("Grade 3 money content not yet extracted (CRA6)."),
      notation: {
        status: "sourced",
        limits: [
          limit(
            "official_restriction",
            "none",
            null,
            "fraction_symbols",
            at(FP, NOTATION_PAGE),
            "In this phase, learners are not expected to read or write fraction symbols.",
            "Applies to Grades 1-3.",
          ),
        ],
      },
    },
  },
  {
    grade: 4,
    academicYear: 2027,
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "sourced",
        limits: [
          limit(
            "official_coverage",
            "digits",
            4,
            "representation",
            at(IP, "printed p14 (PDF p19)"),
            "Order, compare and represent numbers to at least 4-digit numbers.",
            "Coverage only. No ceiling.",
          ),
          limit(
            "official_coverage",
            "digits",
            4,
            "addition_subtraction",
            at(IP, "printed p14 (PDF p19)"),
            "Addition and subtraction of whole numbers of at least 4 digits.",
            "Coverage only.",
          ),
          limit(
            "official_coverage",
            "digits",
            2,
            "multiplication",
            at(IP, "printed p14 (PDF p19)"),
            "Multiplication of at least whole 2-digit by 2-digit numbers.",
            "Two-digit by two-digit. Coverage only.",
          ),
          limit(
            "official_coverage",
            "digits",
            3,
            "division",
            at(IP, "printed p14 (PDF p19)"),
            "Division of at least whole 3-digit by 1-digit numbers.",
            "Three-digit by one-digit. Coverage only.",
          ),
        ],
      },
      fractions: {
        status: "sourced",
        limits: [
          limit(
            "official_coverage",
            "denominator_max",
            8,
            "comparing",
            at(IP, "printed p16 (PDF p21)"),
            "Compare and order common fractions with different denominators (halves; thirds, quarters; fifths; sixths; sevenths; eighths).",
            "A listed set of denominators (2 to 8), not 'at least'.",
          ),
          limit(
            "official_coverage",
            "none",
            null,
            "same_denominator_addition",
            at(IP, "printed p16 (PDF p21)"),
            "Addition of common fractions with the same denominators.",
            "",
          ),
          limit(
            "official_coverage",
            "none",
            null,
            "fraction_division_equivalence",
            at(IP, "printed p16 (PDF p21)"),
            "Recognize, describe and use the equivalence of division and fractions.",
            "",
          ),
        ],
      },
      decimals: checkedEmpty(
        "CAPS IP Gr 4-6: decimal fractions appear only in the Grade 6 column (checked). Nothing is expected in Grade 4.",
      ),
      percentages: notYet("Grade 4 percentage expectations not yet extracted (CRA6)."),
      money: checkedEmpty(
        "CAPS IP Gr 4-6: no money or financial expectation found in the text (checked).",
      ),
      notation: notYet(
        "Grade 4 symbol expectations (fraction, decimal, percentage) not yet extracted (CRA6). The × rule is global.",
      ),
    },
  },
  {
    grade: 5,
    academicYear: 2027,
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "sourced",
        limits: [
          limit(
            "official_coverage",
            "digits",
            6,
            "representation",
            at(IP, "printed p14 (PDF p19)"),
            "Order, compare and represent numbers to at least 6-digit numbers.",
            "Coverage only. No ceiling.",
          ),
          limit(
            "official_coverage",
            "digits",
            5,
            "addition_subtraction",
            at(IP, "printed p14 (PDF p19)"),
            "Addition and subtraction of whole numbers of at least 5 digits.",
            "Coverage only.",
          ),
          limit(
            "official_coverage",
            "digits",
            3,
            "multiplication",
            at(IP, "printed p14 (PDF p19)"),
            "Multiplication of at least whole 3-digit by 2-digit numbers.",
            "Three-digit by two-digit. Coverage only.",
          ),
          limit(
            "official_coverage",
            "digits",
            3,
            "division",
            at(IP, "printed p14 (PDF p19)"),
            "Division of at least whole 3-digit by 2-digit numbers.",
            "Three-digit by two-digit. Coverage only.",
          ),
        ],
      },
      fractions: {
        status: "sourced",
        limits: [
          limit(
            "official_coverage",
            "denominator_max",
            12,
            "comparing",
            at(IP, "printed p16 (PDF p21)"),
            "Compare and order common fractions to at least twelfths.",
            "Coverage only.",
          ),
          limit(
            "official_coverage",
            "none",
            null,
            "same_denominator_addition_subtraction",
            at(IP, "printed p16 (PDF p21)"),
            "Addition and subtraction of common fractions with the same denominators.",
            "",
          ),
          limit(
            "official_coverage",
            "none",
            null,
            "mixed_numbers",
            at(IP, "printed p16 (PDF p21)"),
            "Addition and subtraction of mixed numbers.",
            "",
          ),
          limit(
            "official_coverage",
            "none",
            null,
            "fractions_of_whole_numbers",
            at(IP, "printed p16 (PDF p21)"),
            "Fractions of whole numbers which result in whole numbers.",
            "",
          ),
          limit(
            "official_coverage",
            "none",
            null,
            "equivalent_forms",
            at(IP, "printed p16 (PDF p21)"),
            "fractions in which one denominator is a multiple of another",
            "Equivalent forms.",
          ),
        ],
      },
      decimals: checkedEmpty(
        "CAPS IP Gr 4-6: decimal fractions appear only in the Grade 6 column (checked). Nothing is expected in Grade 5.",
      ),
      percentages: notYet("Grade 5 percentage expectations not yet extracted (CRA6)."),
      money: checkedEmpty(
        "CAPS IP Gr 4-6: no money or financial expectation found in the text (checked).",
      ),
      notation: notYet(
        "Grade 5 symbol expectations not yet extracted (CRA6). The × rule is global.",
      ),
    },
  },
  {
    grade: 6,
    academicYear: 2027,
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "sourced",
        limits: [
          limit(
            "official_coverage",
            "digits",
            9,
            "representation",
            at(IP, "printed p14 (PDF p19)"),
            "Order, compare and represent numbers to at least 9-digit numbers.",
            "Grade 6 only. Coverage, not a ceiling.",
          ),
          limit(
            "official_coverage",
            "digits",
            6,
            "addition_subtraction",
            at(IP, "printed p14 (PDF p19)"),
            "Addition and subtraction of whole numbers of at least 6 digits.",
            "Coverage only.",
          ),
          limit(
            "official_coverage",
            "digits",
            4,
            "multiplication",
            at(IP, "printed p14 (PDF p19)"),
            "Multiplication of at least whole 4-digit by 3-digit numbers.",
            "Four-digit by three-digit. Coverage only.",
          ),
          limit(
            "official_coverage",
            "digits",
            4,
            "division",
            at(IP, "printed p14 (PDF p19)"),
            "Division of at least whole 4-digit by 3-digit numbers.",
            "Four-digit by three-digit. Coverage only.",
          ),
          limit(
            "official_coverage",
            "none",
            null,
            "multiple_operations",
            at(IP, "printed p14 (PDF p19)"),
            "Multiple operations on whole numbers with or without brackets.",
            "",
          ),
        ],
      },
      fractions: {
        status: "sourced",
        limits: [
          limit(
            "official_coverage",
            "denominator_max",
            100,
            "comparing",
            at(IP, "printed p16 (PDF p21)"),
            "Compare and order common fractions, including tenths and hundredths.",
            "Denominators 10 and 100.",
          ),
          limit(
            "official_coverage",
            "none",
            null,
            "addition_subtraction_multiple_denominator",
            at(IP, "printed p16 (PDF p21)"),
            "Addition and subtraction of common fractions in which one denominator is a multiple of another.",
            "",
          ),
          limit(
            "official_coverage",
            "none",
            null,
            "mixed_numbers",
            at(IP, "printed p16 (PDF p21)"),
            "Addition and subtraction of mixed numbers.",
            "",
          ),
          limit(
            "official_coverage",
            "none",
            null,
            "fractions_of_whole_numbers",
            at(IP, "printed p16 (PDF p21)"),
            "Fractions of whole numbers.",
            "",
          ),
          limit(
            "official_coverage",
            "denominator_digits",
            2,
            "equivalent_forms",
            at(IP, "printed p16 (PDF p21)"),
            "fractions with 1-digit or 2-digit denominators (fractions in which one denominator is a multiple of another)",
            "Equivalent forms with denominators of one or two digits.",
          ),
          limit(
            "official_coverage",
            "none",
            null,
            "fraction_decimal_percentage_equivalence",
            at(IP, "printed p16 (PDF p21)"),
            "Recognize equivalence between common fraction, decimal fraction and percentage forms of the same number.",
            "",
          ),
        ],
      },
      decimals: {
        status: "sourced",
        limits: [
          limit(
            "official_coverage",
            "decimal_places",
            2,
            "counting",
            at(IP, "printed p17 (PDF p22)"),
            "Count forwards and backwards in decimal fractions to at least two decimal places.",
            "Coverage only.",
          ),
          limit(
            "official_coverage",
            "decimal_places",
            2,
            "comparing",
            at(IP, "printed p17 (PDF p22)"),
            "Compare and order decimal fractions to at least two decimal places.",
            "Coverage only.",
          ),
          limit(
            "official_coverage",
            "decimal_places",
            2,
            "addition_subtraction",
            at(IP, "printed p17 (PDF p22)"),
            "Addition and subtraction of decimal fractions with at least two decimal places.",
            "Coverage only.",
          ),
          limit(
            "official_coverage",
            "none",
            null,
            "multiply_by_10_100",
            at(IP, "printed p17 (PDF p22)"),
            "Multiply decimal fractions by 10 and 100.",
            "",
          ),
          limit(
            "official_coverage",
            "none",
            null,
            "decimal_context_problems",
            at(IP, "printed p17 (PDF p22)"),
            "Solve problems in context involving decimal fractions.",
            "",
          ),
        ],
      },
      percentages: {
        status: "sourced",
        limits: [
          limit(
            "official_coverage",
            "none",
            null,
            "percent_of_whole_numbers",
            at(IP, "printed p16 (Gr 6 column; page to confirm)"),
            "Find percentages of whole numbers.",
            "Coverage only. Percentage change is not sourced.",
          ),
        ],
      },
      money: checkedEmpty(
        "CAPS IP Gr 4-6: no money or financial expectation found in the text (checked). Financial contexts start in Grade 7.",
      ),
      notation: notYet(
        "Grade 6 symbol expectations beyond the equivalence rows not yet extracted (CRA6). The × rule is global.",
      ),
    },
  },
  {
    grade: 7,
    academicYear: 2027,
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "sourced",
        limits: [
          limit(
            "official_coverage",
            "digits",
            6,
            "addition_subtraction",
            at(SP, "printed p13 (PDF p17)"),
            "Addition and subtraction of whole numbers to at least 6-digit numbers",
            "Coverage only. No ceiling.",
          ),
          limit(
            "official_coverage",
            "digits",
            4,
            "multiplication",
            at(SP, "printed p13 (PDF p17)"),
            "Multiplication of at least whole 4-digit by 2-digit numbers",
            "Four-digit by two-digit. Coverage only.",
          ),
          limit(
            "official_coverage",
            "digits",
            4,
            "division",
            at(SP, "printed p13 (PDF p17)"),
            "Division of at least whole 4-digit by 2-digit numbers",
            "Four-digit by two-digit. Coverage only.",
          ),
          limit(
            "official_coverage",
            "none",
            null,
            "four_operations",
            at(SP, "printed p13 (PDF p17)"),
            "Perform calculations using all four operations on whole numbers, estimating and using calculators where appropriate.",
            "",
          ),
        ],
      },
      fractions: notYet(
        "Grade 7 fraction expectations not yet extracted from CAPS SP Gr 7-9 (CRA6). See APPLICATION_CANDIDATES.",
      ),
      decimals: notYet(
        "Grade 7 decimal expectations not yet extracted (CRA6). Decimals in financial contexts are under money.",
      ),
      percentages: {
        status: "sourced",
        limits: [
          limit(
            "official_coverage",
            "none",
            null,
            "percentages_financial_contexts",
            at(SP, "printed p14 (PDF p18)"),
            "Solve problems that involve whole numbers, percentages and decimal fractions in financial contexts such as: profit, loss, discount; budgets; accounts; loans; simple interest.",
            "Percentages in financial contexts only. Percentage change is not sourced.",
          ),
        ],
      },
      money: {
        status: "sourced",
        limits: [
          limit(
            "official_coverage",
            "none",
            null,
            "financial_contexts",
            at(SP, "printed p14 (PDF p18)"),
            "Solve problems that involve whole numbers, percentages and decimal fractions in financial contexts such as: profit, loss, discount; budgets; accounts; loans; simple interest.",
            "Calculation precision is set by the global whole-cent rule (app rule).",
          ),
        ],
      },
      notation: notYet(
        "Grade 7 symbol expectations not yet extracted (CRA6). The × rule is global.",
      ),
    },
  },
];

/** The policy for a grade, or null. */
function policyFor(grade: Grade): GradeNumericPolicy | null {
  return NUMERIC_POLICIES.find((p) => p.grade === grade) ?? null;
}

/** Every limit of one basis for a grade and skill. Empty when not sourced. */
function limitsOf(grade: Grade, skill: NumericSkill, basis: Basis): Limit[] {
  const s = policyFor(grade)?.skills[skill];
  if (!s || s.status === "not_yet_sourced") return [];
  return s.limits.filter((l) => l.basis === basis);
}

/** What the curriculum expects learners to work with (coverage). Never a ceiling. */
export function coverageFor(grade: Grade, skill: NumericSkill): Limit[] {
  return limitsOf(grade, skill, "official_coverage");
}

/** The official maximum for a grade and skill, or null. Coverage is never returned. */
export function maximumFor(grade: Grade, skill: NumericSkill): Limit | null {
  return limitsOf(grade, skill, "official_maximum")[0] ?? null;
}

/**
 * The runtime limit a generated question must respect: the official maximum, else an approved
 * application limit, else null. Null means no limit is recorded, and generation is refused.
 */
export function runtimeLimitFor(grade: Grade, skill: NumericSkill): Limit | null {
  return maximumFor(grade, skill) ?? limitsOf(grade, skill, "application_limit")[0] ?? null;
}

/**
 * Whether a whole number may be used as an operand or a result for a grade. Fails closed: when no
 * runtime limit is recorded, the number is refused. A missing policy is not permission.
 */
export function checkWholeNumber(
  grade: Grade,
  n: number,
): { ok: true } | { ok: false; reason: string } {
  if (!Number.isInteger(n) || n < 0)
    return { ok: false, reason: "must be a whole number, zero or more" };
  const limit = runtimeLimitFor(grade, "whole_numbers");
  if (!limit) {
    return {
      ok: false,
      reason: `no sourced runtime limit for Grade ${grade} whole numbers; generation is not permitted until one is recorded`,
    };
  }
  if (limit.measure !== "range" || limit.value === null) {
    return { ok: false, reason: "the recorded limit is not a number range; refused" };
  }
  if (n > limit.value) {
    return {
      ok: false,
      reason: `${n} is above the Grade ${grade} limit of ${limit.value} (${limit.source?.document ?? "no source"}, ${limit.source?.page ?? ""})`,
    };
  }
  return { ok: true };
}

/**
 * Parse a money amount written in rand to whole cents. Refuses more than two decimal places (no
 * fractional cent), anything that is not a plain amount, and negative amounts. Returns null on refusal.
 */
export function randToCents(text: string): number | null {
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!m) return null;
  const rand = Number(m[1]);
  const cents = Number((m[2] ?? "").padEnd(2, "0"));
  return rand * 100 + cents;
}

/** Where the letter x is used between numbers ("3 x 4"). Such a multiplication must use ×. */
export function findAsciiMultiplication(text: string): string[] {
  return text.match(/\d\s?x\s?\d/g) ?? [];
}

/**
 * The reference check for a registry: returns problems, an empty list means it is consistent.
 * Sources may be curriculum-version sources or reference sources (for example the S19 circular).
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
  const seen = new Set<string>();
  for (const p of policies) {
    const key = `${p.grade}-${p.academicYear}-${p.scope}`;
    if (seen.has(key)) errors.push(`duplicate policy ${key}`);
    seen.add(key);
    if (p.scope === "objective" && p.objectiveCodes.length === 0) {
      errors.push(`${key}: objective scope needs objective codes`);
    }
    for (const skill of NUMERIC_SKILLS) {
      const s = p.skills[skill];
      if (s.status === "not_yet_sourced") {
        if (!s.reason.trim()) errors.push(`${key} ${skill}: a gap needs a reason`);
        continue;
      }
      for (const l of s.limits) {
        const official = l.basis.startsWith("official_");
        if (official && (!l.source || !l.quote)) {
          errors.push(`${key} ${skill}: an official limit needs a source and a quote`);
        }
        if (official && l.source && l.source.registrySourceId == null) {
          errors.push(`${key} ${skill}: "sourced" needs a registered source`);
        }
        if (l.basis === "official_maximum" && l.value === null) {
          errors.push(`${key} ${skill}: an official maximum needs a value`);
        }
        if (l.source?.registrySourceId && !registrySourceIds.has(l.source.registrySourceId)) {
          errors.push(
            `${key} ${skill}: source ${l.source.registrySourceId} is not in the version registry`,
          );
        }
        if (l.basis === "application_limit" && l.source) {
          errors.push(`${key} ${skill}: an application limit must not cite an official source`);
        }
      }
    }
  }
  return errors;
}
