#!/usr/bin/env bash
# CRA5E.3.1 existing-database upgrade rehearsal. Local PostgreSQL only; never a shared database.
#
# 1. Builds a database exactly as the code BEFORE the release candidate builds it (old checkout:
#    its migrations, then its seed, demo family included), so "2026 ATP" is active without any
#    verification facts, as on the shared database today.
# 2. Records the learner data (schema app) and the version rows.
# 3. Upgrades with THIS checkout in the proposed execution order:
#      prisma migrate deploy (applies only the two release-candidate migrations)
#      -> proposed backfill (legacy facts)  -> seed (must change no version row)
#      -> schema drift check (prisma migrate diff).
# 4. Checks that no learner data changed and that exactly the expected version facts appeared.
#
# Usage (from this checkout's root):
#   git worktree add --detach <dir> 37802ac && ln -s "$PWD/node_modules" <dir>/node_modules
#   PGPORT=55432 docs/specs/cra5e3/run-upgrade-path.sh <dir>
set -uo pipefail
OLD="${1:?path to a checkout of the code before the release candidate}"
HOST="${PGHOST:-localhost}"; PORT="${PGPORT:-5432}"; OWNER="${PGUSER:-postgres}"
case "$HOST" in localhost|127.0.0.1) ;; *) echo "REFUSED: host must be localhost"; exit 2 ;; esac
if [ -n "${PGBIN:-}" ]; then export PATH="$PGBIN:$PATH"; fi
NEW="$PWD"
DB="learners_cra5e3_upgrade_test"
URL="postgresql://${OWNER}@${HOST}:${PORT}/${DB}"
unset DATABASE_URL_UNPOOLED
export PGHOST="$HOST" PGPORT="$PORT" PGUSER="$OWNER"
export DATABASE_URL="$URL" APP_URL="http://localhost:3100" ALLOW_DRAFT_CONTENT="true"
AUTH_SECRET="test-only-$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')"; export AUTH_SECRET
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT

FAILS=0
pass() { echo "PASS  $1"; }
fail() { echo "FAIL  $1"; FAILS=$((FAILS + 1)); }
q() { psql -XAt -d "$DB" -c "$1"; }
app_data() { # every learner/parent row, in a stable order, without the audit log (the backfill adds one row)
  pg_dump -d "$DB" --data-only --schema=app --exclude-table=app.audit_log --no-owner --no-privileges 2>/dev/null \
    | grep -v '^--' | grep -Ev '^\\(un)?restrict ' | grep -v '^SET ' | grep -v '^SELECT pg_catalog' | sort
}
versions() { q "select id, name, \"isActive\", \"createdAt\" from curriculum.curriculum_versions order by id"; }

echo "== 1. Existing database, built by the code before the release candidate ($(git -C "$OLD" rev-parse --short HEAD))"
dropdb --if-exists "$DB" && createdb "$DB" || exit 2
(cd "$OLD" && npx prisma generate >/dev/null 2>&1 && npx prisma migrate deploy >/dev/null 2>&1) || { echo "old migrate failed"; exit 2; }
(cd "$OLD" && npx tsx scripts/db/seed.ts > "$WORK/old-seed.log" 2>&1) || { tail -20 "$WORK/old-seed.log"; echo "old seed failed"; exit 2; }
echo "server: $(q 'show server_version')"
echo "migrations before: $(q 'select count(*) from _prisma_migrations')"
q "select count(*) from curriculum.curriculum_versions where \"isActive\"" | grep -qx 1 && pass "old seed left exactly one active version" || fail "active versions after old seed"
before_active=$(q "select id || '|' || name from curriculum.curriculum_versions where \"isActive\"")
echo "active before: $before_active"
app_data > "$WORK/app-before.txt"; versions > "$WORK/versions-before.txt"
echo "learner/parent rows recorded: $(wc -l < "$WORK/app-before.txt") lines"

echo "== 2. Upgrade with this checkout (working tree on $(git -C "$NEW" rev-parse --abbrev-ref HEAD))"
out=$(cd "$NEW" && npx prisma migrate deploy 2>&1); echo "$out" | grep -E "applied|Applying" | sed 's/^/  /'
applied=$(q "select string_agg(migration_name, ',' order by migration_name) from _prisma_migrations where migration_name >= '20270601090000'")
[ "$applied" = "20270601090000_curriculum_verification,20270601090100_curriculum_activation_guard" ] \
  && pass "migrate deploy applied exactly the two release-candidate migrations" || fail "applied: $applied"
q "select count(*) from curriculum.curriculum_versions where \"isActive\" and \"registryId\" is null" | grep -qx 1 \
  && pass "after migrate: the active version is still active (the guard only fires on turning active)" || fail "active row after migrate"

H=$(cd "$NEW" && npx tsx -e 'import { CURRICULUM_VERSION_REGISTRY } from "./src/curriculum/version-registry-data"; import { versionRecordHash } from "./src/curriculum/version-record-hash"; const r = CURRICULUM_VERSION_REGISTRY.find((x) => x.id === "legacy-2026-atp-db"); console.log(versionRecordHash(r!));' 2>/dev/null | tail -1)
N=$(q "select count(*) from curriculum.curriculum_versions")
echo "legacy hash: $H, version rows: $N"
psql -X -q -v ON_ERROR_STOP=1 -v legacy_hash="$H" -v expected_versions="$N" -d "$DB" -f docs/specs/cra5e1/proposed-backfill.sql > "$WORK/backfill.log" 2>&1 \
  && pass "backfill applied" || { cat "$WORK/backfill.log"; fail "backfill"; }
psql -X -q -v ON_ERROR_STOP=1 -v legacy_hash="$H" -v expected_versions="$N" -d "$DB" -f docs/specs/cra5e1/proposed-backfill.sql > "$WORK/backfill2.log" 2>&1 \
  && [ "$(q "select count(*) from app.audit_log where action='curriculum.backfill'")" = "1" ] \
  && pass "backfill run twice: one audit row, no second change" || fail "backfill second run"

facts_before=$(q "select \"registryId\", \"academicYear\", \"lifecycleStatus\", \"isGrandfathered\", \"recordHash\" from curriculum.curriculum_versions where \"isActive\"")
echo "active facts: $facts_before"
[ "$facts_before" = "legacy-2026-atp-db|2026|draft|t|$H" ] && pass "active 2026 ATP carries exactly the legacy facts" || fail "facts: $facts_before"

(cd "$NEW" && npx tsx scripts/db/seed.ts --force > "$WORK/new-seed.log" 2>&1) && pass "new seed (forced full import) ran" || { tail -20 "$WORK/new-seed.log"; fail "new seed"; }
versions > "$WORK/versions-after.txt"
diff -q "$WORK/versions-before.txt" "$WORK/versions-after.txt" >/dev/null && pass "version ids, names, isActive and createdAt unchanged" || { diff "$WORK/versions-before.txt" "$WORK/versions-after.txt"; fail "version rows changed"; }
[ "$(q "select \"registryId\", \"academicYear\", \"lifecycleStatus\", \"isGrandfathered\", \"recordHash\" from curriculum.curriculum_versions where \"isActive\"")" = "$facts_before" ] \
  && pass "seed did not touch the active version's facts" || fail "seed changed active facts"
[ "$(q "select id || '|' || name from curriculum.curriculum_versions where \"isActive\"")" = "$before_active" ] \
  && pass "the same version is active as before the upgrade" || fail "active version changed"
q "select count(*) from curriculum.curriculum_versions where name like '2027%' and \"isActive\"" | grep -qx 0 && pass "2027 is not active" || fail "2027 active"

app_data > "$WORK/app-after.txt"
# Every row of every learner/parent table, compared exactly (pg_dump's random \restrict token excluded).
if diff -q "$WORK/app-before.txt" "$WORK/app-after.txt" >/dev/null; then
  pass "learner and parent data identical before and after the upgrade"
else
  echo "  learner/parent data lines differing: $(diff "$WORK/app-before.txt" "$WORK/app-after.txt" | grep -c '^[<>]')"
  diff "$WORK/app-before.txt" "$WORK/app-after.txt" | head -20 | sed 's/^/  /'
  fail "learner and parent data changed"
fi

drift=$(cd "$NEW" && npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma 2>&1 | tail -3)
echo "$drift" | grep -q "No difference detected" && pass "no schema drift between the upgraded database and prisma/schema.prisma" || { echo "$drift"; fail "schema drift"; }

dropdb --if-exists "$DB"
if [ "$FAILS" = 0 ]; then echo "ALL UPGRADE CHECKS PASSED"; else echo "$FAILS UPGRADE CHECK(S) FAILED"; exit 1; fi
