# rc/oneapp: the 22 database test failures under the production defaults (22 December 2026)

Founder instruction (22 December 2026): quality comes before finishing tonight. Every failure is
documented here before any correction. Nothing in marking, mastery, evidence, retention intervals
(7/21 days), draft safeguards or parent/grown-up intervention rules may change just to pass a
test. **This document changes no code.** An independent reviewer checks the classifications
before any correction is made.

## How the failures were found

- Full db project on `cc030d8` (the one-application config merged with the candidate `fa5a574`),
  database `learners_test_oneapp`: 65 files, 1,517 tests, 1,495 passed, 22 failed, in 11 files.
- Diagnostic re-run of those 11 files with `TEACHING_V45=false` (and `RETEACH_V44=false` in
  `guided-journey`) pinned: 4 still failed. They were the 3 "refused without draft content" tests
  (D1-D3) and `mobile-practice`. **So 18 of the 22 come from engine v4.5 now being on by default.**
  Those pins were not committed: per the founder, they would remove database coverage of the
  production path.
- Re-run of the 11 files under the defaults, after merging rc/journeys `48f0d08` (`6d4d7b2`):
  21 failed. The `mobile-practice` failure is fixed by `48f0d08`.
- `guided-journey` was run twice with its day-by-day log written out (`GUIDED_LOG`): under the
  defaults 5 of 7 failed, with v4.4 and v4.5 off 7 of 7 passed. The quoted log lines below come
  from those two runs.

What changed in the defaults: `src/lib/config.ts:276-278` (`reteachV44` and `teachingV45` are
`?? true`, FD-0040). Together with `src/learning/engine/store.ts:159-163` (`newJourneyRules`
prefers v4.5, and since `b18e226` no longer checks draft content) and
`src/diagnosis/checkup.ts:966-1059` (v4.5 same-skill follow-ups in check-ups).

Classification key:

- **A**: a legitimately outdated test expectation from an approved change (the approval is named).
- **D**: an application defect.
- **F**: a founder question. The result touches evidence, retention or grown-up intervention, so it
  is not decided here.

## Summary

| #     | Test (file > name, shortened)                                         | Class               |
| ----- | --------------------------------------------------------------------- | ------------------- |
| 1     | acceptance > 1. Whole cycle, success path: 'Learnt' with dates        | **F**               |
| 2     | checkup-reasons > asks on the same flagged question, right or wrong   | A (to verify)       |
| 3     | checkup > digs deeper after a possible misunderstanding               | A                   |
| 4     | checkup > checks the earlier-grade skill ... stops at 4 extra         | A                   |
| 5     | guided-journey > Lerato: looks back, teaches FR6-EQUIV first          | **F**               |
| 6     | guided-journey > Marike: grown-up called in, then the mix-up rests    | **D / F**           |
| 7     | guided-journey > memory checks keep their 7 and 21 days               | **F**               |
| 8     | guided-journey > teaching scenes: the mix-up's scene teaches A        | **F**               |
| 9     | guided-journey > the parent's gentle heads-up                         | **F**               |
| 10    | mobile-p2 > phone teaching journeys ... resume and replay safely      | **D**               |
| 11    | mobile-practice > a whole maths round                                 | A (fixed, 48f0d08)  |
| 12-14 | mobile-skill-gap > D1/D2/D3 lesson A, typed answers, the end          | A                   |
| 15    | mobile-skill-gap > ... journeys are off without the switch            | **D** (kill switch) |
| 16    | grade2-add-subtract > struggles, A, B another way, improves           | A                   |
| 17    | grade2-place-value > a demonstrated gap starts ... v4.4               | A                   |
| 18    | grade2-place-value > is refused with RETEACH_V44 off or without draft | **D** (two parts)   |
| 19    | grade6-decimals > a demonstrated gap starts ... v4.4                  | A                   |
| 20    | grade6-decimals > is refused with RETEACH_V44 off, without draft ...  | **D** (two parts)   |
| 21    | grade7-operations > a demonstrated gap starts ... v4.4                | A                   |
| 22    | grade7-operations > is refused with RETEACH_V44 off or without draft  | **D** (two parts)   |

Totals: 11 A (11 is already fixed by `48f0d08`; 2 still to verify), 5 D (10, 15, 18, 20, 22),
5 F (1, 5, 7, 8, 9), and 6 is both D and F: 22 in all. Nothing has been corrected.

## Each failure

**1. `src/diagnosis/acceptance.db.test.ts:105`, success path history.**

- Expected: the first "needs_help" on 2026-11-04 (the third daily check-up).
- Observed: `{ day: "2026-11-03", word: "needs_help" }`, one day earlier. The "strong" and
  "learnt" entries are unchanged.
- Cause: v4.5 asks up to `SAME_DAY_V45.checkup.followUps` extra same-skill questions after a
  wrong answer (`checkup.ts:966-1040`; `same-day-rules.ts:81-82`). The second check-up therefore
  already holds enough evidence for the unchanged evidence rules to say "needs help".
- Class: **F**. It comes from approved adaptive question volume (FD-0035, `b18e226`). But it moves
  the date of a label the parent sees, which is evidence-facing.
- Proposed correction: none until the founder decides. If accepted, keep this test as an
  explicit v4.4 test, and add a v4.5 test that asserts the earlier date and that "needs help"
  still needs two separate days.
- Evidence: the evidence code is unchanged (`src/diagnosis/evidence.ts` is frozen; dx-freeze
  intact). The pinned run passes.

**2. `src/diagnosis/checkup-reasons.db.test.ts:147`.**

- Expected: the "why" question sits at the same index for an all-right and an all-wrong child
  (`[9]`).
- Observed: `[16]` for the all-wrong child.
- Cause: v4.5 inserts same-skill follow-ups straight after a wrong answer
  (`checkup.ts:1040`, `plan.items.splice(input.index + 1, 0, sameSkill)`). Every later question
  moves down.
- Class: A, to verify. The test compares positions, but the rule (decision 271) is about the same
  flagged question.
- Proposed correction: compare the flagged question's key, not its index, under the defaults.
  First verify that index 16 is the same flagged question (not yet confirmed).
- Evidence: the pinned run passes.

**3. `src/diagnosis/checkup.db.test.ts:362`, digs deeper.**

- Expected: the follow-up is the last item of the plan.
- Observed: `added.followUp` is `undefined`.
- Cause: the v4.5 follow-up is inserted at `index + 1` (`checkup.ts:1040`), not appended
  (`:1059`).
- Class: A (FD-0035, `b18e226`).
- Proposed correction: find the follow-up by `followUp: true` after the answered index, and keep
  every other assertion (a different kind of question that can show the same mix-up).
- Evidence: the pinned run passes.

**4. `src/diagnosis/checkup.db.test.ts:424`, cap of 4.**

- Expected: `MAX_FOLLOW_UPS` (4) extra questions.
- Observed: 8.
- Cause: the v4.5 cap is `SAME_DAY_V45.checkup.maxFollowUps.senior = 8`
  (`same-day-rules.ts:82`; `checkup.ts:1014-1016`).
- Class: A (approved adaptive question volume, FD-0035 / `b18e226`). There is still a cap, and the
  daily limit still applies (`daily-limit.ts`).
- Proposed correction: under the defaults, assert the v4.5 cap and the earlier-grade probe. Keep
  4 in an explicit v4.4 test.
- Evidence: the pinned run passes.

**5. `src/learning/guided-journey.db.test.ts:207`, Lerato.**

- Expected: a look-back check-up on FR6-EQUIV, then a lesson on FR6-EQUIV first.
- Observed: no look-back line. The v4.5 log shows a skill-gap journey on FR6-ADDSUB on day 1,
  then "day 3: teaching (teach) FR6-ADDSUB 3/3 -> grown-up", then grown-up rest.
- Cause: v4.5 starts the journey the day the gap is seen (`store.ts:159-163`, `observedToday`
  `store.ts:356-366`), before the look-back identifies the missing earlier idea.
- Class: **F**. Teaching order and the earlier referral change what a child is taught first.
- Proposed correction: founder decision; then an engine-owner review of the day-3 referral
  (see 6).
- Evidence: the logs. In the v4.3 run Lerato is taught FR6-EQUIV first.

**6. `src/learning/guided-journey.db.test.ts:225`, Marike.**

- Expected: after "-> grown-up", no more teaching, lessons, practice or guided sittings.
- Observed: after the first referral, the log has "day 11: lesson FR6-EQUIV ...", "day 18:
  teaching (next_sitting) FR6-COMPARE 0/6 [scene FR-003 lesson]" and more, then a second
  "-> grown-up" on day 20.
- Cause, two parts, to confirm with the engine owner:
  - The first referral comes on day 3 straight after a sitting with "3/3".
  - Teaching on the same skill starts again 15 days later. It looks like a second journey with a
    different focus: the skill-gap and mix-up journeys may share a skill
    (`journey-basis.db.test.ts`, "a mix-up and a skill gap may share a skill").
- Class: **D / F**. "A grown-up is called in, and the same mix-up is then given a rest" is an
  approved safeguard, and under the defaults it does not hold for the skill. Lerato shows the same
  pattern: "day 18: teaching (next_sitting) FR6-ADDSUB" after "day 3 ... -> grown-up".
- Proposed correction: not by editing the test.
  - A grown-up referral on any journey for a skill must rest every journey on that skill until
    the parent acts.
  - A referral must not follow a fully right sitting without a stated reason.
  - Both are engine changes for the engine owner, after the founder's review.
- Evidence: the `guided-defaults` and `guided-old` logs. Under v4.3 a single referral comes on
  day 19, followed only by rest.

**7. `src/learning/guided-journey.db.test.ts:236`, memory checks.**

- Expected (Lerato): later-check days `[10, 24]` (milestone + 7, + 21).
- Observed: `[]`.
- Cause: the retention constants are unchanged (`rules.ts:87`, v4.5 spreads
  `ENGINE_RULES.retention`, `rules.ts:156-157`). The checks were simply not held. The likeliest
  reason is the grown-up rest that follows the early referral (see 6).
- Class: **F**. The retention schedule is not being met under the defaults. Reported to the
  founder per instruction; no correction.
- Evidence: the logs. Under v4.3 all memory checks fall on milestone + 7 / + 21.

**8. `src/learning/guided-journey.db.test.ts:250`, teaching scenes.**

- Expected: Sipho's mix-up scene "[scene FR-005 lesson]".
- Observed: 0 lines. Sipho's v4.5 day 1 is "teaching (teach) FR6-ADDSUB 6/6" with no scene.
- Cause: under v4.5 the journey starts on day 1 as a skill-gap journey (no mix-up label yet: a
  "likely" mix-up needs 2+ sightings on 2+ days, `evidence.ts:60`, frozen). A skill-gap journey
  gets only a general scene (decision 268, `scenes.ts` `sceneFits`), and FR-005 is a mix-up
  scene.
- Class: **F**. `docs/review/brain-same-day.md` ("Not done, needs a decision") already records that
  v4.5 teaches the observed gap without a label. Mix-up-specific teaching is then bypassed.
- Evidence: the logs.

**9. `src/learning/guided-journey.db.test.ts:268`, parent heads-up.**

- Expected: Thando's heads-up shown once, then withdrawn.
- Observed: none shown. Thando's v4.5 log is all right from day 1 ("teaching (teach)
  FR6-COMPARE 6/6 [scene FR-009 lesson]").
- Cause: the five hard sittings never happen. With no hard sittings the heads-up correctly stays
  quiet (`early-help.ts`, unchanged).
- Class: **F**. The safeguard still exists, but under the defaults no database test exercises it.
- Proposed correction: a v4.5 persona with five hard sittings on 2+ days must be added, so the
  safeguard keeps coverage under the defaults. The engine owner must also confirm that v4.5 still
  routes to early help or the heads-up.
- Evidence: the logs.

**10. `src/lib/mobile-p2.db.test.ts:702`, lesson-done replay.**

- Expected: lesson-done sent again gives `{ version: 1, done: true, replayed: true }`.
- Observed: `{ error: "no_lesson" }` (409).
- Cause: `src/lib/mobile-journeys.ts:358` treats a lesson as already read only if the plan has an
  "after-explain" item. Under v4.5 the first question after a lesson is guided "practice"
  (`policy.ts:460`); "after-explain" comes later (`policy.ts:474`).
- Class: **D**. A lost reply on a weak connection gives the phone an error instead of "already
  done".
- Proposed correction: detect "lesson already finished in this sitting" from the sitting's own
  record (the plan's lesson cleared after `finishJourneyLesson`, or its event), not from one item
  purpose. Keep the test unchanged.

**11. `src/lib/mobile-practice.db.test.ts:169`, whole maths round.**

- Expected: a dot picture is seen.
- Observed: `false`.
- Cause: content change on rc/journeys (pictures that could leak the answer were removed).
- Class: A. Fixed by rc/journeys `48f0d08` (bank-wide `leakOf` check), merged as `6d4d7b2`. It
  passes there.

**12-14. `src/lib/mobile-skill-gap.db.test.ts:193`, D1 PV2-TENS, D2 DEC6-COMPARE, D3 OPS7-ORDER.**

- Expected: `rulesVersion: "v4.4"`.
- Observed: `"v4.5"`.
- Cause: `store.ts:161` with `teachingV45` on by default.
- Class: A (FD-0040 production defaults, FD-0041 priority 2; v4.5 `b18e226`).
- Proposed correction: assert v4.5 under the defaults, and keep the rest of each test (lesson A,
  typed answers, no answer key) unchanged. Add a separate explicit v4.4 test only if v4.4 stays
  reachable.

**15. `src/lib/mobile-skill-gap.db.test.ts:300`, journeys off without the switch.**

- Expected: with `RETEACH_V44=false`, starting a skill-gap journey gives 404.
- Observed: 200.
- Cause: `newJourneyRules` returns v4.5 whenever `teachingV45` is on, whatever `reteachV44` says
  (`store.ts:161`). v4.5 is v4.4 plus same-day rules, so `RETEACH_V44=false` no longer switches off
  skill-gap teaching.
- Class: **D**, kill-switch semantics. A kill switch that does not stop the feature is not a kill
  switch.
- Proposed correction: v4.5 only when `reteachV44 && teachingV45` (v4.5 builds on v4.4). Then
  `RETEACH_V44=false` stops both, and the test holds as written. Engine owner to confirm.

**16. `src/learning/journeys/grade2-add-subtract.db.test.ts:183`.**

- Expected: `rulesVersion: "v4.4"`.
- Observed: `"v4.5"`.
- Cause: as 12-14. Class: A.
- Proposed correction: as 12-14. The journey still reaches "alone" (line 181 passed).

**17, 19, 21. grade2-place-value `:147`, grade6-decimals `:132`, grade7-operations `:147`, a
demonstrated gap starts a journey.**

- Expected: `rulesVersion: "v4.4"`.
- Observed: `"v4.5"`.
- Cause and class: as 12-14, A.

**18, 20, 22. grade2-place-value `:165/176`, grade6-decimals `:152/163`, grade7-operations
`:165/176`, "is refused with RETEACH_V44 off or without draft content".** Two separate findings:

- (i) Under the defaults, the `RETEACH_V44=false` part fails (`null`, not `EngineOffError`).
  Cause as 15. **D**, kill switch.
- (ii) With v4.5 pinned off, the `ALLOW_DRAFT_CONTENT=false` part still fails.
  - Expected: a skill-gap journey on content that is still draft cannot start when drafts are
    off.
  - Cause: `b18e226` removed `allowDraftContent` from `newJourneyRules`. The commit says "content
    eligibility is decided by approval status", but `journeyStartCheck` (`store.ts:465-500`) checks
    no approval status, so the refusal is simply gone.
  - The sittings still filter content (`sitting.ts:220, 527, 1019, 1076, 1454`:
    `topicContent`/`lessonFor` with `allowDraftContent`), so draft questions and lessons are not
    shown. But a journey can be offered and started that then has no lesson or questions.
  - Class: **D**. The draft safeguard has moved to the wrong level and is no longer tested at
    journey start.
  - Proposed correction: `journeyStartCheck` refuses (EngineOffError, "content not approved") when
    the skill's lessons A and B or its question pool are not visible under `allowDraftContent`.
    Keep the test assertion unchanged.

## Further findings (journeys builder, coordinator)

- **`store.ts:158` gate.** On the journeys builder's base, `newJourneyRules` used an approved
  journey's rules only when `allowDraftContent && reteachV44`. Under the production defaults
  (drafts off) approved journeys would then never run.
  - On rc/oneapp this is already gone: since `b18e226`, `store.ts:159-163` reads the config fields
    only.
  - The right gate is the engine version from the switches alone (v4.5 only with v4.4, see 15),
    plus an approval-status check at journey start (18-22 (ii)).
  - Drafts stay refused by `ALLOW_DRAFT_CONTENT` (`config.ts`, unchanged) and by the content
    filters in `sitting.ts`.
- **Git stash.** `git stash list` in this worktree shows only `stash@{0}` (WUI6R.2 layout
  experiment), which is not mine. My stash `346e035` held a WIP of `c1ed003`. Everything in it was
  committed in `c6161e1`, and `docs/release/production-readiness.md` is in `c6161e1` and later
  commits. Nothing of mine is missing. Stash is no longer used on rc/oneapp.

## Coverage rule for the corrections (founder, 22 December 2026)

Each safeguard above must keep a database test that runs under the production defaults. A pin to
v4.3 or v4.4 is allowed only in an extra test that is explicitly about that older version, never
as a replacement. Safeguards that need a default-path test after correction:

- the follow-up cap;
- the grown-up rest (6);
- retention 7/21 (7);
- the heads-up (9);
- the replay (10);
- the kill switch (15);
- draft refusal at journey start (18-22).

## Corrections made under FD-0067 (22 December 2026, rc/oneapp)

Founder decision FD-0067: engine v4.5 off by default until #51 is resolved (not complete or
commercially ready); v4.4 stays on; the six reviewed safe corrections go ahead. Nothing in marking,
mastery, evidence, retention intervals, draft safeguards or grown-up intervention rules changed.

| Correction                                                                                                                                                                                                                                                                                                                                          | Where                                                         | Test                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Config: `TEACHING_V45` off by default everywhere, switchable on (no environment sets it; the test-environment workflow has an "Engine v4.5" choice, off by default)                                                                                                                                                                                 | `src/lib/config.ts`, `.github/workflows/test-environment.yml` | `config.test.ts`, `config.reteach.test.ts`, `test-environment.test.ts`                                  |
| (a) journey start refuses content that may not be shown (restores the safeguard `b18e226` removed, independent of v4.5)                                                                                                                                                                                                                             | `store.ts` `contentMissing`, called by `journeyStartCheck`    | `journey-basis.db.test.ts` (drafts off), pack tests 18/20/22 (unchanged), `approved-journey.db.test.ts` |
| (b) offered only when lesson A, lesson B, the step-back skill (lesson and questions) and the question pool can be shown                                                                                                                                                                                                                             | `store.ts` `contentMissing`                                   | `approved-journey.db.test.ts` (a, b), `journey-basis.db.test.ts` (step-back)                            |
| (c) v4.5 only when `reteachV44 && teachingV45` (journeys, check-up follow-ups, daily limit)                                                                                                                                                                                                                                                         | `store.ts` `newJourneyRules`, `checkup.ts`, `daily-limit.ts`  | `approved-journey.db.test.ts` (c); `mobile-skill-gap` row 15 unchanged                                  |
| (d) phone lesson-done replay is a replay when `plan.taught` (v4.4 after-explain check kept)                                                                                                                                                                                                                                                         | `mobile-journeys.ts`                                          | `mobile-p2.db.test.ts` (v4.5 replay test)                                                               |
| (e) a question retired mid-sitting is never shown or marked: replaced by a visible one of the same request, else the sitting is unavailable; answers to it are refused                                                                                                                                                                              | `sitting.ts` `keepCurrentVisible`, `submitJourneyAnswer`      | `approved-journey.db.test.ts` (two e tests)                                                             |
| (f) outdated tests: #2 compares the flagged question itself; #3 and #4 have explicit v4.5 tests (same-skill follow-up inserted after the answer; intermediate cap with the FR5 probe); #11 checks real pictures on a Grade 4 data-handling round (multiplication shows none since `3a315aa`); #7 counts calendar days; #1 one-day "needs help" test | test files named                                              | as named                                                                                                |

Limit of (e): when the pack offers no visible question for the engine's request (the only record
of a required form was retired), the sitting shows as unavailable until the content is approved
again. Ending the engine's sitting there needs an engine change (the engine waits for that answer):
engine owner, with #51.

Rows 12-14, 16, 17, 19, 21 pass unchanged under the new defaults (v4.4).

## Under FD-0069 (22 December 2026, rc/oneapp)

Founder decision FD-0069 switches both newer engines off by default. Engine v4.3 is now the stable
default. `RETEACH_V44` and `TEACHING_V45` are refused in production and are for controlled
synthetic testing only.

- The six corrections are kept.
- Tests that exercise v4.4 or v4.5 paths now switch those engines on explicitly: journey-basis, approved-journey, the packs, same-day, sitting.v44, the mobile skill-gap and phone tests, the check-up v4.5 describe and acceptance 1b. Acceptance 1b now runs under v4.3, v4.4 and v4.5.
- The preserved failing guided-journey tests are unchanged. They run in the `engine-regression` project (`npm run test:engines`) under v4.4 and v4.5.
- The cross-version standard is described in `docs/standards/engine-regression-standard.md`. The results are in `docs/review/engine-comparison-2026-12-22.md`.
