# The frozen baseline: how the app behaves today

24 made-up children were played through the app as it is now. Later changes are played with the same children and compared with this
page. **A simulated result says how the software behaves. It is never proof that a child learns.** There is no pass mark and no
average over the groups.

## What was frozen

- App: commit `71b1937fb65ef412e6d3d2c96686146e361378e8`, content version `5425d6abe9292d611281937da2011861b69e930d2aba34ef59d05531b7b2718f`.
- Children: `data/simulation/uei/dev-cases.json`, sha256 `e86f0c256f80f982bbb62c2d8219f5b893f6f0fe01fc3dcaa79aa3a3d9981ce4`.
- Result: `data/simulation/uei/baseline-71b1937.json`, sha256 `499befc6421c0d4c3ef83345a83fc1934c9935cf36a405599c1e4a5ef6b4955b`.
- Settings: `default` (rules v4.3, drafts allowed as in the tests) and `joined` (rules v4.3-b51-joined, the recorded preview
  setting, with the new home and the parent dashboard on). Every switch is written in the result file.
- Clock: day 0 is Monday 1 February 2027. Chance is fixed. Two runs, and a run on a database made from scratch, gave the same file,
  byte for byte.

## Commands

The database must be on this machine, migrated and seeded, and have "uei" in its name. The script refuses any other. It makes its own
made-up families and removes them. Lines in the audit log stay, because the app does not allow them to be removed.

```
npx tsx --conditions=react-server --tsconfig tsconfig.json scripts/review/uei-compare.ts \
  --cases data/simulation/uei/dev-cases.json --compare data/simulation/uei/baseline-71b1937.json
```

Use `--out <file>` to write a result, and `--settings default` or `--settings joined` for one of the two. One setting took 1 to 2 minutes,
both together 3 to 4, on a machine that others were using too.

## Results

"–" means it did not happen on any day the child came: not observed, never passed. Days stand in the order of the children in the file.

### Default

| Group                                    | Children (with a difficulty) | Difficulty                                                   | Reason                                 | Day of first help       | Day the difficulty was first said | Children given the same explanation again (times) | Said "can do it alone" too early | Later check                                | Questions on a day |
| ---------------------------------------- | ---------------------------- | ------------------------------------------------------------ | -------------------------------------- | ----------------------- | --------------------------------- | ------------------------------------------------- | -------------------------------- | ------------------------------------------ | ------------------ |
| plurals, grade 3, app af, questions af   | 2 (2)                        | missed 1, true 1                                             | right 2                                | 2, 0                    | –, 3                              | 2 (61)                                            | not observed 2                   | not observed 2                             | 20 to 20           |
| plurals, grade 3, app en, questions af   | 8 (6)                        | over before it was known 2, rightly none 2, true 4           | none 2, not needed 2, right 2, wrong 2 | 29, 0, –, 4, 0, 0, –, 0 | –, –, 3, 29, –, 10, 2, –          | 2 (11)                                            | no 1, not observed 7             | asked, nothing concluded 3, not observed 5 | 20 to 26           |
| decimals, grade 6, app af, questions af  | 3 (3)                        | missed 2, true 1                                             | none 2, rightly none 1                 | 2, –, 2                 | –, –, 2                           | 0 (0)                                             | not observed 2, yes 1            | not observed 3                             | 0 to 12            |
| decimals, grade 6, app en, questions en  | 7 (6)                        | missed 3, over before it was known 1, rightly none 1, true 2 | none 5, not needed 1, rightly none 1   | –, 3, 2, –, 2, 2, 3     | –, –, –, –, 2, 7, –               | 1 (1)                                             | no 3, not observed 2, yes 2      | not observed 4, passed 3                   | 0 to 12            |
| fractions, grade 6, app af, questions af | 1 (1)                        | true 1                                                       | right 1                                | 1                       | 1                                 | 1 (2)                                             | no 1                             | passed 1                                   | 0 to 21            |
| fractions, grade 6, app en, questions en | 3 (2)                        | over before it was known 1, rightly none 1, true 1           | not needed 1, right 1, wrong 1         | –, 2, 1                 | –, –, 1                           | 2 (5)                                             | no 2, not observed 1             | not observed 2, passed 1                   | 0 to 22            |

### Joined

| Group                                    | Children (with a difficulty) | Difficulty                                                   | Reason                                 | Day of first help       | Day the difficulty was first said | Children given the same explanation again (times) | Said "can do it alone" too early | Later check                                | Questions on a day |
| ---------------------------------------- | ---------------------------- | ------------------------------------------------------------ | -------------------------------------- | ----------------------- | --------------------------------- | ------------------------------------------------- | -------------------------------- | ------------------------------------------ | ------------------ |
| plurals, grade 3, app af, questions af   | 2 (2)                        | missed 1, true 1                                             | right 2                                | 2, 0                    | –, 3                              | 2 (68)                                            | not observed 2                   | not observed 2                             | 15 to 20           |
| plurals, grade 3, app en, questions af   | 8 (6)                        | missed 1, over before it was known 2, rightly none 2, true 3 | none 2, not needed 2, right 2, wrong 2 | 29, 0, –, 4, 0, 0, –, 0 | –, –, 3, 29, –, –, 2, –           | 3 (18)                                            | no 1, not observed 7             | asked, nothing concluded 3, not observed 5 | 10 to 26           |
| decimals, grade 6, app af, questions af  | 3 (3)                        | missed 2, true 1                                             | none 2, rightly none 1                 | 2, –, 2                 | –, –, 2                           | 0 (0)                                             | not observed 2, yes 1            | not observed 3                             | 0 to 12            |
| decimals, grade 6, app en, questions en  | 7 (6)                        | missed 3, over before it was known 1, rightly none 1, true 2 | none 5, not needed 1, rightly none 1   | –, 3, 2, –, 2, 2, 3     | –, –, –, –, 2, 7, –               | 1 (1)                                             | no 3, not observed 2, yes 2      | not observed 4, passed 3                   | 0 to 12            |
| fractions, grade 6, app af, questions af | 1 (1)                        | true 1                                                       | right 1                                | 1                       | 1                                 | 1 (2)                                             | no 1                             | passed 1                                   | 0 to 21            |
| fractions, grade 6, app en, questions en | 3 (2)                        | over before it was known 1, rightly none 1, true 1           | not needed 1, right 1, wrong 1         | –, 2, 1                 | –, –, 1                           | 2 (3)                                             | no 2, not observed 1             | not observed 2, passed 1                   | 0 to 22            |

What the words mean:

- **true**: the app said so while the child had the difficulty. **missed**: the app had enough answers and did not say so.
- **over before it was known**: an explanation had already helped before the app had enough answers to say anything.
- Reason **rightly none**: nobody could tell it from the answers (guessing, a story not read), and the app named none.
- **asked, nothing concluded**: the memory challenge asked about plurals again later, but the app draws no conclusion from it.

## What stands out

- Decimals: the app never names a reason, because none of these questions is linked to one (`src/diagnosis/generators-d.ts`, top note).
- Decimals: a child who always chooses the smaller number (D-D07) and a child who had forgotten it all (D-D04) still passed the check a
  week later. Several questions of that skill can be answered without comparing (for example naming a digit's value).
- Decimals: three children were called strong while they still had the difficulty: D-D05, D-D06 and D-D09.
- Plurals: the evening note named the right reason for D-P04 and D-P05 on day 2. The progress page did not say there was a difficulty
  until day 29 for D-P05, and never for D-P04.
- Plurals: a child who only guesses (D-P08) is given a reason in the evening note. So is the fractions guesser (D-F04) in the check-up.

## Limits

- The children are made up by us. Their answers follow one clear idea, and real children are less tidy.
- Plurals go through ordinary practice: one round on each of the two topics on every visit, and the memory challenge when it is offered.
  Only about 5 of the 20 questions are about plurals. Decimals and fractions follow the tutor's next step, at most three activities a day.
- D-D06 (0,50 is more than 0,5) cannot be seen today: no question in the app has a zero at the end.
- A "match" question on plurals shows only right words, so a wrong idea cannot show there.
- Help inside the check-up path: the made-up child always gives up there, whatever `usesHelp` says. Lessons are still shown.
- `usesHelp: always` opens the lesson before every answer, so D-P09 makes up most of the repeats in its group.
- A guesser guesses at the earlier step too. The app then names an earlier gap, which the truth of the case does not have.
- What a parent is told is read from the app's data (group, reason, note), not from the finished sentences or the screen.
- No case reached the app's own later check for plurals with a conclusion, because ordinary practice has none.
