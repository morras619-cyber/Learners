-- CRA5E.3 read-only preflight, Neon dashboard version (approval A1). READS ONLY.
--
-- For the Neon Console SQL Editor: paste the whole file and run it once. It is ONE SELECT
-- statement (no psql commands), so the editor shows one table. A single SELECT cannot change,
-- create or delete anything, whichever login the editor uses. It reads the system catalog, the
-- curriculum version list and the migration history only; it never reads learner or parent data.
--
-- Each row has a result:
--   OK    matches what the release plan expects
--   STOP  differs: do not go ahead; send the whole table to Claude to explain (a STOP is not
--         damage, it only means the database is not exactly as expected)
--   INFO  for information only (logins, open connections)
-- The last row counts the STOP rows.
--
-- Same checks and the same fingerprint formulas as hosted-preflight.sql (the psql version); the
-- expected values are those in hosted-preflight-expected.md (before the release candidate).
-- Rehearsed locally: evidence/preflight-dashboard-pg16.txt, evidence/preflight-dashboard-pg17.txt.
-- It needs a login that can read the migration names (the owner, which the SQL Editor normally
-- uses); the read-only login learners_preflight uses hosted-preflight.sql instead.
WITH
cols AS (
  SELECT n.nspname || '.' || c.relname || '.' || a.attname || ':' ||
         pg_catalog.format_type(a.atttypid, a.atttypmod) || ':' || a.attnotnull || ':' ||
         coalesce(pg_catalog.pg_get_expr(d.adbin, d.adrelid), '') AS item
  FROM pg_catalog.pg_attribute a
  JOIN pg_catalog.pg_class c ON c.oid = a.attrelid
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  LEFT JOIN pg_catalog.pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
  WHERE n.nspname IN ('app', 'curriculum') AND c.relkind IN ('r', 'p') AND a.attnum > 0 AND NOT a.attisdropped
),
cons AS (
  SELECT n.nspname || '.' || c.relname || '.' || k.conname || ':' || pg_catalog.pg_get_constraintdef(k.oid) AS item
  FROM pg_catalog.pg_constraint k JOIN pg_catalog.pg_class c ON c.oid = k.conrelid
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  -- NOT NULL rules are left out: PostgreSQL 18 lists each as a constraint ('n'), 16 and 17 do
  -- not. They are already in the columns fingerprint (attnotnull), so all versions agree.
  WHERE n.nspname IN ('app', 'curriculum') AND k.contype <> 'n'
),
idx AS (
  SELECT schemaname || '.' || indexname || ':' || indexdef AS item FROM pg_catalog.pg_indexes
  WHERE schemaname IN ('app', 'curriculum')
),
trg AS (
  SELECT n.nspname || '.' || c.relname || '.' || t.tgname || ':' || p.proname AS item
  FROM pg_catalog.pg_trigger t JOIN pg_catalog.pg_class c ON c.oid = t.tgrelid
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace JOIN pg_catalog.pg_proc p ON p.oid = t.tgfoid
  WHERE n.nspname IN ('app', 'curriculum') AND NOT t.tgisinternal
),
fns AS (
  SELECT n.nspname || '.' || p.proname || '(' || pg_catalog.pg_get_function_identity_arguments(p.oid) || '):' ||
         md5(p.prosrc) AS item
  FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname IN ('app', 'curriculum')
),
enums AS (
  SELECT n.nspname || '.' || t.typname || ':' || string_agg(e.enumlabel, ',' ORDER BY e.enumsortorder) AS item
  FROM pg_catalog.pg_type t JOIN pg_catalog.pg_enum e ON e.enumtypid = t.oid
  JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
  WHERE n.nspname IN ('app', 'curriculum') GROUP BY n.nspname, t.typname
),
fingerprint(part, items, digest) AS (
  SELECT 'columns', count(*), md5(string_agg(item, E'\n' ORDER BY item)) FROM cols
  UNION ALL SELECT 'constraints', count(*), md5(string_agg(item, E'\n' ORDER BY item)) FROM cons
  UNION ALL SELECT 'indexes', count(*), md5(string_agg(item, E'\n' ORDER BY item)) FROM idx
  UNION ALL SELECT 'triggers', count(*), md5(string_agg(item, E'\n' ORDER BY item)) FROM trg
  UNION ALL SELECT 'functions', count(*), md5(string_agg(item, E'\n' ORDER BY item)) FROM fns
  UNION ALL SELECT 'enums', count(*), md5(string_agg(item, E'\n' ORDER BY item)) FROM enums
),
expected_fingerprint(part, items, digest, ord) AS (
  VALUES ('columns', 471, '2aab759e3f4d57e5f32f989ad391e226', 1),
         ('constraints', 223, 'eef3b339a4bf86736af710df17c65bde', 2),
         ('enums', 24, 'f6f1e269e2f015c81168f715f6e6259d', 3),
         ('functions', 1, '7cce1c487c3e49ceb112827e93009548', 4),
         ('indexes', 134, 'c38bc6912a5d0fbfcb650a2101f0f5cc', 5),
         ('triggers', 3, '1c4cd7d3907f420d85f38c47f54691fc', 6)
),
owners AS (
  SELECT n.nspname AS schema, pg_catalog.pg_get_userbyid(n.nspowner) AS schema_owner,
         pg_catalog.pg_get_userbyid(c.relowner) AS table_owner, count(*) AS tables
  FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname IN ('app', 'curriculum') AND c.relkind IN ('r', 'p')
  GROUP BY 1, 2, 3
),
versions AS (
  SELECT count(*) AS versions, count(*) FILTER (WHERE "isActive") AS active,
         count(*) FILTER (WHERE "isActive" AND name = '2026 ATP') AS active_2026_atp,
         count(*) FILTER (WHERE "isActive" AND name LIKE '2027%') AS active_2027
  FROM curriculum.curriculum_versions
),
migrations AS (
  SELECT count(*) AS applied,
         count(*) FILTER (WHERE finished_at IS NULL OR rolled_back_at IS NOT NULL) AS failed_or_rolled_back,
         max(migration_name) AS last_migration,
         count(*) FILTER (WHERE migration_name >= '20270601090000') AS release_candidate_rows,
         md5(string_agg(migration_name || ':' || checksum, ',' ORDER BY migration_name)) AS history_digest
  FROM public._prisma_migrations
),
checks(ord, check_name, found, expected, result) AS (
  -- P1 server and login
  SELECT 101, 'P1 PostgreSQL version', current_setting('server_version'), '16, 17 or 18',
         CASE WHEN current_setting('server_version_num')::int / 10000 IN (16, 17, 18) THEN 'OK' ELSE 'STOP' END
  UNION ALL SELECT 102, 'P1 login used by the editor', current_user::text, '(the owner, normally neondb_owner)', 'INFO'
  UNION ALL SELECT 103, 'P1 login is a superuser',
         (SELECT rolsuper::text FROM pg_catalog.pg_roles WHERE rolname = current_user), 'false',
         CASE WHEN (SELECT rolsuper FROM pg_catalog.pg_roles WHERE rolname = current_user) THEN 'STOP' ELSE 'OK' END
  UNION ALL SELECT 104, 'P1 database', current_database()::text, '(the Learners database, normally neondb)', 'INFO'
  -- P2 ownership and table counts
  UNION ALL SELECT 201, 'P2 owner of ' || schema || ' schema / its tables',
         schema_owner || ' / ' || table_owner || ' (' || tables || ' tables)',
         CASE schema WHEN 'app' THEN 'one owner, 34 tables' ELSE 'one owner, 22 tables' END,
         CASE WHEN schema_owner = table_owner
                   AND (SELECT count(DISTINCT table_owner) FROM owners) = 1
                   AND (SELECT count(DISTINCT schema_owner) FROM owners) = 1
                   AND tables = CASE schema WHEN 'app' THEN 34 ELSE 22 END
              THEN 'OK' ELSE 'STOP' END
  FROM owners
  UNION ALL SELECT 202, 'P2 both schemas present', (SELECT count(DISTINCT schema) FROM owners)::text, '2',
         CASE WHEN (SELECT count(DISTINCT schema) FROM owners) = 2 THEN 'OK' ELSE 'STOP' END
  -- P3 logins and learners_* roles (names and powers only)
  UNION ALL SELECT 300, 'P3 role ' || r.rolname,
         concat_ws(', ', CASE WHEN r.rolcanlogin THEN 'can log in' END, CASE WHEN r.rolsuper THEN 'SUPERUSER' END,
                   CASE WHEN r.rolcreaterole THEN 'createrole' END, CASE WHEN r.rolcreatedb THEN 'createdb' END,
                   CASE WHEN r.rolbypassrls THEN 'bypassrls' END),
         '(a login you recognise)', 'INFO'
  FROM pg_catalog.pg_roles r
  WHERE r.rolname LIKE 'learners%' OR r.rolcanlogin
     OR r.oid IN (SELECT nspowner FROM pg_catalog.pg_namespace WHERE nspname IN ('app', 'curriculum'))
  -- P4 groups the release candidate creates must not exist yet
  UNION ALL SELECT 400, 'P4 group ' || g || ' exists',
         EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = g)::text, 'false',
         CASE WHEN EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = g) THEN 'STOP' ELSE 'OK' END
  FROM unnest(ARRAY['learners_app', 'learners_reviewer', 'learners_founder',
                    'learners_cra6_reviewer', 'learners_numeric_reviewer']) AS g
  -- P5 curriculum versions
  UNION ALL SELECT 501, 'P5 curriculum versions (total / active / active "2026 ATP" / active 2027)',
         versions || ' / ' || active || ' / ' || active_2026_atp || ' / ' || active_2027, '1 / 1 / 1 / 0',
         CASE WHEN versions = 1 AND active = 1 AND active_2026_atp = 1 AND active_2027 = 0 THEN 'OK' ELSE 'STOP' END
  FROM versions
  UNION ALL SELECT 502, 'P5 version ' || name, CASE WHEN "isActive" THEN 'active' ELSE 'not active' END,
         '("2026 ATP" active)', 'INFO'
  FROM curriculum.curriculum_versions
  -- P6 release candidate not yet applied
  UNION ALL SELECT 601, 'P6 release candidate column registryId present',
         EXISTS (SELECT 1 FROM pg_catalog.pg_attribute a JOIN pg_catalog.pg_class c ON c.oid = a.attrelid
                   JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
                 WHERE n.nspname = 'curriculum' AND c.relname = 'curriculum_versions'
                   AND a.attname = 'registryId' AND NOT a.attisdropped)::text, 'false',
         CASE WHEN EXISTS (SELECT 1 FROM pg_catalog.pg_attribute a JOIN pg_catalog.pg_class c ON c.oid = a.attrelid
                   JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
                 WHERE n.nspname = 'curriculum' AND c.relname = 'curriculum_versions'
                   AND a.attname = 'registryId' AND NOT a.attisdropped) THEN 'STOP' ELSE 'OK' END
  UNION ALL SELECT 602, 'P6 release candidate table learning_skills present',
         (to_regclass('curriculum.learning_skills') IS NOT NULL)::text, 'false',
         CASE WHEN to_regclass('curriculum.learning_skills') IS NOT NULL THEN 'STOP' ELSE 'OK' END
  UNION ALL SELECT 603, 'P6 release candidate table objective_numeric_scopes present',
         (to_regclass('curriculum.objective_numeric_scopes') IS NOT NULL)::text, 'false',
         CASE WHEN to_regclass('curriculum.objective_numeric_scopes') IS NOT NULL THEN 'STOP' ELSE 'OK' END
  -- P7 migration history
  UNION ALL SELECT 701, 'P7 migrations applied / failed or rolled back',
         applied || ' / ' || failed_or_rolled_back, '35 / 0',
         CASE WHEN applied = 35 AND failed_or_rolled_back = 0 THEN 'OK' ELSE 'STOP' END
  FROM migrations
  UNION ALL SELECT 702, 'P7 last migration', last_migration, '20270513090000_buddies_ten',
         CASE WHEN last_migration = '20270513090000_buddies_ten' AND release_candidate_rows = 0 THEN 'OK' ELSE 'STOP' END
  FROM migrations
  UNION ALL SELECT 703, 'P7 migration history fingerprint', history_digest, '400230784ffd002969a1ff6767c1d8c2',
         CASE WHEN history_digest = '400230784ffd002969a1ff6767c1d8c2' THEN 'OK' ELSE 'STOP' END
  FROM migrations
  -- P8 schema fingerprint
  UNION ALL SELECT 800 + e.ord, 'P8 schema fingerprint: ' || e.part,
         coalesce(f.items::text, '0') || ' ' || coalesce(f.digest, '(none)'),
         e.items || ' ' || e.digest,
         CASE WHEN f.items = e.items AND f.digest = e.digest THEN 'OK' ELSE 'STOP' END
  FROM expected_fingerprint e LEFT JOIN fingerprint f ON f.part = e.part
  -- P9 open connections (no query text)
  UNION ALL SELECT 900, 'P9 open connections: ' || coalesce(pg_catalog.pg_get_userbyid(usesysid)::text, '?') ||
         ' (' || coalesce(state, 'no state') || ')', count(*)::text, '(for timing only)', 'INFO'
  FROM pg_catalog.pg_stat_activity WHERE datname = current_database() GROUP BY usesysid, state
)
SELECT check_name AS "check", found, expected, result
FROM (
  SELECT ord, check_name, found, expected, result FROM checks
  UNION ALL
  SELECT 999, 'SUMMARY: rows marked STOP', count(*) FILTER (WHERE result = 'STOP')::text, '0',
         CASE WHEN count(*) FILTER (WHERE result = 'STOP') = 0 THEN 'OK: ready for the next approval step'
              ELSE 'STOP: send this table to Claude' END
  FROM checks
) everything
ORDER BY ord, check_name;
