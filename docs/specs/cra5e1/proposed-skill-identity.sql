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
