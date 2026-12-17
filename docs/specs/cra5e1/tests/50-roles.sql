-- Tests AFTER proposed-roles.sql (founder decision 2). Each block runs AS the restricted role.
\set ON_ERROR_STOP on
GRANT USAGE ON SCHEMA harness TO learners_app, learners_reviewer;

-- ===== learners_app: the everyday application =====
SET ROLE learners_app;
-- It reads the curriculum, including the new verification tables.
SELECT harness.expect_ok($s$SELECT count(*) FROM curriculum.objectives$s$);
SELECT harness.expect_ok($s$SELECT count(*) FROM curriculum.objective_numeric_scopes$s$);
SELECT harness.expect_ok($s$SELECT count(*) FROM curriculum.learning_skill_equivalences$s$);
-- It cannot create or change verification records, skills or links.
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber") VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'decimals', 'comparing', 3)$s$, 'permission denied');
SELECT harness.expect_fail($s$UPDATE curriculum.objective_numeric_scopes SET "rejectionReason" = 'x'$s$, 'permission denied');
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skills ("skillKey", "subjectCode", title, description) VALUES ('maths.app.attempt', 'MATH', 'App attempt', 'x')$s$, 'permission denied');
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skill_equivalences SET "rejectionReason" = 'x'$s$, 'permission denied');
-- It cannot activate a curriculum or change version facts (activation protection, layer 1).
SELECT harness.expect_fail($s$UPDATE curriculum.curriculum_versions SET "isActive" = true WHERE name = '2027 TEST'$s$, 'permission denied');
SELECT harness.expect_fail($s$UPDATE curriculum.curriculum_versions SET "lifecycleStatus" = 'approved', "approvedAt" = now() WHERE name = '2027 TEST'$s$, 'permission denied');
SELECT harness.expect_fail($s$UPDATE curriculum.curriculum_versions SET "isGrandfathered" = true$s$, 'permission denied');
SELECT harness.expect_fail($s$INSERT INTO curriculum.curriculum_versions (id, name, "isActive") VALUES ('00000000-0000-4000-8000-000000000098', 'App version', false)$s$, 'permission denied');
-- It cannot bypass the safeguards: no trigger switch-off, no replica mode, no TRUNCATE, no DDL.
SELECT harness.expect_fail($s$ALTER TABLE curriculum.objective_numeric_scopes DISABLE TRIGGER ALL$s$, 'must be owner');
SELECT harness.expect_fail($s$ALTER TABLE app.audit_log DISABLE TRIGGER ALL$s$, 'must be owner');
SELECT harness.expect_fail($s$SET session_replication_role = replica$s$, 'permission denied');
SELECT harness.expect_fail($s$TRUNCATE curriculum.objective_numeric_scopes$s$, 'permission denied');
SELECT harness.expect_fail($s$TRUNCATE app.attempts$s$, 'permission denied');
SELECT harness.expect_fail($s$DROP TABLE curriculum.learning_skill_equivalences$s$, 'must be owner');
SELECT harness.expect_fail($s$ALTER TABLE curriculum.objective_numeric_scopes DROP CONSTRAINT objective_numeric_scopes_evidence_check$s$, 'must be owner');
SELECT harness.expect_fail($s$CREATE TABLE curriculum.app_made (id int)$s$, 'permission denied');
SELECT harness.expect_fail($s$CREATE TABLE app.app_made (id int)$s$, 'permission denied');
-- Curriculum content is read-only except the admin review status columns.
SELECT harness.expect_fail($s$UPDATE curriculum.objectives SET text = 'Changed.' WHERE id = '00000000-0000-4000-8000-000000000042'$s$, 'permission denied');
SELECT harness.expect_fail($s$DELETE FROM curriculum.objectives WHERE id = '00000000-0000-4000-8000-000000000042'$s$, 'permission denied');
SELECT harness.expect_ok($s$UPDATE curriculum.objectives SET status = 'in_review', "reviewedAt" = now(), "updatedAt" = now() WHERE id = '00000000-0000-4000-8000-000000000042'$s$);
-- What the Practice Centre does every day still works: a session, an answer, mastery, an audit row.
SELECT harness.expect_ok($s$INSERT INTO app.practice_sessions (id, "learnerProfileId", "topicId") VALUES ('00000000-0000-4000-8004-000000000001', '00000000-0000-4000-8000-000000000061', '00000000-0000-4000-8000-000000000030')$s$);
SELECT harness.expect_ok($s$INSERT INTO app.attempts (id, "practiceSessionId", "learnerProfileId", "objectiveId", shown, "answerGiven", "isCorrect", "questionIndex") VALUES ('00000000-0000-4000-8004-000000000002', '00000000-0000-4000-8004-000000000001', '00000000-0000-4000-8000-000000000061', '00000000-0000-4000-8000-000000000042', '{}'::jsonb, '3/4', false, 1)$s$);
SELECT harness.expect_ok($s$UPDATE app.mastery SET "attemptsCount" = "attemptsCount" + 1, "updatedAt" = now() WHERE "learnerProfileId" = '00000000-0000-4000-8000-000000000061'$s$);
SELECT harness.expect_ok($s$INSERT INTO app.audit_log (id, "actorType", action) VALUES (gen_random_uuid(), 'system', 'cra5e2.role_test')$s$);
SELECT harness.expect_fail($s$UPDATE app.audit_log SET action = 'changed'$s$, 'append-only');
-- A parent's delete request still removes learner rows.
SELECT harness.expect_ok($s$DELETE FROM app.attempts WHERE id = '00000000-0000-4000-8004-000000000002'$s$);
SELECT harness.expect_ok($s$DELETE FROM app.practice_sessions WHERE id = '00000000-0000-4000-8004-000000000001'$s$);
RESET ROLE;

-- ===== learners_reviewer: verification tooling =====
SET ROLE learners_reviewer;
SELECT harness.expect_ok($s$INSERT INTO curriculum.objective_numeric_scopes (id, "objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber") VALUES ('00000000-0000-4000-8004-000000000010', '00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'decimals', 'comparing', 3)$s$);
-- Holding learners_reviewer alone is not enough to verify (CRA5E.3): it needs the identity group.
SELECT harness.expect_fail($s$UPDATE curriculum.objective_numeric_scopes SET verification = 'verified', "sourceDocumentId" = '00000000-0000-4000-8000-000000000003', "sourcePage" = 5, evidence = 'docs/specs/cra5e1/tests/fixture-evidence.md', "verifiedAt" = now(), "verifiedBy" = 'numeric-reviewer' WHERE id = '00000000-0000-4000-8004-000000000010'$s$, 'needs the authenticated learners_numeric_reviewer database role');
RESET ROLE;
SET ROLE learners_numeric_reviewer;
SELECT harness.expect_ok($s$UPDATE curriculum.objective_numeric_scopes SET verification = 'verified', "sourceDocumentId" = '00000000-0000-4000-8000-000000000003', "sourcePage" = 5, evidence = 'docs/specs/cra5e1/tests/fixture-evidence.md', "verifiedAt" = now(), "verifiedBy" = 'numeric-reviewer' WHERE id = '00000000-0000-4000-8004-000000000010'$s$);
RESET ROLE;
SET ROLE learners_reviewer;
-- The guards still apply to the reviewer.
SELECT harness.expect_fail($s$UPDATE curriculum.objective_numeric_scopes SET "sourcePage" = 6 WHERE id = '00000000-0000-4000-8004-000000000010'$s$, 'can only be rejected');
SELECT harness.expect_fail($s$DELETE FROM curriculum.objective_numeric_scopes WHERE id = '00000000-0000-4000-8004-000000000010'$s$, 'permission denied');
SELECT harness.expect_fail($s$TRUNCATE curriculum.objective_numeric_scopes$s$, 'permission denied');
SELECT harness.expect_fail($s$ALTER TABLE curriculum.objective_numeric_scopes DISABLE TRIGGER objective_numeric_scopes_guard_update$s$, 'must be owner');
SELECT harness.expect_fail($s$SET session_replication_role = replica$s$, 'permission denied');
-- The reviewer cannot activate a curriculum or touch learner data.
SELECT harness.expect_fail($s$UPDATE curriculum.curriculum_versions SET "isActive" = true WHERE name = '2027 TEST'$s$, 'permission denied');
SELECT harness.expect_fail($s$SELECT count(*) FROM app.attempts$s$, 'permission denied');
SELECT harness.expect_fail($s$UPDATE curriculum.objectives SET status = 'approved' WHERE id = '00000000-0000-4000-8000-000000000042'$s$, 'permission denied');
RESET ROLE;

REVOKE USAGE ON SCHEMA harness FROM learners_app, learners_reviewer;
DO $$ BEGIN RAISE NOTICE 'R ok: role checks complete'; END $$;
