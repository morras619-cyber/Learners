# 17. Centralised academic calendar and curriculum versioning: design (CRA4B step 6)

**Design only. Nothing here is implemented.** Each part needs founder approval, a schema change and a migration plan before code. Based on 15 (dependency trace) and the 2027 School Calendar (Gazette 52178).

## 1. Problems to solve

1. `termOf()` in `src/missions/mission.ts:139` derives a term from the calendar quarter. It is wrong at school-term boundaries and ignores holidays.
2. Term numbers on topics are stored per curriculum version, but there is no record of which school term is which in a given year.
3. The version name "2026 ATP" (`src/db/seed.ts:148`) holds 2023/24 content. Versions are chosen by `isActive` only.
4. Week-later re-checks count plain days and ignore holidays (`src/diagnosis/evidence.ts:86`).
5. Blueprints do not use term timing (`writtenInTerms` is not enforced).

## 2. Academic calendar table

A new table `school_calendar_year`, one row per term per year, used by all term-aware code:

| Field                  | Meaning                                                                       |
| ---------------------- | ----------------------------------------------------------------------------- |
| `year`                 | e.g. 2027                                                                     |
| `term_number`          | 1–4                                                                           |
| `starts_on`, `ends_on` | school term dates (inclusive)                                                 |
| `source_document_id`   | link to the register row (e.g. `CAPS-SCHOOL-CAL-2027`)                        |
| `source_page`          | page reference                                                                |
| `status`               | `draft` → `in_review` → `approved` → `retired` (same lifecycle as curriculum) |

Plus a `school_holiday` table (public and school holidays as date ranges, same fields). The 2027 values come from Gazette 52178 (Term 1: 13 Jan–19 Mar; Term 2: 6 Apr–25 Jun; Term 3: 20 Jul–22 Sep; Term 4: 5 Oct–8/10 Dec; the 8 vs 10 Dec end date is a DBE question, see 20).

Rules:

- `termOf(date)` becomes `currentTermNumber(date, year)`: returns the school term for a date inside a term, and `null` during a holiday, with a defined fallback (for example the next term's number, so "something new" still works in holidays). The fallback choice is a founder decision.
- Reads only; no runtime code uses a hard-coded calendar.
- Scope: calendar is shared reference data, not family data, so no family scoping is needed. Still no child data in the table.
- Store the year in the database, not in code. New years are new rows, not code changes.

## 3. Curriculum versioning

Replace the single "2026 ATP" label with a named version record:

| Field                 | Example                                     |
| --------------------- | ------------------------------------------- |
| `name`                | `2023-24 ATP (CAPS 2011 + ATP)`, `2027 ATP` |
| `year_applies`        | 2023–24 or 2027                             |
| `subject`, `grade`    | per version, not global                     |
| `source_document_ids` | links to the register                       |
| `is_active`           | one active version per grade and subject    |
| `status`              | `draft`, `approved`, `retired`              |

Rules:

1. **Never overwrite**. A 2027 import creates a new version. Existing questions, IDs and learner records stay attached to the old version.
2. **Preserve IDs**. Objectives keep their codes across versions; a new version either reuses a code (same objective) or adds a new one. A removed objective is marked `retired` in that version only.
3. **Active per grade and subject**: switching the active version is a single, audited admin action, logged to `audit_log`.
4. **Rename first**: rename `2026 ATP` to a name that says what it holds ("2023-24 ATP") in a migration that changes only the label. This touches `seed.ts:148` and the `isActive` lookups; check every `name:` match in `browse.ts` and `diagnosis/import.ts`.
5. **Import without code**: a new version is loaded from an approved topic map file (existing xlsx import path), with the same marking rules as today.

## 4. Effects on existing surfaces

| Surface                                                | Change needed                                                                       |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| Mission `termOf`                                       | Use `currentTermNumber()` from the calendar table                                   |
| Browse, dashboard, class topics, mobile curriculum API | Read term numbers from the active version, unchanged in shape                       |
| Week-later re-check                                    | Count school days, skip holidays (use calendar table)                               |
| Blueprints                                             | Enforce `writtenInTerms` against `currentTermNumber()` once blueprints are approved |
| Diagnostic import                                      | Match by version record id, not by name string                                      |
| Exports and reports                                    | Show the version name and year                                                      |

## 5. Migration and rollback

Phased, each phase separately approved:

1. Add `school_calendar_year` and `school_holiday` tables and their data inventory entries (POPIA: reference data only).
2. Load 2027 calendar as `draft`; educator/founder approval to `approved`.
3. Add `currentTermNumber()` behind a flag; compare old and new output in tests for the 2027 boundary dates.
4. Switch mission term logic; keep the old function until tests pass for a full school year.
5. Rename version label (migration), with a reversible step.
6. Import 2027 versions as `draft`, not active, until approved.

Rollback: each phase is a migration with a down step; the flag turns the new calendar logic off without a deploy.

## 6. Tests required before any implementation

- Boundary tests: first and last day of each 2027 term; each holiday; the day after a term ends.
- Unit test that `currentTermNumber` never reads `process.env` (use `getConfig()`).
- A test that a 2027 version import leaves 2023/24 objective codes and learner records unchanged.
- A cross-family test: calendar reads are shared reference data; learner-data reads remain family scoped.

## 7. Founder decisions needed

1. Holiday fallback rule for the mission (previous term, next term, or a neutral "review" pick).
2. Whether 2027 active version is switched on 1 January or on the first school day.
3. Naming of versions (proposed above).
4. Whether week-later re-checks should skip school holidays (proposed yes).
