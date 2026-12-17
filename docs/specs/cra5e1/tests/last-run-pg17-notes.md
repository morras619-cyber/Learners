# Notes on `last-run-pg17.txt` (PostgreSQL 17.12, 16 December 2026)

- Server: PostgreSQL 17.12 (local throwaway instance, port 55433). Client tools: version 16
  (`psql`, `pg_dump`, `pg_restore`), the only ones available.
- All SQL checks passed: tests 20 (41), 40 (29), 50 (29), 60 (8), plus backfill, rollbacks and
  roles.
- The runner exited with 4 failures. All of them come from `pg_dump` 16 refusing to dump a 17
  server ("server version mismatch"): database B's restore-point dump, then database D's restore,
  digest and active-version checks, which depend on that dump.
- Database C's `pg_dump` comparison reported "identical" only because both dumps were empty. It
  was repeated as a catalog comparison (columns, constraints, indexes, triggers, functions, enum
  types, default privileges, access lists): identical apart from the access lists of tables and the
  `app` and `curriculum` schemas, which changed from empty (default: owner only) to an explicit
  owner-only entry. Effective access is the same, and no grant to any `learners_*` role remains.
- Outstanding: the restore rehearsal on 17 needs version 17 client tools.
