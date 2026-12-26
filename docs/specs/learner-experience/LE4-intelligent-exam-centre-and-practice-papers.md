# LE4 — Intelligent Exam Centre and Practice Paper System

**Status:** Founder-approved product direction, 24 December 2026 (South African time).
**Approval provenance:** The founder explicitly approved LE4.01–LE4.26 and requested a GitHub commit before reviewing Claude's response: “It’s approved. Please commit and wait. Claude has a response”. No new FD number assigned.
**Predecessors:** [LE1 — Complete Learner Journey](LE1-complete-learner-journey.md), [LE2 — Intelligent Homepage and Learning Invitations](LE2-intelligent-homepage-and-learning-invitations.md), [LE3 — Learning and Practice Centre](LE3-learning-and-practice-centre.md).
**Scope:** Grades 1–7; applicable CAPS subjects, configured HL/FAL, English/Afrikaans; mobile and responsive website. Product direction only. No application implementation, artwork, new thresholds, extended paper lengths, content imports, engine activation, expenditure, real-child participation or release authorised.

## Purpose

Help children prepare for actual school assessments, discover gaps, receive appropriate teaching and demonstrate independent improvement before their school assessments. The Exam Centre is not a static paper repository, a prediction of actual school questions or a guarantee of improved school marks. Its educational and commercial value must be validated.

## Five functions and entry routes

- Topic Practice: focused, supported revision and teaching.
- Subject Practice Papers: mixed selected-topic revision; support permitted only in explicitly labelled supported mode. Existing independent practice tests remain independent.
- Mock Examinations: realistic school-style independent assessments with approved blueprint, marks and memo.
- My Exam Preparation: personalised study and preparation for a recorded event, linked to Calendar and Brain; LE5 will specify planning details.
- Review My Mistakes: evidence-accurate question/topic results and approved teaching/follow-up.
  Learners can prepare for a recorded upcoming assessment, choose a subject and topics without a calendar event, or undertake term-end revision. The mascot may invite preparation when grounded in real availability and evidence. Recorded dates and confirmed scope are distinct from curriculum-based suggested coverage. No invented date, scope or paper predictions. Six core homepage destinations remain accessible.

## Assessment purpose and evidence boundaries

| Activity                                                                                                                                                                                                                                                                                                                                                                           | Purpose                                         | Assistance                                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------- |
| Topic revision                                                                                                                                                                                                                                                                                                                                                                     | Improve understanding                           | Supported as appropriate                                      |
| Supported subject practice paper                                                                                                                                                                                                                                                                                                                                                   | Mixed revision                                  | Explicitly labelled support                                   |
| Where are we? readiness check                                                                                                                                                                                                                                                                                                                                                      | Establish current understanding for preparation | Independent, no child-facing score under existing Stage 47    |
| Practice test / dress rehearsal / mock                                                                                                                                                                                                                                                                                                                                             | School-style independent assessment             | No instructional hints or correctness feedback during sitting |
| Review                                                                                                                                                                                                                                                                                                                                                                             | Explain errors and teach                        | Supported; not independent evidence                           |
| Follow-up                                                                                                                                                                                                                                                                                                                                                                          | Verify independent improvement                  | Fresh questions, approved evidence rules                      |
| Do not reclassify supported work as independent, completion as mastery, or a single score/wrong answer as a diagnosis. Existing diagnostic, marking, retention and transfer rules are authoritative. Exam results may prompt investigation but do not replace frozen evidence rules. Readiness labels are parent-facing under Stage 47, not pressure or comparisons for the child. |

## Examination Intelligence Library and blueprint contract

Extend existing question-bank, curriculum and exam blueprint infrastructure rather than create another content/assessment system. Reuse Stage 31 and data/exams/blueprints.json (draft pending educator review), Stage 46 written answers, Stage 47 readiness and Stage 48 approved portions. Analyse legitimate South African exemplar papers, provincial papers, CAPS/ATP assessment requirements and memoranda for style, coverage and cognitive demand. Use original questions; preserve source provenance, applicable licences and copyright. Do not imply access to actual school exam questions.

A reviewed blueprint records applicable grade, subject, HL/FAL and language, curriculum/academic-year version, assessment type, confirmed or suggested topic scope, question formats, cognitive demand distribution, marks per section/item, time basis (official vs suggested), coverage, diversity and memo/rubric. Each question is linked to applicable objectives, difficulty/demand, marking points, accepted alternatives, content version/status, independent-assessment eligibility and validated difficulty patterns where available. Do not invent universal distributions or grade-specific numeric rules; source and teacher review are required. The existing 20-question practice-test limit remains until separately approved changes. Any illustrative 50-mark or duration examples in the proposal are not official allocations or new limits.

Generate fresh papers using sufficiently deep reviewed eligible content, versioned assembly rules and reproducible paper/marking provenance. Avoid excessive repetition and answer exposure. Retakes use new questions and preserve every attempt. If coverage, question diversity or marking validity is insufficient, report omissions/limitations to parents and label partial revision accurately; do not issue a misleading full mock or silently substitute out-of-scope content. If no eligible questions exist, no paper is generated. Comparability requires sufficiently similar scope, demand, marks and marking/independence conditions; no artificial easier subsequent papers to manufacture improvement. Existing content holds, supersession, authorisation and marking locks apply on both platforms.

## Preparation journey

Example: parent records a Grade 6 maths exam and topics two weeks away. Offer Stage 47 “Where are we?” check under existing eligibility; use valid prior evidence and investigate gaps; teach or revise relevant concepts; mixed practice; fresh independent dress rehearsal under approved timing; review remaining gaps; optional light revision and rest. No compulsory sequence, repetition of already-established learning, or pressure. Preserve active sittings, unresolved difficulties, retention obligations, safe stopping and choice. Reuse #38 shared topic planner and Stage 31/47 scheduling; LE5 will detail coordination. Do not introduce new readiness thresholds, timing rules or parent notifications. Current Stage 31/47 decisions (including plan length, existing test cap, gentle clock and readiness/dress-rehearsal scheduling) remain authoritative pending explicit reconciliation. Unknown scope must be presented as suggested, never confirmed.

## Exam delivery

Realistic but age-appropriate presentation: question/section numbers, marks, instructions, navigation between questions, review flags, save/resume and submission confirmation where supported by the eventual reviewed design. Preserve assessment validity across pauses, edits, reconnects and device changes. Mascot can greet/encourage before and after, but during independent work must not provide hints, answer-dependent gestures/facial feedback, reveals or worked examples. Accessibility support must not cue answers; distinguish valid accommodations from instructional support. Maintain approved gentle clock that never ends the test. Speed is never evidence (FD-0031). Duration display is subject to reconciling the existing Stage 31 display rule with FD-0031; do not add response-time data or use timing in assessment, readiness or learning decisions. No strict timer is authorised here.

## Subject-specific formats and marking

Maths: calculations, reasoning, diagrams and working; languages: comprehension, visual literacy, grammar, written responses; sciences: diagrams, investigations, explanation/application; social sciences: maps, source analysis and reasoning; technology and other applicable subjects: their own valid tasks. Oral, practical, project and creative performance assessments cannot all be validly reduced to auto-marked digital papers. Support only reviewed formats; separate human evaluation may be needed. No claim of comprehensive assessment coverage if the format is unavailable.
Reuse approved Grades 6–7 written-answer marking: deterministic server marking when reliable accepted answers exist, parent marking for applicable longer/on-paper responses with clear memo and rubric; pending marks clearly identified, not wrong/zero or final until reviewed. Parent-only memo and marking controls, family scope, no answer keys to learner clients. No AI marking. Preserve accepted alternatives and approved decimal rules. Grades 4–5 written-answer expansion remains paused until separate founder decision; LE4 does not lift it. Mark allocation and partial credit must be consistent with reviewed rubric; no unreviewed model-based scoring.

## Results and intervention

Report actual marks and topic breakdown with coverage and pending/unmarked status; no inflated score, comparison across non-comparable papers or false readiness label. Topic/question errors are signals for investigation, not sufficient evidence of a misconception or its cause. Examples: low fractions marks may reflect equivalent fractions, multiplication prerequisite, language comprehension, numerator/denominator confusion, isolated slip or unanswered items. Use existing evidence and appropriate follow-up under authorised engine rules. Teach using reviewed available methods, verify independently on fresh questions, preserve later retention/transfer. Do not promise an unavailable intervention. Maintain separation between supported correction and independent improvement, respect #51 and engine restrictions.
Parent reporting: show comparable independent results, topic coverage, what has actually been worked on, relevant next steps, and uncertainty where evidence is thin. Reuse Stage 47 readiness, “Help tonight” (parent-only answers) and existing reports; reconcile old readiness/mastery logic with independent evidence requirements through authorised review. Avoid pressure, competition and overclaiming. Optional actual school marks could support future educational validation only after separate privacy, consent, design and authorisation; self-reported marks are not proof of causal effect.

## Grade, language, accessibility and platform adaptation

Grades 1–3: short developmentally appropriate activities, parent-guided revision, clear visual/accessible instructions rather than unnecessary formal exams. Grades 4–6: structured practice and increasing independence. Grade 7: more formal assessment experience and detailed analysis, within approved rules. Preserve mandatory Foundation Phase teaching read-aloud (FD-0026); assessment audio/accommodations require review to avoid cueing and preserve construct validity. Bilingual reviewed wording, correct HL/FAL eligibility, accessible UI and equivalent educational functionality on web and phone. No final artwork approved; use approved premium visual standard.

## Founder-approved decision register

| ID     | Approved product direction                                                                            |
| ------ | ----------------------------------------------------------------------------------------------------- |
| LE4.01 | Retain the Exam Centre as a core Wraggies destination.                                                |
| LE4.02 | Support topic revision, subject practice papers and realistic mock examinations.                      |
| LE4.03 | Connect exam preparation to the Educational Brain.                                                    |
| LE4.04 | Construct papers using reviewed curriculum-aligned blueprints.                                        |
| LE4.05 | Analyse legitimate South African examination resources to establish appropriate assessment standards. |
| LE4.06 | Create original, realistic examination questions.                                                     |
| LE4.07 | Use appropriate subject-specific question formats and cognitive difficulty.                           |
| LE4.08 | Provide accurate mark allocations and marking memoranda.                                              |
| LE4.09 | Construct fresh, sufficiently comparable examination papers.                                          |
| LE4.10 | Clearly distinguish supported revision from independent assessment.                                   |
| LE4.11 | Integrate recorded school assessment dates and scopes.                                                |
| LE4.12 | Preserve voluntary preparation without a recorded examination.                                        |
| LE4.13 | Adapt preparation plans according to valid educational evidence.                                      |
| LE4.14 | Analyse examination results at topic and question level.                                              |
| LE4.15 | Investigate underlying difficulties rather than diagnosing from scores alone.                         |
| LE4.16 | Connect post-assessment interventions to Intelligent Teaching.                                        |
| LE4.17 | Verify independent improvement using fresh questions.                                                 |
| LE4.18 | Preserve deterministic marking and approved human-marking requirements.                               |
| LE4.19 | Protect independent assessments from hints and answer exposure.                                       |
| LE4.20 | Never use response speed as evidence of understanding.                                                |
| LE4.21 | Provide meaningful, evidence-accurate parent reporting.                                               |
| LE4.22 | Adapt examination experiences to developmental and subject-specific needs.                            |
| LE4.23 | Clearly identify insufficient assessment coverage and unavailable features.                           |
| LE4.24 | Establish teacher review and independent examination quality verification.                            |
| LE4.25 | Evaluate whether Wraggies preparation translates into genuine school performance improvement.         |
| LE4.26 | Preserve existing safeguards, frozen rules, bilingual delivery and platform parity.                   |

## Proposed downstream acceptance checks (not passed or implementation-approved)

| AC       | Verification                                                                                                                                                                                                                                         |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LE4-AC01 | Grade/subject/HL-FAL eligibility, approved curriculum/version, actual versus suggested scope, five functions and preparation without a calendar event; age-appropriate entry and direct navigation.                                                  |
| LE4-AC02 | Blueprint sources, question-format distribution, cognitive demand, section/total marks, exact memo and duration basis independently/educator reviewed; no unsupported numeric claims.                                                                |
| LE4-AC03 | Paper assembly tests verify approved eligible content only, no held/superseded or out-of-scope items, existing question cap, correct coverage and truthful shortage/no-paper fallback.                                                               |
| LE4-AC04 | Retakes preserve immutable attempt/blueprint/memo provenance and fresh questions; compare sufficiently comparable papers, disclose limitations and avoid artificial uplift.                                                                          |
| LE4-AC05 | Independent sittings cannot expose answers, hints or answer-dependent mascot/visual/audio cues; review, supported practice and independent evidence remain separate; no speed-based conclusions.                                                     |
| LE4-AC06 | Server marking, accepted variants, rubric partial credit, pending human marks, parent-only memo and family isolation; no AI marking and no client answer keys.                                                                                       |
| LE4-AC07 | Saved progress, safe navigation, submission, retry/resume and cross-platform consistency; gentle clock cannot end tests.                                                                                                                             |
| LE4-AC08 | Calendar and readiness scenarios (known/unknown scope, late or overlapping exam, existing evidence, insufficient coverage, pause/stop); reuse #38 and Stage 31/47 without overriding approved safeguards.                                            |
| LE4-AC09 | Post-paper results distinguish observations from inferred cause, offer only eligible teaching, verify fresh independent learning under existing rules, preserve retention/transfer and stop safeguards.                                              |
| LE4-AC10 | Parent reports accurately display marks, pending status, coverage and uncertainty, compare only appropriate evidence; no child readiness rating, misleading guarantee, pressure or privacy exposure.                                                 |
| LE4-AC11 | Bilingual, accessible, developmentally appropriate web/mobile delivery; device review and teacher review of question formats, blueprints, rubrics, readiness and accommodations.                                                                     |
| LE4-AC12 | Educational evaluation protocol with pre-specified outcomes, baseline/comparable assessments, independent learning/retention/transfer and later school outcomes, consent/privacy and separate authorisation; no real-child data collection approved. |

## Dependencies and handover

Reconcile CAR1 (#60/PR #62, review #42), especially ASM-05–08, ASM-11/12/28/29, CAL-01/04–06, EXP-18/19, SEC-03, relevant content/marking/security and curriculum items; Stage 31/46/47/48 and existing routes/blueprints; #38 single planner; #51 release blockers, frozen rules and scientific consolidation (#52). Existing web practice tests and written answers are a reuse opportunity; mobile parity and an actual working Exam Centre entry remain gaps per CAR1. Existing blueprint status is draft; do not promote it through product approval. Teacher and bilingual review, coverage analysis, assessment integrity and platform tests precede release. No duplicate engine, issue or content infrastructure. Resolve conflicts explicitly (including supported paper mode vs existing no-hints tests, timing data, paused Grades 4–5 written answers, and approved readiness rules).
Claude implements bounded assignments only after reconciliation and separate approval; Astra provides reviewed visual design; ChatGPT independent product/educational/technical review; founder decisions and device approval. Trace to Educational Constitution, Master Educational Implementation Plan and Educational Verification Register. No application, database, hosting, engine, production, spending, real-child use or release changes under this documentation task.
Next planning milestone: LE5 — Intelligent Academic Calendar and Personalised Study Planning. Paused at founder request pending review of Claude's response.
