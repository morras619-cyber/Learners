-- CRA5E.1 PROPOSED ROLLBACK. NOT EXECUTED.
-- Stage C (data, safe, reversible): undo the backfill only.
UPDATE "curriculum"."curriculum_versions"
SET "registryId" = NULL, "academicYear" = NULL, "lifecycleStatus" = 'draft',
    "isGrandfathered" = false, "recordHash" = NULL
WHERE "registryId" = 'legacy-2026-atp-db';

-- Stage B (schema, founder approval only, and only when no code reads the new objects):
-- first confirm no verified scope exists, because this deletes that data.
-- SELECT count(*) FROM "curriculum"."objective_numeric_scopes" WHERE "verification" = 'verified';  -- must be 0
DROP TABLE "curriculum"."objective_numeric_scopes";
DROP INDEX "curriculum"."objectives_id_curriculumVersionId_key";
DROP INDEX "curriculum"."curriculum_versions_registryId_key";
ALTER TABLE "curriculum"."curriculum_versions"
  DROP CONSTRAINT "curriculum_versions_academicYear_check",
  DROP COLUMN "registryId", DROP COLUMN "academicYear", DROP COLUMN "lifecycleStatus",
  DROP COLUMN "isGrandfathered", DROP COLUMN "recordHash", DROP COLUMN "approvedAt";
DROP TYPE "curriculum"."NumericVerification";
DROP TYPE "curriculum"."CurriculumLifecycle";
