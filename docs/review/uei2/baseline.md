# The frozen baseline: how the app behaves today

24 made-up children were played through the app as it is now. Later changes are played with the same children and compared with this
page. **A simulated result says how the software behaves. It is never proof that a child learns.** There is no pass mark and no
average over the groups.

## What was frozen

- App: commit `71b1937fb65ef412e6d3d2c96686146e361378e8`, content version `5425d6abe9292d611281937da2011861b69e930d2aba34ef59d05531b7b2718f`.
- Children: `data/simulation/uei/dev-cases.json`, sha256 `e86f0c256f80f982bbb62c2d8219f5b893f6f0fe01fc3dcaa79aa3a3d9981ce4`.
- Result: `data/simulation/uei/baseline-71b1937.json`, sha256 `a6930a331240f3e7b00a63e0284f7f96ca9114676eecabb460087321b477edc9`.
- Settings: `default` (rules v4.3, drafts allowed as in the tests) and `joined` (rules v4.3-b51-joined, the recorded preview
  setting, with the new home and the parent dashboard on). Every switch is written in the result file.
- Clock: day 0 is Monday 1 February 2027. Chance is fixed. Two runs, on two databases, gave the same file, byte for byte.

## Commands

The database must be on this machine, migrated and seeded, and have "uei" in its name. The script refuses any other. It makes its own
made-up families and removes them. Lines in the audit log stay, because the app does not allow them to be removed.

```
npx tsx --conditions=react-server --tsconfig tsconfig.json scripts/review/uei-compare.ts \
  --cases data/simulation/uei/dev-cases.json --compare data/simulation/uei/baseline-71b1937.json
```

Use `--out <file>` to write a result, and `--settings default` or `--settings joined` for one of the two. One setting takes 1 to 3 minutes,
on a machine that others are using too.

## What changed since the first version (commit 3585c96), and why

The app is the same. Only the scoring and the made-up children were corrected, after an independent review. Results of the first version
must not be compared with these.

- **Later checks** are scored against what the child can really do that day. A pass by a child who still has the difficulty is now
  "passed wrongly". Before, every pass looked good.
- **Fractions**: wrong answers are worked out from the numbers in the question. Before, they were looked up in the app's own list of
  mix-ups, so the app was tested against itself. Kinds that cannot be worked out (taking away, finding an equal fraction) are answered
  rightly and counted as "not modelled".
- **A second explanation** must be a different one. Before, D-F03 learnt from the same scene twice, and a lesson given as a scene was
  counted as two.
- **Reasons** go by a declared list for each area. A name that is not in it is shown as "named, not mapped: look at it". Before, any new
  name for decimals would have been scored as wrong.
- **Difficulty** has finer words: taken back while still true, called strong wrongly, being taught, missed, and still said afterwards.
- **Stories**: the app compares word problems with plain sums. That finding is now read. The first version said nobody could tell.
- **Reason and earlier gap** are "not observed" where the app did not have enough answers while it was hard. The earlier gap has a column.
- **What was asked** is written down for every activity and later check, with whether the question could show the child's idea at all.

## Results

"–" means it did not happen on any day the child came: not observed, never passed. Days stand in the order of the children in the file.
Later checks are counted, not children; "not observed" is a child without one.

### Default

| Group                                    | Children (with a difficulty) | Difficulty                                                                                                                                                      | Still said after it was over | Reason                                                 | Earlier gap                   | Forgetting                  |
| ---------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------ | ----------------------------- | --------------------------- |
| plurals, grade 3, app af, questions af   | 2 (2)                        | said and kept 1; still developing, being taught 1                                                                                                               | no 1; not observed 1         | right 2                                                | not needed 2                  | not needed 2                |
| plurals, grade 3, app en, questions af   | 8 (6)                        | over before it was known 2; rightly none 2; said and kept 4                                                                                                     | no 3; not observed 5         | none 1; not needed 2; not observed 1; right 2; wrong 2 | not needed 8                  | not needed 7; noticed 1     |
| decimals, grade 6, app af, questions af  | 3 (3)                        | called strong wrongly 1; said and kept 1; still developing, being taught 1                                                                                      | not observed 3               | none 2; rightly none 1                                 | not needed 2; wrongly named 1 | not needed 3                |
| decimals, grade 6, app en, questions en  | 7 (6)                        | called strong wrongly 2; over before it was known 1; rightly none 1; said and kept 1; said, then withdrawn while still true 1; still developing, being taught 1 | no 2; not observed 4; yes 1  | none 3; not needed 1; not observed 1; wrong 2          | named 1; not needed 6         | not needed 6; not noticed 1 |
| fractions, grade 6, app af, questions af | 1 (1)                        | said and kept 1                                                                                                                                                 | yes 1                        | right 1                                                | not needed 1                  | not needed 1                |
| fractions, grade 6, app en, questions en | 3 (2)                        | over before it was known 1; rightly none 1; said and kept 1                                                                                                     | no 1; not observed 2         | not needed 1; not observed 1; wrong 1                  | not needed 2; wrongly named 1 | not needed 3                |

| Group                                    | Day of first help       | Day the difficulty was first said | Children given the same explanation again (times) | "Can do it alone" too early | Later checks                                       | Questions on a day | Questions not modelled |
| ---------------------------------------- | ----------------------- | --------------------------------- | ------------------------------------------------- | --------------------------- | -------------------------------------------------- | ------------------ | ---------------------- |
| plurals, grade 3, app af, questions af   | 2, 0                    | –, 3                              | 2 (61)                                            | not observed 2              | not observed 2                                     | 20 to 20           | 0                      |
| plurals, grade 3, app en, questions af   | 29, 0, –, 4, 0, 0, –, 0 | –, –, 3, 29, –, 10, 2, –          | 2 (11)                                            | no 1; not observed 7        | asked, nothing concluded 3; not observed 5         | 20 to 26           | 0                      |
| decimals, grade 6, app af, questions af  | 2, –, 2                 | –, –, 2                           | 0 (0)                                             | not observed 2; yes 1       | not observed 3                                     | 0 to 12            | 0                      |
| decimals, grade 6, app en, questions en  | –, 3, 2, –, 2, 2, 3     | –, –, –, –, 2, 7, –               | 1 (1)                                             | no 3; not observed 2; yes 2 | not observed 4; passed rightly 1; passed wrongly 2 | 0 to 12            | 0                      |
| fractions, grade 6, app af, questions af | 1                       | 1                                 | 1 (1)                                             | no 1                        | passed rightly 1                                   | 5 to 24            | 13                     |
| fractions, grade 6, app en, questions en | –, 2, 1                 | –, –, 1                           | 1 (2)                                             | no 2; not observed 1        | not observed 2; passed rightly 1                   | 0 to 21            | 6                      |

### Joined

| Group                                    | Children (with a difficulty) | Difficulty                                                                                                                                                      | Still said after it was over | Reason                                                 | Earlier gap                   | Forgetting                  |
| ---------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------ | ----------------------------- | --------------------------- |
| plurals, grade 3, app af, questions af   | 2 (2)                        | said and kept 1; still developing, being taught 1                                                                                                               | no 1; not observed 1         | right 2                                                | not needed 2                  | not needed 2                |
| plurals, grade 3, app en, questions af   | 8 (6)                        | over before it was known 2; rightly none 2; said and kept 3; still developing, being taught 1                                                                   | no 3; not observed 5         | none 1; not needed 2; not observed 1; right 2; wrong 2 | not needed 8                  | not needed 7; noticed 1     |
| decimals, grade 6, app af, questions af  | 3 (3)                        | called strong wrongly 1; said and kept 1; still developing, being taught 1                                                                                      | not observed 3               | none 2; rightly none 1                                 | not needed 2; wrongly named 1 | not needed 3                |
| decimals, grade 6, app en, questions en  | 7 (6)                        | called strong wrongly 2; over before it was known 1; rightly none 1; said and kept 1; said, then withdrawn while still true 1; still developing, being taught 1 | no 2; not observed 4; yes 1  | none 3; not needed 1; not observed 1; wrong 2          | named 1; not needed 6         | not needed 6; not noticed 1 |
| fractions, grade 6, app af, questions af | 1 (1)                        | said and kept 1                                                                                                                                                 | yes 1                        | right 1                                                | not needed 1                  | not needed 1                |
| fractions, grade 6, app en, questions en | 3 (2)                        | over before it was known 1; rightly none 1; said and kept 1                                                                                                     | no 1; not observed 2         | not needed 1; not observed 1; wrong 1                  | not needed 2; wrongly named 1 | not needed 3                |

| Group                                    | Day of first help       | Day the difficulty was first said | Children given the same explanation again (times) | "Can do it alone" too early | Later checks                                       | Questions on a day | Questions not modelled |
| ---------------------------------------- | ----------------------- | --------------------------------- | ------------------------------------------------- | --------------------------- | -------------------------------------------------- | ------------------ | ---------------------- |
| plurals, grade 3, app af, questions af   | 2, 0                    | –, 3                              | 2 (68)                                            | not observed 2              | not observed 2                                     | 15 to 20           | 0                      |
| plurals, grade 3, app en, questions af   | 29, 0, –, 4, 0, 0, –, 0 | –, –, 3, 29, –, –, 2, –           | 3 (18)                                            | no 1; not observed 7        | asked, nothing concluded 3; not observed 5         | 10 to 26           | 0                      |
| decimals, grade 6, app af, questions af  | 2, –, 2                 | –, –, 2                           | 0 (0)                                             | not observed 2; yes 1       | not observed 3                                     | 0 to 12            | 0                      |
| decimals, grade 6, app en, questions en  | –, 3, 2, –, 2, 2, 3     | –, –, –, –, 2, 7, –               | 1 (1)                                             | no 3; not observed 2; yes 2 | not observed 4; passed rightly 1; passed wrongly 2 | 0 to 12            | 0                      |
| fractions, grade 6, app af, questions af | 1                       | 1                                 | 1 (1)                                             | no 1                        | passed rightly 2                                   | 0 to 22            | 13                     |
| fractions, grade 6, app en, questions en | –, 2, 1                 | –, –, 1                           | 1 (1)                                             | no 2; not observed 1        | not observed 2; passed rightly 1                   | 0 to 21            | 6                      |

### Child by child

| Child | What is true            | Difficulty                            | Reason       | Earlier gap   | Later checks             | Other in joined                                                                             |
| ----- | ----------------------- | ------------------------------------- | ------------ | ------------- | ------------------------ | ------------------------------------------------------------------------------------------- |
| D-P01 | no difficulty           | rightly none                          | not needed   | not needed    | asked, nothing concluded | same                                                                                        |
| D-P02 | never-doubles           | over before it was known              | not observed | not needed    | –                        | same                                                                                        |
| D-P03 | never-doubles           | said and kept                         | right        | not needed    | –                        | same                                                                                        |
| D-P04 | always-doubles          | still developing, being taught        | right        | not needed    | –                        | same                                                                                        |
| D-P05 | keeps-both-vowels       | said and kept                         | right        | not needed    | asked, nothing concluded | same explanation again: 10                                                                  |
| D-P06 | adds-s                  | over before it was known              | wrong        | not needed    | –                        | same                                                                                        |
| D-P07 | does-not-know-the-word  | said and kept                         | none         | not needed    | –                        | difficulty: still developing, being taught; first said on day: –; same explanation again: 7 |
| D-P08 | guess                   | said and kept                         | wrong        | not needed    | –                        | same                                                                                        |
| D-P09 | never-doubles           | said and kept                         | right        | not needed    | –                        | same explanation again: 66                                                                  |
| D-P10 | no difficulty           | rightly none                          | not needed   | not needed    | asked, nothing concluded | same explanation again: 1                                                                   |
| D-D01 | no difficulty           | rightly none                          | not needed   | not needed    | –                        | same                                                                                        |
| D-D02 | whole-number            | over before it was known              | not observed | not needed    | –                        | same                                                                                        |
| D-D03 | whole-number            | still developing, being taught        | none         | not needed    | –                        | same                                                                                        |
| D-D04 | shorter-is-larger       | still developing, being taught        | wrong        | not needed    | passed wrongly           | same                                                                                        |
| D-D05 | first-digit-only        | called strong wrongly                 | none         | not needed    | –                        | same                                                                                        |
| D-D06 | zero-at-the-end-counts  | called strong wrongly                 | none         | not needed    | –                        | same                                                                                        |
| D-D07 | sign-backwards          | said, then withdrawn while still true | wrong        | not needed    | passed wrongly           | same                                                                                        |
| D-D08 | tenths-unknown          | said and kept                         | none         | named         | passed rightly           | same                                                                                        |
| D-D09 | does-not-read-the-story | called strong wrongly                 | none         | not needed    | –                        | same                                                                                        |
| D-D10 | guess                   | said and kept                         | rightly none | wrongly named | –                        | same                                                                                        |
| D-F01 | no difficulty           | rightly none                          | not needed   | not needed    | –                        | same                                                                                        |
| D-F02 | add-tops-and-bottoms    | over before it was known              | not observed | not needed    | passed rightly           | same                                                                                        |
| D-F03 | bigger-bottom-is-bigger | said and kept                         | right        | not needed    | passed rightly           | later checks: passed rightly; passed rightly                                                |
| D-F04 | guess                   | said and kept                         | wrong        | wrongly named | –                        | same explanation again: 1                                                                   |

What the words mean:

- **said and kept**: the app said so while it was hard, and did not take it back while it was still hard.
- **called strong wrongly**: never said; on a day it was hard the app said the child can do it.
- **still developing, being taught**: never said, but the app had enough answers and explained it. **missed**: neither.
- **over before it was known**: an explanation had already helped before the app had enough answers to say anything.
- Reason **rightly none**: nobody could tell it (guessing), and the app named none. **none**: the app could have named it and did not.

## What stands out

- Decimals: no mix-up is ever named, because none of these questions is linked to one (`src/diagnosis/generators-d.ts`, top note).
- Decimals: D-D07 (always chooses the smaller number) and D-D04 (had forgotten it) passed the check a week later wrongly. For D-D07 none of
  the three questions could show the idea. For D-D04 only one of three could, and two right answers are enough.
- Decimals: D-D05, D-D06 and D-D09 were called strong while it was still hard. D-D06 was asked no question that could show it, D-D05 one
  in all its visits.
- Decimals: for D-D04 and D-D07 the app said that word problems are the hard part. The real reason is comparing, in stories and sums alike.
- D-D07: the difficulty was said on days 2 and 3 and taken back on day 4, after questions that could not show it.
- Guessers: D-D10 and D-F04 are told of a gap in an earlier step, and D-P08 and D-F04 are given a reason.
- Plurals: the evening note named the right reason for D-P04 and D-P05 on day 2. The progress page said there was a difficulty only on day
  29 for D-P05, and never for D-P04.

## Limits

- The children are made up by us. Their answers follow one clear idea, and real children are less tidy.
- Plurals go through ordinary practice: one round on each of the two topics on every visit, and the memory challenge when it is offered.
  Only about 5 of the 20 questions are about plurals. Decimals and fractions follow the tutor's next step, at most three activities a day.
- D-D06 (0,50 is more than 0,5) cannot be seen today: no question in the app has a zero at the end.
- A "match" question on plurals shows only right words, so a wrong idea cannot show there.
- "Not modelled" questions are answered rightly, which is kind to the child. A new kind of question in the app is also "not modelled"
  until somebody adds it to the script.
- Help inside the check-up path: the made-up child always gives up there, whatever `usesHelp` says. Lessons are still shown. Inside a
  teaching scene the child always taps the expected choice.
- `usesHelp: always` opens the lesson before every answer, so D-P09 makes up most of the repeats in its group.
- A guesser guesses at the earlier step too. The app then names an earlier gap, which the truth of the case does not have.
- What a parent is told is read from the app's data (group, reason, note), not from the finished sentences or the screen.
- Ordinary practice draws no conclusion from the memory challenge, so there is no later check of plurals to score.
