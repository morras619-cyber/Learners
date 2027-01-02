#!/usr/bin/env bash
# Local rehearsal of hosted-preflight-dashboard.sql (A1, Neon dashboard version). Local only.
# Mirrors Neon: a throwaway NON-superuser login "neondb_owner" (CREATEDB, CREATEROLE, as Neon's
# owner) owns the database and builds it with the code before the release candidate (old
# checkout: migrations + seed). The dashboard query is run as that owner before the release
# candidate (every check should be OK) and after it (P6, P7, P8 should say STOP).
#
#   PGPORT=55433 docs/specs/cra5e3/run-dashboard-preflight-rehearsal.sh <old checkout> <output file>
set -uo pipefail
OLD="${1:?old checkout}"; OUT="${2:?output file}"
HOST="${PGHOST:-localhost}"; PORT="${PGPORT:-5432}"; SUPER="${PGUSER:-postgres}"
case "$HOST" in localhost|127.0.0.1) ;; *) echo "REFUSED: host must be localhost"; exit 2 ;; esac
DB="learners_cra5e3_dashboard_test"; OWNER="neondb_owner"
unset DATABASE_URL_UNPOOLED
export PGHOST="$HOST" PGPORT="$PORT"
export DATABASE_URL="postgresql://${OWNER}@${HOST}:${PORT}/${DB}" APP_URL="http://localhost:3100" ALLOW_DRAFT_CONTENT="true"
AUTH_SECRET="test-only-$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')"; export AUTH_SECRET
Q="$(cd "$(dirname "$0")" && pwd)/hosted-preflight-dashboard.sql"
cleanup() { dropdb -U "$SUPER" --if-exists "$DB" 2>/dev/null; psql -X -q -U "$SUPER" -d postgres -c "DROP ROLE IF EXISTS $OWNER" >/dev/null 2>&1; }
trap cleanup EXIT
cleanup
psql -X -q -v ON_ERROR_STOP=1 -U "$SUPER" -d postgres -c "CREATE ROLE $OWNER LOGIN NOSUPERUSER CREATEDB CREATEROLE" || exit 2
createdb -U "$SUPER" -O "$OWNER" "$DB" || exit 2
(cd "$OLD" && npx prisma migrate deploy >/dev/null 2>&1 && npx tsx scripts/db/seed.ts >/dev/null 2>&1) || { echo "old build failed"; exit 2; }
{
  echo "# hosted-preflight-dashboard.sql rehearsal, $(psql -XAt -U "$OWNER" -d "$DB" -c "select 'PostgreSQL ' || current_setting('server_version')"), run as non-superuser owner $OWNER"
  echo "## before the release candidate (database built by the code on integration/main today)"
  psql -X -v ON_ERROR_STOP=1 -U "$OWNER" -d "$DB" -f "$Q"; echo "exit $?"
  (npx prisma migrate deploy >/dev/null 2>&1) || echo "release candidate migrate failed"
  echo "## after the release candidate migrations (P6, P7, P8 should say STOP)"
  psql -X -v ON_ERROR_STOP=1 -U "$OWNER" -d "$DB" -f "$Q"; echo "exit $?"
} > "$OUT" 2>&1
grep -E "SUMMARY|^exit" "$OUT"
