#!/usr/bin/env bash
# CRA5E.2 backward-compatibility runner. Local PostgreSQL only; never a shared database.
# Builds a fresh *_test database with `prisma migrate deploy`, optionally applies the proposed
# SQL stages on top, then runs the app's existing database test suite (vitest --project db)
# with the CURRENT Prisma schema and client, unchanged.
#
# Usage (from the repository root):
#   PGPORT=55432 docs/specs/cra5e2/run-db-compat.sh baseline        # existing schema only
#   PGPORT=55432 docs/specs/cra5e2/run-db-compat.sh migrated        # + migration + skill identity
#   PGPORT=55432 docs/specs/cra5e2/run-db-compat.sh migrated <vitest file filters...>
set -uo pipefail
MODE="${1:-baseline}"; shift || true
HOST="${PGHOST:-localhost}"; PORT="${PGPORT:-5432}"; USER_="${PGUSER:-postgres}"
case "$HOST" in localhost|127.0.0.1) ;; *) echo "REFUSED: host must be localhost"; exit 2 ;; esac
DB="learners_cra5e2_${MODE}_test"
URL="postgresql://${USER_}@${HOST}:${PORT}/${DB}"
DIR="docs/specs/cra5e1"

# Never let a hosted connection string leak in (prisma.config.ts prefers DATABASE_URL_UNPOOLED).
unset DATABASE_URL_UNPOOLED
export DATABASE_URL="$URL" TEST_DATABASE_URL="$URL"
export PGHOST="$HOST" PGPORT="$PORT" PGUSER="$USER_"
# The same throwaway, test-only settings CI uses (.github/workflows/*.yml). The secret is made
# fresh for each run and never stored.
export APP_URL="http://localhost:3100" ALLOW_DRAFT_CONTENT="true"
AUTH_SECRET="test-only-$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')"; export AUTH_SECRET

dropdb --if-exists "$DB" && createdb "$DB" || exit 2
npx prisma migrate deploy >/dev/null 2>&1 || { echo "prisma migrate deploy failed"; exit 2; }
if [ "$MODE" = "migrated" ]; then
  psql -X -q -v ON_ERROR_STOP=1 -d "$DB" -f "$DIR/proposed-migration.sql" >/dev/null || exit 2
  psql -X -q -v ON_ERROR_STOP=1 -d "$DB" -f "$DIR/proposed-skill-identity.sql" >/dev/null || exit 2
  echo "applied: proposed-migration.sql, proposed-skill-identity.sql"
fi
npx vitest run --project db --reporter=verbose "$@"
