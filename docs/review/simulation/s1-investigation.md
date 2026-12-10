# S1 investigation: diagnosis design proposals (Grade 6 fractions)

Founder request, 9 December 2026: "Decisions following S1". This document answers it.

**Status: PROPOSALS FOR APPROVAL. Nothing here has been implemented.**

- No diagnostic threshold, marking rule, Learning Brain rule, app page, schema or record has changed.
- The S1 implementation, its report (`fractions-report.md`) and its 97 known-failure baseline are kept exactly as they were.
- The S1 work is uncommitted.

**Where the numbers come from:** `s1-investigation-data.md`, written by the read-only script `scripts/review/s1-investigation.ts`.

- The script reruns the same S1 learners and seeds and replays the current rule. It checks that the replay gives exactly what Learners gave, and stops if it does not.
- It then tries candidate rules on the same answers. The candidates live only in that script.
- The candidates read only what Learners can see: the format, right or wrong, "not sure", the predicted mix-up code, the day, and the kind of question. They never read a made-up learner's true reason. The true reason is used only to score them.

**What kind of evidence this is.** Everything here is simulated evidence about made-up learners whose behaviour rules are assumptions awaiting a teacher. It can show where the design is weak and compare designs on the same scenarios. It cannot show that a design is educationally right, and it says nothing yet about teaching effectiveness or long-term learning (section 5).

---

## 1. E5 and E9: exact analysis

### 1.1 Size

- **E9 (no invented diagnosis):** 89 learner-and-skill pairs, the S1 report's measure, across 28 learners.
  - Over the 3 runs, that is **257 cases**, one per run, place and code:
    - **121** on one skill, from the Learning Brain (independent answers only);
    - **136** topic-wide, from the Stage 22 report rules.
  - They rest on **1,067 sightings**: answers recorded with that mix-up code.
- **E5 (slips are not a weakness):** 3 cases, all for one learner, P003.

### 1.2 What the true reasons were

| What the made-up learner was really doing         | Sightings | Share    |
| ------------------------------------------------- | --------- | -------- |
| Guessing                                          | 943       | 88%      |
| A slip (knew it, tapped or wrote the wrong thing) | 106       | 10%      |
| Misread the question                              | 12        | 1%       |
| Reasoned wrongly about a yes/no statement         | 4         | under 1% |
| Holding a different mistaken idea                 | 2         | under 1% |

Per case:

- **208 of 257** rested only on guesses;
- **25** only on slips;
- **12** on guesses plus slips;
- **4** only on misreading;
- **8** on other mixtures.

None of the 257 rested on the mistaken idea the code names.

**Who.** Nearly all are learners who guess instead of tapping "not sure": 104 of the 116 per-skill (run, skill) cases. No learner who is only careless produced a wrong "likely" on its own.

**A caution about the guessing model.** In S1, a guess picks a choice at random. Real children who guess are often drawn to the choice that looks right, and that choice is often the mistaken idea itself. So in real children the line between "guessed" and "holds the mistaken idea" is blurrier than S1 shows. This makes the case for confirming a mix-up with a second, different kind of question stronger, not weaker.

### 1.3 Which questions produced the evidence

**By format:**

| Format                                              | Share of sightings |
| --------------------------------------------------- | ------------------ |
| Tap, 4 choices                                      | 29%                |
| Yes/no statement ("Ayanda says ... Is that right?") | 24%                |
| Tap, 3 choices                                      | 17%                |
| Typed answer                                        | 16%                |
| Tap, 2 choices                                      | 14%                |

81 of 257 cases had no typed answer and no 4-choice tap among their sightings.

**Most frequent kinds:**

| Question kind                                                          | Format    | Share of sightings |
| ---------------------------------------------------------------------- | --------- | ------------------ |
| Percent "1/2 is the same as what percentage?"                          | 4 choices | 12%                |
| Compare "Which is bigger? 1/6 or 1/10"                                 | 2 choices | 11%                |
| Equivalent "Which fraction is the same as 1/2?"                        | 4 choices | 9%                 |
| Mixed "How many halves are there in 1 1/2?"                            | typed     | 8%                 |
| The yes/no statements on compare, percent, equivalent and add/subtract | yes/no    | 23% together       |

**The main design finding: on several questions, a recorded code says no more than "wrong".**

- On these questions, every wrong choice is a predicted mix-up, so every wrong tap is recorded with a code:

  | Question                              | Wrong answers recorded with a code | Codes that matched a belief the learner truly held |
  | ------------------------------------- | ---------------------------------- | -------------------------------------------------- |
  | "Which way gives 2/3 of 120?"         | 100%                               | 0%                                                 |
  | "Which fraction is the same as 1/2?"  | 100%                               | 15%                                                |
  | "Which is bigger? 1/6 or 1/10"        | 100%                               | 11%                                                |
  | "1/2 is the same as what percentage?" | 97%                                | 4%                                                 |

- The yes/no statements code 35% to 67% of wrong answers, and the code matched a held belief 4% to 29% of the time.
- Typed questions where the mistaken idea predicts one exact answer are far more telling. When they record a code, it usually matches a belief the learner truly holds:

  | Question             | Code matched a held belief |
  | -------------------- | -------------------------- |
  | "What is 5% of 60?"  | 100%                       |
  | "What is 1/2 of 16?" | 97%                        |
  | "1/2 = 2/?"          | 91%                        |
  | "1/2 + ? = 3/4"      | 84%                        |

- **Typed is not automatically safe.** In S1, a guessing learner who types a number built from the numbers in the question gets a code on "How many halves are there in 1 1/2?" about half the time, and the code never matched a held belief. Real children also have systematic strategies that are not beliefs, such as "add the numbers you see".

**Two codes can never be confirmed by a typed answer**, because no Grade 6 typed question can show them:

- WHOLE_NUMBER_THINKING ("a bigger bottom number means a bigger fraction");
- PERCENT_FROM_DIGITS ("1/4 is 14%").

For these two, Learners currently has only tap and yes/no evidence.

### 1.4 Was the evidence genuinely independent?

| Measure                                                                             | Cases (of 257) |
| ----------------------------------------------------------------------------------- | -------------- |
| Two or more sightings on the same day                                               | 184            |
| All sightings from tap questions (the stricter "3 times" rule applied, and was met) | 157            |
| Exactly at the minimum the rule asks for                                            | 94             |
| Included a question the child had seen before (topic-wide rules only)               | 62             |

- **The rule's safeguards are met by guessing.** Today's rule asks for 2 or more sightings (3 if all were taps), on 2 or more days, in 2 or more kinds of question. A child who guesses on 2-choice and yes/no questions meets that in an ordinary week, because those safeguards count sightings rather than weigh how easy each one was to produce by chance.
- **Inconsistency found.** The topic-wide findings (Stage 22 report rules) count answers to questions the child has already seen. The Learning Brain does not. 62 cases used such an answer.

### 1.5 The same code across different skills

- The yes/no statement on every skill can show any of five codes, depending on the statement.
- 23 topic-wide cases combined sightings from two skills: 22 of them WHOLE_NUMBER_THINKING from compare plus equivalent questions, and 1 WRONG_OPERATION from add/subtract plus mixed-number stories.
- Joining two skills can make a guessed code look broader and more convincing. Whether it is one idea across skills is a curriculum and teacher question (open question 87).

### 1.6 Reading and wording

- 12 sightings came from misreading: 10 recorded as WRONG_OPERATION, 2 as NO_COMMON_DENOMINATOR.
- They came from three weak readers: P011, P023 and P026.
- P011 and P026 reached "likely WRONG_OPERATION" from two misread typed story answers on different days. That evidence is typed, on different days and kinds, and consistent. **No evidence rule can tell this apart from truly choosing the wrong operation.**
- Only a question that changes the reading demand can tell them apart. That is section 3.
- The WRONG_OPERATION description in Learners already says the difficulty may be in reading the story.

### 1.7 E5: the three P003 cases

P003 is careless and guesses. It holds the "add the same number to top and bottom" idea and learns from help.

| Run | Skill      | What happened                                                                                                                                          |
| --- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 202 | Compare    | 4 slips on 3-choice taps and a yes/no statement, each landing on the WHOLE_NUMBER_THINKING choice. Recorded as a likely mix-up and a pattern on day 4. |
| 202 | Percent    | 3 slips (two yes/no statements, one 4-choice tap), each landing on PERCENT_FROM_DIGITS. A pattern on day 3.                                            |
| 303 | Equivalent | Day 0: two answers truly from the held idea. Day 1: help, and P003 drops the idea. Day 2: one slip. Learners still called it likely on day 2.          |

Two findings:

1. **Compare and percent are the same flaw as E9.** On questions where the only wrong choices are mix-ups, a careless slip is recorded as a mix-up.
2. **The equivalent case is partly a flaw in S1's own check, not in Learners.**
   - S1's E5 check compares every day's conclusion with what the learner truly was at the _end_ of the run.
   - On day 0 the conclusion was right. The rest is a short delay before "grown out of" can be shown, which needs 3 later right answers.
   - S1's checks should compare each day's conclusion with the truth on that day (proposal 10). The baseline stays as it is until you decide.

---

## 2. Proposed misconception-evidence model

### 2.1 Principle

**Keep what was observed separate from what is concluded.** Seeing the same wrong answer repeatedly is an _observation_. A named mix-up is a _conclusion_, and it needs evidence that a guess or a slip is unlikely to produce.

Four outcomes are always possible, and more than one can hold at once:

| Outcome                                             | Meaning                                            | Shown to the parent?                  |
| --------------------------------------------------- | -------------------------------------------------- | ------------------------------------- |
| **Not enough evidence**                             | The default.                                       | "We don't know yet."                  |
| **Slips**                                           | Some wrong answers, no pattern.                    | Nothing as a weakness.                |
| **A pattern of wrong answers, cause not clear yet** | Learners looks underneath and teaches another way. | Never named as a mix-up.              |
| **Likely mix-up (named)**                           | Only with confirmation (2.2).                      | With "possible, not certain" wording. |

### 2.2 Rules, in plain language (proposals)

1. **Observation.** Every independent wrong answer is kept with its facts:
   - its format;
   - the predicted mix-up, if any;
   - how easily a guess lands there: 1 in 2 on a 2-choice tap, near zero on a typed answer the idea predicts exactly.

   Nothing is concluded from a single observation.

2. **"Worth checking" (internal only).** When a code is seen as today's rule describes, Learners marks it "worth checking". The parent is not told. Learners then asks a confirmation question (rule 3).
3. **Confirmation in a different, hard-to-guess format.** "Likely" needs at least two typed answers where the idea predicts one exact answer. They must be:
   - on different questions, with the idea showing in at least half of the typed chances it had;
   - asked when the check is due (adaptive), not left to the timetable.
4. **Yes/no statements never stand alone.** They can support a conclusion. They cannot make one, or count towards the minimum.
5. **Consistency.** Among answered questions that _could_ show the idea (right answers included, "not sure" left out), the idea must show at least half the time. A belief shows nearly every time it can; a guess or slip shows now and then. This must be counted per question, not per kind of question. For example, "subtracts backwards" can only show on a subtraction, not on every mixed-number sum. That needs each generated question to say what _it_ can show.
6. **Evidence that counts as independent.**
   - At most one sighting per kind of question per day.
   - Never a question seen before.
   - The topic-wide rules use the same independent answers as the Learning Brain.
7. **Across skills.** Learners concludes per skill. Joining codes into one idea, across codes or across skills, happens only where a teacher has said they are one idea (open question 87).
8. **When a guess or slip is a better explanation**, the outcome is "pattern, cause not clear yet" or "slips", never a named mix-up.

### 2.3 What the candidates did on the S1 answers

Prototype rules, same answers, same days:

| Rule                                                  | Wrongly likely, per skill | Wrongly likely, topic-wide | E5 cases | Held idea named: quiet learners | Held idea named: noisy learners | Median day first named |
| ----------------------------------------------------- | ------------------------- | -------------------------- | -------- | ------------------------------- | ------------------------------- | ---------------------- |
| R0 current rule                                       | 116 (22 learners)         | 136                        | 3        | 31 of 36                        | 14 of 18                        | 3                      |
| R1 yes/no never alone                                 | 94                        | 109                        | 1        | 28 of 36                        | 13 of 18                        | 3                      |
| R2 only typed and 4-choice count                      | 53                        | 55                         | 0        | 23 of 36                        | 10 of 18                        | 3                      |
| R4 current + consistency                              | 34                        | 3                          | 1        | 26 of 36                        | 4 of 18                         | 3                      |
| R6 yes/no never alone + consistency                   | 24                        | 3                          | 0        | 25 of 36                        | 3 of 18                         | 3                      |
| R7 as R6, the idea's two codes counted together       | 10                        | 3                          | 0        | 25 of 36                        | 2 of 18                         | 3                      |
| R8 taps only raise a check; typed confirmation needed | 7 (7 learners)            | 6                          | 0        | 21 of 36                        | 1 of 18                         | 4                      |

"Quiet" learners neither guess nor are careless (the E11 group); "noisy" learners do one or both.

What this shows:

- **Every stricter rule on today's questions trades wrong diagnoses for missed ones.**
  - R8 removes 94% of wrong per-skill diagnoses (116 down to 7) and all three E5 cases.
  - But it names the held idea in only 21 of 36 quiet learners, against 31 today, and almost never in noisy learners.
- **Missing a name is not missing the child.**
  - Of the 32 held ideas R8 does not name, 29 still produce today's other kind of pattern: fewer than half right over several days and kinds. That still leads to "look underneath and teach another way".
  - All 3 exceptions are one guessing learner, P012, whose idea shows only on subtraction. Opportunities are counted per kind of question, so its consistency looks low (rule 5 fixes that).
- **Safety check:** in no S1 run did a learner who cannot do a skill reach "can do it alone" with only a likely mix-up standing in the way. So in S1, a stricter mix-up rule cannot let such a learner through.
- **Why R8 misses quiet learners:**
  1. The two tap-only codes (WHOLE_NUMBER_THINKING, PERCENT_FROM_DIGITS) can never be confirmed with today's questions. This covers learners P020 and P029.
  2. The fixed S1 timetable often gives only 0 to 2 typed chances for an idea. P004, for example, had 2 chances for "subtracts backwards".

  Both are fixed by the model as proposed, but not by a rule change alone:
  - **new confirmation questions** for the tap-only codes (content work: question-generator, then content-auditor, then teacher review);
  - **asking them when a check is due** (adaptive), instead of waiting for the timetable.

- **What is left in R8.** The 7 remaining wrong cases are mostly guessers whose typed guesses happened to match a code (section 1.3). The neutral-option rule and per-question consistency (rule 5) should reduce them. This must be measured, not assumed.

### 2.4 Question design changes the model depends on (proposals)

- **A neutral option on diagnostic taps.** Every diagnostic tap question has at least one wrong option that is _not_ a predicted mix-up, so a wrong tap does not automatically record a code. This affects the 2-choice compare questions and the four questions in section 1.3 whose wrong options are all mix-ups.
- **Each generated question says exactly which mix-ups it can show** (per question, not per kind). This is needed for consistency counting (rule 5).
- **Confirmation questions** for the 16 Grade 6 codes, starting with WHOLE_NUMBER_THINKING and PERCENT_FROM_DIGITS. Each is a typed answer that the idea predicts exactly. A sketch, wording for teacher review:
  - "Write a fraction bigger than 1/6 that has 1 on top." The idea predicts 1/7 or 1/8; the right answer is 1/5 or smaller bottoms.
  - "1/4 is the same as how many out of 100?" The idea predicts 14, 4 or 1 (made from the digits); the right answer is 25.

### 2.5 How the model must be tested before any app change

1. **Add the adaptive confirmation step to the simulation only.** This would be a separate S1b run that leaves the S1 baseline untouched.
2. **Success criteria, for founder approval:**
   - wrongly likely, per skill and topic-wide, at least 80% lower than R0;
   - no quiet learner's held idea left without either a name or a pattern;
   - every held idea named, given at least 2 typed chances;
   - E3, E7 and E12 still pass;
   - the median day an idea is first named is no later than day 4.
3. **Stress tests:**
   - guessers drawn to the tempting option (not random);
   - the twins;
   - a learner with two ideas.
4. **Then a teacher reviews** the confirmation questions and the wording. Only after that is it built into Learners, with your approval.

---

## 3. Proposed comprehension-diagnostic design

### 3.1 Aim

When a child answers wrongly or taps "not sure", find out _which demands of the question_ got in the way. The design must:

- allow several to be true at once;
- allow "we don't know yet";
- never assume one cause per wrong answer.

The seven abilities:

| Ability                               | What it means                                                                                    |
| ------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Reading and interpreting the question | Understanding what is being asked                                                                |
| Subject vocabulary                    | Knowing words such as "percentage", "simplest form", "numerator"                                 |
| Concept                               | Knowing what the idea means (1/6 is smaller than 1/5, because the whole is cut into more pieces) |
| Procedure                             | Carrying out the steps (3/4 + 1/2 = 5/4)                                                         |
| Application                           | Using it in a new situation (a story, a different setting)                                       |
| Independent reasoning                 | Doing it without hints, on a question not seen before                                            |
| Retention                             | Still doing it after 6 or more days with no teaching in between                                  |

### 3.2 Method: questions that change one demand at a time

After a wrong or "not sure" answer, Learners may later ask a **follow-up twin**. A twin keeps the maths idea and changes exactly one demand. Twins use different numbers, so the original answer is never revealed.

| To check              | The twin keeps                   | The twin changes                                                       | Grade 6 fractions example (original: a 30-word cake story about 1/2 of 3/4)           |
| --------------------- | -------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Reading               | Same maths, same kind of numbers | Fewer words, plain sentence order; "Read to me" if offered             | "Lerato has 3/4 of a cake. She eats 1/2 of it. How much cake did she eat?"            |
| Vocabulary            | Same question                    | The subject word swapped for its meaning, or a short word check        | "...as a percentage" becomes "...out of 100"; or "Which is the bottom number in 3/8?" |
| Concept               | Same idea                        | No calculation; a picture or number line, or "which is bigger and why" | "Which shows more cake: 1/6 of a cake or 1/5 of the same cake?"                       |
| Procedure             | Same calculation                 | No story, bare numbers                                                 | "1/2 of 3/4 = ?"                                                                      |
| Application           | Same calculation                 | A different everyday setting                                           | "A tank is 3/4 full. Half of that water is used. What part of the tank was used?"     |
| Independent reasoning | Same kind of question            | No hint, new numbers, after supported practice                         | (as today's "practise on my own")                                                     |
| Retention             | Same kind of question            | Asked 6 or more days later, no teaching between                        | (as today's later re-check)                                                           |

**How evidence is read.** One contrast is one observation, never a conclusion:

| What Learners saw                       | It notes                                                          |
| --------------------------------------- | ----------------------------------------------------------------- |
| The original wrong, the twin right      | "This demand may have got in the way."                            |
| The original wrong, the twin also wrong | "Not this demand alone." Look further down: concept or procedure. |

- An ability is marked **"may need support"** only when the same contrast is seen at least twice, on different days, with different numbers. In the parent report it is only ever described by what helped ("shorter wording helped"), never as a label for the child.
- **Several abilities can be marked at once.** For example, a weak reader who also holds a mistaken idea: reading twins help on stories, but the bare procedure is still wrong in the predicted way.
- **"Not sure yet"** is the outcome whenever contrasts disagree or are too few.
- A **reading** marking is never reported as a reading difficulty. Reading is outside what Learners measures, and naming one is for a teacher. Learners says "shorter wording helped" and, if it persists, suggests talking to the teacher.

**Guardrails:**

- At most 2 follow-up twins per wrong answer, and a small cap per session (to be set), so practice does not become testing.
- Twins are typed where possible (they are guessed less).
- The original question's right answer is shown only after the twins.
- Follow-ups are never offered in a check-up meant to place the child.

### 3.3 Why this matters for S1's hardest cases

| Case                                                                | What happens today                                                      | What twins would show                                                                                                                 |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Twins H12a (weak reader) and H12b (cannot apply it in new contexts) | Learners reaches different conclusions for the two, but cannot say why. | Reading twins separate them: H12a gets the shorter version right; H12b does not, but gets the bare procedure right.                   |
| P011 and P026 (misread stories recorded as WRONG_OPERATION)         | Recorded as a mix-up.                                                   | A reading twin and a bare-procedure twin, both right, would turn "likely WRONG_OPERATION" into "the wording may have got in the way". |
| E10 learners (section 4)                                            | Their "not sure" answers on stories pull them below the bar.            | Application twins would show whether it is application, not ability, that is missing.                                                 |

### 3.4 How to test it before building

- **In the simulation.** The S1 made-up learners already carry levels for reading, vocabulary, concept, procedure, transfer, independence and memory, so a simulation-only S1c run can ask the twins and check the design against the truth.
- **Success criteria, for founder approval:**
  - the twins are told apart in most runs;
  - an ability is never marked from a single contrast;
  - "not sure yet" is reported honestly;
  - noisy learners do not get abilities marked from guesses.
- **Content.** The twins need new question content for each Grade 6 kind (the "reading" and "vocabulary" versions), written by question-generator, checked by content-auditor and language-accessibility, then a teacher.

---

## 4. E10 and the 80% bar

### 4.1 The facts

- **Evidence is not the problem.** By the end of day 4 every failing learner had 18 or 19 independent answers, on 4 days, in 3 or 4 kinds of question: more than the 10, 3 and 3 needed. What fails is "80% or more of the last 12".
- **Their true share right is close to the bar.** Measured over every independent answer in all 3 runs:

  | Learner and skill                          | True share right | Chance that 12 answers give 10 or more right |
  | ------------------------------------------ | ---------------- | -------------------------------------------- |
  | H10 (Grade 7, Grade 6 gaps), "fraction of" | 84%              | 71%                                          |
  | Typical Grade 6, mixed numbers             | 88%              | 82%                                          |
  | Typical Grade 7, compare                   | 82%              | 61%                                          |
  | Typical Grade 7, mixed numbers             | 72%              | 31%                                          |
  | Typical Grade 7, "fraction of"             | 79%              | 54%                                          |

- **A learner who truly gets 80% right passes "10 of 12" only 56% of the time** (85% gives 74%; 90% gives 89%). E10 asks for a pass in 2 of 3 runs, which is close to a coin toss for these learners.
- **Why they lose answers.** The answers they get wrong come from the assumed rates for an average learner:
  - slips (5%) and extra trouble with bare symbols (8% in Grade 6, 5% in Grade 7);
  - "not sure" when working alone (4%);
  - stopping after the first step of two-step questions (8%);
  - flipping a yes/no judgement (5%);
  - not seeing how to use the idea in a story (12%). In S1 this also applies to the "Ayanda says" statements, which S1 treats as a new context. That is a simulation choice a teacher should check.
- **Grade 7 below Grade 6 on mixed numbers (72% against 88%) is chance.** Both use the same rates; the made-up learners happened to draw different luck (8 against 18 wrong answers in about 65).
- **Taking application questions out barely changes these learners' shares** (section 4a of the data). Their losses are mostly slips and "not sure" on statements, not story questions.

### 4.2 Is the definition right?

S1 defines "capable" as average or better on every dimension. An all-average learner gets about 80% to 88% right, right at the bar. Whether such a learner should count as "can do it alone by day 4" is a definition for you and a teacher, not a fault in the Brain. The capable control H13, who is strong all round, passes.

### 4.3 Proposals, separate from implementation (the 80% bar is not lowered)

1. **Say "too close to call" honestly.**
   - Today 8 or 9 of 12 shows "Getting it". Proposal: show "Not sure yet: a few more questions on their own will tell", and offer about 6 more independent questions.
   - The bar is unchanged, and the extra questions roughly raise the pass chance for a true 85% learner from 74% to 80%. Pass chance for a true 65% learner (not ready) rises only from 15% to 17%.
   - **Honest limit:** no rule on 12 to 18 answers can reliably separate an 80% learner from an 85% learner. The gain is mainly an honest label, not a better pass rate.
2. **Three separate achievements:**
   - "can do it alone": concept and procedure, in known forms;
   - "can use it": application and new contexts, already planned as 49f;
   - "remembers it": retention.

   Application questions would count towards "can use it", not against "can do it alone". This is right in principle, but on its own it would not change these five cases (4.1).

3. **Slips on yes/no statements.** A single wrong yes/no judgement weighs the same as a wrong calculation. Consider whether it should, once statements are support-only for mix-ups (2.2, rule 4). This is a teacher question.
4. **Clarify E10 itself** (founder and teacher decision, not done to make a test pass): either define "capable" as strong on the core dimensions, or keep "average" and expect "recognised, or honestly 'not sure yet', by day 4, and recognised by day 12".

---

## 5. Mapping to the three Learners capabilities

| Proposal                                                                                       | A. Diagnostic intelligence                                                         | B. Teaching effectiveness                                                                            | C. Long-term learning                                                         |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Observation separate from conclusion; confirmation questions; neutral options; consistency (2) | Main purpose: name a mix-up only when guessing and slips are unlikely explanations | Teaching is aimed at the real idea, not a guessed one                                                | "Grown out of" also needs confirmed evidence, so retention claims are sounder |
| Comprehension twins (3)                                                                        | Separates reading, vocabulary, concept, procedure, application                     | Chooses _how_ to teach again: shorter wording, word teaching, pictures, worked steps or new settings | Shows whether application improves over time                                  |
| "Too close to call" and three achievements (4)                                                 | Honest "not sure yet" near the bar                                                 | Tells Learners when more practice alone is the next step                                             | Makes "remembers it" and "can use it" separate, measurable achievements       |
| Simulation stages S1b and S1c                                                                  | Tests diagnosis on made-up learners                                                | **Does not test teaching**                                                                           | **Does not test retention in real children**                                  |

**What S1 and these proposals are not evidence of.** S1 is a diagnostic test on made-up learners. No result here shows that Learners teaches effectively, or that children learn or retain more. Showing that needs:

- a teaching-effectiveness design: after teaching another way, does the child succeed alone on new questions, and stay successful;
- then a real-child pilot with teacher involvement.

---

## 6. Changes that need founder approval

None of these is done. Numbers 1 to 9 change Learners or its content; 10 to 12 change only the simulation.

| #   | Proposal                                                                                                                                                                        | Who else                                                                 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1   | Adopt the four-outcome model: observation, then "worth checking", then confirmed "likely" (2.1, 2.2)                                                                            | Teacher review of the wording                                            |
| 2   | Yes/no statements become support only for mix-ups (2.2, rule 4)                                                                                                                 |                                                                          |
| 3   | New typed confirmation questions, starting with WHOLE_NUMBER_THINKING and PERCENT_FROM_DIGITS (2.4)                                                                             | Question-generator, then content-auditor, then a teacher                 |
| 4   | A neutral wrong option on every diagnostic tap question (2.4)                                                                                                                   | Content change to existing generators, then audit                        |
| 5   | Each generated question records exactly which mix-ups it can show (2.2, rule 5)                                                                                                 | Code change to generators                                                |
| 6   | Topic-wide findings use the same independent answers as the Learning Brain (1.4)                                                                                                | A consistency fix, but it changes what parents may see                   |
| 7   | One idea, two codes; joining across skills (open question 87)                                                                                                                   | Teacher                                                                  |
| 8   | "Too close to call" label and extra questions near the bar; three separate achievements (4.3)                                                                                   | Teacher; parent wording reviewed                                         |
| 9   | The comprehension follow-up twins: design, then content (3)                                                                                                                     | Learning-designer, question-generator, language-accessibility, a teacher |
| 10  | Simulation only: S1b (adaptive confirmation) and S1c (twins), tested against the success criteria in 2.5 and 3.4, alongside the untouched S1 baseline                           |                                                                          |
| 11  | Simulation only: an E5 and E9 variant that judges each day's conclusion against the learner's truth _on that day_ (1.7), added beside the current checks, not replacing them    |                                                                          |
| 12  | Simulation only: a "tempting option" guessing model as a stress test (1.2), and a teacher check of the assumption that yes/no statements are a "new context" for transfer (4.1) | Teacher                                                                  |

**Order recommended:**

1. Decisions 1, 2, 7 and 10 first. They decide the design and let it be tested in the simulation.
2. Then content (3, 4, 9) and teacher review.
3. Implementation in Learners only after the S1b and S1c results are reported and you approve.

S2 (the database simulation) stays on hold, as you asked.

---

## Separate from S1: existing browser-test failures

These are recorded here as asked, and not fixed. They are not S1 results.

- **Which tests:** three Playwright tests fail as of 9 December 2026:
  - `e2e/accessibility.spec.ts` "parent pages";
  - `e2e/dashboard.spec.ts` "a parent sees each child's week...";
  - `e2e/dashboard.spec.ts` "another family cannot open a child's progress...".
- **Cause:** a date-sensitive test selector. The tests click the link whose name contains "Lindi". The demo calendar's "Maths test" for Lindi (added on 6 December for 12 December) now shows as a reminder link that also contains "Lindi", so the selector finds two links.
- **Not caused by S1:** S1 touches no app page or test.
