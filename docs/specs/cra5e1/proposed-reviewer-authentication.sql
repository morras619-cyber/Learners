-- CRA5E.3 PROPOSED REVIEWER AUTHENTICATION. NOT EXECUTED ON ANY SHARED DATABASE.
-- Applies after proposed-migration.sql and proposed-skill-identity.sql (same release candidate
-- migration, prisma/migrations/20270601090000_curriculum_verification).
--
-- Founder decision (17 December 2026): only authorised cra6-reviewer and founder identities may
-- approve skill meanings; numeric reviewers may not. A text value is not proof of who acted, so:
--  * Each reviewer role name maps to a database group role:
--      founder          -> learners_founder
--      cra6-reviewer    -> learners_cra6_reviewer
--      numeric-reviewer -> learners_numeric_reviewer
--    (created by proposed-roles.sql; a real login is made a member of exactly one of them).
--  * Approving a learning skill, or verifying a numeric scope or an equivalence link, is refused
--    unless the database role doing it is a member of the group for the reviewer role it names.
--    Rejecting needs membership of any reviewer group.
--  * The login that made the decision (session_user) is recorded by the database itself in
--    approvedByLogin / reviewedByLogin. These columns cannot be written by hand: any value
--    supplied is replaced.
--  * If the groups do not exist (a fresh development database without roles), nobody can approve
--    or verify. That is the safe default.
-- PostgreSQL superusers pass every membership test; the hosted database owner is not a superuser.

ALTER TABLE "curriculum"."learning_skills" ADD COLUMN "approvedByLogin" TEXT;
ALTER TABLE "curriculum"."objective_numeric_scopes" ADD COLUMN "reviewedByLogin" TEXT;
ALTER TABLE "curriculum"."learning_skill_equivalences" ADD COLUMN "reviewedByLogin" TEXT;

-- The database group behind a reviewer role name (NULL for anything else).
CREATE FUNCTION "curriculum"."reviewer_group"(reviewer text) RETURNS name
LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE reviewer
    WHEN 'founder' THEN 'learners_founder'::name
    WHEN 'cra6-reviewer' THEN 'learners_cra6_reviewer'::name
    WHEN 'numeric-reviewer' THEN 'learners_numeric_reviewer'::name
  END
$$;

-- Does the role doing this statement hold the reviewer role it claims?
CREATE FUNCTION "curriculum"."reviewer_role_held"(reviewer text) RETURNS boolean
LANGUAGE plpgsql STABLE AS $$
DECLARE g name := "curriculum"."reviewer_group"(reviewer);
BEGIN
  IF g IS NULL OR NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = g) THEN
    RETURN false;
  END IF;
  RETURN pg_catalog.pg_has_role(current_user, g, 'MEMBER');
END $$;

CREATE FUNCTION "curriculum"."learning_skills_approval"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' OR NEW."status" IS DISTINCT FROM OLD."status" THEN
    IF TG_OP = 'INSERT' AND NEW."status" = 'proposed' THEN
      NEW."approvedByLogin" := NULL;
      RETURN NEW;
    END IF;
    IF TG_OP = 'UPDATE' AND OLD."status" <> 'proposed' THEN
      -- active -> deprecated: a curriculum decision; the approval record stays as it was.
      IF NOT ("curriculum"."reviewer_role_held"('cra6-reviewer') OR "curriculum"."reviewer_role_held"('founder')) THEN
        RAISE EXCEPTION 'deprecating a learning skill needs the authenticated cra6-reviewer or founder database role';
      END IF;
      NEW."approvedByLogin" := OLD."approvedByLogin";
      RETURN NEW;
    END IF;
    -- Approval (proposed -> active or deprecated, or inserted already approved). A missing or
    -- unknown approvedBy is refused by the CHECK constraints, which name themselves; nothing is
    -- recorded here for it.
    IF NEW."approvedBy" IS NULL OR NEW."approvedBy" NOT IN ('cra6-reviewer', 'founder') THEN
      NEW."approvedByLogin" := NULL;
      RETURN NEW;
    END IF;
    IF NOT "curriculum"."reviewer_role_held"(NEW."approvedBy") THEN
      RAISE EXCEPTION 'approving as % needs the authenticated % database role', NEW."approvedBy", "curriculum"."reviewer_group"(NEW."approvedBy");
    END IF;
    NEW."approvedByLogin" := session_user;
    RETURN NEW;
  END IF;
  NEW."approvedByLogin" := OLD."approvedByLogin";
  RETURN NEW;
END $$;

-- Shared by numeric scopes and equivalence links (both have verification, verifiedBy, reviewedByLogin).
CREATE FUNCTION "curriculum"."verification_review"() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE before_v text;
BEGIN
  IF TG_OP = 'UPDATE' THEN before_v := OLD."verification"::text; END IF;
  IF NEW."verification"::text IN ('verified', 'rejected') AND NEW."verification"::text IS DISTINCT FROM before_v THEN
    IF NEW."verification"::text = 'verified' AND "curriculum"."reviewer_group"(NEW."verifiedBy") IS NULL THEN
      -- Missing or unknown verifiedBy: the CHECK constraints refuse the row by name.
      NEW."reviewedByLogin" := NULL;
      RETURN NEW;
    ELSIF NEW."verification"::text = 'verified' THEN
      IF NOT "curriculum"."reviewer_role_held"(NEW."verifiedBy") THEN
        RAISE EXCEPTION 'verifying as % needs the authenticated % database role', coalesce(NEW."verifiedBy", '(none)'),
          coalesce("curriculum"."reviewer_group"(NEW."verifiedBy")::text, 'reviewer');
      END IF;
    ELSIF NOT ("curriculum"."reviewer_role_held"('numeric-reviewer') OR "curriculum"."reviewer_role_held"('cra6-reviewer')
               OR "curriculum"."reviewer_role_held"('founder')) THEN
      RAISE EXCEPTION 'rejecting needs an authenticated reviewer database role';
    END IF;
    NEW."reviewedByLogin" := session_user;
  ELSIF TG_OP = 'INSERT' THEN
    NEW."reviewedByLogin" := NULL;
  ELSE
    NEW."reviewedByLogin" := OLD."reviewedByLogin";
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER "learning_skills_approval" BEFORE INSERT OR UPDATE ON "curriculum"."learning_skills"
  FOR EACH ROW EXECUTE FUNCTION "curriculum"."learning_skills_approval"();
CREATE TRIGGER "objective_numeric_scopes_review" BEFORE INSERT OR UPDATE ON "curriculum"."objective_numeric_scopes"
  FOR EACH ROW EXECUTE FUNCTION "curriculum"."verification_review"();
CREATE TRIGGER "learning_skill_equivalences_review" BEFORE INSERT OR UPDATE ON "curriculum"."learning_skill_equivalences"
  FOR EACH ROW EXECUTE FUNCTION "curriculum"."verification_review"();
