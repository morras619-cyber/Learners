-- Read-only login for the question preflight (founder request, 12 December 2026).
-- See docs/deployment-safety.md, "Read-only preflight", for the steps around this file.
--
-- Run ONCE, as the database owner, in the Neon SQL Editor on the database and branch the
-- preview website uses. Replace the password placeholder first (a new, long, random password;
-- never one used anywhere else). Nothing here changes existing tables, data or logins.
--
-- What this login can do:
--   - read the curriculum (questions, objectives, topics...): public teaching content only;
--   - read ONE column, the question id, of the three answer tables, to count how many answers
--     a question has. It cannot see which child answered, what they answered, or when;
--   - read the migration list, to tell whether the database was ever wiped and rebuilt.
-- What it cannot do: change anything, read any other learner, parent or audit table, create
-- objects, or keep a transaction open for long.
-- Like every PostgreSQL login it can still connect and make temporary tables that vanish when
-- it disconnects (PostgreSQL gives that to everyone, "PUBLIC"); those cannot touch real data.
-- The default_transaction_read_only setting is only a default (a login can switch it off for
-- itself); the real protection is that it has no write privileges, which the preflight checks.

CREATE ROLE learners_preflight
  WITH LOGIN PASSWORD 'REPLACE-WITH-A-NEW-LONG-RANDOM-PASSWORD'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS
  CONNECTION LIMIT 2;

-- Read-only by default, short statements, no idle transactions.
ALTER ROLE learners_preflight SET default_transaction_read_only = on;
ALTER ROLE learners_preflight SET statement_timeout = '60s';
ALTER ROLE learners_preflight SET idle_in_transaction_session_timeout = '60s';
-- An idle connection closes after 5 minutes, so even a leaked password cannot sit on a
-- connection (for example holding the import lock) for long. Needs PostgreSQL 14 or newer.
ALTER ROLE learners_preflight SET idle_session_timeout = '5min';

GRANT USAGE ON SCHEMA curriculum TO learners_preflight;
GRANT SELECT ON ALL TABLES IN SCHEMA curriculum TO learners_preflight;

GRANT USAGE ON SCHEMA app TO learners_preflight;
GRANT SELECT ("questionId") ON app.attempts TO learners_preflight;
GRANT SELECT ("questionId") ON app.help_tries TO learners_preflight;
GRANT SELECT ("questionId") ON app.practice_test_answers TO learners_preflight;

GRANT SELECT (finished_at, rolled_back_at) ON public._prisma_migrations TO learners_preflight;

-- To remove this login later (it owns nothing, so this is all it takes):
--   REVOKE ALL ON ALL TABLES IN SCHEMA curriculum FROM learners_preflight;
--   REVOKE ALL ON SCHEMA curriculum, app FROM learners_preflight;
--   REVOKE ALL ON app.attempts, app.help_tries, app.practice_test_answers FROM learners_preflight;
--   REVOKE ALL ON public._prisma_migrations FROM learners_preflight;
--   DROP ROLE learners_preflight;
