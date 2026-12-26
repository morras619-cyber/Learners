# OQ333: order of answers and decisions — investigation and bounded proposal (FD-0082)

Status: investigation complete (AI-checked code reading by the software-architect agent, read-only,
25 December 2026; nothing run except the frozen-file check). Not built. Founder direction: FD-0082.

## Finding

- **Within one journey, existing storage already gives an authoritative order.**
  - The answer (Attempt), the journey events and the decisions are written in one transaction
    (`sitting.ts` submitJourneyAnswer; `store.ts` appendEventsIn and saveDecisions).
  - The journey's events are append-only under a version check, and `LearningDecision.seq` is
    unique per journey.
  - Decisions are produced by replaying the event list (`policy.ts`, `replay.ts`), so replaying it
    prefix by prefix (`historyOf`) gives the exact event that produced each decision, and the
    answers available to it.
  - No schema or engine change is needed for this.
- **Between records in live use (check-ups, extra practice, other journeys), only the app
  clock's order exists.**
  - That is `Attempt.answeredAt`: ids are uuid v4, there is no shared lock, and clocks can
    differ between instances or tie.
  - Any acceptance claim that depends on this order must state the limitation rather than
    "verified".
- **In the simulation rig, existing data gives a fixed order without invented values.**
  - Within a journey: the event index.
  - Within a session: `questionIndex`.
  - Across activities: each activity's own hour.
  - Decisions triggered by a visit, scene or lesson are placed between the surrounding answers.
    Any other answer inside that gap is ambiguous.
- **The two tie orders stay.** They also guard against order-dependent engine behaviour, not
  only this tie.

## Bounded follow-up (approved direction, no schema change; checker and tests only)

1. A pure module `src/learning/engine-regression/chronology.ts`:
   - `decisionMoments(row)` replays the journey and checks that the replayed decisions equal the
     stored ones. A difference, a missing attempt id or a failed replay makes the journey
     legacy-ambiguous.
   - `orderOf(answer, moment)` returns before, after or ambiguous. It uses the event index, then
     `questionIndex`, then `answeredAt`. Equal times are ambiguous.
2. The corrected checks use these moments instead of the day window:
   - evidence at or beyond the answers-seen mark is future evidence;
   - a mix-up shown before the decision blocks the claim;
   - a recurrence after it is not retroactive, but still goes to the whole-skill and parent
     checks;
   - ambiguous cases stay explicit findings, never a pass.
3. Tests:
   - same-day before and after;
   - ties;
   - duplicates and retries (same `now`, two taps rejected);
   - later-day controls and a positive control;
   - every seed in both tie orders.

   The v4.3 pins and known-defect lists stay unchanged; any difference is reported, never
   re-pinned silently.

Sequencing: after OQ332, because both change `corrected-checks.ts`.

## Possible engine gap found (open question 334)

On the day a claim is made, a check answer given in the same sitting before the decision can
fall outside the verify block (two answers a day; the block is `checks.slice(...)` in
`policy.ts`). That answer is never examined for the mix-up. No current seed is known to
trigger it, because the suites were not run for this. It needs a constructed control, recorded
as a v4.3 known defect if confirmed (never fixed in v4.3), and a founder question on whether
v4.4/v4.5 should examine the whole day's batch.

## Optional schema proposal (needs a founder decision; not to be built now)

This is only for cross-record order in live use with real children:

- a `learner_clocks` table (one row per child, a counter incremented under a row lock in every
  evidence-writing transaction);
- nullable `learnerSeq` on Attempt and LearningDecision, and `answersSeen` on LearningDecision;
- no backfill: NULL means legacy or ambiguous;
- data inventory and export updates;
- tests: concurrency, legacy and cross-family.

Cost: development time only. Risk: every evidence-writing route must take the lock first.
