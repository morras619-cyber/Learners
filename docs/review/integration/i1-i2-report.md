# Full-app integration: I1 (shared engine) and I2 (saving and resuming): report

Founder approval, 10 December 2026: "Proceed with I1 and I2 together ... then stop and provide a
detailed report before beginning the child-facing screen changes." This is that report. **No
child or parent screen has changed. Nothing is committed or pushed.**

## 1. What was built, in plain words

- **One shared teaching engine** (`src/learning/engine/`). It is version 4's decision-making,
  rewritten so it can work one step at a time with a real child who comes back on different
  days. It asks for one thing at a time ("wait for the next visit", "show explanation A", "start
  practice with hints", "ask a question alone", "give help and another try") and is told what
  happened. It holds no subject knowledge, no database code, no clock and no randomness.
- **A subject pack for Grade 6 fractions** (`src/learning/packs/`). The only pack. It says which
  skills the engine teaches (the Grade 6 fraction skills, FR6-...) and which question kinds check
  each mix-up (exactly version 4's choice). Every other subject and grade is untouched and keeps
  today's practice. Nothing claims wider support.
- **Saving and resuming** (`src/learning/engine/store.ts`, two new tables). A child's journey is
  stored as the list of what happened. Replaying that list rebuilds exactly where the child was,
  on any device, after any gap or server restart.
- **A switch, `TEACHING_ENGINE`**: on in development, test and preview; off in production; the
  app refuses to start if anyone sets it on in production.

## 2. Files changed

New:

| File                                                                                                                            | What it is                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `src/learning/engine/types.ts`                                                                                                  | The engine's vocabulary: requests, events, answers, conclusions            |
| `src/learning/engine/rules.ts`                                                                                                  | `ENGINE_RULES` (v4.1, used by the app) and `FROZEN_V4` (version 4 exactly) |
| `src/learning/engine/policy.ts`                                                                                                 | The engine: version 4's decisions as a step-by-step journey                |
| `src/learning/engine/replay.ts`                                                                                                 | Rebuild a position from the record; run a whole journey                    |
| `src/learning/engine/pack.ts`                                                                                                   | What a subject pack must provide                                           |
| `src/learning/engine/store.ts`                                                                                                  | Save, resume, family scoping, conclusions with evidence                    |
| `src/learning/packs/index.ts`, `grade6-fractions.ts`                                                                            | The pack list (fractions only) and the fractions pack                      |
| `data/engine/grade6-fractions-check-kinds.json`                                                                                 | Version 4's check kinds per mix-up, generated                              |
| `scripts/engine/build-check-kinds.ts`                                                                                           | Writes that file from version 4's own check pool                           |
| `src/simulation/teach/shared-engine-driver.ts`                                                                                  | Lets the simulation's made-up learners answer the new engine (tests only)  |
| `prisma/migrations/20270510090000_skill_journeys/migration.sql`                                                                 | The two new tables                                                         |
| Tests: `policy.equivalence.test.ts`, `policy.test.ts`, `boundary.test.ts`, `store.db.test.ts`, `packs/grade6-fractions.test.ts` | See section 6                                                              |

Changed: `prisma/schema.prisma` (two tables, two lists of values), `src/lib/config.ts` and its
test (the switch), `.env.example` (documents the switch), `src/lib/child-data.ts` (data download
includes the new tables), `docs/data-inventory.md` (both tables and why).

Not changed: version 3, version 4, every file fingerprinted for hidden set teach-4, all reports,
frozen results, hidden sets and seals, the Learning Brain, the quality check and improvement
tracker (behaviour locks still pass), the check-up, every screen.

## 3. Schema and migration

Two tables in the `app` schema, both deleted with the child (cascade) and both in the parent's
data download.

**`skill_journeys`**: one per child and skill.

| Column                       | Purpose                                                                                                                                                                                                                                                                |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| learnerProfileId, skillId    | Whose journey, which skill (one per child and skill)                                                                                                                                                                                                                   |
| packKey, rulesVersion        | Which pack and which rules ("grade6-fractions", "v4.1"); a journey always continues with the rules it started with                                                                                                                                                     |
| mixUp                        | The mix-up code the check-up suspected (or none)                                                                                                                                                                                                                       |
| startedOn                    | Day 0; every day number counts calendar days from here (South African date)                                                                                                                                                                                            |
| events                       | The record: visits (as day numbers), lessons and practice sessions started, and for each answer only right or wrong, "not sure", which mix-up it matched, question form and category, and the id of the app's own answer row. **Never the typed answer, never a name** |
| eventCount                   | How many events; also stops two devices overwriting each other                                                                                                                                                                                                         |
| phase, nextDueOn, finishedAt | Where the child is, the date a later check is due, when it ended (for screens and reports; always rebuildable)                                                                                                                                                         |

**`learning_decisions`**: each conclusion, in order: kind (explanation worked, B helped, B not
shown to be the cause, can do it alone, remembered, forgotten, taught again, revision needed, not
yet confirmed, not enough recent evidence, follows the example only, parent or teacher
suggested), day and date, **the answers it rests on**, whether every one was given alone, the
engine's fixed short reason, rules version.

Safeguards in the migration (database-enforced): the record must be a list and the count must
match it; day and order numbers cannot be negative; **a conclusion cannot be edited once
written**, but it can be deleted with its journey or child, so the history never becomes
undeletable personal data. Applied cleanly to the local development database; the schema and
database match exactly (Prisma reports no drift).

What is deliberately **not** stored: typed answers (the app's answer rows already hold the
tapped or typed number, as before), timestamps finer than the day, any free text from the child.

## 4. How the app invokes the engine

I1/I2 provide the engine and the store; **no screen calls them yet** (that is I3). The flow I3 will
wire, already exercised end to end by the database tests:

1. After the fractions check-up, for a Grade 6 skill with a pack and the switch on, the server
   calls `startJourney(child, skill, suspected mix-up)`. Otherwise nothing changes.
2. Each time the child opens the skill, the server loads the journey and replays it
   (`positionOf`) to get the next request.
3. The server turns the request into a real screen (lesson A or B, practice at a help level,
   a question alone, a later check), using the existing lessons, generators and marking.
4. When the child answers, the server calls `appendEvents` with what happened. The store replays
   the new events before saving, refuses anything that does not fit, refuses a stale save from a
   second device, and writes any new conclusions with their evidence.

Every child-side call is scoped to the signed-in child's own id; the parent-side reader
(`parentJourneys`) goes through the parent's family check, exactly like the rest of the app.

**The old Learning Brain**: left exactly as it is. It does not read or write the new tables and
cannot steer the engine. A background comparison is permitted by your decision but is **not yet
built**; I propose adding it in I4 alongside the parent report, read-only, never shown as a
second conclusion.

## 5. How version 4's frozen decisions are reproduced

- Version 4 itself is not changed or imported by the app. The engine is a line-by-line rewrite of
  its control flow.
- Run with `FROZEN_V4` (version 4's numbers exactly) and a made-up child who comes every day, the
  engine was compared with frozen version 4 on **every development learner: 756 runs** (both
  development populations, three seeds each). For every run these are identical: every "can do it
  alone" decision and its day, every later check and its result, referrals and their reasons,
  "not yet confirmed", which explanation worked, the B finding, explanations tried, copying
  noticed, lowest help level, re-teaching, last teaching day, number of questions, and the whole
  step-by-step log.
- A test checks that every number in `ENGINE_RULES` equals version 4's, apart from the three
  approved changes in section 7.
- The fractions pack's check kinds are compared with version 4's for all 18 mix-ups.
- The hidden sets were not read or run (no tuning took place).

## 6. Tests and results

| Check                 | Result                                                                                           |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| Formatting (prettier) | passed                                                                                           |
| Lint (eslint)         | passed, no warnings                                                                              |
| Type check (tsc)      | passed                                                                                           |
| Unit tests            | **2,068 passed** (64 files), including the existing simulation, shadow and behaviour-lock guards |
| Database tests        | **1,124 passed** (32 files), none skipped                                                        |
| Production build      | passed (6 warnings, all in files this work did not touch; section 6a)                            |

New tests, by what they prove:

- **Equivalence** (4 tests): same decisions as version 4 on 756 runs; confirmations rest only on
  answers given alone in checks; replaying from any point gives the same next step.
- **Timing and question 107** (7 tests): a child who comes every other day gets the same teaching
  (practice days count, not calendar days); a child who stops coming gets "not enough recent
  evidence", never a referral or a made-up result; a later check waits a week of calendar time
  and a long absence is not treated as forgetting; visits before a check is due, or two learning
  days on one date, are refused; question 107 (below).
- **Pack** (4 tests): version 4's check kinds; only Grade 6 fraction skills; no entry questions
  (the live check-up does that); every skill has check kinds.
- **Boundaries** (2 tests): the engine and packs import no simulation code; the engine uses no
  database, clock, randomness or network.
- **Database** (9 tests): a journey saved in uneven pieces and read back resumes at exactly the
  same step every time and finishes with the same outcome and conclusions; one journey per child
  and skill; the later-check due date; a stale save from a second device and a record that does
  not fit are refused with nothing saved; extra fields (such as typed text) are dropped; refused
  when the switch is off or the skill has no pack; **another family can neither read nor add to
  a journey**; the parent's download includes journeys and conclusions with evidence and no name;
  **deleting the child removes both tables' rows**; a conclusion cannot be edited but can be
  deleted; the stored count must match the record.
- **Config** (3 tests): on in development, test and preview; off in production; refused in
  production with or without any override.

### 6a. Database suite and build

Run on 10 December 2026, local PostgreSQL 16.

- **Database tests:** 32 files, **1,124 tests passed**, 0 failed, 0 skipped. This includes the 9 new
  `store.db.test.ts` tests and the existing account, consent, export, delete and family-scoping
  tests. It took 18 minutes; the files run one at a time against the test database.
- **Production build** (`npm run build`): passed; 49 pages generated. **6 warnings**, all
  "Dynamic filesystem access causes tracing of the whole project", in `src/exams/blueprints.ts`
  (2) and `src/questions/import-written.ts` (4). Both files are earlier stages' code, untouched
  here; the warnings are not caused by this work. They make hosted builds bigger than needed and
  are worth fixing in a later clean-up.
- **Migration validation:**
  - `prisma validate`: the schema is valid.
  - All 32 migrations were applied **from an empty database** (a scratch database, created and
    then dropped): they all succeeded, and the result matched the schema exactly.
  - Development database (`learners_dev`) and test database (`learners_test`): "Database schema
    is up to date", and **no difference from the Prisma schema**.
  - The safeguards exist in the database: the no-edit trigger on conclusions and the three
    checks.
- **Frozen records:** `dx-freeze.ts --check` reports "Frozen system intact: 51 files match".
  Seal and lock tests pass (they are in the unit suite).
- **Not run:** browser (e2e) tests. They need the app running against the database, and no
  screen has changed in I1/I2. The 3 known locator failures stay unfixed, as instructed.

## 7. Deviations from the frozen baseline (all approved by you)

1. **Question 107.** Version 4 suggested a parent when a child forgot twice. Now: record
   "revision needed" (so the parent is told), re-teach with the explanation that worked, run
   checks alone again, then the spaced later checks again; a parent is suggested only if the
   child still forgets after that ("still forgets after revision and support"). The usual "no
   progress" rules can still suggest a parent during revision.
   On the development learners, version 4 referred 90 runs for forgetting twice; with the new
   rule all 90 were revised first; 6 then remembered, 77 forgot a third time (a parent was then
   suggested), and 7 ended "not yet confirmed" during revision. (The made-up "forgets"
   learner always forgets, so this mostly shows the rule works, not how real children respond.)
2. **Timing.** Teaching progress counts the days the child actually practised (21), not
   calendar days, so lack of activity is never read as forgetting or failure. Later checks use
   calendar time (one week after teaching, then two weeks after that), and a long absence just
   means the check happens when the child returns.
3. **Six-week limit.** If a teaching window would run past 42 calendar days, the engine stops and
   records "recent evidence is insufficient": never a referral, never an invented outcome.

Unchanged: every threshold, block size, the one-slip extension, the spread rule (two days, two
forms, a story right), help levels, explanations A, A, B and the B-credit rule, early-referral
rules, later-check pass and fail rules. Independence and teaching standards are not weakened.
With a child who comes daily and does not forget twice, the app's rules give version 4's exact
decisions (the equivalence test runs the frozen rules; the timing differences only appear with
gaps or absences).

One difference from the plan: version 4's three entry questions are skipped in the app
(`entryQuestions: 0`) because the live check-up already identifies the mix-up.

## 8. Account, consent, export and deletion still work

- Login, child PIN sign-in and consent code are untouched; their existing tests pass.
- Export: the existing download tests pass, and the download now also contains the new tables
  (tested).
- Deletion: deleting a child removes journeys and conclusions through the database cascade
  (tested); deleting a whole parent account deletes only-guardian children the same way, so the
  new rows go too. Consent records are untouched.

## 9. Traceability

The complete diagnostic traceability (S1, DX, P1-P4, quality check, improvement tracker) is in
`i1-i2-clarification.md`, section 1. Teaching-side summary:

| Earlier work                                         | Where it lives now                                          | Verified by                                      |
| ---------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------ |
| Version 4 teaching decisions (frozen)                | `policy.ts` with `FROZEN_V4`                                | `policy.equivalence.test.ts` (756 runs)          |
| Version 4 rules                                      | `rules.ts`                                                  | rules-match test                                 |
| Version 4 check pool (quality-rated kinds)           | `data/engine/...check-kinds.json` via the pack              | `grade6-fractions.test.ts`                       |
| Practice is never proof; checks alone only           | `policy.ts` (only "check"/"later-check" answers confirm)    | evidence test, `independentOnly` in the database |
| Help ladder and help-after-wrong (Stage 49a)         | engine requests `hintBefore`, `exampleBefore`, `help-again` | equivalence (help tries counted)                 |
| Check-up, generators, marking, lessons A/B           | unchanged; to be called by I3                               | existing tests                                   |
| Learning Brain, improvement tracker, quality check   | unchanged, not imported by the app engine                   | behaviour locks, boundary tests                  |
| Version 3, teach-3, teach-4 records and fingerprints | unchanged                                                   | seal and lock tests                              |
| Question 107 decision                                | `forgottenTwice: "revise"`                                  | question 107 tests                               |

## 10. Hands-on preview (investigation only; nothing deployed)

- The project is already set up for **Vercel Hobby (free) preview links** of pushed branches,
  protected by Vercel's login, with a free **Neon** database; the build script migrates and loads
  the made-up demo family. I could not confirm the accounts are connected from here.
- Demo logins (made-up): parent `demo.parent@example.com`, children with PINs (Thabo is Grade 6).
- **Cost: none** on the free tiers. Limits: Vercel Hobby is non-commercial; real families need
  South African hosting (about R550-800 a month in the hosting decision pack), not needed yet.
- **Blockers**: a preview link needs a **push** (your approval). New-parent sign-up does not work
  on preview because email verification needs a mail service; options (each needs your choice):
  use only the demo accounts; add a free test mail catcher; or a preview-only "skip email
  check" switch, refused in production.
- Recommendation: after I3, push the development branch for a private preview and use the demo
  accounts; decide on sign-up email separately.

## 11. What was uncertain, and what to check by hand

- The engine is proven equal to version 4 on made-up learners; whether it teaches real children
  well is not yet known (as before).
- `FR6-PERCENT` counts as a Grade 6 fractions skill because it is in the same skill file; tell me
  if percentages should wait.
- Rules changes later: a journey keeps the rules it started with, and the store refuses to
  continue a journey under different rules. A future rules version will need a plan for journeys
  under way.
- To check by hand: `docs/data-inventory.md` (the two new rows and the note) and section 7.

## 12. Next

Stopped here as instructed. After your approval: I3 (child screens), then I4 (parent report),
then I5 (full journeys), with a review point after each. Commit and push need your separate
approval.
