-- CRA5E.2 ROLLBACK for proposed-roles.sql. Run as the owner. Refuses while a login still uses a group.
\set ON_ERROR_STOP on
BEGIN;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_auth_members m JOIN pg_roles r ON r.oid = m.roleid
             WHERE r.rolname IN ('learners_app', 'learners_reviewer')) THEN
    RAISE EXCEPTION 'refused: a login is still a member of learners_app or learners_reviewer';
  END IF;
END $$;
ALTER DEFAULT PRIVILEGES IN SCHEMA app REVOKE ALL ON TABLES FROM learners_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA app REVOKE ALL ON SEQUENCES FROM learners_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA curriculum REVOKE ALL ON TABLES FROM learners_app, learners_reviewer;
REVOKE ALL ON ALL TABLES IN SCHEMA app, curriculum FROM learners_app, learners_reviewer;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA app FROM learners_app;
REVOKE ALL ON SCHEMA app, curriculum FROM learners_app, learners_reviewer;
DROP ROLE learners_app;
DROP ROLE learners_reviewer;
COMMIT;
