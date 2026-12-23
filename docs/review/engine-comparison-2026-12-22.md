# Engine comparison: v4.3, v4.4 and v4.5 with drafts off (22 December 2026)

Founder decisions FD-0067 and FD-0069. Issue #51. Simulated children only, no real-child data.
No confidential research content.

## Set-up

All three engines started from the same state, the way a paying family would see the app:

- the test database `learners_test_oneapp` was reset and seeded;
- the founder approval batch was run (33,808 approved, 7 held);
- drafts were off (`ALLOW_DRAFT_CONTENT=false`, check-ups included).

The four guided Grade 6 fractions children each lived 30 simulated days:

- **Sipho**: one mix-up, fixed by the lesson.
- **Lerato**: a missing earlier idea, equivalent fractions.
- **Marike**: a mix-up the app's teaching cannot fix.
- **Thando**: the same mix-up, cleared only by scene FR-009. All scenes are still draft, so with drafts off Thando behaves like Marike. Thando is also the heads-up child.

The configurations were:

- v4.3: `RETEACH_V44=false`
- v4.4: `RETEACH_V44=true`
- v4.5: `RETEACH_V44=true`, `TEACHING_V45=true`

The probe log is kept outside the repository, in the session scratchpad. The same runs are now the
committed engine regression suite (`docs/standards/engine-regression-standard.md`).

## Results per child and engine

"Grown-up" means a request for a grown-up to help. The rest after it is 14 days.

| Child  | Engine | Grown-up called in (day)                                                                       | After the rest                                                                                                                     | Bad-day stop                                                                              | Earlier idea taught first                                                                                                                                           | Heads-up                                                                                                                                                                              |
| ------ | ------ | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sipho  | v4.3   | never                                                                                          | n/a                                                                                                                                | holds (always right)                                                                      | n/a, no gap                                                                                                                                                         | none (not needed)                                                                                                                                                                     |
| Sipho  | v4.4   | never                                                                                          | n/a                                                                                                                                | holds                                                                                     | n/a                                                                                                                                                                 | none; **a second, skill-gap journey on the same skill started on day 26**, while the first was in its memory checks, and taught on days 26-30 after "can do it alone" (repeated work) |
| Sipho  | v4.5   | never                                                                                          | n/a                                                                                                                                | holds                                                                                     | n/a                                                                                                                                                                 | none                                                                                                                                                                                  |
| Lerato | v4.3   | never                                                                                          | n/a                                                                                                                                | holds                                                                                     | **yes**: look-back day 3, then the equivalent-fractions lesson the same day; adding done alone (6/6) on day 4                                                       | none                                                                                                                                                                                  |
| Lerato | v4.4   | never                                                                                          | n/a                                                                                                                                | holds                                                                                     | **no**: a skill-gap adding journey started on day 2 (0/2), and adding was taught again on day 3 before the equivalent-fractions lesson; adding alone only on day 29 | none                                                                                                                                                                                  |
| Lerato | v4.5   | **day 3**, after a 3/3 sitting, before the earlier idea was taught (on day 6)                  | adding teaching restarted on day 18, and a third journey started on day 21; two adding journeys ran at the same time on days 21-22 | holds                                                                                     | **no**                                                                                                                                                              | none                                                                                                                                                                                  |
| Marike | v4.3   | day 19, after the earlier idea (days 4-6, retest 5/5) and 14 more sittings at 0                | no restart up to day 30                                                                                                            | practice only once at 0/3 (day 2); teaching sittings went on daily at 0/2-0/3 for 18 days | yes                                                                                                                                                                 | **yes**: day 6, withdrawn at the referral on day 19                                                                                                                                   |
| Marike | v4.4   | **day 6**, after a 2/3 sitting; the earlier idea was taught (day 4) but not passed alone (4/6) | **automatic restart** of the same cycle on day 20 at 0/2, practice 0/3; grown-up again on day 24                                   | **fails**: two practices at 0/3 (days 2 and 20)                                           | taught, not passed                                                                                                                                                  | **none**                                                                                                                                                                              |
| Marike | v4.5   | **day 3**, after a 3/3 sitting, before the earlier idea (taught on day 11)                     | **automatic restart** on day 18: two sittings at 0/6 and practice 0/3 on the same day, more on day 19, grown-up again on day 20    | **fails**: practice at 0/3 on days 2 and 18, and several sittings at 0 on one day         | **no**                                                                                                                                                              | **none**                                                                                                                                                                              |
| Thando | v4.3   | day 19, as for Marike                                                                          | no restart                                                                                                                         | as for Marike                                                                             | yes                                                                                                                                                                 | yes: day 6, withdrawn day 19                                                                                                                                                          |
| Thando | v4.4   | day 6, as for Marike                                                                           | automatic restart on day 20, grown-up again on day 24                                                                              | fails                                                                                     | taught, not passed                                                                                                                                                  | none                                                                                                                                                                                  |
| Thando | v4.5   | day 3, as for Marike                                                                           | automatic restart on day 18, grown-up again on day 20                                                                              | fails                                                                                     | no                                                                                                                                                                  | none                                                                                                                                                                                  |

Memory checks: under all three engines, Sipho's checks fell 7 and 21 days after "can do it alone".
That was days 14 and 28 under v4.3 and v4.4, and days 11 and 25 under v4.5, where the milestone came
earlier. The guided suite's hard-coded days `[14, 28]` therefore fail under v4.5 even though the
intervals are kept. The new standard checks the intervals against the milestone, not fixed days.

## Engine regression suite results (committed standard, commit 42a60d0)

The v4.3 results come from the db project: 10/10 (9 behaviours plus the default-engine check),
in two separate runs and in the full sharded db run. The v4.4 and v4.5 results come from the
final `npm run test:engines` run, on 23 December 2026 UTC.

| Approved behaviour                                                               | v4.3 (default) | v4.4                                                           | v4.5                                                |
| -------------------------------------------------------------------------------- | -------------- | -------------------------------------------------------------- | --------------------------------------------------- |
| runs the version under test                                                      | pass           | pass                                                           | pass                                                |
| no answer before answering; no refused step                                      | pass           | pass                                                           | pass                                                |
| earlier idea taught first, then adding works                                     | pass           | **fail** (Lerato: adding taught again before the earlier idea) | **fail** (Lerato)                                   |
| no grown-up before the earlier idea is taught, checked and the skill tried again | pass           | pass                                                           | **fail** (Lerato: grown-up on day 3)                |
| bad-day stop                                                                     | pass           | **fail** (Marike: two practices at 0)                          | pass in this run; failed in an earlier run (Thando) |
| 14-day rest across journey types                                                 | pass           | pass                                                           | pass in this run; failed in an earlier run (Marike) |
| no automatic restart of the same cycle                                           | pass           | **fail** (Marike)                                              | **fail** (Lerato)                                   |
| heads-up before, and separate from, a referral                                   | pass           | **fail** (Marike: no heads-up)                                 | **fail** (Marike: no heads-up)                      |
| 7/21-day memory checks on calendar days                                          | pass           | pass                                                           | pass                                                |

**Run-to-run variation.** Some v4.5 results changed between runs. The made-up children answer with
a seeded random source, but the order of questions and records the database returns can vary. In
one run Marike was referred on day 6 instead of day 3. The v4.3 results did not change over three
runs. A newer engine only passes the standard when every assertion passes on repeated runs. The
engine owner should make the driver fully repeatable under #51.

## Strengthened standard (23 December 2026): v4.3 fails three corrected checks

The founder approved tightening the checks, tests only (23 December 2026): no check may pass when
the behaviour it claims never happened. The standard now runs 45 days (past the rest), adds
Lerato-B (FD-0067 point 3b) and Sipho's expected outcome, and requires each behaviour to occur.
Engines were not changed. The earlier "10/10 under v4.3" was partly vacuous: the restart check
ended on day 30, before the rest after the day-19 referral was over.

Commands: `npx vitest run --project db src/learning/engine-regression/default.db.test.ts` (v4.3,
three runs, the same three failures each time) and `npm run test:engines` (v4.4, v4.5, two runs),
with `TEST_DATABASE_URL` on `learners_test_oneapp`. Simulated children only.

| Approved behaviour (standard.ts)                                  | v4.3 (default)                      | v4.4                                                                                            | v4.5                                        |
| ----------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------- |
| runs the version under test                                       | pass                                | pass                                                                                            | pass                                        |
| a skill gap is never recorded as a mix-up                         | pass                                | pass                                                                                            | pass                                        |
| no answer before answering; no refused step                       | pass                                | pass                                                                                            | pass                                        |
| earlier idea taught first (Lerato)                                | pass                                | **fail** (day 3 adding sitting)                                                                 | **fail** (grown-up on day 3)                |
| no grown-up before earlier idea taught, checked, skill reassessed | **fail** (Lerato-B)                 | **fail** (Marike, Thando, Lerato-B)                                                             | **fail** (Lerato, Marike, Thando, Lerato-B) |
| bad-day stop                                                      | **fail** (Lerato-B)                 | **fail** (Marike, Thando)                                                                       | **fail** (Marike, Lerato-B)                 |
| 14-day rest across journey types                                  | pass                                | pass in the last run; failed in the first (Lerato-B: practice the same day, after the referral) | pass                                        |
| no automatic restart after the rest                               | **fail** (Marike, Thando, Lerato-B) | **fail** (Marike, Thando, Lerato-B)                                                             | **fail** (Lerato, Marike, Thando, Lerato-B) |
| heads-up before, and separate from, every referral                | pass                                | **fail** (Marike, Thando: none)                                                                 | **fail** (Marike, Thando: none)             |
| Sipho: no grown-up, can do it alone by the end                    | pass                                | pass                                                                                            | pass                                        |
| earlier success is not target progress (3b)                       | pass                                | pass in the last run (see note)                                                                 | pass                                        |
| helped answers never become independent evidence (point 8)        | pass                                | pass                                                                                            | pass                                        |
| 7/21-day memory checks                                            | pass                                | pass                                                                                            | pass                                        |

### v4.3 failures, with the log evidence (for the founder; engine not changed, tests not loosened)

1. **No automatic restart (FD-0067 point 5). Marike and Thando.** Both are referred on day 19
   (`day 19: teaching (next_sitting) FR6-COMPARE 0/3 -> grown-up (parent heads-up withdrawn)`), rest
   days 19-32 (`rest (grown_up)`), and then on day 33, after a check-up (`day 33: check-up
(memory_check) 10/14`), a new journey starts on the same skill: `day 33: teaching (teach)
FR6-COMPARE 0/2`, then daily sittings at 0/2-0/3 to day 45, with a new heads-up on day 37.
   **Lerato-B:** referred on FR6-ADDSUB on day 19, then the same skill is taught again on day 33 and
   she is referred again the same day (`day 33: teaching (next_sitting) FR6-ADDSUB 0/3 -> grown-up`).
   In one earlier run she was taught again on day 34 and referred again on day 35. The old 30-day
   run ended before day 33, so it could not see this.
2. **Reassess the original skill before a grown-up (point 3a). Lerato-B.** The equivalent-fractions
   lesson on day 5, guided 6/6 on day 6, `day 7: independent FR6-EQUIV 6/6`; then FR6-ADDSUB
   teaching sittings and practice only (no independent step, retest or check-up answer on
   FR6-ADDSUB) until `day 19: ... FR6-ADDSUB ... -> grown-up`. For Marike and Thando the check-ups
   of days 11 and 18 included FR6-COMPARE answers, so they pass.
3. **Bad-day stop. Lerato-B.** `practice FR6-ADDSUB 0/3` on 11 days in a row (days 8-18). She has
   two open mix-up journeys on FR6-ADDSUB (ADDS_TOPS_AND_BOTTOMS and NO_COMMON_DENOMINATOR) and two
   teaching sittings a day.

Lerato-B is a new made-up child (added for point 3b). Failures 2 and 3 are newly exposed by her;
failure 1 is newly exposed by the longer run. Proposed outcome for each: **open-question** for the
founder (#51). `default.db.test.ts` is in the db project, so `npm run ci` now fails on these three
checks until the founder decides.

**Note on 3b under v4.4.** The first engines run reported 63 conclusions "resting on an earlier
skill" (stepped back, step back not needed, grown-up called in). Those conclusions are about the
earlier skill itself or are referrals, not claims of progress in the target skill, so the check
was narrowed to progress claims (can do it alone, remembers, transfer, explanation worked, B
helped) before the final run. A first version that counted every other skill also flagged Sipho's
FR6-MIXED answers in his adding mix-up journey. FR6-MIXED is a related skill showing the same
mix-up, not an earlier one. These were mistakes in the new check, not loosening of an approved one.

### Known defects found by the new db-level tests (engine-regression project)

| Finding | Test                                                                                                                                         | v4.3     | v4.4     | v4.5     | Evidence                                                                                                                                                                          |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P6      | `pool-and-help.engine-regression.test.ts` "P6: a needed question kind with no approved item"                                                 | **fail** | n/a      | n/a      | journey offered (pool not empty); finishing the first lesson throws `No question record for FR6-ADDSUB add-sub.`, so the child is stuck                                           |
| P8      | same file, "P8: a question retired while its help try is open"                                                                               | **fail** | n/a      | n/a      | the retired question is still shown, and an answer to it is marked (a help try is recorded)                                                                                       |
| P7      | `step-back-and-replay.engine-regression.test.ts` "no skill-gap journey is offered while the step-back skill's explanation 2 is not approved" | n/a      | **fail** | n/a      | the journey is still offered                                                                                                                                                      |
| P9      | same file, "answers replayed: true only after the lesson was really read"                                                                    | n/a      | n/a      | **fail** | `replayed: true` with no lesson-read event. The state is built in the database (lesson no longer pending, `taught` kept); no normal app path to it was found, so it may be latent |

They stay in the engine-regression project until fixed, so CI is not broken by a known defect.
Proposed outcome: **fix** under #51, then move them to the db project.

## What this means

- Engine v4.3 is the default (FD-0069). It kept every behaviour on the first (30-day) suite, but the strengthened suite of 23 December 2026 shows three failures (restart after the rest; reassessment before a grown-up and the bad-day stop for Lerato-B). They are with the founder; see above.
- v4.4 and v4.5 share these regressions:
  - no heads-up;
  - the bad-day stop fails;
  - the same failing cycle restarts automatically after the rest.
- v4.5 also calls in a grown-up on day 3, before the missing earlier idea is taught.
- These are the safeguards to correct under #51. ChatGPT reviews them first (#43, #52), then the founder approves.
- v4.3 has its own gap: Marike and Thando are taught every day at 0 for 18 days before a grown-up is called in. That is not a regression, since v4.3 was approved this way. It is recorded for the founder and the #51 review.
