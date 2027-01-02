-- Tests AFTER proposed-backfill.sql and proposed-activation-guard.sql (activation protection, layer 2).
\set ON_ERROR_STOP on

-- A1. The live legacy row is untouched: still active, now grandfathered.
DO $$ BEGIN
  IF NOT (SELECT "isActive" AND "isGrandfathered" FROM curriculum.curriculum_versions WHERE name = '2026 ATP') THEN
    RAISE EXCEPTION 'A1 failed: the legacy row must stay active and be grandfathered'; END IF;
  RAISE NOTICE 'A1 ok: legacy row active and grandfathered'; END $$;

-- A2. A draft version can never be activated, by insert or by update (even by the owner).
SELECT harness.expect_fail($s$INSERT INTO curriculum.curriculum_versions (id, name, "isActive") VALUES ('00000000-0000-4000-8000-000000000097', 'Draft active', true)$s$, 'cannot be activated');
SELECT harness.expect_fail($s$UPDATE curriculum.curriculum_versions SET "isActive" = true WHERE name = '2027 TEST'$s$, 'cannot be activated');
SELECT harness.expect_fail($s$UPDATE curriculum.curriculum_versions SET "lifecycleStatus" = 'in_review', "isActive" = true WHERE name = '2027 TEST'$s$, 'cannot be activated');

-- A3. Grandfathering cannot be granted to anything else.
SELECT harness.expect_fail($s$UPDATE curriculum.curriculum_versions SET "isGrandfathered" = true WHERE name = '2027 TEST'$s$, 'only the legacy 2026 record can be grandfathered');
SELECT harness.expect_fail($s$INSERT INTO curriculum.curriculum_versions (id, name, "isActive", "isGrandfathered") VALUES ('00000000-0000-4000-8000-000000000096', 'Sneaky', false, true)$s$, 'only the legacy 2026 record can be grandfathered');

-- A4. Approved without an approval date is impossible (CHECK from the migration).
SELECT harness.expect_fail($s$UPDATE curriculum.curriculum_versions SET "lifecycleStatus" = 'approved' WHERE name = '2027 TEST'$s$, 'curriculum_versions_approved_check');

-- A5. An approved version can be activated once the old one is switched off (rolled back here).
BEGIN;
UPDATE curriculum.curriculum_versions SET "isActive" = false WHERE name = '2026 ATP';
UPDATE curriculum.curriculum_versions SET "lifecycleStatus" = 'approved', "approvedAt" = now() WHERE name = '2027 TEST';
UPDATE curriculum.curriculum_versions SET "isActive" = true WHERE name = '2027 TEST';
ROLLBACK;
-- A6. The grandfathered legacy row can be switched off and on again (rolled back here).
BEGIN;
UPDATE curriculum.curriculum_versions SET "isActive" = false WHERE name = '2026 ATP';
UPDATE curriculum.curriculum_versions SET "isActive" = true WHERE name = '2026 ATP';
ROLLBACK;
DO $$ BEGIN
  IF (SELECT name FROM curriculum.curriculum_versions WHERE "isActive") <> '2026 ATP' THEN
    RAISE EXCEPTION 'A5/A6 failed: the legacy row must be the active version afterwards'; END IF;
  RAISE NOTICE 'A5/A6 ok: approved activation allowed, legacy toggle allowed, state unchanged'; END $$;
