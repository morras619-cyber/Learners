# LE8 — Intelligent Parent Experience and Educational Value

**Status:** Founder-approved product direction, 24 December 2026 (South African time).
**Approval provenance:** Following the initial 34-requirement LE8 proposal, the founder explicitly identified the existing dashboard's excessive text and requested smarter visual communication: “Our current parent dashboard has a lot of text and truly overwhelms the parents. We should really be smart about this one. A graph is very important to show how a kid improves etc. But we should also be able to clearly communicate with a parent as to where the kid is standing, what he has learned etc”. The revised proposal added LE8.35–LE8.44 and established a visual-first dashboard, subject and time filters, visual learning-status distribution, expandable concept records, comparable before/after teaching observations and three short messages. The founder approved the complete revised plan: “I agree. Now it’s approved. Ensure we update the corrections we just added and then commit the full plan”. This document integrates all 44 requirements; the revised visual-first direction governs over the original text-heavy dashboard concepts. LE8 IDs are not new FD numbers.
**Predecessors:** [LE1](LE1-complete-learner-journey.md), [LE2](LE2-intelligent-homepage-and-learning-invitations.md), [LE3](LE3-learning-and-practice-centre.md), [LE4](LE4-intelligent-exam-centre-and-practice-papers.md), [LE5](LE5-intelligent-academic-calendar-and-study-planning.md), [LE6](LE6-intelligent-homework-helper.md), [LE7](LE7-wraggies-world-educational-games-and-motivation.md).
**Scope:** Parent experience for CAPS Grades 1–7, English and Afrikaans, native phone/tablet and responsive website, shared authoritative backend. Product direction only; no implementation, final artwork, new evidence thresholds, new data collection, payment provider, subscription price, hosting changes, expenditure, engine activation, real-family use or production release authorised.

## 1. Purpose and communication standard

Parents need to know (1) what their child is learning, (2) where help is needed, (3) what Wraggies is actually doing, (4) whether the child is improving independently and retaining/applying learning, and (5) whether/how the parent needs to help. Children should enjoy returning voluntarily; parents should have accurate, convenient and meaningful reasons to renew, not persuasive but unsupported claims of effectiveness.
**Permanent LE8 design standard: complex educational intelligence underneath; simple, meaningful communication on the surface.** The founder specifically rejects overwhelming, text-heavy dashboards. Prioritise graphs, clear indicators, named concepts and concise actionable language; move lengthy explanations and evidence records into optional drill-downs. Adult-oriented, professional visual identity consistent with approved Wraggies branding, not the learner gaming environment. Do not hide uncertainty or material parent actions to reduce text.

## 2. One application, secure Parent Centre

Complete native Parent Centre plus responsive website using the same account, family records, Educational Brain and server-side report logic. Parent authentication and learner PIN access are distinct. Parents on shared devices must securely re-authenticate before returning to the Parent Centre; child PINs/tokens must never open parent pages, reports, memoranda, settings or billing. Separate-device linking remains supported. Keep account/session tokens appropriately isolated; no parent data in child caches or bundle. Reuse existing backend/authentication and [native handover](../../mobile/integration/14-native-app-handover.md). Native auth mechanism (D2), email provider (D1) and native push (D3) remain separate security, cost and privacy decisions; do not select/install a provider here. Website is not the permanent sole parent interface. Actual parent parity remains to be verified.

## 3. Visual-first parent homepage (revised authoritative direction)

Design target: a parent should understand their child's educational position in approximately 15–30 seconds; this is a proposed usability target to be validated, not an established result or requirement to rush parents. Minimal scroll and text, clear visual hierarchy and obvious child switcher. Proposed responsive composition:

- Child identity, grade and current reporting context; switch between authorised children without combining records.
- Primary learning-improvement graph, prominently placed. Subject and reporting-period selectors (week/month/term), recent comparable independent assessment and change in percentage points only when valid. If no comparable evidence, show honest empty/insufficient-evidence state rather than invent a trend. Show dates, sample/scope and definition through concise labels and optional details.
- Compact learning overview: counts of skills demonstrated independently, developing, needing supported investigation/attention, and insufficient evidence. Status grouping must use reviewed authoritative evidence and a clearly defined denominator; no overlap, double counting, unsupported inferences or hidden unassessed areas.
- At-a-glance named concepts: what the child can do alone, what is developing, and Wraggies' recommended focus, with retention status where established. Provide a short indication of what the parent needs to do, including “No additional assistance is needed from you at this stage” only when supported.
- Relevant upcoming assessment or parent action when applicable; avoid irrelevant cards, duplicated text and empty placeholders. Do not crowd out a genuinely urgent authorised parent action.
- Clear routes to subject progress, exam results, school calendar, homework insights, weekly/monthly reports and family/account settings. Illustrative compact navigation: Overview, Progress, Calendar, More; final navigation and layout require design/usability review.
  Do not make XP, stars, time spent or total questions the primary headline. These are optional activity context, not educational outcomes. The original and revised dashboard mockups are illustrative product concepts, not approved final artwork or code. Revised graph-first hierarchy takes precedence over the original written report-heavy presentation.

## 4. Progressive disclosure and communication

Layer 1 — **At a glance:** primary graph, concise status indicators, selected concept highlights, three short messages and relevant action.
Layer 2 — **Explore:** subject overview, period filters, expandable learning records, relevant exam and homework details.
Layer 3 — **Investigate:** evidence provenance, assessment history and teaching journey, reports, supported/independent distinction, uncertainty and review details.
Permanent concise message pattern:

1. **What improved:** one meaningful evidence-supported change or honest statement that improvement cannot yet be established.
2. **What we're doing:** actual delivered support or a clearly labelled planned/recommended next step, with concise named concept.
3. **What you can do:** appropriate optional guidance or authorised parent action, or explicitly no additional help currently needed where valid.
   Do not require parents to read lengthy narratives to understand these three points. Additional detail remains available, not automatically expanded. Use plain bilingual educational language, meaningful icons with text (not colour alone), accessible contrast, scalable text, keyboard/touch/screen-reader access and non-graph alternatives. Parent comprehension and accessibility must be tested across both languages and devices.

## 5. Visual subject overview and concept records

Show all applicable configured subjects using compact labelled status distributions, e.g. stacked horizontal bars and counts of independent, developing, needs support and insufficient evidence. Display a clearly defined scope and counts; legend and accessible text alternative. Grey/unknown areas are not deficiencies. A learning-status distribution is not a subject mark or percentage of the CAPS curriculum mastered. Separate topic/skill coverage, participation, and demonstrated understanding. No fabricated universal mastery score or aggregation of incomparable skills.
Use the authoritative Brain's existing states and evidence (not enough evidence, Getting it, Can do it alone, Remembers it; Can use it only if verified and separately authorised). Visual summaries are presentation groups, not new educational states/thresholds. Preserve distinctions among assisted success, sufficient independent evidence, later retention, and transfer. Where support/investigation needs and independence overlap, specify a non-overlapping reviewed presentation mapping or show them separately; do not infer weakness from missing evidence or a single error.
Parents can choose subject and week/month/term and tap named concepts to expand concise evidence records: status, what has been demonstrated, assistance used, relevant observation/date/scope, current uncertainty, actual intervention and eligible follow-up. Filters must genuinely update the applicable graph and records, not display unrelated figures; upcoming family events may remain separately scoped. No arbitrary extrapolation from a demo. All historical versions/grades/terms and relevant independent evidence preserved; LE5 parent-confirmed progression applies.

## 6. Educational improvement graphs and before/after teaching

Graph valid independent assessment results over actual dates or clearly labelled reporting periods. Only connect/compare points that satisfy a reviewed comparability contract (same intended construct/scope, question difficulty and format, marking, assistance and independent conditions, relevant grade/curriculum version, freshness and sufficient evidence). Keep denominators and marks available. Show absolute percentage-point change, not relative percent mislabelled as points; chart scale and gaps honest, no artificially monotonic upward trend, imputed scores, easier follow-up tasks, selective omission, repeated familiar items or assisted answers treated as independent. Where insufficient, incompatible or absent evidence, show that explicitly and present individual results without implying a valid trend. Declines and fluctuations must be reported respectfully. No speed/time as mastery, readiness, diagnosis or recommendation evidence (FD-0031).
Provide a compact learning-breakthrough/before-after teaching view only for valid paired observations: independent starting evidence, actual authorised teaching delivered, fresh comparable independent follow-up, and later retention status (pending/observed as supported). Include raw marks and the denominator; e.g. fictional 2/8 before and 7/8 after, retention pending. The examples of 45% to 80%, dashboard graphs and skill counts in LE8 are fictional, not measured outcomes, production scoring, grade mapping or numerical thresholds. A single before-after change is an observation, not proof that Wraggies caused it or that the child mastered an entire subject. Prefer honest uncertainty over decorative improvement.
Show teaching history by progressive disclosure: investigated difficulty → underlying skill investigated → actual intervention delivered → supported practice → eligible independent verification → retention/transfer where established. Distinguish recommendation, start, completed activity and verified outcome. Do not claim that teaching happened if unavailable or merely recommended. Show sufficient evidence, provenance and review status; no unsupported diagnosis or promised future teaching.

## 7. Optional school results

Parents may eventually record actual school marks voluntarily, separately labelled parent-reported (not independently verified), with applicable subject, assessment scope/date and marks/denominator. School results and Wraggies practice results are separate series; differences in scope, difficulty, marking and conditions must not be hidden. Do not combine them into a universal improvement score, treat them as independent Wraggies evidence or attribute changes causally to Wraggies. Optional additional data requires separate privacy, legal and implementation approval; no school report upload or school integration authorised. No mark entry is required for onboarding or learning.

## 8. Weekly and monthly educational reports

Reuse Stage 49 weekly dashboard report (always accessible independent of notification preferences; past weeks available) and optional Sunday report notification, initially off, with no child data in notification. Use the visual-first communication standard and compact sections: what went well, what needs attention, what Wraggies actually did/will recommend, optional parent guidance and relevant upcoming assessment. Meaningful named concepts and verified observations, not generic praise. Insufficient activity/evidence is not failure; say what is unknown. Keep supported work and independent learning separate, with details on demand. Activity counts/time are context only.
Provide consolidated monthly educational summaries as new product direction: comparable trends, important developments across subjects, unresolved difficulties, retention/transfer where authorised and appropriate next steps. Reuse same server records and aggregation, not a second reporting/educational engine. No new aggregation threshold, paid notification or unreviewed AI-generated message. Every message uses reviewed bilingual wording and actual evidence; unavailable reports honestly identified until implementation/verification.

## 9. Exam readiness, calendar and study planning

Integrate existing Stage 47 Ready for Friday? and Help tonight, Stage 31 calendar/plan, LE4 exam centre and LE5 study intelligence. Show recorded assessment date, confirmed vs unknown scope, reviewed topic-specific readiness or uncertainty, relevant preparation plan and comparable practice results when available. Legacy readiness thresholds must be reconciled with authoritative independent evidence and frozen assessment rules before use; no new numerical thresholds or implied full exam readiness from a single paper. Readiness ratings and answer/memo material remain parent-only. No guaranteed examination result.
Enable authorised parent controls for events, scope, classroom topic, study availability, reminders, eligible plan changes, homework/project completion and annual parent-confirmed grade progression. Respect LE5 defaults, voluntary learner choice, holidays/rest, no punishment for missed sessions and no automatic grade changes. Pending written answers are marked only through approved human parent rubric/memo flow; no AI marking or answer leakage. Duration only where consistent with FD-0031.

## 10. Parent messages, escalation and practical assistance

Ordinary mistakes need no alarming parent notification. Sufficient valid evidence of difficulty may justify investigation, eligible teaching, or appropriate further support. Persistent uncertainty must be communicated honestly; no diagnosis from one question/session, usage or gameplay. Follow authorised #51 sequence, earlier-skill teaching/check/reassessment, bad-day stop, post-rest rules and distinct parent heads-up before any grownup request. Do not bypass mandatory gates, invent intervention rules or escalate prematurely. If suitable teaching is unavailable or difficulty unresolved, communicate limitation and eligible human educational assistance; never diagnose learning disabilities, intelligence, attention disorders or other clinical conditions.
Reuse Stage 47 Help tonight: optional, manageable reviewed activity (illustrative five minutes; not a new requirement or threshold) related to actual learning need, with concise parent guidance, e.g. two quarters equal a half. Parents are not expected to become teachers. Do not present answered examples as fresh independent assessment; keep parent-only guidance, answer keys and memoranda inaccessible to child sessions. Distinguish informational note from actual request, and do not imply parental assistance is required merely because a report exists.
Reuse approved notification preferences, quiet hours, rate limits, opt-in for child reminders, report-ready wording without child data. Native push, transactional emails and providers need separate cost/privacy/security review; no paid service authorised. No shaming, pressure, score/identifying details on lock screens, or promotional notification disguised as educational concern.

## 11. Consolidated educational insights

Integrate LE3 teaching/practice, LE4 exam results, LE5 calendar, LE6 Homework Helper and LE7 Wraggies World using authoritative records. Show actual concepts explored, meaningful learning actions, support delivered and later eligible independent evidence, not exhaustive activity logs. Homework requests/completed assisted answers do not diagnose or prove independent mastery; no unnecessary raw photo archive. Game orders, stars, completion/time and visual assistance are not mastery. Reading reports use reviewed evidence and applicable subject/language. Recommendations use the single Brain/#38, not a competing report-based engine. Prototype/unavailable features must not produce fictional usage or progress.

## 12. Family, account and device management

Support multiple children with separate educational profiles, evidence histories and parent-authorised switching. Reuse existing child creation/editing, nickname, grade, learning language, configured HL/FAL, Grade 7 art forms, selected mascot, PIN reset, secure one-time device linking, shared devices, linked-device listing/revocation. Parent settings include classroom topics, calendar, study availability, optional notifications, consent/privacy, export/delete and account management. No child surname/photo/ID/address/school/phone or unrestricted profile free text. Child PIN never grants parent permissions. All server reads/writes family-scoped and child/parent-specific; protect siblings, revoked devices, expired sessions and shared-device caches. Subscription family allowance/number of children is a separate commercial decision.

## 13. Fully bilingual Parent Centre

LE8.25–26 settle the product direction raised by #27: entire Parent Centre should be available in fluent Afrikaans and English, not just selected journey messages. Independent parent interface language choice, unaffected by child learning language or HL/FAL. Apply to dashboard, charts/labels, progress/evidence messages, readiness, settings, onboarding, account controls and suitable notifications; reviewed language parity including numbers/dates/terms and accessible formatting. Legal notices/terms and transactional communication require their own legal/language/provider review. AI specialist language review is not human/legal approval; preserve existing gates. Reconcile #27 and CAR1 NAV-07/NAV-20, without automatically closing implementation or review requirements.

## 14. Simple parent onboarding

Reuse secure parent registration/email verification and recovery; understandable privacy and versioned consent; minimal child profile (nickname, grade, language, mascot, PIN and approved settings); optional preferences; secure shared/separate-device setup; LE1 learner welcome and clear return to Parent Centre. Do not require school timetable, results or all classroom topics to begin ordinary eligible learning. Clear sign-in/out, account recovery and parent re-authentication; no bypass of consent or legal requirements. No email provider, auth plugin or new data fields selected here.

## 15. Transparent subscription and account management

Eventual parent-facing plan, price, renewal date, billing history, cancellation and account status, presented transparently without manipulative sales tactics, hidden cancellation or pressure. Expiry/cancellation must not silently delete educational history as punishment. Retention, access after cancellation, platform billing/store requirements, payments, pricing, trial/family allowance, account/billing data and entitlement architecture need separate product, legal, privacy and commercial approval. No payment-provider integration, new cost, launch promise or pricing decision.

## 16. Privacy, security and release

FD-0003 and existing data inventory govern data minimisation, recorded notice-version/consent, withdrawal and prompt device/session revocation, family isolation, export, real deletion/approved anonymisation and appropriate audit. Document retention/backups and consent-proof rules for legal review. No cross-family records, parent-only content or marks in child interfaces, unauthorised public links, trackers, child messaging or unnecessary sensitive details. Educational records are evidence, not personal judgements. Retain POPIA/legal review #34, South African hosting before real-family data #33, account/auth/release requirements #8, #35, #51, existing feature holds, independent educational review, frozen marking and engine restrictions. No new collection, real families or production activation authorised by LE8.

## 17. Evaluation and educational/commercial value

Measure separately: parent comprehension and usability, trust/accurate interpretation, convenience and workload, child enjoyment/voluntary use, independent learning and retention/transfer, school outcomes where separately authorised, parental satisfaction and voluntary subscription renewal. Do not equate engagement or renewal with learning, or attribute a change in school marks to Wraggies without appropriate research. Validate visual graph interpretation including lack of evidence, decreasing trends, comparable/noncomparable data, support vs independent, scope/denominators and parent action. Evaluate both languages, age ranges, multiple children, affordable devices and accessibility; the 15–30 second glance target is a design goal, not a measured fact. Use synthetic data for software/design review first; eventual consented real-family validation requires separate release/privacy/ethical authorisation. No unsupported claims or guaranteed school improvement.

## 18. Founder-approved decision register

| ID     | Approved product direction                                                                                      |
| ------ | --------------------------------------------------------------------------------------------------------------- |
| LE8.01 | Establish a complete Parent Centre within the native application and website.                                   |
| LE8.02 | Maintain secure separation between parent and learner experiences.                                              |
| LE8.03 | Provide a concise, intelligent parent homepage.                                                                 |
| LE8.04 | Support independent educational profiles for multiple children.                                                 |
| LE8.05 | Provide subject-specific, evidence-accurate learning progress.                                                  |
| LE8.06 | Distinguish curriculum coverage, participation and demonstrated understanding.                                  |
| LE8.07 | Explain identified difficulties using sufficient valid evidence.                                                |
| LE8.08 | Show actual teaching interventions and their outcomes.                                                          |
| LE8.09 | Communicate educational uncertainty and insufficient evidence honestly.                                         |
| LE8.10 | Distinguish assisted work from independent understanding.                                                       |
| LE8.11 | Present comparable independent assessment trends.                                                               |
| LE8.12 | Provide optional parent-reported school results, subject to separate data approval.                             |
| LE8.13 | Keep school results separate from Wraggies assessment results.                                                  |
| LE8.14 | Provide meaningful weekly educational reports.                                                                  |
| LE8.15 | Provide consolidated monthly educational summaries.                                                             |
| LE8.16 | Integrate examination readiness and preparation information.                                                    |
| LE8.17 | Integrate calendar and personalised study planning.                                                             |
| LE8.18 | Communicate homework assistance and subsequent learning evidence.                                               |
| LE8.19 | Communicate educational gameplay value without overstating mastery.                                             |
| LE8.20 | Provide appropriate, reviewed practical guidance for parents.                                                   |
| LE8.21 | Distinguish informational parent messages from intervention requests.                                           |
| LE8.22 | Preserve all approved educational stopping and escalation safeguards.                                           |
| LE8.23 | Provide configurable, non-intrusive notifications.                                                              |
| LE8.24 | Support secure family, profile and device management.                                                           |
| LE8.25 | Provide a fully bilingual Afrikaans and English Parent Centre.                                                  |
| LE8.26 | Keep parent interface language independent of child learning language.                                          |
| LE8.27 | Establish simple, privacy-conscious parent onboarding.                                                          |
| LE8.28 | Provide transparent subscription and account management.                                                        |
| LE8.29 | Preserve consent, data export, withdrawal and deletion controls.                                                |
| LE8.30 | Protect family isolation and children's educational records.                                                    |
| LE8.31 | Prohibit unsupported diagnoses, misleading progress claims and guaranteed results.                              |
| LE8.32 | Evaluate educational value, parental satisfaction and voluntary renewal separately.                             |
| LE8.33 | Ensure equivalent, accessible parent functionality across mobile and website.                                   |
| LE8.34 | Preserve all existing legal, scientific, educational and commercial release safeguards.                         |
| LE8.35 | Establish a visual-first parent dashboard.                                                                      |
| LE8.36 | Prioritise comparable educational improvement graphs.                                                           |
| LE8.37 | Provide interactive subject and reporting-period filters.                                                       |
| LE8.38 | Separate independent understanding, developing understanding, support needs and insufficient evidence visually. |
| LE8.39 | Provide expandable concept-specific learning records.                                                           |
| LE8.40 | Communicate valid before-and-after teaching performance where sufficient comparable evidence exists.            |
| LE8.41 | Use progressive disclosure rather than overwhelming parents with detailed information.                          |
| LE8.42 | Communicate what improved, what Wraggies is doing and what the parent needs to do.                              |
| LE8.43 | Minimise unnecessary text and prioritise meaningful educational information.                                    |
| LE8.44 | Validate parental comprehension, dashboard usability and accurate interpretation of graphs.                     |

## 19. Proposed downstream acceptance checks (not passed or implementation-approved)

| AC       | Verification                                                                                                                                                                                                                                                                 |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LE8-AC01 | Native/web parent access uses shared authenticated family account/backend; secure shared-device re-authentication, child-token isolation, sibling/family access attacks and revocation.                                                                                      |
| LE8-AC02 | Visual-first adult dashboard, prominent improvement graph, clear child switcher, concise status/actions, relevant calendar card; no duplicate or overwhelming default text.                                                                                                  |
| LE8-AC03 | Interactive subject and week/month/term filters use correct records/scope; accessible graph labels, dates, denominators, change in percentage points, non-graph alternative; honest no-data/insufficient/comparability state.                                                |
| LE8-AC04 | Subject status distributions and named concept records match authoritative evidence; separate participation/coverage/assisted/independent/retention/transfer and insufficient evidence; no fake mastery score or double counting.                                            |
| LE8-AC05 | Comparable independent trend and before/after observations checked for construct, scope, freshness, difficulty, marking, sample, assistance and version; declines shown, no fabricated points, cherry-picking, causal claim or speed evidence.                               |
| LE8-AC06 | Expandable concept and teaching histories use actual delivered events, distinguish recommendations/starts/completions/outcomes and uncertainty; no unavailable/blocked intervention claimed delivered.                                                                       |
| LE8-AC07 | Three concise messages and progressive disclosure: what improved, what Wraggies is doing, what parent can do; valid no-action message, details available and critical authorised parent action visible.                                                                      |
| LE8-AC08 | Weekly report and monthly summary reuse same authoritative evidence/aggregation; date history, low activity/no evidence, bilingual language, optional Sunday notification off by default; no unapproved paid notification.                                                   |
| LE8-AC09 | LE4/LE5 and Stage 31/47 integration: confirmed vs unknown scope, eligible readiness and preparation, comparable practice results, parent-only answers/memos/marking, FD-0031 duration and parent-confirmed grade.                                                            |
| LE8-AC10 | Parent information vs intervention request, #51 escalation/rest/stop gates, valid practical Help tonight, no unsupported diagnoses, parent burden or leakage of answer cues into assessment.                                                                                 |
| LE8-AC11 | LE6/LE7 and other experiences correctly report concepts and support, never infer mastery from game/homework usage, no raw photo archive; optional parent-reported school results separately labelled and blocked until authorised.                                           |
| LE8-AC12 | Profile/subject/language/mascot/PIN/device/calendar/settings management, separate child histories, secure linking/revocation, no parent data exposure; consent, export, withdrawal/deletion and audit.                                                                       |
| LE8-AC13 | Full bilingual parent experience independent of child language, reviewed Afrikaans/English messages and charts, accessible responsive layouts, phone/tablet/web parity and real device checks.                                                                               |
| LE8-AC14 | Parent onboarding, transparent account/billing/cancellation concept and legal/provider/cost dependencies; no unapproved price, trial, payment system, new data or automatic loss of history.                                                                                 |
| LE8-AC15 | Usability and comprehension evaluation: parent can quickly interpret graph, uncertainty, named learning gains, assistance and next action across positive/negative/no-data cases; assess the 15–30-second target, not merely visual appeal.                                  |
| LE8-AC16 | Separate educational effectiveness, parent trust/satisfaction, convenience and renewal metrics; independent review, privacy/legal/hosting/feature/release gates, no real-family data before approval, no synthetic or AI review presented as human/educational verification. |

## 20. Reconciliation and handover

Reconcile CAR1 (#60/PR #62 and #42 independent review) particularly NAV-06–17, NAV-20, SEC-01/03–05/07/09/10/14/16–18 and applicable EDI/ASM/CAL/EXP/LNG/LEX records. Reuse [Parent Centre strategy](../../product-strategy/07-parent-dashboard.md), Stage 49 Brain/weekly reporting, Stage 47 readiness/Help tonight, Stage 31 calendar, Stage 41 device linking, native handover (docs/mobile/integration/14-native-app-handover.md), existing account and report modules. Reconcile #27 bilingual parent direction and #46 customer-experience audit, #34 legal/privacy, #33 hosting, #8 auth/release, #20 calendar and #38 planner. Preserve #51, FD-0003, FD-0031, frozen evidence/marking rules, engine restrictions and existing approval gates. Map stable LE8 IDs and checks to the Educational Constitution, Master Educational Implementation Plan and Educational Verification Register. Do not duplicate existing issues/report systems; incremental LE handover as already agreed. Claude bounded engineering only after clearance; Astra visual-first parent design and responsive mockups for approval; ChatGPT independent review and LE9 validation planning; founder product/commercial/activation decisions.
Documentation only. No application/database/hosting/engine/production changes, new data collection, new expenditure or real-family research.
Next planning milestone: LE9 — Complete Learner Experience Validation and Educational Readiness.
