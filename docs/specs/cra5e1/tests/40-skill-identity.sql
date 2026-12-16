-- Tests AFTER proposed-skill-identity.sql (applied on top of proposed-migration.sql).
\set ON_ERROR_STOP on

-- S1. A learning skill key is stable and curriculum-independent.
SELECT harness.expect_ok($s$INSERT INTO curriculum.learning_skills (id, "skillKey", "subjectCode", title, description)
  VALUES ('00000000-0000-4000-8002-000000000001', 'maths.fractions.comparing', 'MATH', 'Compare fractions', 'Says which of two fractions is bigger.')$s$);
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skills ("skillKey", "subjectCode", title, description) VALUES ('Maths Fractions', 'MATH', 'x', 'x')$s$, 'learning_skills_key_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skills ("skillKey", "subjectCode", title, description) VALUES ('maths.g4.fractions', 'MATH', 'x', 'x')$s$, 'learning_skills_key_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skills ("skillKey", "subjectCode", title, description) VALUES ('maths.fractions.blank', 'MATH', ' ', 'x')$s$, 'learning_skills_text_check');
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET "skillKey" = 'maths.fractions.other' WHERE id = '00000000-0000-4000-8002-000000000001'$s$, 'key never changes');
SELECT harness.expect_fail($s$DELETE FROM curriculum.learning_skills WHERE id = '00000000-0000-4000-8002-000000000001'$s$, 'never deleted');

-- S2. Equivalence links: exactly one source, in the same version, with full evidence.
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation)
  VALUES ('00000000-0000-4000-8002-000000000001', 'objective', NULL, '00000000-0000-4000-8000-000000000010', 'same_skill')$s$, 'learning_skill_equivalences_source_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "diagnosticSkillId", "curriculumVersionId", relation)
  VALUES ('00000000-0000-4000-8002-000000000001', 'objective', '00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000050', '00000000-0000-4000-8000-000000000010', 'same_skill')$s$, 'learning_skill_equivalences_source_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation)
  VALUES ('00000000-0000-4000-8002-000000000001', 'objective', '00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000011', 'same_skill')$s$, 'learning_skill_equivalences_objective_fkey');
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation, verification, "sourceDocumentId", "sourcePage", evidence, "verifiedAt", "verifiedBy")
  VALUES ('00000000-0000-4000-8002-000000000001', 'objective', '00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000010', 'same_skill', 'verified', '00000000-0000-4000-8000-000000000003', 0, 'docs/x.md', now(), 'founder')$s$, 'learning_skill_equivalences_page_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation, verification)
  VALUES ('00000000-0000-4000-8002-000000000001', 'objective', '00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000010', 'same_skill', 'verified')$s$, 'learning_skill_equivalences_verified_check');

-- S3. Cross-version equivalence (D1). Both the 2026 and the 2027 row link to one learning skill.
--     Nothing is copied: learner rows stay on the original row (no automatic transfer).
SELECT harness.expect_ok($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation, verification, "sourceDocumentId", "sourcePage", evidence, "verifiedAt", "verifiedBy")
  VALUES ('00000000-0000-4000-8002-000000000001', 'objective', '00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000010', 'same_skill', 'verified', '00000000-0000-4000-8000-000000000003', 5, 'docs/specs/cra5e1/tests/fixture-evidence.md', now(), 'cra6-reviewer')$s$);
SELECT harness.expect_ok($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation, verification, "sourceDocumentId", "sourcePage", evidence, "verifiedAt", "verifiedBy")
  VALUES ('00000000-0000-4000-8002-000000000001', 'objective', '00000000-0000-4000-8000-000000000041', '00000000-0000-4000-8000-000000000011', 'same_skill', 'verified', '00000000-0000-4000-8000-000000000003', 5, 'docs/specs/cra5e1/tests/fixture-evidence.md', now(), 'cra6-reviewer')$s$);
DO $$
BEGIN
  IF (SELECT count(*) FROM app.mastery) <> 1
     OR EXISTS (SELECT 1 FROM app.mastery WHERE "objectiveId" = '00000000-0000-4000-8000-000000000041') THEN
    RAISE EXCEPTION 'S3 failed: a verified link must not copy or move mastery';
  END IF;
  RAISE NOTICE 'S3 ok: cross-version link created, no mastery transferred';
END $$;
-- Only one verified "same skill" home per source row.
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation, verification, "sourceDocumentId", "sourcePage", evidence, "verifiedAt", "verifiedBy")
  VALUES ('00000000-0000-4000-8002-000000000001', 'objective', '00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000010', 'narrower', 'verified', '00000000-0000-4000-8000-000000000003', 5, 'docs/x.md', now(), 'founder')$s$, 'learning_skill_equivalences_objective_live_key');

-- S4. Learning skills and links are never deleted; deprecation needs no successor and is final.
SELECT harness.expect_fail($s$DELETE FROM curriculum.learning_skill_equivalences$s$, 'never deleted');
UPDATE curriculum.learning_skills SET status = 'deprecated' WHERE id = '00000000-0000-4000-8002-000000000001';
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'active' WHERE id = '00000000-0000-4000-8002-000000000001'$s$, 'stays deprecated');
