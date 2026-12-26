# Academic calendar (CRA5A and CRA5A.1)

Status: CRA5A provisionally approved; CRA5A.1 (official corrections, 2026 calendar, validation) implemented on branch `learners-cra5a-academic-calendar`. Not merged, not deployed. No family-facing calendar display yet.

## What it is

One place that says what each South African calendar day means for school. Everything that needs school dates reads from it.

- Data: `src/lib/school-calendar-data.ts`. One record per year: learner term dates, national public holidays, special school holidays, administrative days, the gazette, the official PDF link and a status. Version-controlled; no database table yet (not needed at this stage).
- Rules: `src/lib/school-calendar.ts`. Pure functions. No database, no clock, no environment variables.
- Tests: `src/lib/school-calendar.test.ts` (33 tests).

All dates are South African calendar days ("YYYY-MM-DD", Africa/Johannesburg, UTC+2 all year with no daylight saving). No clock times are stored.

## Sources

| Year | Gazette                             | Official PDF                                     | Status                                                        |
| ---- | ----------------------------------- | ------------------------------------------------ | ------------------------------------------------------------- |
| 2027 | Government Gazette No. 52178 (p. 4) | education.gov.za, Published 2027 School Calendar | approved (checked against the gazette grid and summary table) |
| 2026 | Government Gazette No. 52177 (p. 4) | education.gov.za, Published 2026 School Calendar | approved (same checks)                                        |

Public-holiday reference: gov.za/about-sa/public-holidays. That page is not on this environment's network allowlist, so the holidays were checked against the gazette itself, which lists every date used.

## Day kinds

Checked in this order:

1. `unknown`: the year is not in the data. Nothing is assumed.
2. `public_holiday`: a national public holiday, including observed dates (for example 22 March 2027 and 27 December 2027).
3. `special_school_holiday`: a school closure the gazette lists separately from public holidays (26 April 2027; 15 June 2026).
4. `administrative`: a day for school administration (2027: 11, 12 January, 9, 10 December; 2026: 12, 13 January, 10, 11 December).
5. `weekend`: Saturday or Sunday. Its term is still reported.
6. `instructional`: a weekday inside a term.
7. `school_holiday`: any other weekday outside the term dates.

`dayInfo(day)` returns the kind, the term number (or null), `newContentAllowed` and `revisionOffered`.

- New content: only on an instructional day. Weekends, including weekends inside a term, get revision only (CRA5B.1).
- Revision: offered on every other day.

## Official totals (checked by tests)

| Year | Term 1 | Term 2 | Term 3 | Term 4 | Total |
| ---- | ------ | ------ | ------ | ------ | ----- |
| 2027 | 48     | 56     | 46     | 47     | 197   |
| 2026 | 53     | 54     | 46     | 47     | 200   |

Instructional days are the weekdays in the learner term dates, minus public holidays, special school holidays and administrative days. The learner term dates exclude the administrative days (11–12 January and 9–10 December 2027), which is why the figures match the gazette's "actual no. of school days".

2027 public holidays (14): 1 Jan; 21 Mar (Human Rights Day); 22 Mar (observed); 26 Mar (Good Friday); 29 Mar (Family Day); 27 Apr (Freedom Day); 1 May; 16 Jun; 9 Aug; 24 Sep; 16 Dec; 25 Dec; 26 Dec (Day of Goodwill); 27 Dec (observed).
2027 special school holiday (1): 26 Apr.

## Unknown years

A year that is not in the data has no school terms, no instructional days and no new content. The tests check 2025, 2028 and 2030. A new year is added as a new record, reviewed against its gazette, never by guessing.

## Time zone

`dayInSouthAfrica(instant)` gives the South African calendar day of a moment. The day turns over at 22:00 UTC. The family calendar's `todayInSA` now uses this function, so there is one definition.

## Weekend and holiday behaviour in the app

> **26 December 2026:** the first row is not true today. No screen reads the school calendar yet (`src/curriculum/cra-inactive.test.ts`); the daily mission guesses the term from the month. It waits for the founder (question 375).

| Rule                                                                                                                                               | Status                                                                                                                                                                                                         |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No automatic new curriculum content on weekends (outside a term), public holidays, special school holidays, administrative days or school holidays | Met for the daily mission: the "something new" pick is skipped when `allowsNewContent` is false (`src/missions/mission.ts`).                                                                                   |
| Optional revision offered instead                                                                                                                  | Partly: the mission keeps its existing revision parts. A dedicated revision card is **not built** (CRA7).                                                                                                      |
| Practice Centre and games stay accessible                                                                                                          | Not gated by the calendar. Confirmed by reading: no term check on that path.                                                                                                                                   |
| Inactivity is not penalised                                                                                                                        | Checked by search: no streak or inactivity penalty in `src/missions`. None added.                                                                                                                              |
| Memory checks stay at 7 and 21 elapsed calendar days, not postponed by holidays                                                                    | Met: the learning engine (`src/learning/engine/rules.ts`, `policy.ts`) does not read this module; tests check the rule values and the day arithmetic across 2027 holidays. Overdue-check presentation is CRA7. |

## Mission term

`termOf(day)` (`src/missions/mission.ts`) returns the calendar term number, or null in a holiday and for unknown years. Its database test (`mission.db.test.ts`) asserts the 2027 term boundaries. That test is **not run** (see below).

## Not done in CRA5A.1

- No family-facing calendar display, no dedicated revision card, no "return from holiday" offer of overdue checks (CRA7).
- No change to the teaching engine or memory-check timing.
- No activation of any new curriculum version (CRA5B onwards, with separate approval).
- No database table or migration.

## Verification

- `npx vitest run --project unit src/lib/school-calendar.test.ts`: 33 tests pass.
- Full unit suite, typecheck, lint and Prettier: see the CRA5A.1 report in the commit message and chat.
- `npm run test:db` (includes `mission.db.test.ts`): **NOT RUN**. No isolated test database is available in this environment; the shared Neon database must not be used for tests. This stays open until an isolated test database exists, and must run before any merge.
