# I1/I2 clarification (founder review, 10 December 2026)

Answers to the five points raised before I3. **Nothing has changed in the code**: no screen, no
rule, no frozen record. This document only explains, and lists proposals that need your decision.

## Short answer

The honest position is this. **Today the new journey benefits from only one piece of the earlier
diagnostic work: the live check-up** (the S1-tested foundation, and nothing yet calls even that
from the engine). DX, P1-P4, the quality check and the improvement tracker are preserved
unchanged, but they are **not connected** to the Grade 6 fractions journey. Most of them are
simulation-only or shadow-only by earlier founder decisions, and several cannot be connected
without approvals you have not yet given (teacher-reviewed questions, a schema for diagnostic
history, and so on).

The tracing also found **one material defect that the engine inherited from version 4**: for the
two percentage mix-ups, the story check questions it uses are **not Grade 6** (section 1.3). I
have not changed it, because changing it changes version 4's behaviour; a proposal is below.

## 1. Diagnostic and teaching traceability

In the table, the **live app** means what children and parents use now. **Journey** means the new
engine's Grade 6 fractions journey (I1/I2).

| Component                                                                                                                                                                                                               | 1. Where it operates in the app now                                                                                                                      | 2. Connected to the journey?                                                                                                                                                                                                                                   | 3. Behaviour preserved?                                              | 4. Only unchanged in the old system?                 | 5. Integration stage                                                                                                                       | 6. Verified by                                                                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **S1 diagnostic foundation**: the live check-up the S1 simulation measured (2 questions a skill, up to 4 follow-ups, the "likely" rule of 2+ sightings, 2+ kinds and 2+ days, earlier-skill checks, loop rules, report) | **Live**: `src/diagnosis/checkup.ts`, `evidence.ts`, `generators.ts`, `progression.ts`, `report.ts`; child check-up screens and the parent check-up page | **Not yet.** `startJourney(skill, mix-up)` exists, but nothing calls it                                                                                                                                                                                        | Yes, untouched                                                       | Yes, for now                                         | **I3**: the check-up's chosen skill and its mix-up become the journey's start                                                              | `evidence.test.ts`, `progression.test.ts`, `checkup.db.test.ts`, `checkup-help.db.test.ts`, `acceptance(.db).test.ts`; S1 baseline in `src/simulation/simulation.test.ts` |
| **DX** (frozen DX v2): confirmation probes, comprehension follow-ups, elimination of guessing and slips, and the **four outcomes** (observed, worth investigating, likely, "we don't know yet")                         | **Not in the app.** Simulation only (`src/simulation/dx/`, frozen)                                                                                       | No                                                                                                                                                                                                                                                             | Yes: frozen; `dx-freeze.ts --check` and seal tests                   | Not even that: it was never in the app               | **I3 (part)** and **I4 (part)**: see 1.1. Moving the probes needs teacher-reviewed questions                                               | `src/simulation/dx/dx.test.ts`; freeze guard (`scripts/review/dx-freeze.ts --check`); hidden-set seal tests                                                               |
| **P1 percentage diagnosis**: Grade 6-only percentage questions and the purpose labels; out-of-grade kinds identified                                                                                                    | **Not in the app.** Simulation only (`src/simulation/dx3/system/questions.ts`). The live check-up still has the out-of-grade kinds                       | No. **The journey still uses two out-of-grade kinds** (1.3)                                                                                                                                                                                                    | Yes, in the simulation                                               | Yes                                                  | **I3**, if you approve proposal A (1.3)                                                                                                    | `src/simulation/dx3/dx3.test.ts`, `adaptive.test.ts` ("labels every question with its curriculum scope")                                                                  |
| **P2 adaptive follow-up and pooled evidence**: evidence adds up across rounds and days; one kind counts once; slips outvoted; one question at a time                                                                    | **Not in the app.** Simulation only (`dx3/system/adaptive.ts`); `capabilities.ts` says "simulation only"                                                 | No                                                                                                                                                                                                                                                             | Yes                                                                  | Yes                                                  | **Later**, not I3: it needs teacher-reviewed confirmation questions, a new hidden set and an approved history schema (your capability bar) | `src/simulation/dx3/adaptive.test.ts`                                                                                                                                     |
| **P3 several mix-ups at once**: identify, separate, no cross-contamination, "cannot tell apart"                                                                                                                         | **Not in the app** (simulation, dx3). The live check-up can name several mix-ups, across skills, with its own rule                                       | **Partly, by structure.** One journey per skill, so mix-ups in different skills get separate journeys. **Two mix-ups in the same skill are not handled**: a journey holds one code                                                                             | Yes                                                                  | Yes                                                  | **I3**: decide how a journey holds more than one likely mix-up (1.2)                                                                       | `adaptive.test.ts` ("treats the founder's example as separate mix-ups", "one mix-up never changes the outcome for another")                                               |
| **P4 answer-pattern reader**: observed pattern kept apart from a confirmed explanation                                                                                                                                  | **In the app's code, shadow only** (`src/learning/next/patterns.ts`), never shown                                                                        | No                                                                                                                                                                                                                                                             | Yes, unchanged                                                       | Yes                                                  | **I4** at the earliest, shadow only (your decisions: patterns may not pause mix-up questions or be shown to parents yet)                   | `src/simulation/dx3/patterns.test.ts`; `shadow.test.ts`                                                                                                                   |
| **Question-quality assessment** (you call it P5; it was built as Q1): practice quality and diagnostic quality kept apart                                                                                                | **In the app's code, shadow only** (`src/diagnosis/quality.ts`), locked                                                                                  | **Indirectly, yes.** The journey's check questions for each mix-up are version 4's choice, made **with this check**: only kinds it rates "supporting" or "strong" in half the samples. The app reads the result from a generated file and never runs the check | Yes: behaviour lock unchanged; file checked equal for all 18 mix-ups | No: its ratings decide the journey's check questions | Already in I1. In I3 the same file decides which questions the screens may use for checks                                                  | `quality.lock.test.ts`, `quality.test.ts`, `packs/grade6-fractions.test.ts`                                                                                               |
| **Improvement tracker** (improvement, independent understanding, retention, "came back")                                                                                                                                | **In the app's code, shadow only** (`src/learning/next/outcomes.ts`), locked                                                                             | **Not connected; its conclusions are covered by the engine's own, stricter ones** (1.4)                                                                                                                                                                        | Yes: behaviour lock unchanged                                        | Yes                                                  | **I4**: read-only comparison in the background, with the old Brain, never a second conclusion shown                                        | `outcomes.lock.test.ts`, `outcomes.test.ts`                                                                                                                               |
| **Learning Brain** (live levels, 80% rule) and **Stage 49a help ladder**                                                                                                                                                | **Live** (`src/learning/brain.ts`, `independence.ts`)                                                                                                    | Help ladder: **yes**, as the engine's help levels and "help, then try again" (version 4 used the same records). Brain: no, by your decision (background comparison only)                                                                                       | Yes                                                                  | Brain: yes                                           | Help ladder: **I3** screens. Brain comparison: **I4**                                                                                      | `independence.test.ts`, `brain.test.ts`, `fractions-brain.db.test.ts`, equivalence test                                                                                   |
| **Teaching versions 2-4**                                                                                                                                                                                               | Simulation only; version 4 now reproduced by the app's engine                                                                                            | **Version 4: yes**, as the journey                                                                                                                                                                                                                             | Yes, frozen and locked                                               | n/a                                                  | Done (I1)                                                                                                                                  | `policy.equivalence.test.ts` (756 runs), `engine-v3.lock.test.ts`, `engine-v4.lock.test.ts`, seal tests                                                                   |

### 1.1 What "integrating DX" can mean without new approvals

The **four outcomes** are a way of stating confidence, and the journey can use them now without
any unapproved diagnostic machinery. Proposal B (for I3):

- The journey records **what the check-up concluded about the mix-up**, using the live rule only:
  - **likely**: the live 2+/2+/2+ rule;
  - **observed**: seen, but not enough;
  - **"we don't know yet"**: no mix-up evidence either way.
- Only a **likely** mix-up is passed to the engine as "the mix-up". An observed one is passed as
  "none" (the engine still checks the skill alone; it just does not treat a single sighting as the
  child's difficulty).
- During the journey, every check answer that shows the mix-up is already recorded; I4 can then say
  "mix-up still seen", "not seen since teaching" or "came back", the improvement tracker's wording,
  from the engine's own record.

DX's **confirmation probes** and P2's **pooled follow-ups** are different: they would add new
questions and new diagnostic conclusions for children. Your capability bar says they need
teacher-reviewed questions, a new hidden set and a history schema first. I recommend they stay
out of I3 and I4.

### 1.2 Several mix-ups in one skill (P3)

The engine was proven with one mix-up per learner (as version 4 was). Proposal C for I3: when
the live check-up finds two **likely** mix-ups in the same skill, the journey teaches the skill
once and holds **both codes**: a check block fails if **either** shows, and a later check counts
"forgotten" if **either** shows clearly. The decision rules stay the same. This is a small change
to the engine and would get its own tests (equivalence with version 4 unchanged when there is
one code). The alternative is to keep one code and leave the other mix-up for a second journey
after this one ends, which is simpler but slower for the child.

### 1.3 The defect found: percentage story checks are not Grade 6

Version 4 (and therefore the journey) uses unfamiliar-story questions in the checks alone: a
child cannot be confirmed without one right. For the two percentage mix-ups, the story kinds come
from the live question file:

- `percent-story`: "a discount in percent". P1's curriculum check found discount **only in
  Grade 7** (2023-24 ATP Grade 7, Term 1).
- `percent-missing-whole`: "a percentage of a number is given; what is the whole?". P1 found this
  **in no Grade 6 document**.

So a Grade 6 child working on percentages could only be confirmed by answering a question beyond
Grade 6. That contradicts the "do not weaken standards" and CAPS rules, in the strict direction:
it makes confirmation **harder** and unfair, rather than easier. The same two kinds are also in the
**live check-up** today (one as practice, one as a re-check), which predates this work.

**Proposal A** (needs your approval, because it changes version 4's behaviour for these two
mix-ups only): the fractions pack takes a short **exclusion list** of out-of-grade question kinds
(these two, citing P1). P1 wrote Grade 6 percentage questions (a percentage of an amount,
fraction to percentage, a control), but **no Grade 6 story question**, so the story check for
percentages needs one new question kind: "a percentage of a whole number in a short everyday
story" (Grade 6: "find percentages of whole numbers"). It would be written by the
question-generator agent, checked by the content-auditor and curriculum-researcher, and stay
DRAFT for teacher review like all other content. Until it exists, **percentage journeys stay
out of I3** (the check-up and existing practice for percentages are unchanged). The equivalence
test would keep covering the 16 other mix-ups exactly, and test the two percentage mix-ups with
the stated difference. Whether to remove the two kinds from the live check-up as well is a
separate content decision (open question 89 is related).

### 1.4 Improvement tracker versus the engine

Both are kept; they are not duplicated in the journey:

| Tracker conclusion                                                  | The engine's equivalent                                                                                                                  | Which is stricter |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Improvement (latest 4 answers alone show no mix-up, 2+ days)        | A check block fails if the mix-up shows at all                                                                                           | Engine            |
| Independent understanding (latest 3 alone right, 2+ days, 2+ kinds) | "Can do it alone": a block of 5 or more fresh answers alone, all right (or one slip plus 4 more right), 2+ days, 2+ forms, a story right | Engine            |
| Retention (2 of 3 right, 6+ days later)                             | Remembered: 3 of 4 right, no mix-up, a week later **and** again two weeks after that                                                     | Engine            |
| "Came back"                                                         | Forgotten at a later check, then re-teaching or revision                                                                                 | Equivalent        |

For journeys, the engine's conclusions are the ones stored and, in I4, shown. The tracker stays
shadow-only and can be compared in the background in I4, the same way as the old Brain.

## 2. Outstanding checks (now complete; details in section 6a of `i1-i2-report.md`)

| Check                                           | Result                                                                                                                                                                           |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database tests                                  | **1,124 passed** (32 files); 0 failed, 0 skipped                                                                                                                                 |
| Unit tests                                      | **2,068 passed** (64 files); 0 failed, 0 skipped                                                                                                                                 |
| Formatting, lint, type check                    | passed; no lint warnings                                                                                                                                                         |
| Production build                                | **passed**, with 6 warnings ("dynamic filesystem access"), all in two earlier-stage files this work did not touch (`src/exams/blueprints.ts`, `src/questions/import-written.ts`) |
| Migrations from an empty database               | all 32 applied; result identical to the Prisma schema                                                                                                                            |
| Development and test databases vs Prisma schema | up to date, no difference                                                                                                                                                        |
| Frozen DX system                                | "Frozen system intact: 51 files match"                                                                                                                                           |
| Browser (e2e) tests                             | **not run**: no screen changed in I1/I2; the 3 known failures stay unfixed as instructed                                                                                         |

## 3. Practice days versus practice sessions

**What it does.** Progress counts **learning days**: the days the child actually practised. One
learning day is one fixed unit of work: the day's practice at the current help level, then the
day's 2 checks alone. A second sitting on the same date cannot start another learning day; the
engine waits for the next date.

**Why days and not sessions.**

1. **Version 4 is built on days.** The window (21), the earliest referral (after 12), the block
   sizes and "2 checks a day" were all designed and tested as one unit per day, so the evidence
   behind them is about days. Counting sessions would change every one of those numbers' meaning
   and would no longer be the frozen version 4.
2. **"Can do it alone" requires answers on 2 or more different days.** This is the guard against
   short-term memory: getting questions right straight after practice is not the same as knowing
   it. If sessions counted, a child could work through a week's worth of steps in one evening.
   The day rule would still demand a second day, but the help would have faded far faster than
   version 4 ever tested.
3. **Retention is spacing.** Learning spread over days is remembered better than the same amount
   crammed into one day. Day-based progress keeps that spacing built in.
4. **Lack of activity is still never failure.** Only days with practice count; a child who skips
   days simply continues where they were (your approved change).

**Does it change version 4?** Not for a child who practises once a day: version 4 also had exactly
one unit a day, and the equivalence test shows identical decisions. What is new is a rule version 4
never needed: version 4 could not model two sessions on one day, so it had no rule for it. The
app needs one, and "one learning day per date" is the only choice that keeps version 4's tested
meaning. The other change (days away do not use up the window) is your approved one.

**Is it unfair to a child who wants to do more?** It would be if the app **stopped** them. It
must not. Proposal D for I3: after the day's step, the child can keep going with **extra
practice** on the same skill (existing practice questions, with the help ladder). It is
recorded as usual, and the parent sees it as activity. It does not move the journey forward and
**never counts as proof**, exactly as practice never counted in version 4. The child sees
something like "Great work today! Come back tomorrow for your next step. Want to practise a bit
more?" So nobody is blocked; only the evidence keeps its spacing. Counting extra sessions as
progress would need a new rules version and a new hidden-set test.

Nothing has been changed here.

## 4. Migration ordering

- **It is intentional.** This project's migrations are **not named after the real date**. Since
  Stage 1 (3 December 2026) they have been numbered as a planned weekly sequence, and they passed
  2027 two weeks ago: `20270105...` was made on 4 December 2026. Prisma applies migrations in
  **name order** only; the date in the name has no other meaning.
- **The order is safe.** `20270510090000_skill_journeys` sorts after the latest existing one,
  `20270509090000_stickers`, so it is applied last everywhere:
  - on the development database it applied cleanly;
  - on the test database, through the test setup's own migration run;
  - on a hosted preview database that already has the earlier migrations, it is simply the one
    new migration.
  - It changes no existing table; it only adds two tables, two lists of values, checks and a trigger.
- **One real risk for future work, not for this migration.** Running `prisma migrate dev --name
...` without renaming would produce a migration named with today's real date (`202612...`).
  That sorts **before** the 2027 ones, and Prisma would then report that the history does not
  match. Every future migration must continue the sequence after `20270510090000`. A small test
  could enforce "names strictly increasing, and the newest is the last one in the schema's
  history". I have not added it; tell me if you want it.

## 5. Not started

I3 has not been started. No screen has changed. Nothing is committed or pushed. Version 3,
version 4, all reports, frozen results, hidden sets, seals and fingerprints are unchanged.

## Updated I1/I2 completion status

- **I1 (shared engine): complete as built.** Version 4 reproduced exactly (756 runs), with your
  three approved changes and their tests. **One inherited defect is open:** the percentage
  story checks are out of grade (proposal A). Until you decide, percentage journeys must not be
  switched on.
- **I2 (saving and resuming): complete.** Schema, migration, store, switch, data download,
  deletion, data inventory and family scoping are done, and every check passes.
- **Diagnostic integration is not complete, and was not part of I1/I2.** Only the live check-up
  will feed the journey. Proposals B and C are what I3 needs for a coherent diagnosis-to-teaching
  experience within your existing approvals. The DX probes and the P2 follow-ups stay outside it
  unless you approve their prerequisites.
- **Nothing is committed or pushed. I3 has not started.**

## Decisions needed

| #   | Proposal                                                                                                                                                                          | Default if not approved                                                            |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| A   | Exclude the two out-of-grade percentage story kinds from journey checks, and write one Grade 6 percentage story question (DRAFT, reviewed); changes version 4 for 2 of 18 mix-ups | Percentage journeys stay out of I3; percentages keep today's check-up and practice |
| B   | Journey starts from the live check-up's four-outcome reading; only a **likely** mix-up is "the mix-up"                                                                            | Same as B; this is my recommended default for I3                                   |
| C   | A journey may hold two likely mix-ups of the same skill                                                                                                                           | One mix-up per journey; the second waits for its own journey                       |
| D   | Extra practice after the day's step, which never counts as progress or proof                                                                                                      | The child is told to come back tomorrow, with nothing more to do that day          |
| E   | A test that keeps migration names in order                                                                                                                                        | No test; the convention is documented only                                         |
