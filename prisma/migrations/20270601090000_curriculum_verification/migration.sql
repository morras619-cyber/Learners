-- CRA5E.3 RELEASE CANDIDATE. Not applied to any shared database. Only builds of the integration
-- and main branches may run migrations against the shared database, and only after the founder's
-- database approval (scripts/vercel-build.ts, deploy/database-approval.json).
-- This file is the exact concatenation of these tested stage files, without psql-only lines:
--   docs/specs/cra5e1/proposed-migration.sql, docs/specs/cra5e1/proposed-skill-identity.sql, docs/specs/cra5e1/proposed-reviewer-authentication.sql
-- (guard test: src/curriculum/cra5e1-proposal.test.ts). Prisma runs it as one transaction.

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

-- CRA5E.2 PROPOSED (revision 3): permanent learning skill identity and verified cross-version
-- equivalence. NOT EXECUTED ON ANY SHARED DATABASE. Applies after proposed-migration.sql.
-- Design: docs/specs/cra5e1b-migration-safety-review.md section 5, corrected by
-- docs/specs/cra5e2-execution-readiness.md (founder decisions 3 and 4, 16 December 2026).
--
-- Principles:
--  * A learning skill is curriculum-independent. Its key never changes and it is never deleted.
--  * Version rows (objectives, diagnostic skills) are not identities of learning. They link to a
--    learning skill through an equivalence row that says how they relate and who verified it.
--  * A link is never automatic. Only a verified link is used, and no mastery is copied (D1).
--  * Every link needs the same evidence as a numeric scope: page, repository path, reviewer role.
--  * A skill starts 'proposed'. Curriculum review approves it ('active'); its meaning (subject,
--    title, description) is then frozen. A changed meaning is a new skill; the old one is deprecated.
--  * No two live skills in one subject share a normalised title (catches exact duplicates; a
--    reworded duplicate is caught by the curriculum reviewer's checklist, not by the database).
--  * A link never crosses subjects, and only an approved skill can receive a verified link.

CREATE TYPE "curriculum"."LearningSkillStatus" AS ENUM ('proposed', 'active', 'deprecated');
CREATE TYPE "curriculum"."EquivalenceRelation" AS ENUM ('same_skill', 'narrower', 'broader', 'overlaps');
CREATE TYPE "curriculum"."EquivalenceVerification" AS ENUM ('proposed', 'verified', 'rejected');

CREATE TABLE "curriculum"."learning_skills" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "skillKey" TEXT NOT NULL,
  "subjectCode" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "status" "curriculum"."LearningSkillStatus" NOT NULL DEFAULT 'proposed',
  "successorId" UUID,
  "approvedAt" TIMESTAMP(3),
  "approvedBy" TEXT,
  "reviewEvidence" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "learning_skills_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "learning_skills_key_unique" UNIQUE ("skillKey"),
  -- Stable, dotted, lower-case key, e.g. maths.fractions.equivalence (no grade, no year, no code)
  CONSTRAINT "learning_skills_key_check" CHECK ("skillKey" ~ '^[a-z]+(\.[a-z][a-z_]*)+$'),
  CONSTRAINT "learning_skills_subject_check" CHECK ("subjectCode" ~ '^[A-Z]{2,8}$'),
  CONSTRAINT "learning_skills_text_check" CHECK (length(btrim("title")) > 0 AND length(btrim("description")) > 0),
  CONSTRAINT "learning_skills_successor_fkey" FOREIGN KEY ("successorId")
    REFERENCES "curriculum"."learning_skills"("id") ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT "learning_skills_successor_check" CHECK ("successorId" IS NULL OR "successorId" <> "id"),
  CONSTRAINT "learning_skills_active_check" CHECK ("status" = 'deprecated' OR "successorId" IS NULL),
  -- Curriculum review (founder decision 3): roles, never names (D4).
  CONSTRAINT "learning_skills_approver_check" CHECK ("approvedBy" IS NULL OR "approvedBy" IN ('cra6-reviewer', 'founder')),
  CONSTRAINT "learning_skills_review_evidence_check" CHECK ("reviewEvidence" IS NULL OR ("reviewEvidence" ~ '^(docs|data)/([A-Za-z0-9_-][A-Za-z0-9_.-]*/)*[A-Za-z0-9_-][A-Za-z0-9_.-]*\.[A-Za-z0-9]+$' AND length("reviewEvidence") <= 300)),
  CONSTRAINT "learning_skills_approved_check" CHECK ("status" = 'proposed' OR (
    "approvedAt" IS NOT NULL AND "approvedBy" IS NOT NULL AND "reviewEvidence" IS NOT NULL))
);

-- No duplicate semantic identity by title: one live skill per subject and normalised title.
CREATE UNIQUE INDEX "learning_skills_title_key"
  ON "curriculum"."learning_skills"("subjectCode", lower(regexp_replace(btrim("title"), '\s+', ' ', 'g')))
  WHERE "status" <> 'deprecated';

-- Direction of each relationship (founder decision 4, 16 December 2026).
COMMENT ON TYPE "curriculum"."EquivalenceRelation" IS
  'Read as: <curriculum row> IS <relation> <learning skill>. '
  'same_skill: the row and the skill are the same; a verified link makes the row''s evidence eligible as evidence for the skill (never automatic mastery transfer). '
  'narrower: the row covers only part of the skill; its evidence is partial evidence for the skill. '
  'broader: the row covers more than the skill; its evidence counts only with more specific evidence that this skill was shown. '
  'overlaps: the row and the skill share some content; no mastery is inferred in either direction.';

CREATE TABLE "curriculum"."learning_skill_equivalences" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "learningSkillId" UUID NOT NULL,
  "sourceKind" TEXT NOT NULL,
  "objectiveId" UUID,
  "diagnosticSkillId" UUID,
  "curriculumVersionId" UUID NOT NULL,
  "relation" "curriculum"."EquivalenceRelation" NOT NULL,
  "verification" "curriculum"."EquivalenceVerification" NOT NULL DEFAULT 'proposed',
  "sourceDocumentId" UUID,
  "sourcePage" INTEGER,
  "evidence" TEXT,
  "verifiedAt" TIMESTAMP(3),
  "verifiedBy" TEXT,
  "rejectionReason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "learning_skill_equivalences_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "learning_skill_equivalences_skill_fkey" FOREIGN KEY ("learningSkillId")
    REFERENCES "curriculum"."learning_skills"("id") ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- The source row must be in the version named on this row (composite keys, MATCH SIMPLE).
  CONSTRAINT "learning_skill_equivalences_objective_fkey" FOREIGN KEY ("objectiveId", "curriculumVersionId")
    REFERENCES "curriculum"."objectives"("id", "curriculumVersionId") ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT "learning_skill_equivalences_diagnostic_fkey" FOREIGN KEY ("diagnosticSkillId", "curriculumVersionId")
    REFERENCES "curriculum"."diagnostic_skills"("id", "curriculumVersionId") ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT "learning_skill_equivalences_version_fkey" FOREIGN KEY ("curriculumVersionId")
    REFERENCES "curriculum"."curriculum_versions"("id") ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT "learning_skill_equivalences_source_fkey" FOREIGN KEY ("sourceDocumentId")
    REFERENCES "curriculum"."source_documents"("id") ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Exactly one source, and it matches its kind.
  CONSTRAINT "learning_skill_equivalences_source_check" CHECK (
    num_nonnulls("objectiveId", "diagnosticSkillId") = 1
    AND ("sourceKind" = 'objective') = ("objectiveId" IS NOT NULL)
    AND ("sourceKind" = 'diagnostic_skill') = ("diagnosticSkillId" IS NOT NULL)
    AND "sourceKind" IN ('objective', 'diagnostic_skill')),
  CONSTRAINT "learning_skill_equivalences_page_check" CHECK ("sourcePage" IS NULL OR "sourcePage" > 0),
  CONSTRAINT "learning_skill_equivalences_evidence_check" CHECK ("evidence" IS NULL OR ("evidence" ~ '^(docs|data)/([A-Za-z0-9_-][A-Za-z0-9_.-]*/)*[A-Za-z0-9_-][A-Za-z0-9_.-]*\.[A-Za-z0-9]+$' AND length("evidence") <= 300)),
  CONSTRAINT "learning_skill_equivalences_reviewer_check" CHECK ("verifiedBy" IS NULL OR "verifiedBy" IN ('cra6-reviewer', 'numeric-reviewer', 'founder')),
  CONSTRAINT "learning_skill_equivalences_verified_check" CHECK ("verification" <> 'verified' OR (
    "sourceDocumentId" IS NOT NULL AND "sourcePage" IS NOT NULL AND "evidence" IS NOT NULL
    AND "verifiedAt" IS NOT NULL AND "verifiedBy" IS NOT NULL)),
  CONSTRAINT "learning_skill_equivalences_rejected_check" CHECK ("verification" <> 'rejected' OR length(btrim(coalesce("rejectionReason", ''))) > 0)
);

-- One live link per source row and learning skill (rejected links may be replaced by a new row).
CREATE UNIQUE INDEX "learning_skill_equivalences_objective_live_key"
  ON "curriculum"."learning_skill_equivalences"("objectiveId", "learningSkillId")
  WHERE "objectiveId" IS NOT NULL AND "verification" <> 'rejected';
CREATE UNIQUE INDEX "learning_skill_equivalences_diagnostic_live_key"
  ON "curriculum"."learning_skill_equivalences"("diagnosticSkillId", "learningSkillId")
  WHERE "diagnosticSkillId" IS NOT NULL AND "verification" <> 'rejected';
-- A source row has at most one verified "same skill" home. Cross-version: different rows may share one.
CREATE UNIQUE INDEX "learning_skill_equivalences_objective_home_key"
  ON "curriculum"."learning_skill_equivalences"("objectiveId")
  WHERE "objectiveId" IS NOT NULL AND "relation" = 'same_skill' AND "verification" = 'verified';
CREATE UNIQUE INDEX "learning_skill_equivalences_diagnostic_home_key"
  ON "curriculum"."learning_skill_equivalences"("diagnosticSkillId")
  WHERE "diagnosticSkillId" IS NOT NULL AND "relation" = 'same_skill' AND "verification" = 'verified';
CREATE INDEX "learning_skill_equivalences_skill_idx"
  ON "curriculum"."learning_skill_equivalences"("learningSkillId");

-- Append-only guards for both tables.
CREATE FUNCTION "curriculum"."learning_skills_guard"() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE succ record;
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'learning skills are never deleted; deprecate them with a successor';
  END IF;
  IF NEW."skillKey" IS DISTINCT FROM OLD."skillKey" THEN
    RAISE EXCEPTION 'a learning skill key never changes';
  END IF;
  IF OLD."status" = 'deprecated' AND NEW."status" IS DISTINCT FROM 'deprecated' THEN
    RAISE EXCEPTION 'a deprecated learning skill stays deprecated';
  END IF;
  IF OLD."status" = 'active' AND NEW."status" = 'proposed' THEN
    RAISE EXCEPTION 'an approved learning skill cannot return to proposed';
  END IF;
  -- An approved skill's meaning never changes silently (founder decision 3).
  IF OLD."status" <> 'proposed' AND (
       NEW."subjectCode" IS DISTINCT FROM OLD."subjectCode"
       OR NEW."title" IS DISTINCT FROM OLD."title"
       OR NEW."description" IS DISTINCT FROM OLD."description"
       OR NEW."approvedAt" IS DISTINCT FROM OLD."approvedAt"
       OR NEW."approvedBy" IS DISTINCT FROM OLD."approvedBy"
       OR NEW."reviewEvidence" IS DISTINCT FROM OLD."reviewEvidence") THEN
    RAISE EXCEPTION 'the meaning of an approved learning skill is frozen; create a new skill and deprecate this one';
  END IF;
  IF NEW."successorId" IS NOT NULL AND NEW."successorId" IS DISTINCT FROM OLD."successorId" THEN
    SELECT "status", "subjectCode" INTO succ FROM "curriculum"."learning_skills" WHERE "id" = NEW."successorId";
    IF succ."status" IS DISTINCT FROM 'active' OR succ."subjectCode" IS DISTINCT FROM NEW."subjectCode" THEN
      RAISE EXCEPTION 'a successor must be an approved learning skill in the same subject';
    END IF;
  END IF;
  RETURN NEW;
END $$;

-- Links stay inside one subject, and only an approved skill can receive a verified link.
CREATE FUNCTION "curriculum"."learning_skill_equivalences_check"() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE skill record; row_subject text;
BEGIN
  -- A row that does not name exactly one curriculum row is left to the shape CHECK, which
  -- refuses it with its own name (BEFORE triggers run before CHECK constraints).
  IF (NEW."objectiveId" IS NULL) = (NEW."diagnosticSkillId" IS NULL) THEN RETURN NEW; END IF;
  SELECT "status", "subjectCode" INTO skill FROM "curriculum"."learning_skills" WHERE "id" = NEW."learningSkillId";
  IF NEW."objectiveId" IS NOT NULL THEN
    SELECT s."code" INTO row_subject FROM "curriculum"."objectives" o
      JOIN "curriculum"."topics" t ON t."id" = o."topicId"
      JOIN "curriculum"."subjects" s ON s."id" = t."subjectId" WHERE o."id" = NEW."objectiveId";
  ELSE
    SELECT s."code" INTO row_subject FROM "curriculum"."diagnostic_skills" d
      JOIN "curriculum"."topics" t ON t."id" = d."topicId"
      JOIN "curriculum"."subjects" s ON s."id" = t."subjectId" WHERE d."id" = NEW."diagnosticSkillId";
  END IF;
  IF row_subject IS DISTINCT FROM skill."subjectCode" THEN
    RAISE EXCEPTION 'a learning skill link cannot cross subjects (% row, % skill)', row_subject, skill."subjectCode";
  END IF;
  IF NEW."verification" = 'verified' AND skill."status" IS DISTINCT FROM 'active' THEN
    RAISE EXCEPTION 'only an approved learning skill can receive a verified link';
  END IF;
  RETURN NEW;
END $$;

CREATE FUNCTION "curriculum"."learning_skill_equivalences_guard"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'equivalence links are never deleted; record a rejection instead';
  END IF;
  IF NEW."learningSkillId" IS DISTINCT FROM OLD."learningSkillId"
     OR NEW."sourceKind" IS DISTINCT FROM OLD."sourceKind"
     OR NEW."objectiveId" IS DISTINCT FROM OLD."objectiveId"
     OR NEW."diagnosticSkillId" IS DISTINCT FROM OLD."diagnosticSkillId"
     OR NEW."curriculumVersionId" IS DISTINCT FROM OLD."curriculumVersionId"
     OR NEW."relation" IS DISTINCT FROM OLD."relation" THEN
    RAISE EXCEPTION 'the key of an equivalence link cannot change; add a new row';
  END IF;
  IF OLD."verification" = 'rejected' THEN
    RAISE EXCEPTION 'a rejected equivalence link is final; add a new row';
  END IF;
  IF OLD."verification" = 'verified' THEN
    IF NEW."verification" <> 'rejected' THEN
      RAISE EXCEPTION 'a verified equivalence link can only be rejected';
    END IF;
    IF NEW."sourceDocumentId" IS DISTINCT FROM OLD."sourceDocumentId"
       OR NEW."sourcePage" IS DISTINCT FROM OLD."sourcePage"
       OR NEW."evidence" IS DISTINCT FROM OLD."evidence"
       OR NEW."verifiedAt" IS DISTINCT FROM OLD."verifiedAt"
       OR NEW."verifiedBy" IS DISTINCT FROM OLD."verifiedBy" THEN
      RAISE EXCEPTION 'the evidence of a verified equivalence link is frozen';
    END IF;
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER "learning_skills_guard_update" BEFORE UPDATE OR DELETE ON "curriculum"."learning_skills"
  FOR EACH ROW EXECUTE FUNCTION "curriculum"."learning_skills_guard"();
CREATE TRIGGER "learning_skill_equivalences_guard_update" BEFORE UPDATE OR DELETE ON "curriculum"."learning_skill_equivalences"
  FOR EACH ROW EXECUTE FUNCTION "curriculum"."learning_skill_equivalences_guard"();
CREATE TRIGGER "learning_skill_equivalences_check_write" BEFORE INSERT OR UPDATE ON "curriculum"."learning_skill_equivalences"
  FOR EACH ROW EXECUTE FUNCTION "curriculum"."learning_skill_equivalences_check"();
-- No TRUNCATE triggers: TRUNCATE is withheld by privileges (proposed-roles.sql), as for app.audit_log.

-- CRA5E.3 PROPOSED REVIEWER AUTHENTICATION. NOT EXECUTED ON ANY SHARED DATABASE.
-- Applies after proposed-migration.sql and proposed-skill-identity.sql (same release candidate
-- migration, prisma/migrations/20270601090000_curriculum_verification).
--
-- Founder decision (17 December 2026): only authorised cra6-reviewer and founder identities may
-- approve skill meanings; numeric reviewers may not. A text value is not proof of who acted, so:
--  * Each reviewer role name maps to a database group role:
--      founder          -> learners_founder
--      cra6-reviewer    -> learners_cra6_reviewer
--      numeric-reviewer -> learners_numeric_reviewer
--    (created by proposed-roles.sql; a real login is made a member of exactly one of them).
--  * Approving a learning skill, or verifying a numeric scope or an equivalence link, is refused
--    unless the database role doing it is a member of the group for the reviewer role it names.
--    Rejecting needs membership of any reviewer group.
--  * The login that made the decision (session_user) is recorded by the database itself in
--    approvedByLogin / reviewedByLogin. These columns cannot be written by hand: any value
--    supplied is replaced.
--  * If the groups do not exist (a fresh development database without roles), nobody can approve
--    or verify. That is the safe default.
-- PostgreSQL superusers pass every membership test; the hosted database owner is not a superuser.

ALTER TABLE "curriculum"."learning_skills" ADD COLUMN "approvedByLogin" TEXT;
ALTER TABLE "curriculum"."objective_numeric_scopes" ADD COLUMN "reviewedByLogin" TEXT;
ALTER TABLE "curriculum"."learning_skill_equivalences" ADD COLUMN "reviewedByLogin" TEXT;

-- The database group behind a reviewer role name (NULL for anything else).
CREATE FUNCTION "curriculum"."reviewer_group"(reviewer text) RETURNS name
LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE reviewer
    WHEN 'founder' THEN 'learners_founder'::name
    WHEN 'cra6-reviewer' THEN 'learners_cra6_reviewer'::name
    WHEN 'numeric-reviewer' THEN 'learners_numeric_reviewer'::name
  END
$$;

-- Does the role doing this statement hold the reviewer role it claims?
CREATE FUNCTION "curriculum"."reviewer_role_held"(reviewer text) RETURNS boolean
LANGUAGE plpgsql STABLE AS $$
DECLARE g name := "curriculum"."reviewer_group"(reviewer);
BEGIN
  IF g IS NULL OR NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = g) THEN
    RETURN false;
  END IF;
  RETURN pg_catalog.pg_has_role(current_user, g, 'MEMBER');
END $$;

CREATE FUNCTION "curriculum"."learning_skills_approval"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' OR NEW."status" IS DISTINCT FROM OLD."status" THEN
    IF TG_OP = 'INSERT' AND NEW."status" = 'proposed' THEN
      NEW."approvedByLogin" := NULL;
      RETURN NEW;
    END IF;
    IF TG_OP = 'UPDATE' AND OLD."status" <> 'proposed' THEN
      -- active -> deprecated: a curriculum decision; the approval record stays as it was.
      IF NOT ("curriculum"."reviewer_role_held"('cra6-reviewer') OR "curriculum"."reviewer_role_held"('founder')) THEN
        RAISE EXCEPTION 'deprecating a learning skill needs the authenticated cra6-reviewer or founder database role';
      END IF;
      NEW."approvedByLogin" := OLD."approvedByLogin";
      RETURN NEW;
    END IF;
    -- Approval (proposed -> active or deprecated, or inserted already approved). A missing or
    -- unknown approvedBy is refused by the CHECK constraints, which name themselves; nothing is
    -- recorded here for it.
    IF NEW."approvedBy" IS NULL OR NEW."approvedBy" NOT IN ('cra6-reviewer', 'founder') THEN
      NEW."approvedByLogin" := NULL;
      RETURN NEW;
    END IF;
    IF NOT "curriculum"."reviewer_role_held"(NEW."approvedBy") THEN
      RAISE EXCEPTION 'approving as % needs the authenticated % database role', NEW."approvedBy", "curriculum"."reviewer_group"(NEW."approvedBy");
    END IF;
    NEW."approvedByLogin" := session_user;
    RETURN NEW;
  END IF;
  NEW."approvedByLogin" := OLD."approvedByLogin";
  RETURN NEW;
END $$;

-- Shared by numeric scopes and equivalence links (both have verification, verifiedBy, reviewedByLogin).
CREATE FUNCTION "curriculum"."verification_review"() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE before_v text;
BEGIN
  IF TG_OP = 'UPDATE' THEN before_v := OLD."verification"::text; END IF;
  IF NEW."verification"::text IN ('verified', 'rejected') AND NEW."verification"::text IS DISTINCT FROM before_v THEN
    IF NEW."verification"::text = 'verified' AND "curriculum"."reviewer_group"(NEW."verifiedBy") IS NULL THEN
      -- Missing or unknown verifiedBy: the CHECK constraints refuse the row by name.
      NEW."reviewedByLogin" := NULL;
      RETURN NEW;
    ELSIF NEW."verification"::text = 'verified' THEN
      IF NOT "curriculum"."reviewer_role_held"(NEW."verifiedBy") THEN
        RAISE EXCEPTION 'verifying as % needs the authenticated % database role', coalesce(NEW."verifiedBy", '(none)'),
          coalesce("curriculum"."reviewer_group"(NEW."verifiedBy")::text, 'reviewer');
      END IF;
    ELSIF NOT ("curriculum"."reviewer_role_held"('numeric-reviewer') OR "curriculum"."reviewer_role_held"('cra6-reviewer')
               OR "curriculum"."reviewer_role_held"('founder')) THEN
      RAISE EXCEPTION 'rejecting needs an authenticated reviewer database role';
    END IF;
    NEW."reviewedByLogin" := session_user;
  ELSIF TG_OP = 'INSERT' THEN
    NEW."reviewedByLogin" := NULL;
  ELSE
    NEW."reviewedByLogin" := OLD."reviewedByLogin";
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER "learning_skills_approval" BEFORE INSERT OR UPDATE ON "curriculum"."learning_skills"
  FOR EACH ROW EXECUTE FUNCTION "curriculum"."learning_skills_approval"();
CREATE TRIGGER "objective_numeric_scopes_review" BEFORE INSERT OR UPDATE ON "curriculum"."objective_numeric_scopes"
  FOR EACH ROW EXECUTE FUNCTION "curriculum"."verification_review"();
CREATE TRIGGER "learning_skill_equivalences_review" BEFORE INSERT OR UPDATE ON "curriculum"."learning_skill_equivalences"
  FOR EACH ROW EXECUTE FUNCTION "curriculum"."verification_review"();
