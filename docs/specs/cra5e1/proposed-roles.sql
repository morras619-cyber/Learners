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
\set ON_ERROR_STOP on
BEGIN;

CREATE ROLE learners_app NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS;
CREATE ROLE learners_reviewer NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS;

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
-- and give the website learners_web, keeping the owner credential for builds and migrations only.
-- NOINHERIT on the groups does not stop members inheriting from them; members are created
-- with the default INHERIT so the group's grants apply.
