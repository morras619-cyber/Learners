-- CRA5E.3 ROLLBACK for proposed-reviewer-authentication.sql. NOT EXECUTED. Founder approval per
-- use. Run before rollback-skill-identity.sql. Refuses while any review decision is recorded,
-- because dropping the columns would lose who made it.
\set ON_ERROR_STOP on
BEGIN;
DO $$
BEGIN
  IF to_regclass('"curriculum"."learning_skills"') IS NOT NULL
     AND EXISTS (SELECT 1 FROM "curriculum"."learning_skills" WHERE "approvedByLogin" IS NOT NULL) THEN
    RAISE EXCEPTION 'refused: approved learning skills record who approved them. Export them and obtain a separate decision first.';
  END IF;
  IF to_regclass('"curriculum"."objective_numeric_scopes"') IS NOT NULL
     AND EXISTS (SELECT 1 FROM "curriculum"."objective_numeric_scopes" WHERE "reviewedByLogin" IS NOT NULL) THEN
    RAISE EXCEPTION 'refused: numeric scope review decisions exist. Export them and obtain a separate decision first.';
  END IF;
  IF to_regclass('"curriculum"."learning_skill_equivalences"') IS NOT NULL
     AND EXISTS (SELECT 1 FROM "curriculum"."learning_skill_equivalences" WHERE "reviewedByLogin" IS NOT NULL) THEN
    RAISE EXCEPTION 'refused: equivalence review decisions exist. Export them and obtain a separate decision first.';
  END IF;
END $$;
DROP TRIGGER IF EXISTS "learning_skills_approval" ON "curriculum"."learning_skills";
DROP TRIGGER IF EXISTS "objective_numeric_scopes_review" ON "curriculum"."objective_numeric_scopes";
DROP TRIGGER IF EXISTS "learning_skill_equivalences_review" ON "curriculum"."learning_skill_equivalences";
DROP FUNCTION IF EXISTS "curriculum"."verification_review"();
DROP FUNCTION IF EXISTS "curriculum"."learning_skills_approval"();
DROP FUNCTION IF EXISTS "curriculum"."reviewer_role_held"(text);
DROP FUNCTION IF EXISTS "curriculum"."reviewer_group"(text);
ALTER TABLE IF EXISTS "curriculum"."learning_skill_equivalences" DROP COLUMN IF EXISTS "reviewedByLogin";
ALTER TABLE IF EXISTS "curriculum"."objective_numeric_scopes" DROP COLUMN IF EXISTS "reviewedByLogin";
ALTER TABLE IF EXISTS "curriculum"."learning_skills" DROP COLUMN IF EXISTS "approvedByLogin";
COMMIT;
