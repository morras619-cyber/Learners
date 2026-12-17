-- CRA5E.1B ROLLBACK STAGE B (schema). NOT EXECUTED. Destructive. Founder approval required for
-- each use (D5). Run ONLY after rollback-data.sql, and ONLY when no numeric scope exists.
-- It refuses, and changes nothing, if any scope row exists (verified, rejected or unverified)
-- or any version still carries registry facts. Rerunning after success does nothing (IF EXISTS).
\set ON_ERROR_STOP on
BEGIN;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'curriculum_versions_activation_guard') THEN
    RAISE EXCEPTION 'refused: the activation guard still exists. Run rollback-activation-guard.sql first.';
  END IF;
  IF to_regclass('"curriculum"."objective_numeric_scopes"') IS NOT NULL
     AND EXISTS (SELECT 1 FROM "curriculum"."objective_numeric_scopes") THEN
    RAISE EXCEPTION 'refused: numeric scope rows exist. Export them and obtain a separate decision first.';
  END IF;
  IF to_regclass('"curriculum"."learning_skill_equivalences"') IS NOT NULL
     OR to_regclass('"curriculum"."learning_skills"') IS NOT NULL THEN
    RAISE EXCEPTION 'refused: learning skill identity still exists. Run rollback-skill-identity.sql first.';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema = 'curriculum' AND table_name = 'curriculum_versions' AND column_name = 'registryId')
     AND EXISTS (SELECT 1 FROM "curriculum"."curriculum_versions" WHERE "registryId" IS NOT NULL) THEN
    RAISE EXCEPTION 'refused: registry facts are still set. Run rollback-data.sql first.';
  END IF;
END $$;

-- The trigger and its function go with the table, but are dropped explicitly first.
DROP TRIGGER IF EXISTS "objective_numeric_scopes_guard_update" ON "curriculum"."objective_numeric_scopes";
DROP TABLE IF EXISTS "curriculum"."objective_numeric_scopes";
DROP FUNCTION IF EXISTS "curriculum"."objective_numeric_scopes_guard"();

DROP INDEX IF EXISTS "curriculum"."diagnostic_skills_id_curriculumVersionId_key";
DROP INDEX IF EXISTS "curriculum"."objectives_id_curriculumVersionId_key";
DROP INDEX IF EXISTS "curriculum"."curriculum_versions_registryId_key";

ALTER TABLE "curriculum"."curriculum_versions"
  DROP CONSTRAINT IF EXISTS "curriculum_versions_approved_check",
  DROP CONSTRAINT IF EXISTS "curriculum_versions_recordHash_check",
  DROP CONSTRAINT IF EXISTS "curriculum_versions_registryId_check",
  DROP CONSTRAINT IF EXISTS "curriculum_versions_academicYear_check",
  DROP COLUMN IF EXISTS "approvedAt",
  DROP COLUMN IF EXISTS "recordHash",
  DROP COLUMN IF EXISTS "isGrandfathered",
  DROP COLUMN IF EXISTS "lifecycleStatus",
  DROP COLUMN IF EXISTS "academicYear",
  DROP COLUMN IF EXISTS "registryId";

DROP TYPE IF EXISTS "curriculum"."NumericVerification";
DROP TYPE IF EXISTS "curriculum"."CurriculumLifecycle";

COMMIT;
