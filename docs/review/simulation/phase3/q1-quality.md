# Question-quality assessment (founder decision, 10 December 2026)

Status: **built and tested, not switched on.** Nothing in the app calls it. It changes nothing
children or parents see, and it does not change the evidence rules or the Learning Brain.
Full figures: `q1-results.md` (made by `scripts/review/q1-quality.ts`).

## What was built

`src/diagnosis/quality.ts`: `assessQuestion(question)` judges one question **twice, separately**:

- **Practice quality.** Is there exactly one right answer, worked out by code? Is no predicted
  wrong answer marked right? Do the choices differ? Are there a hint and a worked step? This
  check never looks at mix-ups.
- **Diagnostic quality.** For every answer a mix-up predicts, it answers your eight questions:
  1. which skill the question tests;
  2. which mix-up the answer is meant to expose;
  3. could guessing give it (a random tap, or a simple guess built from the question's
     numbers: adding, multiplying, subtracting, putting one over another, taking the biggest);
  4. could copying a number from the question give it;
  5. could a careless slip on the right method give it (one off, top or bottom one off, digits
     swapped, ten times out);
  6. does another mix-up give the same answer (or has nobody worked that out yet);
  7. is the format strong enough (typed, or how many choices);
  8. what a better question would change.

Each predicted answer gets one rating. **Strong**: typed, and nothing but the mix-up explains it.
**Supporting**: counts only together with other answers. **Weak**: a guess, a copied number or
another mix-up easily explains it. **Cannot show**: the question has no answer of its own for
that mix-up.

The entry decision keeps the two apart. A question can be "fit for practice" and still be
"practice only" as evidence. **No question is thrown out for being diagnostically weak.**

`fromDxQuestion` reads the app's own check-up questions, so the same check can run on any new
question before it enters the bank.

## What it found (60 question kinds, 4,000 number choices each)

1. **Practice: all 60 kinds were fit for practice in every number choice.** No practice
   problems were found.
2. **Diagnostic: no app question is rated "strong" yet.** That is not because the questions are
   bad. Nobody has worked out what the _other_ mix-ups would answer to the app's question kinds
   (criterion 6), and the check refuses to call an answer strong while that is unknown. This
   came up for 54 of 60 kinds. It is a teacher question, below.
3. **Weak by design** (a matching answer is easily faked):
   - "What is p% of W?": the mix-up's answer is the percentage copied from the question
     (99% of number choices);
   - "What is 1/2 of 16?": the mix-up's answer (32) is the two numbers multiplied
     (every number choice);
   - "How many halves in 1 1/2?" and "10% of a number is 4";
   - every two-choice tap and every "Ayanda says ... Is that right?" claim.
4. **Some mix-ups never get an answer of their own on some question kinds**, though the
   question kind is listed as showing them:
   - Grade 5 add-sub: "no common bottom number";
   - Grade 5 of-whole: "divides only" and "swaps numbers";
   - Grade 5 compare-symbol re-check: whole-number thinking.

   With those items' number settings the mix-up's answer always equals another answer (or the
   right one), so the app correctly drops it. These items can never show those mix-ups: a data
   question for review.

5. **The phase 3 confirmation questions**, where a model of the other mix-ups exists, include
   strong forms:
   - ordering (unit fractions, same top, percentages);
   - mixed-number subtraction;
   - most bare additions (97%);
   - "missing bottom number" (74%);
   - "simplest form" (87%).

   The "bigger fraction, typed" form is always weak: typing one of the two fractions shown is a
   copy.

## Does the rating mean anything? (check of the check)

The rating was tested against the simulation. It checked how much more often a child who truly
holds the mix-up gives the matching answer than a child who does not (the likelihood ratio, LR).

| Rating            | Fitting set | Check set (hidden set 1) |
| ----------------- | ----------- | ------------------------ |
| typed, supporting | 50          | 37                       |
| typed, weak       | 5.5         | 35                       |
| tap, supporting   | 2.1         | 6.0                      |
| tap, weak         | 1.7         | 4.3                      |

On the fitting set the order is right. On the check set, typed "weak" and "supporting" come out
almost equal. The split by learner explains it: **"weak" marks exactly the answers that a child
who guesses can produce by accident.**

| Typed answers | Learners who guess           | Learners who don't |
| ------------- | ---------------------------- | ------------------ |
| supporting    | LR 46 (fitting) / 35 (check) | 58 / 44            |
| weak          | LR 2.1 / 12                  | 63 / 86            |

Hidden set 1 has fewer guessing learners, so the overall figure hides the difference. **How
much "weak" matters for real children depends on how many of them guess, which we do not
know.** The rating is a safe default: it never treats a fakeable answer as strong. It should not
be used to weigh evidence until it has been checked with real children.

## Limits

- The guess, copy and slip models are design assumptions about how children guess and slip.
- What other mix-ups would answer is only modelled for the simulation's confirmation questions,
  not for the app's question kinds.
- For tap questions "copying" does not apply (every answer is shown).
- Some answers were left out of the check of the check: 80% of the fitting-set answers and 80%
  of the check-set answers were matched to a generated question.

## Lines for the record

- **Teacher question:** for each app question kind, what would each _other_ Grade 6 fraction
  mix-up answer? Until this is known, no app question can be rated strong.
- **Data question:** the four items in finding 4 list mix-ups they can never show with their
  number settings. Change the numbers, or stop listing those mix-ups for them.
- **Open question:** how many real children guess when unsure? The weight of "weak" answers
  depends on it.
