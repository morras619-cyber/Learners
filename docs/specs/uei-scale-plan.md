# UEI at scale: one Brain for every subject (FD-0127)

A working plan inside the UEI roadmap (#6), 1 January 2027. Not new research: it uses UEI1 (`docs/review/uei1/`), the UEI2 and UEI3
contracts and the existing planner. All numbers are about software and drafts. They do not say that children learn.

## 1. Where the gap really is

- The app can ask about 3,587 of 7,276 objectives. The rest is mostly speaking, listening, making and moving, which a screen must not pretend to test.
- In **every** subject the planner already finds a topic that is hard, opens a lesson, then another way, then checks alone on another day.
- It often has nothing to teach with: outside mathematics **57% of question views have no lesson** behind them. Mathematics: 4%.
- Only 15 mathematics topics name the skill that is hard, check it alone with fresh questions and plan a later check.

So the work is not thousands of diagnoses. It is lessons where there are none, and one shared check alone and later for every skill.

## 2. The framework: a kind of question

A lesson already belongs to a **kind** of question (find the cause in a text, double the consonant, read a scale), not to an objective. One good
kind serves many objectives and grades. That kind is the unit we teach, check and remember.

| Level                   | For                                                    | What the child gets                                                                                        |
| ----------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| 1 Practise and remember | Facts, words, names                                    | Practice, the explained answer, and coming back later. No diagnosis and no invented lesson                 |
| 2 Teach the skill       | Every strategy, rule or concept with its own lesson    | The skill is named; a lesson; a really different way; a check alone with unseen questions; a later check   |
| 3 Find the reason       | Few skills, where questions can tell reasons apart     | Level 2, and the likely mix-up. Today 15 mathematics topics; the pilots for decimals and Afrikaans plurals |
| Outside a screen        | Speaking, making, moving; beliefs and sensitive topics | A teacher or parent sees this. Never judged by the app                                                     |

**Where the objectives stand today** (counted from files by the central design, not played; an upper limit, above all for mathematics):

| Askable objectives | Practise and remember | Teach the skill could work | Find the reason |
| ------------------ | --------------------: | -------------------------: | --------------: |
| Mathematics (899)  |                    20 |                        832 |              47 |
| Languages (1,753)  |                 1,421 |                        332 |               0 |
| Sciences (341)     |                   286 |                         55 |               0 |
| All others (594)   |                   594 |                          0 |               0 |
| **All (3,587)**    |             **2,321** |                  **1,219** |          **47** |

"Could work" means: the kind has two ways of explaining and, inside one topic, at least 11 different questions (3 in the lesson, 5 alone, 3 later).
Broad kinds such as "fill the gap" are included until a teacher has said whether they are one skill; without them 171 language and science objectives fall away.

**The shared step** (`SKILL_STEP`, off): after help went well, five unseen questions of the same kind, alone, on another day; about a week later, after a real
break, three more. It uses the existing numbers of the check-up (4 of 5; 2 of 3), the existing planner, evidence reader and daily limits, and needs no
database change. It decides the next step only. It never says "mastered", gives no reason and enters no second Brain.

**What lessons alone cannot do:** outside mathematics most topics have too few questions of one kind for a full loop. About 298 groups have 5 to 10 and need a few more.
New questions are content: draft, reviewed, and a new content version for the founder to approve.

## 3. What the decimals trial leaves behind for every subject

- The shared topic reader and its register of what may be said (UEI2), and the one evidence contract (UEI3).
- Questions are tested with made-up children who hold a wrong idea, guess, follow a pattern, or **understand but slip**.
- Applied questions (stories) are read apart from the skill itself.
- The later check counts only after a real wait, with unseen questions.

The decimals questions get one more correction and an audit, and then wait for a mathematics teacher. They hold up nothing else.

## 4. Streams

| Stream                        | First work                                                                                      | Roadmap     |
| ----------------------------- | ----------------------------------------------------------------------------------------------- | ----------- |
| A Shared step (central)       | Name the skill, check alone, plan the later check: one step for all subjects, mathematics first | UEI4, 9, 10 |
| B Afrikaans HL and FAL        | Lessons by kind, starting from the plurals pilot                                                | UEI5, 9     |
| C English HL and FAL          | Lessons by kind                                                                                 | UEI6, 9     |
| D Sciences and other subjects | Lessons by kind, in English and Afrikaans                                                       | UEI7, 8, 9  |

One central design for A; B, C and D add lessons only, in files of their own. Lessons are not part of the content version, so they need no
database change. Every batch: written as a draft, read by someone who did not write it, then joined.

## 5. How progress is measured

Per subject and grade, before and after each batch, by script: objectives with a lesson for at least half their questions; with a second way; with enough
unseen questions to check alone and again later; and a made-up child who goes through the whole loop on website and phone, in English and Afrikaans.

Every combined update also carries a before-and-after content report that lists losses first (FD-0129); lessons follow
[lesson-writing.md](../standards/lesson-writing.md).

## 6. Order

1. **The consolidated preview** (`feature/uei-joined`), now frozen apart from corrections.
2. The next preview version: the first lessons of B, C and D, step A for mathematics, word problems apart, and decimals when audited.
3. Step A for languages, then the other subjects. Level 3 only where questions can really tell reasons apart.

Unchanged: teachers, first-language readers, lawyer and founder approvals; no real children; no activation; no thresholds.
