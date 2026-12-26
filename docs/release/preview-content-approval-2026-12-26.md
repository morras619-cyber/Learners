# Preview database: approval request for the second combined version

**Status: approved by the founder on 26 December 2026** (development chat, about 15:20 UTC; card #80,
FD-0095), for version `2d31c570…` and made-up test families only. The conditions, in the founder's words:

- "Reconcile PR #77 with the latest integration branch, preserving all teaching and usability improvements
  from PR #126."
- "Ensure all required checks and the exact-candidate database preflight pass."
- "Preserve existing accounts, learners, answers, marks and progress."
- "Record the recovery checkpoint and rollback procedure."
- "If the content fingerprint or approved database changes differ, request fresh approval."

"No production release, additional expenditure or unvalidated Educational Brain activation is authorised."
The evidence for each condition is recorded on pull request #77. The rest of this page is the request as it
was approved; only code has changed since, not the version number or the 107 rows.

## What is being asked

|             |                                                                                  |
| ----------- | -------------------------------------------------------------------------------- |
| Live before | `b8f5eab8bd3a4794984a9e3e0a48597f6a20565a4a6b1b40b65d33596fb69e7b`               |
| Proposed    | `2d31c570d30494d23886d0589d42d179390d5ae561dae2161eaf9f8913e18f4a`               |
| Code        | from commit `c44008368e88b8005f5ef82219e76ca56ac478c9` on `le-complete`          |
| Database    | the preview database only (made-up families). Production stays "approve nothing" |

## What is different from last time

Last time no teaching content changed. **This time four draft teaching journeys are added.** Each has a
main skill, the earlier skill it rests on, and two explanations for each skill, in English and Afrikaans:

| Grade | Main skill                                    | Earlier skill                                   |
| ----- | --------------------------------------------- | ----------------------------------------------- |
| 3     | Adding and taking away to 400                 | Adding and taking away to 99                    |
| 4     | Dividing a 2-digit by a 1-digit number        | Division facts from the times tables            |
| 5     | Fractions of whole numbers                    | Dividing to find one equal part                 |
| 7     | Finding and using a rule for input and output | Constant-difference patterns and one-step rules |

They are **drafts**: an independent AI check of the content passed, but no teacher and no first-language
Afrikaans reader has seen them. The preview shows drafts with the "Prototype" banner, so **your made-up
children in these grades can meet them there as soon as this is live**, without a new switch: the
teaching engine is already on in the preview. Production does not show drafts.

## What will be added, changed, retired or removed

| Kind of data                                             | Added                                                                                          | Changed | Removed |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------- | ------- |
| Questions in the question bank                           | 0                                                                                              | 0       | 0       |
| Teaching content                                         | 107 rows: 8 skills, 32 lessons, 39 check items, 24 links to objectives, 4 "comes before" links | 0       | 0       |
| Curriculum (grades, subjects, terms, topics, objectives) | 0                                                                                              | 0       | 0       |
| Database structure                                       | 0                                                                                              | 0       | 0       |
| Accounts, children, answers, marks, progress, journeys   | 0                                                                                              | 0       | 0       |

The version number covers some program files too, so it also changes when only code changes. An earlier
number for this request, `a382d977…`, passed every check on 26 December (run 51874409607) but was never
approved. The later work of that night changed only code and tests: the teaching rows are the same 107.

As every time, the build also writes the new fingerprint, takes and releases the import lock, and may add
made-up calendar entries for the built-in demonstration child. Your test family is not touched.

One known difference stays: the topic map now says the Grade 7 Maths "FORMAL ASSESSMENT TASK: PROJECT" is
an assessment, not a topic. The import never overwrites existing curriculum, so the preview keeps the old
label (question 444). Nothing breaks.

## Evidence

| Check                                                                                               | Result                                                                                                                          |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Read-only check against the hosted preview database                                                 | Passed on this exact version (run 51899984116, 26 December, 05:00 UTC): no conflicts, 0 new or changed questions, 39 migrations |
| Local rehearsal, four times, last on this exact version: today's version first, then this one on it | 39 migrations, none waiting. 59 tables compared: 107 rows added, 0 existing rows changed or removed                             |
| A made-up child's open teaching journey in the rehearsal                                            | Still open and unchanged                                                                                                        |
| Second run of the same version                                                                      | Recognised as unchanged, import skipped                                                                                         |
| Independent review of the whole version                                                             | Accepted with follow-ups; the follow-ups were corrected and reviewed again: accepted                                            |

## Answers, marks, progress and accounts

Preserved, for the same reasons as last time: no existing row changes, the import stops if a question a
child has answered would change, marks are never recalculated, and the test-family step changes nothing
when the family exists.

## Not part of this

No migration, no structure change, no backfill. The two curriculum release migrations (issue #20) are not
in this code. No switch is turned on. No cost. Nothing for production.

## Recovery

Neon's existing six-hour history, as approved on 25 December. No branch, cost or setting is added.

1. Just before the merge the time in UTC is posted on the pull request.
2. If the build fails, Vercel keeps the working version live.
3. If the new version misbehaves: Vercel _Instant Rollback_, then a pull request that undoes the merge.
   The added teaching rows can stay. This was rehearsed: today's version ran on the updated copy with a
   made-up child in each of Grades 3, 4, 5 and 7. It ignored the new journeys, and the topic, check-up and
   parent pages' data loaded without an error.
4. If records were ever wrong: the founder restores the Neon branch to the recovery time, within six
   hours. This also undoes anything saved in the preview after that time.

## Limits

- **A known weakness, in all 14 draft journeys:** a made-up child who gets one kind of question wrong every
  time can still be called able (question 452, `docs/review/journey-blind-spot.md`). It is a rule of the
  Brain, so the founder decides. Until then "can do it alone" after a journey must not be trusted.
- The rehearsal ran on PostgreSQL 16 with made-up children; the hosted database is PostgreSQL 18.
- The read-only check covers questions, not every row. The row comparison comes from the rehearsal.
- Not rehearsed: going back after a child has already started one of the four new journeys. The older
  version cannot carry it on; the child's answers stay stored.
