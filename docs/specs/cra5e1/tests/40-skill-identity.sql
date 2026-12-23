-- Tests AFTER proposed-skill-identity.sql (applied on top of proposed-migration.sql).
-- Founder decisions 3 and 4 (16 December 2026): curriculum review before approval, no duplicate
-- or silently changed meaning, no cross-subject links, and the four relations.
\set ON_ERROR_STOP on

-- S1. Key shape: stable, dotted, letters and underscores; never changes; never deleted.
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skills ("skillKey", "subjectCode", title, description) VALUES ('Maths Fractions', 'MATH', 'x', 'x')$s$, 'learning_skills_key_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skills ("skillKey", "subjectCode", title, description) VALUES ('maths.g4.fractions', 'MATH', 'x', 'x')$s$, 'learning_skills_key_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skills ("skillKey", "subjectCode", title, description) VALUES ('maths.fractions.blank', 'MATH', ' ', 'x')$s$, 'learning_skills_text_check');
-- A new skill starts proposed.
INSERT INTO curriculum.learning_skills (id, "skillKey", "subjectCode", title, description)
  VALUES ('00000000-0000-4000-8002-000000000001', 'maths.fractions.comparing', 'MATH', 'Compare fractions', 'Says which of two fractions is bigger.');
DO $$ BEGIN
  IF (SELECT status FROM curriculum.learning_skills WHERE id = '00000000-0000-4000-8002-000000000001') <> 'proposed' THEN
    RAISE EXCEPTION 'S1 failed: a new skill must start proposed'; END IF;
  RAISE NOTICE 'S1 ok: new skills start proposed'; END $$;
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET "skillKey" = 'maths.fractions.other' WHERE id = '00000000-0000-4000-8002-000000000001'$s$, 'key never changes');
SELECT harness.expect_fail($s$DELETE FROM curriculum.learning_skills WHERE id = '00000000-0000-4000-8002-000000000001'$s$, 'never deleted');

-- S2. Approval needs curriculum review: a reviewer role (not a name, not the numeric reviewer),
--     a date and a complete repository evidence path.
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'active' WHERE id = '00000000-0000-4000-8002-000000000001'$s$, 'learning_skills_approved_check');
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'active', "approvedAt" = now(), "approvedBy" = 'numeric-reviewer', "reviewEvidence" = 'docs/specs/cra5e1/tests/fixture-evidence.md' WHERE id = '00000000-0000-4000-8002-000000000001'$s$, 'learning_skills_approver_check');
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'active', "approvedAt" = now(), "approvedBy" = 'Jane Example', "reviewEvidence" = 'docs/specs/cra5e1/tests/fixture-evidence.md' WHERE id = '00000000-0000-4000-8002-000000000001'$s$, 'learning_skills_approver_check');
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'active', "approvedAt" = now(), "approvedBy" = 'cra6-reviewer', "reviewEvidence" = 'docs/' WHERE id = '00000000-0000-4000-8002-000000000001'$s$, 'learning_skills_review_evidence_check');
UPDATE curriculum.learning_skills SET status = 'active', "approvedAt" = now(), "approvedBy" = 'cra6-reviewer',
  "reviewEvidence" = 'docs/specs/cra5e1/tests/fixture-evidence.md' WHERE id = '00000000-0000-4000-8002-000000000001';

-- S3. An approved skill's meaning is frozen (subject, title, description, approval record).
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET title = 'Compare and order fractions' WHERE id = '00000000-0000-4000-8002-000000000001'$s$, 'meaning of an approved learning skill is frozen');
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET description = 'Something else.' WHERE id = '00000000-0000-4000-8002-000000000001'$s$, 'meaning of an approved learning skill is frozen');
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET "subjectCode" = 'ENGHL' WHERE id = '00000000-0000-4000-8002-000000000001'$s$, 'meaning of an approved learning skill is frozen');
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'proposed' WHERE id = '00000000-0000-4000-8002-000000000001'$s$, 'cannot return to proposed');

-- S4. No duplicate semantic identity by title within a subject (case and spacing ignored).
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skills ("skillKey", "subjectCode", title, description) VALUES ('maths.fractions.compare', 'MATH', '  compare   FRACTIONS ', 'Duplicate.')$s$, 'learning_skills_title_key');
SELECT harness.expect_ok($s$INSERT INTO curriculum.learning_skills ("skillKey", "subjectCode", title, description) VALUES ('english.reading.compare_characters', 'ENGHL', 'Compare characters', 'Says how two characters differ.')$s$);

-- S5. Link shape: exactly one source, in the version named on the link, full evidence when verified.
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation)
  VALUES ('00000000-0000-4000-8002-000000000001', 'objective', NULL, '00000000-0000-4000-8000-000000000010', 'same_skill')$s$, 'learning_skill_equivalences_source_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation)
  VALUES ('00000000-0000-4000-8002-000000000001', 'objective', '00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000011', 'same_skill')$s$, 'learning_skill_equivalences_objective_fkey');
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation, verification)
  VALUES ('00000000-0000-4000-8002-000000000001', 'objective', '00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000010', 'same_skill', 'verified')$s$, 'learning_skill_equivalences_verified_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation, evidence)
  VALUES ('00000000-0000-4000-8002-000000000001', 'objective', '00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000010', 'same_skill', 'docs/specs/')$s$, 'learning_skill_equivalences_evidence_check');

-- S6. No cross-subject link, verified or not.
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation)
  VALUES ('00000000-0000-4000-8002-000000000001', 'objective', '00000000-0000-4000-8000-000000000043', '00000000-0000-4000-8000-000000000010', 'overlaps')$s$, 'cannot cross subjects');
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "diagnosticSkillId", "curriculumVersionId", relation)
  SELECT id, 'diagnostic_skill', '00000000-0000-4000-8000-000000000050', '00000000-0000-4000-8000-000000000010', 'narrower'
  FROM curriculum.learning_skills WHERE "skillKey" = 'english.reading.compare_characters'$s$, 'cannot cross subjects');

-- S7. Only an approved skill can receive a verified link; a proposed link to a proposed skill is fine.
INSERT INTO curriculum.learning_skills (id, "skillKey", "subjectCode", title, description)
  VALUES ('00000000-0000-4000-8002-000000000002', 'maths.fractions.ordering', 'MATH', 'Order fractions', 'Puts fractions in order of size.');
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation, verification, "sourceDocumentId", "sourcePage", evidence, "verifiedAt", "verifiedBy")
  VALUES ('00000000-0000-4000-8002-000000000002', 'objective', '00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'same_skill', 'verified', '00000000-0000-4000-8000-000000000003', 5, 'docs/specs/cra5e1/tests/fixture-evidence.md', now(), 'cra6-reviewer')$s$, 'only an approved learning skill');
SELECT harness.expect_ok($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation)
  VALUES ('00000000-0000-4000-8002-000000000002', 'objective', '00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'same_skill')$s$);

-- S8. Cross-version equivalence (D1): the 2026 and 2027 rows both link to one skill. Nothing is
--     copied: learner rows stay on the original row (same_skill = evidence eligibility, not transfer).
INSERT INTO curriculum.learning_skill_equivalences (id, "learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation, verification, "sourceDocumentId", "sourcePage", evidence, "verifiedAt", "verifiedBy")
  VALUES ('00000000-0000-4000-8003-000000000001', '00000000-0000-4000-8002-000000000001', 'objective', '00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000010', 'same_skill', 'verified', '00000000-0000-4000-8000-000000000003', 5, 'docs/specs/cra5e1/tests/fixture-evidence.md', now(), 'cra6-reviewer'),
         ('00000000-0000-4000-8003-000000000002', '00000000-0000-4000-8002-000000000001', 'objective', '00000000-0000-4000-8000-000000000041', '00000000-0000-4000-8000-000000000011', 'same_skill', 'verified', '00000000-0000-4000-8000-000000000003', 5, 'docs/specs/cra5e1/tests/fixture-evidence.md', now(), 'cra6-reviewer');
DO $$ BEGIN
  IF (SELECT count(*) FROM app.mastery) <> 1
     OR EXISTS (SELECT 1 FROM app.mastery WHERE "objectiveId" = '00000000-0000-4000-8000-000000000041') THEN
    RAISE EXCEPTION 'S8 failed: a verified link must not copy or move mastery'; END IF;
  RAISE NOTICE 'S8 ok: cross-version link created, no mastery transferred'; END $$;
-- One verified home per row; the relation of a link never changes silently.
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skill_equivalences ("learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation, verification, "sourceDocumentId", "sourcePage", evidence, "verifiedAt", "verifiedBy")
  VALUES ('00000000-0000-4000-8002-000000000001', 'objective', '00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000010', 'narrower', 'verified', '00000000-0000-4000-8000-000000000003', 5, 'docs/specs/cra5e1/tests/fixture-evidence.md', now(), 'founder')$s$, 'learning_skill_equivalences_objective_live_key');
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skill_equivalences SET relation = 'broader' WHERE id = '00000000-0000-4000-8003-000000000001'$s$, 'key of an equivalence link cannot change');
SELECT harness.expect_fail($s$DELETE FROM curriculum.learning_skill_equivalences$s$, 'never deleted');

-- S9. The relation directions are written into the database (founder decision 4).
DO $$ DECLARE c text; BEGIN
  c := obj_description('"curriculum"."EquivalenceRelation"'::regtype, 'pg_type');
  IF c NOT LIKE '%<curriculum row> IS <relation> <learning skill>%' OR c NOT LIKE '%never automatic mastery transfer%'
     OR c NOT LIKE '%partial evidence%' OR c NOT LIKE '%more specific evidence%' OR c NOT LIKE '%no mastery is inferred%' THEN
    RAISE EXCEPTION 'S9 failed: relation directions are not documented on the type'; END IF;
  RAISE NOTICE 'S9 ok: relation directions documented on the type'; END $$;

-- S10. Deprecation: the successor must be approved and in the same subject; deprecation is final.
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'deprecated', "successorId" = '00000000-0000-4000-8002-000000000002' WHERE id = '00000000-0000-4000-8002-000000000001'$s$, 'successor must be an approved learning skill');
UPDATE curriculum.learning_skills SET status = 'active', "approvedAt" = now(), "approvedBy" = 'founder',
  "reviewEvidence" = 'docs/specs/cra5e1/tests/fixture-evidence.md' WHERE id = '00000000-0000-4000-8002-000000000002';
UPDATE curriculum.learning_skills SET status = 'deprecated', "successorId" = '00000000-0000-4000-8002-000000000002'
  WHERE id = '00000000-0000-4000-8002-000000000001';
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'active' WHERE id = '00000000-0000-4000-8002-000000000001'$s$, 'stays deprecated');
