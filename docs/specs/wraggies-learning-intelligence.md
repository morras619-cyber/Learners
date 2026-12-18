# Wraggies Learning Intelligence (WLI)

**Status:** Founder-designated strategic priority, 16 December 2026. Long-term architecture proposal; no trained model, demonstrated learning gain or production rollout is claimed.

## Vision

Develop a system that improves how it recognises questions, detects misconceptions and teaches South African CAPS Grades 1–7 learners in English and Afrikaans as reliable educational evidence grows. It must not learn academic truth from children's guesses. Verified curriculum, deterministic marking and teacher-reviewed explanations remain authoritative. No paid external generative AI call is required for routine predictions or teaching.

## Two complementary learning loops

**Individual intelligence:** maintain skill-level evidence for a learner and adapt the next reviewed lesson, exercise or hint to their demonstrated understanding. Distinguish recent practice, independent success, forgetting and transfer. Avoid fixed learning-style labels.

**Collective intelligence:** use appropriately permitted, minimised and preferably aggregated/anonymised outcomes to improve recognition and teaching recommendations. Train models periodically offline, validate against frozen baselines and independent data, approve and version releases; never let unreviewed live updates rewrite academic rules.

## Candidate capabilities and methods

| Capability                                    | Candidate method                                                                   |
| --------------------------------------------- | ---------------------------------------------------------------------------------- |
| Skill understanding and difficulty prediction | Bayesian Knowledge Tracing or interpretable statistical models                     |
| Misconception detection                       | Decision trees and supervised classification with reviewed labels                  |
| Homework recognition                          | Bilingual natural language classification, rule-based parsing, supervised learning |
| Personalisation                               | Constrained recommendation models selecting approved teaching methods              |
| Teaching effectiveness                        | Controlled comparisons and statistical learning                                    |
| Handwriting/notation                          | Small neural recognition models if feasible and validated                          |

Start with deterministic baselines and simple interpretable models, not a large neural network. Candidate tools: Python, scikit-learn and PyTorch; local training and on-device inference where feasible. Training compute, storage, maintenance and review are not necessarily free. Prediction confidence must not be treated as an academic verdict.

## Architecture

- Curriculum Engine: CAPS scope and authoritative reviewed content.
- Homework Intelligence Engine: local recognition and supported question interpretation.
- Solving Engine: verified solutions and deterministic marking.
- Diagnostic Engine: evidence of misconceptions.
- Teaching Engine: chooses and delivers reviewed explanations.
- Memory Engine: checks retention and distinguishes practice from remembering.
- Machine Learning Engine: recommends and predicts within these constraints, with a deterministic fallback.

Reuse existing skill IDs, question kinds, misconception definitions, teaching versions and independent-evidence rules. Audit actual engine capabilities and feature flags first. Existing Grade 6 fractions work is a starting point, not proof that all grades or subjects support adaptive teaching.

## Evidence and improvement loop

Learner uses app → permitted learning evidence → offline analysis/training → independent validation and curriculum review → approved versioned release → evaluate subsequent outcomes.

Design the event/evaluation schema before launch, subject to separate approval. Candidate fields: skill/question-kind IDs; grade and language where necessary; content and model versions; reviewed misconception ID; explanation method; help status; independent first attempt outcome; delayed-check date category and outcome; transfer outcome. Use minimal identifiers and retention limits. No names, schools, homework photos or unrestricted written responses for collective training by default. Pseudonymised data is still personal data; do not call it anonymous merely because names are removed.

## Educational success metrics

Primary outcomes: independent unaided understanding, 7-day and 21-day retention, and transfer to new kinds of questions. Use the existing independence rule: assisted success is not independent evidence. Preserve fixed memory-check dates and distinctions between remembered without recent practice and still able while practising. Follow the current authoritative engine specifications rather than overriding them here.

Compare candidate models with deterministic baseline and teacher-reviewed alternatives. For example, numerical, fraction-bar and interactive pizza explanations may be compared using independent follow-up outcomes. Previously discussed 54%, 76% and 88% success rates were hypothetical illustrations, not actual results or proof of a preferred method.

Track error rates, calibration, coverage, incorrect confident decisions, subgroup/grade/language performance, accessibility, retention and transfer. Avoid optimising for engagement, time spent or immediate correctness at the expense of genuine learning. Control for starting knowledge, difficulty, selection effects and repeated practice. Do not infer causal effectiveness from raw observational success rates. Simulation tests decisions; real educational effectiveness requires qualified review and appropriately consented learner evaluation.

## Governance and privacy

Respect POPIA and children's privacy; obtain appropriate legal review and parental permissions before introducing new training data uses. Separate individual personalisation necessary for the service from optional collective model-improvement uses. Minimise collection, restrict access, define retention/deletion/export and assess whether model artifacts or outputs can leak personal information. Use data that can lawfully be used for the intended purpose; never silently repurpose photos or raw answers.

Version datasets, rules, content, model and evaluations. Hold out data by learner and time to prevent leakage. Keep a frozen baseline, acceptance criteria, auditable release decisions, feature flags, monitoring and rollback. If evidence is insufficient or a model is uncertain, use the reviewed deterministic path. No model may change mastery thresholds, curriculum truth or marking rules without separate documented approval.

## Proposed next steps (not authorization to implement)

1. Inventory current evidence, curriculum and teaching engine capabilities and gaps.
2. Design minimal evidence/event contracts, data governance and offline evaluation protocol.
3. Establish interpretable baselines and frozen test sets.
4. Pilot small predictive models only when adequate permission and reliable evidence exist.
5. Evaluate in shadow mode, then a controlled consented pilot after separate approval.
6. Release only validated models, with review and rollback.

The WLI data foundation should be considered early so valuable educational evidence is not lost, but this proposal does not change existing roadmap sequencing or authorize collection, experiments, migration or production deployment. See [Wraggies Homework Intelligence Engine](wraggies-homework-intelligence-engine.md) and [teaching engine plan](teaching-engine-plan.md).

## Companion research laboratory

[WVLL — Wraggies Virtual Learning Laboratory](wraggies-virtual-learning-laboratory.md) specifies synthetic pretraining, simulator families, model candidates, controlled comparisons and release gates. It is a research proposal, not evidence of real-child improvement or permission to train/deploy. Keep WLI decisions constrained by authoritative evidence rules.

## Continuous learning and World integration

[CLC and Content Engine](wraggies-continuous-learning-cycle.md) coordinates next-step recommendations, fresh content, daily missions and parent reports. [Wraggies World](wraggies-world.md) supplies reviewed game-based practice/transfer opportunities. Begin with safe rule-based coordination and later consider validated WLI models; gameplay and homework completion do not automatically establish mastery.

## Where a model would plug in (P0.1/P0.2, 19 December 2026; not authorization to implement)

The guided Grade 6 fractions journey now has one deterministic decision point,
`tutorNextStep` (`src/learning/tutor.ts`): the frozen baseline any model must beat. The made-up
children walk-through (`src/learning/guided-journey.db.test.ts`) is the first offline evaluation
harness: the same profiles can replay a candidate policy and compare days to independent success,
failing sittings, practice load and referral timing against the baseline. Candidate places for a
shadow model, each with the deterministic path as fallback: which earlier skill to look back at,
explanation A or B first, and how early to suggest a grown-up. The evidence already stored
(independent first attempts, help steps, journeys' events, memory checks) is the data; nothing new
is collected, and no model may change thresholds or marking without separate approval.
