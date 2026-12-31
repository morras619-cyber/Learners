# What stops a release to families (LE9.38)

**The three classes were approved by the founder on 26 December 2026 (#111), as the least that must
hold. That is not approval of a release.** Nothing here weakens an existing rule:
it puts rules that already exist in different documents on one page. A release to families needs the
founder's own written decision even when every line below is clear (`AGENTS.md`, `main` is production).

**Where this list stops:** it says what must stop a release. It cannot show that children learn.
Only real use with real children, later and with consent, can show that.

## How serious a failure is

| Class            | Meaning                                                                                            | What happens                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **1. Stops all** | A child could be harmed, marked wrongly, or seen by the wrong person; or stored data could be lost | No release, and the feature is switched off where it already runs   |
| **2. Stops it**  | A child or parent is told something the evidence does not support, or cannot finish a main task    | That feature stays switched off until it is fixed and checked again |
| **3. Noted**     | Something is untidy, slow or unclear, but nobody is misled and every main task can be finished     | Recorded with an owner; a release may go on if the founder agrees   |

Nobody may move a failure to a lower class to let a release go on. A test that fails is never
skipped or weakened. "Not observable" is never counted as passed.

## Class 1: stops all

| Failure                                                                          | How we would see it                                                         | LE       |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------- |
| A right answer is marked wrong, or a wrong one right                             | Answer-key checks for every question; the marking lock; replayed journeys   | LE3, LE6 |
| One family can see or change another family's data                               | The family tests on every query and phone route                             | LE8, LE9 |
| A child's data leaves for an outside AI, tracker or other service                | `src/guards.test.ts`                                                        | LE6, LE9 |
| Content nobody approved is shown to a real child                                 | Draft content is refused in production (`src/lib/config.ts`)                | LE3, LE9 |
| An unapproved Brain version decides for a real child                             | The switches are refused in production (`src/lib/config.test.ts`)           | LE3, LE9 |
| Stored data is changed or lost by an update that was not approved                | The database approval gate; the check before an import; a practised restore | LE9      |
| Real family data is kept outside South Africa, or before the legal check is done | Issues #33 and #34                                                          | LE8, LE9 |

## Class 2: stops the feature

| Failure                                                                                      | How we would see it                                              | LE            |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------- |
| A child is said to know something from taking part, from help, or from one good day          | Brain tests and simulated children; parent wording tests         | LE3, LE4, LE8 |
| A child is kept on something that is not helping, with no rest, other way or adult called in | Practice-stop and rest tests; simulated children                 | LE3, LE9      |
| A parent page shows a graph, level or improvement the evidence does not support              | Dashboard tests: positive, too little evidence, attention needed | LE8           |
| Pressure: streaks, chance, comparison with others, buying                                    | `src/guards.test.ts`                                             | LE1, LE7      |
| A child or parent cannot finish a main task on a phone, or with a keyboard or screen reader  | Browser tests, accessibility checks, and real phones (#35)       | LE1, LE2, LE9 |
| A main screen has no Afrikaans, or the Afrikaans was never read by a first-language reader   | Language tests; a first-language reader (question 393)           | LE1 to LE8    |
| The website and the phone app say different things about the same child                      | Shared rules, one server, and the phone route tests              | LE9           |

## What stops a release today

These are open on 25 December 2026. Every one needs a person, not only more code.

| Open                                                                            | Issue or question |
| ------------------------------------------------------------------------------- | ----------------- |
| Teachers have not reviewed the questions, lessons and Brain numbers             | #26, #29          |
| A lawyer has not checked consent, how long data is kept, and children's privacy | #34               |
| The app does not run on South African hosting                                   | #33               |
| The newer Brain is not yet approved to decide for children                      | #51               |
| Store accounts and tests on real phones are not done                            | #35, #41          |
| Hearing a first-language Afrikaans reader on the new wording                    | question 393      |

**Founder decision asked:** do you agree with the three classes and with what is in class 1 and 2?
