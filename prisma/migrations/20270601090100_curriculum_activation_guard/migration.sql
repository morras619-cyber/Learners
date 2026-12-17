-- CRA5E.3 RELEASE CANDIDATE. Not applied to any shared database. Only builds of the integration
-- and main branches may run migrations against the shared database, and only after the founder's
-- database approval (scripts/vercel-build.ts, deploy/database-approval.json).
-- This file is the exact concatenation of these tested stage files, without psql-only lines:
--   docs/specs/cra5e1/proposed-activation-guard.sql
-- (guard test: src/curriculum/cra5e1-proposal.test.ts). Prisma runs it as one transaction.

-- CRA5E.2 PROPOSED ACTIVATION GUARD. NOT EXECUTED ON ANY SHARED DATABASE.
-- CRA5E.3: copied (without the psql lines) into the release candidate
-- prisma/migrations/20270601090100_curriculum_activation_guard, in the same release as the seed
-- change (src/db/seed.ts) that activates a fresh "2026 ATP" only as the grandfathered legacy record.
-- It may run before the backfill: it fires only when a version turns active, never on the live
-- row that is already active, and it allows the backfill's one-time grandfathering of that row.
--
-- Rule: a version can become active only if it is approved (with approvedAt) or grandfathered.
-- It fires only when isActive turns on (INSERT with isActive, or UPDATE false -> true), so the
-- live legacy row, which is already active, is never touched by this guard.
-- Who can still activate: only roles with UPDATE on curriculum_versions. The application role
-- has none (proposed-roles.sql), so this trigger is the second, owner-level safeguard.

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

