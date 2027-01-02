# A-CAL-1: 2027 term dates and revised plans: source check and local rehearsal

CAR1 assignment A-CAL-1 (register CAL-07, CAL-08, CUR-05; issue #20), 24 December 2026.

- **Read-only, apart from local throwaway test databases** and a temporary permission change on the local test login, removed straight after (section 3). No hosted, preview, Neon or shared
  database was touched.
- **Nothing in the app changed.**
- **The hosted import goes to the founder for approval** (section 4).

## 1. Term dates (school calendar 2027)

**Source:** "2027 Calendar for Public Schools", Government Gazette No. 52178
(`docs/sources/calendar/Gazette_52178_2027_School_Calendar.pdf`; an identical copy, same SHA-256, is at `docs/sources/2027/2027_School_Calendar_Gazette_52178.pdf`, the path in the register). The document is one page: PDF page 1, printed Gazette page 4. The quote is from its "Summary of 2027 calendar for public schools" table.

| Term | Gazette (quoted)               | App (`src/lib/school-calendar-data.ts`) | Match |
| ---- | ------------------------------ | --------------------------------------- | ----- |
| 1    | "(11)13 January – 19 March"    | 2027-01-13 to 2027-03-19                | Yes   |
| 2    | "06 April – 25 June"           | 2027-04-06 to 2027-06-25                | Yes   |
| 3    | "20 July – 22 September"       | 2027-07-20 to 2027-09-22                | Yes   |
| 4    | "05 October – 08(10) December" | 2027-10-05 to 2027-12-08                | Yes   |

- **Bracketed dates.**
  - The Gazette's colour key marks 11-12 January and 9-10 December as "Days for administration". The bracketed dates add exactly those days, and the app already stores them as administrative days (`src/lib/school-calendar-data.ts`).
  - That the unbracketed dates are the learner dates is our reading; the Gazette does not say so.
  - The app uses the unbracketed dates.
  - The question stays open with the DBE (`reports/2027-curriculum-reconciliation/20-dbe-clarification-letter.md`,
    question 3).
- **Same file as the DBE's:** the stored PDF's SHA-256 equals the DBE download, re-checked today.

## 2. Revised 2027 plans and related sources

**Re-downloaded from the DBE website today (www.education.gov.za, HTTP 200; addresses, times and hashes in `a-cal-1/download-check.log`).** Each is
byte-for-byte the stored file and the hash in `reports/2027-curriculum-reconciliation/02-source-register.csv`.

| Register id   | Document                                           | Stored file                                                    |
| ------------- | -------------------------------------------------- | -------------------------------------------------------------- |
| CAL-2027      | 2027 school calendar (Gazette 52178)               | `docs/sources/calendar/Gazette_52178_2027_School_Calendar.pdf` |
| SS4-2027      | 2027 ATP, Social Sciences Grade 4                  | `docs/sources/2027/2027_ATP_Social_Sciences_Grade_4.pdf`       |
| SS5-2027      | 2027 ATP, Social Sciences Grade 5                  | `docs/sources/2027/2027_ATP_Social_Sciences_Grade_5.pdf`       |
| SS6-2027      | 2027 ATP, Social Sciences Grade 6                  | `docs/sources/2027/2027_ATP_Social_Sciences_Grade_6.pdf`       |
| SS7-2027      | 2027 ATP, Social Sciences Grade 7                  | `docs/sources/2027/2027_ATP_Social_Sciences_Grade_7.pdf`       |
| CAPS-SP-MATHS | CAPS Senior Phase Mathematics 7-9 (2011)           | as in the register                                             |
| CAPS-IP-SS    | CAPS Intermediate Phase Social Sciences 4-6 (2011) | as in the register                                             |

**Not re-downloaded today.**

- **Why:** the DBE's ATP index page refuses automated requests (HTTP 403), and the register gives no direct address for these files. The Social Sciences Grade 4 and 6 files were found by following the same address pattern as Grades 5 and 7; the same pattern for Mathematics returned "not found" (logged).
- **What still holds:** each stored file still equals the hash recorded when it was downloaded on
  16 December 2026. They have not changed in the repository, but nobody has re-compared them with
  the live DBE site since then.

| Register id | Document                                                      | Stored file (SHA-256 prefix)                                            |
| ----------- | ------------------------------------------------------------- | ----------------------------------------------------------------------- |
| M6-2027     | 2027 ATP, Mathematics Grade 6                                 | `2027_ATP_Mathematics_Grade_6.pdf` (ae3c224dc611)                       |
| M7-2027     | 2027 ATP, Mathematics Grade 7                                 | `2027_ATP_Mathematics_Grade_7.pdf` (828d5629ac2d)                       |
| POA-SS-2027 | 2027 Programme of Assessment, Social Sciences Grades 4-9      | `2027_Programme_of_Assessment_Social_Sciences_Gr4-9.pdf` (8b472c8469ae) |
| S19-2026    | Circular S19 of 2026 (retention of the 2023/24 ATPs for 2027) | `2026_Circular_S19_Retention_and_Revised_ATPs_2027.pdf` (3b715b9f159c)  |

- **Follow-up:** the founder downloads these four from the DBE ATP page in a browser and compares the
  hashes (recorded on #60). A ChatGPT check would count as AI-checked only.
- **Scope:** this assignment confirms which files these are, by hash. It does not re-read what the
  revised plans say; that is in `reports/2027-curriculum-reconciliation/03-topic-reconciliation.csv`
  and `11-semantic-reconciliation-gr4-7.md`.

**Known discrepancies, still open with the DBE**
(`reports/2027-curriculum-reconciliation/20-dbe-clarification-letter.md`). Nothing in this
assignment resolves them:

- Grade 6 Social Sciences assessment marks (question 1).
- Grade 7 Social Sciences week dates, for example "25–29 February" (question 2).
- The Term 4 end date, 8 or 10 December (question 3; see section 1).
- The Grade 4 Mathematics plan is labelled 2026 (question 4).
- Questions 5 to 12 (other subjects and content).

## 3. Local rehearsal

**Branch:** `origin/learners-cra5a-academic-calendar` at fbaa85c, in a separate worktree.

**Where it ran:**

- the local PostgreSQL 16.15 server only (localhost);
- databases named `learners_test_*` or `*_test`;
- never the generic A2 path, never a hosted database.

### Part 1: app database tests

- **Log:** `a-cal-1/rehearsal-db-tests.log`.
- **Result:** 7 test files, **77 of 77 passed**: seed activation, calendar, missions,
  engine-store versioning, content version, curriculum import and schema.
- **Migrations:** the throwaway database records 37 migrations, all finished, including the two
  held CRA release migrations (`20270601090000_curriculum_verification` and
  `20270601090100_curriculum_activation_guard`).

### Part 2: the migration and recovery suite

- **Script:** `docs/specs/cra5e1/tests/run-isolated.sh`.
- **Log:** `a-cal-1/rehearsal-sql-suite.log`.
- **Result: 54 of 54 checks passed**, "ALL ISOLATED CHECKS PASSED".

The suite checks:

- the migration, skill identity, reviewer authentication and role checks;
- that each rollback refuses while data depends on it;
- the backfill, which refuses a missing or malformed hash, a wrong row count and drift with different facts, applies once and writes one
  audit row;
- the activation guard;
- the full recovery, which ends with every protected column equal to its value before the
  migration;
- a restore from a dump taken before the migration;
- a full round trip, after which the schema and permissions are identical to the starting point.

**Environment note:** the suite creates and switches database roles, so it needs administrator
rights on the database server. The recorded runs used the `postgres` administrator. Here, the
local test login was given those rights for this one run and they were removed straight after.
Checked afterwards, and logged at the end of `a-cal-1/rehearsal-sql-suite.log`: no administrator or role-creation right remains. Earlier attempts with fewer rights failed only because of those rights ("permission denied" and role-creation errors, and the checks that depend on the roles).

## 4. For the founder: the hosted import (not done)

- **What it means:** applying the two CRA release migrations and the 2027 curriculum records to
  the hosted preview database.
- **Not on the generic path:** your standing rule keeps these two migrations off the generic A2
  path.
- **What it needs:**
  - your separate written approval;
  - the hosted preflight in `docs/specs/cra5e3/`;
  - a backup point taken just before;
  - the recovery procedure in `docs/specs/cra5e2-execution-readiness.md`, section 3.
- **Before approving, you may want:** the DBE answers on questions 1 to 4 (section 2), and the
  four files in section 2 re-checked by hand.

**Recommendation:** approve the hosted import of the two migrations and the 2027 records only
after the four files have been re-checked by hand. Keep the 2027 version inactive until the DBE
answers question 3 (the Term 4 end date) or you accept the learner-date reading.
