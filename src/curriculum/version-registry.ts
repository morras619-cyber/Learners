/**
 * Curriculum versioning rules (CRA5B, corrected in CRA5B.1). Pure functions over the registry in
 * `version-registry-data.ts`. No database, no clock, no environment variables.
 *
 * Three things are kept apart:
 * - the academic year a version applies to ("2027"),
 * - the source documents it was built from (official documents and internal topic maps),
 * - the version record itself, with an immutable id and its own approval state.
 *
 * A version reaches learners only when ALL of these hold, checked here in `isUsable`:
 * - it is `isActive`, and not `retired`,
 * - and either it is the one explicitly grandfathered legacy record (`GRANDFATHERED`), or it is
 *   `approved`, every gate has passed, it has at least one official source, and no source is missing.
 *
 * Nothing falls back to another year, and no version is ever overwritten.
 */
import { z } from "zod";
import { assertCalendarDay, calendarForYear } from "@/lib/school-calendar";

export const VERSION_STATUSES = ["draft", "in_review", "approved", "retired"] as const;
export type VersionStatus = (typeof VERSION_STATUSES)[number];

/**
 * Official documents are published by the DBE or the Government Gazette. `internal_topic_map`
 * is a spreadsheet this project built from them: useful, but never an official source.
 */
export const SOURCE_ROLES = [
  "official_atp",
  "official_programme_of_assessment",
  "official_caps",
  "official_calendar",
  "official_circular",
  "internal_topic_map",
] as const;
export type SourceRole = (typeof SOURCE_ROLES)[number];

/** Official documents that define curriculum content. A calendar does not count towards approval. */
export const CURRICULUM_SOURCE_ROLES = [
  "official_atp",
  "official_programme_of_assessment",
  "official_caps",
] as const;
export type CurriculumSourceRole = (typeof CURRICULUM_SOURCE_ROLES)[number];

const SHA256 = /^[0-9a-f]{64}$/;
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const SourceSchema = z.object({
  id: z.string().regex(ID),
  title: z.string().min(1),
  path: z.string().regex(/^(docs|data)\//),
  sha256: z.string().regex(SHA256),
  role: z.enum(SOURCE_ROLES),
});

/**
 * The evidence areas behind `educationalQualityAssured` (policy: docs/specs/curriculum-educational-quality-policy.md
 * on learners-mobile-development, decided 16 December 2026). External educator review is not one
 * of them; it is recorded separately as optional feedback.
 */
export const QA_AREAS = [
  "sourceAlignment",
  "contentAudit",
  "bilingualVerification",
  "mathematicalAccuracy",
  "ageAppropriateWording",
  "simulatedLearnerReasoning",
  "learnerUsability",
  "technicalValidation",
] as const;
export type QaArea = (typeof QA_AREAS)[number];

const QaAreaSchema = z
  .object({
    status: z.enum(["not_started", "partial", "complete"]),
    /** Repository paths or audit reports that show the work (reused where they cover the same content). */
    evidence: z.array(z.string().min(1)),
    /** Unresolved discrepancies or concerns. Any entry blocks the area, even if the status says complete. */
    openIssues: z.array(z.string().min(1)),
  })
  .strict();

const QualityEvidenceSchema = z
  .object(
    Object.fromEntries(QA_AREAS.map((a) => [a, QaAreaSchema])) as Record<
      QaArea,
      typeof QaAreaSchema
    >,
  )
  .strict();
export type QualityEvidence = z.infer<typeof QualityEvidenceSchema>;

/**
 * Optional external educator feedback. Recorded for transparency and scope only. It never
 * satisfies a gate, and a record without it is not blocked by it. No names: the role only.
 */
const EducatorFeedbackSchema = z
  .object({
    role: z.string().min(1),
    scope: z.string().min(1),
    receivedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .strict();
export type EducatorFeedback = z.infer<typeof EducatorFeedbackSchema>;

const GatesSchema = z
  .object({
    sourcesVerified: z.boolean(),
    contentAudited: z.boolean(),
    educationalQualityAssured: z.boolean(),
    founderApproved: z.boolean(),
  })
  .strict();

/**
 * `.strict()`: any key this schema does not know (for example a `legacyLive` flag on a new
 * record) makes the record invalid. A new record cannot carry special status.
 */
export const VersionRecordSchema = z
  .object({
    id: z.string().regex(ID),
    academicYear: z.number().int().min(2000).max(2100),
    grades: z.array(z.number().int().min(1).max(7)).min(1),
    subjects: z.array(z.string().min(2)).min(1),
    sourceAtp: z.string().min(1),
    sources: z.array(SourceSchema),
    missingSources: z.array(z.string()),
    status: z.enum(VERSION_STATUSES),
    isActive: z.boolean(),
    gates: GatesSchema,
    qualityEvidence: QualityEvidenceSchema,
    educatorFeedback: z.array(EducatorFeedbackSchema),
    dbName: z.string().optional(),
    notes: z.array(z.string()),
  })
  .strict();
export type CurriculumVersionRecord = z.infer<typeof VersionRecordSchema>;

/**
 * The only record that may be active without passing the gates: the live 2026 content already in
 * the database, kept working unchanged. The match is exact on id, database name and academic
 * year. No other record can claim this exception, and a record that reuses this id with any other
 * database name is rejected by `validateRegistry`.
 */
export const GRANDFATHERED = [
  { id: "legacy-2026-atp-db", dbName: "2026 ATP", academicYear: 2026 },
] as const;

export function isGrandfathered(r: CurriculumVersionRecord): boolean {
  return GRANDFATHERED.some(
    (g) => g.id === r.id && g.dbName === r.dbName && g.academicYear === r.academicYear,
  );
}

/**
 * Frozen fields must never change once a record exists. A correction is a new record with a new
 * id, and the old record stays as it was (history is kept, learner records point at it).
 */
export const FROZEN_FIELDS = ["id", "academicYear", "grades", "subjects", "sources"] as const;
export type FrozenField = (typeof FROZEN_FIELDS)[number];
export type FrozenPart = Pick<CurriculumVersionRecord, FrozenField>;

/** The gates a version must pass before it can be activated. */
export const GATE_NAMES = [
  "sourcesVerified",
  "contentAudited",
  "educationalQualityAssured",
  "founderApproved",
] as const;

/**
 * What is still missing from the quality evidence. An empty list means every area is complete,
 * has evidence, and has no open issues. Educator feedback is not counted here.
 */
export function qaEvidenceGaps(r: CurriculumVersionRecord): string[] {
  const out: string[] = [];
  for (const area of QA_AREAS) {
    const e = r.qualityEvidence[area];
    if (e.status !== "complete") out.push(`${area} is ${e.status.replace("_", " ")}`);
    else if (e.evidence.length === 0) out.push(`${area} has no evidence recorded`);
    if (e.openIssues.length > 0) out.push(`${area} has ${e.openIssues.length} open issue(s)`);
  }
  return out;
}

/**
 * The reasons a record cannot be activated. An empty list means it can. Grandfathered records
 * are not judged by these rules (see `isUsable`).
 */
export function activationBlockers(r: CurriculumVersionRecord): string[] {
  const out: string[] = [];
  if (r.status !== "approved") out.push(`status is ${r.status}, not approved`);
  for (const g of GATE_NAMES) {
    if (!r.gates[g]) out.push(`gate "${g}" not passed`);
  }
  for (const gap of qaEvidenceGaps(r)) out.push(`quality evidence: ${gap}`);
  if (r.sources.length === 0) out.push("no source documents");
  else if (!r.sources.some((s) => CURRICULUM_SOURCE_ROLES.includes(s.role as CurriculumSourceRole)))
    out.push(
      "no official curriculum document (ATP, programme of assessment or CAPS); a calendar or an internal topic map does not count",
    );
  if (r.missingSources.length > 0) out.push(`missing sources: ${r.missingSources.length}`);
  return out;
}

/**
 * Whether learners may use this record right now. This is the single place where the approval
 * gates are enforced for selection. `isActive` alone is never enough.
 */
export function isUsable(r: CurriculumVersionRecord): boolean {
  if (!r.isActive || r.status === "retired") return false;
  if (isGrandfathered(r)) return true;
  return activationBlockers(r).length === 0;
}

/**
 * The parent-facing curriculum label. Only a usable, fully approved version gets the official
 * label ("2027 CAPS/KABV"). The grandfathered legacy record never gets it.
 */
export function parentLabel(r: CurriculumVersionRecord): string | null {
  if (isGrandfathered(r)) return null;
  return isUsable(r) ? `${r.academicYear} CAPS/KABV` : null;
}

/**
 * The one usable version for a grade, subject and academic year, or null. It never falls back
 * to another year. An active record that fails any gate is simply not returned. Two usable
 * records for the same grade and subject are an error.
 */
export function activeVersionFor(
  records: readonly CurriculumVersionRecord[],
  q: { grade: number; subject: string; academicYear: number },
): CurriculumVersionRecord | null {
  const matches = records.filter(
    (r) =>
      r.academicYear === q.academicYear &&
      r.grades.includes(q.grade) &&
      r.subjects.includes(q.subject) &&
      isUsable(r),
  );
  if (matches.length > 1) {
    throw new Error(
      `More than one active version for grade ${q.grade} ${q.subject} ${q.academicYear}: ${matches.map((m) => m.id).join(", ")}`,
    );
  }
  return matches[0] ?? null;
}

/** The frozen part of a record, for comparing against an earlier copy. */
export function frozenPart(r: FrozenPart): FrozenPart {
  return {
    id: r.id,
    academicYear: r.academicYear,
    grades: [...r.grades],
    subjects: [...r.subjects],
    sources: r.sources.map((s) => ({ ...s })),
  };
}

/** Which frozen fields differ between an earlier copy (or a baseline entry) and the current one. */
export function changedFrozenFields(before: FrozenPart, after: FrozenPart): FrozenField[] {
  const a = frozenPart(before);
  const b = frozenPart(after);
  return FROZEN_FIELDS.filter((f) => JSON.stringify(a[f]) !== JSON.stringify(b[f]));
}

/** What a learner is offered for a grade, subject and day. */
export type LearnerCurriculum =
  | { outcome: "active"; version: CurriculumVersionRecord }
  | { outcome: "revision_only"; reason: "before_first_school_day" }
  | { outcome: "not_available"; reason: "no_usable_version" };

/**
 * What a learner sees for a grade, subject and day in a given year. Only the same year is ever
 * used. If no version for that year is usable, the learner gets revision only (before the first
 * school day) or nothing. An older year is never presented as the current curriculum.
 */
export function resolveForLearner(
  records: readonly CurriculumVersionRecord[],
  q: { grade: number; subject: string; academicYear: number; day: string },
): LearnerCurriculum {
  const version = activeVersionFor(records, q);
  if (version) return { outcome: "active", version };
  if (isBeforeFirstSchoolDay(q.academicYear, q.day)) {
    return { outcome: "revision_only", reason: "before_first_school_day" };
  }
  return { outcome: "not_available", reason: "no_usable_version" };
}

/**
 * Rollback: switch one version off. The record is otherwise unchanged, so learner records that
 * point at its id keep their history. No other record is activated, so nothing falls back to
 * another year. Returns a new array; the input is not changed.
 */
export function planRollback(
  records: readonly CurriculumVersionRecord[],
  versionId: string,
): CurriculumVersionRecord[] {
  const target = records.find((r) => r.id === versionId);
  if (!target) throw new Error(`No version with id ${versionId}`);
  if (!target.isActive) {
    throw new Error(`${versionId} is not active, so there is nothing to roll back`);
  }
  return records.map((r) => (r.id === versionId ? { ...r, isActive: false } : r));
}

/**
 * Structural checks for a whole registry: schema (no unknown keys), unique ids and database
 * names, the id carries its academic year, grandfathering only for the exact allowlisted record,
 * and every active record that is not grandfathered can actually be used.
 */
export function validateRegistry(records: readonly unknown[]): string[] {
  const errors: string[] = [];
  const parsed: CurriculumVersionRecord[] = [];
  records.forEach((raw, i) => {
    const res = VersionRecordSchema.safeParse(raw);
    if (!res.success) {
      errors.push(
        `record ${i}: ${res.error.issues.map((x) => x.path.join(".") + " " + x.message).join("; ")}`,
      );
      return;
    }
    parsed.push(res.data);
  });
  const ids = new Set<string>();
  const dbNames = new Set<string>();
  for (const r of parsed) {
    if (ids.has(r.id)) errors.push(`duplicate id ${r.id}`);
    ids.add(r.id);
    if (r.dbName) {
      if (dbNames.has(r.dbName)) errors.push(`duplicate database name ${r.dbName}`);
      dbNames.add(r.dbName);
    }
    if (!r.id.includes(String(r.academicYear))) {
      errors.push(`${r.id}: id does not carry academic year ${r.academicYear}`);
    }
    if (GRANDFATHERED.some((g) => g.id === r.id) && !isGrandfathered(r)) {
      errors.push(`${r.id}: this id is reserved for the grandfathered legacy record`);
    }
    if (r.status === "retired" && r.isActive) {
      errors.push(`${r.id}: a retired version cannot be active`);
    }
    const sourceIds = new Set<string>();
    for (const s of r.sources) {
      if (sourceIds.has(s.id)) errors.push(`${r.id}: duplicate source ${s.id}`);
      sourceIds.add(s.id);
    }
    if (r.gates.educationalQualityAssured && qaEvidenceGaps(r).length > 0) {
      errors.push(
        `${r.id}: claims quality assurance without complete evidence (${qaEvidenceGaps(r).join("; ")})`,
      );
    }
    if (isGrandfathered(r)) {
      if (!r.isActive) errors.push(`${r.id}: the grandfathered legacy record must stay active`);
    } else if (r.isActive && activationBlockers(r).length > 0) {
      errors.push(`${r.id}: active but cannot be activated (${activationBlockers(r).join("; ")})`);
    }
  }
  try {
    for (const grade of [1, 2, 3, 4, 5, 6, 7]) {
      for (const subject of new Set(parsed.flatMap((r) => r.subjects))) {
        for (const year of new Set(parsed.map((r) => r.academicYear))) {
          activeVersionFor(parsed, { grade, subject, academicYear: year });
        }
      }
    }
  } catch (e) {
    errors.push((e as Error).message);
  }
  return errors;
}

/**
 * Whether a day is before the first school day of a year (for example the revision days in
 * early January). Unknown years have no first school day, so nothing is "before" them.
 */
export function isBeforeFirstSchoolDay(year: number, day: string): boolean {
  assertCalendarDay(day);
  if (Number(day.slice(0, 4)) !== year) return false;
  const first = firstLearnerDay(year);
  return first !== null && day < first;
}

/** The first learner day of a year (the start of its first term), or null for unknown years. */
export function firstLearnerDay(year: number): string | null {
  const cal = calendarForYear(year);
  if (!cal || cal.terms.length === 0) return null;
  return [...cal.terms].sort((a, b) => (a.start < b.start ? -1 : 1))[0]!.start;
}
