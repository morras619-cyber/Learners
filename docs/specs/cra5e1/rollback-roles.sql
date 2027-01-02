-- CRA5E.2 ROLLBACK for proposed-roles.sql. Run as the owner. Refuses while a login still uses a group.
\set ON_ERROR_STOP on
BEGIN;
DO $$
BEGIN
  -- Only our own identity groups may still be members; any other member is a real login.
  IF EXISTS (SELECT 1 FROM pg_auth_members m JOIN pg_roles r ON r.oid = m.roleid
             JOIN pg_roles mem ON mem.oid = m.member
             WHERE r.rolname IN ('learners_app', 'learners_reviewer', 'learners_founder',
                                 'learners_cra6_reviewer', 'learners_numeric_reviewer')
               AND mem.rolname NOT IN ('learners_founder', 'learners_cra6_reviewer', 'learners_numeric_reviewer')) THEN
    RAISE EXCEPTION 'refused: a login is still a member of a learners_* group';
  END IF;
END $$;
ALTER DEFAULT PRIVILEGES IN SCHEMA app REVOKE ALL ON TABLES FROM learners_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA app REVOKE ALL ON SEQUENCES FROM learners_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA curriculum REVOKE ALL ON TABLES FROM learners_app, learners_reviewer;
REVOKE ALL ON ALL TABLES IN SCHEMA app, curriculum FROM learners_app, learners_reviewer;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA app FROM learners_app;
REVOKE ALL ON SCHEMA app, curriculum FROM learners_app, learners_reviewer;
DROP ROLE learners_founder;
DROP ROLE learners_cra6_reviewer;
DROP ROLE learners_numeric_reviewer;
DROP ROLE learners_app;
DROP ROLE learners_reviewer;
COMMIT;
