-- CRA5E.2 PROPOSED MIGRATION (revision 3; CRA5E.1B revision 2 plus pre-execution corrections). NOT EXECUTED ON ANY SHARED DATABASE.
-- CRA5E.3: copied unchanged into the release candidate prisma/migrations/20270601090000_curriculum_verification
-- (guard test: src/curriculum/cra5e1-proposal.test.ts). Stage 1 of 2 (D5): this file only adds structure.
-- The backfill is a separate file with its own approval (proposed-backfill.sql).
--
-- Additive only: new enum types, new nullable or defaulted columns, new tables, new indexes,
-- new trigger functions. No UPDATE, DELETE, DROP, RENAME, TRUNCATE or type change on any
-- existing column or row. Existing ids, names, isActive values and learner tables are untouched.
-- Tables live in the "curriculum" schema, as in the init migration.

-- 1. Enum types (new only)
CREATE TYPE "curriculum"."CurriculumLifecycle" AS ENUM ('draft', 'in_review', 'approved', 'retired');
CREATE TYPE "curriculum"."NumericVerification" AS ENUM ('unverified', 'verified', 'rejected');

-- 2. Version record facts. Nullable or defaulted, so code that creates a version with only a name
--    still works. isActive and name are not changed. No CHECK ties isActive to lifecycleStatus
--    yet: the legacy row is active and still draft until its backfill, so such a CHECK would
--    refuse the live row. Activation protection is a separate stage applied AFTER the backfill:
--    proposed-activation-guard.sql (trigger) plus the restricted application role (proposed-roles.sql).
ALTER TABLE "curriculum"."curriculum_versions"
  ADD COLUMN "registryId" TEXT,
  ADD COLUMN "academicYear" INTEGER,
  ADD COLUMN "lifecycleStatus" "curriculum"."CurriculumLifecycle" NOT NULL DEFAULT 'draft',
  ADD COLUMN "isGrandfathered" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "recordHash" TEXT,
  ADD COLUMN "approvedAt" TIMESTAMP(3),
  ADD CONSTRAINT "curriculum_versions_academicYear_check"
    CHECK ("academicYear" IS NULL OR "academicYear" BETWEEN 2000 AND 2100),
  ADD CONSTRAINT "curriculum_versions_registryId_check"
    CHECK ("registryId" IS NULL OR length(btrim("registryId")) > 0),
  ADD CONSTRAINT "curriculum_versions_recordHash_check"
    CHECK ("recordHash" IS NULL OR "recordHash" ~ '^[a-f0-9]{64}$'),
  ADD CONSTRAINT "curriculum_versions_approved_check"
    CHECK ("lifecycleStatus" <> 'approved' OR "approvedAt" IS NOT NULL);

CREATE UNIQUE INDEX "curriculum_versions_registryId_key"
  ON "curriculum"."curriculum_versions"("registryId");

-- 3. Composite keys so a child row can prove it belongs to the same version (no trigger needed).
CREATE UNIQUE INDEX "objectives_id_curriculumVersionId_key"
  ON "curriculum"."objectives"("id", "curriculumVersionId");
CREATE UNIQUE INDEX "diagnostic_skills_id_curriculumVersionId_key"
  ON "curriculum"."diagnostic_skills"("id", "curriculumVersionId");

-- 4. Verified numeric scope: for one objective row, the skill, operation and term it may be used for.
--    Every verification fact is kept, including rejections (rows are never deleted).
CREATE TABLE "curriculum"."objective_numeric_scopes" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "objectiveId" UUID NOT NULL,
  "curriculumVersionId" UUID NOT NULL,
  "numericSkill" TEXT NOT NULL,
  "operation" TEXT NOT NULL,
  "termNumber" INTEGER NOT NULL,
  "verification" "curriculum"."NumericVerification" NOT NULL DEFAULT 'unverified',
  "sourceDocumentId" UUID,
  "sourcePage" INTEGER,
  "evidence" TEXT,
  "verifiedAt" TIMESTAMP(3),
  "verifiedBy" TEXT,
  "rejectionReason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "objective_numeric_scopes_pkey" PRIMARY KEY ("id"),
  -- The objective must belong to the version named on this row. RESTRICT both ways: ids never change.
  CONSTRAINT "objective_numeric_scopes_objective_version_fkey"
    FOREIGN KEY ("objectiveId", "curriculumVersionId")
    REFERENCES "curriculum"."objectives"("id", "curriculumVersionId")
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT "objective_numeric_scopes_version_fkey"
    FOREIGN KEY ("curriculumVersionId")
    REFERENCES "curriculum"."curriculum_versions"("id")
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT "objective_numeric_scopes_source_fkey"
    FOREIGN KEY ("sourceDocumentId")
    REFERENCES "curriculum"."source_documents"("id")
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Must match NUMERIC_SKILLS in src/curriculum/numeric-registry.ts (guard test compares them)
  CONSTRAINT "objective_numeric_scopes_skill_check"
    CHECK ("numericSkill" IN ('whole_numbers', 'fractions', 'decimals', 'percentages', 'money', 'notation')),
  -- A real operation name. NOT NULL: a missing operation can never mean "any operation".
  CONSTRAINT "objective_numeric_scopes_operation_check"
    CHECK (length(btrim("operation")) > 0 AND "operation" = btrim("operation")),
  CONSTRAINT "objective_numeric_scopes_term_check"
    CHECK ("termNumber" BETWEEN 1 AND 4),
  -- Positive page numbers only.
  CONSTRAINT "objective_numeric_scopes_page_check"
    CHECK ("sourcePage" IS NULL OR "sourcePage" > 0),
  -- Evidence is a repository path (docs/... or data/...), never blank.
  CONSTRAINT "objective_numeric_scopes_evidence_check"
    CHECK ("evidence" IS NULL OR ("evidence" ~ '^(docs|data)/([A-Za-z0-9_-][A-Za-z0-9_.-]*/)*[A-Za-z0-9_-][A-Za-z0-9_.-]*\.[A-Za-z0-9]+$'
                                  AND length("evidence") <= 300)),
  -- Reviewer roles only (D4). The list must match REVIEWER_ROLES in numeric-registry.ts.
  CONSTRAINT "objective_numeric_scopes_reviewer_check"
    CHECK ("verifiedBy" IS NULL OR "verifiedBy" IN ('cra6-reviewer', 'numeric-reviewer', 'founder')),
  -- A verified scope carries its full evidence.
  CONSTRAINT "objective_numeric_scopes_verified_check"
    CHECK ("verification" <> 'verified' OR (
      "sourceDocumentId" IS NOT NULL AND "sourcePage" IS NOT NULL AND "evidence" IS NOT NULL
      AND "verifiedAt" IS NOT NULL AND "verifiedBy" IS NOT NULL)),
  -- A rejection says why.
  CONSTRAINT "objective_numeric_scopes_rejected_check"
    CHECK ("verification" <> 'rejected' OR length(btrim(coalesce("rejectionReason", ''))) > 0)
);

-- Item 1 of CRA5E.1B: at most ONE live row (unverified or verified) per objective, skill, operation
-- and term. Rejected rows are excluded, so a corrected row can be added beside the rejected one.
-- The rejected row stays, so the verification history is kept.
CREATE UNIQUE INDEX "objective_numeric_scopes_live_key"
  ON "curriculum"."objective_numeric_scopes"("objectiveId", "numericSkill", "operation", "termNumber")
  WHERE "verification" <> 'rejected';

CREATE INDEX "objective_numeric_scopes_version_skill_idx"
  ON "curriculum"."objective_numeric_scopes"("curriculumVersionId", "numericSkill");

-- Append-only guard. Deleting or truncating scopes is refused; the key never changes; a rejected
-- scope is final; a verified scope's evidence is frozen and it can only be rejected.
CREATE FUNCTION "curriculum"."objective_numeric_scopes_guard"() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'objective_numeric_scopes rows are never deleted; record a rejection instead';
  END IF;
  IF NEW."objectiveId" IS DISTINCT FROM OLD."objectiveId"
     OR NEW."curriculumVersionId" IS DISTINCT FROM OLD."curriculumVersionId"
     OR NEW."numericSkill" IS DISTINCT FROM OLD."numericSkill"
     OR NEW."operation" IS DISTINCT FROM OLD."operation"
     OR NEW."termNumber" IS DISTINCT FROM OLD."termNumber" THEN
    RAISE EXCEPTION 'the key of a numeric scope cannot change; add a new row';
  END IF;
  IF OLD."verification" = 'rejected' THEN
    RAISE EXCEPTION 'a rejected numeric scope is final; add a new row';
  END IF;
  IF OLD."verification" = 'verified' THEN
    IF NEW."verification" <> 'rejected' THEN
      RAISE EXCEPTION 'a verified numeric scope can only be rejected';
    END IF;
    IF NEW."sourceDocumentId" IS DISTINCT FROM OLD."sourceDocumentId"
       OR NEW."sourcePage" IS DISTINCT FROM OLD."sourcePage"
       OR NEW."evidence" IS DISTINCT FROM OLD."evidence"
       OR NEW."verifiedAt" IS DISTINCT FROM OLD."verifiedAt"
       OR NEW."verifiedBy" IS DISTINCT FROM OLD."verifiedBy" THEN
      RAISE EXCEPTION 'the evidence of a verified numeric scope is frozen';
    END IF;
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER "objective_numeric_scopes_guard_update"
  BEFORE UPDATE OR DELETE ON "curriculum"."objective_numeric_scopes"
  FOR EACH ROW EXECUTE FUNCTION "curriculum"."objective_numeric_scopes_guard"();
-- No TRUNCATE trigger (CRA5E.2 correction). As for the existing append-only app.audit_log,
-- TRUNCATE is prevented by privileges: no role except the table owner (the migration role)
-- holds TRUNCATE (proposed-roles.sql). The test helper's TRUNCATE ... CASCADE keeps working.
