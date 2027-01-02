#!/usr/bin/env bash
# CRA5E.3 database test-suite runner. Local PostgreSQL only; never a shared database.
# Builds a fresh *_test database from prisma/migrations (release candidate included), then runs
# the app's database test suite (vitest --project db).
#
#   owner       the tests and the app code both connect as the database owner (as CI does today)
#   restricted  the app code under test connects as a LOGIN in learners_app (the website's
#               restricted role, docs/specs/cra5e1/proposed-roles.sql); a separate owner
#               connection (TEST_ADMIN_DATABASE_URL) is used only for migrations, seeding,
#               resetting tables and fixtures (src/db/test-helpers.ts, adminDb()).
#
# Usage (from the repository root):
#   PGPORT=55432 docs/specs/cra5e3/run-db-suite.sh restricted [vitest file filters...]
# PGBIN=<dir> uses psql and friends from that directory.
set -uo pipefail
MODE="${1:-owner}"; shift || true
case "$MODE" in owner|restricted) ;; *) echo "mode must be owner or restricted"; exit 2 ;; esac
HOST="${PGHOST:-localhost}"; PORT="${PGPORT:-5432}"; OWNER="${PGUSER:-postgres}"
case "$HOST" in localhost|127.0.0.1) ;; *) echo "REFUSED: host must be localhost"; exit 2 ;; esac
if [ -n "${PGBIN:-}" ]; then export PATH="$PGBIN:$PATH"; fi
DB="learners_cra5e3_${MODE}_test"
LOGIN="learners_web_cra5e3_test"
OWNER_URL="postgresql://${OWNER}@${HOST}:${PORT}/${DB}"

# Never let a hosted connection string leak in (prisma.config.ts prefers DATABASE_URL_UNPOOLED).
unset DATABASE_URL_UNPOOLED
export PGHOST="$HOST" PGPORT="$PORT" PGUSER="$OWNER"
export APP_URL="http://localhost:3100" ALLOW_DRAFT_CONTENT="true"
AUTH_SECRET="test-only-$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')"; export AUTH_SECRET

dropdb --if-exists "$DB" && createdb "$DB" || exit 2
DATABASE_URL="$OWNER_URL" npx prisma migrate deploy >/dev/null 2>&1 || { echo "prisma migrate deploy failed"; exit 2; }
echo "migrations applied (release candidate included): $(psql -XAt -d "$DB" -c 'select count(*) from _prisma_migrations')"

if [ "$MODE" = "restricted" ]; then
  psql -X -q -v ON_ERROR_STOP=1 -d "$DB" -f docs/specs/cra5e1/proposed-roles.sql >/dev/null || exit 2
  # A throwaway login for the run, member of learners_app only (local trust authentication: no
  # password). Removed again at the end so no login stays a member of the group.
  psql -X -q -d postgres -c "DROP ROLE IF EXISTS $LOGIN" >/dev/null 2>&1
  psql -X -q -v ON_ERROR_STOP=1 -d postgres -c "CREATE ROLE $LOGIN LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE INHERIT NOREPLICATION NOBYPASSRLS IN ROLE learners_app" || exit 2
  trap 'dropdb --if-exists "$DB" >/dev/null 2>&1; psql -X -q -d postgres -c "DROP ROLE IF EXISTS '"$LOGIN"'" >/dev/null 2>&1' EXIT
  APP_URL_DB="postgresql://${LOGIN}@${HOST}:${PORT}/${DB}"
  echo "app code and tests connect as $LOGIN (member of learners_app); setup and reset as $OWNER"
  export DATABASE_URL="$APP_URL_DB" TEST_DATABASE_URL="$APP_URL_DB" TEST_ADMIN_DATABASE_URL="$OWNER_URL"
else
  export DATABASE_URL="$OWNER_URL" TEST_DATABASE_URL="$OWNER_URL"
  unset TEST_ADMIN_DATABASE_URL
fi
psql -XAt -d "$DB" -c "select 'PostgreSQL server: ' || current_setting('server_version')"
npx vitest run --project db --reporter=verbose "$@"
