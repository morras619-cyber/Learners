# Integration foundation: the next engine, built in but switched off (founder decision, 10 December 2026)

Status: **in the app's code, inactive.** Nothing children or parents see has changed. The
Learning Brain, the evidence rules and the 80% rule are untouched. No database or schema change
was made. Nothing is stored. Full comparison figures: `q3-results.md` (made by
`scripts/review/q3-shadow.ts`).

## What is now in the app's code

| Part                                                                                     | File                                | State                                                                                           |
| ---------------------------------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------- |
| Question-quality check                                                                   | `src/diagnosis/quality.ts`          | shadow only                                                                                     |
| Pattern reader (moved from the simulation, unchanged; the simulation now uses this copy) | `src/learning/next/patterns.ts`     | shadow only                                                                                     |
| Improvement tracking and the four learning outcomes                                      | `src/learning/next/outcomes.ts`     | shadow only                                                                                     |
| Shadow comparison                                                                        | `src/learning/next/shadow.ts`       | shadow only                                                                                     |
| What is on, what must stay off, and the bar for switching on                             | `src/learning/next/capabilities.ts` | list                                                                                            |
| Diagnostic follow-up questions and the conclusion history                                | `src/simulation/dx3`                | **simulation only** (needs teacher-reviewed questions and a schema decision before it can move) |

**The switch.** `NEXT_ENGINE_SHADOW` is read through `getConfig()` and documented in
`.env.example` and the README. It is off unless set. **The app refuses to start with it on in
production**, and there is no override. With it on (development, test or preview, made-up data
only), `runShadow` may compare the two engines. Its result is returned to the caller only:
never stored, logged, shown or sent.

**What stays off, with no switch at all.** A test checks each of these:

- the new evidence weighting (tap weighting, weighed opening);
- automatic mix-up claims;
- parent-facing diagnostic reports from the next engine;
- automatic mastery or improvement claims.

**Guard test.** A test fails if any app file outside `src/learning/next` imports the next
engine or the quality check. Today only the simulation and the tests use them.

## The shadow comparison: same answers, two engines

The comparison covered made-up learners on the S1 calendar, read on day 4 and day 12. On every
compared decision the engines agreed in **69%** of reads (development) and **62%** (hidden set
1). Where they disagreed, the learner's hidden truth shows who was right:

| Where they disagree                                                                 | Who was right (development / hidden set 1)                 | What it means                                                                                                                 |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Brain says "can do it alone"; next engine's latest procedural answers not all right | **Brain** 95–97% / 94–96%                                  | The next engine's "independent ability" rule (latest 3 all right) is too strict: one slip blocks it. **Needs work.**          |
| Brain still lists a mix-up "likely"; next engine shows improvement (day 12)         | **Next engine** 89% / 75%                                  | The Brain's "likely" can stay after a child has moved on. The new tracker sees it.                                            |
| Brain says "grown out of"; next engine "not enough answers yet"                     | **Brain** 85–92% / 80–94%                                  | The next engine is more cautious (4 answers on 2+ days against the Brain's 3 right answers). Cautious, not wrong, but slower. |
| Pattern reader "one mix-up"; Brain no pattern                                       | **Brain** 92% / 86–87%                                     | The pattern reader calls a mix-up too easily on its own. Keep it as an observation, as decided.                               |
| Brain sees a pattern; pattern reader "mostly right"                                 | mixed: Brain 60% (development), next 76–83% (hidden set 1) | Undecided.                                                                                                                    |
| Next engine shows independent ability or a passed later check; Brain not yet        | mixed (27–70%)                                             | Undecided: often the Brain is just waiting for more evidence.                                                                 |

**Conclusion: no capability meets its acceptance criteria yet**, so nothing should be switched
on. The comparison already shows where each engine is better. That is what it is for.

## Proposed acceptance criteria (for your decision)

`capabilities.ts` holds one proposed bar per capability, for example:

- improvement conclusions wrong at most 1 time in 20, and only for mix-ups the diagnosis
  concluded likely;
- the pattern reader's step fits at least as often as the Brain's;
- teacher review of the question ratings.

These are my proposals, not decisions.

## Things that would need your approval later

- **A schema decision.** To run the shadow comparison on stored histories, or to keep the
  conclusion history, would need a database change and a `docs/data-inventory.md` update.
  Neither was made.
- **Pilot data.** Running the shadow on real (consented) children's answers is a privacy
  question for the lawyer and for South African hosting. Today it may only run on made-up data.
