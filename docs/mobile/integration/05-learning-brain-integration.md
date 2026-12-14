# 05 · Learning Brain integration

Status: The current state is [REPORTED] by a research agent and spot-checked. The design is [PROPOSED].

## One Brain, on the server

**There is exactly one place where Learners decides what a child knows.** That place is the server. The mobile app does not contain:

- mastery rules;
- evidence rules;
- mix-up detection;
- next-step logic;
- XP rules;
- marking.

It sends what happened and shows what the server concluded.

The mobile branch currently breaks this rule in a small way:

- 3 demo questions and 4 demo missions carry answer keys and are marked on the phone.
- Missions are rotated by the phone's date.

These are labelled "sample" and "not recorded as mastery", so no harm is done today. But they **must be removed**, not connected, when real data arrives. [CONFIRMED]

## What exists today: each component and its real scope (founder clarification, 12 Dec)

"Learning Brain" is used loosely. It is really **seven separate components**. Most of Learners' educational intelligence works across **all grades and subjects**; only the deepest diagnosis and the adaptive teaching engine are limited to Grade 6 fractions. [CONFIRMED in code, 12 Dec]

| #   | Component                                                                                                                           | What it does                                                                                                                                                                              | Scope                                                                                                          | Status                                                           |
| --- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 1   | **General learning record and independence rule** (`src/learning/independence.ts`, `Attempt`)                                       | Every answer is stored; it is "independent" only with no hint, no example, not after help, not seen before                                                                                | **All grades, all subjects**                                                                                   | LIVE                                                             |
| 2   | **Help ladder and feedback** (`src/practice/help.ts`, tutor steps, worked steps)                                                    | Hint / "Show me how" → try again → explanation + a similar question → answer. Only the first try is evidence. Hand-written questions explain the specific mix-up behind each wrong option | **All grades, all subjects** (worked steps for code-made Maths; mix-up explanations on hand-written questions) | LIVE                                                             |
| 3   | **Mastery tracking** (`src/practice/mastery.ts`, `levels.ts`, mastery challenge and star)                                           | Practice levels; "building / strong / needs practice", never from one session; a mastery challenge per topic                                                                              | **All grades and subjects with practice questions**                                                            | LIVE                                                             |
| 4   | **Personalised recommendations** (`todaysMission`, `topicOffers`, `subjectOffers`, study plan, "Ready for Friday", "Where are we?") | Daily mission from mastery, the calendar and tests; quick, memory and mastery offers; study plan before tests                                                                             | **All grades and subjects**                                                                                    | LIVE                                                             |
| 5   | **Spaced review (memory challenges)**                                                                                               | Re-asks objectives practised at least 7 days ago                                                                                                                                          | **All grades and subjects**                                                                                    | LIVE. It is review practice, **not** a confirmed retention check |
| 6   | **Misconception detection and diagnostic confirmation** (`src/diagnosis/*`, check-ups, Stage 24 loop)                               | Possible → likely mix-up (2+ sightings, 2+ kinds, 2+ days); lessons, guided and independent checks; re-check a week later; parent report "What Learners knows" (`src/learning/brain.ts`)  | **Grade 6 fractions only**                                                                                     | LIVE, content still draft                                        |
| 7   | **Adaptive teaching engine** (journeys v4.3: explanations A/A/B, fading help, checks alone, **retention checks at 1 and 3 weeks**)  | Teaches a likely mix-up step by step and checks it later                                                                                                                                  | **Grade 6 fractions only**                                                                                     | **PREVIEW/DEVELOPMENT ONLY.** Refused in production              |
| —   | Next-engine shadow (pattern reader, quality check, improvement tracker)                                                             | Test view only                                                                                                                                                                            | Grade 6 fractions                                                                                              | PREVIEW/DEVELOPMENT ONLY                                         |
| —   | dx3 adaptive follow-ups, T1/T2 simulations                                                                                          | Research                                                                                                                                                                                  | —                                                                                                              | SIMULATION ONLY                                                  |

**What this means for the phone:**

- Components 1–5 can be offered on the phone for every grade and subject once their routes exist (Phases 4–6).
- Component 6 appears only for Grade 6 fractions, and the phone must not suggest it exists elsewhere.
- Component 7 and everything below it stay off in production. **Experimental functionality is never enabled in production**; turning on the teaching engine for real families remains your separate decision.
- "Confirmed retention" exists only inside component 7. Memory challenges (component 5) must never be described as proven retention.

**Mobile rule:**

- The mobile API exposes only LIVE parts in production builds.
- Preview-only parts are reachable only where their switch is on, which is never in production.
- **Nothing is switched on because the phone needs it.** Turning on the teaching engine for real families remains your separate decision.

## Evidence classes (new, explicit) [PROPOSED]

Every answer the server stores gets one **evidence class**. This makes the existing rules explicit and adds offline. The classes, from weakest to strongest:

| Class                  | Meaning                                                                                                                                     | Can raise mastery / Brain level?                                                                                                  | Example                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `exploration`          | Free play in a Learners World game, trying things out                                                                                       | **No.** Not evidence at all                                                                                                       | Moving pizza slices around |
| `homework_assisted`    | Work done with the Homework Helper (Phase 14b)                                                                                              | **No** for "Can do it alone"; may suggest practice                                                                                | Child photographed a sum   |
| `practice_offline`     | Answered without a connection; given immediate **provisional** feedback on the phone, then validated and re-marked by the server after sync | **No.** It is recorded and shown as practice only. It never establishes independent mastery, diagnostic confirmation or retention | Bus ride, no data          |
| `assisted`             | Any support before the first try: hint, example, after help, familiar question, teaching just before                                        | Counts for "Getting it" only (as today); never for "Can do it alone"                                                              | Child tapped the hint      |
| `practice_online`      | First try, no support, ordinary practice                                                                                                    | Yes, through existing mastery rules                                                                                               | Normal round               |
| `independent_assessed` | First try, no support, in a check-up, re-check, teaching-engine check or memory check, or an assessed game moment, online, server-timed     | Yes; the only class that can confirm "Can do it alone" or (teaching engine only) "Remembers it"                                   | Week-later re-check        |

**Key point:** server re-marking proves an answer was **marked correctly**. It does **not** prove the child did it **alone**.

- An offline answer could have been helped by anyone.
- Its timing cannot be trusted, because the phone's clock can be changed.

So offline answers never become independent evidence, however they are marked. The same holds for game completion: **finishing a game never establishes mastery by itself** (document 11, Phase 14).

**How this maps to code:**

- `Attempt` already stores `hintShown` and `exampleShown`.
- `HelpTry` already stores tries after help.
- Session kinds already separate check-ups from practice.

What is new is:

1. a stored `evidenceClass` (or an `origin` of `online|offline` from which the class is computed);
2. the Brain and mastery loaders excluding `practice_offline` from evidence.

That is a **schema change**. It needs your approval, a migration, and an update to `docs/data-inventory.md`. [DECISION]

## How the phone triggers the Brain

Nothing special is needed. The Brain is recomputed from stored answers every time it is read. When the phone posts an answer through the same `submitAnswer` / `submitDx` services, the next read of the progress screen or parent report reflects it. **This is what makes "one Brain" true.**

## What the phone shows from the Brain

- **Child screens:**
  - the buddy mood the server suggests;
  - level-up events;
  - stickers;
  - XP;
  - "finished" words: `alone` | `grown-up` | `not-yet`.

  Never percentages, never "mastered", "struggling" and so on.

- **Parent Portal screens (app Phase 11; already live on the website):**
  - the existing parent wording (Brain levels, "how sure", next step);
  - check-up report words;
  - the journey wording, only where the engine is on;
  - "we don't know yet" when evidence is thin.

  The wording is produced on the server, so web and phone say the same thing.

- **Recommendations:**
  - missions (`todaysMission`);
  - topic offers;
  - study-plan "today" (`todaysSession`).

  All are server results.

## Honesty and safety rules carried over

- One session can never label a child.
- Rewards never depend on independence; asking for help never costs XP.
- Brain thresholds and rules are protected baselines (`PROJECT_STATUS.md`). The mobile integration must not change them.
- The Brain currently covers Grade 6 fractions only. For other topics the phone must show mastery levels from practice, not Brain levels, and say so honestly.
