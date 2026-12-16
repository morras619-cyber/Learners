-- CRA5E.1 PROPOSED BACKFILL. NOT EXECUTED. Run as a separate, idempotent script, after the
-- migration, under the seed lock and preflight (docs/deployment-safety.md S1-S3), never inside it.
-- The script must first read the registry record for the legacy version and compute recordHash
-- from it (canonical JSON, SHA-256). The value below is a placeholder for that computed hash.
-- It must match exactly one row, or it aborts. It touches only that row's new columns.
-- isActive, name, id and every other column are not in the SET list.

UPDATE "curriculum"."curriculum_versions"
SET "registryId" = 'legacy-2026-atp-db',
    "academicYear" = 2026,
    "lifecycleStatus" = 'draft',        -- the registry record's status, read from code, not inferred
    "isGrandfathered" = true,
    "recordHash" = :legacyRecordHash     -- computed from the registry record by the script
WHERE "name" = '2026 ATP'
  AND "registryId" IS NULL;             -- idempotent: a second run changes nothing

-- Expected: exactly 1 row updated. Any other count aborts the script and changes nothing
-- (run inside one transaction).
