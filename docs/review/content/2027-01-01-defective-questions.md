# Questions that could mark a child unfairly: what they may have influenced, and the correction

1 January 2027 (FD-0129, rule of #117). Drafts for the next content version. Written by an AI writer and checked by a second, independent AI
reader: not reviewed by a teacher or first-language reader. Nothing here is on the preview yet.

## What was found

While lessons were being fitted to questions, readers found questions with a second right answer. 62 were examined:

| Outcome                                                           | Questions |
| ----------------------------------------------------------------- | --------: |
| Replaced by a new question on the same objective                  |        54 |
| Sound after all, kept as it is                                    |         5 |
| Kept until a teacher or first-language reader decides (section 4) |         3 |

Of the 54: in 21 a wrong option was also right, in 32 a child could fairly have chosen another answer, and in 1 an English word stood among the
Afrikaans options (its marks were right). No objective loses a question: each new one takes the place of the old one.

## What such an answer may have influenced

These questions are in everyday practice and practice tests. Until the next version goes live, an unfair mark can count in:

- how strong a topic looks to the child and the parent (Strong, Learnt, Needs practice);
- what the app suggests next: a lesson, more practice or a later check;
- the test-readiness card and the evening note;
- where the old question named a mix-up: the likely reason given for a mistake.

One answer never decides any of these by itself. Each objective has about 8 questions, and the largest group here is small. A child who met
several of them in one topic (the he/she questions in Grades 1 to 3, the first sounds in Afrikaans Grade 2) could look weaker than they are. So
far only made-up children use the app. The repository cannot see how many stored answers there are.

## The proposed correction

The app already has one rule for this (`src/evidence/corrections.ts`). With the next content version:

1. The 54 old questions retire, and the new ones are asked.
2. The answers, marks and test totals that were given **stay exactly as they were**, in the history and in the download.
3. For 53 of them the old answer no longer counts in any **conclusion made from then on**, right or wrong. For the 1 wording fault it still counts.
4. Conclusions are worked out again from the answers that are left. If too few are left, the app says it does not know enough yet. A topic may
   therefore change its word, up or down. No stars or rewards are taken away.

This needs no change to the database structure and no change to stored rows. It goes live only when the founder approves the exact content version.

## The questions

### ENGHL G3

| Old question         | New                    | Kind      | What was wrong                                                                                                                                                 |
| -------------------- | ---------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ENGHL-G3-T1-04-06-Q3 | ENGHL-G3-T1-04-06-Q3v2 | marking   | Two right answers: a habit can also be in the past. 'Every day she brushed her teeth' was marked wrong but is right English; the verb now fixes the time word. |
| ENGHL-G3-T3-04-04-Q6 | ENGHL-G3-T3-04-04-Q6v2 | ambiguous | A name does not tell a gender, so he and she were both right; the sentence itself now says it.                                                                 |

### ENGHL G1

| Old question         | New                    | Kind      | What was wrong                                                                                                                                                |
| -------------------- | ---------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ENGHL-G1-T4-04-05-Q2 | ENGHL-G1-T4-04-05-Q2v2 | marking   | Two right answers: a habit can also be in the past. 'Every day I brushed my teeth' was marked wrong but is right English; the verb now fixes the time word.   |
| ENGHL-G1-T4-04-06-Q7 | ENGHL-G1-T4-04-06-Q7v2 | marking   | Two right answers: a habit can also be in the past. 'Every morning Gran drank tea' was marked wrong but is right English; 'is' now leaves one form that fits. |
| ENGHL-G1-T3-04-06-Q1 | ENGHL-G1-T3-04-06-Q1v2 | ambiguous | A name does not tell a gender, so he and she were both right; the sentence itself now says it.                                                                |
| ENGHL-G1-T3-04-06-Q2 | ENGHL-G1-T3-04-06-Q2v2 | ambiguous | A name does not tell a gender, so he and she were both right; the sentence itself now says it.                                                                |
| ENGHL-G1-T4-04-02-Q1 | ENGHL-G1-T4-04-02-Q1v2 | ambiguous | A name does not tell a gender, so he and she were both right; the sentence itself now says it.                                                                |

### ENGHL G7

| Old question         | New                    | Kind    | What was wrong                                                                                                                                                         |
| -------------------- | ---------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ENGHL-G7-T1-04-01-Q6 | ENGHL-G7-T1-04-01-Q6v2 | marking | Two right answers: a habit can also be in the past. 'Every morning, Lebo caught the bus' was marked wrong but is right English; the plain past is no longer an option. |

### ENGHL G5

| Old question         | New                    | Kind    | What was wrong                                                                                                                                                                 |
| -------------------- | ---------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ENGHL-G5-T3-04-02-Q6 | ENGHL-G5-T3-04-02-Q6v2 | marking | Two right answers: a habit can also be in the past. 'The sun rose in the east every morning' was marked wrong but is right English; the plain past is no longer an option.     |
| ENGHL-G5-T1-04-01-Q1 | ENGHL-G5-T1-04-01-Q1v2 | marking | Two right answers: 'read' is also the past tense, so 'Every morning my father read the newspaper' is right English but was marked wrong; the new verb has no such double form. |
| ENGHL-G5-T3-04-02-Q1 | ENGHL-G5-T3-04-02-Q1v2 | marking | Two right answers: 'Next week our class performs a play' (a fixed plan) is right English but was marked wrong; the plain present is no longer an option.                       |

### ENGHL G6

| Old question         | New                    | Kind    | What was wrong                                                                                                                                     |
| -------------------- | ---------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| ENGHL-G6-T1-04-02-Q3 | ENGHL-G6-T1-04-02-Q3v2 | marking | Two right answers: 'Tomorrow we visit the museum' (a fixed plan) is right English but was marked wrong; the plain present is no longer an option.  |
| ENGHL-G6-T2-04-01-Q2 | ENGHL-G6-T2-04-01-Q2v2 | marking | Two right answers: the plain pronoun also makes a right sentence about somebody else; the new sentence leaves room only for the reflexive pronoun. |

### ENGFAL G3

| Old question          | New                     | Kind      | What was wrong                                                                                 |
| --------------------- | ----------------------- | --------- | ---------------------------------------------------------------------------------------------- |
| ENGFAL-G3-T1-07-02-Q6 | ENGFAL-G3-T1-07-02-Q6v2 | ambiguous | A name does not tell a gender, so he and she were both right; the sentence itself now says it. |
| ENGFAL-G3-T1-07-02-Q7 | ENGFAL-G3-T1-07-02-Q7v2 | ambiguous | A name does not tell a gender, so he and she were both right; the sentence itself now says it. |

### ENGHL G2

| Old question         | New                    | Kind      | What was wrong                                                                                 |
| -------------------- | ---------------------- | --------- | ---------------------------------------------------------------------------------------------- |
| ENGHL-G2-T3-04-09-Q1 | ENGHL-G2-T3-04-09-Q1v2 | ambiguous | A name does not tell a gender, so he and she were both right; the sentence itself now says it. |
| ENGHL-G2-T3-04-09-Q2 | ENGHL-G2-T3-04-09-Q2v2 | ambiguous | A name does not tell a gender, so he and she were both right; the sentence itself now says it. |

### ENGFAL G2

| Old question          | New                     | Kind      | What was wrong                                                                                                                                        |
| --------------------- | ----------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| ENGFAL-G2-T2-02-38-Q4 | ENGFAL-G2-T2-02-38-Q4v2 | ambiguous | A name does not tell a gender, so son and daughter could both be right; the sentence itself now says it.                                              |
| ENGFAL-G2-T1-02-33-Q2 | ENGFAL-G2-T1-02-33-Q2v2 | marking   | Two right answers: 'I help find my shoe' was marked wrong but is right English; in the new sentence only 'can't' fits.                                |
| ENGFAL-G2-T2-02-39-Q8 | ENGFAL-G2-T2-02-39-Q8v2 | ambiguous | Ambiguous: a clean plate can have food on it, so 'true' could also be right; the new sentence is plainly false.                                       |
| ENGFAL-G2-T3-02-37-Q7 | ENGFAL-G2-T3-02-37-Q7v2 | ambiguous | Child safety and ambiguity: peanuts are not a healthy snack for a child with a peanut allergy; the new sentence uses another word from the same list. |

### ENGFAL G6

| Old question          | New                     | Kind    | What was wrong                                                                                                                                     |
| --------------------- | ----------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| ENGFAL-G6-T2-04-01-Q1 | ENGFAL-G6-T2-04-01-Q1v2 | marking | Two right answers: the plain pronoun also makes a right sentence about somebody else; the new sentence leaves room only for the reflexive pronoun. |

### ENGFAL G7

| Old question          | New                     | Kind    | What was wrong                                                                                                                                     |
| --------------------- | ----------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| ENGFAL-G7-T4-04-04-Q1 | ENGFAL-G7-T4-04-04-Q1v2 | marking | Two right answers: the plain pronoun also makes a right sentence about somebody else; the new sentence leaves room only for the reflexive pronoun. |

### ENGFAL G1

| Old question          | New                     | Kind    | What was wrong                                                                                                        |
| --------------------- | ----------------------- | ------- | --------------------------------------------------------------------------------------------------------------------- |
| ENGFAL-G1-T2-02-42-Q1 | ENGFAL-G1-T2-02-42-Q1v2 | marking | Two right answers: 'They love my friends' was marked wrong but is right English; in the new sentence only 'are' fits. |

### LS G2

| Old question      | New                 | Kind    | What was wrong                                                                                                                                                    |
| ----------------- | ------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LS-G2-T1-01-01-Q2 | LS-G2-T1-01-01-Q2v2 | marking | Four right answers: sweets, chocolate and ice cream also give energy; the question now asks which food is mainly for energy, next to foods with another main job. |

### AFRFAL G3

| Old question          | New                     | Kind      | What was wrong                                                                                                                                     |
| --------------------- | ----------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| AFRFAL-G3-T1-07-02-Q1 | AFRFAL-G3-T1-07-02-Q1v2 | ambiguous | A name does not tell a gender, so hy and sy (or sy and haar) were both right; the sentence itself now says it.                                     |
| AFRFAL-G3-T1-07-02-Q4 | AFRFAL-G3-T1-07-02-Q4v2 | ambiguous | A name does not tell a gender, so hy and sy (or sy and haar) were both right; the sentence itself now says it.                                     |
| AFRFAL-G3-T1-07-02-Q6 | AFRFAL-G3-T1-07-02-Q6v2 | ambiguous | A name does not tell a gender, so hy and sy (or sy and haar) were both right; the sentence itself now says it.                                     |
| AFRFAL-G3-T4-06-07-Q1 | AFRFAL-G3-T4-06-07-Q1v2 | ambiguous | A name does not tell a gender, so hy and sy (or sy and haar) were both right; the sentence itself now says it.                                     |
| AFRFAL-G3-T4-06-07-Q2 | AFRFAL-G3-T4-06-07-Q2v2 | ambiguous | A name does not tell a gender, so hy and sy (or sy and haar) were both right; the sentence itself now says it.                                     |
| AFRFAL-G3-T1-07-01-Q2 | AFRFAL-G3-T1-07-01-Q2v2 | marking   | More than one right answer: 'ons hond' and 'my skoen' also fit, and a name does not tell a gender; the sentence itself now says whose thing it is. |
| AFRFAL-G3-T1-07-01-Q3 | AFRFAL-G3-T1-07-01-Q3v2 | marking   | More than one right answer: 'ons hond' and 'my skoen' also fit, and a name does not tell a gender; the sentence itself now says whose thing it is. |
| AFRFAL-G3-T1-07-01-Q6 | AFRFAL-G3-T1-07-01-Q6v2 | ambiguous | A name does not tell a gender, so hy and sy (or sy and haar) were both right; the sentence itself now says it.                                     |
| AFRFAL-G3-T2-02-42-Q6 | AFRFAL-G3-T2-02-42-Q6v2 | ambiguous | A name does not tell a gender, so suster and broer could both fit; the sentences themselves now say it.                                            |
| AFRFAL-G3-T2-06-01-Q3 | AFRFAL-G3-T2-06-01-Q3v2 | marking   | Two right answers: 'Elke dag het ek my boek' is also good Afrikaans; in the new sentence only the present-tense verb fits.                         |
| AFRFAL-G3-T1-02-34-Q6 | AFRFAL-G3-T1-02-34-Q6v2 | marking   | More than one right answer: 'terg' and 'vergewe' also make good sentences; in the new sentence only 'ontmoet' fits.                                |

### AFRHL G1

| Old question         | New                    | Kind      | What was wrong                                                                                                 |
| -------------------- | ---------------------- | --------- | -------------------------------------------------------------------------------------------------------------- |
| AFRHL-G1-T3-05-06-Q2 | AFRHL-G1-T3-05-06-Q2v2 | ambiguous | A name does not tell a gender, so hy and sy (or sy and haar) were both right; the sentence itself now says it. |
| AFRHL-G1-T3-05-07-Q3 | AFRHL-G1-T3-05-07-Q3v2 | marking   | Two right answers: Afrikaans also uses 'hy' for a thing such as a flower; the sentence is now about a person.  |
| AFRHL-G1-T3-05-07-Q6 | AFRHL-G1-T3-05-07-Q6v2 | ambiguous | Ambiguous: 'Dit is geel' is also said of flowers; the new sentence is about two bees and leaves 'dit' out.     |

### AFRHL G3

| Old question         | New                    | Kind      | What was wrong                                                                                                 |
| -------------------- | ---------------------- | --------- | -------------------------------------------------------------------------------------------------------------- |
| AFRHL-G3-T3-04-07-Q3 | AFRHL-G3-T3-04-07-Q3v2 | ambiguous | A name does not tell a gender, so hy and sy (or sy and haar) were both right; the sentence itself now says it. |
| AFRHL-G3-T1-02-07-Q8 | AFRHL-G3-T1-02-07-Q8v2 | wording   | Wording: the option 'banana' was not an Afrikaans word. The old marks stay valid.                              |

### AFRHL G6

| Old question         | New                    | Kind      | What was wrong                                                                                                                 |
| -------------------- | ---------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------ |
| AFRHL-G6-T2-04-01-Q7 | AFRHL-G6-T2-04-01-Q7v2 | ambiguous | Two right answers: 'sy fiets' (someone else's bicycle) was also good Afrikaans; 'my suster' and 'eie' now allow only one form. |

### AFRHL G2

| Old question         | New                    | Kind      | What was wrong                                                                                                                                                                                         |
| -------------------- | ---------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AFRHL-G2-T3-03-01-Q4 | AFRHL-G2-T3-03-01-Q4v2 | ambiguous | Ambiguous: the plan calls str-, dr- and pl- 'beginklanke', but also says 'die eerste klank', so a child could fairly choose the single first sound; the question now says how many sounds to look for. |
| AFRHL-G2-T3-03-05-Q8 | AFRHL-G2-T3-03-05-Q8v2 | ambiguous | Ambiguous: the plan calls str-, dr- and pl- 'beginklanke', but also says 'die eerste klank', so a child could fairly choose the single first sound; the question now says how many sounds to look for. |
| AFRHL-G2-T3-03-07-Q7 | AFRHL-G2-T3-03-07-Q7v2 | ambiguous | Ambiguous: the plan calls str-, dr- and pl- 'beginklanke', but also says 'die eerste klank', so a child could fairly choose the single first sound; the question now says how many sounds to look for. |
| AFRHL-G2-T3-03-08-Q7 | AFRHL-G2-T3-03-08-Q7v2 | ambiguous | Ambiguous: the plan calls str-, dr- and pl- 'beginklanke', but also says 'die eerste klank', so a child could fairly choose the single first sound; the question now says how many sounds to look for. |
| AFRHL-G2-T3-03-09-Q7 | AFRHL-G2-T3-03-09-Q7v2 | ambiguous | Ambiguous: the plan calls str-, dr- and pl- 'beginklanke', but also says 'die eerste klank', so a child could fairly choose the single first sound; the question now says how many sounds to look for. |
| AFRHL-G2-T4-05-03-Q1 | AFRHL-G2-T4-05-03-Q1v2 | marking   | Two right orders: 'toe' and 'daarna' can swap; the new sentences tell one story with one possible order.                                                                                               |

### AFRHL G5

| Old question         | New                    | Kind      | What was wrong                                                                                                                                |
| -------------------- | ---------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| AFRHL-G5-T3-04-03-Q4 | AFRHL-G5-T3-04-03-Q4v2 | ambiguous | More than one right order: in Afrikaans time, manner and place can also stand in another order; the new sentence has one possible order only. |
| AFRHL-G5-T3-04-03-Q1 | AFRHL-G5-T3-04-03-Q1v2 | ambiguous | More than one right order: in Afrikaans time, manner and place can also stand in another order; the new sentence has one possible order only. |

### AFRHL G7

| Old question         | New                    | Kind      | What was wrong                                                                                                                                |
| -------------------- | ---------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| AFRHL-G7-T3-04-02-Q1 | AFRHL-G7-T3-04-02-Q1v2 | ambiguous | More than one right order: in Afrikaans time, manner and place can also stand in another order; the new sentence has one possible order only. |

### AFRFAL G4

| Old question          | New                     | Kind      | What was wrong                                                                                                                                |
| --------------------- | ----------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| AFRFAL-G4-T1-04-05-Q3 | AFRFAL-G4-T1-04-05-Q3v2 | ambiguous | More than one right order: in Afrikaans time, manner and place can also stand in another order; the new sentence has one possible order only. |

### AFRHL G4

| Old question         | New                    | Kind      | What was wrong                                                                                                                                |
| -------------------- | ---------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| AFRHL-G4-T1-04-05-Q3 | AFRHL-G4-T1-04-05-Q3v2 | ambiguous | More than one right order: in Afrikaans time, manner and place can also stand in another order; the new sentence has one possible order only. |

### AFRFAL G1

| Old question          | New                     | Kind    | What was wrong                                                                                                               |
| --------------------- | ----------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| AFRFAL-G1-T2-02-22-Q2 | AFRFAL-G1-T2-02-22-Q2v2 | marking | More than one right answer: 'Ben is groot' and 'Ben is bly' are also good sentences; in the new sentence only 'jammer' fits. |

## Added later the same day

One more, found while the lessons of Technology were read. It is not part of the 54 above. Its old answers stay in the history and no longer
count in conclusions.

| Old question        | New                   | Kind      | What was wrong                                                                                                                                                           |
| ------------------- | --------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| TECH-G7-T4-05-01-Q1 | TECH-G7-T4-05-01-Q1v2 | ambiguous | The question asked about 'the scenario', but no scenario was shown, so a child could not know that six people need the shelter; the new question tells the story itself. |

## 4. For a teacher or first-language reader

- **AFRFAL-G5-T3-04-01-Q6 and AFRHL-G4-T4-04-03-Q6:** is _bedde_ an accepted plural of _bed_ in any sense? If not, both questions stay. If so, both replacements
  are ready (ask about _hempe_ too).
- **ENGFAL-G3-T3-07-08-Q5:** the sentence tells a child to take medicine. The marks are right. Should it be replaced for safety alone? A replacement is ready.
- **AFRFAL-G7-T3-04-04-Q3:** is the order of reasons "danger, injury, damage, looks" clear enough to mark?
- All new Afrikaans questions: read them aloud.

About 60 other doubted questions (`src/evidence/doubted-questions.ts`) are the next batch. Their marks still count; only the reason they name is not used.
