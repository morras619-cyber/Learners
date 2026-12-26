# Memory checks and journey episodes: implementation report

Founder approval, 10 December 2026, of `retention-and-restart-proposal.md`, with four
qualifications. This report covers what was built, how each qualification is met, what changed
from frozen version 4, the tests, the checks that ran, and what remains open.

**Not done, as instructed:** I3 not started; no child or parent screen changed; nothing committed,
pushed or deployed.

Labels: **[Technical fact]** is something the code or a test shows. **[Simulation]** comes from
made-up learners only, never real children.

## 1. Summary

| Qualification                                                                                                                       | Where it is built                                                                                                    | Tested by                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 1. Checks at 7 and 21 days after the original "can do it alone"; practice never resets them                                         | `policy.ts` `remembers()` and `checkVisit()`; `rules.ts` `retention`                                                 | `policy.retention.test.ts` (daily practice; same dates with and without practice)             |
| 2. Two parent statements: "remembered without practising" and "could still do it alone while practising", with the practice history | Decision kinds `remembered` and `alone-while-practising`; each memory check stores practice sessions and days since  | `policy.retention.test.ts`; `store.db.test.ts` (fields stored and downloaded)                 |
| 3. Catch-up checks kept apart from on-time checks; a missed window is "insufficient recent evidence", never forgetting              | Decision kinds `insufficient-recent-evidence`, `late-check-passed`, `late-check-failed`; `lateCheck` stored          | `policy.retention.test.ts` (missed window; late follow-up; failed catch-up); `policy.test.ts` |
| 4. Separate episodes for a mix-up that comes back; episode 1 kept; episode 2 from fresh evidence; may start with what worked        | `skill_journeys` episode columns and checks; `startJourney` and `appendEvents` in `store.ts`; `JourneyOptions.start` | `store.db.test.ts` (4 new episode tests); `policy.retention.test.ts` (start with B)           |

The rules version is now **v4.2**. Frozen version 4 and every earlier diagnostic record are
untouched (section 6).

## 2. How each qualification is met

### 2.1 Fixed dates from the original milestone [Technical fact]

- The milestone is the day the engine first concludes "can do it alone" (`independent-confirmed`).
  It is recorded once and never moved.
- First check: due on milestone + 7. It must be taken by milestone + 14 (a 7-day window).
- Second check: due on milestone + 21. It must be taken by milestone + 35 (a 14-day window). It is
  always at least 7 days after the first check.
- A visit before a check is due is extra practice (founder decision D). It never moves the due
  date. The old rule built in the A–E round, where practice moved the check later, is removed.
- A check is the first thing in its sitting. Its questions are answered alone, with no
  right/wrong feedback (earlier approval).
- Follow-up questions (when the first four are mixed): the next sitting on a later day, within
  3 days. A sitting on the same day in between is extra practice. A follow-up more than 3 days
  later is treated as a missed window (section 2.3).

### 2.2 Two statements, with the practice history [Technical fact]

Every memory-check conclusion carries `check`: which check (1 or 2), whether it was late, the
number of practice sessions since the milestone, and the days since the last practice.

- Passed with no practice in the 7 days before: `remembered` ("remembered alone").
- Passed with practice in those 7 days: `alone-while-practising` ("still alone at the one-week
  check, while practising (N sessions since; last D days before)").
- Not passed: `forgotten`, as in version 4 (with the same history attached).

The database stores the history in four columns on `learning_decisions`: `laterCheck`,
`lateCheck`, `practiceSessions`, `daysSincePractice`. The parent wording itself is I3 and is not
built (section 8).

### 2.3 Catch-up checks [Technical fact]

- A child who first comes back after a check's window gets an `insufficient-recent-evidence`
  conclusion with no evidence attached, and a note ending "; not forgetting". Nothing is
  concluded about memory.
- The catch-up check then runs straight away, with the same questions and rules.
- Its conclusion is `late-check-passed` or `late-check-failed`, never `remembered`,
  `alone-while-practising` or `forgotten`. The note always says "catch-up for the one-week check,
  N days after "can do it alone"; not memory at one week" (or three weeks).
- After a catch-up first check, the second check waits at least 14 days. If that pushes it past
  its own window, it is a catch-up too.
- A failed catch-up leads to teaching again (as a failed check does), but the record never says
  "forgotten".
- `missedChecks` in the outcome counts the missed windows.

### 2.4 Episodes [Technical fact]

- One **open** journey per child, skill and mix-up. The database enforces it: `open` is TRUE while
  unfinished and NULL once finished, with a unique index on (child, skill, mix-up, open).
  PostgreSQL lets any number of NULLs through, so finished episodes do not clash.
- A finished journey is never changed again: `appendEvents` refuses it (`JourneyFinishedError`).
  Its events, conclusions and finish time stay exactly as they were. Conclusions were already
  protected against editing by a database trigger.
- `startJourney` returns the open journey if there is one. If the last one is finished, a new
  episode starts only if the live check-up rates the mix-up "likely" **from answers given after
  that episode finished** (`checkupMixUps(..., since)`). Old answers never count twice.
- Episode 2 (3, ...) records `episode`, `previousJourneyId` (the finished one before it) and
  `startMethod`: A or B if that explanation worked last time, otherwise empty.
- Starting with B means the order of explanations is B, then A. The explanation is judged only
  on the new episode's own answers, under the usual rules. The conclusion says "explanation B
  worked again, checked afresh". If B fails this time, A is tried, and no "B helped" claim is
  made.
- Each episode uses the rules and question pool versions current when it starts.
- Database checks: episode 1 names no previous episode and every later one does; `startMethod`
  is A, B or empty; `worked` is A, B, practice or empty.

## 3. Schema changes (edited in place in the uncommitted migration) [Technical fact]

Migration `20270510090000_skill_journeys` is not committed yet, so it was edited in place, not
followed by a new migration. `prisma/migration-order.txt` is unchanged (the name did not change).

`skill_journeys`, new columns:

| Column              | Type                   | Purpose                                               |
| ------------------- | ---------------------- | ----------------------------------------------------- |
| `episode`           | integer, default 1     | 2, 3 ... when a finished journey's mix-up came back   |
| `previousJourneyId` | uuid, unique, nullable | the finished episode before this one (self-reference) |
| `startMethod`       | text, nullable         | A or B: the explanation that worked last time         |
| `worked`            | text, nullable         | set at finish: A, B or practice                       |
| `open`              | boolean, default true  | true while unfinished, NULL once finished             |

Uniqueness: (child, skill, mix-up, episode) and (child, skill, mix-up, open). The earlier
(child, skill, mix-up) unique index is replaced by these two.

New CHECK constraints: `skill_journeys_open_until_finished`, `skill_journeys_episode_chain`,
`skill_journeys_start_method`, `skill_journeys_worked`, `learning_decisions_memory_check`.

`learning_decisions`, new columns: `laterCheck` (1 or 2), `lateCheck`, `practiceSessions`,
`daysSincePractice`, all empty for conclusions that are not memory checks.

New conclusion kinds: `alone_while_practising`, `late_check_passed`, `late_check_failed`.

Deleting a child deletes all its episodes and their conclusions (cascade). The parent's data
download includes each episode's number, starting explanation and what worked, plus the check
fields on every conclusion. `docs/data-inventory.md` is updated.

## 4. Versioning, and what differs from version 4

- `ENGINE_RULES.version` is **v4.2**. A journey always continues with the rules it started with.
- `FROZEN_V4` keeps version 4's timing exactly: the second check 14 days after the first, no
  windows, no follow-up limit. Version 4 equivalence is claimed only against `FROZEN_V4`: the
  756-run equivalence test still passes against it.
- **No version 4 equivalence is claimed for v4.2's memory-check schedule.**
  `policy.retention.test.ts` states what differs and checks that everything before the first
  memory check is identical.

What differs, on the development learners (756 runs: 252 made-up learners × 3 seeds), comparing
version 4's rules with only the memory-check schedule changed [Simulation]:

| Measure                                                     | Runs |
| ----------------------------------------------------------- | ---: |
| Reach a memory check at all                                 |  541 |
| Memory-check days differ from version 4                     |   83 |
| …second check 1–2 days sooner (21 days after the milestone) |   69 |
| Some later result differs                                   |   20 |
| …referral (call in a parent or teacher) differs             |    4 |
| …taught again differs                                       |    6 |
| …number of failed checks differs                            |    8 |

- These made-up learners come straight back on the due date. So none of them practise between
  checks, and none miss a window.
- The 20 differences come from the second check being one or two days sooner. In 3 runs a referral
  is now made; in 1 it no longer is.
- These are simulated learners, so this says nothing about real children. It does show that the
  change is small and in the expected direction.

## 5. Tests [Technical fact]

New or changed in this round:

- `src/learning/engine/policy.retention.test.ts` (new, 11 tests):
  - daily practice gets both checks at milestone + 7 and + 21, recorded as "alone while
    practising" with the history;
  - the dates are the same with and without practice;
  - "remembered" appears only with no practice;
  - a check is the first thing in its sitting, unhelped;
  - a missed window gives "insufficient recent evidence", then a late check, never "forgotten";
  - a failed catch-up leads to teaching again;
  - a follow-up more than 3 days later gives "insufficient", then a catch-up;
  - the record replays exactly;
  - starting with B: B first, checked afresh;
  - B fails, then A works: no "B helped";
  - what differs from version 4.
- `src/learning/engine/policy.test.ts`:
  - question 107 tested on version 4's timing;
  - the 40-days-away case now expects a missed window and a late check, never "forgotten".
- `src/learning/engine/policy.equivalence.test.ts`: the version 4 equivalence is against
  `FROZEN_V4`; it checks v4.2 and the two schedules.
- `src/learning/engine/store.db.test.ts` (22 tests, 4 new, 4 extended):
  - memory-check fields stored exactly as concluded;
  - rules v4.2 and episode 1 on a new journey;
  - the database refuses a second open journey, an inconsistent episode chain, closing an
    unfinished journey and an unknown starting explanation;
  - a finished journey refuses new events and is not reopened;
  - episode 2 needs fresh "likely" evidence from after episode 1 finished (old sightings, and one
    fresh sighting, are both refused);
  - episode 2 starts with B, replays exactly with B first, and leaves episode 1's record and
    conclusions unchanged;
  - an episode with no explanation that worked starts as usual;
  - the download includes both episodes and deleting the child removes both.
- `src/simulation/teach/shared-engine-driver.ts`: `simulate` can pass the starting explanation
  (test helper only).

## 6. Frozen records [Technical fact]

- Frozen DX: `dx-freeze --check` prints "Frozen system intact: 51 files match".
- Frozen S1, the sealed hidden sets and the frozen version 4 engine (`engine-v4.ts`) were not
  touched. No hidden set was reread.
- Diagnostic thresholds and mastery standards are unchanged. The check-up's "likely" rule is
  only filtered by time (answers after the last episode finished), not changed.

## 7. Checks run

| Check                                  | Result                                                                                                                         |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Database suite (`vitest --project db`) | **1,137 passed** (32 files), 0 skipped, 936 s                                                                                  |
| Unit suite (`vitest --project unit`)   | **2,094 passed** (67 files), 0 skipped                                                                                         |
| Formatting (prettier), lint (eslint)   | clean                                                                                                                          |
| Type check (tsc)                       | clean                                                                                                                          |
| Production build (`npm run build`)     | passed; the same 6 earlier "Dynamic filesystem access" warnings (`src/exams/blueprints.ts`, `src/questions/import-written.ts`) |
| `prisma validate`                      | valid                                                                                                                          |
| Fresh scratch database                 | all 32 migrations applied; schema diff empty; all 9 CHECK constraints present; database dropped afterwards                     |
| Drift on dev and test databases        | none                                                                                                                           |
| Migration order test (decision E)      | passes (in the unit suite)                                                                                                     |
| Frozen DX                              | intact (51 files)                                                                                                              |

Browser (Playwright) tests were not run: no screen changed in this round.

## 8. Remaining limitations

1. **Parent wording is not built.** The two statements and the catch-up wording exist only as
   conclusion kinds and fixed engine notes. The wording parents see is I3 and needs your
   approval. Parent text must not present `late-check-passed` as memory at one or three weeks.
2. **Which journey an answer belongs to** when two mix-ups on one skill are open at once (and
   which sitting counts as "the next sitting") is decided by the screens in I3. The engine and
   store assume each journey receives its own events.
3. **Failed checks while practising** keep version 4's `forgotten` kind (with the practice
   history attached). A child who practised and still could not do it alone is recorded as
   "forgotten", the same as version 4. If you want a separate word for this, it is a small
   change, but a new decision.
4. **Episode evidence comes from the check-up only.** A mix-up seen during ordinary practice
   does not start episode 2 until the live check-up rates it "likely" again from fresh answers.
5. The two percentage mix-ups stay blocked (no Grade 6 story question yet). The draft question
   and the flagged discount wording in `data/diagnostics/grade6_fractions.json` are unchanged
   (`g6-percentage-story-draft.md`).
6. The timing figures in section 4 come from made-up learners who return exactly on the due
   date. Real children's gaps are unknown until the preview.
7. The three known browser-test locator failures (`e2e/accessibility.spec.ts:26`,
   `e2e/dashboard.spec.ts:21` and `:57`) are left as instructed. Browser tests were not part of
   this round.

## 9. Files changed in this round (all uncommitted)

- `src/learning/engine/`:
  - `rules.ts`, `types.ts`, `policy.ts`, `replay.ts`, `store.ts`;
  - tests: `policy.test.ts`, `policy.equivalence.test.ts`, `policy.retention.test.ts` (new),
    `store.db.test.ts`.
- `src/diagnosis/report.ts`: `checkupMixUps` accepts `since`.
- `src/lib/child-data.ts`: the download includes the episode and check fields.
- `src/simulation/teach/shared-engine-driver.ts`: starting-explanation option.
- `prisma/schema.prisma` and `prisma/migrations/20270510090000_skill_journeys/migration.sql`.
- `docs/data-inventory.md`, this report, and a pointer in `i1-i2-corrections-report.md`.

**Stopped here. Waiting for your review before I3.**
