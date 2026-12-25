# LE2 — Intelligent Homepage, Navigation and Personal Mascot Learning Invitations

**Status:** Founder-approved product direction, 24 December 2026 (South African time). No implementation or final artwork authorised.
**Predecessor:** [LE1 — Complete Learner Journey](LE1-complete-learner-journey.md), founder-approved product direction.
**Decision provenance:** The founder explicitly supported keeping Homework Helper, Calendar and Exam Centre accessible, raised the risk that children may ignore a recommendation when games and other choices are equally prominent, strongly endorsed personal mascot learning invitations, and requested finalisation of LE2 for approval and GitHub recording. The founder explicitly approved the complete decision set in the subsequent message: “LE2 is approved. But before we continue, i want to share what Claude said”. No new FD number is assigned here.
**Scope:** Grades 1–7; English and Afrikaans; native phone app and responsive website (including tablets and desktop). Documentation only. No implementation, artwork, hosted changes, expenditure, real-child use or release authorised.

## 1. Purpose and success
The homepage is a child's personal educational starting point, not a school portal, task list or flat menu. The Brain determines what is educationally appropriate; the chosen mascot presents it as a genuine invitation. A child should know where to start, how to choose something else and how to find help. The objective is voluntary meaningful educational engagement and genuine learning, not clicks, time-on-app or completed tasks alone. Recommendation uptake is a hypothesis to validate, not an established result.

## 2. Functional hierarchy
1. Personal welcome: Wraggies identity, child nickname, chosen approved mascot, brief welcome and appropriate grade context.
2. Primary invitation: one prominent wooden-board-style mascot invitation, with a clear action and accessible alternative (“I'd like to do something else” / equivalent). Neither the exact art nor the precise layout is frozen here.
3. Six stable destinations: Learn & Practise, Exam Centre, Homework Helper, My Calendar, Wraggies World, My Progress. They remain directly discoverable without completing or accepting the invitation. A decline may focus/scroll to these choices; it must not be an additional access gate. No equal visual competition with the invitation; no artificial friction to access alternatives.
4. Relevant contextual information: upcoming recorded assessment, resumable activity or relevant reminder only when applicable; avoid duplicating the primary invitation. Never display empty test cards or repeated calendar warnings to children.
Retain approved premium 3D Wraggies identity, mascots, wooden boards, typography and South African scenery. Exact responsive layouts, assets, animation timing and final labels require separate design approval. Preserve native interaction on mobile rather than embedding the website.

## 3. Destination responsibilities
| Working name | Purpose / relationship to existing features |
| --- | --- |
| Learn & Practise | Subject/topic choice and appropriate learning, practice and teaching; proposed replacement label for Practice Centre. |
| Exam Centre | Age-appropriate subject practice papers, realistic CAPS/ATP-aligned mock exams, preparation and post-assessment review; no promise to predict actual school questions. |
| Homework Helper | Guided understanding of homework; no separately billed AI per photograph. |
| My Calendar | School dates, assessment scope where recorded and personalised study planning; integrate the existing Study Plan function. |
| Wraggies World | Optional educational games and exploration; games do not require completion of recommended learning as an access condition. |
| My Progress | Positive, evidence-accurate learner progress; proposed replacement for My Clubhouse as a primary destination, not authority to delete approved functions or assets. |
All approved functions must be reconciled through CAR1 before any removal, rename or relocation. Retired Tamagotchi-style care, star-funded clothing/accessory upgrades and manipulative rewards must not return. Profile/settings provide accessible sign-out. Home, back, pause and safe exit are discoverable; teaching/assessment screens reduce distracting navigation without trapping the child. Persistent bottom navigation remains a design decision to test, not a fixed requirement.

## 4. Personal mascot invitation contract
Each eligible invitation includes:
- chosen approved mascot and personalised greeting using the learner nickname where appropriate;
- short age-appropriate curiosity hook tied to a real available activity;
- honest educational purpose, subject or context when useful, and realistic time expectation where supportable (never fabricated);
- clear action and equally understandable alternative without penalty, shame or coercion;
- optional short reusable mascot gestures (wave, point, explain); immediately skippable, with reduced-motion and static alternatives; read-aloud where supported, never required to access the activity.
Use reviewed bilingual templates and approved assets with bounded safe substitutions (subject, topic, grade, nickname, activity type); no need for a paid per-login generative AI call or child-facing AI chat. Copy must accurately represent the activity; not disguise ordinary questions as a promised game, invent a diagnosis or use fear of exams. Assessment invitations must not reveal answers, hints, solution methods or specific test content that would invalidate independent evidence. Actual learning assessment and recommendation selection remain separate from presentation copy.

Illustrative English: “I've got something fun for us to figure out! Can you help me share two pizzas equally between six hungry friends?” — “Let's figure it out!”.
Illustrative Afrikaans: “Ek het iets lekker vir ons om uit te werk! Kan jy my help om 12 lekkers gelykop te verdeel?” — “Kom ons begin!”.
These are conceptual teaching invitations, not approved assessment items or final copy. If an activity assesses the same question independently, its invitation must be changed to avoid cueing it.

## 5. Brain-owned recommendation selection
The homepage displays a recommendation from the shared educational authority; neither client introduces its own independent diagnostic or prioritisation rules.
Inputs where available: grade, curriculum and language eligibility, applicable school/academic calendar, recorded assessment dates and confirmed scope, independent evidence, recurring errors, prerequisite knowledge, prior interventions, valid resumable work, due retention checks, workload and learner choice.
Filter unsafe, unavailable, unapproved, ineligible, rested or otherwise blocked activities before considering educational benefit. Existing evidence/assessment rules, approved stopping safeguards, rest periods, parent notification and engine activation restrictions are authoritative. A recommendation, alternative destination or game must not bypass a blocked teaching path. No unsupported inference of fatigue, misconception or knowledge gap. Where evidence is insufficient, offer neutral exploration or an appropriate evidence-gathering activity rather than claiming a diagnosis.
Consider prerequisites, assessment urgency, retention, continuation, curriculum progression and enrichment; do not freeze a universal priority order without CAR1 and educational evidence review. No active assessment is interrupted or invalidated by a recommendation. No automatic restart of an unsuccessful cycle. Re-evaluate stale or invalid recommendations safely when circumstances change; prevent duplicate launches and preserve existing valid saved progress. A recommendation is voluntary and never counts as evidence itself.
Implementation design to define auditable reason/eligibility, activity reference, template/locale, selection version, state/validity and safe fallback using existing contracts wherever possible; no new API/schema approved here.

## 6. Required homepage situations (examples, not prescribed copy)
| Situation | Behaviour |
| --- | --- |
| First login / insufficient evidence | Warm welcome, subject choice or suitable low-pressure exploration; no lengthy compulsory diagnostic. |
| Valid unfinished learning | Offer continuation only if still eligible and educationally appropriate. |
| Evidence-supported difficulty | Offer approved targeted intervention or investigation; do not overstate certainty. |
| Retention due | Invite an appropriate fresh independent check under existing 7/21-day rules; no cueing. |
| Upcoming assessment | Relevant preparation using recorded date and confirmed scope where known; do not invent exact school questions or scope. |
| Strong understanding | Offer suitable enrichment rather than redundant work. |
| Recommended learning completed | Evidence-accurate celebration and meaningful stop; voluntary alternatives. |
| Stopping safeguard / rest | No prohibited activity or automatic restart; appropriate break or permitted alternatives, parent safeguards unchanged. |
| School holiday | Hide the daily mission/primary required-learning card; optional exploration and learning remain accessible. |
| No upcoming tests / disconnected calendar | No empty or misleading test card, no repeated warning. |
| Feature unavailable / technical failure | No misleading action; friendly recovery, safe alternative and no false progress. |
A declined invitation does not become a repeated prompt or penalty. Later voluntary choices can inform appropriate future recommendations only under approved evidence rules.

## 7. Developmental and bilingual presentation
- Grades 1–3: stronger mascot-led guidance, larger targets, fewer words, short instructions and prominent read-aloud where available; all six destinations remain easy to find, with age-appropriate exam/revision and calendar features.
- Grades 4–6: clear educational context, more direct subject and assessment access, increasing independence.
- Grade 7: more mature wording, less childish treatment, stronger independent study/assessment planning.
- Shared navigation mental model, responsive layouts, accessibility (contrast, legible text, touch targets, keyboard/focus where applicable, screen-reader labels and reduced motion), equivalent functionality on web and phone.
- Reviewed English/Afrikaans UI and invitation copy; interface language remains separate from configured subject HL/FAL and language eligibility.
Working labels (linguistic review pending): Learn & Practise / Leer en oefen; Exam Centre / Eksamensentrum; Homework Helper / Huiswerkhulp; My Calendar / My kalender; Wraggies World / Wraggies-wêreld; My Progress / My vordering.

## 8. Meaningful engagement and validation
Do not force learning before games, lock essential navigation behind an invitation, add streak pressure, rankings, misleading rewards or guilt. Games may be proposed as learning activities only where educational fit and evidence rules support them; game performance or supported practice cannot automatically become independent mastery. Enjoyment without formal assessment remains valid.
Proposed measurement design (requires privacy and educational review before implementation):
- Invitation exposure: eligible recommendation actually displayed, not every login. Count distinct opportunities; avoid inflating denominators with refreshes/retries.
- Voluntary acceptance: accepted eligible invitations / eligible displayed invitations; distinguish alternative educational choice, optional play and exit where lawful and necessary.
- Completion: completed accepted activities / started accepted activities, with paused or resumed sessions and incomplete sessions handled explicitly. Completion is not mastery.
- Voluntary return: subsequent meaningful learning participation within a defined observation window; distinguish return after an invitation from causal claims.
- Educational outcomes: independent fresh checks, retention, transfer and later comparable school outcomes under the appropriate evidence/validation protocol; never use acceptance or completion as a proxy for these.
- Usability: ability to find all six destinations, accept/decline without confusion, find homework/calendar/exams, and safely pause/exit; compare across grades/languages/devices and test accessibility.
Use minimal first-party, pseudonymous or aggregate data, no advertising trackers, unnecessary personal identifiers or individual profiling for engagement optimisation. Consent, retention, access and deletion follow existing child privacy policy and legal review. No external analytics, database schema, real-child research or collection is approved here. Initial synthetic scenario testing, then separately authorised teacher/parent review and ethically designed learner usability/effectiveness testing. Compare mascot-led invitations with conventional recommendation cards and alternative hierarchies; measure educational engagement and accessibility together, not clicks alone. Predefine comparison criteria, observation windows and analysis before any authorised study. No numeric uptake target or causal effect claimed at this stage.

## 9. Decision register — founder-approved LE2 direction
| ID | Approved product direction |
| --- | --- |
| LE2.01 | Retain approved premium 3D Wraggies identity. |
| LE2.02 | Present one primary personalised recommendation when eligible. |
| LE2.03 | Retain six clearly distinguishable educational destinations. |
| LE2.04 | Integrate study planning into My Calendar, preserving approved functions. |
| LE2.05 | Replace My Clubhouse as primary destination with My Progress, subject to approved-function reconciliation. |
| LE2.06 | Show upcoming assessments only when relevant and grounded. |
| LE2.07 | Shared Educational Brain governs recommendations. |
| LE2.08 | Learners retain freedom of educational choice. |
| LE2.09 | Educational safeguards override recommendation logic. |
| LE2.10 | Adapt navigation and presentation by grade/developmental needs. |
| LE2.11 | Consistent bilingual experience, independent of subject language. |
| LE2.12 | Avoid redundant navigation and homepage clutter. |
| LE2.13 | Preserve voluntary holiday learning and meaningful session endings. |
| LE2.14 | Equivalent functionality and consistent educational decisions across mobile and web. |
| LE2.15 | Verify through software tests and separately authorised learner usability testing. |
| LE2.16 | Recommended learning is visually prominent and genuinely inviting. |
| LE2.17 | Alternative activities remain accessible but do not compete unnecessarily with the primary invitation. |
| LE2.18 | Evaluate voluntary recommendation acceptance and completion using privacy-preserving measurement. |
| LE2.19 | Evaluate engagement alongside genuine independent educational improvement. |
| LE2.20 | Validate homepage effectiveness across age groups before final visual standard. |
| LE2.21 | Primary learning experience is a personal invitation from the chosen mascot, Brain-informed, curiosity-led, honest and age-appropriate. |
| LE2.22 | Invitation is focal point; six destinations readily accessible without an access gate. |
| LE2.23 | Freedom without overload, coercion or punishment for declining. |
| LE2.24 | Test whether learners voluntarily choose and complete mascot invitations; no claims of effectiveness before validation. |

## 10. Acceptance criteria for later implementation
| AC | Verification |
| --- | --- |
| LE2-AC01 | First-login, insufficient-evidence, valid resume, misconception, upcoming exam, retention, enrichment, completion, safeguard/rest, holiday, missing calendar and unavailable activity scenarios select safe, expected states; no unsupported diagnosis or fabricated test information. |
| LE2-AC02 | Conflict scenarios (e.g. exam urgency + due retention + blocked skill) cannot bypass approved safeguards; existing #51 regression failures remain visible and must be resolved under their own approved scope before release. |
| LE2-AC03 | One prominent invitation when eligible, no required mission during holidays; no redundant empty cards; all six destinations directly accessible and decline incurs no penalty. |
| LE2-AC04 | Template library reviewed for age, language, accuracy and assessment integrity; no private answer keys, misleading activity copy or cueing independent assessments. |
| LE2-AC05 | Equivalent backend selection and saved progress on native phone and web; safe stale/duplicate-action recovery; no client-specific competing Brain logic. |
| LE2-AC06 | Responsive presentation across phone/tablet/desktop, large and accessible controls, readable bilingual strings, skippable/reduced-motion and static alternatives, read-aloud where supported; approved artwork visual review. |
| LE2-AC07 | Navigation scenarios include finding Homework Helper, Calendar and Exam Centre directly, choosing another subject, pausing and safely exiting an assessment. |
| LE2-AC08 | Engagement measurement, if separately approved, has explicit denominators, deduplication, privacy safeguards and separate educational evidence; synthetic metrics tests before any real learner use. |
| LE2-AC09 | Independent educational and usability review evaluates invitation comprehension, voluntary uptake, choice, and learning outcomes; no assumed uplift or release claims. |

## 11. Dependencies, boundaries and handover
CAR1 remains the inventory of previously approved work, platform implementation and gaps. Reconcile LE2 against CAR1, LE1, existing Today’s Mission/Brain/home/navigation/calendar/exam/homework/game requirements, approved visual standards, subsequent founder decisions and consolidated scientific evidence. Resolve conflicts explicitly; do not discard approved functionality or duplicate issues. Preserve frozen assessment rules, mandatory #51 release blockers, production isolation and engine restrictions; no real-child use or further activation. Do not modify application code, hosted settings, database, production, content status or costs under this specification.
After reconciliation and separate implementation approval, propose bounded engineering assignments for Claude (shared selection, state, navigation, tests), design assignments for Astra (approved assets, responsive visual hierarchy, invitation animation), independent review by ChatGPT and founder device/design approval. No implementation is authorised simply by approving LE2 product direction.
Next planning milestone after reviewing CAR1: LE3 — Learning and Practice Centre (subject selection, invitation handoff, learning/practice/teaching/independent verification workflow).
