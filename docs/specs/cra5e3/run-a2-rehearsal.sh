#!/usr/bin/env bash
# A2 local end-to-end rehearsal. Local PostgreSQL only; never a shared database, never Vercel,
# never GitHub. Made-up data only.
#
# It plays the A2 sequence in order against a local copy of today's database:
#   1. a database built by the code before the release candidate (as Neon is today);
#   2. a Vercel-style build on integration with BUILD_DATABASE_CHANGES=workflow must STOP
#      (database not ready) and change nothing;
#   3. a typo in the setting must stop too and change nothing;
#   4. the workflow's approval check must refuse without approval, then pass with it;
#   5. the workflow's apply steps, exactly as in .github/workflows/database-changes.yml
#      (migrate deploy, seed, made-up test family, read-only ready check);
#   6. every learner/parent row from step 1 is still there, unchanged;
#   7. the same Vercel-style build now passes its check and builds the website.
#
# Two ways to run it:
#   - from this branch (release candidate included): the build stops at step 2, the workflow applies
#     the two release-candidate migrations;
#   - from integration plus only the A2 files: nothing is pending, so the build at step 2 already
#     passes and the workflow's apply job changes nothing (the planned first hosted run).
#
# The build's "real database" test refuses localhost and 127.0.0.1 by name, so the build steps use
# this machine's own host name (it must resolve to this machine; checked below).
#
# Usage (from this checkout's root; <old> is a checkout of the code before the release candidate):
#   git worktree add --detach <old> 37802ac && ln -s "$PWD/node_modules" <old>/node_modules
#   PGPORT=55434 docs/specs/cra5e3/run-a2-rehearsal.sh <old>
set -uo pipefail
OLD="${1:?path to a checkout of the code before the release candidate}"
PORT="${PGPORT:-5432}"; OWNER="${PGUSER:-postgres}"
if [ -n "${PGBIN:-}" ]; then export PATH="$PGBIN:$PATH"; fi
NAME="$(hostname)"
case "$(getent hosts "$NAME" | awk '{print $1}')" in
  127.*|::1) ;;
  *) echo "REFUSED: host name $NAME must resolve to this machine"; exit 2 ;;
esac
DB="learners_a2_rehearsal_test"
LOCAL_URL="postgresql://${OWNER}@localhost:${PORT}/${DB}"
BUILD_URL="postgresql://${OWNER}@${NAME}:${PORT}/${DB}"
export PGHOST=localhost PGPORT="$PORT" PGUSER="$OWNER"
AUTH_SECRET="test-only-$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')"
WORK="$(mktemp -d)"
APPROVAL=deploy/database-approval.json
cp "$APPROVAL" "$WORK/approval-original.json"
restore() { cp "$WORK/approval-original.json" "$APPROVAL"; rm -rf "$WORK"; }
trap restore EXIT

FAILS=0
pass() { echo "PASS  $1"; }
fail() { echo "FAIL  $1"; FAILS=$((FAILS + 1)); }
q() { psql -XAt -d "$DB" -c "$1"; }
whole_db() { # every schema and row, as a checksum: proves "nothing changed"
  pg_dump -d "$DB" --no-owner --no-privileges 2>/dev/null | grep -Ev '^\\(un)?restrict ' | sha256sum | cut -c1-16
}
app_data() { # learner/parent rows, stable order, audit log left out (sign-ins and imports add rows)
  pg_dump -d "$DB" --data-only --schema=app --exclude-table=app.audit_log --no-owner --no-privileges 2>/dev/null \
    | grep -v '^--' | grep -Ev '^\\(un)?restrict ' | grep -v '^SET ' | grep -v '^SELECT pg_catalog' | grep -v '^$' | sort
}
# A Vercel build of integration (Preview), with the A2 switch. Same variables Vercel would give.
vercel_build() {
  env -u DATABASE_URL -u DATABASE_URL_UNPOOLED \
    VERCEL=1 VERCEL_ENV=preview VERCEL_GIT_COMMIT_REF=integration APP_ENV=preview \
    APP_URL="https://learners-a2-rehearsal.invalid" ALLOW_DRAFT_CONTENT=true AUTH_SECRET="$AUTH_SECRET" \
    DATABASE_URL="$BUILD_URL" DATABASE_URL_UNPOOLED="$BUILD_URL" "$@" npx tsx scripts/vercel-build.ts
}
# The workflow's apply job, preview target (its env block, with the owner URL).
workflow_env() {
  env -u DATABASE_URL_UNPOOLED APP_ENV=preview APP_URL="https://learners-a2-rehearsal.invalid" \
    ALLOW_DRAFT_CONTENT=true DATABASE_URL="$LOCAL_URL" DATABASE_URL_UNPOOLED="$LOCAL_URL" \
    AUTH_SECRET="$AUTH_SECRET" "$@"
}

echo "== 1. Existing database, built by the older code ($(git -C "$OLD" rev-parse --short HEAD))"
dropdb --if-exists "$DB" && createdb "$DB" || exit 2
(cd "$OLD" && npx prisma generate >/dev/null 2>&1 \
  && DATABASE_URL="$LOCAL_URL" npx prisma migrate deploy >/dev/null 2>&1) || { echo "old migrate failed"; exit 2; }
(cd "$OLD" && DATABASE_URL="$LOCAL_URL" APP_URL="http://localhost:3100" ALLOW_DRAFT_CONTENT=true AUTH_SECRET="$AUTH_SECRET" \
  npx tsx scripts/db/seed.ts > "$WORK/old-seed.log" 2>&1) || { tail -20 "$WORK/old-seed.log"; echo "old seed failed"; exit 2; }
npx prisma generate >/dev/null 2>&1 || { echo "prisma generate (this checkout) failed"; exit 2; }
echo "server: $(q 'show server_version')"
echo "migrations: $(q 'select count(*) from _prisma_migrations'); questions: $(q 'select count(*) from curriculum.questions'); topics: $(q 'select count(*) from curriculum.topics'); objectives: $(q 'select count(*) from curriculum.objectives')"
app_data > "$WORK/app-before.txt"
echo "learner/parent rows recorded: $(wc -l < "$WORK/app-before.txt") lines"
sum0=$(whole_db)

# Migrations in this checkout that the database does not have yet (none when the code only adds A2).
PENDING=$(comm -23 <(ls prisma/migrations | grep -E '^[0-9]{14}_' | sort) \
  <(q "select migration_name from _prisma_migrations where finished_at is not null and rolled_back_at is null" | sort))
echo "migrations this checkout adds: ${PENDING:-none}" | tr '\n' ' '; echo
if [ -n "$PENDING" ]; then
  echo "== 2. Vercel build on integration, BUILD_DATABASE_CHANGES=workflow, database not ready yet"
  vercel_build BUILD_DATABASE_CHANGES=workflow > "$WORK/build-1.log" 2>&1; rc=$?
  sed 's/^/  | /' "$WORK/build-1.log" | grep -v "prisma\|Prisma\|^  | $" | head -20
  [ $rc -ne 0 ] && grep -q "database is not ready for this commit" "$WORK/build-1.log" \
    && pass "build stopped before deploying (exit $rc)" || fail "build did not stop (exit $rc)"
  grep -q "Creating an optimized production build" "$WORK/build-1.log" && fail "website build started" || pass "website was not built"
  first=$(echo "$PENDING" | head -1)
  grep -q "$first" "$WORK/build-1.log" && pass "the stop names the missing migration ($first)" || fail "missing migration not named"
else
  echo "== 2. Vercel build on integration, BUILD_DATABASE_CHANGES=workflow, nothing pending"
  vercel_build BUILD_DATABASE_CHANGES=workflow > "$WORK/build-1.log" 2>&1; rc=$?
  grep -E "Database (changes|ready)|Stopped" "$WORK/build-1.log" | sed 's/^/  | /'
  [ $rc -eq 0 ] && grep -q "Database ready for this commit" "$WORK/build-1.log" \
    && pass "build checked, read-only, and built the website (exit 0)" || { tail -30 "$WORK/build-1.log"; fail "build (exit $rc)"; }
fi
[ "$(whole_db)" = "$sum0" ] && pass "database unchanged (whole-database checksum)" || fail "database changed"

echo "== 3. The same build with a typo in the setting"
vercel_build BUILD_DATABASE_CHANGES=worklfow > "$WORK/build-2.log" 2>&1; rc=$?
grep -E "Stopped" "$WORK/build-2.log" | sed 's/^/  | /'
[ $rc -ne 0 ] && pass "typo refused (exit $rc)" || fail "typo accepted"
[ "$(whole_db)" = "$sum0" ] && pass "database unchanged" || fail "database changed"

echo "== 4. Workflow 'checks' job: the approval file"
printf '{"approved":{"preview":null,"production":null},"verified":{"preview":null,"production":null}}\n' > "$APPROVAL"
npx tsx scripts/build/check-database-approval.ts preview > "$WORK/appr-1.log" 2>&1; rc=$?
sed 's/^/  | /' "$WORK/appr-1.log"
[ $rc -ne 0 ] && pass "refused without approval" || fail "passed without approval"
V=$(grep -o 'Content version (preview): [0-9a-f]*' "$WORK/appr-1.log" | awk '{print $NF}')
printf '{"approved":{"preview":"%s","production":null},"verified":{"preview":null,"production":null}}\n' "$V" > "$APPROVAL"
npx tsx scripts/build/check-database-approval.ts preview > "$WORK/appr-2.log" 2>&1 \
  && pass "passes with a temporary approval naming this content version" || { cat "$WORK/appr-2.log"; fail "approval check"; }
npx tsx scripts/build/check-database-approval.ts production > /dev/null 2>&1 \
  && fail "production passed with only a preview approval" || pass "production still refused"
cp "$WORK/approval-original.json" "$APPROVAL"
[ "$(whole_db)" = "$sum0" ] && pass "database unchanged" || fail "database changed"

echo "== 5. Workflow 'apply' job (preview), steps as in database-changes.yml"
workflow_env npx prisma migrate deploy > "$WORK/apply-migrate.log" 2>&1 \
  && pass "migrate deploy" || { tail -20 "$WORK/apply-migrate.log"; fail "migrate deploy"; }
grep -E "Applying migration" "$WORK/apply-migrate.log" | sed 's/^/  | /'
workflow_env npx tsx scripts/db/seed.ts > "$WORK/apply-seed.log" 2>&1; rc=$?
tail -4 "$WORK/apply-seed.log" | sed 's/^/  | /'
[ $rc -eq 0 ] && pass "content import" || fail "content import (exit $rc)"
workflow_env MAIL_TRANSPORT=memory TEST_FAMILY_PARENT_EMAIL="a2-rehearsal@example.com" \
  TEST_FAMILY_PARENT_PASSWORD="made-up-$(head -c 9 /dev/urandom | od -An -tx1 | tr -d ' \n')" \
  TEST_FAMILY_CHILD_PIN=2468 TEST_FAMILY_CHILD_NICKNAME=Rehearsal \
  npx tsx scripts/db/test-family.ts > "$WORK/apply-family.log" 2>&1 \
  && pass "made-up preview test family" || { tail -10 "$WORK/apply-family.log"; fail "test family"; }
workflow_env npx tsx scripts/build/check-database-ready.ts > "$WORK/apply-ready.log" 2>&1; rc=$?
sed 's/^/  | /' "$WORK/apply-ready.log" | grep -v "^  | $"
[ $rc -eq 0 ] && pass "read-only ready check says ready" || fail "ready check (exit $rc)"
active=$(q "select count(*) from curriculum.curriculum_versions where \"isActive\"")
[ "$active" = "1" ] && pass "still exactly one active curriculum version" || fail "active versions: $active"
echo "migrations now: $(q 'select count(*) from _prisma_migrations'); questions: $(q 'select count(*) from curriculum.questions')"

echo "== 6. Learner data"
app_data > "$WORK/app-after.txt"
missing=$(comm -23 "$WORK/app-before.txt" "$WORK/app-after.txt" | wc -l)
added=$(comm -13 "$WORK/app-before.txt" "$WORK/app-after.txt" | wc -l)
echo "rows before: $(wc -l < "$WORK/app-before.txt"), missing or changed: $missing, new: $added"
[ "$missing" = "0" ] && pass "every learner/parent row from before is still there, unchanged" \
  || { comm -23 "$WORK/app-before.txt" "$WORK/app-after.txt" | cut -c1-160 | head -10; fail "learner rows changed"; }
[ "$(q "select count(*) from app.audit_log where action ilike '%delete%'")" = "0" ] && pass "no delete recorded" || fail "delete recorded"

if [ -n "$PENDING" ]; then
  echo "== 7. The same Vercel build now that the database is ready"
  sum1=$(whole_db)
  vercel_build BUILD_DATABASE_CHANGES=workflow > "$WORK/build-3.log" 2>&1; rc=$?
  grep -E "Database (changes|ready)|Stopped" "$WORK/build-3.log" | sed 's/^/  | /'
  [ $rc -eq 0 ] && grep -q "Database ready for this commit" "$WORK/build-3.log" \
    && pass "build checked, read-only, and built the website (exit 0)" || { tail -30 "$WORK/build-3.log"; fail "build (exit $rc)"; }
  [ "$(whole_db)" = "$sum1" ] && pass "the build changed nothing in the database" || fail "the build changed the database"
fi

[ "${KEEP_DB:-}" = 1 ] && echo "database $DB kept (KEEP_DB=1)" || dropdb --if-exists "$DB"
cmp -s "$WORK/approval-original.json" "$APPROVAL" && pass "approval file restored" || fail "approval file differs"
echo
[ $FAILS -eq 0 ] && echo "ALL A2 REHEARSAL CHECKS PASSED" || echo "$FAILS CHECK(S) FAILED"
exit $FAILS
