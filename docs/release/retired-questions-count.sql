-- Counts only, reads only: does this database hold any answer to the retired check-up questions? (#117, #149)
-- Paste all of it into the Neon SQL Editor and run it once. It is ONE SELECT: it changes nothing and shows no
-- child, answer or name. Every "must_be_0" column must show 0.
WITH answers AS (
  SELECT i."generatorKey" AS linked, a.shown ->> 'generatorKey' AS saved
  FROM app.attempts a
  LEFT JOIN curriculum.diagnostic_items i ON i.id = a."diagnosticItemId"
  WHERE a."diagnosticItemId" IS NOT NULL OR a."skillId" IS NOT NULL
     OR a.category IS NOT NULL OR a.shown ->> 'generatorKey' IS NOT NULL
), retired AS (
  SELECT ARRAY['simplify', 'mixed-to-improper', 'improper-to-mixed', 'percent-story',
               'percent-missing-whole', 'of-missing-whole'] AS keys,
         '"generatorKey": "(simplify|mixed-to-improper|improper-to-mixed|percent-story|percent-missing-whole|of-missing-whole)"' AS pattern
)
SELECT
  (SELECT count(*) FROM answers) AS checkup_answers_checked,
  (SELECT count(*) FROM answers WHERE linked = ANY (keys)) AS retired_by_link_must_be_0,
  (SELECT count(*) FROM answers WHERE saved = ANY (keys)) AS retired_by_saved_name_must_be_0,
  (SELECT count(*) FROM answers WHERE linked IS NULL AND saved IS NULL) AS cannot_tell_must_be_0,
  (SELECT count(*) FROM answers WHERE linked <> saved) AS names_disagree_must_be_0,
  (SELECT count(*) FROM app.practice_sessions s WHERE s.plan::text ~ pattern) AS retired_in_saved_rounds_must_be_0,
  (SELECT count(*) FROM app.help_tries h WHERE h.shown::text ~ pattern) AS retired_in_help_must_be_0,
  (SELECT count(*) FROM curriculum.diagnostic_items WHERE "generatorKey" = ANY (keys)) AS retired_questions_kept_on_file,
  right(obj_description('curriculum'::regnamespace, 'pg_namespace'), 64) AS content_version,
  now() AS checked_at
FROM retired;
