# Hosted read-only preflight: what each result should be

No terminal? Use the Neon website version instead: step-by-step instructions in
`a1-neon-dashboard-preflight.md`, query `hosted-preflight-dashboard.sql` (same checks, results as
OK / STOP / INFO rows).

`hosted-preflight.sql` only reads. It runs in a `READ ONLY` transaction that is rolled back, with a
20-second limit per statement, and reads the system catalog plus what the existing read-only login
`learners_preflight` may already read. It never reads learner or parent data.

The expected values below come from a local database built exactly as the code on integration/main
builds it today (35 migrations, then the seed), on PostgreSQL 16.15, 17.12 and 18.7. Evidence:
`evidence/preflight-pg16-*.txt`, `evidence/preflight-pg17-*.txt`, `evidence/preflight-pg18-*.txt`
(`run-preflight-rehearsal.sh`). The schema fingerprint was identical on 16, 17 and 18, and identical
for the read-only login and the owner. PostgreSQL 18 records each NOT NULL rule as a constraint
(`contype = 'n'`); the constraints fingerprint leaves those out (they are in the columns fingerprint
as `attnotnull`), so the digests below are the same on every version.

| Check | Expected (go)                                                                                                                                                                          | Stop (no-go) if                                                                                                     |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| P1    | `major` 16, 17 or 18 (all rehearsed); `is_superuser` f; `read_only_transaction` on                                                                                                     | major is not 16, 17 or 18; the run was not read-only                                                                |
| P2    | one owner for both schemas and all their tables (on Neon, normally `neondb_owner`); 34 `app` and 22 `curriculum` tables                                                                | more than one owner (a migration run as the owner could fail on tables it does not own); other table counts (drift) |
| P3    | the owner login, `learners_preflight`, any other logins the founder recognises; no `learners_*` group                                                                                  | an unknown login, or an unexpected login with superuser, createrole or bypassrls                                    |
| P4    | all five proposed groups `already_exists = f`                                                                                                                                          | any exists: `proposed-roles.sql` refuses a group with special powers; check by hand first                           |
| P5    | exactly 1 version, 1 active, named `2026 ATP`; `active_2027` 0                                                                                                                         | anything else                                                                                                       |
| P6    | all three `f`                                                                                                                                                                          | any `t`: the release candidate (or part of it) is already there                                                     |
| P7    | `applied` 35, `failed_or_rolled_back` 0. With the owner login also: last `20270513090000_buddies_ten`, `release_candidate_rows` 0, `history_digest` `400230784ffd002969a1ff6767c1d8c2` | other counts; any failed migration; a different history digest                                                      |
| P8    | exactly the table below                                                                                                                                                                | any digest differs: schema drift. Do not run the migration until explained                                          |
| P9    | for information: how many connections are open, to choose a quiet time                                                                                                                 | (not a stop condition)                                                                                              |

P8 expected (before the release candidate):

| part        | items | digest                             |
| ----------- | ----- | ---------------------------------- |
| columns     | 471   | `2aab759e3f4d57e5f32f989ad391e226` |
| constraints | 223   | `eef3b339a4bf86736af710df17c65bde` |
| enums       | 24    | `f6f1e269e2f015c81168f715f6e6259d` |
| functions   | 1     | `7cce1c487c3e49ceb112827e93009548` |
| indexes     | 134   | `c38bc6912a5d0fbfcb650a2101f0f5cc` |
| triggers    | 3     | `1c4cd7d3907f420d85f38c47f54691fc` |

P8 expected after the release candidate (the same check repeated after execution):

| part        | items | digest                             |
| ----------- | ----- | ---------------------------------- |
| columns     | 520   | `424174666901eafa98c695651d996203` |
| constraints | 262   | `b32a220e0472f0f142efc5f285df029c` |
| enums       | 29    | `1f381b0bd837207a2ddd98682339b694` |
| functions   | 10    | `f185c92806d4df5f98cf2f45f26597ff` |
| indexes     | 149   | `a80bb7052f7ac0d5907a057ef531830c` |
| triggers    | 11    | `ad35114b922642ee5c01fb40c861df23` |

Limits of this check, stated plainly:

- The hosted database has never been checked from this session: this container has no Neon
  credentials and the Neon host is not reachable from it. Every value above is a local expectation.
- If the hosted database was built from the same 35 migrations, the digests should match. A
  hand-made change on Neon (an index added in the SQL Editor, for example) shows as a different
  digest; that is the point, but it also means a harmless difference stops the run until explained.
- Neon can add its own objects in other schemas (for example `public` extensions); the fingerprint
  covers only `app` and `curriculum`, so those do not matter.
