-- CRA5E.2 ROLLBACK for proposed-activation-guard.sql. Removes only the guard; no data changes.
\set ON_ERROR_STOP on
BEGIN;
DROP TRIGGER IF EXISTS "curriculum_versions_activation_guard" ON "curriculum"."curriculum_versions";
DROP FUNCTION IF EXISTS "curriculum"."curriculum_versions_activation_guard"();
COMMIT;
