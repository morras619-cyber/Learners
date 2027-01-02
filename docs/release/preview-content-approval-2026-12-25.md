# Preview database: approval request for the combined version

**Approved by the founder in the development chat, 25 December 2026, about 20:05 UTC (FD-0094), for the
exact proposed version below.** Conditions: the database's identity is confirmed, the recovery time is
written down before the merge, and all required checks pass. The rest of this page is the request as
the founder saw it, with the backup part replaced.

## What is being asked

|              |                                                                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Approved now | `fdc06fd7f2a190ec5bb81c70ed1ccce054cef827a532d5d55f2e56bf033a61d9`                                                                                                    |
| Proposed     | `b8f5eab8bd3a4794984a9e3e0a48597f6a20565a4a6b1b40b65d33596fb69e7b`                                                                                                    |
| Code         | commit `e558321f6e3c8c00ac2d5113520e7e6565985fcb` on `night-2-candidate`. Later commits change only page layout code style and documents; the fingerprint is the same |
| Database     | the preview database only (made-up families). Production stays "approve nothing"                                                                                      |

The version is a fingerprint of the content files, the database structure files **and** the code that
does the import. It changes when any of those changes, even when no question does. That is the case
here.

## What will be added, changed, retired or removed

| Kind of data                                                      | Added | Changed | Retired | Removed |
| ----------------------------------------------------------------- | ----- | ------- | ------- | ------- |
| Questions                                                         | 0     | 0       | 0       | 0       |
| Teaching content (lessons, explanations, skills, mix-ups)         | 0     | 0       | 0       | 0       |
| Curriculum (grades, subjects, terms, topics, objectives, sources) | 0     | 0       | 0       | 0       |
| Database structure (tables, columns)                              | 0     | 0       | 0       | 0       |
| Accounts, children, answers, marks, progress, journeys            | 0     | 0       | 0       | 0       |

What the build does write:

1. **The new fingerprint**, in the one place that holds the old one.
2. **The import lock**, taken and released.
3. **Lindi, the built-in demonstration child only:** when the dates of the demonstration calendar
   have passed, new made-up calendar entries are added, with one made-up practice test and check.
   Every preview build has always done this. The founder's own test family is not touched.

## Why the fingerprint changes

- **Code the import shares with the app** (44 files). The learner screens, planner, exam
  centre and Brain work changed files that the import also loads. The imported records are the same.
- **One content file:** `data/approval/hold-list.json` now also holds three Afrikaans First
  Additional Language Grade 7 reading questions whose explanations R0 found wrong
  (`AFRFAL-G7-T1-02-01-Q6`, `AFRFAL-G7-T3-02-01-Q7`, `AFRFAL-G7-T3-02-02-Q8`). The import does not
  read this list. It stops those three from being _approved_ on the admin page of a new database. In
  the hosted preview they were already approved on 22 December, so **this update does not take them
  out**: children in the preview can still meet them (question 313). Taking them out is a separate
  small admin step in the preview. It changes three statuses, so it needs its own yes.

## Evidence

| Check                                                                                                   | Result                                                                     |
| ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Read-only check **against the hosted preview database**, GitHub run 51810768416, 25 December, 15:58 UTC | Passed, on this exact version (it printed the proposed fingerprint itself) |
| Login used                                                                                              | Read-only; the check confirmed it could not write                          |
| Hosted database now                                                                                     | 39 migrations; 23,423 questions; content version is the approved one above |
| Questions the import would add or reword                                                                | 0 and 0; "No conflicts"                                                    |
| Fifteen older questions already retired                                                                 | Unchanged; none has an answer                                              |
| Local rehearsal: today's version imported first, then this one over it                                  | No pending migration; 0 new and 0 changed questions                        |
| Second run of the same version                                                                          | Recognised as unchanged, import skipped                                    |

## Answers, marks, progress and test accounts

- **Preserved.** In the rehearsal every table was compared row by row before and after: all 59 tables, 0 rows changed. A made-up child's teaching journey that was open before was still open after. When we changed a row on purpose, the comparison did find it.
- **No silent change of meaning or marks.** The import stops if a published question that a child has
  answered would change (the marking lock, tested in CI). With 0 changed questions there is nothing
  to re-read or re-mark. Marks are stored with each answer and never recalculated.
- **Teaching journeys stay open.** The rules and question pools they use still exist.
- **Accounts.** The test-family step changes nothing when the family exists.

## Not part of this

No database migration (the hosted database has all 39; the candidate has the same 39), no structure
change, no backfill, no curriculum activation. The two curriculum release migrations (issue #20) are
not in this code; they keep their own later approval. No switch is turned on by this approval. No
cost. Nothing for production.

## Recovery (replaces the manual backup step)

The founder asked for Neon's existing six-hour restore history instead of a separate backup branch.
No branch, cost or setting is added.

1. **Before the merge:** the database is confirmed as the Neon project whose history was checked, and
   the time in UTC is posted on pull request #72. That is the recovery time.
2. **If the build fails:** Vercel keeps the working version live.
3. **If the new version misbehaves:** Vercel _Instant Rollback_ to the version of 23 December. The
   database needs no change, because no row was changed for the new version. Then a pull request
   undoes the merge and sets the approved version back.
4. **If records were ever wrong:** the founder restores the Neon branch to the recovery time, within
   six hours. This also undoes anything saved in the preview after that time. A fault found later
   than six hours cannot be undone this way, so the preview is checked straight after the merge.

## Risks and limits

- The rehearsal ran on a local copy with the same content and made-up children, on PostgreSQL 16. The
  hosted database is PostgreSQL 18.7. The read-only check ran on the hosted one.
- The read-only check cannot prove that no row will change; it proves that no question would be
  added or changed. The row comparison comes from the rehearsal.
- Work done in the preview stays in the database after going back. With the switches off this is no
  problem. **But once `B51_SLICE1` has been turned on there**, the older version cannot read the
  teaching journeys made under it. After that, go back by turning the switch off, not by returning to
  the old version.
- With the switches off, a few things still change for a user; the pull request lists each one.

## If approved

The version above is written in the approval file, CI runs again on that exact commit, the pull
request merges, and the preview is checked: version, sign-in for parent and child, existing records,
navigation, phone connection, and that everything switched off stays off. If any later fix changes
the fingerprint, this approval does not cover it, and a new one is needed.
