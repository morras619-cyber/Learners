-- Tests AFTER proposed-reviewer-authentication.sql and proposed-roles.sql (CRA5E.3, founder
-- decision 17 December 2026): approval is enforced by authenticated database roles, not by the
-- text in approvedBy / verifiedBy. Throwaway roles stand in for real reviewer logins; SET ROLE
-- makes each statement run with only that role's rights.
\set ON_ERROR_STOP on
DROP ROLE IF EXISTS t70_plain, t70_numeric, t70_cra6, t70_founder;
CREATE ROLE t70_plain NOLOGIN IN ROLE learners_reviewer;
CREATE ROLE t70_numeric NOLOGIN IN ROLE learners_numeric_reviewer;
CREATE ROLE t70_cra6 NOLOGIN IN ROLE learners_cra6_reviewer;
CREATE ROLE t70_founder NOLOGIN IN ROLE learners_founder;
GRANT USAGE ON SCHEMA harness TO learners_app, learners_reviewer;

-- R1. Holding only learners_reviewer: may propose a skill, may not approve it under any name.
SET ROLE t70_plain;
SELECT harness.expect_ok($s$INSERT INTO curriculum.learning_skills (id, "skillKey", "subjectCode", title, description, "approvedByLogin") VALUES ('00000000-0000-4000-8007-000000000001', 'maths.rseventy.place_value', 'MATH', 'R70 place value', 'Names the value of a digit.', 'forged-login')$s$);
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'active', "approvedAt" = now(), "approvedBy" = 'cra6-reviewer', "reviewEvidence" = 'docs/specs/cra5e1/tests/fixture-evidence.md' WHERE id = '00000000-0000-4000-8007-000000000001'$s$, 'needs the authenticated learners_cra6_reviewer database role');
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'active', "approvedAt" = now(), "approvedBy" = 'founder', "reviewEvidence" = 'docs/specs/cra5e1/tests/fixture-evidence.md' WHERE id = '00000000-0000-4000-8007-000000000001'$s$, 'needs the authenticated learners_founder database role');
RESET ROLE;
DO $$ BEGIN
  IF (SELECT "approvedByLogin" FROM curriculum.learning_skills WHERE id = '00000000-0000-4000-8007-000000000001') IS NOT NULL THEN
    RAISE EXCEPTION 'R1 failed: a supplied approvedByLogin was stored'; END IF;
  RAISE NOTICE 'R1 ok: a supplied approvedByLogin is discarded'; END $$;

-- R2. A numeric reviewer may not approve a skill meaning, under its own name or another.
SET ROLE t70_numeric;
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'active', "approvedAt" = now(), "approvedBy" = 'numeric-reviewer', "reviewEvidence" = 'docs/specs/cra5e1/tests/fixture-evidence.md' WHERE id = '00000000-0000-4000-8007-000000000001'$s$, 'learning_skills_approver_check');
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'active', "approvedAt" = now(), "approvedBy" = 'cra6-reviewer', "reviewEvidence" = 'docs/specs/cra5e1/tests/fixture-evidence.md' WHERE id = '00000000-0000-4000-8007-000000000001'$s$, 'needs the authenticated learners_cra6_reviewer database role');
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'active', "approvedAt" = now(), "approvedBy" = 'founder', "reviewEvidence" = 'docs/specs/cra5e1/tests/fixture-evidence.md' WHERE id = '00000000-0000-4000-8007-000000000001'$s$, 'needs the authenticated learners_founder database role');
-- Nor insert a skill that is already approved.
SELECT harness.expect_fail($s$INSERT INTO curriculum.learning_skills ("skillKey", "subjectCode", title, description, status, "approvedAt", "approvedBy", "reviewEvidence") VALUES ('maths.rseventy.sneaky', 'MATH', 'R70 sneaky', 'x', 'active', now(), 'cra6-reviewer', 'docs/specs/cra5e1/tests/fixture-evidence.md')$s$, 'needs the authenticated learners_cra6_reviewer database role');
RESET ROLE;

-- R3. A CRA6 reviewer may not approve as the founder, but may approve as cra6-reviewer; the
--     database records the login that did it.
SET ROLE t70_cra6;
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'active', "approvedAt" = now(), "approvedBy" = 'founder', "reviewEvidence" = 'docs/specs/cra5e1/tests/fixture-evidence.md' WHERE id = '00000000-0000-4000-8007-000000000001'$s$, 'needs the authenticated learners_founder database role');
SELECT harness.expect_ok($s$UPDATE curriculum.learning_skills SET status = 'active', "approvedAt" = now(), "approvedBy" = 'cra6-reviewer', "reviewEvidence" = 'docs/specs/cra5e1/tests/fixture-evidence.md', "approvedByLogin" = 'forged-login' WHERE id = '00000000-0000-4000-8007-000000000001'$s$);
RESET ROLE;
DO $$ BEGIN
  IF (SELECT "approvedByLogin" FROM curriculum.learning_skills WHERE id = '00000000-0000-4000-8007-000000000001') IS DISTINCT FROM session_user::text THEN
    RAISE EXCEPTION 'R3 failed: approvedByLogin is not the authenticated login'; END IF;
  RAISE NOTICE 'R3 ok: approval recorded with the authenticated login, not the supplied text'; END $$;
-- The recorded login cannot be rewritten afterwards, even by the owner.
UPDATE curriculum.learning_skills SET "approvedByLogin" = 'rewritten' WHERE id = '00000000-0000-4000-8007-000000000001';
DO $$ BEGIN
  IF (SELECT "approvedByLogin" FROM curriculum.learning_skills WHERE id = '00000000-0000-4000-8007-000000000001') = 'rewritten' THEN
    RAISE EXCEPTION 'R3 failed: approvedByLogin was rewritten'; END IF;
  RAISE NOTICE 'R3 ok: the recorded login cannot be rewritten'; END $$;

-- R4. The founder approves as founder.
SET ROLE t70_founder;
SELECT harness.expect_ok($s$INSERT INTO curriculum.learning_skills (id, "skillKey", "subjectCode", title, description) VALUES ('00000000-0000-4000-8007-000000000002', 'maths.rseventy.rounding', 'MATH', 'R70 rounding', 'Rounds to the nearest ten.')$s$);
SELECT harness.expect_ok($s$UPDATE curriculum.learning_skills SET status = 'active', "approvedAt" = now(), "approvedBy" = 'founder', "reviewEvidence" = 'docs/specs/cra5e1/tests/fixture-evidence.md' WHERE id = '00000000-0000-4000-8007-000000000002'$s$);
RESET ROLE;

-- R5. Deprecating an approved skill is a curriculum decision: not for numeric or plain reviewers.
SET ROLE t70_numeric;
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'deprecated' WHERE id = '00000000-0000-4000-8007-000000000002'$s$, 'deprecating a learning skill needs');
RESET ROLE;
SET ROLE t70_plain;
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'deprecated' WHERE id = '00000000-0000-4000-8007-000000000002'$s$, 'deprecating a learning skill needs');
RESET ROLE;

-- R6. Numeric scopes: verifying needs the role named in verifiedBy; rejecting needs any reviewer role.
SET ROLE t70_plain;
SELECT harness.expect_ok($s$INSERT INTO curriculum.objective_numeric_scopes (id, "objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", "reviewedByLogin") VALUES ('00000000-0000-4000-8007-000000000010', '00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'decimals', 'r70_ordering', 3, 'forged-login')$s$);
SELECT harness.expect_ok($s$INSERT INTO curriculum.objective_numeric_scopes (id, "objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber") VALUES ('00000000-0000-4000-8007-000000000011', '00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'decimals', 'r70_rounding', 3)$s$);
SELECT harness.expect_fail($s$UPDATE curriculum.objective_numeric_scopes SET verification = 'verified', "sourceDocumentId" = '00000000-0000-4000-8000-000000000003', "sourcePage" = 5, evidence = 'docs/specs/cra5e1/tests/fixture-evidence.md', "verifiedAt" = now(), "verifiedBy" = 'numeric-reviewer' WHERE id = '00000000-0000-4000-8007-000000000010'$s$, 'needs the authenticated learners_numeric_reviewer database role');
SELECT harness.expect_fail($s$UPDATE curriculum.objective_numeric_scopes SET verification = 'rejected', "rejectionReason" = 'wrong term' WHERE id = '00000000-0000-4000-8007-000000000011'$s$, 'rejecting needs an authenticated reviewer database role');
RESET ROLE;
SET ROLE t70_cra6;
SELECT harness.expect_fail($s$UPDATE curriculum.objective_numeric_scopes SET verification = 'verified', "sourceDocumentId" = '00000000-0000-4000-8000-000000000003', "sourcePage" = 5, evidence = 'docs/specs/cra5e1/tests/fixture-evidence.md', "verifiedAt" = now(), "verifiedBy" = 'numeric-reviewer' WHERE id = '00000000-0000-4000-8007-000000000010'$s$, 'needs the authenticated learners_numeric_reviewer database role');
RESET ROLE;
SET ROLE t70_numeric;
SELECT harness.expect_ok($s$UPDATE curriculum.objective_numeric_scopes SET verification = 'verified', "sourceDocumentId" = '00000000-0000-4000-8000-000000000003', "sourcePage" = 5, evidence = 'docs/specs/cra5e1/tests/fixture-evidence.md', "verifiedAt" = now(), "verifiedBy" = 'numeric-reviewer' WHERE id = '00000000-0000-4000-8007-000000000010'$s$);
SELECT harness.expect_ok($s$UPDATE curriculum.objective_numeric_scopes SET verification = 'rejected', "rejectionReason" = 'wrong term' WHERE id = '00000000-0000-4000-8007-000000000011'$s$);
RESET ROLE;
DO $$ BEGIN
  IF (SELECT count(*) FROM curriculum.objective_numeric_scopes
      WHERE id IN ('00000000-0000-4000-8007-000000000010', '00000000-0000-4000-8007-000000000011')
        AND "reviewedByLogin" = session_user::text) <> 2 THEN
    RAISE EXCEPTION 'R6 failed: review decisions are not recorded with the authenticated login'; END IF;
  RAISE NOTICE 'R6 ok: scope decisions recorded with the authenticated login'; END $$;

-- R7. Equivalence links: the same rule.
SET ROLE t70_plain;
SELECT harness.expect_ok($s$INSERT INTO curriculum.learning_skill_equivalences (id, "learningSkillId", "sourceKind", "objectiveId", "curriculumVersionId", relation) VALUES ('00000000-0000-4000-8007-000000000020', '00000000-0000-4000-8007-000000000002', 'objective', '00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'narrower')$s$);
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skill_equivalences SET verification = 'verified', "sourceDocumentId" = '00000000-0000-4000-8000-000000000003', "sourcePage" = 5, evidence = 'docs/specs/cra5e1/tests/fixture-evidence.md', "verifiedAt" = now(), "verifiedBy" = 'cra6-reviewer' WHERE id = '00000000-0000-4000-8007-000000000020'$s$, 'needs the authenticated learners_cra6_reviewer database role');
RESET ROLE;
SET ROLE t70_numeric;
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skill_equivalences SET verification = 'verified', "sourceDocumentId" = '00000000-0000-4000-8000-000000000003', "sourcePage" = 5, evidence = 'docs/specs/cra5e1/tests/fixture-evidence.md', "verifiedAt" = now(), "verifiedBy" = 'founder' WHERE id = '00000000-0000-4000-8007-000000000020'$s$, 'needs the authenticated learners_founder database role');
SELECT harness.expect_ok($s$UPDATE curriculum.learning_skill_equivalences SET verification = 'verified', "sourceDocumentId" = '00000000-0000-4000-8000-000000000003', "sourcePage" = 5, evidence = 'docs/specs/cra5e1/tests/fixture-evidence.md', "verifiedAt" = now(), "verifiedBy" = 'numeric-reviewer' WHERE id = '00000000-0000-4000-8007-000000000020'$s$);
RESET ROLE;

-- R8. The website's role can do none of this.
SET ROLE learners_app;
SELECT harness.expect_fail($s$UPDATE curriculum.learning_skills SET status = 'deprecated' WHERE id = '00000000-0000-4000-8007-000000000002'$s$, 'permission denied');
RESET ROLE;

-- Clean up the throwaway roles (they own nothing).
REVOKE USAGE ON SCHEMA harness FROM learners_app, learners_reviewer;
DROP ROLE t70_plain, t70_numeric, t70_cra6, t70_founder;
DO $$ BEGIN RAISE NOTICE 'R0 ok: throwaway reviewer roles removed'; END $$;
