# CRA and MTL: compatibility review against the founder's eight principles

Written 17 December 2026 on the CRA branch (`learners-cra5a-academic-calendar`). The MTL branch
(`wraggies-first-day-diagnostic`, last commit `a344870`) was **read only, never changed**. The two
workstreams stay separate until the Educational Systems Integration milestone. This document lists
what already fits, what could collide, and what to decide at that milestone. Nothing here is built
except the principle 7 guard (section 7) and the CRA6 fraction pilot data (section 2).

## Founder decisions (17 December 2026, after this review)

The founder approved the overall direction and these principles. They replace the "to decide"
wording below wherever the two differ.

- **Shared identity:** permanent learning-skill keys are the shared curriculum identity (I1,
  approved).
- **MTL IDs:** every permanent MTL difficulty ID (`FR-001` ...) is preserved, never renamed or
  reused.
- **First pilot:** CRA6 mappings for the existing fraction skills are prepared as the first
  compatibility pilot (I2). Status: prepared as data and tests, nothing written to any database.
  See `docs/specs/cra6-fractions-pilot.md`.
- **One evidence system:** no separate MTL evidence, mastery or learner-progress system (section 3
  rules confirmed).
- **Targeted teaching during a pending memory check:** immediate targeted teaching is allowed
  while a learner has a pending 7- or 21-day memory check (I4, decided).
- **Assisted teaching is separate from independent evidence:** assisted teaching never counts as
  "can do it alone" or memory evidence (I4, decided).
- **Who builds what:** ChatGPT is converting the teaching prototypes into structured, versioned,
  bilingual instructions (MTL5B). Astra builds the reusable native TeachingScene presentation
  layer. CRA provides the identity and mapping layer they attach to. The workstreams stay separate
  until integration.

## What each side holds today (facts)

**CRA (this branch).** Curriculum versions and their activation guard; the release-candidate
tables in the `curriculum` schema: `learning_skills` (a version-independent skill key such as
`maths.fractions.compare`), `learning_skill_equivalences` (links a learning skill to an objective
or a diagnostic skill in a given curriculum version), numeric scopes and the authenticated
reviewer approvals. The release candidate changes **no** learner table (checked: no `app` model
changed in `ed98f39`). `learning_skill_equivalences` exists but is still empty: populating it is
CRA6, not started.

**MTL (other branch).** An offline library, `docs/specs/master-teaching-library/fractions.json`
(version `MTL1-fractions-draft-1`), read by `scripts/review/master-teaching-library.ts`: 11
learning-difficulty IDs `FR-001` to `FR-011`, each with skills, the legacy error-pattern codes it
covers (all 18 existing codes from `src/diagnosis/generators.ts`), a bilingual lesson and checks.
`supportPriorities()` turns a child's marked answers into a proposed support step. Its own header
says: offline candidate only, no learner labels, no parent reporting, no persistence, no release.
The MTL branch does not touch `prisma/`, `src/app`, `src/lib`, `src/missions` or `src/curriculum`.
So today the two branches cannot collide in the database or the app.

## Principle by principle

### 1. CRA decides what to learn, MTL decides how to teach a difficulty

Fits. Nothing in CRA chooses teaching methods, and nothing in MTL chooses curriculum content or
pacing. Concern for integration: MTL's `skills` lists (for example `FR6-ADDSUB`) must keep meaning
"skills of the curriculum the learner is on", which CRA owns. MTL should never decide that a skill
belongs to a grade or term.

### 2. Compatible, stable skill identifiers (main concern)

- MTL keys its entries by **diagnostic skill codes** (`FR5-COMPARE`, `FR6-ADDSUB`, `FR6-PERCENT`, ...).
  In the database a diagnostic skill belongs to **one curriculum version** (its key includes the
  version).
- CRA's version-independent identity is `learning_skills.skill_key`; the link between the two is
  `learning_skill_equivalences`, empty until CRA6.
- Risk: if MTL becomes live keyed only by `FR6-ADDSUB`, a new curriculum version (2027) that renames
  or splits that diagnostic skill would silently detach MTL's lessons and a child's recurring-error
  history.

Approved by the founder on 17 December 2026 (points 1 to 3); point 4 is built for the fraction
pilot (`src/curriculum/learning-skills-pilot.test.ts`) and repeats at integration:

1. The **learning skill key** is the one identity both systems store against. MTL's difficulty IDs
   (`FR-001`...) stay MTL's own and never change.
2. Diagnostic codes such as `FR6-ADDSUB` stay valid as aliases. They are resolved to a learning
   skill through `learning_skill_equivalences` for the child's curriculum version.
3. Never rename or reuse an `FR-0xx` ID, a diagnostic skill code, an error-pattern code or a
   learning skill key. Retire, don't rename (as for questions).
4. A test at integration: every skill named in MTL resolves to exactly one learning skill in the
   active version; every one of the 18 error-pattern codes is still covered.

### 3. No competing learner-progress, mastery or evidence systems (main concern)

Existing learner evidence today: `Attempt` (every answer, with help used), `Mastery`, check-up
results, and the teaching engine's `SkillJourney` and `LearningDecision`. MTL's
`supportPriorities()` derives findings (`activeMatches`, `recurring-pattern`,
`recent-success-observed`, `masteryConfirmed: false`) **from observations, without storing them**.
That is the right shape.

Rules proposed for integration:

- MTL reads the existing attempts (server-marked, with the existing help flags); it never keeps its
  own answer log or its own mastery level.
- A recurring difficulty is worked out from attempts each time, like the missions planner does,
  or, if it must be stored, as a `LearningDecision`-style record in the existing engine tables,
  never a parallel "MTL mastery" table.
- "Can do it alone" and memory evidence stay the engine's decisions (independent check answers
  only). MTL's guided practice is teaching, never evidence, which matches its own rules.
- MTL's server-side requirement (task identity and pattern codes from the server, never the
  client) matches how attempts are already marked.

### 4. The academic calendar governs automatic pacing only

Fits today. The calendar gates only the missions' "Something new" step and the curriculum version
choice. Everything else works on any day (`docs/specs/holiday-missions.md`, section 2). Rule for
integration: no MTL lesson, recurring-difficulty step or parent-chosen topic may ever be gated by
`allowsNewContent()`.

### 5. Holidays keep revision, targeted teaching, parent topics and games

Fits today, with one gap: a brand-new child with nothing in class gets an empty holiday mission.
Design for approval: `docs/specs/holiday-missions.md`, section 3 (a "Looking back" step from terms
already finished; MTL difficulties first).

### 6. 7- and 21-day checks are optional, never prerequisites for support

Checked in the engine (`src/learning/engine/policy.ts`, `sitting-rules.ts`):

- Memory checks are fixed 7 and 21 days after "can do it alone". Missing one is "insufficient
  recent evidence", never forgetting, and a catch-up check follows. Good.
- Ordinary practice, check-ups, missions and subject pages are never blocked by a pending check.
- **Concern:** inside a teaching journey, between "can do it alone" and the memory check, the app
  offers no journey sitting for that skill (decision F5: the child is told to come back on the check
  day; the engine itself would allow extra practice). If the child meets the same difficulty again
  in that window, the journey does not reteach it. Today that is acceptable because the topic stays
  open for normal practice, but at integration a **recurring MTL difficulty must be able to start
  targeted teaching at once**, without waiting for the memory check, and without counting that
  teaching as memory evidence. **Founder decision (17 December 2026): allowed, and assisted
  teaching stays separate from independent evidence.** How to build it, for the integration
  milestone:
  - the targeted teaching runs beside the journey, as teaching only. The journey's step, its
    memory-check dates and its "can do it alone" record do not move.
  - its answers are recorded as attempts with help (as they are today), so they can never count as
    independent or memory evidence;
  - the 7- and 21-day check still happens on its date. What a missed or failed check leads to
    is unchanged (the engine's existing rules).
  - tests: a pending check never blocks targeted teaching; teaching answers never change the check
    date or the evidence level.
    Not built on this branch (the engine is shared with the live journey code, so the change belongs
    to the integration stage).
- MTL already says `waitingDaysRequired: 0` for targeted support. Consistent.

### 7. Learner database changes trigger a recovery review (built now)

Added on this branch: `src/db/learner-schema-review.ts` and its test. It fingerprints every model
and enum in the learner (`app`) schema of `prisma/schema.prisma` (comments and spacing ignored).
If any learner table changes, CI fails until someone reviews the recovery and data-preservation
procedures (backup and restore, export and delete, `docs/data-inventory.md`, rollback) and records
that review in `docs/recovery/learner-schema-review.json`. Curriculum-only changes do not trigger
it. Today's baseline: 51 learner models and enums, reviewed against the CRA5E.3 recovery rehearsal.

This will also fire when MTL or the phone branch add learner tables at integration, which is the
intent. With A2's switch on, learner-table changes reach the shared database only through the
approved "Database changes" workflow (`docs/specs/cra5e3/a2-database-changes.md`).

### 8. Website and phone app use one authoritative backend

Fits today: the phone API lives in this same Next.js app (`src/app/api/mobile`, `src/app/api/v1`)
on the same database and rules. Rules for integration: MTL's lessons and support decisions must
live on the server and be served to both the website and the phone app through the same functions.
The MTL browser prototypes (`docs/specs/master-teaching-library/*.html`) stay prototypes; neither
client may carry its own copy of the teaching logic or marking.

## Open items for the Educational Systems Integration milestone

| #   | Item                                                                                                    | Owner            |
| --- | ------------------------------------------------------------------------------------------------------- | ---------------- |
| I1  | Agree the learning skill key as the shared identity; MTL resolves diagnostic codes through equivalences | approved 17 Dec  |
| I2  | Populate `learning_skill_equivalences` for the fraction skills MTL uses (needs CRA6)                    | prepared (pilot) |
| I3  | Decide where a recurring difficulty is stored, if at all (existing engine tables only)                  | founder decision |
| I4  | Decide how targeted teaching works between "can do it alone" and the memory check                       | decided 17 Dec   |
| I5  | Holiday mission "Looking back" step and MTL's place first in the order                                  | approved 17 Dec  |
| I6  | Integration tests: MTL skills resolve; 18 patterns covered; no calendar gate on support                 | at integration   |
