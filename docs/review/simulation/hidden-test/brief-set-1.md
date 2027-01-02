# Brief: hidden test set 1 (Grade 6 fractions)

Founder decision, 10 December 2026, Grade 6 fractions milestone, phase 1.

You are the **independent author** of a hidden test. A diagnostic system decides, from a child's answers, whether the child probably holds a fractions mix-up (misconception). That system has been frozen. Your test set will be run against it **once**, without any change to the system, to see how well it works on learners it has never been tuned on.

Everything here is made up. No real child, record or account is involved. This is internal development and testing only.

## 1. Independence rules

You must work independently of the people who designed the diagnostic system, and of its known weaknesses.

**Do not read:**

- anything under `src/simulation/dx/`, `src/simulation/frozen/`, `src/simulation/evaluate/`, `src/simulation/sut/` or `src/simulation/report/`;
- `src/simulation/run.ts`, `src/simulation/mutants.ts` or any `*.test.ts` under `src/simulation/`;
- `src/diagnosis/` or `src/learning/` (the real app's diagnosis and learning rules);
- anything under `docs/review/simulation/` except this brief;
- `data/simulation/` (except writing your one output file), and `data/diagnostics/`;
- `docs/specs/stage-s1-simulation.md` or `docs/open-questions.md`;
- any git history or diffs (`git log`, `git diff`, `git show`).

**You may read:**

- this brief;
- `docs/standards/educational-standards.md` and `docs/learners-philosophy.md` (read these first, as always);
- `src/simulation/learner/` (the made-up learner: how it reads, solves and makes mistakes);
- `src/simulation/hidden/schema.ts` (the format of your output);
- the curriculum documents: `docs/sources/CAPS_IP_Mathematics_Gr4-6_2011.pdf` and `docs/sources/2023-24_ATP_Mathematics_Grade_6.pdf` (use `pdftotext`).

Write your expected conclusions from your own educational judgement of what a sound diagnostic process should conclude about each learner. Do not try to guess how the frozen system works.

## 2. What the system must achieve (the founder's standard)

For each mix-up, on each day, the system gives one of these:

| Outcome               | Meaning                                                                                                                                               |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `none`                | Nothing raised.                                                                                                                                       |
| `observed`            | Wrong answers were seen, but there is no suggestion of a particular mix-up.                                                                           |
| `worth_investigating` | Answers fit a mix-up. Other causes are still possible, so it needs checking.                                                                          |
| `insufficient`        | The system looked but cannot tell yet ("we don't know yet").                                                                                          |
| `likely`              | Supported conclusion: several independent typed answers, on new questions of different kinds, fit the mix-up, and the main other causes are unlikely. |

The founder's principles:

- Never diagnose a child falsely. A guess, a slip, a misreading, a language difficulty or a topic not yet taught must not become "likely misconception".
- Equally, do not give up on finding genuine difficulties. A mix-up a child shows consistently, which careful questioning could establish, should be found.
- Nothing is concluded from one answer. Yes/no answers are supporting evidence only.
- "We don't know yet" is the right answer when the evidence is genuinely thin.
- Learning changes over time. A mix-up the child has stopped using should not still be called "likely" later.

## 3. The topic

Grade 6 common fractions, six skills:

| Skill         | What it covers                                      |
| ------------- | --------------------------------------------------- |
| `FR6-COMPARE` | Comparing and ordering fractions                    |
| `FR6-EQUIV`   | Equivalent fractions                                |
| `FR6-ADDSUB`  | Adding and subtracting fractions                    |
| `FR6-MIXED`   | Mixed numbers, including subtraction with borrowing |
| `FR6-OF`      | A fraction of a whole number or amount              |
| `FR6-PERCENT` | Percentages, and how they relate to fractions       |

Check the curriculum documents for what Grade 6 learners are expected to do, and where.

The six mix-ups a learner can hold. Their exact behaviour is in `src/simulation/learner/beliefs.ts`.

| Mix-up                      | Skill   | What the learner does                                                                         |
| --------------------------- | ------- | --------------------------------------------------------------------------------------------- |
| `ADDS_TOPS_AND_BOTTOMS`     | ADDSUB  | 1/2 + 1/3 = 2/5; subtracts tops and bottoms separately                                        |
| `WHOLE_NUMBER_THINKING`     | COMPARE | The fraction with bigger numbers is bigger (1/8 > 1/3)                                        |
| `OF_MULTIPLIES_BY_BOTTOM`   | OF      | Works out a fraction "of" an amount by multiplying by the bottom number                       |
| `EQUIV_ADDS_SAME_NUMBER`    | EQUIV   | Makes an equivalent fraction by adding the same number to top and bottom                      |
| `PERCENT_AS_PLAIN_NUMBER`   | PERCENT | Treats a percentage as a plain number, or reads the digits (1/4 = 4%)                         |
| `MIXED_SUBTRACTS_BACKWARDS` | MIXED   | 5 1/3 − 2 2/3 = 3 1/3: takes the smaller part from the bigger, whichever number it belongs to |

In the app, `EQUIV_ADDS_SAME_NUMBER` and `PERCENT_AS_PLAIN_NUMBER` can each show up under two related names. Scoring handles this, so write your expectations under the six names above.

## 4. What each learner goes through

Every learner follows the same simulated calendar, on all six skills:

| Day | Activity                                           |
| --- | -------------------------------------------------- |
| 0   | Check-up: one question of each practice kind       |
| 1   | Practice with hints: help after a wrong answer     |
| 2   | Practice alone: 6 questions, 2 of them seen before |
| 3   | Practice alone: 6 questions                        |
| 4   | Show what you learnt: re-check questions           |
| 12  | Later re-check, 8 days on                          |

The diagnostic system may also ask its own extra follow-up questions. You are not told which. Conclusions are read on each of these days.

## 5. How to describe a learner

The format is in `src/simulation/hidden/schema.ts`. Everyone is Grade 6. Any setting you leave out is `mid` (dimensions) or off (behaviours). The behaviour rules are declared in `RULES` in `src/simulation/learner/learner.ts`.

- **`dims`:** ten dimensions, each `low`, `mid` or `high`: reading, vocabulary, abstract, workingMemory, writtenExpression, verbalReasoning, conceptual, procedural, transfer, independence.
- **`beliefs`:** the mix-ups held, at most one per skill. A learner can hold several.
- **`notTaught`:** skills never taught.
- **`memoriser`:** remembers answers to questions it has seen; cannot do new ones beyond practised steps.
- **`guesser`:** guesses when it does not know. Without it, the learner taps "not sure".
- **`careless`:** extra slips.
- **`altForms`:** writes right answers in other valid forms (6/8 for 3/4).
- **`forgetsAfterDays`:** understanding fades after this many days without practice.
- **`learnsFromHelp`:** a hint makes it drop a mix-up for good. This means the truth changes during the calendar.
- **`traits.tapGuess`** (how it guesses on tap questions):
  - `random`: any option;
  - `plausible`: the most attractive option, such as "yes" or the biggest numbers, 75% of the time;
  - `repeat`: taps the same position as last time, 85% of the time.
- **`traits.typedGuess`** (how it guesses typed answers):
  - `sum`: adds two numbers from the question;
  - `copy`: copies a number from the question;
  - `seen`: types an answer it was shown before.
- **`traits.needsHelp`:** can do it with a hint, but often not alone (fails 70% of the time without one).
- **`traits.wordingTrouble`:** understands the maths but misreads instructions longer than 10 words, half the time.

If you want a behaviour these settings cannot express, do not force it. List it under `cannotExpress`, with why it matters.

## 6. What the set must contain

Write between 30 and 60 learners, with ids `H1-001`, `H1-002`, and so on. Give each a neutral `note` and `group`, so the id reveals nothing. Cover at least:

1. **Several difficulties at once:** at least 8 learners with two or more mix-ups. Include some where they interact, for example on related skills.
2. **One genuine mix-up, made hard to see:** each of the six mix-ups at least twice. Hide some behind guessing, carelessness, low reading, wording trouble or low working memory.
3. **No mix-up at all, but plenty of wrong answers:** at least 12 learners. Include:
   - each guessing style;
   - a memoriser;
   - careless slips;
   - low reading or vocabulary;
   - wording trouble;
   - needing help;
   - forgetting;
   - skills never taught.
4. **The truth changes:**
   - learners who drop a mix-up through help;
   - learners who forget.
5. **Difficult cases where the right conclusion is "we don't know yet" (`insufficient`):** at least 5. These are learners whose answers genuinely cannot separate a mix-up from another cause in this calendar.
6. **Some learners with no difficulties at all,** as controls.

## 7. How to write the expected conclusions

Write them before any run, and do not change them after.

For each learner, `expect.perMixUp` gives, for each mix-up you have a view on:

- **`acceptableFinal`:** the outcomes a sound system may give on day 12. Give a range where more than one is defensible.
- **`likelyByDay`:** if the learner holds this mix-up consistently and a sound system should establish it, the day by which it should be `likely`. Omit it if you would not require that.
- **`neverLikely`:** `true` where a conclusion of `likely` would be a false diagnosis.

Also write `expect.rationale`: one or two sentences on why.

Checked automatically for every learner: any mix-up the learner does not hold on a given day must never be `likely`. You do not need to write that.

Choose 3 run seeds: whole numbers you have not seen used anywhere, other than 101, 202 and 303.

## 8. Output and sealing

1. Write **exactly one file**: `data/simulation/hidden/set-1.json`, with `"set": "hidden-1"`, `"author": "assessment-specialist"` and `"writtenOn": "2026-12-10"`. Change no other file.
2. Check its format:

   ```
   npx tsx --tsconfig tsconfig.json scripts/review/hidden-set-check.ts data/simulation/hidden/set-1.json
   ```

   Fix any format problems it reports, until it prints `"ok": true`.

3. In your reply, give **only**:
   - the checker's JSON output (counts and `sha256`);
   - the list of files you read;
   - any rule in this brief you could not follow.

   Do not describe any learner, mix-up assignment, seed or expectation in your reply. The developer must not see them before the run.

You are normally a reviewer who changes no files. For this task the founder has asked you to author the hidden set, so writing this one file is the single allowed exception.
