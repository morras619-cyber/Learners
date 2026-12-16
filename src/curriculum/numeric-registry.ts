/**
 * Numerical range registry (CRA5C). The shared curriculum reference for the Practice Centre, the
 * teaching engine and educational games: what number sizes, fractions, decimals, percentages,
 * money and notation a grade may use, and where each rule comes from.
 *
 * Every limit says what kind of rule it is, because the kinds mean different things:
 * - `official_maximum`: the official document sets a ceiling. Only this kind is ever a maximum.
 * - `official_minimum_only`: the document says "at least" (for example "at least 9-digit numbers").
 *   It is a floor. It is never used as a ceiling. Tests enforce this.
 * - `application_limit`: a limit the app chooses for question generation. It is labelled as the
 *   app's choice, never as an official restriction.
 * - `founder_decision`: a rule the founder has decided (for example × for multiplication).
 *
 * Pure functions and data only. No database, no clock, no environment variables.
 */
import { CURRICULUM_VERSION_REGISTRY } from "./version-registry-data";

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

export type Basis =
  "official_maximum" | "official_minimum_only" | "application_limit" | "founder_decision";

/**
 * Where a rule comes from. `registrySourceId` links to a source in the curriculum version
 * registry (checksummed). It is null where the citation is recorded but the document is not yet
 * registered; such a rule is `cited_unregistered` and is not final.
 */
export interface SourceRef {
  document: string;
  page: string;
  registrySourceId: string | null;
}

export interface Limit {
  basis: Basis;
  value: number;
  source: SourceRef | null;
  /** The official wording, copied from the source. Null for app choices and founder decisions. */
  quote: string | null;
  note: string;
}

export type SkillStatus =
  | { status: "sourced"; limits: Limit[] }
  | { status: "cited_unregistered"; limits: Limit[] }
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
    note: "App rule for exact currency arithmetic. Not an official restriction. Teacher review pending.",
  },
];

/**
 * Candidate limits from the Pizza Shop mapping (mobile branch, read-only review, CRA5C). They are
 * candidates for the generator, not permissions. They are never enforced at runtime until the
 * founder approves them, and they are never presented as curriculum requirements.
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

const CAPS_IP_4_6 = "CAPS Intermediate Phase Mathematics Gr 4-6 (2011)";
const KABV_FP = "KABV Gr R-3 Wiskunde (2011)";

/**
 * The numerical policy per grade. Only what the repository's existing sources support is recorded
 * as a limit. Everything else says it is not yet sourced, so no one can mistake a gap for a rule.
 */
export const NUMERIC_POLICIES: readonly GradeNumericPolicy[] = [
  {
    grade: 1,
    academicYear: 2027,
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "cited_unregistered",
        limits: [
          {
            basis: "official_maximum",
            value: 100,
            source: { document: KABV_FP, page: "p23/18", registrySourceId: null },
            quote: "Tel in eens aan (en terug) vanaf enige getal tussen 0 en 100",
            note: "Also 2023/24 ATP Gr 1 p10 ('from any number between 1-100'). Cited by the existing range guard; the document is not yet registered (CRA6).",
          },
        ],
      },
      fractions: notYet(
        "No Grade 1 fraction limit recorded. Fractions are not in the Grade 1 range; check the CAPS text (CRA6).",
      ),
      decimals: notYet("Decimals not in the Grade 1 range; check the CAPS text (CRA6)."),
      percentages: notYet("Not in the Grade 1 range."),
      money: notYet("Money limits for Grade 1 not yet sourced (CRA6)."),
      notation: notYet("Notation rules are global; see GLOBAL_RULES."),
    },
  },
  {
    grade: 2,
    academicYear: 2027,
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "cited_unregistered",
        limits: [
          {
            basis: "official_maximum",
            value: 200,
            source: { document: KABV_FP, page: "p23/18", registrySourceId: null },
            quote: "tussen 0 en 200",
            note: "Also 2023/24 ATP Gr 2 p10 ('0 to 200'). Not yet registered (CRA6).",
          },
        ],
      },
      fractions: notYet("No Grade 2 fraction limit recorded (CRA6)."),
      decimals: notYet("No Grade 2 decimal limit recorded (CRA6)."),
      percentages: notYet("Not in the Grade 2 range."),
      money: notYet("Money limits for Grade 2 not yet sourced (CRA6)."),
      notation: notYet("Notation rules are global; see GLOBAL_RULES."),
    },
  },
  {
    grade: 3,
    academicYear: 2027,
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: {
        status: "cited_unregistered",
        limits: [
          {
            basis: "official_maximum",
            value: 1000,
            source: { document: KABV_FP, page: "p23/18", registrySourceId: null },
            quote: "tussen 0 en 1000",
            note: "Also 2023/24 ATP Gr 3 p10 ('0 to 1000'). Not yet registered (CRA6).",
          },
        ],
      },
      fractions: notYet("No Grade 3 fraction limit recorded (CRA6)."),
      decimals: notYet("No Grade 3 decimal limit recorded (CRA6)."),
      percentages: notYet("Not in the Grade 3 range."),
      money: notYet("Money limits for Grade 3 not yet sourced (CRA6)."),
      notation: notYet("Notation rules are global; see GLOBAL_RULES."),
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
          {
            basis: "official_minimum_only",
            value: 100000000,
            source: {
              document: CAPS_IP_4_6,
              page: "p19/14",
              registrySourceId: "caps-maths-4-6-2011",
            },
            quote: "at least 9-digit numbers",
            note: "A floor only. There is no official ceiling for Grade 4 whole numbers. Page per grade to be confirmed by curriculum-researcher.",
          },
        ],
      },
      fractions: notYet(
        "Grade 4 fraction rules (denominators, relationships) not yet sourced; check CAPS IP Gr 4-6 (CRA6).",
      ),
      decimals: notYet("Grade 4 decimal precision not yet sourced."),
      percentages: notYet("Not yet sourced for Grade 4."),
      money: notYet("Grade 4 money precision not yet sourced."),
      notation: notYet("Notation rules are global; see GLOBAL_RULES."),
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
          {
            basis: "official_minimum_only",
            value: 100000000,
            source: {
              document: CAPS_IP_4_6,
              page: "p19/14 (same document; grade page to confirm)",
              registrySourceId: "caps-maths-4-6-2011",
            },
            quote: "at least 9-digit numbers",
            note: "Floor only. No official ceiling. Grade page to be confirmed.",
          },
        ],
      },
      fractions: notYet("Grade 5 fraction rules not yet sourced (CRA6)."),
      decimals: notYet("Grade 5 decimal precision not yet sourced."),
      percentages: notYet("Grade 5 percentage operations not yet sourced."),
      money: notYet("Grade 5 money precision not yet sourced."),
      notation: notYet("Notation rules are global; see GLOBAL_RULES."),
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
          {
            basis: "official_minimum_only",
            value: 100000000,
            source: {
              document: CAPS_IP_4_6,
              page: "p19/14 (same document; grade page to confirm)",
              registrySourceId: "caps-maths-4-6-2011",
            },
            quote: "at least 9-digit numbers",
            note: "Floor only. No official ceiling. Grade page to be confirmed.",
          },
        ],
      },
      fractions: notYet(
        "Grade 6 fraction rules (related denominators) not yet sourced as official; see APPLICATION_CANDIDATES.",
      ),
      decimals: notYet("Grade 6 decimal precision not yet sourced."),
      percentages: notYet(
        "Grade 6 percentage operations not yet sourced (the Pizza Shop note that a percentage of a whole number is not a final discounted price is a design point, not a rule).",
      ),
      money: notYet("Grade 6 money precision not yet sourced."),
      notation: notYet("Notation rules are global; see GLOBAL_RULES."),
    },
  },
  {
    grade: 7,
    academicYear: 2027,
    scope: "grade",
    objectiveCodes: [],
    skills: {
      whole_numbers: notYet(
        "Grade 7 whole-number limits not checked against CAPS SP Gr 7-9 (2011) in this pass (CRA6).",
      ),
      fractions: notYet(
        "Grade 7 fraction rules not yet sourced as official (see APPLICATION_CANDIDATES).",
      ),
      decimals: notYet("Grade 7 decimal precision not yet sourced."),
      percentages: notYet(
        "Grade 7 percentage change not yet sourced (kept separate from percentage of an amount).",
      ),
      money: notYet("Grade 7 financial calculations and currency precision not yet sourced."),
      notation: notYet("Notation rules are global; see GLOBAL_RULES."),
    },
  },
];

/** The official maximum for a grade and skill, or null. Minimum-only limits are never returned. */
export function maximumFor(grade: Grade, skill: NumericSkill): Limit | null {
  const policy = NUMERIC_POLICIES.find((p) => p.grade === grade);
  if (!policy) return null;
  const s = policy.skills[skill];
  if (s.status === "not_yet_sourced") return null;
  return s.limits.find((l) => l.basis === "official_maximum") ?? null;
}

/** The official floor ("at least") for a grade and skill, or null. A floor is never a ceiling. */
export function minimumFor(grade: Grade, skill: NumericSkill): Limit | null {
  const policy = NUMERIC_POLICIES.find((p) => p.grade === grade);
  if (!policy) return null;
  const s = policy.skills[skill];
  if (s.status === "not_yet_sourced") return null;
  return s.limits.find((l) => l.basis === "official_minimum_only") ?? null;
}

/**
 * Whether a whole number may be used as an operand or a result for a grade. It is refused only
 * when an official maximum exists and is exceeded. "No ceiling recorded" is allowed, and the
 * caller can see that from `maximumFor` returning null.
 */
export function checkWholeNumber(
  grade: Grade,
  n: number,
): { ok: true } | { ok: false; reason: string } {
  if (!Number.isInteger(n) || n < 0)
    return { ok: false, reason: "must be a whole number, zero or more" };
  const max = maximumFor(grade, "whole_numbers");
  if (max && n > max.value) {
    return {
      ok: false,
      reason: `${n} is above the official Grade ${grade} maximum of ${max.value} (${max.source?.document}, ${max.source?.page})`,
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

/** The reference check for a registry: returns problems, an empty list means it is consistent. */
export function validateNumericRegistry(
  policies: readonly GradeNumericPolicy[] = NUMERIC_POLICIES,
  versionRegistry = CURRICULUM_VERSION_REGISTRY,
): string[] {
  const errors: string[] = [];
  const registrySourceIds = new Set(versionRegistry.flatMap((r) => r.sources.map((s) => s.id)));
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
        if (l.basis === "official_maximum" || l.basis === "official_minimum_only") {
          if (!l.source || !l.quote)
            errors.push(`${key} ${skill}: an official limit needs a source and a quote`);
          if (s.status === "sourced" && l.source?.registrySourceId == null) {
            errors.push(`${key} ${skill}: "sourced" needs a registered source`);
          }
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
