#!/usr/bin/env bash
# CRA5E.2 isolated test runner. Local PostgreSQL only; never a shared database.
# Refuses any host other than localhost/127.0.0.1 and any database name not ending in _test.
# Rebuilds each test database from the real prisma/migrations, then runs the SQL checks.
# Usage (from docs/specs/cra5e1):  PGPORT=55432 PGUSER=postgres tests/run-isolated.sh
# PGBIN=<dir> uses client tools (psql, pg_dump, pg_restore) from that directory; they must match
# the server's major version for the dump and restore steps.
#
# The baseline is every migration in prisma/migrations OLDER than the CRA5E.3 release candidate
# (RC_FIRST); the candidate's stages are applied from the files in docs/specs/cra5e1, which the
# guard test src/curriculum/cra5e1-proposal.test.ts proves identical to the candidate migrations.
#
# Databases:
#   A  migration, skill identity, roles (tests 20, 40, 50) and rollback refusals
#   B  backfill, activation guard (test 60), data rollback, guard rollback, schema rollback;
#      a full pg_dump is taken before the migration for the restore rehearsal
#   D  restore rehearsal: the pre-migration dump restored into an empty database
#   C  round trip of every stage and its rollback, compared with the baseline schema
set -uo pipefail
RC_FIRST="20270601090000"
if [ -n "${PGBIN:-}" ]; then export PATH="$PGBIN:$PATH"; fi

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
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT

guard_name() { case "$1" in *_test) ;; *) echo "REFUSED: database $1 does not end in _test"; exit 2 ;; esac; }
db_fresh() {
  local db="$1"; guard_name "$db"
  dropdb --if-exists "$db" && createdb "$db" || { echo "cannot create $db"; exit 2; }
  for f in $(ls "$REPO"/prisma/migrations/*/migration.sql | sort); do
    [[ "$(basename "$(dirname "$f")")" < "$RC_FIRST" ]] || continue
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
run_counted() { # run_counted label DB FILE: must succeed; reports how many checks printed "ok"
  local label="$1" db="$2" file="$3" out rc=0
  out=$(run "$db" "$file") || rc=$?
  if [ "$rc" -eq 0 ]; then pass "$label ($(grep -c 'NOTICE:  .*ok' <<<"$out") checks)"
  else fail "$label: $(grep -v NOTICE <<<"$out" | tail -3)"; fi
}

# --- Clean up roles left by an interrupted earlier run (roles are cluster-wide) -------------
LEARNER_GROUPS="learners_founder learners_cra6_reviewer learners_numeric_reviewer learners_app learners_reviewer"
roles_left=$(sql postgres "select count(*) from pg_roles where rolname like 'learners\_%' and rolname <> 'learners'")
if [ "$roles_left" != "0" ]; then
  for db in $(sql postgres "select datname from pg_database where datname like 'learners\_cra5e%\_test'"); do
    for r in learners_web_cra5e3_test t70_plain t70_numeric t70_cra6 t70_founder $LEARNER_GROUPS; do
      psql -X -q -d "$db" -c "DROP OWNED BY $r" >/dev/null 2>&1 || true
    done
  done
  for r in learners_web_cra5e3_test t70_plain t70_numeric t70_cra6 t70_founder $LEARNER_GROUPS; do sql postgres "DROP ROLE IF EXISTS $r" >/dev/null; done
fi
cd "$HERE" || exit 2

# --- Database A: migration, skill identity, roles ------------------------------------------
A=learners_cra5e1_test
echo "== Database A ($A): migration, skill identity and roles"
db_fresh "$A"
expect_ok "helpers load on the pre-migration schema" run "$A" tests/00-helpers.sql
expect_ok "fixtures load" run "$A" tests/10-fixtures.sql
expect_ok "proposed migration applies" run "$A" proposed-migration.sql
expect_ok "proposed skill identity applies" run "$A" proposed-skill-identity.sql
expect_ok "proposed reviewer authentication applies" run "$A" proposed-reviewer-authentication.sql
expect_ok "proposed roles apply" run "$A" proposed-roles.sql
run_counted "migration tests (20)" "$A" tests/20-migration.sql
run_counted "skill identity tests (40)" "$A" tests/40-skill-identity.sql
run_counted "role tests (50)" "$A" tests/50-roles.sql
run_counted "reviewer authentication tests (70)" "$A" tests/70-reviewer-auth.sql
expect_refused "rollback-schema refuses while scope rows exist" "numeric scope rows exist" run "$A" rollback-schema.sql
expect_refused "rollback-skill-identity refuses while reviewer authentication exists" "rollback-reviewer-authentication.sql first" run "$A" rollback-skill-identity.sql
expect_refused "rollback-reviewer-authentication refuses while decisions are recorded" "Export them" run "$A" rollback-reviewer-authentication.sql
sql "$A" "REVOKE ALL ON SCHEMA harness FROM learners_app, learners_reviewer" >/dev/null
expect_ok "rollback-roles removes all five groups" run "$A" rollback-roles.sql
left=$(sql postgres "select count(*) from pg_roles where rolname in ('learners_app','learners_reviewer','learners_founder','learners_cra6_reviewer','learners_numeric_reviewer')")
[ "$left" = "0" ] && pass "no learners_* group role remains" || fail "roles remain: $left"

# --- Database B: backfill, activation guard, recovery ---------------------------------------
B=learners_cra5e1_backfill_test
echo "== Database B ($B): backfill, activation guard and recovery"
db_fresh "$B"
expect_ok "helpers + fixtures on B" bash -c "
  psql -X -q -v ON_ERROR_STOP=1 -d $B -f tests/00-helpers.sql >/dev/null &&
  psql -X -q -v ON_ERROR_STOP=1 -d $B -f tests/10-fixtures.sql >/dev/null"
# Restore point, as the Neon recovery branch would be at execution: a full dump before any change.
expect_ok "full pre-migration dump (restore point)" pg_dump -Fc -f "$WORK/pre-migration.dump" -d "$B"
expect_ok "migration on B" run "$B" proposed-migration.sql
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
expect_ok "activation guard applies after the backfill" run "$B" proposed-activation-guard.sql
run_counted "activation tests (60)" "$B" tests/60-activation.sql
expect_refused "rollback-schema refuses while the activation guard exists" "rollback-activation-guard.sql first" run "$B" rollback-schema.sql
expect_refused "data rollback refuses a wrong row count" "expected 3 version rows" run "$B" rollback-data.sql -v legacy_hash=$H -v expected_versions=3
expect_ok "data rollback reverts the legacy row (guard still present)" run "$B" rollback-data.sql -v legacy_hash=$H -v expected_versions=2
check4=$(sql "$B" "select coalesce(\"registryId\",'NULL')||'|'||\"isActive\" from curriculum.curriculum_versions where name='2026 ATP'")
[ "$check4" = "NULL|true" ] && pass "data rollback cleared the registry id; 2026 ATP still active" || fail "after data rollback: $check4"
expect_ok "data rollback re-run is a no-op" run "$B" rollback-data.sql -v legacy_hash=$H -v expected_versions=2
check5=$(sql "$B" "select count(*) from app.audit_log where action='curriculum.backfill_reverted'")
[ "$check5" = "1" ] && pass "data rollback audit written once" || fail "revert audit rows: $check5"
expect_ok "activation guard rollback" run "$B" rollback-activation-guard.sql
expect_ok "schema rollback runs after guard and data rollback" run "$B" rollback-schema.sql
check6=$(sql "$B" "select count(*) from harness.before b join harness.digests() a using (t) where b.d is distinct from a.d")
[ "$check6" = "0" ] && pass "after full recovery every protected column matches the pre-migration digests" || fail "digests differ after recovery: $check6 table(s)"

# --- Database D: restore rehearsal ----------------------------------------------------------
D=learners_cra5e2_restore_test
echo "== Database D ($D): restore rehearsal from the pre-migration dump"
guard_name "$D"; dropdb --if-exists "$D" && createdb "$D" || { echo "cannot create $D"; exit 2; }
expect_ok "pg_restore of the pre-migration dump" pg_restore --no-owner -d "$D" "$WORK/pre-migration.dump"
check7=$(sql "$D" "select count(*) from harness.before b join harness.digests() a using (t) where b.d is distinct from a.d")
[ "$check7" = "0" ] && pass "restored data matches the pre-migration digests (all protected tables)" || fail "restored digests differ: $check7"
check8=$(sql "$D" "select count(*) from information_schema.columns where table_schema='curriculum' and table_name='curriculum_versions' and column_name='registryId'")
[ "$check8" = "0" ] && pass "restored schema is the pre-migration schema (no registryId column)" || fail "restored schema has registryId"
check9=$(sql "$D" "select count(*) from curriculum.curriculum_versions where \"isActive\"")
[ "$check9" = "1" ] && pass "restored database has exactly one active curriculum version" || fail "active versions after restore: $check9"
dropdb --if-exists "$D"

# --- Database C: round trip compared with the baseline schema -------------------------------
C=learners_cra5e1_roundtrip_test
echo "== Database C ($C): round trip of every stage"
db_fresh "$C"
# Only curriculum and app are compared (grants included); the harness schema is a test
# artefact. pg_dump prints a random \restrict key, which is filtered out.
dump() { pg_dump --schema-only -n curriculum -n app -d "$C" | grep -v '^\\restrict\|^\\unrestrict'; }
dump > "$WORK/baseline.sql" && [ -s "$WORK/baseline.sql" ] ||
  fail "baseline pg_dump failed or empty (pg_dump must match the server's major version)"
expect_ok "round trip: helpers, fixtures, migration, skill identity, reviewer authentication" bash -c "
  psql -X -q -v ON_ERROR_STOP=1 -d $C -f tests/00-helpers.sql >/dev/null &&
  psql -X -q -v ON_ERROR_STOP=1 -d $C -f tests/10-fixtures.sql >/dev/null &&
  psql -X -q -v ON_ERROR_STOP=1 -d $C -f proposed-migration.sql >/dev/null &&
  psql -X -q -v ON_ERROR_STOP=1 -d $C -f proposed-skill-identity.sql >/dev/null &&
  psql -X -q -v ON_ERROR_STOP=1 -d $C -f proposed-reviewer-authentication.sql >/dev/null"
expect_ok "round trip: backfill" run "$C" proposed-backfill.sql -v legacy_hash=$H -v expected_versions=2
expect_ok "round trip: activation guard" run "$C" proposed-activation-guard.sql
expect_ok "round trip: roles" run "$C" proposed-roles.sql
expect_ok "round trip: roles rollback" run "$C" rollback-roles.sql
expect_ok "round trip: activation guard rollback" run "$C" rollback-activation-guard.sql
expect_ok "round trip: data rollback" run "$C" rollback-data.sql -v legacy_hash=$H -v expected_versions=2
expect_ok "round trip: reviewer authentication rollback" run "$C" rollback-reviewer-authentication.sql
expect_ok "round trip: skill identity rollback (no skills)" run "$C" rollback-skill-identity.sql
expect_ok "round trip: schema rollback" run "$C" rollback-schema.sql
dump > "$WORK/after.sql" && [ -s "$WORK/after.sql" ] ||
  fail "after pg_dump failed or empty (pg_dump must match the server's major version)"
if [ ! -s "$WORK/baseline.sql" ] || [ ! -s "$WORK/after.sql" ]; then
  fail "round-trip comparison not possible without both dumps"
elif diff -q "$WORK/baseline.sql" "$WORK/after.sql" >/dev/null; then
  pass "schema and grants after round trip are identical to the baseline (pg_dump diff empty)"
else
  fail "schema differs from baseline: $(diff "$WORK/baseline.sql" "$WORK/after.sql" | head -8)"
fi

echo
echo "PostgreSQL server: $(sql postgres 'show server_version')"
if [ "$FAILS" -eq 0 ]; then echo "ALL ISOLATED CHECKS PASSED"; else echo "$FAILS CHECK(S) FAILED"; fi
exit "$FAILS"
