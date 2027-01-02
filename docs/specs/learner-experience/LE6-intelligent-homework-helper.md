# LE6 — Intelligent Homework Helper

**Status:** Founder-approved product direction, 24 December 2026 (South African time).
**Approval provenance:** The founder approved the complete LE6 proposal and requested a commit: “Great. It’s approved. Please commit”. Records LE6.01–LE6.28, not a new FD number.
**Predecessors:** [LE1](LE1-complete-learner-journey.md), [LE2](LE2-intelligent-homepage-and-learning-invitations.md), [LE3](LE3-learning-and-practice-centre.md), [LE4](LE4-intelligent-exam-centre-and-practice-papers.md), [LE5](LE5-intelligent-academic-calendar-and-study-planning.md).
**Scope:** Grades 1–7, applicable CAPS subjects, configured HL/FAL, English/Afrikaans, native phone and responsive website. Product direction only. No implementation, final artwork, new evidence thresholds, photo-recognition activation, new data collection, paid API dependency, expenditure, hosted changes, engine activation, real-child use or release authorised.

## 1. Purpose

Help children understand their actual homework and progressively complete similar work independently, rather than produce answers or finished assignments to copy. Homework Helper is a core everyday subscription benefit. Its value is accurate, age-appropriate assistance, meaningful participation, and genuine independent learning. School performance and educational effectiveness must eventually be validated; no guarantee of improvement.

## 2. Entry routes and learner experience

Keep Homework Helper directly reachable among the six LE2 destinations, without accepting a mascot invitation or completing a game. Eventual entry choices: take a photo, select a picture, enter a question using structured mathematical input or narrowly scoped typed input, or choose a topic. Begin with structured/typed questions in line with #36; photo controls are honestly unavailable or absent until separately authorised. All eligible routes reuse the same homework intelligence and Brain, not separate systems. Child may select a topic when the question cannot be recognised. Use the selected personal mascot, approved visual/teaching standards, accessible controls and bilingual wording; concept interfaces are not final artwork.

## 3. End-to-end assistance

1. Capture or enter one question; crop to the relevant portion if authorised photo input is used.
2. Recognise supported text and notation; identify missing context, ambiguous symbols and incomplete information.
3. Show the transcription, including numbers, operators, fractions, units and language, and allow correction/confirmation before a specific solution. A learner's confirmation alone cannot validate unsupported recognition or missing information.
4. Identify grade, subject, CAPS skill and supported question family using configured grade/HL/FAL; do not infer learner profile from the image.
5. Parse and verify the solution using authorised deterministic or reviewed subject-specific methods.
6. Teach with the approved mascot, visual mechanisms, Look–Why–Do–Check and progressive support; explain what to do, why and how.
7. Require meaningful participation and a learner attempt where appropriate; check only reliably supported answers.
8. Offer a fresh independent learning opportunity when eligible, preserve evidence distinctions and follow existing retention/transfer rules.
   Respect active independent assessments, holds, safety stops, curriculum authorisation and engine restrictions. No homework route may bypass assessment integrity or access unavailable teaching.

## 4. Three levels of assistance

| Level                                                                                                                                                                                                                                                                                                                                                                                                  | Contract                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Verified solution                                                                                                                                                                                                                                                                                                                                                                                      | Confirmed, unambiguous supported input; checked solution; reviewed teaching template; exact marking only when supported. Specific solution verification is not teacher verification of the feature.      |
| Conceptual assistance                                                                                                                                                                                                                                                                                                                                                                                  | Reliably recognised skill/topic and relevant reviewed material, but exact question/answer cannot be verified. Explicitly communicate this limitation and teach a suitable concept, not a guessed answer. |
| Uncertain or unsupported                                                                                                                                                                                                                                                                                                                                                                               | Retake, correct transcription, manually enter supported information, select a topic or ask a parent/teacher. No invented answer or definitive diagnosis.                                                 |
| Fail closed if recognition, classification, solver or teaching eligibility cannot be established. Distinguish absent content from unsupported format. Never silently guess ambiguous operators, numerals, decimal separators, units, Afrikaans diacritics, or unseen context. Printed mathematics first; handwriting, diagrams, complex notation and unfamiliar passages require their own validation. |

## 5. Supported Homework Question Registry

Extend WHIE's supported-type registry with explicit versioned question-family eligibility, curriculum/grade/term and subject/language mapping, required inputs, parser, ambiguity handling, exact solver or reviewed retrieval/rules, solution verification, supported response/marking method, reviewed teaching template, applicable evidence restrictions, review status and independent test evidence. Separate recognition, conceptual teaching, and answer-verification capability. A subject is not fully supported merely because some families are supported.
Reuse exact deterministic arithmetic (including rational fractions and decimal handling without floating-point marking errors). Prioritise arithmetic, fractions, decimals, measurements, percentages, ratios, geometry, equations, patterns, time/money and tightly structured word problems where grade/format/authorisation and validation permit. English/Afrikaans rule-based assistance may include spelling, grammar, sentence structure, vocabulary, punctuation, and comprehension strategies. Other CAPS subjects use reviewed facts, definitions, processes, supported computations and suitable conceptual teaching: Natural Sciences, Social Sciences, EMS, Technology, Life Skills/Life Orientation and Creative Arts, as applicable. Do not promise exact marking of arbitrary essays, unseen comprehension, historical interpretations, open-ended work, practical tasks or unsupported diagrams.
Do not generate complete assignments, paragraphs or essays for learners to submit as their own; guide understanding, organisation, self-authored work and applicable principles. No unrestricted child-facing AI chat or AI marking.

## 6. Teaching example and experience

Illustrative fraction addition: 2/3 + 1/4. Use equally sized wholes and show why thirds and quarters are different-sized pieces; support learner choice of a common denominator, guide equivalent fractions 8/12 and 3/12, then learner counts/adds 11/12. A fresh question such as 1/2 + 1/3 can be offered separately. Examples are conceptual, not authorised grade-specific live lessons, new evidence rules, or final visual assets. Use approved G2 visual compositions, personal mascot, approved interactive objects, meaningful learner participation and existing Intelligent Teaching authority. Avoid passive explanations where participation is appropriate. Preserve Foundation Phase teaching-audio requirement FD-0026 and assessment-valid accessibility safeguards; audio must not reveal answers to independent checks.

## 7. Shared educational evidence

A homework-help request or repeated use is an observation, not sufficient evidence of a learning difficulty, misconception or mastery. Learners may be checking work, exploring or seeking confidence. Investigate patterns only through existing valid diagnostic evidence: possible equivalent-fraction difficulty, multiplication prerequisite, denominator misconception, language comprehension, or other factors. No invented diagnoses. Treat supported homework completion, guided practice, immediate post-teaching check, independent later evidence, retention and transfer as distinct. Immediate checks cannot automatically establish mastery. Offer a fresh independent opportunity where eligible and voluntary; apply frozen evidence/retention/transfer rules. Do not treat an external homework answer as independent by default. Preserve active journeys, stop/rest safeguards, #51 blockers, content holds and engine off-switches. Use #38's single recommendation authority; homework does not become a competing engine.

## 8. Architecture and research

Reuse [WHIE](../wraggies-homework-intelligence-engine.md), [WLI](../wraggies-learning-intelligence.md), existing product strategy, HH1–HH10 work and branch prototypes (CAR1 EXP-17; HH1–HH3 review/homework on wraggies-v3-mobile) after auditing their actual status. Structured input → local recognition/classification where authorised → approved curriculum intelligence → solution verification → shared Brain → approved teaching → eligible independent evidence. No paid external generative AI call per photo, answer or explanation, no external AI chat, no automatic essay marking. Prefer reusable reviewed teaching content and deterministic solvers.
Candidate local OCR approaches in WHIE (Android ML Kit, iOS Apple Vision/ML Kit, web Tesseract.js) are unvalidated options, not selected dependencies. Evaluate licensing, offline/download behaviour, bilingual diacritics, math notation, printed vs handwritten formats, device performance, privacy and Expo/native build compatibility before choosing. No activation under FD-0040 and #36 until separate legal, cost, privacy and accuracy decisions. Avoiding per-scan AI costs does not mean zero development, hosting, model download, storage or validation costs.
Research may improve bilingual classification, mapping, ambiguity detection, difficulty recognition and eligible intervention selection using independently authored synthetic cases, deliberately difficult examples and held-out benchmarks. WVLL synthetic learner trajectories cannot prove OCR accuracy or actual learning outcomes. Any learned model/version requires independent validation and separate authorisation; cannot override deterministic marking, curriculum or educational safeguards. No automatic training on child data or self-modifying production rules.

## 9. Accuracy, privacy and release validation

Measure recognition/transcription accuracy, classification, exact solution/marking correctness, teaching-template correctness, coverage, abstention and false confident answers separately. Calibrate acceptance criteria before tuning; stratify by language, grade, question family, notation, device and difficulty. Include unseen cases, near-misses, clean controls, ambiguous/incorrect operators, decimal separators, missing units, blurry crop, unsupported handwriting and diagrams, out-of-grade inputs, irrelevant personal information, solver errors and unavailable interventions. No release of a family with unresolved critical marking or unsafe confident-answer failures. Do not inflate accuracy by refusing nearly every question; assess useful coverage and appropriate uncertainty together. Independently verify method and results, distinguish synthetic/automated/AI specialist review from human teacher verification and real educational outcomes. No human recruitment or expenditure here; retain existing release gates for separate review.
Minimise raw photo data: local processing, crop to single question, temporary processing, discard raw photos by default; strip unnecessary metadata; no permanent storage, transmission, raw logs or training reuse by default. Any outside-device processing, persistent retention or new data collection requires separate privacy justification and founder/legal authorisation, including POPIA, consent, withdrawal, deletion/export and family isolation. Use narrow educational input, structured maths preferred, not unrestricted child free text or messaging. Request only necessary device permissions after approval. No school names, addresses or child locations needed. Protect local caches and server records; no answer keys or unapproved content exposure. Integrate with current authorised family data controls. No real-child photos or participation in this planning task.

## 10. Parent insights and platform parity

Report supported homework activities and concepts explored, relevant assistance received, evidence limitations, and eligible next steps; only report independent progress when supported by actual independent evidence. Do not imply diagnosis from usage, guarantee improvement or provide an unnecessary archive of raw photos. LE8 specifies parent reporting. English/Afrikaans reviewed experience and age-appropriate presentation, mandatory approved Foundation Phase teaching audio, responsive website and equivalent native functionality, with honest platform-specific limitations until validated. No final artwork authorised.

## 11. Proposed bounded delivery order

Reconcile with HH1–HH10 without duplicating existing work:
A. Audit existing prototypes, architecture, supported-family registry and skill mapping.
B. Structured and typed mathematical question input.
C. Exact solvers, verification, reviewed interactive teaching and eligible fresh checks.
D. Validated local printed-question recognition after separate legal/cost/privacy/accuracy decision.
E. Expand validated bilingual maths families.
F. Reviewed language rule engines and conceptual assistance.
G. Reviewed curriculum knowledge retrieval and teaching in other subjects.
H. Research handwriting/complex notation; enable only validated families.
I. Evidence integration, parent insights, privacy, safety, device and educational validation.
Apply safety, privacy and tests throughout, not only in final phase. This ordering is product direction, not authorisation to begin implementation or activate photo recognition; respect #36's feasibility scope, CAR1 priorities and #51 prerequisites.

## 12. Founder-approved decision register

| ID     | Approved product direction                                                                        |
| ------ | ------------------------------------------------------------------------------------------------- |
| LE6.01 | Retain Homework Helper as a core Wraggies destination.                                            |
| LE6.02 | Establish homework understanding and independence as its primary purpose.                         |
| LE6.03 | Support structured input, typed questions and eventually authorised photo recognition.            |
| LE6.04 | Prefer local processing of homework photographs.                                                  |
| LE6.05 | Confirm recognised questions before providing specific solutions.                                 |
| LE6.06 | Detect and communicate uncertain or incomplete question recognition.                              |
| LE6.07 | Establish a validated Supported Homework Question Registry.                                       |
| LE6.08 | Distinguish verified solutions, conceptual assistance and unsupported questions.                  |
| LE6.09 | Use deterministic solvers and reviewed subject-specific methods.                                  |
| LE6.10 | Never knowingly provide an unverified solution as correct.                                        |
| LE6.11 | Connect Homework Helper to the shared Educational Brain.                                          |
| LE6.12 | Reuse approved Intelligent Teaching mechanisms.                                                   |
| LE6.13 | Use the learner's selected personal mascot teacher.                                               |
| LE6.14 | Require meaningful learner participation where appropriate.                                       |
| LE6.15 | Avoid simply completing homework on behalf of the learner.                                        |
| LE6.16 | Distinguish assisted homework completion from independent understanding.                          |
| LE6.17 | Offer fresh independent verification opportunities.                                               |
| LE6.18 | Investigate recurring difficulties using sufficient valid evidence.                               |
| LE6.19 | Preserve existing retention, transfer and assessment safeguards.                                  |
| LE6.20 | Progressively support appropriate homework formats across all applicable CAPS subjects.           |
| LE6.21 | Develop and validate bilingual question-recognition intelligence.                                 |
| LE6.22 | Avoid paid external generative AI calls for individual homework requests.                         |
| LE6.23 | Protect children's photographs, typed inputs and personal information.                            |
| LE6.24 | Prohibit unrestricted child-facing AI chat and unauthorised AI marking.                           |
| LE6.25 | Provide meaningful, evidence-accurate homework insights to parents.                               |
| LE6.26 | Establish rigorous independent accuracy, safety and usefulness validation.                        |
| LE6.27 | Ensure bilingual, age-appropriate and equivalent mobile and website functionality.                |
| LE6.28 | Preserve existing feature restrictions, research gates and separate implementation authorisation. |

## 13. Proposed downstream acceptance checks (not passed or implementation-approved)

| AC       | Verification                                                                                                                                                                                                                        |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LE6-AC01 | Direct destination, typed/structured-first input and topic fallback; unavailable photo recognition honestly represented, no duplicate homework engine or game gate.                                                                 |
| LE6-AC02 | Confirmed transcription/correction, ambiguity and incomplete information detection, bilingual diacritics, exact notation, decimals and units; no silent guesses, safe retake/manual fallback.                                       |
| LE6-AC03 | Versioned supported-family registry with explicit eligibility, grade/subject/language alignment, authorised content and separate recognition/teaching/marking coverage.                                                             |
| LE6-AC04 | Exact deterministic solutions, verified calculation and marking, independent test cases and sabotage/error tests; invalid or unsupported answers cannot be presented as correct.                                                    |
| LE6-AC05 | Three assistance levels correctly selected and clearly communicated; unsupported essay/diagram/open-ended response receives only suitable conceptual help or abstention.                                                            |
| LE6-AC06 | Personal mascot and approved interactive teaching, meaningful participation, no complete homework submission generation, reviewed teaching/audio/accessibility without answer cues.                                                 |
| LE6-AC07 | Assisted evidence, immediate checks, fresh independent evidence, retention and transfer remain distinct; requests alone never diagnose; no bypass of active assessments or #51 stops.                                               |
| LE6-AC08 | Shared Brain and #38 recommendation integration; existing evidence, holds, curriculum and engine restrictions remain authoritative; no competing diagnosis engine.                                                                  |
| LE6-AC09 | Architecture audit and no per-request paid generative calls, unrestricted AI chat or AI marking; licences, storage/downloads, device compatibility and costs separately reviewed before photo approval.                             |
| LE6-AC10 | Privacy tests for local/temporary processing, metadata, permissions, logs, caches, family isolation, consent/withdrawal and export/delete; no automatic training on photos or unauthorised transmission/retention.                  |
| LE6-AC11 | Independent held-out, risk-stratified bilingual benchmarks report recognition, classification, solution, teaching, abstention, coverage and unsafe confident errors separately; model revisions and critical failures remain gated. |
| LE6-AC12 | Parent insights accurately distinguish supported activity and independent progress; no unnecessary photo archive, diagnosis from requests or guarantees; mobile/web parity and grade-appropriate accessible delivery.               |
| LE6-AC13 | Separate founder authorisation for implementation, photo activation and release; independent educational/technical review and eventual authorised learner validation, not synthetic or AI review presented as human verification.   |

## 14. Reconciliation and handover

Reconcile with CAR1 (#60/PR #62; #42 independent review), especially EXP-17, GFX-11, NAV-02 and applicable EDI/ITM/ASM/CUR/LNG/SEC/LEX rows. Reuse issue #36, WHIE/WLI, HH1–HH10 and WVLL; do not duplicate issues, prototypes, curriculum or teaching engines. Map stable LE6 IDs and acceptance checks to the Educational Constitution, Master Educational Implementation Plan and Educational Verification Register. Preserve FD-0040 (unreliable photo recognition inactive), FD-0041 priority 6, FD-0026, #51, frozen assessment/marking rules, privacy and content holds. Keep LE3 teaching, LE4 assessment integrity, LE5 homework responsibilities and LE8 reporting connected. Claude prepares bounded engineering after clearance; Astra reviews visual design; ChatGPT independently reviews; founder approves product, cost and activation decisions.
Documentation only. No application/database/hosting/production changes or photo recognition, new spending, real-child data collection or release.
Next planning milestone: LE7 — Wraggies World: Educational Games, Exploration and Learning Motivation.
