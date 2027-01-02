-- Shared helpers for the CRA5E.1B isolated tests. Runs only against the local test database
-- (checked by run-isolated.sh). Creates schema "harness" (dropped at the end of a run).
\set ON_ERROR_STOP on
DROP SCHEMA IF EXISTS harness CASCADE;
CREATE SCHEMA harness;

-- Digests of every column a migration must not change (old columns only, so they work before
-- and after the migration).
CREATE FUNCTION harness.digests() RETURNS TABLE(t text, d text) LANGUAGE sql AS $$
  SELECT 'curriculum_versions', coalesce(md5(string_agg(concat_ws('|', id, name, "isActive", "createdAt", coalesce(description, '')), E'\n' ORDER BY id)), '')
    FROM curriculum.curriculum_versions
  UNION ALL SELECT 'objectives', coalesce(md5(string_agg(concat_ws('|', id, code, text, "curriculumVersionId", "sourcePage", "topicId"), E'\n' ORDER BY id)), '')
    FROM curriculum.objectives
  UNION ALL SELECT 'topics', coalesce(md5(string_agg(concat_ws('|', id, code, "curriculumVersionId"), E'\n' ORDER BY id)), '')
    FROM curriculum.topics
  UNION ALL SELECT 'diagnostic_skills', coalesce(md5(string_agg(concat_ws('|', id, code, "curriculumVersionId"), E'\n' ORDER BY id)), '')
    FROM curriculum.diagnostic_skills
  UNION ALL SELECT 'attempts', coalesce(md5(string_agg(concat_ws('|', id, "learnerProfileId", "objectiveId", "answerGiven", "isCorrect"), E'\n' ORDER BY id)), '')
    FROM app.attempts
  UNION ALL SELECT 'mastery', coalesce(md5(string_agg(concat_ws('|', "learnerProfileId", "objectiveId", "correctCount", "attemptsCount"), E'\n' ORDER BY 1, 2)), '')
    FROM app.mastery
  UNION ALL SELECT 'learner_profiles', coalesce(md5(string_agg(concat_ws('|', id, nickname, "gradeNumber"), E'\n' ORDER BY id)), '')
    FROM app.learner_profiles
  UNION ALL SELECT 'practice_sessions', coalesce(md5(string_agg(concat_ws('|', id, "topicId"), E'\n' ORDER BY id)), '')
    FROM app.practice_sessions
  UNION ALL SELECT 'users', coalesce(md5(string_agg(concat_ws('|', id, email), E'\n' ORDER BY id)), '')
    FROM app.users;
$$;

-- Asserts that a statement FAILS, and that it fails for the expected reason.
CREATE FUNCTION harness.expect_fail(stmt text, must_contain text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  EXECUTE stmt;
  RAISE EXCEPTION 'NOSUCCESS: statement was accepted but should be refused (wanted "%"): %', must_contain, stmt;
EXCEPTION WHEN OTHERS THEN
  IF SQLERRM LIKE 'NOSUCCESS:%' THEN RAISE EXCEPTION '%', SQLERRM; END IF;
  IF SQLERRM NOT ILIKE '%' || must_contain || '%' THEN
    RAISE EXCEPTION 'refused, but for the wrong reason. wanted "%", got "%"', must_contain, SQLERRM;
  END IF;
  RAISE NOTICE 'ok (refused: %)', must_contain;
END $$;

-- Asserts that a statement SUCCEEDS.
CREATE FUNCTION harness.expect_ok(stmt text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  EXECUTE stmt;
END $$;
