-- CRA5E.1B PROPOSED BACKFILL (revision 2). NOT EXECUTED. Stage 2 of 2 (D5), separate approval.
-- Run only after proposed-migration.sql has been applied and verified.
--
-- Usage (psql, one session):
--   psql -v ON_ERROR_STOP=1 -v legacy_hash=<64 lowercase hex> -v expected_versions=<row count> \
--        -f proposed-backfill.sql
--
-- Guarantees:
--  * Atomic: one transaction. Any failed check raises an error and the whole thing rolls back.
--  * Preconditions enforced before any write: exact row count, exactly one "2026 ATP", it is the
--    only active version, the hash is well formed, and the row is not already backfilled with
--    different facts (drift).
--  * Concurrency: all version rows are locked FOR UPDATE for the duration.
--  * Idempotent: a second run finds the facts already in place, changes nothing and writes no
--    second audit entry.
--  * Row-count validation: exactly 0 or 1 row changed, and the total number of version rows is
--    unchanged. The name, id, isActive and createdAt of every version are never written.
--  * Audit: one app.audit_log row (actorType 'system') when, and only when, the backfill changed data.

\set ON_ERROR_STOP on
\if :{?legacy_hash}
\else
DO $$ BEGIN RAISE EXCEPTION 'refused: legacy_hash is not set'; END $$;
\endif
\if :{?expected_versions}
\else
DO $$ BEGIN RAISE EXCEPTION 'refused: expected_versions is not set'; END $$;
\endif

BEGIN;

SELECT set_config('cra5e1.legacy_hash', :'legacy_hash', true);
SELECT set_config('cra5e1.expected_versions', :'expected_versions', true);

-- Lock every version row for the rest of the transaction (the table is small).
SELECT count(*) FROM (SELECT 1 FROM "curriculum"."curriculum_versions" FOR UPDATE) AS locked;

DO $$
DECLARE
  h text := current_setting('cra5e1.legacy_hash');
  expected int := current_setting('cra5e1.expected_versions')::int;
  total int;
  named int;
  active int;
  legacy_named record;
BEGIN
  IF h !~ '^[a-f0-9]{64}$' THEN
    RAISE EXCEPTION 'precondition: legacy_hash must be 64 lowercase hex characters';
  END IF;
  SELECT count(*) INTO total FROM "curriculum"."curriculum_versions";
  IF total <> expected THEN
    RAISE EXCEPTION 'precondition: expected % version rows, found %', expected, total;
  END IF;
  SELECT count(*) INTO named FROM "curriculum"."curriculum_versions" WHERE "name" = '2026 ATP';
  IF named <> 1 THEN
    RAISE EXCEPTION 'precondition: expected exactly one "2026 ATP" row, found %', named;
  END IF;
  SELECT count(*) INTO active FROM "curriculum"."curriculum_versions" WHERE "isActive";
  SELECT * INTO legacy_named FROM "curriculum"."curriculum_versions" WHERE "name" = '2026 ATP';
  IF active <> 1 OR NOT legacy_named."isActive" THEN
    RAISE EXCEPTION 'precondition: "2026 ATP" must be the one active version (active count %)', active;
  END IF;
  IF legacy_named."registryId" IS NOT NULL THEN
    IF legacy_named."registryId" <> 'legacy-2026-atp-db' OR legacy_named."recordHash" IS DISTINCT FROM h THEN
      RAISE EXCEPTION 'drift: the 2026 row already carries different registry facts; stop and investigate';
    END IF;
  END IF;
  IF EXISTS (SELECT 1 FROM "curriculum"."curriculum_versions"
             WHERE "registryId" = 'legacy-2026-atp-db' AND "name" <> '2026 ATP') THEN
    RAISE EXCEPTION 'precondition: another version already claims the legacy registry id';
  END IF;
END $$;

-- The write. Only the new columns, only the 2026 row, only while they are still unset.
DO $$
DECLARE
  h text := current_setting('cra5e1.legacy_hash');
  expected int := current_setting('cra5e1.expected_versions')::int;
  changed int;
  total int;
  legacy_id uuid;
BEGIN
  UPDATE "curriculum"."curriculum_versions"
  SET "registryId" = 'legacy-2026-atp-db',
      "academicYear" = 2026,
      "lifecycleStatus" = 'draft',      -- the registry record's status, read from code (decision D3)
      "isGrandfathered" = true,
      "recordHash" = h
  WHERE "name" = '2026 ATP' AND "registryId" IS NULL;
  GET DIAGNOSTICS changed = ROW_COUNT;

  IF changed NOT IN (0, 1) THEN
    RAISE EXCEPTION 'row count: expected 0 or 1 rows changed, got %', changed;
  END IF;

  SELECT count(*) INTO total FROM "curriculum"."curriculum_versions";
  IF total <> expected THEN
    RAISE EXCEPTION 'row count: version rows changed from % to %', expected, total;
  END IF;

  IF changed = 1 THEN
    SELECT "id" INTO legacy_id FROM "curriculum"."curriculum_versions" WHERE "name" = '2026 ATP';
    INSERT INTO "app"."audit_log" ("id", "actorType", "action", "targetType", "targetId", "metadata", "createdAt")
    VALUES (
      gen_random_uuid(), 'system', 'curriculum.backfill', 'curriculum_version', legacy_id,
      jsonb_build_object('registryId', 'legacy-2026-atp-db', 'recordHash', h, 'rowsChanged', changed,
                         'versionRows', total),
      CURRENT_TIMESTAMP);
  END IF;

  -- Post-check: the facts are in place, and the live state did not move.
  IF NOT EXISTS (
    SELECT 1 FROM "curriculum"."curriculum_versions"
    WHERE "name" = '2026 ATP' AND "isActive" AND "isGrandfathered"
      AND "registryId" = 'legacy-2026-atp-db' AND "recordHash" = h AND "lifecycleStatus" = 'draft'
      AND "academicYear" = 2026) THEN
    RAISE EXCEPTION 'post-check failed: the legacy facts are not as expected';
  END IF;
END $$;

COMMIT;
