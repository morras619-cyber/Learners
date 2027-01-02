/**
 * Remembers which content fingerprint a database was last loaded with (Phase 0, founder
 * approval 12 December 2026). It is kept as the description (COMMENT) of the "curriculum"
 * database schema, so no table or column is added.
 *
 * The fingerprint is written only after a complete, successful import. If an import fails or is
 * refused, the old value stays, so the next build tries the import again. Nothing here deletes
 * or resets data.
 */
import type { Db } from "@/db/client";

const PREFIX = "learners-content:";
const HEX64 = /^[a-f0-9]{64}$/;

export async function storedContentFingerprint(db: Db): Promise<string | null> {
  const rows = await db.$queryRaw<{ note: string | null }[]>`
    SELECT obj_description('curriculum'::regnamespace, 'pg_namespace') AS note`;
  const note = rows[0]?.note ?? "";
  if (!note.startsWith(PREFIX)) return null;
  const hash = note.slice(PREFIX.length);
  return HEX64.test(hash) ? hash : null;
}

export async function storeContentFingerprint(db: Db, hash: string) {
  // COMMENT cannot take a query parameter; the value is checked to be 64 hex characters first.
  if (!HEX64.test(hash)) throw new Error("A content fingerprint must be 64 hex characters.");
  await db.$executeRawUnsafe(`COMMENT ON SCHEMA curriculum IS '${PREFIX}${hash}'`);
}

/** Forgets the fingerprint, so the next seed imports everything again. Deletes no data. */
export async function clearContentFingerprint(db: Db) {
  await db.$executeRawUnsafe(`COMMENT ON SCHEMA curriculum IS NULL`);
}
