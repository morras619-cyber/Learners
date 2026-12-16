#!/usr/bin/env bash
# CRA5E.1B isolated test runner. Local PostgreSQL only.
# Refuses any host other than localhost/127.0.0.1 and any database name not ending in _test.
# Rebuilds each test database from the real prisma/migrations, then runs the SQL checks.
# Usage (from docs/specs/cra5e1):  PGPORT=55432 PGUSER=postgres tests/run-isolated.sh
set -uo pipefail

HERE="$(cd "$(dirname "$0")/.." && pwd)"          # docs/specs/cra5e1
REPO="$(cd "$HERE/../../.." && pwd)"              # repository root
export PGHOST="${PGHOST:-localhost}" PGPORT="${PGPORT:-5432}" PGUSER="${PGUSER:-postgres}"

case "$PGHOST" in
  localhost|127.0.0.1) ;;
  *) echo "REFUSED: PGHOST must be localhost or 127.0.0.1 (got $PGHOST)"; exit 2 ;;
esac

FAILS=0
pass() { echo "PASS  $1"; }
fail() { echo "FAIL  $1"; FAILS=$((FAILS + 1)); }

db_fresh() { # db name must end in _test
  local db="$1"
  case "$db" in *_test) ;; *) echo "REFUSED: database $db does not end in _test"; exit 2 ;; esac
  dropdb --if-exists "$db" && createdb "$db" || { echo "cannot create $db"; exit 2; }
  for f in $(ls "$REPO"/prisma/migrations/*/migration.sql | sort); do
    psql -q -v ON_ERROR_STOP=1 -d "$db" -f "$f" >/dev/null 2>&1 || { echo "migration failed: $f"; exit 2; }
  done
}
sql() { psql -X -At -v ON_ERROR_STOP=1 -d "$1" -c "$2" 2>&1; }
run() { # run DB FILE [extra psql args...]: must succeed
  local db="$1" file="$2"; shift 2
  psql -X -v ON_ERROR_STOP=1 -d "$db" "$@" -f "$file" 2>&1
}
expect_refused() { # expect_refused label expected-text cmd...
  local label="$1" want="$2"; shift 2
  local out rc=0
  out=$("$@" 2>&1) || rc=$?
  if [ "$rc" -ne 0 ] && grep -q -- "$want" <<<"$out"; then pass "$label (refused: $want)"
  else fail "$label (rc=$rc, wanted refusal '$want'): $(grep -v NOTICE <<<"$out" | tail -2)"; fi
}
expect_ok() { # expect_ok label cmd...
  local label="$1"; shift
  local out rc=0
  out=$("$@" 2>&1) || rc=$?
  if [ "$rc" -eq 0 ]; then pass "$label"; else fail "$label: $(tail -3 <<<"$out")"; fi
}

# --- Database A: migration, skill identity, column and row tests --------------------------
A=learners_cra5e1_test
echo "== Database A ($A): migration tests"
db_fresh "$A"
cd "$HERE" || exit 2
expect_ok "helpers + fixtures load on the pre-migration schema" run "$A" tests/00-helpers.sql
expect_ok "fixtures load" run "$A" tests/10-fixtures.sql
expect_ok "proposed migration applies" run "$A" proposed-migration.sql
expect_ok "proposed skill identity applies" run "$A" proposed-skill-identity.sql
expect_ok "migration tests (20)" run "$A" tests/20-migration.sql
expect_ok "skill identity tests (40)" run "$A" tests/40-skill-identity.sql
# Schema rollback must refuse while numeric scope rows exist (item 4).
expect_refused "rollback-schema refuses while scope rows exist" "numeric scope rows exist" run "$A" rollback-schema.sql
expect_refused "rollback-skill-identity refuses while links exist" "exist" run "$A" rollback-skill-identity.sql

# --- Database B: backfill and data rollback -------------------------------------------------
B=learners_cra5e1_backfill_test
echo "== Database B ($B): backfill and data rollback"
db_fresh "$B"
expect_ok "helpers + fixtures + migration on B" bash -c "
  psql -X -q -v ON_ERROR_STOP=1 -d $B -f tests/00-helpers.sql >/dev/null &&
  psql -X -q -v ON_ERROR_STOP=1 -d $B -f tests/10-fixtures.sql >/dev/null &&
  psql -X -q -v ON_ERROR_STOP=1 -d $B -f proposed-migration.sql >/dev/null"
H=$(printf 'a%.0s' $(seq 1 64))
HB=$(printf 'b%.0s' $(seq 1 64))

expect_refused "backfill refuses without legacy_hash" "legacy_hash is not set" run "$B" proposed-backfill.sql
expect_refused "backfill refuses a malformed hash" "64 lowercase hex" run "$B" proposed-backfill.sql -v legacy_hash=XYZ -v expected_versions=2
expect_refused "backfill refuses a wrong row count" "expected 3 version rows" run "$B" proposed-backfill.sql -v legacy_hash=$H -v expected_versions=3
expect_ok "backfill applies once" run "$B" proposed-backfill.sql -v legacy_hash=$H -v expected_versions=2
check1=$(sql "$B" "select count(*) from app.audit_log where action='curriculum.backfill'")
[ "$check1" = "1" ] && pass "backfill wrote exactly one audit row" || fail "audit rows after first run: $check1"
expect_ok "backfill re-run is a no-op" run "$B" proposed-backfill.sql -v legacy_hash=$H -v expected_versions=2
check2=$(sql "$B" "select count(*) from app.audit_log where action='curriculum.backfill'")
[ "$check2" = "1" ] && pass "re-run wrote no second audit row (idempotent)" || fail "audit rows after re-run: $check2"
check3=$(sql "$B" "select \"registryId\"||'|'||\"academicYear\"||'|'||\"lifecycleStatus\"||'|'||\"isGrandfathered\"||'|'||\"isActive\" from curriculum.curriculum_versions where name='2026 ATP'")
[ "$check3" = "legacy-2026-atp-db|2026|draft|true|true" ] && pass "legacy row has the recorded facts and stays active" || fail "legacy facts: $check3"
expect_refused "backfill refuses drift with different facts" "drift" bash -c "
  psql -X -q -v ON_ERROR_STOP=1 -d $B -c \"update curriculum.curriculum_versions set \\\"recordHash\\\"='$HB' where name='2026 ATP'\" >/dev/null &&
  psql -X -v ON_ERROR_STOP=1 -d $B -f proposed-backfill.sql -v legacy_hash=$H -v expected_versions=2"
expect_ok "restore the recorded hash" sql "$B" "update curriculum.curriculum_versions set \"recordHash\"='$H' where name='2026 ATP'"
expect_refused "data rollback refuses a wrong row count" "expected 3 version rows" run "$B" rollback-data.sql -v legacy_hash=$H -v expected_versions=3
expect_ok "data rollback reverts the legacy row" run "$B" rollback-data.sql -v legacy_hash=$H -v expected_versions=2
check4=$(sql "$B" "select coalesce(\"registryId\",'NULL') from curriculum.curriculum_versions where name='2026 ATP'")
[ "$check4" = "NULL" ] && pass "data rollback cleared the registry id" || fail "registry after rollback: $check4"
expect_ok "data rollback re-run is a no-op" run "$B" rollback-data.sql -v legacy_hash=$H -v expected_versions=2
check5=$(sql "$B" "select count(*) from app.audit_log where action='curriculum.backfill_reverted'")
[ "$check5" = "1" ] && pass "data rollback audit written once" || fail "revert audit rows: $check5"
expect_ok "schema rollback runs after data rollback (no scope rows)" run "$B" rollback-schema.sql

# --- Database C: round trip compared with the baseline schema -------------------------------
C=learners_cra5e1_roundtrip_test
echo "== Database C ($C): round trip"
db_fresh "$C"
# Baseline: the migrated schema before any change. Only curriculum and app are compared; the
# harness schema is a test artefact. pg_dump prints a random \restrict key, which is filtered out.
dump() { pg_dump --schema-only -n curriculum -n app -d "$C" | grep -v '^\\restrict\|^\\unrestrict'; }
dump > "$HERE/tests/.baseline.sql"
expect_ok "round trip: helpers, fixtures, migration, skill identity" bash -c "
  psql -X -q -v ON_ERROR_STOP=1 -d $C -f tests/00-helpers.sql >/dev/null &&
  psql -X -q -v ON_ERROR_STOP=1 -d $C -f tests/10-fixtures.sql >/dev/null &&
  psql -X -q -v ON_ERROR_STOP=1 -d $C -f proposed-migration.sql >/dev/null &&
  psql -X -q -v ON_ERROR_STOP=1 -d $C -f proposed-skill-identity.sql >/dev/null"
expect_ok "round trip: backfill" run "$C" proposed-backfill.sql -v legacy_hash=$H -v expected_versions=2
expect_ok "round trip: data rollback" run "$C" rollback-data.sql -v legacy_hash=$H -v expected_versions=2
expect_ok "round trip: skill identity rollback (no links)" run "$C" rollback-skill-identity.sql
expect_ok "round trip: schema rollback" run "$C" rollback-schema.sql
dump > "$HERE/tests/.after.sql"
if diff -q "$HERE/tests/.baseline.sql" "$HERE/tests/.after.sql" >/dev/null; then
  pass "schema after round trip is identical to the baseline (pg_dump diff empty)"
else
  fail "schema differs from baseline: $(diff "$HERE/tests/.baseline.sql" "$HERE/tests/.after.sql" | head -8)"
fi
rm -f "$HERE/tests/.baseline.sql" "$HERE/tests/.after.sql"

echo
if [ "$FAILS" -eq 0 ]; then echo "ALL ISOLATED CHECKS PASSED"; else echo "$FAILS CHECK(S) FAILED"; fi
exit "$FAILS"
