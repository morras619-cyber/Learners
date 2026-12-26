# One reteaching policy (decision 269)

Founder, 22 December 2026: "We should have one authoritative educational policy rather than
competing reteaching systems."

## The three rule sets today

|                       | Stage 24 skill loop (`src/diagnosis/progression.ts`, `evidence.ts` RULES)          | Teaching engine v4.3 (`src/learning/engine/rules.ts`, `policy.ts`)                                                        | MIF3 default (`src/teaching/mif3/reteach.ts`)                     |
| --------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Live?                 | Yes, Grade 6 fractions skills no journey teaches                                   | Yes, Grade 6 fractions journeys (TEACHING_ENGINE switch)                                                                  | No: demonstrations and simulations only                           |
| Needs a mix-up label? | No                                                                                 | Yes, a "likely" mix-up to start (`store.ts:320-332`); the policy itself accepts none (`policy.ts:103`)                    | Plans are keyed by difficulty                                     |
| First teaching        | Explanation 1                                                                      | Explanation A                                                                                                             | Targeted method                                                   |
| Second method         | "Another way" after a failed re-check; falls back to explanation 1 if 2 is missing | A, then A again, then B (B credited only if A gave at most 1 right)                                                       | Alternative after 2 failed rounds, or earlier if clearly confused |
| Prerequisite repair   | Go back a step after 2 rounds, only with evidence the earlier skill is the gap     | None                                                                                                                      | Investigate after 1 failed check; step back taught at most twice  |
| Independent check     | 4 of 5 on a re-check (forms not required to differ)                                | 5+ fresh questions alone, 2+ days, 2+ kinds, a story question, mix-up never shown                                         | 2+ independent answers across 2+ forms                            |
| Retention             | One check about 7 days later (2 of 3)                                              | Checks at 7 and 21 days with windows; forgotten twice: revise first, then refer                                           | Defined as a check, not scheduled                                 |
| Transfer              | None                                                                               | None                                                                                                                      | Defined as a check, not scheduled                                 |
| Parent                | Pause and tell parent after 3 rounds (14-day pause)                                | Refer after forgotten twice and revision; 6-week teaching cap ends in "recent evidence is insufficient", never a referral | Ask an adult after 2 step-backs or 3 checks without evidence      |
| Endless repetition    | Stopped at 3 rounds                                                                | Stopped by the window and cap                                                                                             | Stopped by the limits above                                       |
| Tested how            | Stage 24 acceptance tests                                                          | Frozen-v4 equivalence, hidden-set and DB tests                                                                            | Simulated journeys                                                |

**Strengths and weaknesses in brief.**

- **The skill loop** works without a label and has the only evidence-gated prerequisite step.
  But its "understood" bar is weak (one sitting, one form allowed), and "another way" can repeat
  the same lesson.
- **Engine v4.3** has by far the strongest independence and retention standard, real scheduling,
  persistence, an approved referral rule and a time cap. But it needs a label to start, changes
  method slowly (A twice) even when the child is clearly lost, and has no prerequisite repair and
  no transfer.
- **The MIF3 default** has the right instincts: change early when clearly confused, investigate
  prerequisites, require more than one form. But it was never wired in, and its "succeeded" bar
  (2 answers) is too low to be authoritative.

## Recommendation: engine v4.4 is the one policy

> **26 December 2026:** not adopted. v4.4 stays off; the default is v4.3 and the corrected line is `v4.3-b51` (#51).

Keep engine v4.3 as the backbone, because it already holds the strongest, tested evidence
standard, and add to it the best of the other two. No new engine.

| Requirement                         | v4.4 rule                                                                                                                                                                                                                                               | Taken from         |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| Appropriate initial teaching        | A journey starts either for a "likely" mix-up (specific teaching), or for a demonstrated skill gap with no confirmed cause (general teaching: scenes that target no single mix-up)                                                                      | v4.3 + skill loop  |
| A genuinely different second method | Switch to B after one round of A that did not work, or at once if the child is clearly confused during A (under half of 3+ guided checks right first time). B must be a different representation or strategy, never A again; a content test enforces it | MIF3               |
| Prerequisite repair                 | After B does not work: step back to the earlier skill only with evidence that the earlier skill is the gap; at most twice                                                                                                                               | skill loop + MIF3  |
| Independent understanding           | Unchanged v4.3 standard: 5+ fresh questions alone, 2+ days, 2+ kinds, a story question, the mix-up never shown. Help never counts (frozen `independence.ts`)                                                                                            | v4.3               |
| Retention                           | Unchanged v4.3 memory checks at 7 and 21 days                                                                                                                                                                                                           | v4.3               |
| Transfer                            | New: after "can do it alone", one transfer check of unfamiliar but curriculum-appropriate tasks (a new context or representation), recorded separately from success and retention                                                                       | new (decision 270) |
| Parent feedback                     | Pause and tell the parent when A, B and the step back have not worked, or after forgotten twice and revision (v4.3), with the 6-week cap unchanged                                                                                                      | v4.3 + skill loop  |
| No endless repetition               | The same method is never given a third time; the window and cap stay                                                                                                                                                                                    | all three          |

The Stage 24 skill loop and the MIF3 default are kept only for what still uses them, and they
stop being described as policies. v4.3 journeys already running keep v4.3, because a journey's
rules version is fixed when it starts. v4.4 is used only where draft content is allowed (local
and preview) until the founder approves it for real learners.
