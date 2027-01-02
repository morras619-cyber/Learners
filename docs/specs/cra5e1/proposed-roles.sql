-- CRA5E.2 PROPOSED DATABASE ROLES (founder decision 2, 16 December 2026). NOT EXECUTED ON ANY
-- SHARED DATABASE. Run once, as the database owner (the migration credential), after
-- proposed-migration.sql and proposed-skill-identity.sql. Creates GROUP roles only (NOLOGIN):
-- the real logins and their passwords are created at execution time and never stored here.
--
-- Three kinds of credential:
--   1. Migration credential = the existing database owner. Owns every table, runs migrations,
--      the backfill, seeds and imports at build time. The only role that can ALTER, DROP,
--      TRUNCATE or disable triggers. Never used by the running website.
--   2. learners_app = the everyday application. Reads the curriculum; reads and writes learner
--      and parent data in the app schema; may change only the review status of topics,
--      objectives and questions (the admin review screen). It cannot touch curriculum_versions,
--      numeric scopes, learning skills or equivalence links except to read them, cannot
--      TRUNCATE, cannot disable triggers (not an owner), cannot set session_replication_role
--      (superuser only), and cannot create objects.
--   3. learners_reviewer = verification tooling (CRA6). Reads the curriculum; may INSERT and
--      UPDATE numeric scopes, learning skills and equivalence links. The guard triggers still
--      decide which updates are allowed. No DELETE, no TRUNCATE, not an owner.
--      Holding learners_reviewer alone lets a login PROPOSE records, never approve or verify them.
--   4. Reviewer identity groups (CRA5E.3, founder decision 17 December 2026), each a member of
--      learners_reviewer: learners_founder, learners_cra6_reviewer, learners_numeric_reviewer.
--      The approval triggers (proposed-reviewer-authentication.sql) accept "approvedBy = founder"
--      only from a member of learners_founder, and so on. Skill meanings: founder or cra6-reviewer
--      only. A real reviewer login is a member of exactly one identity group.
\set ON_ERROR_STOP on
BEGIN;

-- Created only if missing (safe to repeat); an existing role with powers it must not have is refused.
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT * FROM (VALUES
      ('learners_app', NULL::text, false), ('learners_reviewer', NULL, false),
      ('learners_founder', 'learners_reviewer', true), ('learners_cra6_reviewer', 'learners_reviewer', true),
      ('learners_numeric_reviewer', 'learners_reviewer', true)) AS g(name, parent, inherits)
  LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r.name) THEN
      -- Identity groups INHERIT, so their members receive learners_reviewer's table rights.
      EXECUTE format('CREATE ROLE %I NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE %s NOREPLICATION NOBYPASSRLS',
                     r.name, CASE WHEN r.inherits THEN 'INHERIT' ELSE 'NOINHERIT' END);
      IF r.parent IS NOT NULL THEN EXECUTE format('GRANT %I TO %I', r.parent, r.name); END IF;
    ELSIF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r.name
                  AND (rolsuper OR rolcanlogin OR rolcreaterole OR rolcreatedb OR rolbypassrls OR rolreplication)) THEN
      RAISE EXCEPTION 'refused: role % exists with powers a group role must not have', r.name;
    END IF;
  END LOOP;
END $$;

-- Nobody but the owner creates objects in these schemas.
REVOKE CREATE ON SCHEMA app, curriculum FROM PUBLIC;
GRANT USAGE ON SCHEMA app, curriculum TO learners_app, learners_reviewer;

-- learners_app: learner and parent data.
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA app TO learners_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA app TO learners_app;
-- learners_app: the curriculum is read-only, except the admin review status of three tables.
GRANT SELECT ON ALL TABLES IN SCHEMA curriculum TO learners_app;
GRANT UPDATE ("status", "reviewedById", "reviewedAt", "updatedAt")
  ON "curriculum"."topics", "curriculum"."objectives", "curriculum"."questions" TO learners_app;

-- learners_reviewer: verification records only.
GRANT SELECT ON ALL TABLES IN SCHEMA curriculum TO learners_reviewer;
GRANT INSERT, UPDATE ON "curriculum"."objective_numeric_scopes",
  "curriculum"."learning_skills", "curriculum"."learning_skill_equivalences" TO learners_reviewer;

-- Tables created by later migrations (run by the owner) get the same default grants.
-- A later migration that adds a curriculum table must state any extra write grant explicitly.
ALTER DEFAULT PRIVILEGES IN SCHEMA app GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO learners_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA app GRANT USAGE, SELECT ON SEQUENCES TO learners_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA curriculum GRANT SELECT ON TABLES TO learners_app, learners_reviewer;

COMMIT;

-- At execution (not here): create logins that are members of exactly one group, e.g.
--   CREATE ROLE learners_web LOGIN PASSWORD '<from the secret store>' IN ROLE learners_app;
--   ALTER ROLE learners_web SET statement_timeout = '30s';
--   CREATE ROLE learners_founder_login LOGIN PASSWORD '<from the secret store>' IN ROLE learners_founder;
-- (docs/specs/cra5e3-execution-safety.md, "Credential isolation").
-- and give the website learners_web, keeping the owner credential for builds and migrations only.
-- NOINHERIT on the groups does not stop members inheriting from them; members are created
-- with the default INHERIT so the group's grants apply.
