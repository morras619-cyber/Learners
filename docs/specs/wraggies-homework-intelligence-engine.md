# Wraggies Homework Intelligence Engine (WHIE)

**Status:** Founder-designated strategic priority, 16 December 2026. Architecture proposal only; not an implementation approval, verified capability or release commitment.

## Purpose and non-negotiables

Homework Helper is a core subscription benefit for South African CAPS Grades 1–7 in English and Afrikaans. Build a tutor, not an answer generator. No paid generative AI API call for each photograph, answer or explanation; no unrestricted child-facing AI chat. Prefer local processing and reviewed content. Never invent an answer, silently guess an ambiguous transcription, or present unverified feedback as correct. Assisted homework is not independent mastery.

## Proposed processing pipeline

1. Capture or select a photo; crop to one question; check legibility.
2. Recognise text and notation locally. Candidate technologies: Android ML Kit Latin OCR; iOS Apple Vision or ML Kit; web Tesseract.js. Evaluate Afrikaans diacritics, device compatibility, offline model downloads, licensing, handwriting and math notation. These are candidate technologies, not proven accuracy claims.
3. Show editable transcription; ask the learner to confirm numbers, operators, fractions, units and missing information. Retake or manually enter when uncertain.
4. Identify subject, grade, CAPS skill and question type. Use configured Home Language/First Additional Language choices; don't infer these from a photograph.
5. Parse supported formats into structured inputs and solve using exact, deterministic arithmetic or reviewed curriculum rules/retrieval. Verify solution and prerequisites before teaching.
6. Connect to existing curriculum, Brain, diagnostic and teaching engine where genuinely supported. Use the chosen mascot, validated visual examples, progressive hints and a learner attempt. Do not simply supply answers.
7. Provide a new independent practice opportunity when appropriate. Keep assisted evidence separate, and use existing independent and delayed-retention rules rather than treating homework completion as mastery.

## Three levels of support

- **Verified solution:** confirmed transcription, unambiguous supported type, checked solution, reviewed teaching template. Exact marking only where the engine supports it.
- **Curriculum assistance:** reliably recognised topic with relevant reviewed material, but exact homework answer or marking cannot be guaranteed. Say so.
- **Unverified question:** retake, correct transcription, enter manually, choose a topic, or ask a parent/teacher. No guessed answer.

## Initial scope and expansion

Start with printed mathematics, bilingual, Grades 1–7 within actual grade/term scope. Build reusable parsers and solvers for arithmetic, fractions, decimals, percentages, ratios, units, geometry, equations, patterns, time/money and tightly structured word problems. Each family is enabled only after validation; use exact rational arithmetic for fractions and avoid floating-point marking errors. Example: 3/4 + 2/5 = 15/20 + 8/20 = 23/20 = 1 3/20; use equal-sized wholes and a new independently answered problem.

For languages, build reviewed spelling, grammar, punctuation, parts-of-speech, tense, plural and diminutive rules with exception dictionaries. For Natural Sciences, Geography, History, Technology, EMS, Life Skills/Orientation and Creative Arts, match reviewed facts, definitions, processes and supported computations. Do not promise reliable marking of arbitrary essays, unseen comprehensions, historical interpretations, diagrams or open-ended work. Expand handwriting and complex notation only after independent tests.

## Roadmap

| Phase | Proposed deliverable                                                           |
| ----- | ------------------------------------------------------------------------------ |
| HH1   | Architecture audit, supported-type registry, CAPS skill mapping and interfaces |
| HH2   | Camera/crop, local OCR and confirmation UX                                     |
| HH3   | Bilingual mathematical parsing and ambiguity detection                         |
| HH4   | Exact solvers, verification and reviewed worked steps                          |
| HH5   | Mascot-guided visual teaching, hints and independent transfer                  |
| HH6   | English/Afrikaans language rule engines                                        |
| HH7   | Reviewed curriculum knowledge retrieval for other subjects                     |
| HH8   | Handwriting and complex notation research                                      |
| HH9   | Comprehensive accuracy, safety, privacy and device validation                  |
| HH10  | Learning evidence and parent-report integration                                |

Testing and privacy gates apply throughout, not just at HH9. Native OCR modules may require a custom Expo development build rather than Expo Go; assess before implementation. Build the pure engine and its tests independently first.

## Accuracy and release gates

Measure OCR/transcription accuracy, supported-question classification, solution correctness, teaching-template correctness, false confident answers, abstention and coverage separately. Test printed and handwritten examples, bilingual wording, ambiguous operators, missing units, blurry crops, unsupported topics and out-of-grade inputs. Use independently authored held-out cases; distinguish simulation from teacher review and consented learner outcomes. Do not ship a category with unresolved critical marking or unsafe confident-answer failures. Define numerical acceptance thresholds before tuning; obtain founder and qualified curriculum review before release.

## Cost, privacy and integration

No per-scan generative AI expenditure for the proposed local path. Development, native builds, hosting, model downloads, storage, periodic training and qualified reviews can still cost money. Minimise network requests and avoid permanent photo storage or transmission by default. Strip unnecessary metadata and avoid logging raw homework or identifying details. Assess POPIA children's information requirements and consent, retention, deletion and export procedures before any production collection. Never reuse children's photos for training by default.

Audit the existing implementation before changing it; preserve family isolation and the current educational evidence rules. See [existing Homework Helper strategy](../product-strategy/05-homework-helper.md), [teaching engine plan](teaching-engine-plan.md), and [Wraggies Learning Intelligence](wraggies-learning-intelligence.md). No live feature, database migration, API dependency or production deployment is authorized by this document alone.

## Companion research laboratory

[WVLL — Wraggies Virtual Learning Laboratory](wraggies-virtual-learning-laboratory.md) may later validate learned bilingual question classification and teaching recommendations. Synthetic learner answer trajectories do not substitute for independently validated OCR/notation data, and WHIE's exact solvers and verified content remain authoritative.
