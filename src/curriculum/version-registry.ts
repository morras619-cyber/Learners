/**
 * Curriculum versioning rules (CRA5B). Pure functions over the registry in
 * `version-registry-data.ts`. No database, no clock, no environment variables.
 *
 * Three things are kept apart:
 * - the academic year a version applies to ("2027"),
 * - the source document family it was built from ("2027 ATP", "2023/24 ATP", "2026 ATP retained"),
 * - the version record itself, with an immutable id and its own approval state.
 *
 * A version can be used by learners only when it is `isActive`, `approved`, and every gate
 * is passed. Nothing falls back to another year, and no version is ever overwritten.
 */
import { z } from "zod";
import { assertCalendarDay, calendarForYear } from "@/lib/school-calendar";

export const VERSION_STATUSES = ["draft", "in_review", "approved", "retired"] as const;
export type VersionStatus = (typeof VERSION_STATUSES)[number];

export const SOURCE_ROLES = ["atp", "programme_of_assessment", "caps", "calendar"] as const;

const SHA256 = /^[0-9a-f]{64}$/;
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const SourceSchema = z.object({
  id: z.string().regex(ID),
  title: z.string().min(1),
  path: z.string().regex(/^(docs|data)\//),
  sha256: z.string().regex(SHA256),
  role: z.enum(SOURCE_ROLES),
});

const GatesSchema = z.object({
  sourcesVerified: z.boolean(),
  contentAudited: z.boolean(),
  educatorReviewed: z.boolean(),
  founderApproved: z.boolean(),
});

export const VersionRecordSchema = z.object({
  id: z.string().regex(ID),
  academicYear: z.number().int().min(2000).max(2100),
  grades: z.array(z.number().int().min(1).max(7)).min(1),
  subjects: z.array(z.string().min(2)).min(1),
  sourceAtp: z.string().min(1),
  sources: z.array(SourceSchema),
  missingSources: z.array(z.string()),
  status: z.enum(VERSION_STATUSES),
  isActive: z.boolean(),
  legacyLive: z.boolean().optional(),
  gates: GatesSchema,
  dbName: z.string().optional(),
  notes: z.array(z.string()),
});
export type CurriculumVersionRecord = z.infer<typeof VersionRecordSchema>;

/**
 * Fields that must never change once a record exists. A correction is a new record with a new
 * id, and the old record stays as it was (history is kept, learner records point at it).
 */
export const FROZEN_FIELDS = ["id", "academicYear", "grades", "subjects", "sources"] as const;
export type FrozenField = (typeof FROZEN_FIELDS)[number];

/** The gates a version must pass before it can be activated. */
export const GATE_NAMES = [
  "sourcesVerified",
  "contentAudited",
  "educatorReviewed",
  "founderApproved",
] as const;

/** The reasons a record cannot be activated. An empty list means it can. */
export function activationBlockers(r: CurriculumVersionRecord): string[] {
  const out: string[] = [];
  if (r.status !== "approved") out.push(`status is ${r.status}, not approved`);
  for (const g of GATE_NAMES) {
    if (!r.gates[g]) out.push(`gate "${g}" not passed`);
  }
  if (r.sources.length === 0) out.push("no source documents");
  if (r.missingSources.length > 0) out.push(`missing sources: ${r.missingSources.length}`);
  return out;
}

/**
 * The parent-facing curriculum label. Only an active, fully approved version gets the official
 * label ("2027 CAPS/KABV"); everything else keeps the label the app already shows.
 */
export function parentLabel(r: CurriculumVersionRecord): string | null {
  if (!r.isActive || r.legacyLive) return null;
  return activationBlockers(r).length === 0 ? `${r.academicYear} CAPS/KABV` : null;
}

/**
 * The one active version for a grade, subject and academic year, or null. It never falls back
 * to another year. Two active records for the same grade and subject are an error.
 */
export function activeVersionFor(
  records: readonly CurriculumVersionRecord[],
  q: { grade: number; subject: string; academicYear: number },
): CurriculumVersionRecord | null {
  const matches = records.filter(
    (r) =>
      r.isActive &&
      r.academicYear === q.academicYear &&
      r.grades.includes(q.grade) &&
      r.subjects.includes(q.subject),
  );
  if (matches.length > 1) {
    throw new Error(
      `More than one active version for grade ${q.grade} ${q.subject} ${q.academicYear}: ${matches.map((m) => m.id).join(", ")}`,
    );
  }
  return matches[0] ?? null;
}

/** The frozen part of a record, for comparing against an earlier copy. */
export function frozenPart(r: CurriculumVersionRecord): Pick<CurriculumVersionRecord, FrozenField> {
  return {
    id: r.id,
    academicYear: r.academicYear,
    grades: [...r.grades],
    subjects: [...r.subjects],
    sources: r.sources.map((s) => ({ ...s })),
  };
}

/** Which frozen fields differ between an earlier copy and the current one. */
export function changedFrozenFields(
  before: CurriculumVersionRecord,
  after: CurriculumVersionRecord,
): FrozenField[] {
  const a = frozenPart(before);
  const b = frozenPart(after);
  return FROZEN_FIELDS.filter((f) => JSON.stringify(a[f]) !== JSON.stringify(b[f]));
}

/**
 * Structural checks for a whole registry: schema, unique ids, unique database names, the id
 * carries its academic year, and every active record can actually be activated (the legacy
 * live record is the only exception, and only if it is marked legacy).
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
    const sourceIds = new Set<string>();
    for (const s of r.sources) {
      if (sourceIds.has(s.id)) errors.push(`${r.id}: duplicate source ${s.id}`);
      sourceIds.add(s.id);
    }
    if (r.legacyLive) {
      if (!r.isActive || !r.dbName)
        errors.push(`${r.id}: legacy records must be active and named in the database`);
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

/** Whether the revision-only offer applies: before the first school day of the year, the
 * version for that year is not yet active, and no new content is introduced. */
export function revisionOnlyOn(
  records: readonly CurriculumVersionRecord[],
  q: { grade: number; subject: string; academicYear: number; day: string },
): boolean {
  const active = activeVersionFor(records, q);
  return active === null && isBeforeFirstSchoolDay(q.academicYear, q.day);
}
