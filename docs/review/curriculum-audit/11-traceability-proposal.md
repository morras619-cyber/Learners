# Deliverable 11: Proposed permanent curriculum database and traceability structure

Learners Grades 1-7 Curriculum Accuracy Project. **PROPOSAL ONLY.** Nothing here has been built.
No file in the repository, no migration, no Prisma schema and no content status was changed.

```
Agent: Software Architect and Integration Engineer (reviewer mode)
Task: propose a permanent source register, per-item traceability, conflict and verification records,
      and real curriculum versions, built in small reversible stages
Inputs read: CLAUDE.md, AGENTS.md, PROJECT_STATUS.md (first 60 lines), docs/standards/educational-standards.md (all),
      docs/learners-philosophy.md (all), audit BRIEF.md, prisma/schema.prisma (curriculum part and Mastery,
      ClassTopic, User, AuditLog), first migration CHECK constraints, src/db/seed.ts (lines 1-200),
      src/curriculum/import.ts, topic-map.ts, status.ts, src/practice/import-templates.ts,
      src/questions/import*.ts (version lookups), src/curriculum/browse.ts (active-version filter),
      scripts/curriculum/g4 and g6 Maths transcriptions, build-g4/g5-g7 builders,
      docs/data-inventory.md ("Not personal data"), docs/open-questions.md (Curriculum rows 6-30),
      data/exams/blueprints.json (shape), one question file (shape),
      audit reports CA-1, CA-2 (all), CA-3a..j and CA-4a..c (findings on CAPS columns, prerequisites, pages).
Evidence label for this document: AI-checked (design reasoning by an agent). Nothing here is teacher-reviewed.
git status --short of /home/user/Learners: before = clean (no output); after = clean (no output).
```

---

## Part 1. Plain-language summary for the founder

### 1.1 What we have today (facts, with where they come from)

Learners already does several things well. Each objective is copied word for word, has a page number, and
points at a document. Imports never change wording. New items start as `draft`. Only an admin with two-step
login can approve. Every status change goes to the audit log. These parts should stay.

The audit found these gaps in how we _record_ where things come from:

| #   | Gap                                                                                                                                                                                                                                                                                                                                                                                             | Evidence                                                                    |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| G1  | Everything is stored under one label, **"2026 ATP"**. Only 6 of 80 topic maps come from a 2026 plan. The rest come from 2023/24 plans, 2021 plans or CAPS 2011.                                                                                                                                                                                                                                 | CA1-02; CA-2 section 2; `src/db/seed.ts:128`                                |
| G2  | A document record holds only title, version label, year and file path. There is no issuing body, circular number, URL, file fingerprint, download date or "in force / retained / draft" status. Also, nothing records that Circular S19 of 2025 is why the 2023/24 plans apply in 2026.                                                                                                         | `prisma/schema.prisma:59-78`; CA1-01                                        |
| G3  | Each objective has **one** document and **one** page. Nothing says whether that is the printed page or the PDF page. Life Skills Grades 1-3 use PDF pages; the ATP maps use printed pages.                                                                                                                                                                                                      | `schema.prisma:194-196`; CA4a-33                                            |
| G4  | The CAPS cross-check columns are **empty in every topic map**, so no CAPS counterpart or term difference is recorded.                                                                                                                                                                                                                                                                           | CA-3a N22, CA3d-09, F20 (CA-3e), G-05 (CA-3g), H-13 (CA-3h), CA3i-24, CA-3j |
| G5  | Conflicts are "flags": free text with a `decision` box. The import fills in the decision and sets the date to **the moment of import**. It does not record who decided. A spreadsheet cell can therefore "resolve" a conflict.                                                                                                                                                                  | `src/curriculum/import.ts:228-250`                                          |
| G6  | We have no verification status apart from draft/in_review/approved/retired. So "an AI agent matched this page", "a teacher checked this" and "official documents disagree here" all look the same.                                                                                                                                                                                              | `schema.prisma:23-30`; standards section 2                                  |
| G7  | **0 of 8,134 questions** carry their own source. Blueprints and the Grade 6 ideas file live only in files, and 50 of 96 blueprints cite no page.                                                                                                                                                                                                                                                | CA-2 sections 4, 7                                                          |
| G8  | Prerequisite links: the "Prerequisites" sheet is **empty in all 80 maps**. ATP "prior knowledge" rows are loaded only for Maths Grades 4-7 (207 rows), are not linked to any objective, and the "Checked" column is empty. The importer can only link objectives **inside one spreadsheet**, so a Grade 5 objective cannot be linked to a Grade 4 one.                                          | CA4a-18; `import.ts:213-224` (codes looked up in a per-file map)            |
| G9  | A new year needs **code changes** today. The list of spreadsheets and the active label are written into `seed.ts` (`TOPIC_MAPS`, `ACTIVE_VERSION`). Tests also expect the name "2026 ATP" (`import.db.test.ts:159`, `topic-maps.db.test.ts:177`). Separately, a question id (`authoredKey`) must be unique across _all_ versions, so the same question file cannot be loaded for a second year. | `seed.ts:128-177`; `schema.prisma:373`                                      |
| G10 | A child's progress (`mastery`, `attempts`, `class_topics`) points at a specific objective or topic row. If 2027 is loaded as a full new copy, every child's history stays attached to the 2026 rows.                                                                                                                                                                                            | `schema.prisma:1040-1075`                                                   |

### 1.2 What I propose, in seven ideas

1. **A proper register of documents.** Every CAPS, KABV, ATP, circular, gazette notice, errata, workbook and
   exemplar becomes one record. Each record holds who issued it, its number and date, language, web address,
   file fingerprint (sha256), download date, and its status: in force, retained by circular X for year Y,
   superseded, draft for comment, or unknown. Links between documents are explicit, for example "Circular S19
   of 2025 retains the 2023/24 Grade 6 Mathematics ATP for 2026". CA-1 has already gathered almost all of this
   (sections B-F), so the register can be filled from its tables after a human check.

2. **Several source references per objective.** An objective keeps its main ATP reference and can also have:
   - its CAPS counterpart (page and the term CAPS puts it in);
   - the KABV wording page;
   - any errata.

   Each reference records the printed page, the PDF page, and a short locator in our own words (for example
   "Term 2, weeks 3-4, column 'Common fractions'"). Each objective also gets a **requirement class**:
   COMPULSORY, ILLUSTRATIVE, PREREQUISITE, ENRICHMENT, LATER GRADE or NOT REQUIRED. The class always cites the
   page it rests on.

3. **Conflict records that only people close.** A conflict names both sides: document, page, date, and who
   issued it (gazetted policy, circular, ATP, CAPS). It also has an explanation and a status (open, awaiting
   founder, awaiting teacher, awaiting DBE, resolved). Only a named person can close it: the founder, a
   teacher, a subject advisor, or a written DBE answer. The database refuses "resolved" without those details,
   and no import may ever close one. The CA-1 register K1-K7 and the CA-3 conflicts become the first records,
   all **open**.

4. **A verification log kept apart from approval.** Every objective, question, template link, lesson, idea
   and blueprint can collect verification entries using the six audit statuses:
   - VERIFIED-OFFICIAL;
   - CROSS-CHECKED;
   - CONFLICT;
   - MISSING-SOURCE;
   - NEEDS-CORRECTION;
   - AWAITING-SUBJECT-REVIEW.

   Each entry says who checked (agent, script, teacher, founder), their role, the date, the method and the
   evidence label (AI-checked, Code-verified, Teacher-reviewed, ...). The log **never changes**
   draft/in_review/approved/retired. Agents may add AI-checked entries through a reviewed file, but they can
   never approve. Entries are never edited, only added, so the history stays. Approval stays exactly where it
   is: a human admin, in the admin screen.

5. **Sources on questions, and prerequisites across grades.**
   - A question may name its own source when it contains a fact the objective does not carry (a date in
     History, a science fact, a past-paper style). Otherwise it inherits its objective's source, and that is
     shown, not hidden.
   - Prerequisite links move to their own file, loaded after all grades. Then "Grade 6 angles needs Grade 5 X"
     can be recorded.
   - Each ATP "prior knowledge" row can be matched to the earlier-grade objectives that cover it. CA-4a has
     already done 18 Maths and 3 Technology rows of this matching (AI-checked).

6. **Real versions instead of "2026 ATP".** Separate two ideas that are mixed today:
   - the **plan edition** we imported (for example the 2023/24 Grade 6 Maths ATP);
   - the **academic year set** that children see: "2026 school year", whose basis is Circular S19 of 2025.

   Each year set lists, for each grade and subject, which edition applies and why. In 2027 we load only the
   plans that actually changed. Retained plans are reused, so children keep their history and the same
   questions stay. A new year then needs only new spreadsheets, a small year-set file, and an admin switch.
   No code changes.

7. **Small, reversible stages.** Every database step only _adds_ tables or columns. Nothing is deleted or
   renamed until a later stage proves the new parts work. Each stage can be undone by dropping what it added.

### 1.3 What this costs and what it touches

- **Money:** nothing. Plain PostgreSQL and Prisma, no new service, no new dependency.
- **Children's data (POPIA):** none. Every new table is curriculum data. One small exception is about
  **adults**: if we store teacher reviewers' names and roles, that is personal data about adults. I propose
  storing a reviewer code and role in the database (for example "T-03, Grade 4-6 Maths teacher") and keeping
  names in the signed review pack. If names are stored, `docs/data-inventory.md` must list the field. The
  existing note already covers the reviewer's user ID (`data-inventory.md` "Not personal data" paragraph). No
  learner table changes in any stage below, so the learner part of the data inventory does not change. The
  only exception would be optional Stage T8 (carrying progress across years), which would need its own founder
  decision and inventory review.
- **Risk to the live app:** low if the stages are followed. Children see the same content until Stage T7
  switches how the active set is chosen, and T7 has a "same content before and after" test.

### 1.4 Decisions only the founder can make (open-question lines)

| ID     | Question                                                                                                                                                                                                                            | Why it matters                                |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| D11-Q1 | Display name for the 2026 set. Proposal: "2026 school year (DBE plans per Circular S19 of 2025)". Keep "2026 ATP" only as an internal key until the files are renamed.                                                              | CA1-02                                        |
| D11-Q2 | Choose plan editions plus year sets (recommended; history kept), or a full copy per year with an objective "lineage" map.                                                                                                           | G9, G10                                       |
| D11-Q3 | Should we store teacher reviewers' names, or only a code and role?                                                                                                                                                                  | POPIA (adults)                                |
| D11-Q4 | Display wording for "VERIFIED-OFFICIAL" when only an agent checked it. Standards section 2 forbids "verified" for AI-checked work. Proposal: show "Matches official source (AI-checked)", and keep the status code only internally. | Standards section 2 vs BRIEF wording          |
| D11-Q5 | Later (Stage T9): should approving an objective _require_ a human verification entry and no open conflict? Start as a warning only.                                                                                                 | Changes the approval rule; founder authorises |
| D11-Q6 | Should mastery ever carry over to a changed 2027 objective? Default: no, because the history stays with the old one.                                                                                                                | Learner data; T8                              |

---

## Part 2. Technical appendix

All names below are proposals. Tables live in the `curriculum` schema unless stated. Conventions follow the
existing schema:

- uuid ids;
- `@@map` snake_case names;
- Prisma enums with `@@schema("curriculum")`;
- CHECK constraints and triggers as raw SQL in the migration, each covered by a `*.db.test.ts` (as in
  `20261203162620_init/migration.sql:510-532`).

Before writing any migration, the builder reads the Prisma and Next.js docs in `node_modules/` (AGENTS.md).

### A. Source document register (extends `source_documents`; additive)

New enums:

```
enum SourceKind     { caps kabv atp circular gazette_notice amendment errata policy guideline
                      workbook exemplar past_paper diagnostic_report web_page other }
enum DocumentStatus { in_force retained superseded draft_for_comment withdrawn historical unknown }
enum IssuerLevel    { act_or_regulation gazetted_policy minister_notice dg_circular dbe_plan
                      dbe_support_material provincial other }
enum PageBasis      { printed pdf unknown }
```

New nullable columns on `source_documents`. Existing rows stay valid; the stage after backfill makes the
required ones NOT NULL.

| Column                     | Type                                  | Example / note                                                                                    |
| -------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `key`                      | text, unique                          | `atp-2023-24-math-g6-en`. Stable id that files cite. Never shown to children                      |
| `kind`                     | SourceKind                            | `atp`                                                                                             |
| `issuingBody`              | text                                  | "Department of Basic Education"                                                                   |
| `issuerLevel`              | IssuerLevel                           | `dbe_plan`; S19 = `dg_circular`; GN 42829 = `minister_notice`                                     |
| `documentNumber`           | text?                                 | "Circular S19 of 2025", "GN 1429, GG 42829"                                                       |
| `academicYearLabel`        | text?                                 | as printed: "2023/24", "2026", "2021"                                                             |
| `publicationDate`          | date?                                 | 2025-12-11 for S19. Null if undated (FP LS ATPs, CA-1 §D)                                         |
| `language`                 | text, CHECK in ('en','af')            |                                                                                                   |
| `url`                      | text?                                 | DBE LinkClick URL from CA-1                                                                       |
| `sha256`                   | char(64)?, CHECK `~ '^[0-9a-f]{64}$'` | from CA-1 §F                                                                                      |
| `byteSize`, `pdfPageCount` | int?                                  |                                                                                                   |
| `printedPageOffset`        | int?                                  | printed = PDF − offset where constant (NPPPR: 13; CAPS FP LS: 5, CA4a-33). Null when irregular    |
| `retrievedAt`              | date?                                 | 2026-12-10 for the CA-1 downloads                                                                 |
| `status`                   | DocumentStatus                        | overall status today. Year-specific status goes in `document_applicability`                       |
| `isComplete`               | boolean, default true                 | false for `KABV_IF_Lewensvaardighede_..._INCOMPLETE_2pages` (CA1-14) and DBE mislinks (CA1-06/07) |
| `note`                     | text?                                 | in our own words, no copied passages                                                              |

The existing `versionLabel` keeps the real document version (already correct for most: `build-g5-g7-topic-maps.ts:88`
writes `documentVersion`). Exception: Grade 4 Maths writes `SOURCE.curriculumVersion` (`build-g4-topic-map.ts:80`).
That is correct by chance; CA1-21's test should pin it.

New table **`document_relations`**: `(fromDocumentId, toDocumentId, kind, scope, page, note)`.
`kind` ∈ `retains | supersedes | amends | corrects | repeals | attaches | translates`. `scope` is free text in
our words, for example "Grades R-12 except NS/NST 4-9, Maths 4-5 & 8-9, CAT, IT". Examples seeded from CA-1 §C:

- S19 of 2025 `retains` S33 of 2022 for 2026, PDF p.2;
- S15 of 2024 `retains` S33 for 2025;
- S33 `supersedes` the 2021 recovery plans; this is disputed (K2), so the relation is recorded with a
  `conflictId`;
- CAPS Errata (Gr 12 and SP) `corrects` CAPS SP Maths, PDF pp.72-75;
- S19 scanned copy `attaches` the NST 4-6 and NS 7 2026 plans.

New table **`document_applicability`**: `(documentId, academicYear int, subjectCode, gradeNumber, basis,
basisDocumentId?, conflictId?, note)`. `basis` ∈ `self_titled | retained_by_circular | founder_interim_choice | none_published`.
It answers "which document applies to Grade 6 Maths in 2026, and why". For K1 the row points at the open
conflict instead of pretending to be settled. For 2027 there are **no rows** (CA1-10: MISSING-SOURCE). The
year-set import (section F) refuses a subject-grade with no applicability row unless the founder records
`founder_interim_choice`.

**Content file first.** The register is maintained as a reviewed file, `data/curriculum/sources.json`, validated
by Zod. It holds one entry per document, plus relations and applicability. The database is loaded from it,
following the existing rule that curriculum lives in reviewed files imported into the database. Entries start
with `"evidence": "ai_checked"` and name the CA-1 section they come from.

### B. Per-objective traceability

**`objective_source_refs`** (new):

| Column                                                   | Note                                                                         |
| -------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `id`, `objectiveId` FK Cascade, `documentId` FK Restrict |                                                                              |
| `role` enum                                              | `primary_plan`, `caps_counterpart`, `kabv_wording`, `errata`, `supporting`   |
| `printedPage int?`, `pdfPage int?`                       | CHECK at least one not null; both > 0                                        |
| `pageBasisConfirmed boolean`                             | false when backfilled from today's single `sourcePage` (basis unknown)       |
| `locator text`                                           | short, our words: "T2 wk 3-4, 'Common fractions' column, bullet 2"           |
| `termInSource int?`                                      | CHECK 1-4: the term this document places it in (CAPS vs ATP term comparison) |
| `matchKind enum?`                                        | for counterparts: `same`, `partial`, `wider`, `narrower`, `not_found`        |
| `createdFrom text`                                       | provenance: "backfill", "CA-3b §2", "teacher pack T-03"                      |

Backfill stage: one `primary_plan` row per objective from `objectives.sourceDocumentId/sourcePage`, with
`pageBasisConfirmed = false`. For ATP-based maps, `printedPage = sourcePage`; for LS G1-3 (CAPS 2011),
`pdfPage = sourcePage` per CA4a-33. Both are marked unconfirmed until a teacher or script confirms them. The
old columns stay. A test checks they agree until a later stage removes the duplication. Topic-level
`topic_references` stays as it is. CAPS counterparts are added per objective only where a CA-3 report gives a
page, and those rows stay AI-checked.

**`objective_classifications`** (new; one current row per objective; history via `audit_log`):
`objectiveId PK, class RequirementClass, sourceRefId FK, setByKind ReviewerKind, setByRef text, setAt, evidence EvidenceLabel`.
`enum RequirementClass { compulsory illustrative prerequisite enrichment later_grade not_required }`.
Unclassified = no row. The UI shows "not yet classified", never a default of "compulsory".

**`objective_lineage`** (new, used from the first 2027 plan onward):
`(objectiveId, predecessorObjectiveId, kind, note, recordedBy...)`.
`kind` ∈ `same_text | reworded | split | merged | moved_term | moved_grade | dropped | new`.
It lets reviewers and parents' reports see "this is the 2026 objective under a new plan" without moving any
learner data.

### C. Conflict records (new; replaces the flag workflow over time)

**`curriculum_conflicts`**:

| Column                                                                                                                                                                                                                                                                                                         | Note                                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `code` unique                                                                                                                                                                                                                                                                                                  | reuse audit IDs: "CA1-03", "K1", "CA3b-10"                                                                                                 |
| `kind` enum                                                                                                                                                                                                                                                                                                    | `term_placement, content_difference, document_status, circular_internal, weighting, naming, printing_error, missing_document, terminology` |
| `title`, `explanation`                                                                                                                                                                                                                                                                                         | our words                                                                                                                                  |
| `status` enum                                                                                                                                                                                                                                                                                                  | `open, awaiting_founder, awaiting_teacher, awaiting_dbe, resolved, superseded`                                                             |
| `resolution text?`, `resolvedByKind enum?` (`founder, teacher, subject_advisor, dbe_written`), `resolvedByRef text?`, `resolvedByUserId uuid?` (admin who typed it in), `resolvedAt timestamptz?`, `resolutionEvidence text?` (for example "letter from provincial advisor, 12 Feb 2027, kept in review pack") |                                                                                                                                            |
| `raisedBy text`                                                                                                                                                                                                                                                                                                | "CA-1 agent, 10 Dec 2026" or a reviewer code                                                                                               |

**`conflict_sides`**: `(conflictId, documentId, printedPage?, pdfPage?, locator, claim (≤ 300 chars, own words), issuerLevel, documentDate?)`.
**`conflict_items`**: `(conflictId, itemType, itemKey)`, the objectives, topics or questions affected.

Rules (raw SQL plus tests):

1. CHECK: `status = 'resolved'` requires `resolution`, `resolvedByKind`, `resolvedAt` and `resolutionEvidence`
   to be non-null.
2. CHECK: `resolvedByKind` may never be `agent` (the enum has no such value).
3. A conflict needs at least two sides. Postgres cannot check a row count in a CHECK, so the import validation
   and a db test enforce it. A deferred constraint trigger is possible but adds complexity; only add it if
   tests prove insufficient.
4. **No importer writes `status`, `resolution*`.** A test runs every importer twice over a resolved conflict
   and asserts nothing changed.
5. The existing `curriculum_flags` stay readable. In migration stage T3 each flag is copied into a conflict.
   Any flag with an import-time `decision` gets status `awaiting_founder`, with the old text kept in
   `explanation` as "note recorded at import, decider not recorded". It must **not** become `resolved`, because
   `import.ts:241,248` set `decidedAt` to the import time. After T3, `import.ts` stops writing `decision/decidedAt`.
   That is a behaviour change, listed as a fix.

Every CAPS-ATP disagreement still gets its `docs/open-questions.md` line (CLAUDE.md "flag to the founder"). The
database record is the structured copy, not a replacement.

### D. Verification status, separate from the content lifecycle

```
enum VerificationStatus { verified_official cross_checked conflict missing_source needs_correction awaiting_subject_review }
enum EvidenceLabel      { code_verified ai_checked simulated teacher_reviewed real_child insufficient }
enum ReviewerKind       { agent script teacher founder subject_advisor }
enum ItemType           { source_document objective objective_source_ref topic prior_knowledge question
                          template_link lesson idea blueprint translation diagnostic_item }
```

**`verification_records`** (append-only):

| Column                                                                     | Note                                                                                                                                                                                                                                               |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `itemType`, `itemKey text`                                                 | stable key: objective = `<versionKey>/<code>`; question = `authoredKey`; template link = `<objectiveCode> <templateKey>`; lesson = `<skillCode>/<lang>/<explanation>`; idea = idea id in `grade6_fractions_ideas.json`; blueprint = blueprint `id` |
| `curriculumVersionId uuid?`                                                | where relevant                                                                                                                                                                                                                                     |
| `status VerificationStatus`, `severity enum? (critical, major, minor)`     |                                                                                                                                                                                                                                                    |
| `method text`                                                              | "script page-word match", "PDF page image", "teacher read against ATP p.4"                                                                                                                                                                         |
| `evidence EvidenceLabel`                                                   |                                                                                                                                                                                                                                                    |
| `reviewerKind`, `reviewerRef text`, `reviewerRole text`, `reviewedAt date` | agent name (e.g. "CA-3c"), or reviewer code                                                                                                                                                                                                        |
| `sourceRefId?`, `conflictId?`                                              | FKs                                                                                                                                                                                                                                                |
| `reportRef text?`                                                          | "CA-3b §5, finding CA3b-10"                                                                                                                                                                                                                        |
| `proposedOutcome enum`                                                     | `fix, test, teacher_review, open_question` (standards section 8)                                                                                                                                                                                   |
| `note text?`, `supersedesId uuid?`                                         |                                                                                                                                                                                                                                                    |

Rules:

- Trigger: no UPDATE or DELETE, the same pattern as `audit_log` and `xp_ledger`. Corrections are new rows with
  `supersedesId`.
- CHECK `reviewerKind = 'agent'` ⇒ `evidence = 'ai_checked'`.
- CHECK `reviewerKind = 'script'` ⇒ `evidence IN ('code_verified','ai_checked')`.
- CHECK `evidence = 'teacher_reviewed'` ⇒ `reviewerKind IN ('teacher','subject_advisor')`.
- CHECK `status = 'conflict'` ⇒ `conflictId IS NOT NULL`.
- A view `current_verification` (latest non-superseded row per item) is used by admin screens. It is plain SQL
  and needs no extension.
- **Polymorphic keys have no foreign key.** That is deliberate, because blueprints, ideas and lessons live in
  files. A db test resolves every `itemKey` against the database or the files, and fails on an orphan.

**Separation from `ContentStatus`.** No code path that writes `verification_records` may touch `status`,
`reviewedById` or `reviewedAt`. A test asserts this, for example by recording 50 entries and confirming the
status counts are unchanged. `changeContentStatus` (`src/curriculum/status.ts`) stays the only way to approve.

**Who writes.**

- Agents never get database access. The main session turns an audit report into
  `data/curriculum/verification/<report>.json`, a reviewed file with Zod validation, evidence forced to
  `ai_checked`. The seed loads it.
- Teacher entries come from the signed teacher-review pack, entered by an admin. Admin entry needs the
  existing admin role with two-step login and writes an `audit_log` event, `admin.verification_recorded`.

**Reviewers.** Optional **`content_reviewers`**: `(code unique 'T-03', kind ReviewerKind, role text, subjects text[], userId uuid? → app.users, active boolean)`.
No name column by default (D11-Q3). If the founder wants names stored, add `displayName` and a data-inventory line.

**Mapping the audit labels (watch-out).** CA-3f marks page citations "CROSS-CHECKED (script plus images)". By
the brief, CROSS-CHECKED means "checked against a supporting resource". The seed file must map such
statements to `verified_official` + `ai_checked` + method "script plus page image", and must not copy the
label. Each report needs this per-finding mapping by a human before seeding. That is a teacher-review / main
session task, not automatic.

### E. Question-level citation and prerequisites across grades

**Questions.** Add an optional `source` block to the question JSON schema (`src/questions/formats.ts`) and the
written schema: `{ document: <register key>, printedPage?, pdfPage?, locator, role: 'fact' | 'passage' | 'style_only' | 'wording_basis' }`.
The import resolves `document` against the register and refuses unknown keys. It stores the block in a new
`item_source_refs (itemType, itemKey, documentId, printedPage?, pdfPage?, locator, role)` table. That table is
shared with blueprints (their `sources[]` already name documents by title; the change replaces titles with
keys) and lessons/ideas (the ideas file already has 3 source entries).

- Questions without a block inherit their objective's refs. The admin and review sheets show "source:
  inherited from objective X, page N", so nothing is silently unsourced.
- Third-party material (Siyavula, publishers) may never be a `fact` source for copied text. `style_only` is
  allowed, as for the ANA papers in blueprints.

**Prerequisites.** Keep `objective_prerequisites`. Add columns:

- `kind enum (atp_prior_knowledge, caps_stated, teacher_judgement)`;
- `sourceRefId?`;
- `priorKnowledgeId?`;
- `evidence EvidenceLabel`.

Load links from a new file, `data/curriculum/prerequisites/<subject>.json`, **after all topic maps**,
resolving codes across the whole version (or year set). This fixes G8. The spreadsheet "Prerequisites" sheet
stays readable for compatibility.

- `kind = teacher_judgement` requires a teacher reviewer reference, because only teachers add links (schema
  comment line 298).
- Agent-proposed links (for example CA4a-10, Grade 5 angles) go in as `verification_records` with
  `awaiting_subject_review`, not as links.

New **`prior_knowledge_matches`**: `(priorKnowledgeId, objectiveId?, verdict present|partial|activity_only|missing|form_differs, evidence, reviewerRef, reportRef)`.
Seed from the CA-4a §5 table (18 Maths rows; the Technology rows wait until those ATP rows are imported,
CA4a-18).

Extend the topic-map importers to load the ATP prior-knowledge rows that are not imported today (CA4a-18):

- Maths G1-3: 4 "PREVIOUS KNOWLEDGE" rows each;
- LS G4-6;
- Technology G7: 9 rows;
- EMS G7: 4 rows;
- the four CA art forms in G7.

Copy them word for word with pages. This is a content stage, not a schema stage. The `DiagnosticSkillEarlier`
links stay untouched (a separate, live system).

### F. Real versions and a 2027 import without code changes

Current behaviour: `curriculum_versions.name` = "2026 ATP" is both the import key and the label shown in admin
(`src/app/admin/page.tsx:60`). `browse.ts:62,217` filters topics by `curriculumVersion.isActive`.

**Recommended (D11-Q2, option "editions + year sets"):**

1. Treat the existing `curriculum_versions` rows as **plan editions** (import batches). Add `displayName`,
   `importedAt` and `note`. The existing row keeps its key "2026 ATP" for now and gets the display name
   "Learners edition 1 (imported 2026; plans of several years)". Nothing that references it changes.
2. New **`academic_year_sets`**: `(id, year int unique, displayName, basisDocumentId → S19 of 2025, status draft|active|archived, activatedAt, activatedById)`.
   A partial unique index ensures at most one active set (plain Postgres: `CREATE UNIQUE INDEX ... WHERE status = 'active'`).
3. New **`academic_year_set_members`**: `(setId, subjectId, gradeId, curriculumVersionId, applicabilityId → document_applicability)`,
   with PK `(setId, subjectId, gradeId)`.
4. Browse queries change from "topic's version is active" to "topic's (version, subject, grade) is a member
   of the active set". This is a small, contained change in `browse.ts` plus the demo seeds. It is the one
   code change that makes later years data-only.
5. **Manifest instead of hard-coded lists.** `data/curriculum/years/2026.json` lists, for each grade and
   subject: the topic-map file, names file, template file, question files and applicability basis.
   `seed.ts` reads every year manifest. `TOPIC_MAPS`, `QUESTION_TEMPLATE_FILES` and `ACTIVE_VERSION` disappear.
   Activation stays an explicit admin action, audited, and never automatic in production.
6. **2027:** when DBE publishes 2027 plans or a retention circular:
   - Add the documents to `sources.json`, with relations and applicability.
   - Transcribe only the changed plans into new topic maps under a new edition key, e.g. "2027 edition".
   - Write `years/2027.json`. Retained subject-grades point at the existing edition, so the same objectives,
     the same questions (no `authoredKey` clash) and children's history all stay.
   - Changed subject-grades get `objective_lineage` rows (draft, for teacher review) and new question ids.
   - Activate. **No code change.** A test loads a fixture year manifest with one changed and one retained
     plan to prove it.

**Alternative (full copy per year):** simpler to explain, but it doubles about 6,600 objectives and 8,100
questions every year. It needs `authoredKey` uniqueness changed to per version (a schema change). It also
leaves every child's mastery on last year's rows unless learner data is migrated (D11-Q6, POPIA review). I do
not recommend it.

**Label fix without touching 184 text files and 80 spreadsheets now.**

- Stage T1 adds `displayName`; the admin and review sheets show the display name, and every document's own
  `versionLabel` next to each topic.
- Renaming the internal key "2026 ATP" in the files can follow later as a mechanical stage, or never. The key
  is not shown to people once the display name exists.
- The tests that pin "2026 ATP" (`import.db.test.ts:159`, `topic-maps.db.test.ts:177`) are updated only in the
  stage that changes what they check, never weakened.

### G. Migration path (order of work; each stage = one build-and-check stage, `npm run ci` green, stop for approval)

| Stage         | What                                                                                                                                                                                                                                                                                                      | Schema?                 | Reversible by                                                                                         | Seed data from audit                                                                                                                                                                                                                       |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **T0**        | No schema change. Adds `data/curriculum/sources.json` with Zod schema and tests: every topic-map/names/blueprint document title resolves to a register entry; every file `sha256` matches; every transcription SOURCE has documentName + documentVersion (CA1-21); page basis declared per map (CA4a-33). | none                    | deleting the file and tests                                                                           | CA-1 §B, §C, §D, §F (≈ 61 audit downloads + the repo's ATP/KABV/CAPS files; hashes already computed)                                                                                                                                       |
| **T1**        | Additive columns on `source_documents`; `document_relations`; `document_applicability`; `curriculum_versions.displayName`. The admin shows the display name and document versions.                                                                                                                        | additive                | drop new tables/columns (write the down-SQL with `prisma migrate diff`; Prisma has no automatic down) | CA-1 §C relations; §D applicability for 2026, including conflict pointers K1-K3                                                                                                                                                            |
| **T2**        | `objective_source_refs` + backfill (`primary_plan`, unconfirmed basis); `objective_classifications` (empty).                                                                                                                                                                                              | additive                | drop tables                                                                                           | CAPS counterpart pages given in CA-3a..j section 2/3 tables, as AI-checked rows only after a human maps them                                                                                                                               |
| **T3**        | `curriculum_conflicts`, `conflict_sides`, `conflict_items`; copy flags (never as resolved); `import.ts` stops writing `decision/decidedAt`.                                                                                                                                                               | additive + importer fix | drop tables; restore the importer lines                                                               | CA-1 K1-K7 and CA1-xx conflicts; CA-3/CA-4 conflict findings, deduplicated against CA-1 IDs as the brief says                                                                                                                              |
| **T4**        | `verification_records` (append-only trigger), `current_verification` view, `content_reviewers` (code + role only). Read-only admin page; admin entry form with audit event.                                                                                                                               | additive                | drop                                                                                                  | Per-report JSON from CA-1..CA-4 findings tables: status, severity, method, report ref; evidence always `ai_checked`; e.g. CA-3c 113 objective page citations, CA-3e 945, CA-3g 1,263, CA-3h 390, CA-3j 1,012 (all AI-checked page matches) |
| **T5**        | Prerequisites file + columns; `prior_knowledge_matches`; import the missing ATP prior-knowledge rows (content).                                                                                                                                                                                           | additive                | drop; remove rows                                                                                     | CA-4a §5 (18 Maths rows)                                                                                                                                                                                                                   |
| **T6**        | Optional `source` on questions, written questions, blueprints, ideas; `item_source_refs`.                                                                                                                                                                                                                 | additive                | drop                                                                                                  | CA-2 O10; blueprints' existing `sources[]` (49 with pages)                                                                                                                                                                                 |
| **T7**        | `academic_year_sets` + members; manifest-driven seed; browse change; pinned-label tests updated deliberately.                                                                                                                                                                                             | additive + code         | switch browse back; drop tables                                                                       | `years/2026.json` derived from CA-2 section 2 and CA-1 §D                                                                                                                                                                                  |
| T8 (optional) | Mastery carry-over across lineage                                                                                                                                                                                                                                                                         | **learner data**        | n/a                                                                                                   | needs founder + lawyer-checklist review; not proposed now                                                                                                                                                                                  |
| T9 (later)    | Approval guard: warning, then a possible rule (D11-Q5)                                                                                                                                                                                                                                                    | code                    | revert                                                                                                | n/a                                                                                                                                                                                                                                        |

Order rationale: T0 delivers most of the checking value with no database change. T1-T4 give the founder the
register, the conflicts and the verification view before any content is corrected. T7 comes last because it
is the only stage that changes how children's content is selected.

### H. Tests required (Vitest, `*.test.ts` / `*.db.test.ts` next to the code)

1. **Every objective has a valid source.** Each objective has at least one `primary_plan` ref whose document:
   - exists in the register;
   - has `sha256`, `url` or `fileRef`;
   - is `isComplete`;
   - has a status other than `withdrawn`.

   The page must be > 0 and ≤ `pdfPageCount` (printed page ≤ count − offset). The test fails when any
   objective lacks one. Same for topics, prior-knowledge rows and translations.

2. **No item shows "approved" without a human reviewer.** For every topic, objective and question with
   `status = 'approved'`:
   - `reviewedById` is not null and points to an admin user with two-step login;
   - an `audit_log` event `admin.content_status_changed` exists for it.

   Also: no `verification_records` row with `reviewerKind = 'agent'` is the only evidence cited on an
   approved item's review screen. (The approval rule itself stays unchanged until D11-Q5.)

3. Verification writes never change `status/reviewedById/reviewedAt` (before/after counts).
4. `verification_records` is append-only: UPDATE and DELETE raise errors (trigger test, as for `audit_log`).
5. CHECKs: agent ⇒ ai_checked; teacher_reviewed ⇒ teacher/advisor; conflict status ⇒ conflictId.
6. Conflicts: "resolved" without decider, date and evidence is rejected; each conflict has ≥ 2 sides; no
   importer changes `status/resolution*` (run all importers twice).
7. Register: unique `key`; valid sha256 format; every `retains/supersedes` relation names existing documents;
   every `document_applicability` row for the active year exists for every member of the active set.
8. Year sets:
   - at most one active (partial unique index);
   - seeding the 2026 manifest gives the same topics, objectives and questions visible per grade and subject
     as before T7 (snapshot of counts and codes);
   - a fixture 2027 manifest with one retained and one changed plan imports with no code change, keeps the
     retained objective ids, and refuses a subject-grade with no applicability row.
9. Polymorphic keys: every `itemKey` in `verification_records`, `conflict_items` and `item_source_refs`
   resolves (DB or file).
10. Prerequisites: cross-grade codes resolve; no cycles (graph check in test); no self-links (existing CHECK).
11. Question `source` blocks: unknown register key is refused; `style_only` sources are never shown to
    children as facts.
12. Authorization: verification and conflict admin actions require admin + two-step login (as in
    `status.ts`), and each writes an audit event.
13. Seed performance: the full seed stays inside the existing `FULL_SEED` 120 s budget; if not, the
    founder is told rather than the timeout silently raised.

Reminder (BRIEF rule 7): these tests prove the _records_ are complete and consistent. They do not prove the
curriculum is right. Only the cited pages and teacher review do that.

### I. Risks

| Risk                                                                                          | Mitigation                                                                                                                                        |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Old columns (`objectives.sourcePage`) and new refs drift apart                                | Equality test until a later stage retires the old columns, with founder approval                                                                  |
| Polymorphic `itemKey` has no foreign key                                                      | Resolution test (H9); keys documented per item type                                                                                               |
| Audit labels seeded wrongly (e.g. CROSS-CHECKED misuse, "VERIFIED" wording)                   | Human mapping of each report before seeding; display wording per D11-Q4; evidence forced to ai_checked for agent rows                             |
| Seeding thousands of AI-checked rows makes content look checked                               | UI always shows the evidence label next to the status; counts split by evidence label; "Teacher-reviewed" count shown separately (likely 0 today) |
| Import silently "resolving" conflicts (as flags do now)                                       | CHECK + importer test (H6); importer no longer writes decisions                                                                                   |
| T7 changes what children see                                                                  | Before/after snapshot test; T7 is its own stage with a hand check of each grade's subject list                                                    |
| Teacher names stored                                                                          | Code + role by default (D11-Q3)                                                                                                                   |
| Schema-change rule: no schema change without founder approval (PROJECT_STATUS standing rules) | Every T-stage with "additive" is a founder-approved stage; this deliverable approves nothing                                                      |
| 2027 plans arrive mid-year or partly (as S19 did for 2026)                                    | Applicability rows per subject-grade; missing ones block activation instead of guessing (CA1-10)                                                  |

### J. What must not be touched by this work

- The Learning Brain and the evidence rules (`src/learning/brain.ts`, `src/diagnosis/evidence.ts`).
- The locked tests (`quality.lock.test.ts`, `outcomes.lock.test.ts`), the frozen simulations, and the hidden
  sets.
- The diagnostic skill tables.
- All learner (`app`) tables, except optional T8.
- Content wording and statuses. Imports keep "never reword, never approve".

---

## Part 3. Findings and proposed outcomes (standards section 9)

```
Agent: Software Architect (reviewer)   Task: Deliverable 11 traceability proposal   Inputs read: listed in header
```

Verdicts:

- Source register completeness in the database: **FAIL**. Six fields only; no status, relations, hash or URL
  (G2). Method: schema read.
- Per-objective traceability: **FAIL**. One document and one page; page basis mixed; CAPS columns empty
  (G3, G4). Method: schema plus CA-3 reports.
- Conflict handling: **FAIL**. Import sets `decidedAt` at import time with no decider (G5). Method: read
  `import.ts:228-250`.
- Verification kept separate from approval: **INSUFFICIENT EVIDENCE**. No verification record exists at all
  (G6).
- Question-level citation: **FAIL**. 0/8,134 (G7). Method: CA-2.
- Cross-grade prerequisites: **FAIL**. Empty sheets, and the importer cannot resolve cross-file codes (G8).
  Method: code read plus CA-4a.
- New year without code change: **FAIL**. Hard-coded lists and label in `seed.ts`; global `authoredKey`
  uniqueness (G9). Method: code read.
- POPIA impact of the proposal: **PASS** for learner data (no app-table change in T0-T7). **HUMAN REVIEW
  REQUIRED** if teacher names are stored (D11-Q3). Method: schema plus `data-inventory.md`.

Proposed outcome per finding:

| ID     | Finding                                                                             | Outcome                                                                                  |
| ------ | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| D11-01 | G1/CA1-02 misleading "2026 ATP" label                                               | open-question D11-Q1, then fix in T1 (display name)                                      |
| D11-02 | G2 thin document records; S19 retention not recorded                                | fix (T0 register file, T1 columns) + test H1, H7                                         |
| D11-03 | G3 page basis unknown / mixed                                                       | fix (T2 printed/pdf pages) + test (T0 page-basis declared per map)                       |
| D11-04 | G4 CAPS counterparts absent                                                         | fix (T2 refs seeded from CA-3, after human mapping) + teacher-review of each counterpart |
| D11-05 | G5 import auto-fills flag decisions with import time and no decider                 | fix (T3 importer) + test H6                                                              |
| D11-06 | G6 no verification record separate from approval                                    | fix (T4) + tests H2-H5                                                                   |
| D11-07 | G7 questions/blueprints without own source                                          | fix (T6) + test H11                                                                      |
| D11-08 | G8 prerequisites cannot cross files; prior-knowledge rows missing for most subjects | fix (T5) + test H10; teacher-review of every link                                        |
| D11-09 | G9 new year needs code changes; `authoredKey` globally unique                       | open-question D11-Q2, then fix (T7) + test H8                                            |
| D11-10 | G10 learner history tied to version-specific rows                                   | open-question D11-Q6 (no action proposed)                                                |
| D11-11 | "VERIFIED-OFFICIAL" wording vs standards section 2                                  | open-question D11-Q4                                                                     |
| D11-12 | Audit label misuse risk when seeding (e.g. CA-3f "CROSS-CHECKED")                   | teacher-review/main-session mapping before T4 seed                                       |

Not checked / limits:

- I did not read the full Prisma docs or the Next.js docs in `node_modules/`. A builder must do so before T1
  and T7 (AGENTS.md).
- I did not run the database, the seed or `npm run ci`. No live status counts were read.
- I did not open the 80 spreadsheets. Facts about them come from CA-2/CA-3/CA-4 (AI-checked).
- I did not measure the seed-time impact.
- `prisma migrate` down-migration behaviour was not tested.
- Whether the browse change in T7 touches more files than `browse.ts` and the demo seeds needs a full grep at
  build time.
- The per-report counts of statuses in the audit reports were not tallied as findings, so seed sizes in
  section G are indicative.
