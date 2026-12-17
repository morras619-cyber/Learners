# Wraggies Continuous Learning Cycle (CLC) and Content Engine

**Date:** 16 December 2026  
**Status:** Founder-endorsed strategic direction; specification saved for Claude and future staged planning. Not authorization for code changes, new data collection, spending, activation, merges or deployment.

## 1. Purpose

Wraggies must become an ongoing educational companion for South African learners in Grades 1–7 (English and Afrikaans, CAPS/KABV, separate HL/FAL pathways), not a finite bank of worksheets. Completing questions is activity, not proof of understanding. Parents should subscribe because the service provides useful school support, individually appropriate teaching, independent understanding, retention and transfer. Children should return because learning is useful and enjoyable, not because of engineered pressure. R69/month remains a proposed price, not an approved commercial decision.

Read the canonical founder-approved product and educational standards charter, CLAUDE.md, AGENTS.md, PROJECT_STATUS.md, the learning philosophy, [WLI](wraggies-learning-intelligence.md), [WHIE](wraggies-homework-intelligence-engine.md), [WVLL](wraggies-virtual-learning-laboratory.md) and [Wraggies World](wraggies-world.md). Preserve frozen rules and approved content. Flag conflicts rather than silently changing them.

## 2. Current evidence and gaps

Read-only inspection at commit dab23d80cb80db2689ad33dfd141aa51ed67c7a9:

- Mobile subject/term/topic selection, practice and saved unfinished rounds exist. Preserve the approved visual dashboard and Practice Centre.
- `src/learning/brain.ts` distinguishes activity, evidence, understanding and next step; originally proven in the Grade 6 fractions simulation context. Do not infer equivalent adaptive capabilities in other subjects.
- `mobile/LiveLearningCentre.js` exposes Grade 6 diagnostic support but explicitly tells learners that teaching journeys are available on the website and coming later to mobile. Audit actual feature flags and deployment status.
- `docs/specs/stage-32-daily-missions.md` records a built web daily-mission system; `mobile/AdventureHome.js` explicitly says connected daily missions are not yet available. Reuse the existing mission policy and approved refinements; don't mistake sample rotations for real personalisation.
- Existing curriculum content plans propose 8 distinct items/2 kinds (practice-ready), then 18 distinct items/3 kinds (evidence-ready). These are proposed content-depth planning targets, not new mastery thresholds.

Current Grade 6 source-file spot check (non-written authored items across terms, assuming AFRHL and ENGFAL): NST 554, LS 280, ENGFAL 264, AFRHL 256, SSH 220, SSG 216 = 1,790. Excludes generated mathematics and separate written-answer banks. AFRHL: 32 represented objectives, median 8 items, 22 passages and 126 passage-linked items. Counts are code/repository inventory only, not current production availability, correctness, teacher approval or effective novelty. At 20 distinct authored items/day, 1,790 items would last about 90 study days under a simplified once-only assumption; this is not a prediction of actual use. All-grades availability and current DB parity remain to be audited; the 10 December inventory is historical, not today's total. Do not market a bank as enough for a full year based on aggregate numbers.

## 3. The continuous workflow

Every completed activity should produce an evidence-aware recommendation, not a dead end. Preserve manual subject/term/topic browsing and free access to available educational material.

1. **Discover:** record supported attempts and question form, skill, help and repeat status. A wrong answer raises a hypothesis, not a diagnosis. Require corroborating evidence according to applicable reviewed rules.
2. **Teach:** offer an existing relevant reviewed lesson/visual worked example with the child's chosen mascot, switching to a genuinely different method if needed.
3. **Practise:** use fresh examples and gradually fade help; keep assisted evidence separate.
4. **Verify:** use unfamiliar first-attempt questions and different representations; only eligible independent evidence can establish understanding.
5. **Remember:** schedule appropriate delayed checks, preserving authoritative 7/21-day rules and practice-history distinctions wherever applicable; return to teaching when warranted.
6. **Apply:** verify transfer to a new problem, genre or context; gameplay is practice unless independent assessment meets the approved evidence contract.

At round completion, show a child-friendly celebration and a single useful next action with an optional alternative: continue unfinished work; gather more evidence; learn a suspected difficult skill; practise; take a due check; move to the next curricular objective; or rest. Do not display discouraging diagnostic labels to children. Save/resume without duplicate evidence. The scheduler must combine classroom topic, study plan/tests, due checks, supported teaching journeys, skill prerequisites and available content. Preserve established mission balance and check dates; define conflicts and priorities explicitly in CLC1–3. Do not manufacture weaknesses or delay content for subscription retention.

### Worked example: Grade 6 Afrikaans HL, Lees en Kyk

Existing source `data/questions/afrhl/grade6.json`, item AFRHL-G6-T1-02-01-Q1, asks the main idea of a newspaper report about building a byehotel. Choosing R350 raised is tagged DETAIL_FOR_MAIN_IDEA; the bamboo detail is another mapped distractor. This is a hypothesis about a reading skill, not a proven diagnosis from a single answer. A possible future path:

- Discover: distinguish main idea vs supporting detail in a reading activity.
- Confirm on a different passage and eligible question kinds; assess competing explanations (misreading, guessing, vocabulary).
- Teach using reviewed main-idea strategies, highlighted examples and a different method if necessary.
- Guided practice on a fresh short story; fade hints.
- Independent verification on unfamiliar text.
- Delayed recall and transfer to another genre (newspaper/information). Reading-specific timing, evidence and transfer criteria require qualified review; fractions rules cannot simply be copied.

These are illustrative sequential activities, not fixed weekday requirements, actual learner records or implemented language teaching journeys.

## 4. Wraggies Content Engine

Separate content production (development/review) from live selection and generation. Runtime uses validated material and deterministic template families; no paid generative API calls, arbitrary unverified runtime lessons or AI marking.

- Maths/EMS: verified number and diagram templates, exact solutions, grade/term bounds, distinct representations, varied structured word problems.
- Language structures: original bilingual/HL/FAL-specific exercises from reviewed word lists, grammatical rules and exceptions (meervoude, verkleinwoorde, trappe van vergelyking, intensiewe vorme, synonyms/antonyms, parts of speech, tenses). Verify valid alternates, inflections and diacritics; never translate blindly.
- Reading: original, age-appropriate passages across approved genre templates, length/scope, question families (literal, inference, main idea, purpose, vocabulary, evidence), stable passage IDs/fingerprints and linked questions. New text requires original writing, review and appropriate art, not uncontrolled live generation.
- Knowledge subjects: reviewed factual sources, scenarios, maps, diagrams, ordering, matching and multiple representations. Distinguish classroom-only capabilities and written/teacher-marked work from automatically markable content.

Audit by grade, subject, pathway, term, objective/skill, misconception, representation, difficulty, passage group, content status, marking type, generator family, teaching sequence and actual eligibility in connected app. Report gaps, distinct variants, exposure and effective pool depth. Detect identical/near-identical questions and reused passages that do not establish independent reading transfer. Template count alone is not evidence of genuinely different tasks. Measure saturation for typical and heavy usage, by skill and term, not only annual totals. Preserve original source references, fingerprints, approved names and illustrations. Content lifecycle: draft → review → approved → retired; AI-checked is not teacher-reviewed.

Selection must prefer suitable unseen items, track stable semantic/content versions, avoid accidental repeats within rounds, and label familiar practice separately. Keep reserved independent/retention items where needed. When the eligible novel pool is depleted, say so, offer reviewed familiar practice without independent credit, adjacent supported skills, enrichment or a parent/teacher handoff. Never reuse memorised material as proof or invent content to fill a gap.

Build a sustainable editorial calendar, initially proposing weekly original reading material and periodic skill-gap top-ups, based on real demand and reviewer capacity. No guarantee of weekly releases until resources and quality gates are agreed. Reuse the visual genre system and mascot assets. Existing content development plan is the starting point; re-audit before budgeting or writing tens of thousands of items.

## 5. Today's Adventure: connect the real learning service

Reuse Stage 32 policy: 1–4 manageable activities based on pace, parent study days/time, tests, study plan, next steps, revision due, mastered topics due, in-class topic and new curriculum. Preserve subject balance (test-work cap with documented exceptions), optional swap/skip, pause/resume, no rush, parent switch, SA date and idempotent completion/XP safeguards. Show approximate time, not a compulsory timer. Missing a day loses nothing; overdue checks remain available. No daily lock on educational content.

Illustration: Thabo, Grade 6, sees a short new reading activity, a due fractions check and a science exploration, around 15 minutes total. Actual recommendations must derive from the child's current permitted evidence; do not present sample or static rotating missions as personalised. Use existing approved dashboard visual components. No production collection without approved data contract, POPIA review and family isolation tests.

## 6. Subscription value and healthy return

Three pillars: children enjoy exploration; parents see genuine progress and support; families receive help with current schoolwork. Wraggies World is an integrated educational environment, not a reward for finishing worksheets. Homework Helper supports day-to-day homework; Exam Centre and calendar help with actual assessments; parent centre communicates progress and next actions.

| Cadence (proposed)        | Value                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------ |
| Each study day            | Personalised adventure, current classwork, due learning/checks; optional homework support        |
| Weekly                    | Fresh reviewed stories when available, revision, world challenges, understandable parent summary |
| Monthly                   | Meaningful parent report, optional cosmetic collections                                          |
| Before assessments        | Parent-configured dates/topics, preparation and independent readiness evidence                   |
| Holidays/term transitions | Catch-up, enrichment, optional seasonal adventures, next-term/grade preparation                  |

Illustrative school-year cycle: January baseline; February gaps/classwork; March Term 1 review; April remediation; May/June midyear preparation and reports; July catch-up; August new skills and retention; September Term 3 review; October/November year-end preparation; December holiday learning/next-grade preparation. Adapt to real school dates, school-specific plans and family choice; not rigid calendar assumptions.

Parent reports: distinguish activity, assisted performance, independent understanding, retention and transfer, show sample size/uncertainty and next planned work. Explain progress in plain bilingual language; distinguish school marks from app assessments. Use observed evidence, not fictional scores, misleading readiness or guarantees. Optional parent-controlled weekly notifications and monthly report; no pressure notifications to children. Respect cancellation and data export/delete. If a learner has genuinely completed supported learning, celebrate and offer optional appropriate enrichment, not invented difficulties or artificial delays.

Measure voluntary useful return, renewal cohorts, parent report engagement, perceived value, support requests, content exhaustion and learning outcomes separately. Examine why families cancel. No optimization for compulsive engagement, screen time, streaks or revenue at expense of learning. No leaderboard, loss-based streak, loot box, paid currency, reward-gated core content or unnecessary AI costs.

## 7. CLC1–CLC10 roadmap

| Phase | Deliverable                                                                                                                                                  |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| CLC1  | Read-only all-grade content depth/coverage, DB/mobile parity, generator, misconception, teaching and exhaustion audit; actionable gap matrix and priorities. |
| CLC2  | Reviewed skill and misconception mapping, initially bounded pilot; audit existing metadata and uncertainty.                                                  |
| CLC3  | Explainable next-step recommendation at practice completion, safe fallback, preserved evidence rules.                                                        |
| CLC4  | Fresh selection, exposure and repetition management, independent pool reservation and depletion behavior.                                                    |
| CLC5  | Connected mobile teaching journeys, initially supported Grade 6 fractions; visual teaching and resume.                                                       |
| CLC6  | Connect real Today’s Adventure to existing mission planner and Learning Brain.                                                                               |
| CLC7  | Reviewed Content Engine templates and targeted expansion, prioritized by coverage depth and review capacity.                                                 |
| CLC8  | Evidence-based weekly/monthly parent reports, calendar/assessment support.                                                                                   |
| CLC9  | Wraggies World integration, recurring stories, adventures and educational gameplay.                                                                          |
| CLC10 | Controlled evaluation of learning outcomes, content sustainability and ethical subscription retention.                                                       |

Begin with CLC1 only upon explicit instruction; read-only audit and report, stop for approval. Agree dependencies with WHIE, WLI, WVLL, WW and current milestones; do not wait for ML to implement safe rule-based recommendations. New schema, costs, production features, teacher approval and release all require separate gates. Verify real device, bilingual, grade, accessibility, offline/loading/error, child isolation, deduplication and regression behavior. No app code was changed by saving this document.
