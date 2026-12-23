# Operations: health check, error log, backups

Short runbook for running Learners. No paid service is needed for any of this. Nothing here
is set up on a hosted environment yet: hosting is a founder decision (South African hosting
before any real family data, CLAUDE.md).

## Health check and uptime monitoring

`GET /api/health` answers:

- `200 {"status":"ok","database":"ok"}` when the app runs and its database answers a
  `SELECT 1` within 2 seconds;
- `503 {"status":"error","database":"unreachable"}` otherwise.

The reply never contains error details, addresses, secrets or personal data, and is never
cached. It is cheap enough to call every minute.

**Free uptime checker** (any service with a free plan that can call a web address, e.g. the
free tier of an uptime-monitoring site, or the host's own health check): add one HTTP(S)
monitor for `https://<app address>/api/health`, method GET, every 1-5 minutes, alert when the
status is not 200 (or the body does not contain `"status":"ok"`), alerts by email to the
founder. The checker needs no account in the app, no key and no script on our pages. Choosing
the service is a founder decision (check its free plan; no cost is approved).

## Server error log

Every server error (pages, API routes, server actions) is written by `src/instrumentation.ts`
as **one JSON line** on the server's error output, which every host keeps in its logs:

```json
{
  "level": "error",
  "time": "2026-12-22T10:00:00.000Z",
  "event": "request_error",
  "requestId": "…",
  "route": "/kids/[childId]",
  "method": "GET",
  "kind": "render",
  "digest": "2868965310",
  "errorName": "Error",
  "message": "…"
}
```

- `route` is the page template, never the real address (which can hold IDs or a reset link).
- `message` is cut to 300 characters; email addresses, web/database addresses and long
  numbers are replaced (`src/lib/server-log.ts`). No headers, cookies, form data or names.
- `digest` is the **reference code** shown on the friendly error page. When a parent reports
  "code 2868965310", search the host's log for that number.
- `requestId` is the host's own request id (`x-request-id` / `x-vercel-id`) when it sends one.

Friendly error pages: `src/app/not-found.tsx`, `error.tsx`, `global-error.tsx`, and the
children's versions in `src/app/kids/` (lion, calm words, big "Go home" button; English and
Afrikaans).

## Backups and restoring

Scripts in `scripts/ops/` (need `pg_dump`, `psql` and `gzip`; PostgreSQL 16 tools):

```sh
# 1. Back up: a timestamped, gzipped SQL file in backups/ (ignored by git)
scripts/ops/backup.sh "$DATABASE_URL"

# 2. Restore into a NEW, EMPTY database (refuses if it has any tables)
createdb learners_restore_check
scripts/ops/restore.sh backups/learners_dev-<time>.sql.gz "postgresql://…/learners_restore_check"

# 3. Check: every table has the same number of rows in both
scripts/ops/compare-counts.sh "$DATABASE_URL" "postgresql://…/learners_restore_check"
```

Safety rules built into the scripts: they accept only a database on this computer unless
`ALLOW_REMOTE_DATABASE=yes` is set (founder approval: a backup of real data must never land on
a laptop by mistake); backup files are readable only by their owner; a restore runs in one
transaction and never writes into a database that already has tables.

**Rehearsal (22 December 2026, local made-up data):** `learners_dev` → backup (13 MB, 12 s) →
restore into a new `learners_restore_check` (3 s) → all 58 tables had identical row counts
(e.g. 1 642 users, 1 397 child profiles, 13 361 answers, 23 449 questions). A second restore
into the now non-empty database was refused.

**Open, for the founder and hosting choice:** how often to back up, how long to keep backups
(POPIA retention, lawyer question), where they are stored (encrypted, in South Africa), and a
regular restore test. Most managed PostgreSQL hosts include daily backups; these scripts are
the portable fallback and the way to move between hosts. A child or account deleted in the app
remains in older backups until those expire (stated in the Privacy Notice draft).
