# Question quality against every modelled mix-up (L2)

Founder request (10 December 2026): "we need to test it against every relevant misconception, not
just the ones already represented in the current predictions." Simulation only; the quality check
(`src/diagnosis/quality.ts`) is unchanged and now under a behaviour lock
(`src/diagnosis/quality.lock.test.ts`).

Script: `scripts/review/q4-every-mixup.ts`. Full tables: `q4-results.md`.

## How it works

The simulation has its own belief rules, written separately from the app's question predictions.
For each of the app's 60 Grade 6 (and Grade 5 review) fraction question kinds, with 400 number
choices each, the script asks each modelled mix-up "what would you answer?". Those answers are given
to the unchanged quality check as rival answers, so criterion 6 ("could another mix-up give the same
answer?") is checked against them, not only against what the app already predicts.

## What it can and cannot cover

- **Covered: 6 of the app's 18 mix-up codes** (tops-and-bottoms, whole-number thinking, "of"
  multiplies by the bottom, equivalent by adding the same number, percent as a plain number, mixed
  numbers subtracted backwards).
- **Not covered: 12 codes** (listed in `q4-results.md`). For these criterion 6 stays "not checked".
  Adding them means writing new belief rules, which is a separate, larger piece of work.

## Findings

1. **Clashes are rare.** Only one clash was found: on addition and subtraction questions, "no common
   bottom number" and "adds tops and bottoms" give the same answer in 2 to 12% of number choices
   (worst: the difference story re-check, 12%), and on the Grade 5 difference story, "wrong
   operation" clashes with tops-and-bottoms in 20%. In those cases the answer cannot tell the two
   apart; given these answers, the unchanged check rates them weak.
2. **Strong evidence is now possible.** Before this check no typed answer could be rated "strong"
   (other mix-ups were unchecked). Against the 6 modelled mix-ups only, 23% of predicted answers are
   strong, 35% supporting, 42% weak. "Strong" here means strong against those 6 only.
3. **Answers the app does not recognise.** Some modelled mix-ups give a wrong answer the app does
   not link to any mix-up, so a child holding that mix-up would be marked "wrong" with no idea
   recorded. Checked by hand, the two largest groups are real gaps, not quirks of the belief rules:
   - Subtraction with tops and bottoms (3/8 − 1/4 → 2/4): the app predicts only "no common bottom
     number" for subtraction. Unlinked in 32% of add-sub, 79-80% of difference stories, 47% of
     Grade 5 add-sub, 100% of Grade 5 add-missing.
   - True claims ("1/5 is bigger than 1/8. Is that right?"): whole-number thinking answers "no",
     and the app links no mix-up to "no" on a true claim (26-42% of claims). This may be on purpose:
     a yes/no answer is a coin toss, so it is weak evidence anyway.
   - Also: equivalent odd-one-out (adding the same number, 100%), simplify (58%), "of" stories
     (51%), mixed-number compare (37%), add stories (39%), percent stories (3%).
4. **One question kind cannot be read by the belief rules**: Grade 5 name-the-shaded-part (picture
   only), so it is not checked at all.

## What this does not change

No question, prediction, rule, threshold or app screen changed. Gaps go to a teacher as questions
(open questions 96-98), and any change to the app's predictions needs founder approval.
