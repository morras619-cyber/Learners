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

## Strengthened standard (23 December 2026), second round: reproducible results

The founder approved tightening the checks, tests only (23 December 2026): no check may pass when
the behaviour it claims never happened. After the independent review of 4a420c3 the standard was
tightened again (F1 to F12, D) and made repeatable. Engines were not changed. The earlier
"10/10 under v4.3" was partly vacuous: the restart check ended on day 30, before the rest after
the day-19 referral was over.

### F1: why results changed between runs and databases (#51 finding)

Three sources, all outside the made-up children:

1. **Record ids.** The engine seeds its question choice from the journey's id (sitting.ts
   `seedOf(row.id …)`), and Prisma makes ids with `crypto.randomUUID()`.
2. **Unordered and tied queries in engine code.** `startExtraPractice` takes the open journey
   with the earliest `startedOn` and no tie-break. Lerato-B's two FR6-ADDSUB journeys (two
   mix-ups) both started on 2 March, so the database picked either. `contextFor` (the journey's
   earlier sittings) and the open-journey list in `startSkillSitting` have no `orderBy` at all.
3. **The wall clock.** `pickJourney` orders open journeys by `updatedAt` (real time). Two
   updates in the same millisecond tie.

**#51 finding:** the engine's choices depend on an order the database does not promise. Proposed
outcome: **fix** (stable tie-breaks in engine code), after founder review.

**Test-kit fix** (`src/learning/engine-regression/__fixtures__/repeatable.ts`, test only):

- ids and `Math.random` come from a fixed seed;
- the clock moves on one millisecond at each reading, so updates are never tied;
- every query on the engine's models gets id as its last tie-break.

The standard runs every version **twice**: ties broken by ascending id and by descending id.
Every assertion must hold in both orders, so no result rests on one lucky order. In both orders
Lerato-B's two journeys swap.

**Repeatability check:**

- Command: `npx vitest run --project db src/learning/engine-regression/default.db.test.ts`, run 3
  times, each on a freshly reset and seeded `learners_test_oneapp`.
- Result: the logs and the stored-answer dumps were byte-identical (log md5
  ac1b86d75b91e4620b64a9ce2522ec21, answers md5 753c6838464e967e78aef2576a43a147).
- Tests: 29 run, 21 passed, 8 failed, the same each time.

### Results (ties ascending / descending; the final runs)

Children: Sipho, Lerato, Marike, Thando, Lerato-B (FD-0067 3b), and Ayo (F10: a plain skill gap,
wrong answers with no mix-up code, so the skill-gap check can fail).

| Check                                                                      | v4.3 (asc / desc)                     | v4.4 (both orders)                           | v4.5 (both orders)              |
| -------------------------------------------------------------------------- | ------------------------------------- | -------------------------------------------- | ------------------------------- |
| runs the version under test                                                | pass                                  | pass                                         | pass                            |
| a skill gap is never recorded as a mix-up                                  | pass                                  | pass                                         | pass                            |
| no answer before answering; no refused step                                | pass                                  | pass                                         | pass                            |
| earlier idea taught first (Lerato)                                         | pass                                  | fail                                         | fail                            |
| 3a: earlier idea taught, checked, original skill reassessed, then grown-up | **fail** (Lerato-B)                   | fail (Lerato-B)                              | fail (3a applied to no child)   |
| 3b: right answers only on an earlier skill never lift the bad-day stop     | **fail (asc: never happened)** / pass | fail (Marike, Thando: lifted by FR5-COMPARE) | fail (Marike, Thando, Lerato-B) |
| bad-day stop (at most one practice with nothing right)                     | pass / **fail** (Lerato-B)            | fail                                         | fail                            |
| 14-day rest across journey types                                           | pass                                  | pass                                         | pass                            |
| no automatic restart after the rest                                        | **fail** (Marike, Thando, Lerato-B)   | fail                                         | fail                            |
| heads-up before every referral (every child with one, F7)                  | **fail** (Lerato-B)                   | fail (Marike, Thando, Lerato-B)              | fail (Lerato, Marike, Thando)   |
| Sipho: no grown-up, can do it alone by the end                             | pass                                  | pass                                         | pass                            |
| 3b: earlier success is not target progress                                 | pass                                  | pass                                         | pass                            |
| point 8: helped answers never independent evidence                         | pass                                  | pass                                         | pass                            |
| 7/21-day memory checks                                                     | pass                                  | pass                                         | pass                            |

### v4.3 failures, with evidence and verdict (for the founder; engine not changed, tests not loosened)

1. **No automatic restart: Marike and Thando. Genuine** (reviewer and this run agree).
   - Both orders: referred on `day 19: teaching (next_sitting) FR6-COMPARE 0/3 -> grown-up`.
   - They rest on days 19-32 (`rest (grown_up)`).
   - On day 33 come `check-up (memory_check) 10/14` and then `day 33: teaching (teach)
FR6-COMPARE 0/2`, with daily sittings at 0/2-0/3 to day 45.
2. **No automatic restart, and a second referral: Lerato-B. Founder question F6** (#51,
   open-questions 300).
   - Both orders: `day 33: teaching (next_sitting) FR6-ADDSUB 0/3 -> grown-up`.
   - The reviewer found that this second referral came from the journey for a mix-up she stopped
     showing on day 6.
3. **Heads-up before every referral: Lerato-B. Genuine, new with F7.**
   - Her second referral on day 33 has no heads-up of its own after the first referral on day 19.
4. **3a reassessment: Lerato-B. Genuine under the agreed definition.**
   - Gap: FR5-EQUIV ("starts earlier" by the approved `earlierVerdict` rule).
   - Taught FR6-EQUIV on day 5 and checked it alone with `day 7: independent FR6-EQUIV 6/6`.
   - Between day 7 and the referral on day 19 there was no independent step, retest, check-up
     answer, or journey answer with purpose `check` or `later-check` on FR6-ADDSUB, in either
     order. Her FR6-ADDSUB answers in that time were practice (42 with a hint or example, 14
     without) and extra practice.
   - The reviewer's run saw reassessments alone on 15-19 March. That was another order: F4 now
     counts them when they occur.
5. **Bad-day stop: Lerato-B, descending order only. Founder question F5** (#51, open-questions
   299). It also shows the order dependence (F1).
   - Descending: `practice FR6-ADDSUB 0/3` on days 8-18. Ascending: 1/3 on the same days.
   - Each new practice followed a teaching sitting with a right FR6-ADDSUB answer, mostly given
     after a hint or example (the reviewer's point: hinted right answers lift the stop).
6. **3b second half, ascending order: never happened. Test artefact, not an engine verdict.**
   - In that order no practice with nothing right was followed by another practice on the same
     skill, so the check had nothing to examine. It fails by the founder's rule.
   - In descending order it is exercised and passes.
   - Under v4.4 and v4.5 it is exercised and fails: the stop was lifted by right answers on
     FR5-COMPARE or FR5-EQUIV only, the earlier skill (FD-0067 3b, second half).
7. **Not reproduced: 14-day rest (Lerato-B practising at hour 2 of day 19, after the referral at
   hour 1). Genuine in the reviewer's run.**
   - Neither fixed order reaches it, so the rest check passes here.
   - It depends on order (F1). The #51 engine fix for order dependence must cover it.

These failures were first kept in the db project (`default.db.test.ts`). The founder then chose
Option A (23 December 2026): see "Third round" below.

### Known defects found by the new db-level tests (engine-regression project)

| Finding | Test                                                                                                                                         | v4.3     | v4.4     | v4.5     | Evidence                                                                                                                                                                                                                                                                                                 |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P6      | `pool-and-help.engine-regression.test.ts` "P6: a needed question kind with no approved item"                                                 | **fail** | n/a      | n/a      | journey offered (pool not empty); finishing the first lesson throws `No question record for FR6-ADDSUB add-sub.`, so the child is stuck. The test now also requires a driven sitting whenever the journey is offered, and counts an open journey whose sitting cannot start as stuck                     |
| P8      | same file, "P8: a question retired while its help try is open"                                                                               | **fail** | n/a      | n/a      | the retired question is still shown; an answer to it is accepted (`{ ok: true, outcome: "got_it" }`, expected `{ ok: false, reason: "not_found" }`) and a help try is recorded                                                                                                                           |
| P7      | `step-back-and-replay.engine-regression.test.ts` "no skill-gap journey is offered while the step-back skill's explanation 2 is not approved" | n/a      | **fail** | n/a      | the journey is still offered                                                                                                                                                                                                                                                                             |
| P9      | same file, "answers replayed: true only after the lesson was really read"                                                                    | n/a      | n/a      | **fail** | `replayed: true` with no lesson-read event, in a state built in the database (lesson no longer pending, `taught` kept). The normal path (child leaves, comes back) does not reach it: "the normal app path does not reach that state" passes (the lesson stays pending and lesson-done reads it). Latent |

They stay in the engine-regression project until fixed, so CI is not broken by a known defect.
Proposed outcome: **fix** under #51, then move them to the db project.

## Third round (founder, Option A, 23 December 2026)

### Known v4.3 defects: mandatory #51 release blockers

The genuine v4.3 failures above are moved out of the CI gate, unchanged, into
`src/learning/engine-regression/default-known-defects.engine-regression.test.ts`
(`npm run test:engines`). They run there under v4.3 in both tie orders with byte-for-byte the same
assertions. They are selected by test name from one constant, `V43_KNOWN_DEFECTS` in
`src/learning/engine-regression/standard.ts`. Each entry carries "#51" and the words "mandatory #51
release blocker". **Each of these is a mandatory #51 release blocker:**

| Known v4.3 defect (test name)                                                                                       | Evidence (v4.3, simulated)                                               | Founder question |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------- |
| no grown-up is called in before the earlier idea is taught, checked, and the original skill reassessed (FD-0067 3a) | Lerato-B, both orders: failure 4 above                                   | -                |
| the bad-day stop holds: never practice again straight after one with nothing right; one practice a day              | Lerato-B, descending order: failure 5 above (the ascending run passes)   | F5 (row 299)     |
| no automatic restart of the same unsuccessful cycle after the rest                                                  | Marike, Thando and Lerato-B, both orders, day 33: failures 1 and 2 above | F6 (row 300)     |
| the parent's heads-up comes before, and separately from, every request for a grown-up                               | Lerato-B's second referral on day 33, both orders: failure 3 above       | F6 (row 300)     |

Every other check of the standard runs under v4.3 in the db project (`default.db.test.ts`) and
must pass. The guard `known-defects-guard.db.test.ts` (db project) pins the exact list, the #51
wording, that the gate runs every other check, and that the known-defect file runs every listed
check. The P6 and P8 known defects (table above) stay where they are and are also #51 release
blockers.

### Coverage gap closed: Naledi (not an engine defect)

Failure 6 above (the 3b stop-lift check never exercised in the ascending order) was a coverage
gap. A synthetic child, **Naledi**, was added: Marike's mix-up, cleared by the FR6-EQUIV lesson
the tutor gives her after her look-back at FR5-COMPARE. In both tie orders under v4.3 her `day 2: practice FR6-COMPARE 0/3` is followed by
practice on FR6-COMPARE again on day 6, with right FR6-COMPARE answers in teaching sittings in
between (`day 5: teaching (next_sitting) FR6-COMPARE 2/2`). So the check examines a lifted stop in
both orders, and **v4.3 passes it**. It stays in the db project.

Correction (round 4, F4): FR6-EQUIV is **not** an earlier skill of FR6-COMPARE. The earlier skill
of FR6-COMPARE is FR5-COMPARE (`data/diagnostics/grade6_fractions.json`). Naledi's stop is lifted
by right answers on FR6-COMPARE, so her run shows that the check is exercised. Two corrections
(round 5, N3):

- It does not show that v4.3 lifts the stop only after right answers on the skill. The stop
  (tutor.ts `practiceToday`) reads the sitting's `correctCount`, which counts right answers on any
  skill in the sitting. A right FR6-EQUIV answer also fell in Naledi's window.
- The check counts a lift by any child. In the ascending order the lifts it examines are Naledi's.
  In the descending order Lerato-B's lifts (FR6-ADDSUB, days 8-18) are examined too.

The earlier-skill-only case is now tested directly (round 5, below).

Side observation (v4.4 and v4.5, not active): both call in a grown-up for Naledi straight after a
fully right teaching sitting (`day 6: teaching (next_sitting) FR6-COMPARE 3/3 -> grown-up` under
v4.4; `day 3: ... 3/3 -> grown-up` under v4.5). Proposed outcome: fix under #51.

### Mandatory #51 investigations

Pinning these in the tests (seeded ids, seeded `Math.random`, a ticking clock, id tie-breaks, both
tie orders) makes the runs repeatable. It **does not resolve the engine behaviour**. Both are
mandatory #51 investigations (founder, 23 December 2026):

1. **Question selection depends on random record ids**: the engine seeds its question choice from
   the journey's id (`seedOf(row.id …)`), and ids come from `crypto.randomUUID()`.
2. **Same-day journey order depends on missing or tied database ordering and the wall clock**:
   `startExtraPractice` (earliest `startedOn`, no tie-break), `contextFor` and the open-journey
   list in `startSkillSitting` (no `orderBy`), and `pickJourney` (`updatedAt`, real time).

### Founder answers

- F5 (open-questions 299) and F6 (open-questions 300) were answered by the founder on 23 December 2026. Both are #51 requirements, not implemented now; v4.3 is unchanged.

## Fourth round (independent review of aff0915, 23 December 2026)

Tests, fixtures and docs only. No engine change, and no check body loosened.

- **F1, point 8 could pass with nothing to catch.** No journey that made an independence claim held
  a helped answer. A synthetic child, **Kagiso**, was added: Sipho's mix-up, but still wrong
  straight after each explanation (driver `helpFirst`). Then he is right with a worked example
  and a hint he takes, then alone. A new precondition asks for at least one journey with a claim
  that also holds a hinted, example or planned-help answer. **v4.3 passes, in both orders.**
- **F2, the skill-gap half was never observed.** Ayo gave the right answer whenever every wrong
  choice named a mix-up. She now says "I'm not sure" there (fixture only). New preconditions:
  - her not-right, code-free check-up answers on FR6-COMPARE meet `RULES.some` (5 answers on 2
    days);
  - `checkupSkillGap` reads FR6-COMPARE "needs help";
  - `checkupMixUps` finds no likely mix-up.

  **v4.3 passes, in both orders.**

- **F3, the gate lost passing coverage.** Three gate-only checks (`V43_BASELINE_CHECKS`) restore
  what v4.3 passes of the moved checks. All three pass in both orders.
- **F6, the guard.** It now pins all 14 checks and the vitest include patterns.
- **F7, where 3a applies (v4.3, the same in both orders).** It applies to Lerato-B only. It is not
  applicable to the others:
  - Sipho, Lerato, Ayo, Naledi and Kagiso: no grown-up called in;
  - Marike and Thando: no gap found in an earlier skill of FR6-COMPARE (their look-back at
    FR5-COMPARE does not read "starts earlier").

## Fifth round (FD-0072, founder, 23 December 2026)

Tests, the fixture driver and docs only. No engine change, and no check body loosened. The four
known-defect checks are byte-identical.

### A: earlier-skill answers alone never lift the bad-day stop (v4.3 FAILS; now release blocker 5)

This was first added as `src/learning/engine/bad-day-earlier-skill.db.test.ts` (db project). At
the closeout it was moved unchanged to `bad-day-earlier-skill.engine-regression.test.ts` (FD-0073,
below). Under v4.3 the normal app
path never puts an FR5 question into an FR6 journey sitting (no such answer in any standard run,
in either order). So the test builds the window, in both tie orders:

1. A Marike-like child lives 3 days on the real path: `day 2: practice FR6-COMPARE 0/3`, and on
   day 3 no practice is offered.
2. A completed FR6-COMPARE journey sitting is written straight to the database: 2 right FR5-COMPARE
   answers (the `earlier` skill in grade6_fractions.json) and 1 wrong FR6-COMPARE answer.
3. The check: the tutor must still offer no FR6-COMPARE practice.
4. The control: after a right FR6-COMPARE check answer, the tutor offers practice. This shows the
   moment examined was one where practice could be offered.

**Result: v4.3 fails, in both orders.** The tutor offers FR6-COMPARE practice after the
earlier-skill-only sitting, because `practiceToday` reads the sitting's `correctCount` whatever the
skill of each answer. The control passes in both orders.

The test first stayed in the gate, so `npm run ci` was red, and went to the founder. The closeout
below records its move. Limit: the sitting in step
2 is a constructed state; v4.3 does not reach it by itself. v4.4 and v4.5 do reach it on their own
path (the standard's 3b stop-lift check fails there).

### B: mix-up journeys before referral (FD-0072, the F7 ruling; v4.3 passes)

The scope is a referral where there is no supported earlier-skill gap, by 3a's own rule. Before
such a referral the child must have had:

- targeted teaching on the mix-up: an explanation in the journey for a mix-up the child shows,
  witnessed by its "after-explain" questions;
- then a meaningful reassessment of the main skill alone.

"Meaningful" is `RULES.some`: 5 answers, on 2 days, in 2 kinds of question. That is the least the
approved evidence rules need before they read a skill at all. The kinds of question were added at
the closeout (review F3). "Alone" is `EVIDENCE_KINDS` (check-up, independent, retest), or a journey check, with
no hint, example or planned help.

Witnesses, the same in both orders:

| Child  | Referral                                                      | Teaching                 | Alone on FR6-COMPARE                    |
| ------ | ------------------------------------------------------------- | ------------------------ | --------------------------------------- |
| Marike | `day 19: teaching (next_sitting) FR6-COMPARE 0/3 -> grown-up` | after-explain from day 2 | 9 check-up answers on days 4, 11 and 18 |
| Thando | the same                                                      | the same                 | the same                                |

Lerato-B is out of scope: her referral has a supported gap, so 3a covers it.

### N1: Ayo's chosen wrong answers

Ayo's answers now record "not sure". In check-ups alone she gives 16 not-right answers on
FR6-COMPARE: 12 "not sure" and 4 chosen code-free wrong answers.

Limit: the check-up picks two-choice comparing questions whose only wrong choice names a mix-up,
so 5 chosen answers cannot be reached in check-ups without changing which questions the product
picks. The new precondition counts chosen code-free wrong answers in all the sessions the approved
evidence rules read (`EVIDENCE_KINDS`). There she gives 45 (26 "not sure", not counted).

### N2: baseline bad-day check

A fourth gate-only baseline check: "at most one practice with nothing right" for every child
except Lerato-B, because the known-defect check fails for her in the descending order. At the
closeout (F6) the exclusion became per order (`BAD_DAY_DEFECT_CHILDREN = { asc: [], desc:
["Lerato-B"] }`), so her ascending run stays covered. It passes in both orders; Marike, Thando and Naledi each have one zero-right
practice.

### #51 findings: premature referrals under v4.4 and v4.5 (not active)

A grown-up is called in straight after a fully right sitting:

- Naledi, v4.4: `day 6: teaching (next_sitting) FR6-COMPARE 3/3 -> grown-up`;
- Naledi, v4.5: `day 3: teaching (teach) FR6-COMPARE 3/3 -> grown-up`;
- Kagiso, v4.5: `day 3: teaching (next_sitting) FR6-ADDSUB 3/3 -> grown-up`.

Proposed outcome: fix under #51. The new FD-0072 check (B) also examines these referrals under
v4.4 and v4.5.

### Release blockers and CI cost

The release-blocker tests are mandatory before any production authorisation. For now they run
locally or by hand (`npm run test:engines`). Any recurring GitHub Actions run is coordinated with
#18 first. No workflow was added.

## Round 5 closeout (FD-0073 and FD-0074, founder, 23 December 2026)

A fresh independent reviewer confirmed that test A shows a genuine v4.3 defect (tutor.ts line 329:
`practiceToday` lifts the stop on any-skill `correctCount`). Only tests and docs changed.

### The five mandatory #51 release blockers

| #   | Blocker (test name or file)                                                                                                                                                                                                                                                                     | Where it runs                                                           | Fails under v4.3 in                                                                                         | Cause (where known)                                                                                                                                                  |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | no grown-up is called in before the earlier idea is taught, checked, and the original skill reassessed (FD-0067 3a)                                                                                                                                                                             | `default-known-defects.engine-regression.test.ts` (`V43_KNOWN_DEFECTS`) | both orders (Lerato-B)                                                                                      | she is referred on day 19 without FR6-ADDSUB being reassessed alone after the FR6-EQUIV check on day 7                                                               |
| 2   | the bad-day stop holds: never practice again straight after one with nothing right; one practice a day                                                                                                                                                                                          | the same                                                                | descending order only (Lerato-B, days 8-18)                                                                 | the stop is lifted by right answers given after a hint or an example in a teaching sitting (F5, row 299)                                                             |
| 3   | no automatic restart of the same unsuccessful cycle after the rest                                                                                                                                                                                                                              | the same                                                                | both orders (Marike, Thando, Lerato-B)                                                                      | after the 14-day rest, the same teaching cycle starts again on day 33; Lerato-B is referred again (F6, row 300)                                                      |
| 4   | the parent's heads-up comes before, and separately from, every request for a grown-up                                                                                                                                                                                                           | the same                                                                | both orders (Lerato-B)                                                                                      | her second referral (day 33) has no heads-up of its own                                                                                                              |
| 5   | success on any skill other than the main skill never lifts the bad-day stop on the main skill (test: "right answers on the earlier skill alone never lift the bad-day stop on the main skill", `src/learning/engine/bad-day-earlier-skill.engine-regression.test.ts`, `V43_KNOWN_DEFECT_FILES`) | that file, both tie orders                                              | both orders (constructed sitting); also reachable on the normal path through a same-level skill (see below) | tutor.ts `practiceToday` (line 329) lifts the stop on the sitting's `correctCount`, whatever the skill of each right answer. Confirmed by a fresh independent review |

- **Blocker 5 in full (FD-0073, FD-0074):**
  - **Earlier-skill case.** It is latent on v4.3's normal path: v4.3 never puts FR5 questions into
    FR6 journey sittings, so the test builds the sitting in the database.
  - **Same-level case (independent review F2).** It is **reachable on v4.3's normal path**. The
    FR6-COMPARE journey sittings for WHOLE_NUMBER_THINKING also ask FR6-EQUIV questions. Right
    FR6-EQUIV answers, while FR6-COMPARE stays wrong, count in the sitting's `correctCount` and can
    lift an FR6-COMPARE stop. This was seen in Naledi's window. No test is added for it now.
  - **Other versions.** v4.4 and v4.5 can expose similar behaviour on their own path (the
    standard's 3b stop-lift check fails there).
  - **Scope.** #51 explicitly covers every affected engine version, including v4.3.
  - **Test A limits** (independent review F7). Neither changes the cause:
    - the constructed sitting is a second journey sitting on the same day, which v4.3's
      one-sitting-a-day rule would not allow;
    - it asserts "no practice" rather than "rest".
  - **The correction phase must add a representative normal-path regression test.**
- **The F5 rule as extended (founder, FD-0074, 23 December 2026), a #51 requirement not
  implemented now.**
  - It covers EVERY skill other than the main skill: earlier prerequisites, same-level related
    skills (for example FR6-EQUIV), more advanced skills and unrelated skills.
  - Success elsewhere never on its own lifts a bad-day stop on the main skill.
  - Even independent success on the main skill respects the approved stopping, rest and
    reassessment rules.
- **A green main check is not educational release readiness.** `npm run ci` and the db project
  being green does not mean the engine is ready. All five mandatory blockers must be resolved and
  independently verified before the affected teaching engine is authorised for release. They run
  in the engine-regression project (`npm run test:engines`), locally or by hand, until a
  recurring run is agreed under #18.

### What changed

- **Test A** was moved with `git mv`, byte for byte, to
  `src/learning/engine/bad-day-earlier-skill.engine-regression.test.ts`. Its header still says "In
  the gate (db project)", because no byte was changed. It is registered as `V43_KNOWN_DEFECT_FILES`.
  The guard pins:
  - the file, its two test titles and its #51 note;
  - that the engine-regression include picks it up and the db include does not;
  - that no db-project file names it.
- **Check 5b**:
  - F3: it now needs all of `RULES.some`, including 2 kinds of question;
  - F4: it covers mix-up journeys only; referrals from skill-gap journeys are reported as not
    applicable;
  - F5: under v4.3 the examined set must include Marike and Thando.
- **Zero-right baseline (F6)**: Lerato-B is excluded only in the descending order.

### Ayo: still unresolved

The original requirement stays explicitly **unresolved**: at least `RULES.some.answers` chosen
code-free wrong answers on FR6-COMPARE **in check-ups**. She gives 4. Her 45 chosen code-free wrong
answers across all evidence sessions are additional evidence only and do not satisfy it
(open-questions 302).

## What this means

- Engine v4.3 is the default (FD-0069) and the temporary development baseline; its four known defects are mandatory #51 release blockers (third round, above). It kept every behaviour on the first (30-day) suite, but the strengthened suite of 23 December 2026 shows four failures: restart after the rest; the heads-up before every referral (Lerato-B's second referral); and, for Lerato-B, the reassessment before a grown-up and the bad-day stop. They are with the founder; see above.
- v4.4 and v4.5 share these regressions:
  - no heads-up;
  - the bad-day stop fails;
  - the same failing cycle restarts automatically after the rest.
- v4.5 also calls in a grown-up on day 3, before the missing earlier idea is taught.
- These are the safeguards to correct under #51. ChatGPT reviews them first (#43, #52), then the founder approves.
- v4.3 has its own gap: Marike and Thando are taught every day at 0 for 18 days before a grown-up is called in. That is not a regression, since v4.3 was approved this way. It is recorded for the founder and the #51 review.
