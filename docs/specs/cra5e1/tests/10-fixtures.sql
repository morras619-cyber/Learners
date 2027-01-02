-- Fixtures on the PRE-migration schema. Fixed ids make the later tests readable.
-- Learner rows follow the production foreign keys: attempts and mastery point at objectives
-- with ON DELETE RESTRICT (checked in 20-migration.sql).
\set ON_ERROR_STOP on

INSERT INTO curriculum.subjects (id, code, name) VALUES ('00000000-0000-4000-8000-000000000001', 'MATH', 'Mathematics');
INSERT INTO curriculum.grades (id, number, name) VALUES ('00000000-0000-4000-8000-000000000002', 4, 'Grade 4');
INSERT INTO curriculum.source_documents (id, title, "versionLabel", year)
  VALUES ('00000000-0000-4000-8000-000000000003', 'Fixture ATP', 'test', 2026);
INSERT INTO curriculum.curriculum_versions (id, name, "isActive")
  VALUES ('00000000-0000-4000-8000-000000000010', '2026 ATP', true),
         ('00000000-0000-4000-8000-000000000011', '2027 TEST', false);
INSERT INTO curriculum.terms (id, "curriculumVersionId", number) VALUES
  ('00000000-0000-4000-8000-000000000020', '00000000-0000-4000-8000-000000000010', 1),
  ('00000000-0000-4000-8000-000000000021', '00000000-0000-4000-8000-000000000011', 1);
INSERT INTO curriculum.topics (id, "curriculumVersionId", "subjectId", "gradeId", "termId", code, kind, title, weeks, hours, "sortOrder", "sourceDocumentId", "sourcePages", "updatedAt")
  VALUES ('00000000-0000-4000-8000-000000000030', '00000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000001',
          '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000020', 'MA-G4-T1-01', 'topic', 'Fractions', 2, 4, 1,
          '00000000-0000-4000-8000-000000000003', '5', now()),
         ('00000000-0000-4000-8000-000000000031', '00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000001',
          '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000021', 'MA-G4-T1-01', 'topic', 'Fractions', 2, 4, 1,
          '00000000-0000-4000-8000-000000000003', '5', now());
-- O1 (2026) and O1B (2027) share a code: two rows, two identities.
INSERT INTO curriculum.objectives (id, "curriculumVersionId", "topicId", code, concept, text, "sortOrder", "sourceDocumentId", "sourcePage", "updatedAt") VALUES
  ('00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000030', 'MA-G4-T1-01-01', 'c', 'Compare fractions.', 1, '00000000-0000-4000-8000-000000000003', 5, now()),
  ('00000000-0000-4000-8000-000000000041', '00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000031', 'MA-G4-T1-01-01', 'c', 'Compare fractions.', 1, '00000000-0000-4000-8000-000000000003', 5, now()),
  ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000030', 'MA-G4-T1-01-02', 'c', 'Order fractions.', 2, '00000000-0000-4000-8000-000000000003', 5, now());
INSERT INTO curriculum.diagnostic_skills (id, "curriculumVersionId", code, "topicId", kind, "gradeLabel", name, description, "childName", "childNameAf", "sortOrder", "updatedAt")
  VALUES ('00000000-0000-4000-8000-000000000050', '00000000-0000-4000-8000-000000000010', 'FR-EQUIV', '00000000-0000-4000-8000-000000000030',
          'target'::curriculum."DiagnosticSkillKind", 'Grade 4', 'Equivalent fractions', 'Fixture', 'Fixture', 'Fixture', 1, now());

-- A second subject (CRA5E.2): a link from this English objective to a maths skill must be refused.
INSERT INTO curriculum.subjects (id, code, name) VALUES ('00000000-0000-4000-8000-000000000004', 'ENGHL', 'English Home Language');
INSERT INTO curriculum.topics (id, "curriculumVersionId", "subjectId", "gradeId", "termId", code, kind, title, weeks, hours, "sortOrder", "sourceDocumentId", "sourcePages", "updatedAt")
  VALUES ('00000000-0000-4000-8000-000000000032', '00000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000004',
          '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000020', 'EN-G4-T1-01', 'topic', 'Reading', 2, 4, 2,
          '00000000-0000-4000-8000-000000000003', '7', now());
INSERT INTO curriculum.objectives (id, "curriculumVersionId", "topicId", code, concept, text, "sortOrder", "sourceDocumentId", "sourcePage", "updatedAt") VALUES
  ('00000000-0000-4000-8000-000000000043', '00000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000032', 'EN-G4-T1-01-01', 'c', 'Compare characters.', 1, '00000000-0000-4000-8000-000000000003', 7, now());

INSERT INTO app.users (id, email, "updatedAt") VALUES ('00000000-0000-4000-8000-000000000060', 'fixture-parent@test.invalid', now());
INSERT INTO app.learner_profiles (id, nickname, "gradeNumber", "avatarKey", "pinHash", "updatedAt")
  VALUES ('00000000-0000-4000-8000-000000000061', 'Fixture', 4, 'lion', 'fixture-hash', now());
INSERT INTO app.practice_sessions (id, "learnerProfileId", "topicId") VALUES
  ('00000000-0000-4000-8000-000000000062', '00000000-0000-4000-8000-000000000061', '00000000-0000-4000-8000-000000000030');
INSERT INTO app.attempts (id, "practiceSessionId", "learnerProfileId", "objectiveId", shown, "answerGiven", "isCorrect", "questionIndex")
  VALUES ('00000000-0000-4000-8000-000000000063', '00000000-0000-4000-8000-000000000062', '00000000-0000-4000-8000-000000000061',
          '00000000-0000-4000-8000-000000000040', '{}'::jsonb, '1/2', true, 1);
INSERT INTO app.mastery ("learnerProfileId", "objectiveId", "updatedAt", "correctCount", "attemptsCount")
  VALUES ('00000000-0000-4000-8000-000000000061', '00000000-0000-4000-8000-000000000040', now(), 1, 1);

-- The "before" digests, to compare after the migration.
CREATE TABLE harness.before AS SELECT * FROM harness.digests();
SELECT count(*) AS fixture_versions FROM curriculum.curriculum_versions;
