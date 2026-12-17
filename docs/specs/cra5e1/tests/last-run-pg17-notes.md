# Notes on `last-run-pg17.txt` (PostgreSQL 17.12)

## CRA5E.3 (17 December 2026): complete, all checks passed

- Server: PostgreSQL 17.12 (local throwaway instance, port 55433). Client tools: `psql`,
  `pg_dump` and `pg_restore` 17.12 (PostgreSQL 17.12 client packages from conda-forge, unpacked
  into a scratch folder, nothing installed system-wide; used through `PGBIN=<dir>`).
- `last-run-pg17.txt` now holds the full CRA5E.3 run: 54 checks, **ALL ISOLATED CHECKS PASSED**,
  including the reviewer-authentication tests (70), the restore-point dump, the restore rehearsal
  (database D: data digests of every protected table, pre-migration schema, exactly one active
  version) and the round-trip schema-and-grants comparison (database C), now a real `pg_dump` 17
  comparison.
- The CRA5E.2 outstanding item (restore rehearsal on 17 needs version 17 client tools) is closed.

## CRA5E.2 (16 December 2026), superseded

- Client tools were version 16 only. All SQL checks passed, but `pg_dump` 16 refused to dump the 17
  server ("server version mismatch"), so the restore-point dump, the restore rehearsal and the
  round-trip dump comparison could not run. The round trip was checked by a catalog comparison
  instead (identical apart from explicit owner-only access lists; same effective access).
