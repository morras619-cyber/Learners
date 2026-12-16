# Academic calendar (CRA5A)

Status: implemented on branch `learners-cra5a-academic-calendar`, not merged, not deployed, not active for any family until the separate approvals in the CRA roadmap are given.

## What it is

One place that says what each South African calendar day means for school: term, weekend, public holiday, school holiday, administrative day. Everything that needs to know about school dates reads from here.

- Data: `src/lib/school-calendar-data.ts`. One record per year, with the term dates, public holidays, administrative days, status and source.
- Rules: `src/lib/school-calendar.ts`. Pure functions. No database, no clock, no environment variables (all settings come from the data file).
- Tests: `src/lib/school-calendar.test.ts` (17 unit tests).

All dates are South African calendar days ("YYYY-MM-DD", Africa/Johannesburg). No clock times are stored.

## Why it is a data file and not a database table (for now)

The calendar is reference data, the same for every family, and holds no personal data. A file is reviewed in git like any other source. The rules API does not depend on where the data lives, so a database table can replace the file later (CRA5B or after) without changing callers. No database migration was made here because the shared Neon database must not be changed without separate approval.

## 2027 data

| Item                | Value                                                                                                             | Status                                                                                                                          |
| ------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Term 1              | 13 Jan – 19 Mar                                                                                                   | Approved (founder, CRA5 instructions; Gazette 52178)                                                                            |
| Term 2              | 6 Apr – 25 Jun                                                                                                    | Approved                                                                                                                        |
| Term 3              | 20 Jul – 22 Sep                                                                                                   | Approved                                                                                                                        |
| Term 4              | 5 Oct – 8 Dec                                                                                                     | Approved (8 December per founder decision; the gazette also shows 10 December, noted for DBE correspondence)                    |
| Public holidays     | 1 Jan; 22 Mar (observed); 26 Mar; 29 Mar; 27 Apr; 1 May; 16 Jun; 9 Aug; 24 Sep; 16 Dec; 25 Dec; 27 Dec (observed) | **Draft**: listed from the Public Holidays Act rules and weekday calculation, to be verified against the gazette before release |
| Administrative days | none recorded                                                                                                     | No days are invented; schools' official administrative days to be added when listed                                             |

## Day kinds

Checked in this order:

1. `unknown`: the year is not in the data. Nothing is assumed.
2. `public_holiday`: on the public-holiday list (including observed Mondays).
3. `administrative`: on the administrative list.
4. `weekend`: Saturday or Sunday. Its term is still reported, so a weekend inside a term can carry new content.
5. `instructional`: weekday inside a term.
6. `school_holiday`: weekday outside all terms.

`dayInfo(day)` returns the kind, the term number (or null), `newContentAllowed` and `revisionOffered`.

- **New content** is allowed only on a term day that is instructional or a weekend inside a term. Never on a holiday, a public holiday or an administrative day.
- **Revision** is offered on every other day.

## What changed in the app

1. `src/missions/mission.ts`: `termOf(day)` now reads the school calendar instead of the calendar month. It returns `null` during holidays and for years not in the data.
2. In `missionFacts`, the "something new" choice is skipped when `allowsNewContent` is false. Before this change, the daily mission chose new content from the calendar quarter on any day.
3. `missionFacts` now also returns `calendarDay` (the day kind) so later screens can explain a revision day.
4. `src/missions/mission.db.test.ts`: the old test that asserted the calendar-month approximation now asserts the approved 2027 term dates. This is a change of expected behaviour, not a weakened test.

## Holiday rules (founder instructions) and how they are met

| Rule                                                         | Status                                                                                                                                                                                                                                       |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Daily missions offer optional revision on holidays           | Partly. New content is withheld, so the mission has no new topic on those days. The existing mission parts (topics to fix, topics to practise) still show. A dedicated "optional revision" card is **not built** yet and is listed for CRA7. |
| Games and the Practice Centre remain accessible              | Not changed by this work; neither is gated by the term logic. Confirmed by reading: no term check in the Practice Centre path.                                                                                                               |
| New term content is not introduced automatically on holidays | Met for the daily mission (`nextNew` empty). Other paths that read topics by term (browse, dashboard, class topics) show the stored term of each topic and are not calendar-gated; this is a known gap listed for CRA5B/CRA7.                |
| Learners are not penalised for inactivity                    | Checked by search: no streak or inactivity penalty exists in `src/missions`. None was added.                                                                                                                                                 |

## Memory checks (7 and 21 days)

Memory checks are counted in **elapsed calendar days** by the learning engine (`src/learning/engine/policy.ts`, `laterCheck` and the 7 and 21 day checks). That engine does not read the school calendar, so holidays do not move them. Overdue checks are handled by the engine's existing catch-up rule, not by this module. Nothing in this change postpones or cancels a scheduled memory check. This was checked by reading the code; a dedicated test that runs the engine across a 2027 holiday is listed for CRA7, when the engine and calendar are synchronised.

## Not done in CRA5A (explicit)

- No database table, migration or family-facing calendar display.
- No optional-revision card for holidays.
- No "return from holiday" offer of overdue checks in the UI.
- No change to the teaching engine or memory-check timing.
- No activation of any new curriculum version (that is CRA5B/CRA5E).
- Public holidays are not yet verified against the gazette.

## Verification

- `npx vitest run --project unit src/lib/school-calendar.test.ts`: 17 tests.
- `npx tsc --noEmit`, `npx eslint` on the changed files, `npx prettier --check`.
- Full unit suite: see the CRA5A report.
- `npm run test:db` (includes the changed `mission.db.test.ts`): **not run**. No local or test database is available in this environment, and the shared Neon database must not be used for tests without approval. Must be run before merge.
