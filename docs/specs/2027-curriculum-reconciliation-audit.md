# CRA2027 — 2027 Curriculum Reconciliation Audit
**Commissioned by founder: 16 December 2026. Handoff to Claude: 17 December 2026. Status: READY FOR AUDIT; implementation NOT authorized by this brief.**
Product: Wraggies (repository Learners), South Africa, Grades 1–7, Afrikaans and English. Audit applies to the entire product, not merely Pizza Shop V2. Start with CRA1 and CRA2, continue through the read-only audit deliverables, then stop at the founder approval gate before modifying content or runtime behavior.

## 1. Objective and official trigger
Establish a reliable, evidence-backed 2027 curriculum baseline and reconcile it against what Wraggies actually serves. Distinguish statutory CAPS/KABV content from annual sequencing, teaching time, assessment requirements and the official school calendar. Do not assume that a 2027 ATP replaces CAPS or that every existing 2026-labelled topic needs rewriting.
DBE Circular S19 of 2026 announces revised ATPs for Mathematics Grades 6–8, Social Sciences Grades 4–9, and Physical Sciences Grade 11. The in-scope priority is six grade-subject combinations (Mathematics 6–7; Social Sciences 4–7), equivalent to ten grade-component combinations when Geography and History are separate. Verify the full circular, its annexes, retention clauses, exceptions, assessment changes, and any subsequently published corrections before finalizing the scope. Older ATPs may still apply by explicit retention; do not assume that filename year is academic applicability.
Initial primary-source leads (re-check live; direct file download and full PDF inspection required):
- DBE ATP index: https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPs.aspx
- Circular S19 of 2026: https://www.education.gov.za/Portals/0/Documents/curriculum%20docs/2027%20ATPs/S19%20OF%202026.pdf?ver=2026-11-25-104800-000
- Intermediate Phase: https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsIP.aspx
- Senior Phase: https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsSP.aspx
- Grade 6 Maths 2027: https://www.education.gov.za/Portals/0/Documents/curriculum%20docs/2027%20ATPs/ATP%202027Grade%206_Mathematics_Term%201-4.pdf?ver=2026-11-24-160200-000
- Grade 7 Maths 2027: https://www.education.gov.za/Portals/0/Documents/curriculum%20docs/2027%20ATPs/ATP%202027%20Grade%207_Mathematics_Term%201-4%20.pdf?ver=2026-12-03-161438-787
- Grade 6 Social Sciences 2027: https://www.education.gov.za/Portals/0/Documents/curriculum%20docs/2027%20ATPs/ATP%202027%20Gr%206%20Social%20Sciences.pdf?ver=2026-12-03-161438-870
- 2027 Social Sciences Programme of Assessment Grades 4–9: https://www.education.gov.za/Portals/0/Documents/curriculum%20docs/2027%20ATPs/2027%20PROGRAMME%20OF%20ASSESSMENT%20SOCIAL%20SCIENCES%20GRADES%204-9.pdf?ver=2026-11-24-160600-000
- Locate remaining Grade 4, 5 and 7 Social Sciences ATPs, Maths assessment schedules, 2027 school calendar, prior applicable 2026 ATPs and relevant official English/Afrikaans CAPS/KABV. Include Foundation Phase index via DBE ATP landing page. A URL version timestamp is not proof of upload date. If the DBE index labels a file 2026 but the PDF title is 2027, preserve the discrepancy and independently resolve it.
The preparer verified the circular scope and availability of relevant index/assessment entries using DBE search excerpts, but direct full-document retrieval failed in that session. Therefore no source lead is deemed fully verified and no definitive topic-level change is claimed here.

## 2. Scope / priority order
| Priority | Grade | Subject/components | Reason |
|---|---|---|---|
| P0 | 6 | Mathematics / Wiskunde | revised ATP; teaching engine and Pizza Shop dependency |
| P0 | 7 | Mathematics / Wiskunde | revised ATP; fractions, percentages, financial contexts |
| P0 | 4 | Social Sciences: History and Geography | revised ATP and assessment programme |
| P0 | 5 | Social Sciences: History and Geography | same |
| P0 | 6 | Social Sciences: History and Geography | same |
| P0 | 7 | Social Sciences: History and Geography | same |
| P1 | 1–7 | Every other offered grade-subject and language stream | verify retention, exceptions and assessment/calendar changes; do not blindly regenerate content |
Grades 8+ are outside product scope, except to detect concepts wrongly assigned to Grade 7 or cross-grade prerequisite changes. All four terms, both delivery languages, HL/FAL and Creative Arts streams where offered. Include Mathematics, languages, Life Skills/Orientation, NST/NS, EMS, Technology, Creative Arts, Social Sciences as applicable. Explicitly reconcile older 2021/2023–24/2011-based source maps and the 2026-labelled maps against applicable 2027 authority. Do not silently use old source maps as proof of current applicability.

## 3. CRA1 — Repository baseline and authoritative source registry
- Inspect current branches main, integration, learners-mobile-development, learners-reading-reconciliation and other relevant active branches; record exact heads and current dirty state. Select a reconciled baseline by evidence, not default-branch assumption. Preserve approved changes. Create a dedicated audit branch (suggest learners-2027-curriculum-audit) from the agreed baseline; never overwrite or force-push.
- Inventory docs/sources/, data/curriculum/ topic maps and question templates, curriculum profiles, question banks, generators, validation scripts, assessment blueprints, teaching-engine topic/skill mappings, UI term/week logic, backend imports and mobile curriculum routing. Paths and counts must be verified against actual tree, not conversational totals. Include all relevant branch drift and database import version metadata obtainable without accessing/modifying production.
- Obtain official PDFs from DBE and verify full pages (including visual tables, footnotes and annexes). Save original bytes under a versioned source folder such as docs/sources/2027/ when permitted; preserve originals and licensing/provenance. Record canonical URL, document title, language, grade, subject/component, publication/effective date when confirmed, retrieval date, SHA-256, page count, relevant page/section, supersedes/retains relationship and conflicts. Check official English/Afrikaans versions where available. Use provincial official documents only with clear national applicability/provenance. Third-party mirrors are supporting leads, not authority. Never fabricate missing PDFs, dates or translations.
- For every offered grade-subject stream, assign revised_2027, retained_by_circular, separately_revised, or unresolved with supporting source/page. Missing/ambiguous documents are explicit blockers, not silently filled.

## 4. CRA2 — Semantic old-to-new reconciliation (read-only)
- Start with Grade 6 and 7 Mathematics, then Grades 4–7 History and Geography. For each source topic and skill, compare prior applicable 2026 sequence with 2027. Use official source page, table row, term/week, prescribed skill, scope limits, prerequisite, time allocation, revision and assessment details. Account for partial weeks and official calendar. Do not infer new topics from changed wording alone.
- Classify unchanged, moved_term, moved_week, wording_only, scope_expanded, scope_reduced, added, removed_from_ATP, prerequisite_changed, assessment_only, calendar_only, ambiguous; permit multiple tags where needed. Removed from ATP does not automatically mean removed from CAPS.
- Cross-map to current stable topic/skill IDs and question/template references. Handle split/merge many-to-many mapping explicitly. Keep permanent IDs and evidence history; propose aliases/migrations only when necessary.
- Produce bilingual mapping with accurate Afrikaans terminology; cite official KABV if available, otherwise mark translation pending educator review. Do not translate by altering underlying skill meaning.
- Assess all remaining grade-subject combinations for source applicability and changed requirements. Report verified unchanged coverage with evidence rather than assuming it.
- Output machine-readable CSV/JSON with at least: grade, subject, component, language, curriculum_year, old_source_id/page/topic/term/week, new_source_id/page/topic/term/week, stable_topic_id, skill_id, change_type, old/new bounds, assessment implication, prerequisite, affected files, affected question IDs, status, rationale, reviewer, recommended action.

## 5. CRA3 — Full application impact analysis and migration design (read-only)
- Enumerate impacted question records and generators by stable IDs and content fingerprints, not titles; distinguish unchanged reusable items, remapping only, content edits, new content, retired-from-current-year (never physical deletion), and review-only. Check answer keys, distractor plausibility, units, age-appropriate notation, exam scope, mark allocations, bilingual consistency and links. Inspect generated items as well as static content. Preserve approved reading passages, names, illustrations, templates and unrelated content.
- Trace source-to-map-to-question-to-skill-to-runtime dependencies: parent dashboard, Practice Centre, daily mission, class-this-week, lessons, memory checks, exams, progress reports, Homework Helper, game mechanics and any backend/mobile/web branch divergence. Audit calendar/year rollover, enrolled grade vs curriculum version and revision routing. Verify Grade 6 fractions engine v4 and PS2 Pizza Shop release gates; do not treat demo game events as mastery. Map PS2's 28 grade/term profiles to applicable 2027 teaching permissions only after source validation.
- Verify 2027 Social Sciences assessment requirements separately for History and Geography; mid-term/end-term distinction, paper structure, marks and weightings, source-based/paragraph tasks, and exam coverage where prescribed. Do not reproduce copyrighted assessment passages or claim official papers.
- Recommend additive versioned curriculum metadata: stable skill identity plus academic-year schedule, source version and approval status. Preserve prior learner attempts, immutable decisions, learning journeys, memory dates and past-year reports. Distinguish grade promotion from curriculum rollover; never automatically reset mastery, change grade or expose unapproved topics. Define explicit handling for historical review and out-of-sequence class progress, including unknown year/topic (fail closed for new content).
- Inspect data model/importer for collisions, migration risks, shared Neon branch and rollback. Provide dry-run-only impact counts and proposed version switching. No database writes, migration execution, deployment, production access or connection changes. No paid API usage without founder approval.

## 6. CRA4 — Validation plan and approval package (read-only)
- Create reproducible checks for source registry completeness; one-to-many mapping integrity; no orphan question/skill IDs; stable fingerprints for unchanged content; all affected items accounted for; both languages; all terms; correct week/date/academic-year boundaries; term-gated new content and allowed revision; correct assessment scope; generator bounds and marking; no future-grade leakage; no regression for 2026; family isolation and retained learner histories. Explicitly test source ambiguities and version fallback behavior. Do not equate test passage with educator approval.
- Run existing non-destructive local tests when possible; identify pre-existing failures separately. If code/tests cannot run, state reason and report NOT RUN rather than inventing results. No integration or DB changes during audit.
- Review high-risk topic changes manually, and arrange a qualified educator review as a release gate (not a claim review has happened).
- Report baseline counts, affected counts (unique IDs, not duplicated translation rows), unresolved sources, confidence, exact changed topic examples with citations, risk register, proposed migration sequence and rollback plan. Report by grade, subject/component, term, language and impact category. Reconcile counts and explain discrepancies. Founder decides whether to approve implementation in a separate phase.

## 7. Deliverables and naming
Use a clearly labelled reports/2027-curriculum-reconciliation/ (or existing repo audit convention) with:
00-founder-summary.md (plain-language priorities, counts, decisions and blockers)
01-baseline-inventory.json (branch SHAs, content fingerprints, counts, paths)
02-source-register.csv (verified source provenance and applicability; missing sources explicitly flagged)
03-topic-reconciliation.csv or .json (all scoped streams; complete schema from CRA2)
04-question-impact.json (unique IDs, source fingerprints, change category and reason)
05-app-and-assessment-impact.md (all downstream dependencies and assessment requirements)
06-versioning-migration-and-rollback.md (proposal, no execution)
07-validation-and-educator-review.md (checks, evidence, limitations and acceptance)
08-implementation-backlog.md (sequenced, estimates in work units, owner/decision gates; no assumed approval)
Include source page anchors and repo paths/line numbers/commit hashes. Prefer deterministic scripts for repetitive counts and audit artifacts; do not change runtime behavior or data. Commit only audit documentation, verified sources where allowed and standalone read-only audit scripts to isolated branch after checking diff; no merge/deploy. If branch policy or permissions prevent commit, report exact blocker and provide local artifacts.

## 8. Implementation after separate founder approval (NOT part of current commission)
CRA5: versioned maps and controlled migration on isolated development branch.
CRA6: bilingual question/assessment and generator reconciliation, using approved sources.
CRA7: runtime versioning and mobile/web/teaching-engine/game synchronization.
CRA8: comprehensive QA, independent educator sign-off, controlled preview and approved release.
Keep 2026 baseline intact and 2027 gated. Production changes, shared Neon writes, migrations, release and bulk content generation require separate explicit approval. PS2B consumes the validated Math sources and mappings from CRA2; don't certify game profiles before this dependency is resolved.

## 9. Definition of audit done
All six priority grade-subject combinations (ten component combinations) reconciled across four terms; all other offered streams have documented applicability or explicit blockers. Complete traceable source and topic mapping, unique affected item counts, preserved IDs/content, bilingual review status, downstream impact, migration/rollback design, no unauthorized changes, report and audit commit links. Missing authoritative sources or teacher sign-off mean release is blocked even if audit deliverables are complete. Stop at CRA4 and present findings for founder review.

## Claude start instruction
Read this brief completely. Begin CRA1 on the actual repository, verify the official 2027 documents and inspect the current branch state. Proceed through CRA2–CRA4 as a read-only, evidence-backed audit. Prioritize Grade 6–7 Mathematics, then Grade 4–7 History and Geography. Preserve every existing approved asset, question ID, learner record and teaching-engine decision. Do not modify the question bank, curriculum maps, runtime or database, and do not deploy or merge. Commit only the audit deliverables on the dedicated audit branch. Report exact sources, findings, counts, blockers, tests actually run and links, then stop for founder approval.
