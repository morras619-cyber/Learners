# LE9 — Complete Learner Experience Validation and Educational Readiness

**Status:** Founder-approved product direction and validation framework, 24 December 2026 (South African time).
**Approval provenance:** The founder approved the complete LE9 proposal and requested a commit: “LE9 is approved. Please commit”. Records LE9.01–LE9.40; these are LE identifiers, not new FD numbers.
**Scope:** All nine Learner Experience milestones, Grades 1–7, authorised CAPS subjects and languages, native phone/tablet and responsive web, shared authoritative backend. This is a planning and verification specification, not a completed audit, passed test suite, evidence of real learning gains, or authorisation to implement, activate an engine, spend money, alter hosted data, recruit reviewers/learners, collect real-family data or release.

## 1. Approved baseline and purpose

| Milestone | Requirements | Explicitly numbered acceptance checks in existing specification |
| --- | ---: | ---: |
| [LE1 — Complete Learner Journey](LE1-complete-learner-journey.md) | 10 | 0 (existing qualitative criteria still apply) |
| [LE2 — Intelligent Homepage and Learning Invitations](LE2-intelligent-homepage-and-learning-invitations.md) | 24 | 9 |
| [LE3 — Learning and Practice Centre](LE3-learning-and-practice-centre.md) | 22 | 10 |
| [LE4 — Intelligent Exam Centre and Practice Papers](LE4-intelligent-exam-centre-and-practice-papers.md) | 26 | 12 |
| [LE5 — Intelligent Academic Calendar and Study Planning](LE5-intelligent-academic-calendar-and-study-planning.md) | 26 | 12 |
| [LE6 — Intelligent Homework Helper](LE6-intelligent-homework-helper.md) | 28 | 13 |
| [LE7 — Wraggies World: Educational Games, Exploration and Learning Motivation](LE7-wraggies-world-educational-games-and-motivation.md) | 30 | 12 |
| [LE8 — Intelligent Parent Experience and Educational Value](LE8-intelligent-parent-experience-and-educational-value.md) | 44 | 16 |
| Subtotal LE1–LE8 | 210 | 84 |
| LE9 — this specification | 40 | See proposed cross-cutting checks below |
| Total LE1–LE9 | **250** | |

LE1–LE8 counts independently checked against PR #61 at 34cb67a6342f7f09ae767b598718ea1aa4f10a02. LE8 includes the ten visual-first refinements. CAR1 revision 3.1 (PR #62 head 967fb2290e0fbf7cad9169ec85f5573d9c973fba) is merged, as confirmed during LE9 planning. CAR1 is a reconciliation baseline, not proof of current-build functionality or completed requirement traceability. Its 321 rows must not simply be added to 250 LE requirements as distinct engineering tasks. #42 unified application audit, #46 customer-experience audit and #51 safeguards remain open at that check. Re-verify live state when work begins.
Goal: progress from “built” to credible, scoped evidence that Wraggies accurately, safely and reliably helps children understand, independently learn, retain and apply knowledge, while providing enjoyable learner experiences and understandable parent value. No claim that planning approval equals implementation or verification.

## 2. Seven independent readiness dimensions
1. Educational intelligence: accurate diagnosis, uncertainty handling and evidence-based selection of appropriate approved interventions.
2. Teaching effectiveness: correct understandable teaching, meaningful participation, independent improvement, retention and transfer where supported.
3. Learner experience: clear, age-appropriate, accessible, enjoyable voluntary interaction and easy navigation.
4. Parent experience: accurate and rapidly understandable educational position, graph comprehension, relevant actions and meaningful value.
5. Technical reliability: representative devices, reliable shared backend, responsiveness, recovery and consistent authorised state.
6. Safety and trust: child privacy, assessment integrity, content accuracy, secure family/parent boundaries and educational safeguards.
7. Commercial sustainability: sustainable operating/maintenance costs, transparent subscription experience and voluntary renewal, separate from educational proof.
A strength in one dimension never compensates for failure in another. Do not create a blended readiness score that conceals critical defects.

## 3. Educational verification cycle
Discover → Diagnose → Teach → Practise → Verify → Remember → Apply → Communicate. Test each relevant step from actual events and valid evidence. The path is conditional, not a compulsory linear journey for every learner or skill. If understanding is already sufficiently demonstrated, avoid unnecessary teaching. If evidence is insufficient, investigate or acknowledge uncertainty. Do not invent a difficulty or promise unavailable teaching. Use the authoritative Educational Brain and #38 planner, not a second diagnosis/evidence/recommendation authority. Verify both appropriate intervention and appropriate non-intervention.
Check diagnosis accuracy by difficulty/skill and plausible competing explanations, including false confident diagnoses, appropriate abstention, prerequisite identification, misleading/missing evidence and contradictory answers. Verify intervention suitability, eligibility, reviewed content, actual delivery and learner participation, correct explanations of what/why/how, accessible presentation and help fading. Record supported homework/practice, immediate post-teaching checks, later independent evidence, retention and transfer separately. Help never becomes independent by relabelling. Preserve the existing 7/21-day memory-check rules and protected sittings; no new thresholds or timing policy here.
Illustrative Grade 6 fractions trajectory: independent baseline 2/8 (25%), fresh comparable follow-up 6/8 (75%), later eligible check 7/8 (87.5%); unfamiliar application requires separate evidence. These are fictional figures, not performance targets, causal evidence, validated grade assignments or approved lessons. A before/after change alone cannot establish causation or mastery; check assessment comparability, independence, item freshness, actual teaching and uncertainty.

## 4. Diverse learner and synthetic validation
Include already-understands, persistent misconception, missing prerequisite, guessing, hint dependence, rapid progress, slow progress, difficult day, prolonged absence, contradictory answers, correct but uncertain, unsuccessful teaching, retention without transfer, and voluntary game preference. Also test incomplete or invalid inputs, inaccessible/unavailable content, multiple difficulties, overlapping retention and new topics, changes in classroom sequencing and learner choice. Expected behaviour is evidence-based and non-punitive; do not label a child from one session or infer clinical conditions.
Reuse WVLL, existing simulations, Grade 6 fractions synthetic pilot, sealed assessment/teaching sets and regression baselines. Preserve frozen sets and rules byte-for-byte; do not train on previously sealed holdouts or present reused sets as fresh final evaluation. Independently author and seal fresh cases as required; pre-register expected behaviours, evaluation metrics, denominators, severity and scope. Include positive, negative, boundary, ambiguous and deliberate-failure/sabotage cases; measure errors, false reassurance, abstention, coverage and uncertainty, not accuracy alone. Reproduce runs with versions, seeds and configurations. Simulated evidence measures logic under assumptions, not real learning or OCR performance. No large-scale synthetic accounts in hosted databases, no real-child data or paid inference.

## 5. Mandatory #51 safeguards and regression contract
Use the full authoritative issue #51, FD-0067/FD-0069 and approved CAR1 A-B51 sequence; this summary does not replace their exact rules:
- No premature grown-up referral where an earlier skill is missing: teach/check the prerequisite and reassess the original difficulty before asking for grown-up help.
- Respect the bad-day stop: no immediate restart/repeated unsuccessful practice and no earlier/easier or unrelated skill success overriding the target-skill stop or proving improvement there.
- Apply the approved 14-day rest across journey types on the same skill, not per focus; no automatic restart of the same unsuccessful cycle afterwards. Other topics remain available; appropriate gentle parent reminder and optional low-pressure reassessment; no indefinite block because a parent has not responded.
- Distinguish evidence-supported parent heads-up from a request for grown-up involvement. No premature escalation or unsupported wording.
- Retain both skill-gap and misconception teaching, selecting the appropriate approved intervention from evidence. Preserve independent evidence, marking, mastery and 7/21-day memory checks.
Order: independently review and obtain founder approval of the behavioural specification; write regression tests demonstrating applicable failures on affected versions (preserve passing controls and historical failures); bounded correction of all five mandatory blockers; independent cross-version verification against the common permanent regression suite (v4.3, v4.4, v4.5 and future versions as applicable); separate explicit founder decision before activation. No weakening, skipped checks, reinterpreting tests or edits to frozen rules without appropriate approval. At LE9 planning, v4.3 is the stable default and v4.4/v4.5 are off by default, newer versions controlled synthetic only. Verify actual configuration at each later gate. No approval here to activate or change defaults.

## 6. Curriculum and subject validation matrix
Establish applicable coverage by authorised curriculum objective ID, official source/version, grade, term, language/HL/FAL, subject, topic, question/representation type, teaching and assessment capability, prerequisites, evidence restrictions, review status and verified device/build. The conceptual matrix includes Mathematics, Home and First Additional Languages (G1–7), Life Skills (G1–6), Natural Sciences and Technology (G4–6), Social Sciences (G4–7), Natural Sciences, Technology, EMS, Life Orientation and Creative Arts (G7). Exact applicability, strands, term placement and permitted choices come from the approved CAPS/ATP registry, not this illustrative overview. Preserve the 2027 source and calendar reconciliation under #20/CRA, explicit classroom choices under FD-0064, separate hosted-import approval, and holds on unapproved content.
Do not generalise Grade 6 fractions synthetic results to other grades or subjects. Validate subject-specific teaching and assessment: exact maths and representations; bilingual language and reading comprehension; scientific reasoning/investigation; maps, historical sources and interpretation; Technology, EMS, Life Skills/Orientation and Creative Arts as applicable. Distinguish reliably supported objective answers from human-marked/open-ended/practical/oral work; no AI marking or unsupported claims of comprehensive coverage. Foundation Phase teaching requires approved audio before release (FD-0026); maintain review of pronunciation, exact clip fingerprints, bilingual parity and answer-revealing audio restrictions. #63 voice/cost/production decisions remain separate. Existing teacher-review release requirements remain until explicitly reconsidered and resolved; no recruitment/cost approval.

## 7. Complete synthetic customer journeys
Reuse #46 and #42; no parallel disconnected audit programme. Use made-up test families only, approved environment and ordinary navigation, exact build and shared backend. Test applicable journeys end to end:
| Scenario | Expected experience |
| --- | --- |
| First-time parent | Secure registration/verification, notice and consent, minimal child profile, linking, learner start, parent dashboard. |
| Grade 1 learner | Age-appropriate navigation, approved read-aloud teaching and meaningful participation. |
| Returning Grade 4 learner | Contextual optional recommendation, choice of other eligible activity, appropriate resume. |
| Grade 6 difficulty | Valid investigation, eligible reviewed teaching, supported practice and fresh independent verification, retention under existing rules. |
| Grade 7 exam preparation | Confirmed/unknown scope distinction, curriculum-aligned fresh assessment, suitable preparation, no answer cues or speed evidence. |
| Homework assistance | Structured/typed-first within approved supported families; reliable solution or honest uncertainty, no false mastery or unapproved photo activation. |
| Wraggies World | Voluntary direct access, correct educational game mechanics, no coercive reward gates, separate independent evidence. |
| Multiple children | Separate histories and authorised parent switching, sibling/family isolation. |
| Afrikaans-speaking family | Fluent reviewed applicable learner and parent journeys. |
| Mixed-language family | Independent parent interface language and child's learning/subject language. |
| Interrupted session | Safe retries, recovery/resume, no duplicated attempts/rewards or lost committed evidence. |
| Holiday/long absence | No compulsory mission or penalty, preserve learning evidence and approved retention rules. |
| Account cancellation | Transparent status and applicable data controls under separately approved commercial rules; no silent punitive deletion. |
| Lost/replaced device | Parent revocation, secure linking, no stale unauthorised access. |
Where a feature is held, unavailable or not yet approved, validate the safe unavailable state and retain the outstanding requirement. Do not claim an end-to-end journey passed merely because a mockup, backend route or partial test exists. Distinguish synthetic workflow testing, actual device founder testing and independent review. Include language, grade, accessibility, failure and safety variations.

## 8. Parent comprehension and visual-first validation
Apply LE8.35–44 as the authoritative visual-first standard. Test whether a parent can correctly understand (1) whether comparable independent performance is improving, (2) a named concept learned, (3) difficulty versus insufficient evidence, (4) what Wraggies is actually doing/recommending, and (5) whether any parent action is required. The proposed 15–30-second comprehension target is a design/usability goal to evaluate, not a proven result or requirement to hurry parents. Use positive, declining, fluctuating, insufficient-data, non-comparable, supported-versus-independent and multiple-child scenarios; ask comprehension questions with known correct interpretations, not just self-reported satisfaction or a ticked checklist.
Validate actual subject/period filtering, visible scope/dates/denominators, percentage-point changes, accessible labels and alternatives, status distributions, named concept records and progressive disclosure. Distinguish coverage/participation/understanding, support/independence/retention/transfer and unknown evidence. No invented points, misleading aggregation, selective results, unsupported causal claims or unnecessary text. Verify before/after teaching only when actual delivered intervention and valid comparable independent assessments exist; keep school marks separately labelled parent-reported if collection is later authorised. Correct misunderstood graphs even if data logic is correct. Weekly/monthly reports and three concise messages reuse the same authoritative evidence. Bilingual parent experience, clear privacy and next actions; no additional data collection or real-parent usability study without separate authorisation.

## 9. Verification scopes (not interchangeable)
| Level | Scope |
| --- | --- |
| 1 — Specification and source approval | Approved requirements, reviewed educational sources, curriculum and proposed criteria. |
| 2 — Functional verification | Automated tests, synthetic journeys, physical device checks, cross-version educational regressions. |
| 3 — Independent educational review | Source-grounded review by appropriately qualified human reviewers where required, and separately identified validated specialist AI review. Record method and limitations. |
| 4 — Controlled learner validation | Separately authorised, consented/assented evaluation with real learners under approved protocol. |
| 5 — Real educational outcomes | Credible evidence of independent learning, retention, transfer and relevant school outcomes over time. |
These describe evidence scope, not a new GitHub status scheme, automatic ladder of authorisation, or replacement for existing release gates. A software pass does not establish educational effectiveness. AI reviewer calibration and bounded approval remain under the existing A-REV-1 methodology/review in #42; distinguish independent AI from human teacher, legal, customer and real educational verification. Record each actual scope and its missing evidence. Do not assert that a feature has the highest level merely because a lower scope passes.

## 10. Future educational effectiveness protocol
Separate readiness to run a controlled evaluation from readiness to make commercial claims and readiness to release. Propose baseline independent assessment; documented eligible Wraggies interventions; fresh comparable follow-up; delayed retention; novel transfer; optional separately authorised school-result measures; longitudinal evaluation. For stronger causal inference consider suitable comparison groups, equivalent instruments, sampling/power and uncertainty, prior achievement, school teaching, attendance, exposure, attrition, confounders and appropriate analysis. Pre-register purpose, instruments, eligibility, thresholds and analysis before data collection, grounded in the consolidated scientific evidence. Distinguish causal effects from associations and parent-reported observations; include negative and null results. Sample size and numerical criteria require reviewed study design, not arbitrary targets.
Any real-child research requires separate explicit founder authorisation, appropriate ethics/legal review, informed parent consent and age-appropriate child assent, necessary safety/privacy protections, South African hosting under current rule, qualified oversight where required, and a suitable controlled environment. No data collection, recruitment, human reviewer expenditure, guarantees or causal claims authorised by LE9. Moving from 50% to 80% at school remains aspirational, not an established Wraggies outcome.
Evaluate separately educational correctness/independent improvement/retention/transfer, child enjoyment and voluntary return, parent comprehension/trust/convenience/satisfaction, and commercial sustainability/voluntary renewal. Do not optimise time-spent or renewal as a proxy for educational benefit.

## 11. Device and technical verification
Test representative affordable and higher-spec Android and iPhone devices, applicable tablets in portrait/landscape, responsive mobile/desktop web, supported OS/browser versions, accessible controls, text scale/contrast, screen-reader and interaction alternatives, reduced motion, approved audio and animations with appropriate fallbacks. Test startup/loading, responsiveness, slow/interrupted connectivity, reconnect/resume, memory/battery/frame stability and safe handling of unavailable assets. Set measurable performance budgets and device coverage during reviewed bounded assignments; no invented numerical performance targets or unsupported compatibility claims here.
Verify one authoritative backend, server marking and eligibility, synchronised progress, safe retries/idempotency, protected memory checks, session/account recovery, database identity/configuration, approved content version and migration safeguards. Compare actual native/web experiences without assuming identical UI or that a backend route proves a usable flow. Physical representative device testing cannot be replaced by simulated layouts or CI. Preserve #41 Pizza Shop packaging, no bundled live answer keys, approved visual/teaching standards, data/restore/deployment checks and current store/release requirements. Do not alter hosted settings or run paid builds without separate approval.

## 12. Safety and critical failure classifications
Confirmed critical failures include wrong educational answers or teaching that introduces misconceptions; unauthorised exposure of children's information; held/retired/superseded content reaching children; supported answers incorrectly establishing independent mastery; premature answer keys or assessment cues; violations of mandatory teaching safeguards; child access to parent-only information or controls; misleading educational progress reports; missing/incorrect mandatory Foundation Phase teaching audio; unreliable or unapproved capability reaching real learners. Include family/consent/withdrawal/access-token failures, inappropriate data retention, unreviewed activation and applicable legal/security violations.
A critical failure blocks the affected capability and blocks overall release whenever it compromises release safety or violates a mandatory requirement. An optional feature may be safely held with truthful unavailable state, separate approval and verified isolation only where that does not evade a mandatory gate or intended release requirement. Never average critical defects into a score or waive a required gate by relabelling a feature. Define severity criteria and remediation/verification evidence in the existing register; preserve failures and require independent recheck of affected and regression cases. Existing POPIA/legal #34, South African hosting #33, auth/release #8/#35, content rights, consent, export/delete, backup/restore, store policies and founder authorisation remain mandatory. Do not claim legal sign-off, teacher review or security clearance from this specification.

## 13. One Educational Verification Register and traceability
Integrate LE1–LE9 into the previously agreed Wraggies Educational Constitution (principles and evidence), Master Educational Implementation Plan (bounded assignments), and Educational Verification Register (verification evidence). Use one authoritative register, incrementally reconciled with CAR1 and existing issues/release-readiness records. Preserve LE IDs, FD decisions, stable CAR IDs, source/claim identifiers and existing approvals; do not duplicate tasks or invent an FD number. CAR candidate links are not complete requirement-level mapping. Map every applicable requirement to approved direction and source, scientific/educational principle and evidence where applicable, spec and acceptance checks, existing implementation or actual gap, dependencies/holds, assigned owner/issue, exact build/commit/configuration/engine/content version, device/environment, test/review result and location, date, limitations, outstanding findings and resolution, founder approval and release gate. Separate objective product preference from scientific evidence; a usability design target is not an established scientific claim. Include educational evidence scope (synthetic/automated/AI/human/real outcome), no invented data. Preserve superseded and historical evidence with scope/version, and re-open affected verification after changes.
Example LE8.36: comparable improvement graphs; linked LE8 visual-first specification; honest communication of valid evidence; candidate parent-reporting assignment; checks LE8-AC03/05/15; independent review pending; parent comprehension pending; actual learning outcomes not established; release status not verified. Example only.
Verify all 250 LE requirements map to a valid verification path, including LE1 qualitative criteria and all 84 existing numbered acceptance checks. Proposed LE9 checks below are derived cross-cutting checks for future review, not additional founder-approved product requirements or passed tests. Consolidate the founder decision register after all nine LE specifications as agreed, with append-only references and no invented approval history. The next separate programme-consolidation step will perform actual mapping, dependency reconciliation and decision register update; this commit does not claim that work has been completed.

## 14. Progress and independent review responsibilities
Distinguish approved product direction, implemented, integrated, verified, release-ready and separate educational outcome evidence. Use existing GitHub board labels/status workflow (FD-0063/0066), release-readiness register and existing issue scopes rather than creating a second competing status system. The simplified five terms are conceptual evidence distinctions; do not rename or overwrite live statuses. Report actual completed evidence and scope, not test-count or requirement-count percentages as implementation/release completion.
Founder owns product/commercial, budget and release/activation decisions. Claude owns bounded engineering/integration and automated tests. Astra owns visual/animation assets and responsive designs for approval. ChatGPT performs independent educational, technical and product review using #42/#46 and existing assignments. Validated specialist AI agents support source-grounded specialist content/educational review; human/qualified/legal verification where required is separately arranged and never implied by AI. Writer is not sole reviewer; independent findings must be corrected or transparently recorded as limitations; unresolved critical defects cannot be accepted as a passing gate. Founder approval is governance, not scientific proof. No recruitment or spending authorised.

## 15. Final readiness gates
1. Requirements: all intended-release requirements reconciled with existing specifications, CAR1 and consolidated scientific evidence; no unresolved contradictions affecting release.
2. Educational correctness: applicable curriculum/questions/teaching/assessment/reporting reviewed and verified for supported grades, subjects and languages.
3. Educational Brain: #51 and other mandatory safeguards, common cross-version regression, independent review and separate activation decisions.
4. Complete learner and parent experience: ordinary navigation, actual end-to-end journeys, accessible bilingual presentation, visual-first parent comprehension, truthful unavailable states, current device evidence.
5. Technical/security: shared backend, auth, family isolation, device performance, reliable recovery, deployment, database identity/approval and backup/restore verification.
6. Privacy/legal: applicable consent, data rights, hosting, licensing/content rights and legal/store requirements satisfied; human-review requirements resolved through appropriate separate process.
7. Commercial: separate approved pricing, payment/entitlements, operating costs, sustainable subscription management and customer support, no unapproved spending.
8. Explicit founder release authorisation after documented applicable gates and limitations. Never imply approval to release from LE9, PR merge, CI, simulations or an earlier test.
Reuse current release-readiness/production-readiness documents as scoped historical sources requiring live reconciliation, not current-state proof. Optional capabilities remain held until authorised; no mandatory gate bypass. Real-outcome claims require appropriate separate evidence.

## 16. Founder-approved decision register
| ID | Approved product direction |
| --- | --- |
| LE9.01 | Establish one comprehensive Learner Experience verification framework. |
| LE9.02 | Reconcile every approved LE requirement with existing specifications and CAR1. |
| LE9.03 | Maintain requirement-level traceability through implementation and verification. |
| LE9.04 | Distinguish approval, implementation, integration, verification and release readiness. |
| LE9.05 | Establish educational accuracy as a non-negotiable release requirement. |
| LE9.06 | Validate diagnostic accuracy and appropriate educational uncertainty. |
| LE9.07 | Validate evidence-based intervention selection. |
| LE9.08 | Validate the correctness and quality of teaching delivery. |
| LE9.09 | Verify meaningful learner participation and appropriate assistance. |
| LE9.10 | Verify independent understanding using valid fresh evidence. |
| LE9.11 | Preserve and validate retention and transfer requirements. |
| LE9.12 | Validate diverse learner behaviours and learning needs. |
| LE9.13 | Test both appropriate intervention and appropriate non-intervention. |
| LE9.14 | Preserve all mandatory Educational Brain safeguards. |
| LE9.15 | Establish permanent cross-version educational regression verification. |
| LE9.16 | Validate applicable curriculum coverage across Grades 1–7. |
| LE9.17 | Validate subject-specific educational and assessment mechanisms. |
| LE9.18 | Validate bilingual educational accuracy and presentation. |
| LE9.19 | Conduct complete end-to-end synthetic family journey testing. |
| LE9.20 | Verify child usability, accessibility and age-appropriate interaction. |
| LE9.21 | Verify parent usability and accurate educational comprehension. |
| LE9.22 | Validate parent dashboard graphs, status indicators and progress communication. |
| LE9.23 | Verify Homework Helper accuracy and uncertainty safeguards within authorised scope. |
| LE9.24 | Verify educational gameplay and independent evidence boundaries. |
| LE9.25 | Verify examination validity and personalised preparation functionality. |
| LE9.26 | Validate representative device compatibility and performance. |
| LE9.27 | Verify shared backend consistency and reliable session recovery. |
| LE9.28 | Validate approved teaching audio and accessible multimedia presentation. |
| LE9.29 | Verify child safety, authentication and family isolation. |
| LE9.30 | Verify consent, privacy, data rights and applicable legal requirements. |
| LE9.31 | Distinguish synthetic, automated, AI, human and real educational evidence. |
| LE9.32 | Establish independently reviewed educational evaluation protocols. |
| LE9.33 | Require separate authorisation before real-child research or data collection. |
| LE9.34 | Establish defensible longitudinal learning and school-performance evaluation. |
| LE9.35 | Evaluate educational, learner, parent and commercial outcomes separately. |
| LE9.36 | Maintain a permanent Educational Verification Register. |
| LE9.37 | Record verification evidence against exact builds, configurations and content versions. |
| LE9.38 | Establish critical failure classifications and mandatory release-blocking rules. |
| LE9.39 | Reuse existing GitHub assignments, audits and approval mechanisms. |
| LE9.40 | Require explicit founder release authorisation after applicable readiness gates are satisfied. |

## 17. Proposed downstream acceptance checks (not passed or implementation-approved)
| AC | Verification |
| --- | --- |
| LE9-AC01 | Reconcile all 250 stable requirements, existing 84 numbered checks and LE1 qualitative criteria against CAR1, approved specs, FD decisions, evidence sources, assignments and dependencies; no missing IDs, invented approvals or duplicate work. |
| LE9-AC02 | Verify diagnosis/uncertainty, prerequisite and intervention selection using independent held-out positive, negative, contradictory, ambiguous and deliberate-failure scenarios; report scope, errors, abstention and coverage. |
| LE9-AC03 | Verify teaching correctness, learner participation, appropriate assistance, actual delivery and avoidance of unnecessary intervention; no unsupported content or unavailable teaching. |
| LE9-AC04 | Verify independent evidence, protected memory checks, retention/transfer, immediate and supported classifications, fresh comparable assessment and no speed evidence. |
| LE9-AC05 | #51 behaviour-specification approval, reproducible affected failures, bounded correction, common cross-version independent regression and explicit separate activation; frozen rules and passing controls preserved. |
| LE9-AC06 | Authorised CAPS/ATP grade/term/subject/language coverage and subject-specific teaching/assessment, both languages and Foundation Phase audio; content holds and exact-version approval enforced. |
| LE9-AC07 | LE1–LE5 end-to-end synthetic family/learner journeys, optional navigation, returning learners, appropriate recommendations, exam/calendar/scope/preparation and parent-confirmed grade; current build and safe unavailable states recorded. |
| LE9-AC08 | LE6 supported homework and uncertainty, LE7 meaningful voluntary game mechanics, no unapproved photo/game activation or false mastery; independent evidence and reward safeguards. |
| LE9-AC09 | LE8 parent dashboard actual graph/filter/comparability/uncertainty and concept/action comprehension across positive/negative/no-data cases; progressive disclosure, bilingual access and separate school results; validate rather than assume design target. |
| LE9-AC10 | Representative physical device and responsive web testing, accessible interactions, approved multimedia/audio, loading/performance/connectivity/resume/idempotency and shared backend parity; exact tested build/config recorded. |
| LE9-AC11 | Security and privacy: parent/learner boundaries, family/sibling isolation, consent/withdrawal, revoke, export/delete, answer exposure/holds and retention; legal/hosting/rights/store gates remain explicit. |
| LE9-AC12 | Independent review and evidence-scope classification, sealed test provenance, validated AI-specialist method and limitations; no AI-as-human or synthetic-as-real educational outcome claims. |
| LE9-AC13 | Pre-specified reviewed educational study protocol for baseline/follow-up/retention/transfer and appropriate longitudinal school outcomes; consent/assent, authorisation, ethics/legal and hosting gates before real data or research. |
| LE9-AC14 | Separate learner enjoyment/voluntary use, educational outcomes, parent comprehension/value and commercial sustainability measures; no unsupported causal or guaranteed result claims. |
| LE9-AC15 | Permanent Educational Verification Register records exact versions, evidence links, limitations and findings; separate approval/implementation/integration/verification/readiness and outcome evidence; preserve existing status workflow. |
| LE9-AC16 | Critical failure containment and independent recheck, all applicable technical/educational/safety/legal/commercial gates, safe optional holds and explicit founder release decision; no automatic activation or release. |

## 18. Consolidation and handover
LE1–LE9 are complete at the planning level (250 approved requirements). Next: formal Learner Experience Programme consolidation, retain all nine specifications, consolidate founder decision register, map LE requirements and candidate CAR1 links, resolve dependencies/contradictions against consolidated scientific evidence, and feed the Educational Constitution, Master Educational Implementation Plan and Educational Verification Register. Reuse existing issues and priorities: CAR1 #60/PR #62, #42 independent audit, #46 experience audit, #51/#43/#52 educational safeguards, #38 single planner, #20 curriculum/calendar, #27 bilingual parent language, #36 typed-first homework, #41 Pizza Shop, #22 freezes, #63 teaching audio, #34 privacy/legal, #33 hosting, #8/#35 release/auth/device requirements and existing research/verification tracks. Do not restart comprehensive inventory or create duplicate programmes. Preserve founder approvals, existing freeze list, exact marking/evidence rules, all holds, branch/deployment safety and separate authorisations.
Reference sources: [Grade 6 fractions pilot completion](../grade6-fractions-pilot-completion.md) (synthetic only), [WVLL](../wraggies-virtual-learning-laboratory.md), [release-readiness register](../../release/readiness.md), [production-readiness](../../release/production-readiness.md), [founder decision register](../../decisions/register.md), [#51](https://github.com/morras619-cyber/Learners/issues/51), [#42](https://github.com/morras619-cyber/Learners/issues/42), [#46](https://github.com/morras619-cyber/Learners/issues/46), [PR #62](https://github.com/morras619-cyber/Learners/pull/62). Older documents are preserved as historical evidence and must be reconciled against exact current builds before making runtime claims.
Documentation only; no application/database/hosting/engine/production changes, implementation approval, paid services, new collection, real-family research or release. Planning completion is not commercial release readiness.
