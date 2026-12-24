# A-B51-2: changed assertions and unchanged historical evidence (issue #51)

Status: written for review on 24 December 2026, as part of A-B51-2 (the failing regression tests).
Nothing here is built, switched on or approved by this list. It is the list the execution
boundary of ChatGPT's review asks for (#51 comment 8037734868: "explicitly list changed assertions
vs unchanged historical evidence in A-B51-2"). The direction (D1-D6 and the clarifications) is recorded from that comment in spec 0.9.11; the founder confirmed it on 24 December 2026 (FD-0076), so the clarifications are approved acceptance rules. The founder's participation decision below was given directly.

All results named here are **simulated** (made-up children in tests). None of them is evidence
that children learn.

## Founder decision on participation (24 December 2026)

Recorded verbatim (also in the #51 specification, 0.9.11):

> No. Tapping 'lesson read' must not count as meaningful educational participation, successful
> teaching or evidence of understanding. Distinguish between: Acknowledgement or content
> exposure. Meaningful active participation. Supported understanding. Independent understanding.
> Meaningful participation requires a relevant cognitive or interactive action connected to the
> educational objective. Children may still read or listen to explanations without being forced
> to interact on every screen. Never infer understanding, successful teaching or mastery from
> navigation, acknowledgement buttons or time spent on a screen. Apply this decision to A-B51-2
> and A-B51-3, preserving our existing independent evidence requirements.

How A-B51-2 applies it:

- **Exposure** (allowed, never counted as taking part): a "lesson read" tap, a scene shown or
  moved through with no choice, navigation, time on a screen.
- **Participation**: an answer to a question on the objective, or a choice the child made where
  a teaching scene asked for one (a scene step with a choice, `scene.steps[].choiceId`).
- **Supported and independent understanding**: never judged by the G8 check. They stay with the
  existing evidence rules (`src/learning/independence.ts`, `RULES.verify`), unchanged.
- G8 is **measured and reported per spec G8** where a completed teaching sitting held exposure
  only. Whether such a sitting is a defect, or only a sitting the engine must not count as
  teaching, is open question 329 (children may read or listen without being forced to interact
  on every screen).
- Answers count only when they are on the sitting's objective: its own skill, or the earlier
  skill its journey steps back to. Answers on any other skill are not participation.
- A lesson counts as **delivered** teaching (D1) once read: delivered means the strategy was
  given, never that it worked or was understood. Whether a lesson only read is enough is open
  question 328; the check-up lesson route probe counts a lesson merely opened.

## How to read this

- **Changed assertion**: what an existing test or spec text asserts, and what the approved
  decision says instead.
- **Approved decision**: the decision of #51 comment 8037734868 that changes it.
- **New A-B51-2 test**: the test that observes the approved behaviour. Today it either fails (a
  known defect, listed in `SLICE_KNOWN_DEFECTS` or `B51_ROUTE_KNOWN_DEFECTS` and pinned by the
  guard in `src/learning/engine-regression/b51-slice1.db.test.ts`), or passes as a control.
- **Historical evidence kept**: the existing test, its recorded failures and documents, which stay
  unchanged. No existing test is removed, skipped or weakened. An old test is replaced only when
  its approved replacement is built (A-B51-3), verified (A-B51-4) and the founder decides on
  activation (A-B51-5). Until then the current rest and stop safeguards remain (D3).

## Changed assertions

| #   | Changed assertion (old)                                                                                                                                                                                     | Approved decision                                                                                                                                                                                                                                                                                                                                                  | New A-B51-2 test                                                                                                                                                                                                                                                                                                                                          | Historical evidence kept (unchanged)                                                                                                                                                 |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Standard row 8, blocker 6: "after a grown-up is called in, the skill rests 14 days, whatever the journey type" (a whole-skill lock: no teaching sitting of any kind, practice included, for 14 days).       | D3 A: no mandatory whole-skill 14-day lock. Durable failed-intervention protection and optional re-entry, on all routes. No new 14-day boundary policy.                                                                                                                                                                                                            | `D1/G6: a failed intervention is never delivered again ...` (slice), `D3: no journey that was open when a grown-up was asked for resumes ...` (slice), `D1/G6, every server start route ...` (routes).                                                                                                                                                    | Row 8's test (`standard.ts`), its `V43_KNOWN_DEFECTS` entry (Lerato-B, seeds 20270301 and 20270303), the guard, `docs/review/oq316/`. It stays a release blocker and runs unchanged. |
| 2   | Standard row 9, blocker 3: "no automatic restart of the same unsuccessful cycle after the rest" (as `standard.ts` tests it: no new teaching cycle on the skill restarts by itself, and no second referral). | D1 A and D3 A (replacement row 9 and blocker 6 semantics approved explicitly, "not deleting a failing test to pass CI"): the failed intervention is never retried for that target while the difficulty is open, whatever the journey id; a genuinely different approved intervention may follow an investigation; recurrence after verified progress may reuse it. | `D1/G6: ...` (slice and routes). Its unit controls (`b51-slice1-checks.test.ts`) hold three of the spec 0.9.7 sabotage cases (the same failed episode, a new label with the same method, a new journey id) and two positive cases (a genuinely different method, recurrence after "can do it alone"); the other 0.9.7 cases are not yet testable (below). | Row 9's test, its known-defect entry (Marike, Thando, Lerato-B, all six scenarios), the guard.                                                                                       |
| 3   | Spec 0.2a "new test (blocker 6 witness)": Lerato-B's second FR6-ADDSUB journey gets no journey sitting **and no practice** during the 14 days. Old B5 (basis, focus) pair-ban and its 14-day witness.       | D1 A (strategy identity, not the pair), D3 A (S6: extra practice on the target is not the failed intervention and stays voluntarily available; OQ 323: a due memory check stays available). The old pair-ban and 14-day witness must not be implemented as written.                                                                                                | Witness part 1: `D1/G6: ...`. Witness part 2: `D3: no journey that was open ... resumes teaching` (at any time, not only in 14 days; memory checks with no scene excluded). `D3: extra practice never replays an intervention`.                                                                                                                           | Spec 0.2a text and B5 text stay in the spec as history (0.9 governs). Not written as a test.                                                                                         |
| 4   | Spec 0.9.3 P-a: "every question answered; the help needed did not rise; no repeated mix-up after help" (would call an all-wrong, uncoded block productive).                                                 | D4: precedence voluntary stop, zero-right (B2), repeated errors, then positive observed task-specific performance with appropriate support; unclear gives P-e. Supported success is never independent evidence.                                                                                                                                                    | `practice-block-cases.test.ts` pins the D4 case table (`__fixtures__/practice-block-cases.ts`) as data. No classifier exists and G4 stays off, so the classifier is **not yet testable**.                                                                                                                                                                 | Row 7 ("one practice a day") and blocker 2 stay unchanged (D4: "keep existing one-practice-per-day rule and run-wide test until separately approved, verified replacement").         |
| 5   | Spec 0.2 row 2 ("the daily cap on practice becomes no more of an unproductive method"), and the row 7 practice-cap amendment.                                                                               | D4: not implemented in slice 1; the existing rule stays.                                                                                                                                                                                                                                                                                                           | None (nothing changes).                                                                                                                                                                                                                                                                                                                                   | Row 7, blocker 2 and its baseline (`v4.3 baseline: at most one practice a day`).                                                                                                     |
| 6   | Old AC8b ("at window end ... no request while an appropriate intervention remains") and 0.7's referral measures (missed referral by window count across delivered pairs).                                   | D2 A (review checkpoints; outcome precedence; scored against independently labelled scenarios on every route) and D6 (the window counts from the first cycle in the current unresolved episode, never reset by changing method).                                                                                                                                   | **Not yet testable**: no checkpoint review record exists, and no labels have been written by an author who is not the implementer. Not reported as a pass.                                                                                                                                                                                                | The engine's day-12 and window-end routes and their existing tests (`policy.v43.test.ts` and others) stay unchanged.                                                                 |
| 7   | Old AC9 ("Nothing for you to do" never appears while R1, R2, R3, (ii) or (iii) holds) and 0.7's referral-scoring text.                                                                                      | D5: "Nothing for you to do" is not a default; awareness and a formal request are kept apart; no default reassurance.                                                                                                                                                                                                                                               | `D5/AC9: the parent page never says 'Nothing for you to do now' for a journey whose heads-up it shows` (slice).                                                                                                                                                                                                                                           | B7's earlier-day heads-up (row 10, blocker 4) stays as it is.                                                                                                                        |
| 8   | Spec Q11 (open): does B8 cover right answers given with help?                                                                                                                                               | Execution boundary: "Q11 supported fully-right sitting prompts reconsideration not mastery".                                                                                                                                                                                                                                                                       | `B8/Q11: no request for a grown-up straight after a sitting whose answers on the main skill were all right` (helped or not, read per skill; the latest completed sitting with answers on the main skill). Fails today on v4.4 and v4.5 (below); Naledi's v4.5 case is insufficient evidence (not reproduced).                                             | B8's "Today" rows in the spec and `docs/review/engine-comparison-2026-12-22.md`.                                                                                                     |

## What the new tests observe today (simulated, seed 20270301, drafts off)

Simulated results only. "Fails" means the test records a #51 defect that A-B51-3 must fix behind
its off switch; it runs unchanged outside the CI gate. "Not observable" means the test fails
because it saw nothing to judge: never a pass, never a confirmed defect. The guard
(`b51-slice1.db.test.ts`) pins the written lists; matching each run's failures to those lists
is done by hand (A-B51-2 did it for every run reported here). Verdicts: D1, D3, B8 and D5 are
"confirmed"; G8 is "measured" (open question 329).

| Test                                                     | v4.3 (default)                      | v4.4                                    | v4.5                                                                     |
| -------------------------------------------------------- | ----------------------------------- | --------------------------------------- | ------------------------------------------------------------------------ |
| D1/G6 failed intervention not delivered again (slice)    | fails: Marike, Thando, Lerato-B     | fails: Marike, Thando, Lerato-B         | fails: Lerato, Marike, Thando, Naledi                                    |
| D3 no stale parallel journey resume (slice)              | fails: Lerato-B                     | fails: Lerato-B                         | fails: Marike, Lerato-B                                                  |
| D3 extra practice never replays an intervention (slice)  | passes (control)                    | passes                                  | passes                                                                   |
| one-day witness (slice)                                  | passes (control)                    | passes                                  | passes                                                                   |
| B8/Q11 no request after a fully right sitting (slice)    | passes                              | fails: Naledi, Kagiso                   | fails: Kagiso                                                            |
| G8 participation, not exposure only (slice; measured)    | fails: Lerato-B                     | fails: Marike, Thando, Lerato-B, Naledi | fails: Lerato-B                                                          |
| D5/AC9 no "Nothing for you to do now" beside a heads-up  | fails: Marike, Thando, Lerato-B     | not observable (no heads-up at the end) | fails: Lerato-B                                                          |
| parent words (slice; skill name, mix-up, "try together") | passes                              | passes                                  | passes                                                                   |
| v4.3 gate variants of D1, D3, D5 (other children)        | observe nothing today (pinned)      | (no gate)                               | (no gate)                                                                |
| D1/G6 journey route, during the rest (routes)            | fails                               | fails                                   | passes (a sitting, nothing failed)                                       |
| D1/G6 journey route, after the rest, own family (routes) | fails (explanation A again)         | fails (explanation A again)             | asc fails (A again); desc not observable (6 sittings, nothing delivered) |
| D1/G6 check-up lesson route, during and after (routes)   | fails (opens explanation 1)         | fails (opens explanation 1)             | fails (opens explanation 1)                                              |
| D5/AC9 read every day, one child (routes)                | fails (day 6 to the request)        | not observable (no heads-up on any day) | asc passes; desc not observable                                          |
| retries and concurrent starts (routes)                   | passes (one sitting, open journeys) | passes                                  | passes                                                                   |
| D3 extra-practice route (routes)                         | not observable: refused, pinned     | not observable: refused, pinned         | not observable: refused, pinned                                          |
| another family's data; consent withdrawn (routes)        | passes                              | passes                                  | passes                                                                   |
| B2 persistence after more than 40 later sittings         | fails                               | not run                                 | not run                                                                  |

Counts: the slice's known-defect file fails 28 of 40 tests, the route file 30 of 62; the
v4.3 gate and the guards pass 28 of 28.

**Round 2 changes.** G8 counts only answers on the sitting's objective (its own skill, or the
earlier skill its journey steps back to). That adds Lerato-B under v4.3, and Marike, Thando and
Naledi under v4.4; their sittings were not inspected by hand. The after-rest journey probe now
runs in a family with no probe during the rest and drives up to 6 sittings: explanation A is
delivered again in episode 2 on v4.3, v4.4 and v4.5 asc (the earlier "passes" came from the
during-rest probe having already moved the journey on).

**B8 is reproduced.** Read as review F6 asks (the latest completed sitting of the journey with
answers on the main skill), the spec's recorded v4.4 Naledi day 6 and v4.5 Kagiso day 3
failures appear, with Kagiso on v4.4 as well. Naledi's v4.5 day-3 case did not reproduce
(insufficient evidence for that case). Which sitting is "the preceding sitting" is open
question 330.

**D3, v4.5, fewer children.** With "open at the request" read strictly (started before the
request), Lerato, Thando and Naledi drop out. Not inspected by hand (a limit).

**The check-up lesson route.** `startPlannedStep` opens explanation 1 for the main skill during
and after the rest under all three versions. Explanation 1 is the journey's explanation A
(`sitting.ts`); whether it is the same strategy is open question 326, and whether opening (not
reading) counts as delivered is open question 328.

**The v4.3 gate variants of D1, D3 and D5 observe nothing.** They are pinned to examine nothing
(`GATE_EXAMINED_TODAY`), named "observes nothing today" in their titles, and fail as soon as
they observe something. They are not evidence that the behaviour is right for anyone.

## Unchanged historical evidence (kept exactly as it is)

- The 15 checks of the engine regression standard (`standard.ts`), the four v4.3 baseline checks,
  and all three seeds and both tie orders.
- `V43_KNOWN_DEFECTS` (five confirmed checks, with their scenarios and children),
  `V43_KNOWN_DEFECT_FILES` (blocker 5), and their guard (`known-defects-guard.db.test.ts`).
- The corrected FD-0067 3b and memory-check assertions (`corrected-checks.ts`, open question 316).
- P6 and P8 (`pool-and-help.engine-regression.test.ts`, v4.3) and P7 and P9
  (`step-back-and-replay.engine-regression.test.ts`, v4.4 and v4.5).
- The one-day "needs help" evidence rule: `src/diagnosis/acceptance.db.test.ts` 1b ("needs help"
  needs two separate days, under v4.3, v4.4 and v4.5).
- `docs/review/oq316/` logs and summaries, `docs/review/engine-comparison-2026-12-22.md`, and the
  "Today" tables of the spec.

## Not yet testable in A-B51-2 (none is reported as a pass)

- G1 (next-intervention choice) and the G1a register: they do not exist. The slice reads
  strategy identity from what the engine stored, for the approved Grade 6 fractions content
  only (explanations A and B, the "another way" scene, the earlier-skill lesson, each version 1).
  "Another way" is keyed per target, not per scene id (open question 326).
- **Failed episode, a proxy.** No failed-episode record exists. The checks treat a journey that
  ended with a request for a grown-up, and no later "can do it alone", as the failed episode. A
  journey with no request is never treated as failed, so a failed episode that never led to a
  request (for example one that ended at the six-week cap) is not observed. D1 "abandoned or
  not delivered is not failed teaching" is covered by unit controls only.
- **Spec 0.9.7 sabotage cases not built:** an early restart, an automatic restart, an invalid
  reassessment, an unannounced second referral, and the positive voluntary reassessment. They
  need the Q3 reassessment offer and the D2 checkpoint record, which do not exist.
- **S6 and the extra-practice route:** the route refused (`not_available`) in every route
  scenario. The test is titled "not observable today" and pins that refusal openly; neither
  "nothing replayed" nor "extra practice stays available" is observed.
- D2 checkpoint outcomes (a)-(d), labelled scenarios, unnecessary and missed requests (D2, D6).
- D4 practice-block classifier (G4 off in slice 1). The partial-progress case waits for open
  question 325 (P-a or P-e); A-B51-3 must not build against P-a until it is answered.
- G5 parent-update fields ("delivered" versus "intended", the honest-limitation suggestion).
- Q3: the optional non-modal reassessment offer on the topic page.
- **B2-B4 edge cases:** sittings with identical timestamps, and completed versus unfinished
  sittings in the bad-day memory. B2 persistence (more than 40 later sittings) runs on v4.3
  only; on v4.4 and v4.5 it is not run.
- **D5, the default line:** whether "Nothing for you to do now." on a journey with no heads-up
  breaches D5 is open question 327. The tests check only the line beside a heads-up: at the
  end of the month (slice) and at the end of every day for one child (routes).
- The 14-day boundary (spec Q8) and a restart of the process: the engine rebuilds every journey
  from its stored record, but no test restarts a server.
- Withdrawal of consent: the tests show no device can sign a child in once the parent
  withdraws consent, and a child session already signed in is no longer found, so no child
  route can start a sitting with it. What a withdrawn child's parent page shows is gated by the
  parent's session (`src/lib/session.ts`), which these db tests do not run.
- The web and phone wrappers themselves (`startJourneyAction`, `startStepAction`,
  `mobileStartJourney`, `mobileStartStep` and the extra-practice pair) are not called: the tests
  call the server functions they share (`startSkillSitting`, `startPlannedStep`,
  `startExtraPractice`).
- P6-P9 and the other two seeds (20270302, 20270303) were not rerun for this slice.
