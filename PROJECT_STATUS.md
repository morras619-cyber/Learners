# Project status and handover

**Read this first** at the start of any session, after `CLAUDE.md` and
`docs/learners-philosophy.md`. It records what exists, what is authoritative, what is
experimental, and what is waiting for the founder. Last updated: 10 December 2026.

## Standing rules (founder; do not break without explicit approval)

- **Do not activate experimental functionality.** Nothing under "Experimental" below may change
  what a child or a parent sees or what is stored about them.
- **The live Learning Brain stays authoritative** (`src/learning/brain.ts`, the 80% rule in
  `src/diagnosis/evidence.ts`). Do not change its rules or thresholds.
- **No database or schema changes, no parent-facing diagnostic claims** without approval.
- **Protected baselines stay untouched:** the frozen S1 simulation, the frozen DX system
  (`npx tsx --tsconfig tsconfig.json scripts/review/dx-freeze.ts --check` must say "Frozen
  system intact"), and the
  sealed hidden test sets (`data/simulation/hidden/`, byte-exact; never reformat or edit).
- **Behaviour locks:** `src/diagnosis/quality.lock.test.ts` and
  `src/learning/next/outcomes.lock.test.ts`. An intended change to the question-quality check
  or the improvement tracker needs a founder decision, then a deliberate snapshot update.
- No external AI, APIs or API keys in the product or the simulations.
- Commit only on the development branch; no merge, deploy or production change without approval.
- The three known browser-test failures are not to be fixed in this milestone (founder).

## Current milestone

Grade 6 fractions: diagnosis, teaching and learning brought together in one experience. The
founder's aim: "prove that one experience genuinely helps a child overcome a mathematical
difficulty" rather than expand diagnostic rules. All work so far is simulation only, with
made-up learners.

## What is authoritative (live in the app)

| Component                                                     | Where                                               | Status                             |
| ------------------------------------------------------------- | --------------------------------------------------- | ---------------------------------- |
| Learning Brain (activity, evidence, understanding, next step) | `src/learning/brain.ts`                             | Live, authoritative                |
| Evidence rules and the 80% rule                               | `src/diagnosis/evidence.ts`                         | Live, authoritative                |
| Question generators and mix-up predictions                    | `src/diagnosis/generators.ts`                       | Live                               |
| Help, then try again (49a)                                    | `src/learning/independence.ts` and practice screens | Live                               |
| Ideas I1–I8 with explanations A and B                         | `data/diagnostics/grade6_fractions_ideas.json`      | **Draft**, awaiting teacher review |

## What is integrated but inactive (in the codebase, off for children and parents)

| Component                                                                         | Where                                                       | State                                                                                                            |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Question-quality assessment (8 criteria, practice vs diagnostic)                  | `src/diagnosis/quality.ts`                                  | Approved to keep; locked; not used by any screen. To become a mandatory gate for new diagnostic questions later. |
| Improvement tracker (improvement, independent, retention as separate conclusions) | `src/learning/next/outcomes.ts`                             | Approved to keep, **experimental**; locked; tracks only mix-ups already established as likely                    |
| Error-pattern reader                                                              | `src/learning/next/patterns.ts`                             | Inactive                                                                                                         |
| Capability switches                                                               | `src/learning/next/capabilities.ts`                         | Unvalidated capabilities "off, no switch"                                                                        |
| Shadow comparison (next engine vs live Brain)                                     | `src/learning/next/shadow.ts`, setting `NEXT_ENGINE_SHADOW` | Off by default; **the app refuses to start with it on in production**                                            |

A guard test (`src/learning/next/shadow.test.ts`) fails if any app file outside
`src/learning/next` or the simulation imports these.

## What is experimental (simulation only, never used by the app)

| Component                                                                                                                                      | Where                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| S1 and DX simulations (frozen)                                                                                                                 | `src/simulation/` (frozen manifest `data/simulation/frozen/`) |
| T1 teachable learner (7 response types)                                                                                                        | `src/simulation/teach/learner.ts`                             |
| T2 teaching engine (A, then B, fading practice, copying check, verify, later check, referral)                                                  | `src/simulation/teach/engine.ts`                              |
| Not approved for the app: teaching decisions, automatic referrals, new diagnostic conclusions, mastery or retention claims from the new engine | —                                                             |

## Tests

- Run before saying any stage is done: `npm run ci` (format, lint, typecheck, unit, build, e2e).
- Last checkpoint (10 December 2026): format, lint, typecheck, build pass; **2,023 unit tests
  pass** (56 files); frozen system check passes (51 files).
- **Not run** in the cloud container: database tests and browser (e2e) tests (no Postgres or
  Docker there). Three browser-test failures are known and deliberately not fixed yet.

## Simulation results (made-up learners; not evidence about real children)

- **Question quality against every modelled mix-up** (`docs/review/simulation/phase3/q4-every-mixup.md`):
  only 6 of 18 mix-ups can be modelled; clashes are rare; some wrong answers are not linked to
  any mix-up (subtracting tops and bottoms; "no" on true claims).
- **Teaching engine, one run on sealed hidden set teach-1**
  (`docs/review/simulation/phase3/t2-teaching.md`, `t2-hidden-results.md`): truly understands a
  week after teaching 68% (baseline 48%); explanation B, forgetting and never-improving learners
  handled much better; wrong "can do it alone" 3 of 92. **Weakness:** refers too readily (30 of
  78 referrals while the learner could do it alone); worse than daily practice for learners who
  need a lot of guided practice (63% vs 96%).
- **Teaching engine version 2 (more patient), one run on sealed hidden set teach-2**
  (`t2-hidden-teach-2-results.md`): unneeded referrals down (30%), but wrong "can do it alone"
  **up to 10 of 66 (15%)**, three times the 1-in-20 target, mostly slow learners. **Version 2 is
  not acceptable as it stands**; see open question 105.
- **Hidden sets:** set-1 (diagnosis), teach-1 and teach-2 (teaching) have each been **run once and
  are now used**. Judging any changed engine needs a **new** independently written hidden set. Do
  not reread a used set to tune against it.

## Decisions approved by the founder (10 December 2026)

Keep the question-quality assessment; keep the improvement tracker experimentally; keep the new
engine switched off; T1 and T2 (simulation only); budget a targeted teacher review (T3);
independent behaviour-lock tests for the quality check and the tracker; commit and push this
checkpoint to the development branch (no merge, no deployment, production behaviour unchanged).

**Not approved:** production activation bars for the new engine; changes to the live Brain,
database or parent reporting.

## Waiting for the founder

See `docs/open-questions.md`, especially:

- 105: version 2 (more patient) raised wrong 'can do it alone' to 15%: make repeated checks
  stricter and test on a new hidden set teach-3, or return to version 1 (99 was tried: see 105);
- 100: keep or change the tracker's "latest 3 answers on 2 different days" rule;
- 101: better check questions for six mix-ups;
- 102: the T3 teacher review (`docs/review/t3-teacher-brief.md`), to be commissioned;
- 103: may the hidden-set author agent write its one sealed file into the project;
- 96–98: teacher questions from the question-quality work; 94: activation criteria per capability.

## Next development priorities (once the founder decides)

1. T3: a qualified Grade 6 teacher reviews the 16 explanations (correctness, CAPS, mix-up,
   Grade 6 fit, whether B really teaches differently).
2. Make repeated checks need more evidence (so patience does not become 'test until lucky');
   keep slow learners practising daily; test once on a new hidden set teach-3.
3. Better check questions for the six weakly checked mix-ups (draft, teacher-reviewed).
4. Only after that, and with approval: shadow mode, then a small consented pilot on South
   African hosting (T4).
