# I1/I2 corrections: consolidated report (founder decisions A to E)

Founder decisions of 10 December 2026, implemented before I3. **I3 has not been started. No
child or parent screen was changed. Nothing was committed, pushed or deployed.** Everything below
is uncommitted on branch `claude/hopeful-planck-40qwru`.

Labels: **[Technical fact]** (code and tests), **[Simulation result]** (made-up learners only),
**[Curriculum, AI-checked]** (not teacher-reviewed), **[Open question]**.

## 1. Summary

| Decision              | What changed                                                                                                                                                                                                                                                                                                                                                  | Tested by                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| A. Percentages        | The two beyond-Grade-6 question kinds are left out of a new, versioned question pool `g6-pool-2`. The two percentage mix-ups are **blocked**: no journey can start for them. Version 4's own pool is kept unchanged in the data file as `v4-pool`, and every difference is listed in a test. A draft Grade 6 story question exists as a review document only. | `grade6-fractions.test.ts` (7), `store.db.test.ts`                                     |
| B. Starting a journey | A journey starts only if, **on the server**, the live check-up rates the mix-up "likely" on that skill from the child's own answers. "Possible", seen once, too little evidence, grown out of, seen on another skill, or another child's answers: refused.                                                                                                    | `store.db.test.ts` (5 new tests)                                                       |
| C. Several mix-ups    | One journey per **child, skill and mix-up**. Two mix-ups on one skill run as two independent journeys, open at the same time. The mix-up is now required.                                                                                                                                                                                                     | `store.db.test.ts` (3 new tests), database constraint                                  |
| D. Extra practice     | Children may sit down as often as they like and are never turned away. Every session can advance the teaching. Checks alone happen at most once per calendar day. Day counts are distinct days. Later checks always come a week after the latest practice.                                                                                                    | `policy.practice.test.ts` (8 new tests); the 756-run match with version 4 still passes |
| E. Migration order    | A test checks every migration name follows the convention and that each new one sorts after all earlier ones.                                                                                                                                                                                                                                                 | `migration-order.test.ts` (5 tests)                                                    |

## 2. Updated schema and uniqueness rules [Technical fact]

`skill_journeys` (schema `app`):

| Column                    | Rule                                                                                     |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| `learnerProfileId`        | Required; deleted with the child (cascade)                                               |
| `skillId`                 | Required; a skill cannot be deleted while a journey uses it                              |
| `packKey`, `rulesVersion` | Required, e.g. `grade6-fractions`, `v4.1`                                                |
| `poolVersion`             | **New**, required, e.g. `g6-pool-2` (decision A)                                         |
| `mixUp`                   | **Now required** (was optional). CHECK `skill_journeys_mix_up_named`: 1 to 80 characters |
| `events`, `eventCount`    | CHECKs: `events` is a list; `eventCount` = its length, never negative                    |
| others                    | `startedOn`, `phase`, `nextDueOn`, `finishedAt`, timestamps (unchanged)                  |

**Uniqueness:** `UNIQUE (learnerProfileId, skillId, mixUp)` (index
`skill_journeys_learnerProfileId_skillId_mixUp_key`). It replaces `UNIQUE (learnerProfileId,
skillId)`. So:

- the same child, skill and mix-up can have only one journey; starting it again returns it;
- the same child and skill can have several journeys, one per mix-up, at the same time;
- different mix-ups are never combined in one journey.

`learning_decisions` is unchanged:

- `UNIQUE (journeyId, seq)`;
- index on `(learnerProfileId, decidedOn)`;
- CHECK `seq >= 0 AND day >= 0`;
- trigger `learning_decisions_no_update` (a conclusion can never be edited, only deleted with its
  journey or child).

**Versions kept with every journey:**

- `rulesVersion` and `poolVersion` are both stored.
- A journey refuses to load if the pack's rules or pool version differs from the stored one. A
  journey therefore always continues with the rules and questions it started with.
- A new version needs approval and a stated plan for journeys already under way.

**Migration approach.** The migration `20270510090000_skill_journeys` has never been committed or
applied anywhere except the local development and test databases. It was therefore **edited in
place**, not followed by a second migration. Both local databases were rolled back for this one
migration and re-applied:

1. drop the two tables and two types;
2. delete its row from `_prisma_migrations`;
3. run `prisma migrate deploy`.

After a commit, any further change will be a new migration.

## 3. Migration results [Technical fact]

| Check                                          | Result                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `prisma validate`                              | Valid                                                                                                                                                                                                                                                                                                                                          |
| Fresh scratch database (created, then dropped) | All 32 migrations applied in order; the last applied is `20270510090000_skill_journeys`                                                                                                                                                                                                                                                        |
| Schema compared with that fresh database       | "No difference detected"                                                                                                                                                                                                                                                                                                                       |
| Development and test databases                 | Up to date; "No difference detected"                                                                                                                                                                                                                                                                                                           |
| Constraints present in the fresh database      | `skill_journeys_events_is_list`, `skill_journeys_event_count`, `skill_journeys_mix_up_named`, `learning_decisions_seq_day`, the new unique index, and the no-update trigger                                                                                                                                                                    |
| Order test (decision E)                        | Passes. `prisma/migration-order.txt` lists all 32 migrations in the order they were added. The test checks four things: every name has the form 14 digits, an underscore, lower-case words; the list matches the folder exactly; each name sorts strictly after the one before; no two share a stamp. A deliberately misplaced name is caught. |

A new migration must be added at the end of `prisma/migration-order.txt`. If its name would sort
before an existing one, the test fails.

## 4. Decision A in detail: versioned question pool

[Technical fact] The data file `data/engine/grade6-fractions-check-kinds.json` is still version 4's
own pool, unchanged. A test still checks it equals the simulation's version 4 pool for all 18
mix-ups.

The pack applies a stated correction on top, as pool `g6-pool-2`. It leaves out two question
kinds:

- `percent-story` (a discount story; Grade 7);
- `percent-missing-whole` (finding the whole from a part; not Grade 6).

[Curriculum, AI-checked]:

- Grade 6: "Find percentages of whole numbers" (2023-24 ATP Grade 6, Term 2, p.2; CAPS p.267).
- Discount: 2023-24 ATP Grade 7, Term 1, p.1.

**Every difference from version 4, as tested:**

| Mix-up                       | Version 4                                                                                 | `g6-pool-2`                    | Can a journey start? |
| ---------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------ | -------------------- |
| PERCENT_FROM_DIGITS          | checks: percent-equiv, percent-to-fraction; stories: percent-story, percent-missing-whole | checks unchanged; **no story** | **No (blocked)**     |
| PERCENT_AS_PLAIN_NUMBER      | check: percent-compare; stories: the same two                                             | check unchanged; **no story**  | **No (blocked)**     |
| STOPS_AFTER_FIRST_STEP       | of-story, percent-story                                                                   | of-story only                  | Yes                  |
| ANSWERS_A_DIFFERENT_QUESTION | of-story, percent-story                                                                   | of-story only                  | Yes                  |
| The other 14 mix-ups         |                                                                                           | identical to version 4         | Yes                  |

Why blocking is needed: the engine asks an unfamiliar story question every second check day, and
its "can do it alone" rule needs a correct story answer. Without a Grade 6 story kind, a
percentage journey cannot be checked fairly, so it does not start.

Nothing claims identical behaviour where the pool changed:

- The 756-run match with frozen version 4 uses the simulation's own version 4 pool. It says
  nothing about `g6-pool-2`.
- For STOPS_AFTER_FIRST_STEP and ANSWERS_A_DIFFERENT_QUESTION, the app will ask fewer kinds of
  question than version 4 did. No simulation result was re-run for that difference.

**Draft Grade 6 percentage story question.** File:
`docs/review/integration/g6-percentage-story-draft.md`. It is a DRAFT, not teacher-reviewed, and
not in the app.

- Written by the question-generator agent and independently checked by the content-auditor
  agent (results in section 8).
- It is a "percentage of a whole number" story with three contexts: oranges, a choir, a garden.

Its honest limit [Technical fact, AI-checked]:

- **PERCENT_AS_PLAIN_NUMBER:** every answer it predicts is also what a simple guess gives
  (copying the number, or subtracting). The story alone can only support this mix-up, never
  confirm it.
- **PERCENT_FROM_DIGITS:** shows only in the 25% case (25% read as 2/5).

So one story question cannot settle either mix-up on its own. The percentage journeys stay
blocked until a teacher-reviewed solution exists. The draft suggests one: a paired fraction
question in the same context.

## 5. Decision B in detail: likely only

[Technical fact] `startJourney` now calls `checkupMixUps`, a small new function in
`src/diagnosis/report.ts`. It loads the child's own check-up evidence for the skill's topic (the
same answers and the same rule the parent report uses). It then requires all three of:

1. the mix-up was seen;
2. its status is exactly "likely": at least 2 times (3 if every answer was a tap), on at least 2
   days, in at least 2 kinds of question; and not grown out of;
3. it was seen on this skill.

Otherwise it refuses with `NotLikelyError`, saying why.

Evidence is never turned into a diagnosis by the engine. "Possible" stays "possible". The parent
report's rules and thresholds are unchanged.

Tests:

- never seen: refused;
- seen once: refused ("possible");
- four times on one day: refused ("possible", one day only);
- grown out of (3 right answers since): refused;
- seen on another skill: refused;
- another child's answers: refused;
- "likely": starts.

## 6. Decision C in detail: one journey per child, skill and mix-up

[Technical fact] Covered in section 2. In the store:

- `startJourney` looks up by (child, skill, mix-up).
- The parent view now shows each journey's mix-up.
- The data download now includes `poolVersion`.

Tests:

- **Same mix-up twice:** returns the same journey.
- **Two mix-ups on FR6-ADDSUB:**
  - two journeys are created;
  - saved in alternating pieces, neither waiting for the other;
  - each replays exactly as if it were alone;
  - the parent view lists both.
- **The database itself** refuses a duplicate (child, skill, mix-up) and an empty mix-up name.

**[Open question for I3]** Two decisions for I3:

1. **Which journey an answer belongs to.** Each journey records its own answers, so one answer
   must be recorded in exactly one journey. The I3 screens must decide which journey a question
   belongs to, so that one answer is never counted for two mix-ups.
2. **A finished journey.** Starting the same mix-up again returns the finished journey, not a new
   one. If the check-up later sees that mix-up again after a journey has finished, what should
   happen? A new version or a "start again" rule needs your decision.

## 7. Decision D in detail: extra practice and how it fits version 4's evidence rules

**What happens now** [Technical fact; `src/learning/engine/policy.ts`]:

1. **No sitting is refused or thrown away.** The engine accepts a visit on the same day or before
   a check is due; only a visit that goes back in time is refused. Every answer is recorded.
2. **Daily practice:**
   - every session teaches; passing it moves the child to less help, even twice in one day;
   - the checks alone (2 questions) are asked at most once per calendar day;
   - later sessions that day are practice only.
3. **Day counts are distinct days, never sessions:**
   - the three-week window counts distinct practice days;
   - so does the rule "no parent suggestion before 12 practice days";
   - "stuck" counts at most once per day;
   - the six-week calendar cap is unchanged.
4. **Other sittings become "extra practice":**
   - when: the same day again during the explanations, or before a later check is due;
   - what: 3 questions with help after a wrong try, recorded with purpose `extra-practice`;
   - it counts as teaching (it moves the later check), **never as evidence**.
5. **Later checks:**
   - the week-later check and the two-weeks-later check both come at least 7 days after the
     latest teaching;
   - practice before a check moves the check (logged: "practised before the later check: it
     moves to day N");
   - the same applies to the later check's follow-up questions.
6. **Explanation B:** "B helped" is not credited if extra practice happened after the two A
   rounds, because B would not be shown to be the cause. The decision says so: "extra practice
   alongside B; B is not shown to be the cause".

**How this fits version 4's original evidence rules** [Technical fact]:

| Version 4 rule                                                                                                          | Still true?                                                                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Only answers to checks alone, with no hint, example or correction, can confirm "can do it alone" or "remembers"         | Yes. Practice and extra-practice answers are never evidence (tested on 40 made-up children, 1 to 3 sittings a day).                             |
| Confirmation needs a block of checks spread over at least 2 days, at least 2 question forms, and a correct story answer | Yes. Checks are at most 2 per date, so a block of 5 or more always spans at least 3 dates. Tested: every confirmation rests on at least 2 days. |
| Retention is checked a week, then two weeks, after teaching                                                             | Yes, and stricter: measured from the **latest** practice, including extra practice.                                                             |
| Progress and referral count learning days (12-day minimum, 21-day window)                                               | Yes: distinct days, so three sessions in one day count as one day.                                                                              |
| One visit per day                                                                                                       | Replaced: more sittings are allowed, and they can only speed up teaching (less help sooner), never add evidence.                                |

A child who comes at most once a day never meets any of this. For them the engine makes exactly
version 4's decisions on all 756 development runs. That test still passes unchanged; only its rules
check now lists the new `extraPractice` rule as a founder addition.

**Effect on made-up learners** [Simulation result; same 756 development runs, same learners and
seeds; these numbers are not real children]:

|                                     | Once a day | Twice a day |
| ----------------------------------- | ---------- | ----------- |
| Confirmed "can do it alone"         | 524        | 552         |
| Average journey day of confirmation | 18.5       | 15.9        |
| Most checks alone on one date       | 2          | 2           |
| Practice answers used as evidence   | 0          | 0           |
| Extra-practice answers recorded     | 0          | 6,096       |

**[Open question for I3]** A child who practises the same skill every day keeps moving its
memory check: memory cannot honestly be measured while daily practice continues. This is
consistent with your rule, but the child would never get a memory result for that skill. I
suggest I3 tells the child and parent when the check is due, explains that practising first moves
it, and offers other skills meanwhile. This is a screen-wording decision for I3, not built.

## 8. Tests and checks [Technical fact]

| Check                                                              | Result                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit tests                                                         | Full rerun: **2,084 passed in 66 files**, 0 failed, 0 skipped                                                                                                                                                                                                                                                    |
| Database tests                                                     | Full suite: **1,133 passed in 32 files**, 0 failed, 0 skipped (1,003 s)                                                                                                                                                                                                                                          |
| New and changed tests                                              | `policy.practice.test.ts` (8 new); `policy.test.ts` (the same-day refusal test replaced by "never refuses a sitting, but time never goes backwards"); `grade6-fractions.test.ts` (3 new, 1 renamed); `store.db.test.ts` (18 tests: 9 new, all updated for likely-only starts); `migration-order.test.ts` (5 new) |
| Version 4 equivalence, 756 runs                                    | Passes, unchanged                                                                                                                                                                                                                                                                                                |
| prettier, eslint, tsc                                              | All clean (no warnings)                                                                                                                                                                                                                                                                                          |
| `npm run build`                                                    | **Passed**. 6 warnings ("Dynamic filesystem access"), the same as before this work: `src/exams/blueprints.ts` (2) and `src/questions/import-written.ts` (4), files not touched here                                                                                                                              |
| Frozen system (`dx-freeze --check`)                                | "Frozen system intact: 51 files match"                                                                                                                                                                                                                                                                           |
| Frozen V4, S1, DX, hidden sets, quality check, improvement tracker | Not changed (no file under the frozen lists changed)                                                                                                                                                                                                                                                             |
| Browser tests                                                      | Not run: no screen changed                                                                                                                                                                                                                                                                                       |

**Content audit of the draft story question** (content-auditor agent; no files changed):

- **PASS:**
  - the curriculum quotes, checked against the PDFs;
  - every worked answer, recomputed;
  - the whole-number rule.
- **FAIL, now corrected in the draft:**
  - the "never 50% of 100" rule was too narrow: never use a whole of 100;
  - at 10%, dividing the two numbers gives the right answer, so 10% is left out;
  - two pairs where subtracting gives the right answer are left out;
  - one wrong statement about the existing code;
  - "misconception check" now reads "supporting evidence only".
- **Still for a teacher:**
  - whether a percentage story is fair for Grade 6;
  - wording and reading load;
  - the 75% read as 7/5 case.

The audit confirms that the story question cannot confirm either percentage mix-up on its own.

## 9. Found along the way (flagged, not changed)

- **[Teacher review] Live parent text mentions discount (Grade 7)** in
  `data/diagnostics/grade6_fractions.json`:
  - the FR6-PERCENT "try together" text: "What is 25% off a R40 item?";
  - the PERCENT_AS_PLAIN_NUMBER mix-up's parent text ("Treats 25% of R80 as R25 off ...") and its
    "do together" text ("how many rand 10% or 25% off really is"), lines 223-224 (found by the
    content audit).
    Both are shown to parents today. I did not change them: that is a content fix for a writer and
    a reviewer, and you asked for no parent-screen changes now.
- **[Open question] The simulation and the app file one percentage error differently.** The
  simulation's made-up learner files the digit-reading error under PERCENT_AS_PLAIN_NUMBER; the
  app's question generators file it under PERCENT_FROM_DIGITS. Simulation results for those two
  codes may not match the app.
- **[Curriculum flag]** The ATP lists "solve problems in contexts" under common fractions, not
  under percentages. Whether a percentage story is fair for Grade 6 is a teacher question.
  Earlier term-placement differences (ATP Term 2 against CAPS Term 3) remain as flagged in P1.

## 10. Files changed in this round (all uncommitted)

- `src/learning/engine/`:
  - `policy.ts`: extra practice, sittings, check spacing;
  - `types.ts`: `extra-practice` purpose and the `extra` session;
  - `rules.ts`: `extraPractice`;
  - `replay.ts`: early visits accepted;
  - `pack.ts`: `poolVersion`, `blocked`;
  - `store.ts`: likely-only start, per-mix-up journeys, pool version.
- `src/learning/packs/grade6-fractions.ts`: pool `g6-pool-2`, left-out kinds, blocking.
- `src/diagnosis/report.ts`: new `checkupMixUps`; nothing existing changed.
- `src/simulation/teach/shared-engine-driver.ts`: handles an extra-practice session.
- `src/lib/child-data.ts`: the download includes `poolVersion`.
- `prisma/schema.prisma` and the migration (edited in place, see section 2).
- `prisma/migration-order.txt` (new).
- Tests listed in section 8.
- `docs/data-inventory.md`.
- `docs/review/integration/g6-percentage-story-draft.md` (draft, review only).
- This report.

## 11. After the founder's review (10 December 2026)

Founder review: retention checks must not be postponed indefinitely by ordinary practice. The
proposed replacement for the "practice moves the check" rule (section 7, point 5) is in
`retention-and-restart-proposal.md`. That document also covers restarting a finished journey.
Approved later on 10 December 2026, with four qualifications, and now implemented. The rule in
section 7, point 5 (practice moves the check) is replaced. See `retention-episodes-report.md`.

**Stopped here. Waiting for your review before I3.**
