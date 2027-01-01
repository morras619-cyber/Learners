# What a test covers, and prescribed works: rehearsal of the database change

31 December 2026, #176, decision FD-0118. **Local copies with made-up families only.** Nothing here was run on the shared
preview database or production, and nothing here approves that.

## The change

Migration `20270601090000_exam_scope_and_works`. It only adds: one empty column on calendar events (how sure the parent is), one
table for ticked parts of a topic, one table for prescribed works (at most five for one test). No existing row changes. Existing
tests stay "not answered", which is never read as confirmed.

## What was rehearsed

A copy with 56 calendar events, 72 ticked topics, 2 practice tests and 1,640 answers.

| Step                                    | Result                                                                                               |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Forward                                 | 58 tables: the same number of rows and the same checksums. No difference between database and schema |
| Back ([rollback.sql](rollback.sql))     | The same 58 checksums, and exactly the old structure                                                 |
| Forward again, then used in the browser | Parts, books and "not yet" added and changed on the real pages                                       |
| Backup and restore with those rows      | The same rows and checksums in the four calendar tables                                              |
| Back with those rows in it              | The other 58 tables unchanged; only the new fields are gone                                          |

## If it is ever approved for the preview

1. The founder approves this exact migration and the exact content version.
2. Note the recovery point (Neon's own six-hour history) just before.
3. The migration runs with the preview build, as for earlier ones.
4. To go back: the earlier app version first, then `rollback.sql`.

## Not covered

A hosted database was not touched, so its timing and roles are not shown here. Legal review of the parent's typed titles is open
(#34). Teacher and first-language Afrikaans reviews are open (#26, #29).
