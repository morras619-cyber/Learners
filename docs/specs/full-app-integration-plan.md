# Full-app integration: architecture audit and implementation plan

Founder request, 10 December 2026: "Integrate Learners intelligence into the actual full app".
**Status: plan for founder review. No code has been changed for this milestone.**

Everything below about the current app was found by reading the code (read-only audit). File
paths are given so each claim can be checked.

---

## Part 1. Audit: what the app has today

Each area is rated:

- **Ready**: production-quality and reusable as it is.
- **Adapt**: works, but needs changes to carry the new intelligence.
- **Build**: does not exist yet.

### 1.1 Parent account and login: Ready

- Better Auth (`src/lib/auth.ts`):
  - email and password, email verification required, argon2 hashing;
  - 7-day sessions, CSRF and origin checks, rate limits in the database;
  - login, logout and failures recorded in the audit log.
- Pages: `src/app/signup`, `src/app/login` (two-step login for admins). Server-side checks:
  `requireParent()` and `requireAdmin()` in `src/lib/session.ts`.
- Consent:
  - versioned records (`src/lib/consent.ts`), required at sign-up and for each child;
  - withdrawing consent signs out all of the family's devices and children.
- Gaps outside this milestone: the terms and privacy pages are placeholders, and no email
  provider has been chosen (both already flagged).

### 1.2 Child profiles and child sign-in: Ready

- Add, edit, delete, PIN reset: `src/app/account/children/*`, `src/lib/learners.ts`,
  `src/lib/child-data.ts`.
- PIN: 4 digits, argon2, locks for 15 minutes after 5 wrong tries.
- Family devices and phone link codes (`src/lib/family-device.ts`, `src/lib/phone-link.ts`).
- "Who is learning?": `src/app/kids/page.tsx`, then the PIN screen, then a 2-hour child session.
  `requireChild()` (`src/lib/child-session.ts`) is checked on every child page and action.

### 1.3 Learner interface and navigation: Adapt

- Child routes are under `src/app/kids/`:
  - `home`, `subjects/[code]`, `topics/[topicId]`, `practice/[sessionId]`;
  - `checkup/[sessionId]`, `lesson/[skillId]`;
  - `mission`, `study`, `test/[testId]`, `calendar`, `quick`, `dress-up`.
- Home already has a "Continue learning" card (the next check-up step) and a "Today's
  session" card.
- **Adapt:** the Grade 6 fractions path is today a set of separate steps the child is sent
  between (check-up, lesson, guided, independent, retest). It needs to become one continuous
  journey driven by the teaching engine, entered from the same cards and topic page.

### 1.4 Lessons, practice, assessments and question generation: Ready for fractions, Adapt for the engine

- **Grade 6 fractions:**
  - 10 skills, 18 mix-ups, 60 diagnostic items (30 practice, 30 re-check), 40 picture lessons
    (explanation 1 and 2, English and Afrikaans): `data/diagnostics/grade6_fractions.json`;
  - code-computed generators and marking: `src/diagnosis/generators.ts`, `fractions.ts`;
  - the locked question-quality check: `src/diagnosis/quality.ts`.
- **Other subjects:**
  - maths templates for Grades 1-7 (`src/practice/maths/*`, `data/curriculum/*_templates.json`);
  - hand-written tap questions for most subjects (`data/questions/<subject>/gradeN.json`), some
    with mix-up codes on wrong options;
  - written answers for practice tests.
- **Topic practice** (`src/practice/session.ts`): 10-question rounds with difficulty levels
  (`src/practice/levels.ts`).
- **Adapt:** the teaching engine needs questions chosen _one step at a time_ by kind:
  - new numbers;
  - an unfamiliar story;
  - same-as-example;
  - a later re-check.

  Today a session's whole question plan is fixed when it starts.

### 1.5 Marking and feedback: Ready

- One marking path per format:
  - `markVariant` (`src/practice/session.ts`);
  - `markAnswer` (`src/questions/formats.ts`);
  - `markDx` (`src/diagnosis/generators.ts`);
  - `markWritten` (`src/questions/written.ts`).
- "Help, then try again" ladder (`src/practice/help.ts`):
  - a hint or "Show me how", then a fair twin question, then the answer;
  - only the first try counts;
  - `Attempt.hintShown` and `exampleShown` mark an answer as supported, and one shared rule
    (`src/learning/independence.ts`) separates independent from supported answers.
- The engine's rule "practice is never proof" fits this model directly.

### 1.6 Diagnosis and the Learning Brain: Adapt

- **Live:**
  - the check-up with up to 4 follow-ups (`src/diagnosis/checkup.ts`);
  - evidence rules (`src/diagnosis/evidence.ts`): a "likely" mix-up needs 2 or more sightings,
    2 or more question kinds and 2 or more days;
  - the parent check-up report (`src/diagnosis/report.ts`, with "how sure");
  - the loop rules (`src/diagnosis/progression.ts`, `skillLoop`).
- **Learning Brain** (`src/learning/brain.ts`, `fractions-brain.ts`):
  - levels "not enough evidence / getting it / can do it alone / remembers it";
  - used only by the parent page "What Learners knows" and by stickers.
- **Built but not used:**
  - `teaching-record.ts`;
  - `why.ts` and `why-wording.ts` (draft);
  - idea content (draft).
- **Next engine** (`src/learning/next/`):
  - pattern reader, improvement tracker, four outcomes;
  - behind `NEXT_ENGINE_SHADOW`: off by default, refused in production, never called by the app.
- **Simulation only:**
  - the adaptive diagnostic follow-ups (`src/simulation/dx3`);
  - teaching engines v1-v4 (`src/simulation/teach/`).

### 1.7 Current teaching and tutoring: Ready as content, Build as a process

- **Content is ready:**
  - picture lessons with explanation 1 and "learn it another way" (`lesson/[skillId]`);
  - step-by-step tutor and worked examples (`src/practice/tutor.ts`, `Tutor.tsx`);
  - pictures (`Visual.tsx`).
- **The process is missing:** nothing yet decides, from the child's evidence, when to switch
  explanation, how far to fade help, when independence is confirmed, or when to re-check and
  revise. Teaching engine version 4 does exactly this, but only as a simulation loop that drives
  a made-up learner.

### 1.8 Database and persistence: Adapt

- PostgreSQL with Prisma, 30 migrations.
- Learning records:
  - `PracticeSession`: kind practice, checkup, lesson, guided, independent or retest;
  - `Attempt`: the first try, with the mix-up shown, hint or example shown, and later re-check;
  - `HelpTry`, `Mastery`, `XpLedger`, `Sticker`;
  - plus calendar, study plan, practice tests and missions.
- **Missing:**
  - where the engine's position is kept (which explanation, which help rung, which check
    block, when the next later check is due);
  - a record of its _decisions_ (confirmed independent on a date with which evidence;
    forgotten; revised; not yet confirmed; parent suggested).

  Without these, the engine cannot resume across days or explain itself to a parent.

### 1.9 Parent progress and reporting: Adapt

- **Pages:**
  - family overview (`account/page.tsx`);
  - child progress (`children/[childId]`);
  - check-up report (`.../checkup`);
  - "What Learners knows" (`.../learning`);
  - tests, calendar with readiness cards and "Help tonight", notifications.
- **Honest wording is enforced by tests:**
  - no percentages;
  - never "mastered", "proven" or "struggling" (`why.test.ts`, `dashboard.db.test.ts`,
    `acceptance.test.ts`).
- **Adapt:** the pages cannot yet show:
  - "confirmed independently on …";
  - "possible mix-up" versus "likely mix-up";
  - "forgot and relearned", or that revision was needed;
  - "not yet confirmed, still practising";
  - a timeline of the teaching journey.

### 1.10 Experimental, shadow and development-only parts

- `src/simulation/*`: made-up learners, frozen systems, sealed hidden sets.
  - Versions 3 and 4 are locked by fingerprint tests.
  - A guard test stops the app importing the next engine.
- `NEXT_ENGINE_SHADOW`: shadow only, refused in production.
- `ALLOW_DRAFT_CONTENT`: on in development, off in production unless overridden. It drives
  `PrototypeBanner`.
- The demo family (Thabo and others) in `src/db/seed.ts` refuses to run in production.
- Three known browser-test failures, all the same locator: `getByRole('link', { name: /Lindi/ })`
  matches two links, in `accessibility.spec.ts:26` and `dashboard.spec.ts:21,57`. They stay
  unfixed, as directed.

---

## Part 2. The integration architecture

### 2.1 One shared engine, subject packs plug into it

```
src/learning/engine/            SHARED, subject-free (new)
  evidence.ts      reads Attempt / HelpTry / PracticeSession into one answer list
                   (reuses brain.ts shapes and independence.ts: no second definition)
  policy.ts        teaching engine version 4 as a PURE decision function:
                   decide(journey, evidence, rules, now) -> next step
  steps.ts         the step types: explain(A|B), practise(help rung, n), check-alone(n kinds),
                   later-check, revise, done, not-yet, suggest-parent
  schedule.ts      retention: when later checks are due; forgotten -> revision
  decisions.ts     what was concluded, when, on which answers (for parents)
  rules.ts         ENGINE_V4_RULES plus the founder's question-107 rule (below)
  pack.ts          the SubjectPack interface

src/learning/packs/
  grade6-fractions.ts   the first and ONLY pack: wraps the existing generators, marking,
                        quality check, picture lessons A/B, mix-up texts, earlier skills
  index.ts              registry; a skill without a pack is never offered the engine
```

**SubjectPack** (what a subject and grade specialist provides; the shared engine never knows
fractions):

- its skills and earlier-grade skills, with CAPS/ATP sources;
- its mix-ups, with parent text and "do it together" suggestions;
- explanations A and B for each skill (existing `SkillLesson` rows);
- a question maker for each question kind (new numbers, unfamiliar story, same-as-example,
  re-check), with marking and the mix-up each answer can show;
- which question kinds are good enough to _check_ with (from the locked quality check;
  `checkPool` in the simulation already computes this);
- hints and worked examples (existing tutor and help ladder).

A second subject is added by writing a pack, not by changing the engine. The app shows the
engine only for skills that have a pack, so it never claims support it does not have.

### 2.2 From simulation loop to app decision function

Version 4 today runs a whole three-week journey in one go against a made-up learner. In the app,
a child comes back on different days, so the engine must answer one question at a time: "given
everything this child has done on this skill, what is the next step?"

- `policy.ts` is version 4's logic rewritten as that pure function. It takes the evidence from
  the database and the journey position, and returns the next step. It has no database access,
  no randomness and no learner model.
- **Safety gate (required before any screen uses it):** a test drives the new `policy.ts`
  through the simulation, using the frozen version 4's own made-up learners and seeds. It must
  make **the same decisions** as the frozen `engine-v4.ts` on every development learner. The
  only allowed differences are the question-107 change, which has its own tests. This proves we
  are integrating version 4, not a lookalike. Version 3, version 4 and every frozen result stay
  untouched.

### 2.3 Founder decision 107, built in

- When a child forgets a concept a second time, the engine does not call in a parent. Instead:
  1. targeted revision and re-teaching;
  2. a new independent check block (fresh answers, same strict rules);
  3. a new spaced later check.
- A parent is recommended only if the child still cannot do it alone after that revision and
  support.
- The parent is always told that revision was needed.

This is a rule change to the selected version 4 baseline that you approved, with tests. It is not
a new engine version.

### 2.4 Diagnosis feeding teaching

- The live check-up stays the entry point (`checkup.ts`, the evidence rules, follow-ups). It
  finds which skill to work on and any mix-up seen.
- The teaching engine starts from that skill and that suspected mix-up, and keeps two things
  apart:
  - **possible mix-up**: seen, but not enough evidence yet;
  - **likely mix-up**: the existing evidence rule: 2 or more sightings, 2 or more kinds,
    2 or more days.
- The simulation's adaptive follow-ups (dx3) stay simulation only unless you approve them
  separately.

### 2.5 Persistence (a schema change: needs your approval)

Two new tables in the app schema; nothing existing is changed:

- **`SkillJourney`**: one per child and skill. Fields:
  - phase (finding out, explaining, practising, checking, waiting for later check, revising,
    confirmed, not yet confirmed, parent suggested);
  - explanations tried, and the B result;
  - current help rung and current check-block size;
  - teaching-window start;
  - next later-check date;
  - counts of times forgotten and revised;
  - engine rules version.
- **`LearningDecision`**: append-only. Each conclusion records:
  - the kind (confirmed independent, remembered, forgotten, revised and reconfirmed, not yet
    confirmed, possible or likely mix-up, B helped / B not shown, parent suggested);
  - its date;
  - the answers it rests on (attempt ids);
  - the engine version.

  This is what the parent report reads, and it lets every claim be traced back to its evidence.

The evidence itself stays in the existing `Attempt`, `HelpTry` and `PracticeSession` tables, so
nothing is stored twice. Also in this stage:

- `docs/data-inventory.md` is updated;
- export and delete include both tables;
- every query is scoped to the signed-in family;
- a test tries to read another family's journey.

### 2.6 Switching it on

- A new config switch `TEACHING_ENGINE`:
  - on in development and preview;
  - off in production, and refused there until you separately approve.
- When it is off, Grade 6 fractions behaves exactly as today.
- Synthetic learners never touch the database. Demo children are clearly made-up and are refused
  in production.

---

## Part 3. The learner experience (actual child screens)

1. **Sign in:** the existing "Who is learning?" screen, then the PIN.
2. **Choose:** home, then Maths, then the Grade 6 fractions topic. The home card "Continue
   learning" shows the engine's next step, and also any later checks that are due.
3. **Find out:** the existing check-up (no feedback during it, as today).
4. **Diagnosis:** the check-up picks the skill and any possible mix-up.
5. **Explain:** the existing picture lesson (explanation A), then a few questions alone.
6. **Explain differently:** if A did not land, A once more as a comparison, then "Learn it another
   way" (B).
7. **Guided practice:** daily short sessions with the existing help ladder. Help fades from a worked
   example, to a hint on request, to a hint only after a wrong answer.
8. **Help decreases:** the screen says so plainly ("this time, try first; help is there if you
   need it").
9. **Show what you can do alone:** short check blocks of fresh questions, including a story question.
   During a block there is no right/wrong after each answer (a check, not a lesson); a friendly
   summary comes at the end. Proposed: see decision 5.
10. **Later checks:** a week later, then two weeks after that. Due checks appear on home and in
    "Today's session".
11. **Revision:** a forgotten concept is revised and re-taught, then checked alone again.
12. **Progress:** the child sees "I can do this on my own!" (confirmed), "Still practising" (not yet),
    "Time to remember!" (later check due), and sensible next activities: the next skill, or the
    earlier-grade skill if a gap was found.

All of this happens inside the existing child screens: `home`, `topics/[topicId]`,
`lesson/[skillId]`, the check-up and practice cards, and the help ladder. It uses the existing
design (Nunito Sans, 48px touch targets, minimal reading), English and Afrikaans, and the
prototype banner wherever draft content shows.

## Part 4. The parent experience

These are reworked pages; the existing honesty tests still apply.

- **Child page:** what the child is learning now, with one line per active skill.
- **"What Learners knows" (fractions):** one card per skill, built from `LearningDecision`:
  - "Can do it on their own: shown on 12 March with new questions and a story question", with
    the questions behind it viewable;
  - "Still practising: not yet confirmed" (never a failure label);
  - "Possible mix-up: we've seen it once; we're checking" versus "Likely mix-up: seen several
    times on different days";
  - "Forgot it after a few weeks; we revised it and they showed it again on …";
  - "Revision was needed" (always told; question 107);
  - "We suggest you help" only when the engine reaches that point, with the mix-up's existing
    "do it together" text;
  - a simple timeline of the journey.
- **Always:** no percentages, no "mastered", "struggling" or "diagnosed", no claims that results
  are proven, and the prototype banner while content is not teacher-reviewed.

---

## Part 5. Stages

Each stage ends with `npm run ci` (the three known browser failures are left as they are) and a
short report.

| Stage                         | What is built                                                                                                                                                                                                                                                   | Main files                                                                                                                                    |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **I1** Engine core            | `src/learning/engine/*` (pure); `SubjectPack` and the fractions pack; question-107 rule; the **equivalence test** against frozen version 4; guard so only packed skills use it. No screen or database change.                                                   | new `src/learning/engine/`, `src/learning/packs/`; reads `src/diagnosis/*`, `src/simulation/teach/*` (unchanged)                              |
| **I2** Persistence            | Migration for `SkillJourney` and `LearningDecision`; history loader; scheduling; `TEACHING_ENGINE` switch; export, delete and data inventory; family-scoping database tests.                                                                                    | `prisma/schema.prisma`, new migration, `src/lib/config.ts`, `src/lib/child-data.ts`, `docs/data-inventory.md`, `src/learning/engine/store.ts` |
| **I3** Child journey          | The 12 steps above in the existing child screens, English and Afrikaans; step-by-step question choice by kind; home and "Today's session" cards; accessibility.                                                                                                 | `src/app/kids/{home,topics,lesson,checkup,practice}`, `src/diagnosis/checkup.ts` (calls the engine), `src/lib/study.ts`, `src/i18n/*`         |
| **I4** Parent experience      | Engine-backed "What Learners knows", child page, timeline, suggestions; honesty tests extended.                                                                                                                                                                 | `src/app/account/children/[childId]/{page,learning,checkup}`, new `src/learning/engine/parent-words.ts`                                       |
| **I5** Full journeys and demo | Made-up demo children at different points (just starting; mid-practice; later check due today; forgot and revising); full browser tests (parent signs up, adds child, child learns, parent reads the report); screenshots; a development build to walk through. | `src/db/seed.ts`, `src/db/demo-*.ts`, new `e2e/teaching-journey.spec.ts`                                                                      |
| Optional, alongside           | Read-only teach-3 recount with the corrected definitions, as a **separate** comparison file (the original report kept; no tuning).                                                                                                                              | new `scripts/review/t3-recount.ts`, new `docs/review/simulation/phase3/t3-recount.md`                                                         |

## Part 6. Decisions needed before I start

1. **Schema change.** May I add the two tables `SkillJourney` and `LearningDecision`? This lifts
   the earlier "no database or schema changes" rule for this milestone.
2. **Live Brain role.** For Grade 6 fractions, with the switch on, the teaching engine replaces the
   existing check-up loop (`skillLoop`). The parent's "What Learners knows" then reads the engine's
   recorded decisions. The current Learning Brain stays in the code and runs in shadow, for
   comparison. This lifts "no live Learning Brain changes" for this skill, and only with the switch
   on.
3. **Switch.** On in development and preview; off in production and refused there until you approve.
4. **The three-week limit in real life.** Children won't come every day. I recommend counting
   **days the child actually practised this skill** (21 of them), with a calendar cap of 6 weeks.
   After that, "not yet confirmed, keep practising". The alternative is 21 calendar days.
5. **Checks alone.** No right/wrong after each answer during a check block, with a friendly summary
   at the end. Version 4's simulation assumed checks do not teach.
6. **How you experience it.** Two options:
   - (a) I run the development build here and send you screenshots and a walk-through of each
     journey;
   - (b) a hosted preview with made-up data only. That needs a hosting decision and possibly a
     cost; real families still need South African hosting before any real data.

   I recommend (a) now and (b) later.

7. **Stage rhythm.** Report and pause after each stage (I1 to I5), or continue through I1 and I2
   (no visible change) and pause before the child screens (I3)?

## Part 7. Honest limits

- Only Grade 6 fractions will have the engine. The other subjects keep topic practice and are not
  described as adaptive.
- Version 4's results come from made-up learners. The app will not claim that it teaches
  effectively; that needs a properly designed pilot with real children, which needs your separate
  approval.
- Content (lessons, questions, explanations A and B) is still not teacher-reviewed; the banner stays.
