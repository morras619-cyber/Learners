# Preview database: approval request for the second combined version

**Status: NOT approved.** The founder's approval of 25 December covered only version `b8f5eab8…`. This is
a new version and needs its own yes. Nothing merges before that.

## What is being asked

|              |                                                                                  |
| ------------ | -------------------------------------------------------------------------------- |
| Approved now | `b8f5eab8bd3a4794984a9e3e0a48597f6a20565a4a6b1b40b65d33596fb69e7b`               |
| Proposed     | `a382d97764e435e407942ac2871f5a59eb72130e9bd809db6190db225720c754`               |
| Code         | from commit `9524b732271893d7d4fabdc1a0ea4e1b3930a862` on `le-complete`          |
| Database     | the preview database only (made-up families). Production stays "approve nothing" |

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

The version number covers some program files too, so it also changes when only code changes.

As every time, the build also writes the new fingerprint, takes and releases the import lock, and may add
made-up calendar entries for the built-in demonstration child. Your test family is not touched.

One known difference stays: the topic map now says the Grade 7 Maths "FORMAL ASSESSMENT TASK: PROJECT" is
an assessment, not a topic. The import never overwrites existing curriculum, so the preview keeps the old
label (question 444). Nothing breaks.

## Evidence

| Check                                                                                                | Result                                                                                                                                                                                                                                                                       |
| ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Read-only check against the hosted preview database                                                  | Passed on `bee3bec`, run 51865898359: 0 new, 0 changed questions, no conflicts, same database. Since then no question, lesson or import code changed. The check on this exact version runs through #76; its result is posted on the pull request before the founder is asked |
| Local rehearsal, three times, last on this exact version: today's version first, then this one on it | 39 migrations, none waiting. 59 tables compared: 107 rows added, 0 existing rows changed or removed                                                                                                                                                                          |
| A made-up child's open teaching journey in the rehearsal                                             | Still open and unchanged                                                                                                                                                                                                                                                     |
| Second run of the same version                                                                       | Recognised as unchanged, import skipped                                                                                                                                                                                                                                      |
| Independent review of the whole version                                                              | Accepted with follow-ups; the follow-ups were corrected and reviewed again: accepted                                                                                                                                                                                         |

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

- The rehearsal ran on PostgreSQL 16 with made-up children; the hosted database is PostgreSQL 18.
- The read-only check covers questions, not every row. The row comparison comes from the rehearsal.
- Not rehearsed: going back after a child has already started one of the four new journeys. The older
  version cannot carry it on; the child's answers stay stored.
