# EI1 — frozen first-day intelligence baseline

Freeze FD1–FD4 at 5389ea5b072cabf5bac383090358638546899d59 before any improvements. No engine, generator, curriculum, simulation learner, mobile, report or database changes during this benchmark. The workflow verifies the source/data/lockfiles match that commit exactly.

## Population and protocol

Reuse the 56 independently authored but previously opened hidden-set-1 profiles (now development data) and 24 newly specified development controls. Eight fixed seeds per profile, two policies: run the full available diagnostic budget, or stop on the first offered support as a stress test of the optional preview button. 640 sessions per policy, 1,280 total. Not a new blind set or real-child evaluation. Seed influences both question generation and independent learner behavior; repeated seeds on a profile are not independent children. English only, because the existing learner reader models English. The simulator consumes only public prompts, choices, types and picture presence, never the answer key or predicted wrong answers. Evaluator alone sees private learner beliefs, response reasons and grading. Existing learner assumptions remain unchanged.

## Measures fixed before execution

- Exact named-pattern precision: correctly named code and skill / all named findings. Recall: correctly named code / all in-scope held beliefs, including unassessed. Also report recall conditional on the learner showing that belief via a wrong, modeled response. No broad credit for similar codes.
- Academic support sensitivity, specificity and precision: the FD1 finding recommends help (check-further/support-suggested) compared with a simulated skill state of belief, gap, procedure-only or memoriser. A reading, confidence or notation problem can justify help even without this narrow academic need; therefore a false positive on this measure is not necessarily harmful or unjustified. Do not conflate it with a false named misconception.
- First selected teaching skill alignment: academic need and observed modeled trouble reported separately. This measures skill selection only, not appropriateness of a lesson's explanation or learning effect. FD2 lesson efficacy needs a separate intervention benchmark; do not assume the simulator learns when shown a lesson.
- Unassessed needs, question burden, unmodeled forms, invalid answers, subgroup counts, clean controls, cohort breakdown. Invalid simulated formats stop the run and are disclosed, never silently transformed into uncertainty. Unsupported reader forms are counted and retained in the primary results; a covered-only sensitivity analysis is explicitly selection-biased. Full answer traces saved for review. No real learner records.
- No pass threshold or rule adjustment based on results in EI1. Proposed founder targets are aspirational, not verified performance. A future independent fresh set and supervised real learners are necessary for meaningful educational accuracy claims.

## Reproducibility

Run the dedicated workflow (no Neon, no deployment). It records counts, denominators, full traces and SHA-256 of JSON result. The benchmark code is separate from the frozen product. Preserve original results before modifying the diagnostic in EI2/EI3. No claim of full CI pass (pre-existing format issues).
