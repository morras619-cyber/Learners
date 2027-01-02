# Master Teaching Library MTL1 — teaching-first pivot
Founder direction: recognise finite common struggles using stable IDs and recurring mistakes, then teach through concrete actions, not cryptic hints. Help available immediately on request. Seven-/21-day checks optional enrichment, never required before teaching. No change to existing production, curriculum, or archived EI3 experiments. Frozen predecessor 18010aaad5731a2055c277bce23abc4e31848126.

## Registry
FR-001 through FR-010 are the agreed priority groups; FR-011 preserves percentage coverage already present in the Grade 6 pack. These are provisional teaching categories, not a prevalence ranking or exhaustive theory of children's thinking. Reuse all 18 existing observable misconception codes, eight I-series underlying ideas and sixteen existing draft A/B explanations from data/diagnostics/grade6_fractions_ideas.json. Pattern mapping is a candidate lesson destination, not proof of cause. FR-009 has no unique existing code; manual access, targeted checks needed. FR-002 includes part-to-whole; unequal partitions have no standalone legacy pattern. Skill filters deliberately decline unsupported mappings. No grade/term activation until curriculum review; older pack sources are not proof of current ATP. IDs never recycled, future content versions separately tracked.

## Teaching standard
Each of 11 records includes bilingual screen-by-screen action scripts, a concrete visual analogy, guided task, two fresh independent checks, alternative existing explanation reference. These are draft storyboards, not rendered animations or fully reviewed lessons. Use actual manipulation, reveal the quantity and connect to symbols, explain why, ask the learner to do something, then offer an unassisted task. Do not reduce to memorisation. FR-005 and FR-006 are the initial pizza/scissors flagship candidates. FR-010 demonstrates subtraction as removal. All lessons available by request, no mandatory diagnostic or return date. Further iteration: actual interactive scenes, guided feedback at each step, genuine alternate visual paths, educator review for accuracy and Afrikaans, test with children under appropriate consent. Independent examples are authored keys, automated marking checks format/equivalence only, not independent validation of every answer.

## Lightweight evidence
Single clue -> offer help or one check; 2 distinct matched attempts including a constructed response, or 3 choice-only matches -> propose a lesson in-session. These thresholds are initial conservative engineering choices, not calibrated. Do not count ambiguous, invalid, unknown, assisted, repeated, later-attempt or unscoped evidence. Keep separate totals by skill and struggle. Only correct answers on items genuinely sensitive to that difficulty can add counterevidence; 2 subsequent fresh successes including constructed or 3 choice-only -> recent success observed, not mastery. Recurrence starts new active count, historical matches retained. No ranking tie resolved arbitrarily. The offline function assumes trusted canonical mathematical task identity shared by translations and reordered choices; it is not a live server adapter and does not authenticate events. Existing long-term diagnostic and reporting thresholds unchanged. No parent label or teaching activation, no database changes.

## Evidence base
The IES/WWC practice guide Developing Effective Fractions Instruction for Kindergarten Through 8th Grade (2010), https://ies.ed.gov/ncee/wwc/PracticeGuide/15, recommends using sharing, number lines and explanations of why computation procedures work. These recommendations inform the pedagogy, not a numerical ranking of South African learner difficulties or proof that our lessons work. Existing repository teacher review: docs/review/stage-49b-teacher-review.md; draft source data/diagnostics/grade6_fractions_ideas.json. No new teacher approvals claimed.

## Next
Build and show actual interactive flagship lesson FR-005 (pizza cutter) and FR-006 (fraction strips/scissors), including step-level checks and feedback. Review against the approved CAPS scope and founder visual standard, then build the remaining teaching scenes. Prefer shipping a reviewed, usable teaching path over adding more diagnostic infrastructure. 

## Trusted server delivery (founder, 19 December 2026)
The eleven scenes now reach the guided Grade 6 fractions journey through the server only, in
development and the temporary test environment: `scripts/teaching/build-scene-library.cjs`
compiles them into `src/teaching/scene-library.json`, `src/teaching/scenes.ts` chooses one and
sends the phone one frame at a time, and the phone draws it with a byte-identical copy of the
approved renderer (`mobile/teaching/`). Routes, expected choices, independent tasks and later
frames never leave the server. Every scene is still a draft (`releaseAllowed: false`): it is never
shown where draft content is not allowed. See docs/specs/stage-49-learning-brain.md section 24.
On 20 December 2026 the founder's Afrikaans review corrections were made in seven lesson sources
(FR-001, FR-003 to FR-006, FR-010, FR-011; pins in `mtl5b/consolidate.cjs` updated), and the
closing lines are written by the server for the app's next activity (section 24.7).
