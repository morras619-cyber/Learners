-- CRA5E.1 PROPOSED MIGRATION. NOT EXECUTED. NOT PLACED IN prisma/migrations.
-- Purpose: record curriculum version lifecycle facts and verified numeric scope per objective.
-- Additive only: new enum types, new nullable or defaulted columns, one new table, new indexes.
-- No UPDATE, DELETE, DROP, RENAME, TRUNCATE, or type change on any existing column or row.
-- Existing ids, names, isActive values and every learner table are untouched.
-- Schema names are fixed by the existing init migration: tables live in "curriculum".

-- 1. Lifecycle enum and verification enum (new types only)
CREATE TYPE "curriculum"."CurriculumLifecycle" AS ENUM ('draft', 'in_review', 'approved', 'retired');
CREATE TYPE "curriculum"."NumericVerification" AS ENUM ('unverified', 'verified', 'rejected');

-- 2. Version record facts. All new columns are nullable or defaulted, so existing code that
--    creates a version with only a name keeps working. isActive and name are not changed.
ALTER TABLE "curriculum"."curriculum_versions"
  ADD COLUMN "registryId" TEXT,
  ADD COLUMN "academicYear" INTEGER,
  ADD COLUMN "lifecycleStatus" "curriculum"."CurriculumLifecycle" NOT NULL DEFAULT 'draft',
  ADD COLUMN "isGrandfathered" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "recordHash" TEXT,
  ADD COLUMN "approvedAt" TIMESTAMP(3),
  ADD CONSTRAINT "curriculum_versions_academicYear_check"
    CHECK ("academicYear" IS NULL OR "academicYear" BETWEEN 2000 AND 2100);

CREATE UNIQUE INDEX "curriculum_versions_registryId_key"
  ON "curriculum"."curriculum_versions"("registryId");

-- 3. Objective identity for composite keys (lets a scope row prove it belongs to the same version)
CREATE UNIQUE INDEX "objectives_id_curriculumVersionId_key"
  ON "curriculum"."objectives"("id", "curriculumVersionId");

-- 4. Verified numeric scope: for one objective, which skill, operation and term are permitted
CREATE TABLE "curriculum"."objective_numeric_scopes" (
  "id" UUID NOT NULL,
  "objectiveId" UUID NOT NULL,
  "curriculumVersionId" UUID NOT NULL,
  "numericSkill" TEXT NOT NULL,
  "operation" TEXT,
  "termNumber" INTEGER NOT NULL,
  "verification" "curriculum"."NumericVerification" NOT NULL DEFAULT 'unverified',
  "sourceDocumentId" UUID,
  "sourcePage" INTEGER,
  "evidence" TEXT,
  "verifiedAt" TIMESTAMP(3),
  "verifiedBy" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "objective_numeric_scopes_pkey" PRIMARY KEY ("id"),
  -- The objective must belong to the version named on this row (composite key, no trigger needed)
  CONSTRAINT "objective_numeric_scopes_objective_version_fkey"
    FOREIGN KEY ("objectiveId", "curriculumVersionId")
    REFERENCES "curriculum"."objectives"("id", "curriculumVersionId")
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "objective_numeric_scopes_version_fkey"
    FOREIGN KEY ("curriculumVersionId")
    REFERENCES "curriculum"."curriculum_versions"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "objective_numeric_scopes_source_fkey"
    FOREIGN KEY ("sourceDocumentId")
    REFERENCES "curriculum"."source_documents"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE,
  -- Values must match the numeric registry (NUMERIC_SKILLS); a guard test compares the two lists
  CONSTRAINT "objective_numeric_scopes_skill_check"
    CHECK ("numericSkill" IN ('whole_numbers', 'fractions', 'decimals', 'percentages', 'money', 'notation')),
  CONSTRAINT "objective_numeric_scopes_term_check"
    CHECK ("termNumber" BETWEEN 1 AND 4),
  -- A verified row must say where it was checked and who recorded it (no personal names: a role)
  CONSTRAINT "objective_numeric_scopes_verified_check"
    CHECK ("verification" <> 'verified' OR (
      "sourceDocumentId" IS NOT NULL AND "sourcePage" IS NOT NULL AND "evidence" IS NOT NULL
      AND "verifiedAt" IS NOT NULL AND "verifiedBy" IS NOT NULL))
);

-- One scope per objective, skill, operation and term. COALESCE makes a null operation count as one value.
CREATE UNIQUE INDEX "objective_numeric_scopes_key"
  ON "curriculum"."objective_numeric_scopes"("objectiveId", "numericSkill", COALESCE("operation", ''), "termNumber");

CREATE INDEX "objective_numeric_scopes_version_skill_idx"
  ON "curriculum"."objective_numeric_scopes"("curriculumVersionId", "numericSkill");
