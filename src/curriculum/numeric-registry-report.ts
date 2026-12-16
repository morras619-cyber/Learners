/**
 * Read-only report over the numeric registry (CRA5D). For reports and tooling only: one row per grade
 * and skill, saying what is sourced and that runtime generation is still blocked. Pure: no database,
 * no clock, no environment variables. It grants no permission; `authoriseNumeric` does that.
 */
import {
  GRADES,
  NUMERIC_POLICIES,
  NUMERIC_SKILLS,
  REGISTRY_YEAR,
  type GradeNumericPolicy,
  type NumericSkill,
} from "./numeric-registry";

/** Why every row says blocked. Runtime needs verified objective membership and term evidence (CRA6). */
export const RUNTIME_BLOCKED_REASON =
  "runtime generation is blocked until curriculum objective membership and term evidence are verified (CRA6)";

export interface NumericReportRow {
  grade: number;
  skill: NumericSkill;
  status: "sourced" | "not_yet_sourced";
  /** Rules recorded for the skill (all kinds: coverage, restriction, bound). */
  limitCount: number;
  /** Rules that are a generation bound (official maximum or founder-accepted application limit). */
  boundCount: number;
  runtime: "blocked";
}

export interface NumericReportSummary {
  rows: number;
  sourced: number;
  notYetSourced: number;
  withBound: number;
  runtimeBlocked: number;
}

export function numericRegistryReport(
  policies: readonly GradeNumericPolicy[] = NUMERIC_POLICIES,
  year: number = REGISTRY_YEAR,
): NumericReportRow[] {
  const rows: NumericReportRow[] = [];
  for (const grade of GRADES) {
    const policy = policies.find(
      (p) => p.grade === grade && p.academicYear === year && p.scope === "grade",
    );
    for (const skill of NUMERIC_SKILLS) {
      const s = policy?.skills[skill];
      const sourced = s !== undefined && s.status === "sourced";
      const limits = s !== undefined && s.status === "sourced" ? s.limits : [];
      rows.push({
        grade,
        skill,
        status: sourced ? "sourced" : "not_yet_sourced",
        limitCount: limits.length,
        boundCount: limits.filter(
          (l) =>
            (l.basis === "official_maximum" || l.basis === "application_limit") && l.value !== null,
        ).length,
        runtime: "blocked",
      });
    }
  }
  return rows;
}

export function numericReportSummary(rows: readonly NumericReportRow[]): NumericReportSummary {
  return {
    rows: rows.length,
    sourced: rows.filter((r) => r.status === "sourced").length,
    notYetSourced: rows.filter((r) => r.status === "not_yet_sourced").length,
    withBound: rows.filter((r) => r.boundCount > 0).length,
    runtimeBlocked: rows.filter((r) => r.runtime === "blocked").length,
  };
}
