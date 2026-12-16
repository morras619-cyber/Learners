-- CRA5E.2 PROPOSED ACTIVATION GUARD. NOT EXECUTED ON ANY SHARED DATABASE.
-- Stage A3: applied only AFTER proposed-backfill.sql has marked the legacy 2026 row grandfathered,
-- and in the same release as the seed change that creates a fresh legacy row as grandfathered
-- (docs/specs/cra5e2-execution-readiness.md, section 4). Applying it earlier would refuse the
-- existing seed's activation of "2026 ATP" on a fresh database.
--
-- Rule: a version can become active only if it is approved (with approvedAt) or grandfathered.
-- It fires only when isActive turns on (INSERT with isActive, or UPDATE false -> true), so the
-- live legacy row, which is already active, is never touched by this guard.
-- Who can still activate: only roles with UPDATE on curriculum_versions. The application role
-- has none (proposed-roles.sql), so this trigger is the second, owner-level safeguard.
\set ON_ERROR_STOP on
BEGIN;

CREATE FUNCTION "curriculum"."curriculum_versions_activation_guard"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW."isActive" AND (TG_OP = 'INSERT' OR NOT OLD."isActive")
     AND NOT NEW."isGrandfathered"
     AND NOT (NEW."lifecycleStatus" = 'approved' AND NEW."approvedAt" IS NOT NULL) THEN
    RAISE EXCEPTION 'curriculum version % cannot be activated: it is not approved', NEW."name";
  END IF;
  -- Grandfathering is a one-way record made by the backfill; it is never granted later.
  IF TG_OP = 'UPDATE' AND NEW."isGrandfathered" AND NOT OLD."isGrandfathered"
     AND NEW."registryId" IS DISTINCT FROM 'legacy-2026-atp-db' THEN
    RAISE EXCEPTION 'only the legacy 2026 record can be grandfathered';
  END IF;
  IF TG_OP = 'INSERT' AND NEW."isGrandfathered" AND NEW."registryId" IS DISTINCT FROM 'legacy-2026-atp-db' THEN
    RAISE EXCEPTION 'only the legacy 2026 record can be grandfathered';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER "curriculum_versions_activation_guard"
  BEFORE INSERT OR UPDATE OF "isActive", "isGrandfathered", "lifecycleStatus", "approvedAt"
  ON "curriculum"."curriculum_versions"
  FOR EACH ROW EXECUTE FUNCTION "curriculum"."curriculum_versions_activation_guard"();

COMMIT;
