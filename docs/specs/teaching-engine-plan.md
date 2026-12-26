# Teaching engine: research plan (next major milestone)

Founder, 10 December 2026: "Make [teaching-effectiveness research] the next major milestone ...
Begin the teaching-engine work alongside [the two investigations]", but "don't let them become
another endless diagnostic research cycle."

Checked against `docs/learners-philosophy.md`. This is the teaching cycle in section 5 of that
document (teach, adapt, practise, verify, remember) and capabilities 3, 4, 7, 8 and 9. **Plan
only: no code was written for it in this stage.** _Update 10 December 2026: T1 and T2 are
built and reported in `docs/review/simulation/phase3/t2-teaching.md`; the T3 brief is
`docs/review/t3-teacher-brief.md`._ Scope: Grade 6 fractions, the 8 ideas
(I1–I8) that already have draft explanations A and B
(`data/diagnostics/grade6_fractions_ideas.json`, status draft, awaiting teacher review).

## What already exists to build on

- **Ideas and explanations:** 8 fraction ideas, each with explanation A and a different
  explanation B, with pictures (draft).
- **Idea checks:** short questions that test one idea (`src/learning/idea-checks.ts`).
- **Help:** the help ladder (Stage 49a: help, then try again).
- **The independence rule:** only unaided first tries count.
- **New this stage (inactive):**
  - improvement, independent understanding and retention as separate conclusions
    (`src/learning/next/outcomes.ts`);
  - the question-quality check, which can pick questions whose answers really show whether
    the idea landed (`src/diagnosis/quality.ts`).

## The one gap found while planning

**The simulation cannot test teaching yet.** Its learners respond to help all-or-nothing. A
learner with `learnsFromHelp` drops every mix-up on the skill after _any_ help; one without it
never does (`src/simulation/learner/learner.ts`, `afterHelp`). So the simulation cannot show
whether a _different_ explanation works where the first did not, whether help fades well, or
whether a picture-only understanding carries to written notation. Step T1 fixes this first.

## Your eight questions, and how each will be answered

| #   | Can Learners ...                            | How it is tested                                                                                                                                | Measure                                                                             | Simulation can show / needs real children                                                       |
| --- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 1   | explain fractions in different ways         | Each idea has 2+ explanations that differ in **method**, not only picture (philosophy section 4)                                                | Teacher judges A and B genuinely different, per idea                                | Teacher only                                                                                    |
| 2   | recognise when an explanation hasn't worked | After an explanation: new numbers, answered alone, on questions the quality check rates "supporting" or better; improvement tracker "not shown" | Share of failed explanations detected; share of working ones wrongly called failed  | Simulation (the logic); real children (the numbers)                                             |
| 3   | select a different explanation              | Rule: never repeat a failed explanation; A, then B (a different method); after B fails, **call in a parent or teacher** (capability 9)          | Children reaching independent understanding after A, after B, and referred          | Simulation (the logic); real children (which explanation works)                                 |
| 4   | move from visual examples to notation       | Sequence: picture only, then picture with notation, then notation only; a check at each step                                                    | Share whose picture success carries to notation                                     | Simulation with a "picture-only" learner trait (the DX phase already models picture follow-ups) |
| 5   | give guided practice                        | Worked example, then a similar question with a hint available                                                                                   | Right answers with help (shows learning, never counted as independent)              | Both                                                                                            |
| 6   | gradually remove assistance                 | Fading ladder: worked example, then hint on request, then hint only after a wrong answer, then no help                                          | Steps needed before the first independent right answer; children stuck needing help | Simulation (the help-dependent learner already exists)                                          |
| 7   | establish independent understanding         | The new tracker's "independent understanding" (alone, 2+ days, 2+ kinds)                                                                        | Wrong "understood" conclusions (target: at most 1 in 20)                            | Simulation, then pilot                                                                          |
| 8   | check whether learning survives a delay     | Later check 6+ days after the last teaching (the app's existing rule), on new numbers                                                           | Share retained; wrong "retained" conclusions                                        | Simulation (forgetting exists); real children for real forgetting                               |

## Steps, each with a fixed question and a stop rule

To avoid an endless research cycle, each step has one question, one measure and one run on a
hidden set. It then ends in a decision for you: keep, change once, or drop.

1. **T1: a learner who can be taught (simulation).** Give made-up learners a hidden response to
   each explanation _method_ (works, partly works, does not work), a picture-only trait, and
   help-dependence. Add a new hidden set, written independently as before, before any engine
   rule is tuned.
   - _Stop rule:_ the learner model passes its own tests and the independent author signs the
     hidden set.
   - _Limit, stated plainly:_ we design how made-up learners respond to explanations, so the
     simulation can test the engine's **decisions** (noticing failure, switching, fading,
     verifying). It **cannot** show that an explanation actually teaches. Only real children
     and a teacher can.
2. **T2: the teaching loop (simulation, inactive in the app).** Teach (A), check alone, then
   switch to B or continue. Then fade help, verify independently, and check retention later.
   After B fails, recommend parent or teacher involvement.
   - _Question:_ compared with today's "help, then try again", do more made-up learners reach
     independent understanding that lasts, without more wrong "understood" conclusions?
   - _Stop rule:_ one run on the new hidden set, then a report.
3. **T3: teacher review of the explanations.** The existing teacher review plan covers I1–I8
   A and B. Add to it: is B a genuinely different method? Does the picture-to-notation
   sequence make sense? (Needs a qualified Grade 6 teacher: a cost to approve.)
4. **T4: shadow, then a small consented pilot.** Only after T2 and T3, and with your approval
   and the lawyer's view on consent and South African hosting.

## Not in this milestone

- No new parent-facing claims.
- No changes to the Learning Brain, the 80% rule or what children see.
- No schema change without a separate approval.
- No external AI or APIs. Explanations come from reviewed content; the engine only chooses
  between them.

## For your decision

- Approve T1 and T2 as the next stage (simulation only, the engine inactive in the app).
- Whether to budget for a teacher review (T3) now, so it is ready when T2 reports.
