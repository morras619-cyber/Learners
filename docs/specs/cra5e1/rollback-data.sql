-- CRA5E.1B ROLLBACK STAGE C (data only). NOT EXECUTED. Reverses the backfill and nothing else.
-- Safe and reversible: the backfill can be run again. No learner, question, objective or scope
-- row is touched. Atomic and idempotent, like the backfill. Usage:
--   psql -v ON_ERROR_STOP=1 -v legacy_hash=<64 lowercase hex> -v expected_versions=<row count> -f rollback-data.sql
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
SELECT count(*) FROM (SELECT 1 FROM "curriculum"."curriculum_versions" FOR UPDATE) AS locked;

DO $$
DECLARE
  h text := current_setting('cra5e1.legacy_hash');
  expected int := current_setting('cra5e1.expected_versions')::int;
  total int;
  changed int;
  legacy_id uuid;
BEGIN
  SELECT count(*) INTO total FROM "curriculum"."curriculum_versions";
  IF total <> expected THEN
    RAISE EXCEPTION 'precondition: expected % version rows, found %', expected, total;
  END IF;
  -- Refuse to undo anything that is not exactly the backfill we recorded.
  IF EXISTS (SELECT 1 FROM "curriculum"."curriculum_versions"
             WHERE "registryId" IS NOT NULL
               AND NOT ("registryId" = 'legacy-2026-atp-db' AND "recordHash" = h AND "name" = '2026 ATP')) THEN
    RAISE EXCEPTION 'precondition: a version carries registry facts other than the recorded backfill';
  END IF;
  -- If the approval status has moved on, a separate decision is needed first.
  IF EXISTS (SELECT 1 FROM "curriculum"."curriculum_versions"
             WHERE "registryId" = 'legacy-2026-atp-db' AND "lifecycleStatus" <> 'draft') THEN
    RAISE EXCEPTION 'precondition: the legacy lifecycle status is not draft; a separate decision is required';
  END IF;

  SELECT "id" INTO legacy_id FROM "curriculum"."curriculum_versions" WHERE "registryId" = 'legacy-2026-atp-db';

  UPDATE "curriculum"."curriculum_versions"
  SET "registryId" = NULL, "academicYear" = NULL, "lifecycleStatus" = 'draft',
      "isGrandfathered" = false, "recordHash" = NULL
  WHERE "registryId" = 'legacy-2026-atp-db';
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed NOT IN (0, 1) THEN
    RAISE EXCEPTION 'row count: expected 0 or 1 rows reverted, got %', changed;
  END IF;

  IF changed = 1 THEN
    INSERT INTO "app"."audit_log" ("id", "actorType", "action", "targetType", "targetId", "metadata", "createdAt")
    VALUES (gen_random_uuid(), 'system', 'curriculum.backfill_reverted', 'curriculum_version', legacy_id,
            jsonb_build_object('recordHash', h, 'rowsChanged', changed), CURRENT_TIMESTAMP);
  END IF;

  IF (SELECT count(*) FROM "curriculum"."curriculum_versions") <> expected THEN
    RAISE EXCEPTION 'post-check: version row count changed';
  END IF;
END $$;

COMMIT;
