# LE5 — Intelligent Academic Calendar and Personalised Study Planning

**Status:** Founder-approved product direction, 24 December 2026 (South African time).
**Approval provenance:** The founder explicitly approved the complete LE5 proposal and requested a GitHub commit: “Amazing. It’s approved. Please commit”. This records LE5.01–LE5.26, not a new FD number.
**Predecessors:** [LE1](LE1-complete-learner-journey.md), [LE2](LE2-intelligent-homepage-and-learning-invitations.md), [LE3](LE3-learning-and-practice-centre.md), [LE4](LE4-intelligent-exam-centre-and-practice-papers.md).
**Scope:** Grades 1–7, applicable CAPS subjects and configured HL/FAL, English/Afrikaans, native phone and responsive web. Product direction only. No implementation, final artwork, new educational thresholds/algorithms, hosted curriculum import, database migration, engine activation, expenditure, real-child use or release authorised.

## 1. Purpose and three layers

My Calendar connects actual school responsibilities with personalised learning and preparation. Keep three information layers distinct:

1. Verified South African academic calendar: academic year, official terms and holidays, default curriculum sequencing.
2. The child's actual school commitments: recorded assessments, confirmed or unknown scope, homework, projects, sport, events, classroom topic and family availability.
3. Individual educational evidence: independent understanding, unresolved difficulties, prerequisites, teaching journeys, retention and appropriate preparation.
   A calendar term is not the child's actual classroom topic, an assessment date does not establish understanding, and a suggested study activity is not a compulsory school obligation. Reuse the Educational Brain and single recommendation authority under FD-0064 / #38; no competing scheduler deciding educational needs. Existing calendar and planning services provide the constraints and presentation, not a second learning authority.

## 2. Child-facing calendar

Keep My Calendar directly reachable from the six-destination LE2 home. Integrate study planning rather than duplicate it in another primary destination. A simple coming-up list and week view show actual dated events distinctly from recommended activities, with subject, date, appropriate time and available confirmed scope. Child can see today's recommended study activity, enter an eligible LE3 learning or LE4 exam activity, tick homework/project completion under existing rules and choose ordinary permitted activities. Homework completion is not evidence of independent understanding. A free day or unavailable feature must not show a misleading compulsory activity or placeholder promise. Contextual mascot invitation remains voluntary; no game gate. Visual examples in the proposal are functional concepts, not final artwork.

## 3. Parent event management

Reuse Stage 31 calendar infrastructure and approved event types: tests, examinations, projects/assignments, homework, sport, school event and other commitments. Preserve short parent-entered titles (existing limit 60 characters), required date, optional time/duration and supported recurring events, family/child selection, structured subjects/topics, reminder preferences and completion. Provide privacy guidance against names, addresses, schools or unnecessary personal details in titles. Keep child entry structured; no new unrestricted child free text.
For tests/exams, let parents select applicable approved grade/subject/HL-FAL curriculum topics or indicate scope unknown. Label confirmed school scope separately from suggested curriculum-based revision. Do not invent a school date, scope, event or school-specific question prediction. Parents can edit/cancel an event or scope; affected recommendations recalculate while historical evidence and attempts remain intact. Reuse existing parent study availability, permitted controls and calendar permissions; the native parent-area design remains for LE8.

## 4. Personalised planning

Consider assessment urgency and confirmed scope, existing valid independent evidence and its uncertainty, available approved teaching and practice, outstanding difficulty and prerequisites, active journeys and retention checks, classroom learning, parent availability, other commitments, rest and learner choice. Prioritisation is balanced rather than a rigid queue or equal division of time. Safety, curriculum authorisation, content holds and stopping restrictions are non-negotiable; exam urgency never overrides them. Do not promise an intervention the currently authorised engine or content cannot deliver.
Preserve Stage 31/47 approved defaults and constraints until separately reviewed: Monday–Thursday, 20 minutes default; parent-configured session availability/length (existing 10–25 minute range), at most three weeks before a test, busy days respected, shared days for nearby tests, parent-only explicit skip control, book revision when no eligible app questions. A child declining or missing a suggested session is not a parent skip or penalty. Preserve existing readiness-check eligibility and dress-rehearsal timing rather than invent new numerical thresholds. Day-of-test light warm-up or nothing. Use LE4's supported versus independent assessment separation and honest coverage fallback. Preserve #51 restrictions, approved evidence rules and retention schedules.
The illustrative minute-allocation calculator shown in the proposal was a concept only: its weights, minutes and scenarios are not an approved educational algorithm, thresholds, or evidence that such a strategy improves learning. Reconcile allocation policy with scientific evidence and existing safeguards before implementing.

## 5. Replanning and changing circumstances

- Missed sessions: rearrange remaining feasible activities without punishment, doubled workload, backlogs or guilt; preserve parent control.
- Sufficient independent understanding: avoid unnecessary repetition; use appropriate revision/transfer where eligible.
- Continuing difficulty: consider approved teaching or further investigation, not automatic diagnosis or repeated unsuccessful cycles.
- Date/scope changes, cancellation or newly overlapping assessments: recompute affected future plan with current constraints, preserve completed work, evidence and unrelated activities.
- Retention due, active teaching, classroom changes: balance under FD-0064 and #38; no interruption of active assessment or unnecessary lesson interruption; no forced resume or indefinitely blocking classroom learning because checks are overdue.
- Insufficient time, incomplete content or unavailable teaching: tell parent accurately, offer feasible alternatives (including approved book revision), do not compress all work or fabricate readiness.
  Plan generation and replanning must be consistent across platforms and avoid duplicate launches, stale activity references or counting completion as mastery. A proposed plan is not a mandate.

## 6. Classroom topic and academic progression

Reuse the per-subject “What I'm doing in class” selector and return-to-automatic choice. FD-0064's second refinement governs: official term is a default recommendation, not a hard restriction; approved topics from any term in the child's grade are selectable. Explicit classroom selection leads even when term differs; term change must not override it. Do not label a learner ahead/behind for different school sequencing. Keep official grade/term tags and curriculum/content/evidence eligibility intact. Preserve unresolved difficulties, journeys, prerequisites and retention across terms. Do not activate unverified cross-topic prerequisite relationships.
Verify official academic calendars and current curriculum/ATP placement through the CRA/calendar workstream (#20, CAR1 CUR-05/CAL-08). Replace inaccurate calendar-quarter approximation only through separately authorised implementation; LE5 does not authorise a hosted import or migration. The time-sensitive 2027 calendar verification and local rehearsal remain a separate bounded track. Do not assume every school follows identical dates or sequencing.

## 7. Parent-confirmed annual grade progression

At the appropriate new academic year, offer the parent a simple confirmation of the child's proposed next grade, with alternative applicable grade selection or defer. Never automatically promote a learner; no grade change on mere calendar transition, notification, child action or inferred mastery. Preserve prior grade evidence and unresolved difficulties, with versioned curriculum mapping and authorised earlier-grade support as appropriate. Reconcile exceptional situations (repeating a grade, changing school sequence, delayed confirmation and transition beyond supported Grade 7) before implementation; no unsupported Grade 8 content implied. Changes must be parent-authenticated, family-scoped, durable and idempotent. This is product direction, not a hosted data mutation.

## 8. Holidays and rest

No compulsory daily mission or learning invitation during verified school holidays. Voluntary revision, learning, optional parent-arranged learning and Wraggies World remain accessible subject to existing safeguards. No penalties, streak losses, coerced activity or accumulated compulsory workload. Retention checks and unresolved difficulties remain recorded; do not silently mark missed checks successful, erase evidence or change approved retention windows. The precise holiday handling of outstanding checks remains governed by existing rules and separate reviewed educational specification. Welcome learners back without guilt.

## 9. Reminders and parent experience

Reuse approved Stage 31/47 in-app reminders, Ready for Friday?, Help tonight and notification preferences, quiet hours, parent opt-in for child notifications and rate limits. Relevant notifications can concern upcoming assessments, homework/project deadlines, eligible study activity, pending written marking, preparation constraints and academic-year confirmation; holiday notice is optional. New reminder types/delivery details require bounded review and approval, not a change to existing quiet hours or a new paid service. No paid email/push procurement, pressure, shaming, scores or identifying details on lock screens. Deduplicate reminders and respect cancellation, preference changes, withdrawal and time zones.
Parents see grounded upcoming assessments, scope status, recommended activities and reason, available study time, readiness evidence/uncertainty and feasible next steps. Readiness remains parent-facing, not a child rating; reconcile legacy readiness/mastery logic with independent evidence, no new thresholds. Parent-only Help tonight and memo answers never reach child clients. No guarantee of exam results or school-mark improvement. LE8 will refine the overall parent experience.

## 10. Privacy, accessibility and platform parity

Minimise calendar information, particularly child routines and times: no school name/address or location required, no collection of precise location, no unnecessary identifiers, short parent titles with guidance, structured topics. All reads/writes, notifications and exported data family-scoped; child access limited to approved actions and own data. Include calendar/study data in data inventory, applicable consent, export/delete/withdrawal and reviewed retention policy. No new external school/calendar connectors, personal-device calendar permission, document upload or timetable extraction authorised. Any such capability requires separate privacy and technical approval.
Reviewed bilingual language, grade-appropriate interface (Foundation Phase visual guidance and approved teaching read-aloud requirement), accessible controls, responsive website and equivalent mobile functionality; same authoritative records and decisions. No final artwork approved.

## 11. Founder-approved decision register

| ID     | Approved product direction                                                                |
| ------ | ----------------------------------------------------------------------------------------- |
| LE5.01 | Retain My Calendar as a core Wraggies destination.                                        |
| LE5.02 | Integrate study planning into My Calendar.                                                |
| LE5.03 | Use verified South African academic calendars.                                            |
| LE5.04 | Distinguish official school terms, classroom learning and individual learning needs.      |
| LE5.05 | Support tests, examinations, homework, projects, sport and school events.                 |
| LE5.06 | Make parent calendar management simple and efficient.                                     |
| LE5.07 | Support structured assessment scope selection.                                            |
| LE5.08 | Distinguish confirmed school scope from suggested curriculum coverage.                    |
| LE5.09 | Generate personalised preparation plans through the shared Educational Brain.             |
| LE5.10 | Respect available study time and family commitments.                                      |
| LE5.11 | Balance preparation across multiple subjects and assessments.                             |
| LE5.12 | Adapt plans as educational evidence changes.                                              |
| LE5.13 | Reorganise missed sessions without punishment or excessive workload.                      |
| LE5.14 | Preserve parent and learner control over appropriate classroom topic choices.             |
| LE5.15 | Carry unresolved difficulties and retention obligations across terms.                     |
| LE5.16 | Require parent confirmation of annual grade progression.                                  |
| LE5.17 | Preserve historical educational evidence when grades change.                              |
| LE5.18 | Maintain voluntary holiday learning and appropriate rest.                                 |
| LE5.19 | Integrate examination readiness and practice papers from LE4.                             |
| LE5.20 | Provide useful, configurable and non-intrusive reminders.                                 |
| LE5.21 | Provide evidence-accurate preparation information to parents.                             |
| LE5.22 | Communicate insufficient preparation time or unavailable coverage honestly.               |
| LE5.23 | Protect children's calendar data through minimisation and family isolation.               |
| LE5.24 | Ensure bilingual, age-appropriate and equivalent mobile and website functionality.        |
| LE5.25 | Preserve existing educational safeguards and use one recommendation authority.            |
| LE5.26 | Verify calendar accuracy, adaptive planning and educational effectiveness before release. |

## 12. Proposed downstream acceptance checks (not passed or implementation-approved)

| AC       | Verification                                                                                                                                                                                                                                             |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LE5-AC01 | Verified official calendar source/version and actual term boundaries, weekends/holidays/year transitions; distinct default curriculum term, explicit classroom selection and individual needs.                                                           |
| LE5-AC02 | Parent event creation/edit/cancel/recurrence, applicable subject/HL-FAL scope selection, confirmed versus unknown scope, child-safe view and completion permissions, multiple children.                                                                  |
| LE5-AC03 | Single authoritative planner (#38), same evidence/eligibility across entry surfaces; preserve active work, independent evidence, holds, blocked/unavailable activities and stopping rules.                                                               |
| LE5-AC04 | Overlapping/late exams, availability, busy days, missed sessions, date/scope change, sufficient understanding and insufficient coverage/time; feasible workload within approved settings, no penalties or accumulated compulsory sessions.               |
| LE5-AC05 | Classroom topic differs from term, different pacing per subject, term transition and return to automatic; preserve authorised grade tags, difficulties, active journeys and retention; no ahead/behind inference.                                        |
| LE5-AC06 | Parent-confirmed grade change, defer/alternative grade, retry/idempotence, Grade 7 boundary, historical evidence and approved earlier-grade support; no automatic grade mutation.                                                                        |
| LE5-AC07 | Holiday and return-after-absence scenarios; no compulsory mission or penalty, voluntary destinations remain accessible, retention/evidence preserved, safe rest.                                                                                         |
| LE5-AC08 | Stage 31/47 and LE4 preparation integration, independent test validity, eligible readiness/dress rehearsal, reviewed parent-facing uncertainty, no speed evidence, no answer exposure.                                                                   |
| LE5-AC09 | Reminder preferences, quiet hours, child opt-in, deduplication, cancellation/withdrawal and privacy-safe notifications; no new paid service or pressure.                                                                                                 |
| LE5-AC10 | Family and child isolation including cross-family attack tests, data minimisation, export/delete, consent and retention review; no school/location collection or unauthorised connector.                                                                 |
| LE5-AC11 | Bilingual age-appropriate mobile/web parity, safe resume/replan and responsive/accessibility/device review, no misleading placeholders or duplicated recommendation engines.                                                                             |
| LE5-AC12 | Independent educational review and eventual separately authorised validation of calendar usability, preparation quality, workload, independent learning/retention and school outcomes; simulations/software correctness do not prove educational impact. |

## 13. Existing work and handover

Reconcile CAR1 (#60/PR #62 and independent review #42), especially CAL-01–10, CUR-05, EDI-27, ASM-11/12/28, EXP-18/19/20, NAV and security/privacy records; reuse Stage 31 calendar/planner and Stage 47 readiness/Help tonight/reminder mechanisms. Reconcile CRA curriculum/academic-calendar work (#20), FD-0064 and single topic planner #38, LE2 invitations, LE3 teaching/practice and LE4 assessments. Do not duplicate issues or replace reviewed infrastructure unnecessarily. Preserve #51 blockers, frozen rules, engine restrictions and content holds. Existing Stage 31/47 defaults and timing/assessment rules remain authoritative until separately reviewed. Map LE5 requirements and acceptance checks to stable CAR IDs and the forthcoming Educational Constitution, Master Educational Implementation Plan and Educational Verification Register. Claude bounded engineering after clearance; Astra approved visual design; ChatGPT independent review; founder product/commercial decisions. Specialist AI review and human teacher verification must remain distinct; no teacher recruitment/spending authorised by this milestone.
This is documentation only; no application, database, hosting, engine, production, spending, real-child use or release changes.
Next planning milestone: LE6 — Intelligent Homework Helper.
