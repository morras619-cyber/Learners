-- CRA5E.3.5 hosted read-only preflight. READS ONLY. Changes nothing, creates nothing.
--
-- Who runs it: the founder, or the proposed preflight workflow, with the existing read-only
-- login learners_preflight (scripts/db/read-only-role.sql). It can also be pasted into the Neon
-- SQL Editor: the whole file runs inside a READ ONLY transaction that is rolled back at the end,
-- so even the owner login cannot change anything through it.
--
--   psql "$PREFLIGHT_DATABASE_URL" -X -v ON_ERROR_STOP=1 -f docs/specs/cra5e3/hosted-preflight.sql
--
-- Cost: catalog reads and a handful of rows; no table scans of learner data (learner tables are
-- never read: learners_preflight cannot read them anyway). Each statement is limited to 20 s.
--
-- Expected results before the release candidate is applied are in
-- docs/specs/cra5e3/hosted-preflight-expected.md (schema fingerprint computed locally from the
-- 35 migrations already on integration/main, on PostgreSQL 16 and 17).

BEGIN TRANSACTION READ ONLY;
SET LOCAL statement_timeout = '20s';
SET LOCAL lock_timeout = '2s';

\echo '== P1 server, session and safety'
SELECT current_setting('server_version') AS server_version,
       current_setting('server_version_num')::int / 10000 AS major,
       current_user AS login,
       (SELECT rolsuper FROM pg_catalog.pg_roles WHERE rolname = current_user) AS is_superuser,
       current_setting('transaction_read_only') AS read_only_transaction,
       current_database() AS database;

\echo '== P2 ownership of the two schemas and their tables (one row per owner)'
SELECT n.nspname AS schema, pg_catalog.pg_get_userbyid(n.nspowner) AS schema_owner,
       pg_catalog.pg_get_userbyid(c.relowner) AS table_owner, count(*) AS tables
FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname IN ('app', 'curriculum') AND c.relkind IN ('r', 'p')
GROUP BY 1, 2, 3 ORDER BY 1, 3;

\echo '== P3 roles: every learners_* role, the owner, and every login (names and powers only)'
SELECT r.rolname, r.rolcanlogin AS login, r.rolsuper AS superuser, r.rolcreaterole AS createrole,
       r.rolcreatedb AS createdb, r.rolbypassrls AS bypassrls, r.rolinherit AS inherit,
       (SELECT string_agg(g.rolname, ',' ORDER BY g.rolname) FROM pg_catalog.pg_auth_members m
          JOIN pg_catalog.pg_roles g ON g.oid = m.roleid WHERE m.member = r.oid) AS member_of
FROM pg_catalog.pg_roles r
WHERE r.rolname LIKE 'learners%' OR r.rolcanlogin
   OR r.oid IN (SELECT nspowner FROM pg_catalog.pg_namespace WHERE nspname IN ('app', 'curriculum'))
ORDER BY r.rolname;

\echo '== P4 groups the release candidate expects NOT to exist yet (proposed-roles.sql creates them)'
SELECT g AS proposed_group, EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = g) AS already_exists
FROM unnest(ARRAY['learners_app', 'learners_reviewer', 'learners_founder',
                  'learners_cra6_reviewer', 'learners_numeric_reviewer']) AS g;

\echo '== P5 curriculum versions (expected: exactly one active, "2026 ATP"; nothing 2027 active)'
SELECT id, name, "isActive", "createdAt" FROM curriculum.curriculum_versions ORDER BY "createdAt", id;
SELECT count(*) AS versions, count(*) FILTER (WHERE "isActive") AS active,
       count(*) FILTER (WHERE "isActive" AND name = '2026 ATP') AS active_2026_atp,
       count(*) FILTER (WHERE "isActive" AND name LIKE '2027%') AS active_2027
FROM curriculum.curriculum_versions;

\echo '== P6 release candidate not yet applied (all must be false / 0)'
SELECT EXISTS (SELECT 1 FROM pg_catalog.pg_attribute a JOIN pg_catalog.pg_class c ON c.oid = a.attrelid
                 JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
               WHERE n.nspname = 'curriculum' AND c.relname = 'curriculum_versions'
                 AND a.attname = 'registryId' AND NOT a.attisdropped) AS has_registry_id,
       to_regclass('curriculum.learning_skills') IS NOT NULL AS has_learning_skills,
       to_regclass('curriculum.objective_numeric_scopes') IS NOT NULL AS has_numeric_scopes;

\echo '== P7 migration history (expected: 35 applied, none failed or rolled back)'
SELECT count(*) AS applied,
       count(*) FILTER (WHERE finished_at IS NULL OR rolled_back_at IS NOT NULL) AS failed_or_rolled_back
FROM public._prisma_migrations;
-- learners_preflight may read only finished_at and rolled_back_at of this table. Migration names
-- and checksums are shown only to a login that may read them (for example the owner).
SELECT pg_catalog.has_column_privilege('public._prisma_migrations', 'migration_name', 'SELECT')
   AND pg_catalog.has_column_privilege('public._prisma_migrations', 'checksum', 'SELECT') AS can_read_names \gset
\if :can_read_names
SELECT max(migration_name) AS last_migration,
       count(*) FILTER (WHERE migration_name >= '20270601090000') AS release_candidate_rows,
       md5(string_agg(migration_name || ':' || checksum, ',' ORDER BY migration_name)) AS history_digest
FROM public._prisma_migrations;
\else
\echo '(migration names not readable by this login: the count above and P6/P8 are the checks)'
\endif

\echo '== P8 schema fingerprint of app and curriculum (catalog only; compare with the expected file)'
WITH cols AS (
  SELECT n.nspname || '.' || c.relname || '.' || a.attname || ':' ||
         pg_catalog.format_type(a.atttypid, a.atttypmod) || ':' || a.attnotnull || ':' ||
         coalesce(pg_catalog.pg_get_expr(d.adbin, d.adrelid), '') AS item
  FROM pg_catalog.pg_attribute a
  JOIN pg_catalog.pg_class c ON c.oid = a.attrelid
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  LEFT JOIN pg_catalog.pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
  WHERE n.nspname IN ('app', 'curriculum') AND c.relkind IN ('r', 'p') AND a.attnum > 0 AND NOT a.attisdropped
), cons AS (
  SELECT n.nspname || '.' || c.relname || '.' || k.conname || ':' || pg_catalog.pg_get_constraintdef(k.oid) AS item
  FROM pg_catalog.pg_constraint k JOIN pg_catalog.pg_class c ON c.oid = k.conrelid
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  -- NOT NULL rules are left out: PostgreSQL 18 lists each as a constraint ('n'), 16 and 17 do
  -- not. They are already in the columns fingerprint (attnotnull), so all versions agree.
  WHERE n.nspname IN ('app', 'curriculum') AND k.contype <> 'n'
), idx AS (
  SELECT schemaname || '.' || indexname || ':' || indexdef AS item FROM pg_catalog.pg_indexes
  WHERE schemaname IN ('app', 'curriculum')
), trg AS (
  SELECT n.nspname || '.' || c.relname || '.' || t.tgname || ':' || p.proname AS item
  FROM pg_catalog.pg_trigger t JOIN pg_catalog.pg_class c ON c.oid = t.tgrelid
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace JOIN pg_catalog.pg_proc p ON p.oid = t.tgfoid
  WHERE n.nspname IN ('app', 'curriculum') AND NOT t.tgisinternal
), fns AS (
  SELECT n.nspname || '.' || p.proname || '(' || pg_catalog.pg_get_function_identity_arguments(p.oid) || '):' ||
         md5(p.prosrc) AS item
  FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname IN ('app', 'curriculum')
), enums AS (
  SELECT n.nspname || '.' || t.typname || ':' || string_agg(e.enumlabel, ',' ORDER BY e.enumsortorder) AS item
  FROM pg_catalog.pg_type t JOIN pg_catalog.pg_enum e ON e.enumtypid = t.oid
  JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
  WHERE n.nspname IN ('app', 'curriculum') GROUP BY n.nspname, t.typname
)
SELECT 'columns' AS part, count(*) AS items, md5(string_agg(item, E'\n' ORDER BY item)) AS digest FROM cols
UNION ALL SELECT 'constraints', count(*), md5(string_agg(item, E'\n' ORDER BY item)) FROM cons
UNION ALL SELECT 'indexes', count(*), md5(string_agg(item, E'\n' ORDER BY item)) FROM idx
UNION ALL SELECT 'triggers', count(*), md5(string_agg(item, E'\n' ORDER BY item)) FROM trg
UNION ALL SELECT 'functions', count(*), md5(string_agg(item, E'\n' ORDER BY item)) FROM fns
UNION ALL SELECT 'enums', count(*), md5(string_agg(item, E'\n' ORDER BY item)) FROM enums
ORDER BY 1;

\echo '== P9 open activity right now (for timing the window; no query text is shown)'
SELECT pg_catalog.pg_get_userbyid(usesysid) AS login, state, count(*) AS connections
FROM pg_catalog.pg_stat_activity WHERE datname = current_database() GROUP BY 1, 2 ORDER BY 1, 2;

ROLLBACK;
\echo '== done: read-only transaction rolled back; nothing was changed'
