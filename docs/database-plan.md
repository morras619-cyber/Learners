# Database plan (Stage 1) - DRAFT for founder approval

Nothing has been created yet. Technical version: `prisma/schema.prisma`.

The database is split into two separate areas so content and children's data never mix:

## Area 1: `curriculum` (what is taught - no personal data)

| Table                     | What it holds                                                                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `curriculum_versions`     | Editions such as "2026 ATP". A new year is added as a new version; old ones stay. One is marked active.                                                 |
| `source_documents`        | The official documents we cite (2026 ATP Gr 4 Maths, CAPS 2011 Gr 4-6).                                                                                 |
| `subjects`                | Mathematics (more later).                                                                                                                               |
| `grades`                  | Grades 1-7. The database refuses any other number.                                                                                                      |
| `terms`                   | Terms 1-4 for each curriculum version.                                                                                                                  |
| `topics`                  | One per ATP column, e.g. "WHOLE NUMBERS: ADDITION AND SUBTRACTION": title as printed, weeks, hours, ATP page, and kind (topic, assessment or revision). |
| `topic_references`        | The matching CAPS section and page for each topic, and which terms CAPS puts it in.                                                                     |
| `objectives`              | One per ATP bullet point, word for word, with ATP page.                                                                                                 |
| `prior_knowledge`         | The ATP's own "Prerequisite skill or pre-knowledge" lines.                                                                                              |
| `objective_prerequisites` | Links between objectives ("learn B before A"). **Left empty** until a teacher fills it in.                                                              |
| `curriculum_flags`        | The CAPS-vs-ATP differences and printing problems, with space for a teacher's decision.                                                                 |
| `questions`               | Practice questions linked to an objective. Arithmetic ones are templates where code works out the answer.                                               |

Every topic, objective, prior-knowledge line and question has a **status**: draft, in review,
approved or retired. Everything starts as **draft**. Topics, objectives and questions also record
**who reviewed it and when**.

## Area 2: `app` (accounts and children's data - POPIA applies)

| Table               | What it holds                                                                                                                                                               |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`             | Adults only (parents and admins): email, whether it is verified, role. Admins cannot sign themselves up. The login library adds its own password/session tables in Stage 2. |
| `guardian_links`    | Which adult may see which child. Ready for a second guardian. Every query about a child must go through this.                                                               |
| `learner_profiles`  | A child: nickname (max 30 characters), grade, avatar, scrambled PIN, failed-PIN counter and lock time. **Nothing else.**                                                    |
| `consent_records`   | Who agreed to what (terms, privacy notice, processing a specific child's data), when, which document version, and when it was withdrawn.                                    |
| `practice_sessions` | A child's practice round on a topic: start, finish, number right.                                                                                                           |
| `attempts`          | Each answer: what was shown, what the child entered (numbers or a choice only, max 50 characters), right or wrong.                                                          |
| `mastery`           | Per child per objective: how many questions and sessions, a friendly level, and a "needs practice" flag.                                                                    |
| `xp_ledger`         | XP points earned. Rows can never be changed afterwards.                                                                                                                     |
| `audit_log`         | Sensitive events (logins, consent, PIN resets, exports, deletions, admin edits). Can never be changed or deleted. Stores IDs only, never names or answers.                  |

## What happens when a parent deletes a child

The child's profile, guardian links, practice sessions, attempts, mastery and XP are **really
deleted** (the database removes them all together). The audit log keeps only an ID and the
fact that a deletion happened. Consent records stay, with the link to the child removed, as
proof that consent was given (**lawyer question** - see open questions).

## Rules the database itself enforces (and tests will check)

- Grade must be 1-7; nickname at most 30 characters; page numbers above 0; XP amounts above 0.
- A child's answer text is at most 50 characters.
- XP and audit-log rows cannot be edited; audit-log rows cannot be deleted.
- Curriculum codes are unique within a version; the same child-objective mastery row cannot exist twice.
- Content that children's history depends on (objectives, topics) cannot be deleted while it is in use; it is retired instead.
