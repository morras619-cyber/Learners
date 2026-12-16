-- Tests AFTER proposed-migration.sql. Every refusal must fail for the stated reason.
\set ON_ERROR_STOP on

-- T1. Nothing that existed before has changed (values, not just row counts).
DO $$
DECLARE r record; n int := 0;
BEGIN
  FOR r IN SELECT b.t, b.d AS before_d, a.d AS after_d FROM harness.before b JOIN harness.digests() a USING (t) LOOP
    n := n + 1;
    IF r.before_d IS DISTINCT FROM r.after_d THEN
      RAISE EXCEPTION 'T1 failed: existing data changed in %', r.t;
    END IF;
  END LOOP;
  IF n <> 9 THEN RAISE EXCEPTION 'T1 failed: expected 9 digests, compared %', n; END IF;
  RAISE NOTICE 'T1 ok: 9 existing tables unchanged by the migration';
END $$;

-- T2. The live 2026 row keeps isActive and gets only defaults for the new columns.
DO $$
DECLARE v record;
BEGIN
  SELECT * INTO v FROM curriculum.curriculum_versions WHERE name = '2026 ATP';
  IF NOT v."isActive" OR v."registryId" IS NOT NULL OR v."isGrandfathered"
     OR v."lifecycleStatus" <> 'draft' OR v."recordHash" IS NOT NULL THEN
    RAISE EXCEPTION 'T2 failed: legacy row defaults are wrong';
  END IF;
  RAISE NOTICE 'T2 ok: legacy row active, defaults only';
END $$;

-- Activity on the one-active index (existing behaviour) must still hold.
SELECT harness.expect_fail($s$INSERT INTO curriculum.curriculum_versions (id, name, "isActive") VALUES ('00000000-0000-4000-8000-000000000099', 'Second active', true)$s$, 'curriculum_versions_one_active');

-- Version record facts.
SELECT harness.expect_fail($s$UPDATE curriculum.curriculum_versions SET "lifecycleStatus" = 'approved' WHERE name = '2027 TEST'$s$, 'curriculum_versions_approved_check');
SELECT harness.expect_fail($s$UPDATE curriculum.curriculum_versions SET "recordHash" = 'XYZ' WHERE name = '2027 TEST'$s$, 'curriculum_versions_recordHash_check');
SELECT harness.expect_fail($s$UPDATE curriculum.curriculum_versions SET "academicYear" = 1999 WHERE name = '2027 TEST'$s$, 'curriculum_versions_academicYear_check');
-- A second version may not claim the legacy registry id (unique index).
UPDATE curriculum.curriculum_versions SET "registryId" = 'legacy-2026-atp-db' WHERE name = '2026 ATP';
SELECT harness.expect_fail($s$UPDATE curriculum.curriculum_versions SET "registryId" = 'legacy-2026-atp-db' WHERE name = '2027 TEST'$s$, 'curriculum_versions_registryId_key');
UPDATE curriculum.curriculum_versions SET "registryId" = NULL WHERE name = '2026 ATP';

-- Fixed ids for the scope tests.
\set O1 '''00000000-0000-4000-8000-000000000040'''
\set O1B '''00000000-0000-4000-8000-000000000041'''
\set O2 '''00000000-0000-4000-8000-000000000042'''
\set V26 '''00000000-0000-4000-8000-000000000010'''
\set V27 '''00000000-0000-4000-8000-000000000011'''
\set DOC '''00000000-0000-4000-8000-000000000003'''

-- Insert helper: a valid unverified scope for O1 (2026), fractions/comparing/term 1.
-- T3 (item 1): one live row per key, but a rejected row can be replaced by a new one.
INSERT INTO curriculum.objective_numeric_scopes (id, "objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber")
VALUES ('00000000-0000-4000-8001-000000000001', :O1, :V26, 'fractions', 'comparing', 1);

SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber")
  VALUES ('00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1)$s$,
  'objective_numeric_scopes_live_key');

UPDATE curriculum.objective_numeric_scopes SET verification = 'rejected', "rejectionReason" = 'Page 5 does not state a denominator limit.'
WHERE id = '00000000-0000-4000-8001-000000000001';
SELECT harness.expect_ok($s$INSERT INTO curriculum.objective_numeric_scopes (id, "objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber")
  VALUES ('00000000-0000-4000-8001-000000000002', '00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1)$s$);
DO $$
BEGIN
  IF (SELECT count(*) FROM curriculum.objective_numeric_scopes WHERE "objectiveId" = '00000000-0000-4000-8000-000000000040') <> 2 THEN
    RAISE EXCEPTION 'T3 failed: the rejected row must be kept beside its replacement';
  END IF;
  RAISE NOTICE 'T3 ok: rejected history kept, replacement allowed';
END $$;

-- T4. Invalid shapes (items 5 and 6: null or blank operation, page 0, blank or non-repository evidence, personal names).
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber") VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', NULL, 1)$s$, 'null value in column "operation"');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber") VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', '   ', 1)$s$, 'objective_numeric_scopes_operation_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber") VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'geometry', 'comparing', 1)$s$, 'objective_numeric_scopes_skill_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber") VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 0)$s$, 'objective_numeric_scopes_term_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", "sourcePage") VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, 0)$s$, 'objective_numeric_scopes_page_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", evidence) VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, '   ')$s$, 'objective_numeric_scopes_evidence_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", evidence) VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, 'notes.md')$s$, 'objective_numeric_scopes_evidence_check');
-- Evidence must be a complete repository file path under docs/ or data/ (CRA5E.2), not a prefix.
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", evidence) VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, 'docs/')$s$, 'objective_numeric_scopes_evidence_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", evidence) VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, 'docs/specs/')$s$, 'objective_numeric_scopes_evidence_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", evidence) VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, 'docs/../secret.md')$s$, 'objective_numeric_scopes_evidence_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", evidence) VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, 'docs/specs/notes')$s$, 'objective_numeric_scopes_evidence_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", evidence) VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, 'docs/.hidden/x.md')$s$, 'objective_numeric_scopes_evidence_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", evidence) VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, ' docs/specs/x.md')$s$, 'objective_numeric_scopes_evidence_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", evidence) VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, 'docs//x.md')$s$, 'objective_numeric_scopes_evidence_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", evidence) VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, 'src/curriculum/x.ts')$s$, 'objective_numeric_scopes_evidence_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", evidence) VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, 'docs/specs/x.md/')$s$, 'objective_numeric_scopes_evidence_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", evidence) VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, 'docs/' || repeat('a', 300) || '.md')$s$, 'objective_numeric_scopes_evidence_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", "verifiedBy") VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, 'Jane Example')$s$, 'objective_numeric_scopes_reviewer_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", verification) VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, 'verified')$s$, 'objective_numeric_scopes_verified_check');
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber", verification) VALUES ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', 'fractions', 'comparing', 1, 'rejected')$s$, 'objective_numeric_scopes_rejected_check');

-- T5. Verification path: unverified -> verified with full evidence -> frozen -> rejected is final.
INSERT INTO curriculum.objective_numeric_scopes (id, "objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber")
VALUES ('00000000-0000-4000-8001-000000000003', :O2, :V26, 'fractions', 'ordering', 1);
UPDATE curriculum.objective_numeric_scopes SET verification = 'verified', "sourceDocumentId" = :DOC, "sourcePage" = 5,
  evidence = 'docs/specs/cra5e1/tests/fixture-evidence.md', "verifiedAt" = now(), "verifiedBy" = 'cra6-reviewer'
WHERE id = '00000000-0000-4000-8001-000000000003';
SELECT harness.expect_fail($s$UPDATE curriculum.objective_numeric_scopes SET "sourcePage" = 6 WHERE id = '00000000-0000-4000-8001-000000000003'$s$, 'can only be rejected');
SELECT harness.expect_fail($s$UPDATE curriculum.objective_numeric_scopes SET verification = 'rejected', "rejectionReason" = 'x', "sourcePage" = 6 WHERE id = '00000000-0000-4000-8001-000000000003'$s$, 'is frozen');
SELECT harness.expect_fail($s$UPDATE curriculum.objective_numeric_scopes SET verification = 'unverified' WHERE id = '00000000-0000-4000-8001-000000000003'$s$, 'can only be rejected');
SELECT harness.expect_fail($s$UPDATE curriculum.objective_numeric_scopes SET "numericSkill" = 'decimals' WHERE id = '00000000-0000-4000-8001-000000000003'$s$, 'key of a numeric scope cannot change');
SELECT harness.expect_fail($s$DELETE FROM curriculum.objective_numeric_scopes WHERE id = '00000000-0000-4000-8001-000000000003'$s$, 'never deleted');
-- TRUNCATE is withheld by privileges, not a trigger: tested per role in 50-roles.sql.
UPDATE curriculum.objective_numeric_scopes SET verification = 'rejected', "rejectionReason" = 'Superseded by a checked page.'
WHERE id = '00000000-0000-4000-8001-000000000003';
SELECT harness.expect_fail($s$UPDATE curriculum.objective_numeric_scopes SET verification = 'verified' WHERE id = '00000000-0000-4000-8001-000000000003'$s$, 'rejected numeric scope is final');

-- T6. Composite keys: a scope must belong to the version of its objective (item 3).
SELECT harness.expect_fail($s$INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber") VALUES ('00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000011', 'fractions', 'ordering', 2)$s$, 'objective_numeric_scopes_objective_version_fkey');

-- T7. Deletion protection, as it really is (item 3). An objective is protected by its learner rows
--     (attempts, mastery: RESTRICT) and by its scope rows (RESTRICT). A scope row is protected by a
--     trigger, not by a foreign key. Scope rows on O2 exist (T4 rejected rows, T5), so O2 is protected.
SELECT harness.expect_fail($s$DELETE FROM curriculum.objectives WHERE id = '00000000-0000-4000-8000-000000000040'$s$, 'violates foreign key');
SELECT harness.expect_fail($s$DELETE FROM curriculum.objectives WHERE id = '00000000-0000-4000-8000-000000000042'$s$, 'violates foreign key');
SELECT harness.expect_fail($s$DELETE FROM curriculum.curriculum_versions WHERE id = '00000000-0000-4000-8000-000000000010'$s$, 'violates foreign key');

-- T8. The learner rows and both versions' objectives still exist after the refusals.
DO $$
BEGIN
  IF (SELECT count(*) FROM app.attempts WHERE "objectiveId" = '00000000-0000-4000-8000-000000000040') <> 1
     OR (SELECT count(*) FROM app.mastery WHERE "objectiveId" = '00000000-0000-4000-8000-000000000040') <> 1 THEN
    RAISE EXCEPTION 'T8 failed: learner rows missing';
  END IF;
  RAISE NOTICE 'T8 ok: learner rows survive every refused delete';
END $$;

-- T9. Same code in two versions is two identities (D1), and both can carry a scope independently.
INSERT INTO curriculum.objective_numeric_scopes ("objectiveId", "curriculumVersionId", "numericSkill", operation, "termNumber")
VALUES (:O1B, :V27, 'fractions', 'comparing', 1);
DO $$
BEGIN
  IF (SELECT count(*) FROM curriculum.objectives WHERE code = 'MA-G4-T1-01-01') <> 2 THEN
    RAISE EXCEPTION 'T9 failed: the same code must be two objective rows';
  END IF;
  RAISE NOTICE 'T9 ok: same code, two rows, two scopes';
END $$;
