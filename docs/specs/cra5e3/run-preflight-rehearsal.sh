#!/usr/bin/env bash
# CRA5E.3.5 local rehearsal of docs/specs/cra5e3/hosted-preflight.sql. Local PostgreSQL only.
# Builds the database the way the code before the release candidate does (old checkout:
# migrations + seed), creates a local copy of the read-only login (scripts/db/read-only-role.sql,
# throwaway password, removed at the end), and runs the preflight as that login and as the owner.
# Then applies the release candidate and runs it again, to show the preflight notices the change.
#
#   PGPORT=55433 PGBIN=<pg17 bin> docs/specs/cra5e3/run-preflight-rehearsal.sh <old checkout> <output dir>
set -uo pipefail
OLD="${1:?old checkout}"; OUT="${2:?output dir}"
HOST="${PGHOST:-localhost}"; PORT="${PGPORT:-5432}"; OWNER="${PGUSER:-postgres}"
case "$HOST" in localhost|127.0.0.1) ;; *) echo "REFUSED: host must be localhost"; exit 2 ;; esac
if [ -n "${PGBIN:-}" ]; then export PATH="$PGBIN:$PATH"; fi
DB="learners_cra5e3_preflight_test"
unset DATABASE_URL_UNPOOLED
export PGHOST="$HOST" PGPORT="$PORT" PGUSER="$OWNER"
export DATABASE_URL="postgresql://${OWNER}@${HOST}:${PORT}/${DB}" APP_URL="http://localhost:3100" ALLOW_DRAFT_CONTENT="true"
AUTH_SECRET="test-only-$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')"; export AUTH_SECRET
mkdir -p "$OUT"
cleanup() { psql -X -q -d "$DB" -c "REVOKE ALL ON ALL TABLES IN SCHEMA curriculum FROM learners_preflight; REVOKE ALL ON SCHEMA curriculum, app FROM learners_preflight; REVOKE ALL ON app.attempts, app.help_tries, app.practice_test_answers FROM learners_preflight; REVOKE ALL ON public._prisma_migrations FROM learners_preflight" >/dev/null 2>&1; dropdb --if-exists "$DB" 2>/dev/null; psql -X -q -d postgres -c "DROP ROLE IF EXISTS learners_preflight" >/dev/null 2>&1; }
trap cleanup EXIT

dropdb --if-exists "$DB" 2>/dev/null; createdb "$DB" || exit 2
(cd "$OLD" && npx prisma migrate deploy >/dev/null 2>&1 && npx tsx scripts/db/seed.ts >/dev/null 2>&1) || { echo "old build failed"; exit 2; }
psql -X -q -d postgres -c "DROP ROLE IF EXISTS learners_preflight" >/dev/null 2>&1
sed "s/REPLACE-WITH-A-NEW-LONG-RANDOM-PASSWORD/local-throwaway-$(head -c 9 /dev/urandom | od -An -tx1 | tr -d ' \n')/" scripts/db/read-only-role.sql \
  | psql -X -q -v ON_ERROR_STOP=1 -d "$DB" >/dev/null || { echo "read-only role failed"; exit 2; }
V=$(psql -XAt -d "$DB" -c "show server_version_num" | cut -c1-2)
psql -X -v ON_ERROR_STOP=1 -U learners_preflight -d "$DB" -f docs/specs/cra5e3/hosted-preflight.sql > "$OUT/preflight-pg$V-readonly-before.txt" 2>&1; echo "read-only login, before release candidate: exit $?"
psql -X -v ON_ERROR_STOP=1 -d "$DB" -f docs/specs/cra5e3/hosted-preflight.sql > "$OUT/preflight-pg$V-owner-before.txt" 2>&1; echo "owner, before release candidate: exit $?"
npx prisma migrate deploy >/dev/null 2>&1 || { echo "release candidate migrate failed"; exit 2; }
psql -X -v ON_ERROR_STOP=1 -d "$DB" -f docs/specs/cra5e3/hosted-preflight.sql > "$OUT/preflight-pg$V-owner-after-rc.txt" 2>&1; echo "owner, after release candidate: exit $?"
echo "outputs in $OUT"
