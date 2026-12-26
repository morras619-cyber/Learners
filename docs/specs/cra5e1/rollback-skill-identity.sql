-- CRA5E.1B ROLLBACK for proposed-skill-identity.sql. NOT EXECUTED. Destructive: founder approval
-- per use. Refuses while any learning skill or equivalence link exists.
\set ON_ERROR_STOP on
BEGIN;
DO $$
BEGIN
  IF to_regprocedure('"curriculum"."reviewer_role_held"(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'refused: reviewer authentication still exists. Run rollback-reviewer-authentication.sql first.';
  END IF;
  IF to_regclass('"curriculum"."learning_skill_equivalences"') IS NOT NULL
     AND EXISTS (SELECT 1 FROM "curriculum"."learning_skill_equivalences") THEN
    RAISE EXCEPTION 'refused: equivalence links exist. Export them and obtain a separate decision first.';
  END IF;
  IF to_regclass('"curriculum"."learning_skills"') IS NOT NULL
     AND EXISTS (SELECT 1 FROM "curriculum"."learning_skills") THEN
    RAISE EXCEPTION 'refused: learning skills exist. Export them and obtain a separate decision first.';
  END IF;
END $$;
DROP TRIGGER IF EXISTS "learning_skill_equivalences_guard_update" ON "curriculum"."learning_skill_equivalences";
DROP TRIGGER IF EXISTS "learning_skill_equivalences_check_write" ON "curriculum"."learning_skill_equivalences";
DROP TRIGGER IF EXISTS "learning_skills_guard_update" ON "curriculum"."learning_skills";
DROP TABLE IF EXISTS "curriculum"."learning_skill_equivalences";
DROP TABLE IF EXISTS "curriculum"."learning_skills";
DROP FUNCTION IF EXISTS "curriculum"."learning_skill_equivalences_guard"();
DROP FUNCTION IF EXISTS "curriculum"."learning_skill_equivalences_check"();
DROP FUNCTION IF EXISTS "curriculum"."learning_skills_guard"();
DROP TYPE IF EXISTS "curriculum"."EquivalenceVerification";
DROP TYPE IF EXISTS "curriculum"."EquivalenceRelation";
DROP TYPE IF EXISTS "curriculum"."LearningSkillStatus";
COMMIT;
