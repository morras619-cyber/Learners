#!/usr/bin/env bash
# CRA5E.3.4 recovery rehearsal (last-resort path R3). Local PostgreSQL only; never a shared database.
#
# Question answered: if the shared database ever had to go back to the recovery point taken just
# before the release candidate (T0), how is the learner activity written AFTER T0 kept?
#
# Answer rehearsed here: never overwrite the live database. Restore T0 into a NEW database (on Neon:
# a new branch), then carry the live database's whole learner schema (app) across, because the
# release candidate never changes the shape of any app table (checked below). No timestamps are
# needed, so tables without createdAt (attempts, help_tries, mastery...) are carried too, and rows
# that were UPDATED after T0 (XP, mastery, journeys) arrive in their latest state.
#
#   1. T0: database built by the code before the release candidate (migrations + seed); dump = T0.
#   2. Live: upgrade it (release candidate + backfill + new seed), then simulate learner activity
#      after T0: new rows in tables without timestamps, an update to an existing row, a new account.
#   3. Recovery: restore T0 into a new database, empty its app tables, load the live app data.
#   4. Checks: curriculum is exactly T0's; app data is exactly the live data (row digests of
#      every app table); the activity after T0 is present; foreign keys hold.
#
# Uses no superuser-only feature (no --disable-triggers, no session_replication_role), so the same
# commands work for Neon's owner login, which is not a superuser.
#
#   PGPORT=55433 PGBIN=<pg17 bin> docs/specs/cra5e3/run-recovery-rehearsal.sh <old checkout>
set -uo pipefail
OLD="${1:?path to a checkout of the code before the release candidate}"
HOST="${PGHOST:-localhost}"; PORT="${PGPORT:-5432}"; OWNER="${PGUSER:-postgres}"
case "$HOST" in localhost|127.0.0.1) ;; *) echo "REFUSED: host must be localhost"; exit 2 ;; esac
if [ -n "${PGBIN:-}" ]; then export PATH="$PGBIN:$PATH"; fi
LIVE="learners_cra5e3_live_test"; REC="learners_cra5e3_recovered_test"
unset DATABASE_URL_UNPOOLED
export PGHOST="$HOST" PGPORT="$PORT" PGUSER="$OWNER"
export DATABASE_URL="postgresql://${OWNER}@${HOST}:${PORT}/${LIVE}" APP_URL="http://localhost:3100" ALLOW_DRAFT_CONTENT="true"
AUTH_SECRET="test-only-$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')"; export AUTH_SECRET
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"; dropdb --if-exists "$LIVE" 2>/dev/null; dropdb --if-exists "$REC" 2>/dev/null' EXIT
FAILS=0
pass() { echo "PASS  $1"; }
fail() { echo "FAIL  $1"; FAILS=$((FAILS + 1)); }
q() { psql -XAt -d "$1" -c "$2"; }
# Row digest of every app table: table name, row count and md5 of all rows in a stable order.
app_digest() {
  q "$1" "select string_agg(t, E'\n' order by t) from (select format('%s', table_name) t from information_schema.tables where table_schema='app' and table_type='BASE TABLE') x" |
  while read -r t; do
    printf '%s %s\n' "$t" "$(q "$1" "select count(*) || ' ' || coalesce(md5(string_agg(r::text, '|' order by r::text)), '-') from app.\"$t\" r")"
  done
}
app_shape() { q "$1" "select md5(string_agg(table_name||'.'||column_name||':'||data_type||':'||is_nullable||':'||coalesce(column_default,''), ',' order by table_name, column_name)) from information_schema.columns where table_schema='app'"; }

echo "== 1. T0: database as built today, and its recovery-point dump"
dropdb --if-exists "$LIVE"; dropdb --if-exists "$REC"; createdb "$LIVE" || exit 2
(cd "$OLD" && npx prisma migrate deploy >/dev/null 2>&1 && npx tsx scripts/db/seed.ts >/dev/null 2>&1) || { echo "old build failed"; exit 2; }
echo "server: $(q "$LIVE" 'show server_version'); client: $(pg_dump --version)"
pg_dump -d "$LIVE" -Fc -f "$WORK/t0.dump" && [ -s "$WORK/t0.dump" ] && pass "recovery point T0 dumped" || { fail "T0 dump"; exit 1; }
shape_t0=$(app_shape "$LIVE")
cur_t0=$(q "$LIVE" "select count(*) from curriculum.questions")

echo "== 2. Live: release candidate applied, then learner activity after T0"
npx prisma migrate deploy >/dev/null 2>&1 || { echo "release candidate migrate failed"; exit 2; }
H=$(npx tsx -e 'import { CURRICULUM_VERSION_REGISTRY } from "./src/curriculum/version-registry-data"; import { versionRecordHash } from "./src/curriculum/version-record-hash"; console.log(versionRecordHash(CURRICULUM_VERSION_REGISTRY.find((x) => x.id === "legacy-2026-atp-db")!));' 2>/dev/null | tail -1)
psql -X -q -v ON_ERROR_STOP=1 -v legacy_hash="$H" -v expected_versions=1 -d "$LIVE" -f docs/specs/cra5e1/proposed-backfill.sql >/dev/null 2>&1 || fail "backfill"
npx tsx scripts/db/seed.ts >/dev/null 2>&1 || fail "new seed"
[ "$(app_shape "$LIVE")" = "$shape_t0" ] && pass "the release candidate did not change the shape of any learner table" || fail "app table shape changed"
before=$(q "$LIVE" "select count(*) from app.attempts")
# Activity after T0. Attempts and help tries have no timestamp; mastery is updated in place.
q "$LIVE" "with s as (select p as r, p.id as old_id from app.practice_sessions p where exists (select 1 from app.attempts a where a.\"practiceSessionId\" = p.id) limit 1),
  ns as (insert into app.practice_sessions select (jsonb_populate_record(s.r, jsonb_build_object('id', gen_random_uuid()::text))).* from s returning id)
  insert into app.attempts select (jsonb_populate_record(a, jsonb_build_object('id', gen_random_uuid()::text, 'practiceSessionId', ns.id))).*
  from app.attempts a, ns, s where a.\"practiceSessionId\" = s.old_id" >/dev/null || fail "simulate a new practice session with attempts"
q "$LIVE" "update app.learner_profiles set \"updatedAt\" = now() where ctid in (select ctid from app.learner_profiles limit 1)" >/dev/null || fail "simulate update"
after=$(q "$LIVE" "select count(*) from app.attempts")
[ "$after" -gt "$before" ] && pass "learner activity written after T0 ($before -> $after attempts, plus updates)" || fail "no new activity"
app_digest "$LIVE" > "$WORK/live-app.txt"

echo "== 3. Recovery: restore T0 into a NEW database, then carry the live learner data across"
createdb "$REC" && pg_restore -d "$REC" --no-owner "$WORK/t0.dump" 2>"$WORK/restore.err"
[ -s "$WORK/restore.err" ] && { cat "$WORK/restore.err"; fail "pg_restore of T0 reported errors"; } || pass "T0 restored into a new database"
# Learner data from the live database (data only, app schema only).
pg_dump -d "$LIVE" --data-only --schema=app -Fc -f "$WORK/live-app.dump" 2>/dev/null && pass "live learner data exported (app schema, data only)" || fail "live app export"
# Four curriculum columns point at app.users (who reviewed a topic, objective or question, who
# added a prerequisite; all ON DELETE SET NULL). So in ONE transaction: set those four foreign keys
# aside, empty the restored learner tables, load the live learner data, and add the keys back.
# Adding a key back re-checks every row, so a reviewer missing from the live data stops the
# recovery instead of being silently lost.
pg_restore --data-only -f "$WORK/live-app.sql" "$WORK/live-app.dump" || fail "convert live app export"
cat > "$WORK/carry.sql" <<'SQL'
\set ON_ERROR_STOP on
BEGIN;
CREATE TEMP TABLE carry_fk ON COMMIT DROP AS
  SELECT conrelid::regclass::text AS tbl, conname, pg_get_constraintdef(oid) AS def
  FROM pg_constraint
  WHERE contype = 'f'
    AND confrelid IN (SELECT oid FROM pg_class WHERE relnamespace = 'app'::regnamespace)
    AND conrelid NOT IN (SELECT oid FROM pg_class WHERE relnamespace = 'app'::regnamespace);
SELECT count(*) AS cross_schema_keys_set_aside FROM carry_fk;
DO $$ DECLARE r record; BEGIN
  FOR r IN SELECT * FROM carry_fk LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.tbl, r.conname);
  END LOOP;
  EXECUTE (SELECT 'TRUNCATE ' || string_agg(format('app.%I', table_name), ', ')
           FROM information_schema.tables WHERE table_schema = 'app' AND table_type = 'BASE TABLE');
END $$;
\i live-app.sql
DO $$ DECLARE r record; BEGIN
  FOR r IN SELECT * FROM carry_fk LOOP
    EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I %s', r.tbl, r.conname, r.def);
  END LOOP;
END $$;
COMMIT;
SQL
(cd "$WORK" && psql -X -q -d "$REC" -f carry.sql) > "$WORK/carry.out" 2>&1 \
  && pass "live learner data carried into the restored database in one transaction (keys re-checked)" \
  || { tail -5 "$WORK/carry.out"; fail "carry-over"; }
[ "$(q "$REC" "select count(*) from pg_constraint where conname in ('topics_reviewedById_fkey','objectives_reviewedById_fkey','objective_prerequisites_addedById_fkey','questions_reviewedById_fkey') and convalidated")" = "4" ] \
  && pass "the four curriculum-to-user keys are back and validated" || fail "keys not restored"

echo "== 4. Checks"
app_digest "$REC" > "$WORK/rec-app.txt"
diff -q "$WORK/live-app.txt" "$WORK/rec-app.txt" >/dev/null && pass "every learner table is identical to the live database (rows and contents)" || { diff "$WORK/live-app.txt" "$WORK/rec-app.txt" | head; fail "learner data differs"; }
[ "$(q "$REC" "select count(*) from app.attempts")" = "$after" ] && pass "attempts written after T0 are present" || fail "attempts missing"
[ "$(q "$REC" "select count(*) from information_schema.columns where table_schema='curriculum' and table_name='curriculum_versions' and column_name='registryId'")" = "0" ] \
  && pass "curriculum is back at T0 (no release-candidate columns)" || fail "curriculum not at T0"
[ "$(q "$REC" "select count(*) from curriculum.questions")" = "$cur_t0" ] && pass "curriculum question count equals T0 ($cur_t0)" || fail "question count"
[ "$(q "$REC" "select count(*) from curriculum.curriculum_versions where \"isActive\"")" = "1" ] && pass "exactly one active curriculum version" || fail "active versions"
[ "$(q "$REC" "select count(*) from _prisma_migrations")" = "35" ] && pass "migration history is T0's (35)" || fail "migration history"
echo "note: the live audit_log rows (including the backfill's) were carried too; they record what happened."
if [ "$FAILS" = 0 ]; then echo "ALL RECOVERY CHECKS PASSED"; else echo "$FAILS RECOVERY CHECK(S) FAILED"; exit 1; fi
