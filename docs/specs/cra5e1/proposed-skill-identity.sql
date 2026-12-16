-- CRA5E.1B PROPOSED: permanent learning skill identity and verified cross-version equivalence.
-- NOT EXECUTED ON ANY SHARED DATABASE. Applies after proposed-migration.sql. Design: see
-- docs/specs/cra5e1b-migration-safety-review.md section 8.
--
-- Principles:
--  * A learning skill is curriculum-independent. Its key never changes and it is never deleted.
--  * Version rows (objectives, diagnostic skills) are not identities of learning. They link to a
--    learning skill through an equivalence row that says how they relate and who verified it.
--  * A link is never automatic. Only a verified link is used, and no mastery is copied (D1).
--  * Every link needs the same evidence as a numeric scope: page, repository path, reviewer role.

CREATE TYPE "curriculum"."LearningSkillStatus" AS ENUM ('active', 'deprecated');
CREATE TYPE "curriculum"."EquivalenceRelation" AS ENUM ('same_skill', 'narrower', 'broader', 'overlaps');
CREATE TYPE "curriculum"."EquivalenceVerification" AS ENUM ('proposed', 'verified', 'rejected');

CREATE TABLE "curriculum"."learning_skills" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "skillKey" TEXT NOT NULL,
  "subjectCode" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "status" "curriculum"."LearningSkillStatus" NOT NULL DEFAULT 'active',
  "successorId" UUID,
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
  CONSTRAINT "learning_skills_active_check" CHECK ("status" = 'deprecated' OR "successorId" IS NULL)
);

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
  CONSTRAINT "learning_skill_equivalences_evidence_check" CHECK ("evidence" IS NULL OR "evidence" ~ '^(docs|data)/\S'),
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
BEGIN
  IF TG_OP IN ('DELETE', 'TRUNCATE') THEN
    RAISE EXCEPTION 'learning skills are never deleted; deprecate them with a successor';
  END IF;
  IF NEW."skillKey" IS DISTINCT FROM OLD."skillKey" THEN
    RAISE EXCEPTION 'a learning skill key never changes';
  END IF;
  IF OLD."status" = 'deprecated' AND NEW."status" IS DISTINCT FROM 'deprecated' THEN
    RAISE EXCEPTION 'a deprecated learning skill stays deprecated';
  END IF;
  RETURN NEW;
END $$;

CREATE FUNCTION "curriculum"."learning_skill_equivalences_guard"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP IN ('DELETE', 'TRUNCATE') THEN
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
CREATE TRIGGER "learning_skills_guard_truncate" BEFORE TRUNCATE ON "curriculum"."learning_skills"
  FOR EACH STATEMENT EXECUTE FUNCTION "curriculum"."learning_skills_guard"();
CREATE TRIGGER "learning_skill_equivalences_guard_update" BEFORE UPDATE OR DELETE ON "curriculum"."learning_skill_equivalences"
  FOR EACH ROW EXECUTE FUNCTION "curriculum"."learning_skill_equivalences_guard"();
CREATE TRIGGER "learning_skill_equivalences_guard_truncate" BEFORE TRUNCATE ON "curriculum"."learning_skill_equivalences"
  FOR EACH STATEMENT EXECUTE FUNCTION "curriculum"."learning_skill_equivalences_guard"();
