# Wraggies Virtual Learning Laboratory (WVLL)

## Synthetic learner simulation and machine learning research specification

**Date:** 16 December 2026  
**Status:** Founder-designated strategic priority. Research proposal and Claude handover, not authorization to implement, spend, collect real data, activate experiments, merge or deploy.  
**Companion specifications:** [WLI — Wraggies Learning Intelligence](wraggies-learning-intelligence.md) and [WHIE — Wraggies Homework Intelligence Engine](wraggies-homework-intelligence-engine.md).

## 1. Founder intent and mission

The founder wants Wraggies to grow wiser through machine learning, and to investigate training it before launch with tens of thousands of fictional children. The objective is the best defensible educational outcomes for South African CAPS Grades 1–7, in English and Afrikaans, not the highest synthetic benchmark score or the most sophisticated architecture. WVLL is the separate laboratory that generates synthetic learner trajectories, trains candidate models and tests instructional strategies. WLI is the eventual constrained intelligence layer in the app; WHIE is one consumer of validated capabilities.

Do not build thousands of child accounts or write simulated children to the live database. No paid external model calls, real children's data, changes to marking or mastery thresholds, automatic academic knowledge updates, or unrestricted AI chat. All synthetic outcomes must be labeled Simulated; real-child effectiveness remains Insufficient evidence until demonstrated. Synthetic learners can validate decision logic and robustness, and may help pretrain models, but the simulator's assumptions determine what those models learn.

## 2. Existing Wraggies foundation — preserve it

Repository inspection at commit 220803bb46ed87a7736eee8227fa6fd55c2d146e confirms existing deterministic learner profiles, RNG, misconception readers, diagnostic evaluation, frozen baselines, teaching variants, hidden-set schemas and an adapter to the shared teaching engine:

- `src/simulation/learner/`, `src/simulation/dx/`, `src/simulation/dx3/`
- `src/simulation/teach/learner.ts`, `population.ts`, `schema.ts`, `questions.ts`, `evaluate.ts`, `shared-engine-driver.ts`
- `src/simulation/teach/engine-v4.ts` and its behavior locks; `src/learning/engine/` shared engine
- `docs/review/simulation/phase3/t4-hidden-teach-4-results.md`: 65 independently designed fictional learners × 3 seeds = 195 runs per engine, same runs across comparator engines. Frozen v4 recorded 0/184 false-independence decisions in the 3-week variant and 0/203 in the 6-week variant; these are simulated results only, not zero real-world risk.
- `src/simulation/teach/schema.ts` currently constrains sealed sets to 20–120 learners. Create a separate large-population training schema/runner; never loosen or rewrite a historical sealed set.

Prior project status may lag current code; audit current branches, feature flags, frozen rules, curriculum pack and the active/shared teaching engine before choosing the exact baseline. Preserve the existing frozen S1, DX, hidden teach-4 and other sealed sets byte-for-byte. They have been used in prior development and must not be repurposed as fresh final test sets or training data. Keep the live Learning Brain authoritative. Read the founder-approved standards charter on its canonical branch, AGENTS.md, CLAUDE.md, PROJECT_STATUS.md and the learning philosophy. Resolve conflicts with the founder, not by silently overriding established policy.

Initial focus: Grade 6 common fractions, actual supported skill and misconception IDs. Do not assume the older simulator's percentage or other topic examples are approved for current teaching. Expand only after curriculum review and demonstrated decision improvements.

## 3. Virtual learner design

Generate longitudinal, stochastic learners, not independent rows of random correct answers. Each has a hidden evolving state: knowledge per skill, prerequisite gaps, one or more active mix-ups, confidence/uncertainty, guessing/slip probabilities, item difficulty sensitivity, response to reviewed explanations, practice-dependent learning rate, help dependence and forgetting/transfer dynamics. Include varying attendance, missed checks, return after absence, contradictory answers, fast and slow improvement, copying without understanding, no improvement, partial transfer, and multiple simultaneous misconceptions.

Model difficulty and language separately: equivalent English/Afrikaans item representations may have different reading burden; no fabricated claims about ethnic groups, socioeconomic background or fixed learning styles. Profiles represent uncertain pedagogical assumptions, not diagnoses or real demographic statistics. Explanations may have heterogeneous effects and interact with prior knowledge; don't hard-code one universally superior teaching method. Simulate alternative memory mechanisms, stochastic transition dynamics, nonstationarity, correlations and plausible extremes. Include learners for whom none of the reviewed explanations help.

### Multiple independent simulator families

1. Existing rule-based learner, extended in a new module without changing historical locks.
2. Probabilistic generative learner (latent skill states, item response, stochastic learning/forgetting and misconception transitions).
3. Alternative independently authored behavioral simulator with different transition laws and teaching effects.
4. Adversarial stress population: conflicting evidence, guessing, missing sessions, shifted item difficulty, unreliable help usage, atypical retention and out-of-distribution conditions.

The model must never see simulator-only traits or latent true mastery at decision time. Those labels can be used only as synthetic training targets and evaluator ground truth. Policy-dependent experience must be generated by diverse safe behavior policies, not only the candidate's own actions. Separate learning from measurement: common independently generated unaided assessment items and fixed retention opportunities for all policies, not easier tests for one candidate.

## 4. Dataset scale and computational budget

Start with 1,000 learners for smoke tests, then 10,000 unique synthetic learners across a meaningful longitudinal schedule. Proposed scaling curve: 1k → 10k → 50k → 100k, and 1m only if a documented learning curve justifies it. Count unique learner profiles, seeds, trajectories, observed interactions, independent outcomes and simulator families separately. 50,000 × 180 days × 20 questions = 180 million possible interactions assuming full attendance; this is a volume illustration, not a required first run, actual dataset size or evidence from real children.

Use reproducible independent RNG streams for profiles, item draws, attendance and response noise. Pair comparable learners and exogenous random streams across policies while allowing trajectories to diverge after interventions. Vary profile parameters and generator families, not just random seeds of clones. Stream/shard data into compressed Parquet or equivalent and record manifests; do not commit massive generated datasets or trained binaries without approval. Use CPU-first profiling, a pilot runtime/storage estimate and founder-approved resource ceilings. No Neon writes or paid training service without explicit approval. Synthetic-only data is separate from production personal data.

## 5. Machine learning portfolio — compare, not assume a winner

Prediction (what is likely to happen), diagnosis (what may be wrong), and policy (what should the tutor do) are different tasks. A strong next-answer predictor does not prove a good teaching policy. Use the same admissible information, curriculum, actions and evaluation for all candidates.

| Tier | Candidate                                                                                                                                      | Purpose and reason to test                                                                                                                                                             |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A0   | Frozen current rule-based engine; simple majority/skill-frequency and fixed teaching sequence baselines                                        | Non-negotiable controls; preserve authoritative engine and evidence thresholds.                                                                                                        |
| A1   | Logistic regression, AFM/PFA, recency-aware counts; Rasch/IRT where item calibration is identifiable                                           | Strong low-cost interpretable predictors; quantify value beyond recent correctness and difficulty.                                                                                     |
| A2   | Bayesian Knowledge Tracing (BKT/HMM); forgetting-aware or hierarchical BKT; dynamic Bayesian skill/misconception model                         | Probabilistic skill state, slips/guesses and uncertainty; investigate parameter identifiability, misspecification and calibration.                                                     |
| A3   | Gradient-boosted trees (e.g. LightGBM/CatBoost or scikit-learn HistGradientBoosting), calibrated logistic/multiclass or multilabel classifiers | Predict likely mix-ups, independent success, retention or response to an approved intervention using observable history.                                                               |
| A4   | Half-life/recency models and discrete-time survival/hazard models                                                                              | Estimate forgetting at 7/21 days; include spacing, practice exposure, censoring and time dependence. Do not change fixed check dates without separate approval.                        |
| B1   | Supervised action ranking or interpretable Bayesian decision policy; contextual bandits (Thompson sampling/LinUCB or conservative variants)    | Choose among safe reviewed methods; evaluate delayed outcomes, uncertainty and support for alternate actions.                                                                          |
| B2   | DKT (LSTM/GRU), SAKT/AKT/simpleKT and a time-aware knowledge-tracing comparator using pyKT where appropriate                                   | Sequence-based challengers, not presumed winners; use only if data quantity, latency and independent results justify complexity.                                                       |
| C1   | Constrained MDP/POMDP, model-based planning or conservative offline RL; optionally DQN/PPO as simulation-only comparators                      | Multi-step teaching and delayed effects. Highest risk of exploiting simulator/reward artifacts. No production exploration; only after simpler policies fail to meet a documented need. |
| C2   | Hybrid/ensemble, calibrated abstention and out-of-distribution detection                                                                       | Combine complementary validated models only when incremental gains survive ablation and complexity/resource costs.                                                                     |

Recommended first experiment after WVLL1 approval: current engine + logistic/PFA + BKT (and a forgetting-aware variant) + a gradient-boosted predictor. Add a constrained policy ranking reviewed explanation methods only after state prediction and evaluation are sound. Benchmark advanced neural knowledge tracing and reinforcement learning subsequently if warranted. No claim of a universally best algorithm or forced migration to a particular library.

For WHIE, investigate a separate synthetic text/notation track later: bilingual question intent classification, rule-based parsing with small character n-gram/TF-IDF logistic baselines and lightweight learned classifiers; independently authored paraphrases and image perturbations. Exact solvers remain deterministic. Fake learner answer sequences do not themselves train camera OCR; image/notation recognition requires dedicated labeled examples and independent printed/handwritten testing. No generated question/solution enters approved content automatically.

## 6. Instructional policy safety and objective

The deterministic educational rules define legal actions and the evidence required to conclude mastery. Candidate models can rank only permitted, reviewed teaching actions; cannot change marks, skip independence checks, postpone required memory checks, exceed practice or safety limits, or label a child as unable on thin evidence. When uncertain or out of scope, fall back to the existing policy or refer according to existing rules.

Use a constrained, multi-objective comparison: maximize independent learning, 7-day and 21-day retention and transfer while bounding false mastery, incorrect referrals, missed needed referrals, excessive questions/time and inequities. Specify priority order, margins and weights before experiments; do not trade a safety violation for reward. Immediate correctness, hints, time spent, XP and session completion are not mastery or the optimization target. Record dose/learning opportunities; preserve learner choice and do not exploit engagement.

For contextual bandit/offline policy work log the action set, chosen action, behavior policy/version and its known probability where randomized in simulation, context and delayed outcome. Do not use an unsupported action or assume a counterfactual can be inferred from deterministic logs. Compare inverse-propensity and doubly robust estimates with actual simulator rollouts; check overlap/effective sample size, clipping sensitivity and uncertainty. Multi-step actions affect future knowledge, so one-step estimates are not proof of longitudinal effectiveness. No exploration on real children without separate ethics/privacy/teacher/founder approval.

## 7. Experimental methodology and gates

- Before training, register hypotheses, data-generating assumptions, comparison budget, outcome definitions, acceptable safety margins, train/validation/test splits, and stop criteria. Use independent authors for sealed population/evaluation design.
- Split by learner/profile family, generator, seed, unseen question templates and chronological windows. Never leak future responses, current-answer labels, assisted outcomes as independent, evaluator ground truth, hidden-set membership or simulator response types into model features.
- Train/tune on development/validation only; use fresh hidden families/holdouts once per frozen protocol. Treat previously inspected sets as historical regression checks only. If a final set fails, report failure; create a new independent evaluation with transparent version history before a further attempt.
- Compare identical question difficulty, access to methods, initial knowledge and resource limits. Report both fixed-budget and effort-to-understanding results. Account for missed check-ups, dropouts and censoring rather than treating absence as correct/incorrect.
- Use multiple independently specified simulator families, parameter uncertainty and out-of-distribution stress testing; report worst-case results and sensitivity, not just the best seed. Include negative controls (no learning/no effect), leakage probes, feature and component ablations, and tests for synthetic shortcuts.
- Evaluate learning curves by data volume and model complexity; report CPU time, RAM, model size, inference latency and reproducibility. Tune within comparable budgets; simpler models win ties or inconclusive gains. For sequential predictions use learner-level and temporal validation; report calibration and performance on unseen items.
- Estimate uncertainty with paired learner-clustered bootstrap or appropriate hierarchical intervals across seeds/families; do not count correlated questions as independent observations. Report denominators, missingness and subgroup/skill/language breakdowns, not just an overall mean.
- Use licensed public educational benchmarks (e.g. suitable ASSISTments or other KT datasets only after license/privacy review) as external prediction sanity checks; do not treat them as South African CAPS learning-effectiveness evidence. Distinguish public data evaluation from local real-child calibration.
- Preserve exact 7/21-day evidence schedule and practice-history distinctions in current WLI/engine rules. Evaluate independent success, retention without recent practice versus success while practising, and transfer to new forms separately.

### Mandatory metrics

| Category             | Measures                                                                                                                    |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Independent learning | Unaided first-attempt success; time/questions to verified understanding; false independence per decision and final state    |
| Retention & transfer | 7/21-day checks with denominators and exposure history; false retention; unseen problem-form success                        |
| Diagnostics          | Misconception precision/recall, false positives, abstention, needed/missed and inappropriate referrals                      |
| Prediction           | Log loss, Brier score, calibration curves, ROC-AUC/PR-AUC where meaningful, uncertainty and coverage                        |
| Teaching policy      | Independent outcomes at equal opportunity, learning gains vs baseline, burden, worst-family performance, causal limitations |
| Operations           | Training resources, model size, on-device inference latency, reproducibility, fallback and regression checks                |

Preserve historical false-independence target below 5% where applicable; require agreed non-inferiority to the frozen baseline and explicit uncertainty bounds before considering a candidate. A simulated zero-error sample does not establish zero risk. Numeric improvement/margin gates for other metrics must be agreed in WVLL1 before tuning; no invented thresholds or hypothetical wins. If no model wins, keep current engine. Report failures and tradeoffs. Synthetic results cannot authorize claims about actual learning gains or a live model release.

## 8. Research environment and deliverables

Proposed isolated `research/wvll/` Python workspace (confirm path in WVLL1); TypeScript shared-engine adapter exports versioned JSONL/Parquet events, with schema validation and no production dependency. Use NumPy/pandas or Polars, scikit-learn, optional LightGBM/CatBoost, PyTorch/pyKT only when justified; pin dependencies and review licenses. CPU-first, seed/version configuration, offline runs and data manifests. Export compact inference artifacts only after approval, with parity tests against Python; investigate ONNX or simple serialized parameters if beneficial. No requirement for Python in mobile runtime. Run repository checks and independent review without weakening lint/tests.

Deliverables per experiment: protocol, assumptions register, simulator/model cards, source and dependency versions, data fingerprints, frozen baseline comparison, metric tables with uncertainty and per-family breakdowns, negative results, resource report and explicit keep/change/drop recommendation. Store summaries in GitHub, large artifacts locally or an approved isolated location. No telemetry, live Neon access or paid services by default. Existing app feature flags remain off for experimental models.

## 9. WVLL1–WVLL10 proposed roadmap

| Phase  | Deliverable and stopping condition                                                                                                                                                                                 |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| WVLL1  | Read-only audit of existing simulator/engine, literature/options comparison, baseline and evaluation contract, compute plan, explicit candidate shortlist and acceptance thresholds. Report and stop for approval. |
| WVLL2  | New independently designed generative simulator families and tests; preserve historical locks; validate trajectories against stated assumptions.                                                                   |
| WVLL3  | Smoke run 1k, then 10k unique fictional learners; reproducible manifests and leakage-safe splits; report coverage and resource use.                                                                                |
| WVLL4  | Longitudinal journeys, varied attendance, intervention histories, fixed 7/21-day and transfer assessments; no fabricated real data.                                                                                |
| WVLL5  | Train simple interpretable predictive candidates and calibrated abstention; compare against fixed baselines.                                                                                                       |
| WVLL6  | Controlled teaching policy comparison; add advanced candidates only on justified evidence.                                                                                                                         |
| WVLL7  | Independent fresh hidden populations, robustness, ablations, calibration and negative controls.                                                                                                                    |
| WVLL8  | Scale 50k/100k only if learning curves justify it; consider 1m only with cost approval and clear benefit.                                                                                                          |
| WVLL9  | Separate legal/teacher/founder-approved real-world calibration and shadow/pilot plan; compare synthetic-only, real-only and hybrid where feasible, with held-out real data.                                        |
| WVLL10 | Recommend validated WLI integration, versioning, guardrails, regression/rollback and monitoring; activation requires separate approval.                                                                            |

Each phase has an agreed scope, budget, evidence criteria, independent review, tests, report and founder approval before proceeding. Research is not a reason to pause existing app work indefinitely or reopen frozen results without a documented decision.

## 10. Research starting points (checked 16 December 2026)

These are literature leads and rationale, not proof that a model works on Wraggies. Claude should read the primary papers, assess applicability, reproduce comparable baselines and update the evidence review during WVLL1.

1. [Analysis of Knowledge Tracing Performance on Synthesised Student Data (2024)](https://arxiv.org/abs/2401.16832) — suggests synthetic-only training can sometimes approach real-data prediction performance; increasing synthetic volume may yield limited benefit. Preprint; not a demonstration of actual teaching improvement.
2. [Gervet et al., When Is Deep Learning the Best Approach to Knowledge Tracing? (JEDM, 2020)](https://eric.ed.gov/?id=EJ1273917) — motivates classical logistic/Markov baselines alongside deep methods; model suitability depends on data and evaluation.
3. [Liu et al., pyKT (NeurIPS, 2022)](https://proceedings.nips.cc/paper_files/paper/2022/hash/75ca2b23d9794f02a92449af65a57556-Abstract-Datasets_and_Benchmarks.html) — standardized knowledge-tracing evaluation and warnings about label leakage and small gains from complexity.
4. [simpleKT: A Simple But Tough-to-Beat Baseline for Knowledge Tracing (2023)](https://arxiv.org/abs/2302.06881) — a neural comparator, not a reason to skip simple baselines.
5. [Settles & Meeder, A Trainable Spaced Repetition Model for Language Learning (ACL, 2016)](https://aclanthology.org/P16-1174/) — half-life regression candidate for recall prediction; transfer to mathematics must be tested.
6. [Capturing Session-to-Session Dynamics of Learning and Forgetting (2025)](https://doi.org/10.1007/s40593-025-00508-3) — longitudinal evidence that common KT models can miss memory effects when predicting future sessions; motivates temporal evaluation and alternative memory dynamics.
7. [Dudík et al., Doubly Robust Policy Evaluation and Learning (2011)](https://arxiv.org/abs/1103.4601) — offline contextual-bandit evaluation, conditional on assumptions and overlap; not proof of tutoring outcomes.

## 11. Claude handover — what to do when the founder resumes

Read this document, WLI and WHIE in full, plus current project rules and canonical standards charter. The founder wants the strongest validated machine learning techniques and alternatives, not an implementation of an algorithm selected in advance.

The next proposed task is **WVLL1**, only after the founder authorizes it: audit current simulator and protected baselines; identify limitations; review current peer-reviewed research and credible benchmarks; produce a rigorous model shortlist separated into knowledge tracing, misconception detection, forgetting, and constrained instructional policy; design an independent evaluation protocol and synthetic data generation plan with realistic uncertainty; specify acceptance gates, compute budget, privacy and the next bounded milestone. Include a recommendation and alternatives in plain language. Report and stop for approval. Do not train, change app code, migrate a database, alter frozen fixtures, or activate a model merely because this specification was saved.

**Success:** a reproducible, falsifiable research program capable of discovering whether ML genuinely adds value over the already-built teaching engine, followed eventually by appropriate real-world validation. More simulated data is useful only if it improves robust decisions. No live-child efficacy claims from simulated data.
