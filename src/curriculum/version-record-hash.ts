/**
 * CRA5E.2: the `recordHash` written to curriculum_versions by the backfill.
 *
 * The hash covers the record's FROZEN fields only (id, academicYear, grades, subjects, sources,
 * see FROZEN_FIELDS). Those never change once a record exists, so the hash identifies "which
 * registry record this database row was matched to". The mutable parts (status, gates, quality
 * evidence, educator feedback) are left out on purpose: updating a quality note must not make a
 * stored hash look like drift.
 *
 * The JSON is canonical: object keys sorted, arrays kept in order, no spaces. The same record
 * gives the same hash on any machine, whatever order its keys were written in.
 *
 * The operator gets the value from `npx tsx scripts/curriculum/version-record-hash.ts` and passes
 * it to proposed-backfill.sql as `legacy_hash`; the backfill stores it and refuses drift.
 */
import { createHash } from "node:crypto";
import { FROZEN_FIELDS, type CurriculumVersionRecord, type FrozenPart } from "./version-registry";

/** JSON with sorted object keys and no whitespace. Rejects values JSON cannot represent exactly. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value === "boolean" || typeof value === "string") {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("canonicalJson: numbers must be finite");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(",")}}`;
  }
  throw new Error(`canonicalJson: unsupported value of type ${typeof value}`);
}

/** The frozen part of a registry record, in a fixed shape. */
export function frozenPart(record: CurriculumVersionRecord): FrozenPart {
  const out: Record<string, unknown> = {};
  for (const f of FROZEN_FIELDS) out[f] = record[f];
  return out as FrozenPart;
}

/** SHA-256 (64 lowercase hex characters) of the canonical JSON of the record's frozen fields. */
export function versionRecordHash(record: CurriculumVersionRecord): string {
  return createHash("sha256")
    .update(canonicalJson(frozenPart(record)), "utf8")
    .digest("hex");
}
