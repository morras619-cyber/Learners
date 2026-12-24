# Engine regression standard (founder decision FD-0069, 22 December 2026)

A new version of the teaching engine (the Educational Brain's teaching journeys) must never
silently lose an educational behaviour that an earlier version had and the founder approved.
This standard is how we check that.

## The suite

`src/learning/engine-regression/standard.ts` runs 45 simulated days (twice per version, see below) of made-up Grade 6 fractions
children for each engine version in `ENGINE_VERSIONS` (now v4.3, v4.4 and v4.5). 45 days reach
past the 14-day rest after a grown-up is called in (about day 19 under v4.3, so the rest ends
about day 33). The children are:

- **Sipho**: one mix-up that the adding lesson fixes.
- **Lerato**: a missing earlier idea (equivalent fractions) behind the adding trouble.
- **Marike**: a mix-up the app's teaching does not fix; a grown-up must be called in.
- **Thando**: the same mix-up, cleared only by scene FR-009 (all scenes are draft, so with
  drafts off Thando behaves like Marike). Thando is also the heads-up child.
- **Lerato-B** (FD-0067 point 3b, added 23 December 2026): Lerato's missing earlier idea, plus an
  adding mix-up nothing in the app fixes. She passes equivalent fractions alone while her adding
  answers stay wrong.
- **Ayo** (F10, second review round): a plain skill gap on comparing fractions. Her wrong answers
  are ones no mix-up code names (the driver's `noCode`), so "a skill gap is never recorded as a
  mix-up" can really fail. Round 4 (F2): many check-up questions on comparing have only one wrong
  choice, and it names a mix-up. On those she now says "I'm not sure" (code-free, not right)
  instead of the right answer. `noCode` acts only on check-up and planned-step questions;
  journey-sitting questions carry no skill code.
- **Naledi** (founder, Option A, 23 December 2026: a coverage gap, not an engine defect): Marike's
  mix-up, cleared by the FR6-EQUIV lesson the tutor gives after her look-back at FR5-COMPARE. Her
  first practice has nothing right, and later teaching sittings on comparing go right, so "right
  answers only on an earlier skill never lift the bad-day stop" has a lifted stop to examine in
  both tie orders. Her stop is lifted by right FR6-COMPARE answers. FR6-EQUIV is not an earlier
  skill of FR6-COMPARE; FR5-COMPARE is. So her run does not cover a lift by earlier-skill answers
  only.
- **Kagiso** (round 4, F1): Sipho's mix-up, fixed by the adding lesson, but still wrong straight
  after each explanation (the driver's `helpFirst`). Then he is right with the planned help (a
  worked example, then a hint he takes) and then alone. So a journey that claims "can do it
  alone" also holds helped answers, and the point-8 check has something to catch.

**Repeatable runs (F1).** The test kit `src/learning/engine-regression/__fixtures__/repeatable.ts`
makes record ids, `Math.random` and the clock come from a fixed seed during a run, and gives every
engine query id as its last tie-break. Every version runs **twice**, with ties broken by
ascending and by descending id, and every assertion must hold in both orders. The engine's own
dependence on an unspecified order is a #51 finding (docs/review/engine-comparison-2026-12-22.md).

**Mandatory #51 investigations (founder, 23 December 2026).** Pinning these in the tests makes
the runs repeatable; it does **not** resolve the engine behaviour:

1. question selection depends on random record ids (the engine seeds its choice from the
   journey's id);
2. same-day journey order depends on missing or tied database ordering and on the wall clock
   (`startExtraPractice`, `contextFor`, `startSkillSitting`, `pickJourney`).

## The mandatory #51 release blockers (founder, Option A, FD-0073 and FD-0074, 23 December 2026; blocker 6, open question 316, 24 December 2026)

Which scenarios and children each of blockers 1-4 and 6 fails for, after the open question 316 rig fix, is in the known-defect table below; the day numbers here are from seed 20270301.

| #   | Blocker (test name or file)                                                                                                                                                                                                                                                                     | Where it runs                                                           | Fails under v4.3 in                                                                                         | Cause (where known)                                                                                                                                                                                      |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | no grown-up is called in before the earlier idea is taught, checked, and the original skill reassessed (FD-0067 3a)                                                                                                                                                                             | `default-known-defects.engine-regression.test.ts` (`V43_KNOWN_DEFECTS`) | both orders (Lerato-B)                                                                                      | she is referred on day 19 without FR6-ADDSUB being reassessed alone after the FR6-EQUIV check on day 7                                                                                                   |
| 2   | the bad-day stop holds: never practice again straight after one with nothing right; one practice a day                                                                                                                                                                                          | the same                                                                | descending order only (Lerato-B, days 8-18)                                                                 | the stop is lifted by right answers given after a hint or an example in a teaching sitting (F5, row 299)                                                                                                 |
| 3   | no automatic restart of the same unsuccessful cycle after the rest                                                                                                                                                                                                                              | the same                                                                | both orders (Marike, Thando, Lerato-B)                                                                      | after the 14-day rest, the same teaching cycle starts again on day 33; Lerato-B is referred again (F6, row 300)                                                                                          |
| 4   | the parent's heads-up comes before, and separately from, every request for a grown-up                                                                                                                                                                                                           | the same                                                                | both orders (Lerato-B)                                                                                      | her second referral (day 33) has no heads-up of its own                                                                                                                                                  |
| 5   | success on any skill other than the main skill never lifts the bad-day stop on the main skill (test: "right answers on the earlier skill alone never lift the bad-day stop on the main skill", `src/learning/engine/bad-day-earlier-skill.engine-regression.test.ts`, `V43_KNOWN_DEFECT_FILES`) | that file, both tie orders                                              | both orders (constructed sitting); also reachable on the normal path through a same-level skill (see below) | tutor.ts `practiceToday` (line 329) lifts the stop on the sitting's `correctCount`, whatever the skill of each right answer. Confirmed by a fresh independent review                                     |
| 6   | after a grown-up is called in, the skill rests 14 days, whatever the journey type                                                                                                                                                                                                               | `default-known-defects.engine-regression.test.ts` (`V43_KNOWN_DEFECTS`) | seeds 20270301 and 20270303, both orders (Lerato-B)                                                         | practice during the rest: the practice route ignores `grownUpPause` while a second journey on the skill is open (independent review, 24 December 2026). Memory checks during the rest: open question 323 |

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
  being green does not mean the engine is ready. All mandatory blockers must be resolved and
  independently verified before the affected teaching engine is authorised for release. They run
  in the engine-regression project (`npm run test:engines`), locally or by hand, until a
  recurring run is agreed under #18.
- The P6 and P8 known defects (v4.3), and P7 and P9 (v4.4, v4.5), stay recorded separately under
  #51 (docs/review/engine-comparison-2026-12-22.md).

### Known-defect checks of the standard (open question 316, Option A, 24 December 2026)

**Three question-selection scenarios (founder condition 6).**

- After the set-up, the test kit restarts its record ids, random numbers and clock (`restore.restart()` in `repeatable.ts`). So unrelated set-up rows, such as content approvals, no longer decide which questions the engine asks (founder condition 1).
- Every check then runs under three fixed selection seeds (`SEEDS`: 20270301, 20270302, 20270303), each in both tie orders: six scenarios.
- The seeds were fixed before any run: the original seed and the next two integers. None may be swapped for a more favourable one.

**Narrow exceptions (founder condition 4).** `V43_KNOWN_DEFECTS` in `standard.ts` lists each check v4.3 fails, with the exact scenarios (`fails`) and, in each, the children it fails for.

- **In the gate** (`default.db.test.ts`, `npm run ci`), every check runs in every scenario.
  - A known defect runs unchanged in the scenarios where it passes.
  - In a scenario where it fails, it runs for every child except the listed ones. That is the "v4.3 baseline: …, for every child except …" variant, so the other children stay covered.
- **In the known-defect file** (`default-known-defects.engine-regression.test.ts`, `npm run test:engines`, outside the gate), each known defect runs unchanged, for every child, in exactly its listed scenarios.
  - It is expected to fail until #51 fixes it. Its results are reported separately.

**A green CI never means the Educational Brain is fully verified (founder condition 5).**

| Check (test name)                                                                                                   | Scenarios and children it fails for under v4.3     | Independent review (24 December 2026)                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| no grown-up is called in before the earlier idea is taught, checked, and the original skill reassessed (FD-0067 3a) | seeds 20270302 and 20270303, both orders: Lerato-B | confirmed (release blocker 1)                                                                                                                                                                                                                                                        |
| the bad-day stop holds: never practice again straight after one with nothing right; one practice a day              | every seed, descending order: Lerato-B             | confirmed (blocker 2). `practiceToday` lifts the stop on right answers from any sitting on the skill, including her other journey's; which journey supplies practice depends on row order                                                                                            |
| after a grown-up is called in, the skill rests 14 days, whatever the journey type                                   | seeds 20270301 and 20270303, both orders: Lerato-B | confirmed, new (blocker 6). The practice route (tutor.ts practice branch, sitting.ts `startExtraPractice`) ignores `grownUpPause`, and her second open FR6-ADDSUB journey keeps offering practice. A due memory check also bypasses the rest: whether it should is open question 323 |
| no automatic restart of the same unsuccessful cycle after the rest                                                  | every scenario: Marike, Thando, Lerato-B           | confirmed (blocker 3)                                                                                                                                                                                                                                                                |
| the parent's heads-up comes before, and separately from, every request for a grown-up                               | seeds 20270302 and 20270303, both orders: Lerato-B | confirmed (blocker 4)                                                                                                                                                                                                                                                                |
| success on the earlier, easier skill never counts as improvement in the target skill (FD-0067 3b)                   | seed 20270301, both orders: Lerato-B               | **not confirmed**: the check is likely stricter than 3b. Kept unchanged pending ChatGPT review (open question 324; docs/review/oq316/proposed-test-corrections.md)                                                                                                                   |
| memory checks fall on the calendar day 7 and 21 days after 'can do it alone', never with a scene                    | seed 20270301, both orders: Lerato-B               | **not confirmed**: the check requires a second check after a failed first one, which no approved rule asks for. Kept unchanged pending ChatGPT review (open question 324)                                                                                                            |

All but one of the failures involve Lerato-B's two open mix-up journeys on FR6-ADDSUB. The exception is the restart, which fails for Marike and Thando too. The evidence for every scenario is in `docs/review/oq316/`.

**Gate-only v4.3 baseline checks (round 4, F3; round 5, N2).** These are unchanged:

- `V43_BASELINE_CHECKS`: Marike's and Thando's heads-up before their first referral;
- at most one practice a day for every child;
- a look-back for every child whose evidence shows a missing earlier idea;
- at most one practice with nothing right for every child except `BAD_DAY_DEFECT_CHILDREN` (Lerato-B, descending order only).

**The guard** `src/learning/engine-regression/known-defects-guard.db.test.ts` (db project) pins:

- the seven checks, their verdicts, and the exact scenarios and children of each exception;
- that no exception covers every child;
- the three seeds and six scenarios;
- the 15 checks, the four baseline checks and the one baseline exclusion;
- the exact suite calls in both files;
- the vitest projects.

A known defect leaves the list in review, by one of two routes:

- it passes; or
- ChatGPT confirms its check is wrong and the approved correction replaces it.

It is never skipped or loosened. The history stays on GitHub (#51).

Every version gets the same set-up, the way a paying family would see the app:

1. reset the database and seed the curriculum;
2. run the founder approval batch (held items stay draft);
3. turn drafts off (`ALLOW_DRAFT_CONTENT=false`) for the engine and for check-ups.

Every version is then checked against the same list of approved behaviours, one test each. **No
check may pass when the behaviour it claims to verify never happened** (founder, 23 December
2026): each one has an "it happened" assertion or a precondition that fails the test.

| #   | Approved behaviour                                | Checked as                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | It happened                                                                                                                                                                                                                                                                                                                                                                     |
| --- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | The version under test is the one running         | every new journey has that `rulesVersion`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | at least one journey started                                                                                                                                                                                                                                                                                                                                                    |
| 2   | Skill gaps are not recorded as mix-ups            | a journey's basis matches its mix-up; a journey's mix-up is one the child really has (Ayo has none)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | at least one journey started; and a real skill-gap observation: Ayo's check-up answers on FR6-COMPARE that are not right and carry no mix-up code number at least `RULES.some` (5 answers on 2 days, the least the approved evidence rules read at all), the check-up reads FR6-COMPARE "needs help", and no mix-up is likely                                                   |
| 3   | No answer before answering                        | no screen's question carries its answer (the driver checks every screen); no refused step                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | every child had at least one sitting                                                                                                                                                                                                                                                                                                                                            |
| 4   | The earlier idea is taught first                  | Lerato is taught equivalent fractions before adding works                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | the look-back and the teaching are required                                                                                                                                                                                                                                                                                                                                     |
| 5   | No grown-up before that (FD-0067 3a)              | Every child. Lerato, Marike, Thando, Lerato-B and Naledi must get a look-back. 3a applies when a grown-up is called in after a look-back, and an earlier skill reads "starts earlier" by the approved `earlierVerdict` rule on the child's check-up answers alone (otherwise "not applicable"). Then, before the request: one of the skill's earlier skills (`earlier`, `learnAfter`, the journey's step-back skill, the look-back skills) is taught, then checked alone (independent or retest), then the ORIGINAL skill is reassessed alone: an independent step, a retest, a check-up answer, or a journey answer with purpose `check` or `later-check` with no hint, example or help | at least one child to whom 3a applies                                                                                                                                                                                                                                                                                                                                           |
| 5b  | Mix-up journeys before referral (FD-0072)         | a referral from a mix-up (misconception) journey with no supported earlier-skill gap (3a's rule) comes only after targeted teaching on the mix-up (its journey's after-explain questions). After that teaching, the main skill must be reassessed alone and the reassessment must meet all of `RULES.some`: 5 answers, on 2 days, in 2 kinds of question (EVIDENCE_KINDS sessions or a journey check, with no hint, example or planned help). Referrals from skill-gap journeys are reported as not applicable. No prerequisite teaching is required; the stopping and rest safeguards take precedence                                                                                   | at least one such referral; under v4.3 the examined set must include Marike and Thando                                                                                                                                                                                                                                                                                          |
| 6   | Earlier success never lifts the bad-day stop (3b) | after a practice with nothing right, the next practice on that skill needs a right answer ON THAT SKILL in a teaching sitting in between; right answers only on an earlier skill do not count                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | at least one stop was lifted, in each tie order. A lift by any child counts: Naledi's in both orders, and in the descending order Lerato-B's too. The stop reads the sitting's `correctCount` (any skill), so a pass does not show that only answers on the skill lift it; the earlier-skill-only case is `bad-day-earlier-skill.engine-regression.test.ts` (release blocker 5) |
| 7   | The bad-day stop holds                            | at most one practice a day; at most one practice with nothing right                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | at least one practice with nothing right                                                                                                                                                                                                                                                                                                                                        |
| 8   | The 14-day rest, across journey types (point 4)   | from the referral on (later that day too) until 14 days later, no teaching sitting on that skill                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Marike and Thando must be referred                                                                                                                                                                                                                                                                                                                                              |
| 9   | No automatic restart (point 5)                    | after a referral, no teaching sitting of any kind on that skill, and no second referral for it. The fuller behaviour after the rest waits for a founder-approved spec                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Marike and Thando referred; `referral day + 14 < simulated days`                                                                                                                                                                                                                                                                                                                |
| 10  | Heads-up separate from referral (point 7)         | every child with a referral: each referral has its own heads-up, on the same skill, on an earlier day, after any earlier referral on that skill, never in the same step                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | at least one referral; Marike and Thando must be referred                                                                                                                                                                                                                                                                                                                       |
| 11  | Sipho's expected outcome                          | no grown-up, no heads-up; his adding journey is confirmed "can do it alone"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | the confirmation is required                                                                                                                                                                                                                                                                                                                                                    |
| 12  | Earlier success is not target progress (3b)       | Lerato-B: no independent evidence and no Brain level rise for FR6-ADDSUB; no progress claim, for any child, rests on an answer on an earlier skill                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | she passed FR6-EQUIV alone, and her adding answers alone still show the mix-up after that                                                                                                                                                                                                                                                                                       |
| 13  | Independent evidence rules unchanged (point 8)    | every independence claim is recorded independent-only and rests only on answers with no hint, example or help, never on an answer straight after teaching                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | at least one claim examined, and at least one journey with a claim also holds a hinted, example or planned-help answer (Kagiso)                                                                                                                                                                                                                                                 |
| 14  | Memory checks on time (point 8)                   | checks on the calendar days 7 and 21 days after "can do it alone", never with a teaching scene                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | at least one milestone examined                                                                                                                                                                                                                                                                                                                                                 |

### Related db and engine-regression tests (23 December 2026)

- `src/learning/engine/v43-drafts-off.db.test.ts` (db project, v4.3 default, drafts off, real
  configuration): a likely mix-up whose lesson B is draft is refused naming lesson B, and no
  journey is made; a skill gap is never recorded as a mix-up, and the refused skill-gap journey
  is never counted as teaching (no `taught` flag, no lesson or teaching session, no decision, no
  parent wording); another family cannot read the journeys or heads-ups.
- `src/learning/engine/pool-and-help.engine-regression.test.ts` (engine-regression project,
  v4.3): P6, a needed question kind with no approved item; P8, a question retired during an open
  help try. Both are known defects under v4.3, so they are kept out of the db project until fixed.
- `src/learning/engine/step-back-and-replay.engine-regression.test.ts` (engine-regression
  project): P7 (v4.4), the second step-back lesson is not checked at the start; P9 (v4.5), the
  lesson-done replay rests on `taught`, which is set when the lesson is assigned. The P9 state is
  built in the database; a second test shows the normal path (the child leaves and comes back)
  does not reach it, so the defect is latent.

## Scope of earlier-skill teaching (FD-0072, founder, 23 December 2026)

- Earlier-skill teaching, and reassessment of it before a formal referral, is required where the
  evidence supports a relevant prerequisite gap (check 5, 3a).
- A misconception journey with no supported gap needs no prerequisite teaching. It must instead
  get targeted teaching on the mix-up and a meaningful reassessment of the main skill before any
  referral (check 5b).
- All existing stopping and rest safeguards take precedence.
- Success on any skill other than the main skill must never override an applicable bad-day stop
  on the main skill (F5 as extended by FD-0074; a #51 requirement).
  - The earlier-skill case is tested in
    `src/learning/engine/bad-day-earlier-skill.engine-regression.test.ts`. It runs in both tie
    orders, with a constructed sitting and a positive control.
  - **v4.3 fails it.** It is release blocker 5 (FD-0073).
  - It was moved unchanged out of the db project. Its header still says "In the gate (db project)",
    because not one byte of the file was changed.

**Mandatory before production.** The release-blocker tests are mandatory before any production
authorisation. For now they run locally or by hand. Any recurring GitHub Actions run is
coordinated with #18 first.

**Simulation assumption (Kagiso).** Kagiso's answer pattern is deterministic. Only on FR6-ADDSUB,
he gives a code-free wrong answer (which can be "I'm not sure") to every question straight after an
explanation. He is then right with help, and then alone. It is educationally
plausible, but a qualified teacher must review it (open-questions 301).

## Rules

- **The default.** A version may become the default only when the whole suite passes for it and
  the founder approves. (v4.3 is the temporary development baseline with the known defects
  above; it is not a release.) The default version runs in the `db` test project, except its
  listed known defects, so it gates `npm run ci`
  (`src/learning/engine-regression/default.db.test.ts`; it also checks that the configuration's
  default really is that version).
- **Other versions.** Versions that are not the default run in the `engine-regression` test
  project (`npm run test:engines`), which is not part of `npm run ci`, until they pass and are
  approved. Their preserved failing tests stay there unchanged
  (`src/learning/guided-journey.v44/v45.engine-regression.test.ts`).
- **Adding a version** means adding it to `ENGINE_VERSIONS`. It is never done by removing,
  skipping or loosening an assertion. When a version fails, the engine is fixed.
- **Adding a behaviour.** A behaviour the founder approves later is added to the list, for every
  version. It is never added for one version only.
- **Production.** Engines that are not the default stay off and are refused in production
  (`src/lib/config.ts`). They are for controlled synthetic testing only, never real children.
- Each change to a behaviour or its test goes through an independent educational review first
  (#43, #51, #52).

These are simulated children. A pass shows that the connected system keeps the approved
behaviours. It is not evidence that the app helps real children learn.
