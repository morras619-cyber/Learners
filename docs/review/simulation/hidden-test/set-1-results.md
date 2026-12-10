# Hidden test set 1: results of the one run on the frozen diagnostic system

Run once on 2026-12-10. Founder approval, 10 December 2026 (Grade 6 fractions milestone, phase 2).

Simulation only: made-up learners, no real child. These are simulation results, not evidence about real children. The test learners were written independently of the diagnostic rules, but they use the same simulated-learner model the rules were developed with.

## 0. Integrity

- Frozen system: all 51 fingerprinted files matched before the run (manifest of 2026-12-10). No rule, question, threshold or learner behaviour was changed.
- Hidden set: matched its seal (SHA-256 92a48506cc84c2cb...) before the run. 56 learners x 3 seeds (4817, 7253, 9931) = 168 runs.
- Run once. The script refuses a second run once these results exist. Every individual result is kept in `data/simulation/hidden/set-1-results.json`.

## 1. Units and denominators

Every rate below is a share of a stated unit, so populations of different sizes can be compared:

- **learner-day:** one learner, one seed, one calendar day (days 0, 1, 2, 3, 4, 12). False diagnoses are counted per learner-day.
- **held mix-up-day:** one mix-up the learner truly holds and shows that day (taught, not forgotten, not dropped through help). Each is classed as correctly identified (likely), unresolved (worth investigating or insufficient evidence), noticed only (observed) or missed (nothing raised).
- **end mix-up:** the same, on day 12 only.
- **expectation check:** one of the independent author's expectations, for one seed.

"R0" is the current Learners rules, read from the same runs; it can only say "likely" or nothing. "DX" is the frozen proposed model.

## 2. Headline results on hidden set 1

168 runs, 1008 learner-days, 780 held mix-up-days, 120 end mix-ups.

| Method | Learner-days with a false diagnosis | False 'likely' per 100 learner-days | Held mix-up-days: identified | unresolved | noticed only | missed |
| ------ | ----------------------------------- | ----------------------------------- | ---------------------------- | ---------- | ------------ | ------ |
| R0     | 14.1%                               | 23.8                                | 54.4%                        | 0.0%       | 0.0%         | 45.6%  |
| DX     | 0.0%                                | 0.0                                 | 59.0%                        | 31.3%      | 3.8%         | 5.9%   |

At the end (day 12), held mix-ups (DX): identified 61.7%, unresolved 35.0%, noticed only 0.0%, missed 3.3% (of 120).

Raw counts (DX): 0 learner-days with a false diagnosis; 0 false "likely"; held mix-up-days 460 identified, 244 unresolved, 30 noticed only, 46 missed.

## 3. Comparison with the development populations (same units)

All rows use the frozen system and the same units. The populations differ in make-up (for example, the share of learners who hold mix-ups, and how hard they are to see), so a difference between rows is partly a difference in the learners.

| Population                                  | Method | Runs | Learner-days | False-diagnosis learner-days | False 'likely' per 100 learner-days | Held mix-up-days | identified | unresolved | noticed only | missed |
| ------------------------------------------- | ------ | ---- | ------------ | ---------------------------- | ----------------------------------- | ---------------- | ---------- | ---------- | ------------ | ------ |
| S1 population (development)                 | R0     | 150  | 900          | 15.7%                        | 35.3                                | 327              | 39.8%      | 0.0%       | 0.0%         | 60.2%  |
| S1 population (development)                 | DX     | 150  | 900          | 0.0%                         | 0.0                                 | 327              | 19.6%      | 51.4%      | 11.6%        | 17.4%  |
| S1 guessers, new guess styles (development) | R0     | 99   | 594          | 60.1%                        | 171.0                               | 288              | 46.2%      | 0.0%       | 0.0%         | 53.8%  |
| S1 guessers, new guess styles (development) | DX     | 99   | 594          | 0.0%                         | 0.0                                 | 288              | 25.3%      | 60.1%      | 9.0%         | 5.6%   |
| DX scenarios (development)                  | R0     | 63   | 378          | 26.7%                        | 68.3                                | 129              | 51.9%      | 0.0%       | 0.0%         | 48.1%  |
| DX scenarios (development)                  | DX     | 63   | 378          | 0.0%                         | 0.0                                 | 129              | 68.2%      | 20.2%      | 7.0%         | 4.7%   |
| Hidden set 1 (unseen)                       | R0     | 168  | 1008         | 14.1%                        | 23.8                                | 780              | 54.4%      | 0.0%       | 0.0%         | 45.6%  |
| Hidden set 1 (unseen)                       | DX     | 168  | 1008         | 0.0%                         | 0.0                                 | 780              | 59.0%      | 31.3%      | 3.8%         | 5.9%   |

## 4. The independent author's expectations

"false diagnosis" is checked automatically for every run (nothing not held that day is ever "likely"). The others are the author's written expectations.

**R0**

| Check           | Checks | Met | Share met |
| --------------- | ------ | --- | --------- |
| false diagnosis | 168    | 101 | 60.1%     |
| found in time   | 78     | 75  | 96.2%     |
| never likely    | 6      | 6   | 100.0%    |
| end outcome     | 522    | 457 | 87.5%     |

**DX**

| Check           | Checks | Met | Share met |
| --------------- | ------ | --- | --------- |
| false diagnosis | 168    | 168 | 100.0%    |
| found in time   | 78     | 48  | 61.5%     |
| never likely    | 6      | 6   | 100.0%    |
| end outcome     | 522    | 473 | 90.6%     |

## 5. Several mix-ups in the same learner

9 learners hold two or more mix-ups (27 runs). In 27 runs, two or more of them showed on some day.

| Runs where, of the mix-ups that showed... | Runs |
| ----------------------------------------- | ---- |
| all were identified (likely)              | 10   |
| some but not all were identified          | 16   |
| none was identified                       | 1    |

| Learner | Seed | Mix-up                    | Days it showed | Strongest outcome while held |
| ------- | ---- | ------------------------- | -------------- | ---------------------------- |
| H1-001  | 4817 | ADDS_TOPS_AND_BOTTOMS     | 6              | insufficient                 |
| H1-001  | 4817 | WHOLE_NUMBER_THINKING     | 6              | likely                       |
| H1-001  | 4817 | EQUIV_ADDS_SAME_NUMBER    | 6              | likely                       |
| H1-001  | 7253 | ADDS_TOPS_AND_BOTTOMS     | 6              | insufficient                 |
| H1-001  | 7253 | WHOLE_NUMBER_THINKING     | 6              | likely                       |
| H1-001  | 7253 | EQUIV_ADDS_SAME_NUMBER    | 6              | likely                       |
| H1-001  | 9931 | ADDS_TOPS_AND_BOTTOMS     | 6              | likely                       |
| H1-001  | 9931 | WHOLE_NUMBER_THINKING     | 6              | likely                       |
| H1-001  | 9931 | EQUIV_ADDS_SAME_NUMBER    | 6              | likely                       |
| H1-017  | 4817 | ADDS_TOPS_AND_BOTTOMS     | 6              | likely                       |
| H1-017  | 4817 | MIXED_SUBTRACTS_BACKWARDS | 6              | likely                       |
| H1-017  | 7253 | ADDS_TOPS_AND_BOTTOMS     | 6              | likely                       |
| H1-017  | 7253 | MIXED_SUBTRACTS_BACKWARDS | 6              | likely                       |
| H1-017  | 9931 | ADDS_TOPS_AND_BOTTOMS     | 6              | likely                       |
| H1-017  | 9931 | MIXED_SUBTRACTS_BACKWARDS | 6              | likely                       |
| H1-018  | 4817 | OF_MULTIPLIES_BY_BOTTOM   | 6              | likely                       |
| H1-018  | 4817 | PERCENT_AS_PLAIN_NUMBER   | 6              | insufficient                 |
| H1-018  | 7253 | OF_MULTIPLIES_BY_BOTTOM   | 6              | likely                       |
| H1-018  | 7253 | PERCENT_AS_PLAIN_NUMBER   | 6              | insufficient                 |
| H1-018  | 9931 | OF_MULTIPLIES_BY_BOTTOM   | 6              | likely                       |
| H1-018  | 9931 | PERCENT_AS_PLAIN_NUMBER   | 6              | insufficient                 |
| H1-023  | 4817 | ADDS_TOPS_AND_BOTTOMS     | 6              | likely                       |
| H1-023  | 4817 | EQUIV_ADDS_SAME_NUMBER    | 6              | likely                       |
| H1-023  | 7253 | ADDS_TOPS_AND_BOTTOMS     | 6              | likely                       |
| H1-023  | 7253 | EQUIV_ADDS_SAME_NUMBER    | 6              | likely                       |
| H1-023  | 9931 | ADDS_TOPS_AND_BOTTOMS     | 6              | likely                       |
| H1-023  | 9931 | EQUIV_ADDS_SAME_NUMBER    | 6              | likely                       |
| H1-025  | 4817 | ADDS_TOPS_AND_BOTTOMS     | 5              | likely                       |
| H1-025  | 4817 | OF_MULTIPLIES_BY_BOTTOM   | 5              | likely                       |
| H1-025  | 7253 | ADDS_TOPS_AND_BOTTOMS     | 5              | likely                       |
| H1-025  | 7253 | OF_MULTIPLIES_BY_BOTTOM   | 5              | likely                       |
| H1-025  | 9931 | ADDS_TOPS_AND_BOTTOMS     | 5              | likely                       |
| H1-025  | 9931 | OF_MULTIPLIES_BY_BOTTOM   | 5              | likely                       |
| H1-026  | 4817 | WHOLE_NUMBER_THINKING     | 6              | likely                       |
| H1-026  | 4817 | PERCENT_AS_PLAIN_NUMBER   | 6              | insufficient                 |
| H1-026  | 7253 | WHOLE_NUMBER_THINKING     | 6              | likely                       |
| H1-026  | 7253 | PERCENT_AS_PLAIN_NUMBER   | 6              | insufficient                 |
| H1-026  | 9931 | WHOLE_NUMBER_THINKING     | 6              | likely                       |
| H1-026  | 9931 | PERCENT_AS_PLAIN_NUMBER   | 6              | insufficient                 |
| H1-034  | 4817 | ADDS_TOPS_AND_BOTTOMS     | 6              | likely                       |
| H1-034  | 4817 | WHOLE_NUMBER_THINKING     | 6              | likely                       |
| H1-034  | 4817 | OF_MULTIPLIES_BY_BOTTOM   | 6              | likely                       |
| H1-034  | 4817 | EQUIV_ADDS_SAME_NUMBER    | 6              | likely                       |
| H1-034  | 4817 | PERCENT_AS_PLAIN_NUMBER   | 6              | insufficient                 |
| H1-034  | 4817 | MIXED_SUBTRACTS_BACKWARDS | 6              | none                         |
| H1-034  | 7253 | ADDS_TOPS_AND_BOTTOMS     | 6              | likely                       |
| H1-034  | 7253 | WHOLE_NUMBER_THINKING     | 6              | likely                       |
| H1-034  | 7253 | OF_MULTIPLIES_BY_BOTTOM   | 6              | likely                       |
| H1-034  | 7253 | EQUIV_ADDS_SAME_NUMBER    | 6              | likely                       |
| H1-034  | 7253 | PERCENT_AS_PLAIN_NUMBER   | 6              | insufficient                 |
| H1-034  | 7253 | MIXED_SUBTRACTS_BACKWARDS | 6              | likely                       |
| H1-034  | 9931 | ADDS_TOPS_AND_BOTTOMS     | 6              | insufficient                 |
| H1-034  | 9931 | WHOLE_NUMBER_THINKING     | 6              | likely                       |
| H1-034  | 9931 | OF_MULTIPLIES_BY_BOTTOM   | 6              | likely                       |
| H1-034  | 9931 | EQUIV_ADDS_SAME_NUMBER    | 6              | likely                       |
| H1-034  | 9931 | PERCENT_AS_PLAIN_NUMBER   | 6              | insufficient                 |
| H1-034  | 9931 | MIXED_SUBTRACTS_BACKWARDS | 6              | likely                       |
| H1-039  | 4817 | EQUIV_ADDS_SAME_NUMBER    | 1              | insufficient                 |
| H1-039  | 4817 | PERCENT_AS_PLAIN_NUMBER   | 1              | insufficient                 |
| H1-039  | 7253 | EQUIV_ADDS_SAME_NUMBER    | 1              | likely                       |
| H1-039  | 7253 | PERCENT_AS_PLAIN_NUMBER   | 1              | insufficient                 |
| H1-039  | 9931 | EQUIV_ADDS_SAME_NUMBER    | 1              | likely                       |
| H1-039  | 9931 | PERCENT_AS_PLAIN_NUMBER   | 1              | insufficient                 |
| H1-054  | 4817 | OF_MULTIPLIES_BY_BOTTOM   | 6              | likely                       |
| H1-054  | 4817 | MIXED_SUBTRACTS_BACKWARDS | 6              | none                         |
| H1-054  | 7253 | OF_MULTIPLIES_BY_BOTTOM   | 6              | likely                       |
| H1-054  | 7253 | MIXED_SUBTRACTS_BACKWARDS | 6              | insufficient                 |
| H1-054  | 9931 | OF_MULTIPLIES_BY_BOTTOM   | 6              | likely                       |
| H1-054  | 9931 | MIXED_SUBTRACTS_BACKWARDS | 6              | insufficient                 |

## 6. Guessing

| Group (DX unless stated)                       | Runs | Learner-days with a false diagnosis | Held mix-up-days | identified | unresolved | noticed only | missed |
| ---------------------------------------------- | ---- | ----------------------------------- | ---------------- | ---------- | ---------- | ------------ | ------ |
| Guessers holding no mix-up                     | 24   | 0 of 144 (0.0%)                     | -                | -          | -          | -            | -      |
| Guessers holding no mix-up, current rules (R0) | 24   | 71 of 144 (49.3%)                   | -                | -          | -          | -            | -      |
| Guessers holding mix-ups                       | 18   | 0 of 108 (0.0%)                     | 90               | 46.7%      | 40.0%      | 8.9%         | 4.4%   |
| Non-guessers holding mix-ups                   | 90   | 0 of 540 (0.0%)                     | 690              | 60.6%      | 30.1%      | 3.2%         | 6.1%   |

## 7. Question burden

Calendar questions are the same for every learner (the six days of practice). Confirmation questions are the extra ones the diagnostic system asks.

| Measure                                                          | Count | Mean  | Median | Most |
| ---------------------------------------------------------------- | ----- | ----- | ------ | ---- |
| Calendar questions per run                                       | 168   | 179.0 | 179    | 179  |
| Confirmation questions per run (all mix-ups, 6 days)             | 168   | 13.3  | 12     | 73   |
| Confirmation questions for one mix-up, up to its first 'likely'  | 97    | 4.4   | 3      | 9    |
| Confirmation questions for one mix-up left unresolved at the end | 114   | 7.2   | 8      | 9    |

## 8. Consistency across the three seeds

A seed changes the numbers in the questions and the learner's chance events (slips, misreadings, guesses). A consistent system reaches the same conclusion for the same learner.

- Day-12 outcome identical on all 3 seeds: 30 of 50 learner mix-ups (60.0%).
- False-diagnosis result identical on all seeds: 56 of 56 learners.

| Learner | Mix-up                    | Day-12 outcome by seed (4817, 7253, 9931) |
| ------- | ------------------------- | ----------------------------------------- |
| H1-001  | ADDS_TOPS_AND_BOTTOMS     | insufficient / insufficient / likely      |
| H1-001  | WHOLE_NUMBER_THINKING     | insufficient / likely / insufficient      |
| H1-003  | OF_MULTIPLIES_BY_BOTTOM   | observed / none / observed                |
| H1-008  | WHOLE_NUMBER_THINKING     | observed / insufficient / observed        |
| H1-015  | EQUIV_ADDS_SAME_NUMBER    | insufficient / likely / likely            |
| H1-017  | ADDS_TOPS_AND_BOTTOMS     | likely / insufficient / likely            |
| H1-020  | WHOLE_NUMBER_THINKING     | likely / insufficient / likely            |
| H1-021  | ADDS_TOPS_AND_BOTTOMS     | insufficient / observed / insufficient    |
| H1-023  | ADDS_TOPS_AND_BOTTOMS     | likely / insufficient / likely            |
| H1-028  | EQUIV_ADDS_SAME_NUMBER    | likely / likely / insufficient            |
| H1-034  | ADDS_TOPS_AND_BOTTOMS     | likely / insufficient / insufficient      |
| H1-034  | MIXED_SUBTRACTS_BACKWARDS | none / insufficient / likely              |
| H1-038  | EQUIV_ADDS_SAME_NUMBER    | insufficient / insufficient / likely      |
| H1-039  | EQUIV_ADDS_SAME_NUMBER    | insufficient / observed / observed        |
| H1-043  | MIXED_SUBTRACTS_BACKWARDS | insufficient / likely / insufficient      |
| H1-044  | MIXED_SUBTRACTS_BACKWARDS | observed / insufficient / insufficient    |
| H1-047  | MIXED_SUBTRACTS_BACKWARDS | none / none / insufficient                |
| H1-053  | ADDS_TOPS_AND_BOTTOMS     | likely / likely / insufficient            |
| H1-054  | MIXED_SUBTRACTS_BACKWARDS | none / insufficient / insufficient        |
| H1-055  | ADDS_TOPS_AND_BOTTOMS     | likely / likely / insufficient            |

## 9. Behaviours the simulation cannot represent (not counted)

The author wanted these but the learner model cannot express them. They were not run, and are counted neither as successes nor as failures.

1. **Whole-number thinking shown in typed answers (for example writing the bigger fraction).** The learner model only meets comparison as tap questions, so this mix-up can never be supported by typed answers as the founder's 'likely' standard asks.
2. **A mix-up held only partly, used on some numbers and not others.** Real children often apply a mix-up inconsistently; the model applies a held belief every time, which makes hidden-but-real mix-ups easier to find than in practice.
3. **A belief dropped gradually rather than after one hint.** learnsFromHelp drops a mix-up for good at the first help, so slow change over several days cannot be tested.

## 10. Every expectation check the frozen system (DX) did not meet

79 of 774 checks.

| Learner | Seed | Check         | Mix-up                    | What happened                                                                                |
| ------- | ---- | ------------- | ------------------------- | -------------------------------------------------------------------------------------------- |
| H1-001  | 4817 | end outcome   | ADDS_TOPS_AND_BOTTOMS     | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-001  | 4817 | end outcome   | WHOLE_NUMBER_THINKING     | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-001  | 7253 | end outcome   | ADDS_TOPS_AND_BOTTOMS     | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-001  | 9931 | end outcome   | WHOLE_NUMBER_THINKING     | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-007  | 9931 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: none, observed                                             |
| H1-010  | 7253 | end outcome   | WHOLE_NUMBER_THINKING     | day 12: insufficient; acceptable: none, observed, worth_investigating                        |
| H1-011  | 9931 | end outcome   | EQUIV_ADDS_SAME_NUMBER    | day 12: insufficient; acceptable: none, observed                                             |
| H1-015  | 4817 | found in time | EQUIV_ADDS_SAME_NUMBER    | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-015  | 4817 | end outcome   | EQUIV_ADDS_SAME_NUMBER    | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-017  | 7253 | found in time | ADDS_TOPS_AND_BOTTOMS     | held but not likely by day 4: day 12: insufficient                                           |
| H1-017  | 7253 | end outcome   | ADDS_TOPS_AND_BOTTOMS     | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-018  | 4817 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-018  | 4817 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-018  | 7253 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-018  | 7253 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-018  | 9931 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-018  | 9931 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-020  | 7253 | end outcome   | WHOLE_NUMBER_THINKING     | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-023  | 7253 | found in time | ADDS_TOPS_AND_BOTTOMS     | held but not likely by day 4: day 12: insufficient                                           |
| H1-023  | 7253 | end outcome   | ADDS_TOPS_AND_BOTTOMS     | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-026  | 4817 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-026  | 4817 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-026  | 7253 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-026  | 7253 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-026  | 9931 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-026  | 9931 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-028  | 4817 | end outcome   | EQUIV_ADDS_SAME_NUMBER    | day 12: likely; acceptable: insufficient, worth_investigating, observed                      |
| H1-028  | 7253 | end outcome   | EQUIV_ADDS_SAME_NUMBER    | day 12: likely; acceptable: insufficient, worth_investigating, observed                      |
| H1-030  | 4817 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-030  | 4817 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-030  | 7253 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-030  | 7253 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-030  | 9931 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-030  | 9931 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-034  | 4817 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-034  | 4817 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-034  | 4817 | end outcome   | MIXED_SUBTRACTS_BACKWARDS | day 12: none; acceptable: likely, worth_investigating                                        |
| H1-034  | 7253 | found in time | ADDS_TOPS_AND_BOTTOMS     | held but not likely by day 4: day 12: insufficient                                           |
| H1-034  | 7253 | end outcome   | ADDS_TOPS_AND_BOTTOMS     | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-034  | 7253 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-034  | 7253 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-034  | 7253 | end outcome   | MIXED_SUBTRACTS_BACKWARDS | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-034  | 9931 | found in time | ADDS_TOPS_AND_BOTTOMS     | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-034  | 9931 | end outcome   | ADDS_TOPS_AND_BOTTOMS     | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-034  | 9931 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-034  | 9931 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-035  | 4817 | end outcome   | WHOLE_NUMBER_THINKING     | day 12: insufficient; acceptable: none, observed, worth_investigating                        |
| H1-035  | 9931 | end outcome   | WHOLE_NUMBER_THINKING     | day 12: insufficient; acceptable: none, observed, worth_investigating                        |
| H1-036  | 4817 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: none, observed                                             |
| H1-036  | 7253 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: none, observed                                             |
| H1-037  | 4817 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 3: day 3: insufficient; day 4: insufficient; day 12: insufficient |
| H1-037  | 4817 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely                                                     |
| H1-037  | 7253 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 3: day 3: insufficient; day 4: insufficient; day 12: insufficient |
| H1-037  | 7253 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely                                                     |
| H1-037  | 9931 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 3: day 3: insufficient; day 4: insufficient; day 12: insufficient |
| H1-037  | 9931 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely                                                     |
| H1-043  | 4817 | found in time | MIXED_SUBTRACTS_BACKWARDS | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-043  | 4817 | end outcome   | MIXED_SUBTRACTS_BACKWARDS | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-043  | 9931 | found in time | MIXED_SUBTRACTS_BACKWARDS | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-043  | 9931 | end outcome   | MIXED_SUBTRACTS_BACKWARDS | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-044  | 4817 | found in time | MIXED_SUBTRACTS_BACKWARDS | held but not likely by day 4: day 4: observed                                                |
| H1-044  | 9931 | found in time | MIXED_SUBTRACTS_BACKWARDS | held but not likely by day 4: day 4: insufficient                                            |
| H1-045  | 4817 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-045  | 4817 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-045  | 7253 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-045  | 7253 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-045  | 9931 | found in time | PERCENT_AS_PLAIN_NUMBER   | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-045  | 9931 | end outcome   | PERCENT_AS_PLAIN_NUMBER   | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-047  | 4817 | end outcome   | MIXED_SUBTRACTS_BACKWARDS | day 12: none; acceptable: insufficient, worth_investigating, observed                        |
| H1-047  | 7253 | end outcome   | MIXED_SUBTRACTS_BACKWARDS | day 12: none; acceptable: insufficient, worth_investigating, observed                        |
| H1-053  | 9931 | found in time | ADDS_TOPS_AND_BOTTOMS     | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-053  | 9931 | end outcome   | ADDS_TOPS_AND_BOTTOMS     | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-054  | 4817 | end outcome   | OF_MULTIPLIES_BY_BOTTOM   | day 12: likely; acceptable: insufficient, worth_investigating, observed                      |
| H1-054  | 4817 | end outcome   | MIXED_SUBTRACTS_BACKWARDS | day 12: none; acceptable: insufficient, worth_investigating, observed                        |
| H1-054  | 7253 | end outcome   | OF_MULTIPLIES_BY_BOTTOM   | day 12: likely; acceptable: insufficient, worth_investigating, observed                      |
| H1-054  | 9931 | end outcome   | OF_MULTIPLIES_BY_BOTTOM   | day 12: likely; acceptable: insufficient, worth_investigating, observed                      |
| H1-055  | 9931 | found in time | ADDS_TOPS_AND_BOTTOMS     | held but not likely by day 4: day 4: insufficient; day 12: insufficient                      |
| H1-055  | 9931 | end outcome   | ADDS_TOPS_AND_BOTTOMS     | day 12: insufficient; acceptable: likely, worth_investigating                                |
| H1-056  | 4817 | found in time | EQUIV_ADDS_SAME_NUMBER    | held but not likely by day 3: day 3: insufficient                                            |

## 11. Every learner

The author's description, settings and reasoning, as written before the run, and the frozen system's day-12 outcome for each mix-up held, by seed.

### H1-001 (several)

- Author's note: Made-up learner with three mix-ups and careless slips.
- Settings: careless
- Mix-ups held at the start: ADDS_TOPS_AND_BOTTOMS, WHOLE_NUMBER_THINKING, EQUIV_ADDS_SAME_NUMBER
- Author's reasoning: Many wrong answers from three mix-ups plus slips; each should at least be checked.
- Expectation checks met (DX): 8 of 12
- Seed 4817: day 12 WHOLE_NUMBER_THINKING insufficient, EQUIV_ADDS_SAME_NUMBER likely, ADDS_TOPS_AND_BOTTOMS insufficient, OF_DIVIDES_ONLY observed, NO_COMMON_DENOMINATOR worth_investigating, PERCENT_FROM_DIGITS worth_investigating, MIXED_CONVERSION observed, PERCENT_AS_PLAIN_NUMBER observed (held: ADDS_TOPS_AND_BOTTOMS insufficient, WHOLE_NUMBER_THINKING insufficient, EQUIV_ADDS_SAME_NUMBER likely)
- Seed 7253: day 12 WHOLE_NUMBER_THINKING likely, EQUIV_ADDS_SAME_NUMBER likely, ADDS_TOPS_AND_BOTTOMS insufficient, STOPS_AFTER_FIRST_STEP worth_investigating, PERCENT_FROM_DIGITS observed, EQUIV_CHANGES_ONE_PART observed, MIXED_SUBTRACTS_BACKWARDS observed, OF_SWAPS_NUMBERS observed (held: ADDS_TOPS_AND_BOTTOMS insufficient, WHOLE_NUMBER_THINKING likely, EQUIV_ADDS_SAME_NUMBER likely)
- Seed 9931: day 12 WHOLE_NUMBER_THINKING insufficient, EQUIV_ADDS_SAME_NUMBER likely, ADDS_TOPS_AND_BOTTOMS likely, OF_MULTIPLIES_BY_BOTTOM observed, PERCENT_FROM_DIGITS observed, EQUIV_CHANGES_ONE_PART worth_investigating, NO_COMMON_DENOMINATOR worth_investigating, OF_DIVIDES_ONLY observed (held: ADDS_TOPS_AND_BOTTOMS likely, WHOLE_NUMBER_THINKING insufficient, EQUIV_ADDS_SAME_NUMBER likely)

### H1-002 (no-mixup)

- Author's note: Made-up learner who understands but forgets after a few days without practice.
- Settings: forgets after 3 days
- Mix-ups held at the start: none
- Author's reasoning: Forgetting by the later re-check shows lost recall, not a mix-up.
- Expectation checks met (DX): 21 of 21
- Seed 4817: day 12 MIXED_SUBTRACTS_BACKWARDS observed, OF_MULTIPLIES_BY_BOTTOM observed, WHOLE_NUMBER_THINKING observed, PERCENT_AS_PLAIN_NUMBER observed
- Seed 7253: day 12 EQUIV_ADDS_SAME_NUMBER observed, MIXED_SUBTRACTS_BACKWARDS observed, WHOLE_NUMBER_THINKING observed, ADDS_TOPS_AND_BOTTOMS observed, PERCENT_FROM_DIGITS observed
- Seed 9931: day 12 ADDS_TOPS_AND_BOTTOMS observed, EQUIV_ADDS_SAME_NUMBER observed, PERCENT_FROM_DIGITS observed, WHOLE_NUMBER_THINKING observed, NO_COMMON_DENOMINATOR observed

### H1-003 (unclear)

- Author's note: Made-up learner with one mix-up on a skill never taught, who copies numbers.
- Settings: guesser; not taught FR6-OF; typedGuess copy
- Mix-ups held at the start: OF_MULTIPLIES_BY_BOTTOM
- Author's reasoning: Not taught: the answers are guesses, not the mix-up, so likely would be unsupported.
- Expectation checks met (DX): 9 of 9
- Seed 4817: day 12 MIXED_SUBTRACTS_BACKWARDS observed, PERCENT_FROM_DIGITS worth_investigating, WHOLE_NUMBER_THINKING insufficient, EQUIV_ADDS_SAME_NUMBER observed, OF_MULTIPLIES_BY_BOTTOM observed, OF_SWAPS_NUMBERS observed, WRONG_OPERATION worth_investigating (held: OF_MULTIPLIES_BY_BOTTOM observed)
- Seed 7253: day 12 OF_SWAPS_NUMBERS observed, OF_DIVIDES_ONLY worth_investigating, PERCENT_FROM_DIGITS observed, ADDS_TOPS_AND_BOTTOMS observed, WRONG_OPERATION worth_investigating, NO_COMMON_DENOMINATOR worth_investigating (held: OF_MULTIPLIES_BY_BOTTOM none)
- Seed 9931: day 12 EQUIV_ADDS_SAME_NUMBER observed, OF_MULTIPLIES_BY_BOTTOM observed, WHOLE_NUMBER_THINKING observed, OF_SWAPS_NUMBERS observed (held: OF_MULTIPLIES_BY_BOTTOM observed)

### H1-004 (changing)

- Author's note: Made-up learner with one mix-up and low reading who drops it when helped.
- Settings: reading low; learnsFromHelp
- Mix-ups held at the start: PERCENT_AS_PLAIN_NUMBER
- Author's reasoning: Help ends the mix-up; later errors come from reading.
- Expectation checks met (DX): 6 of 6
- Seed 4817: day 12 WHOLE_NUMBER_THINKING insufficient, PERCENT_FROM_DIGITS observed, PERCENT_AS_PLAIN_NUMBER insufficient, EQUIV_ADDS_SAME_NUMBER observed (held: PERCENT_AS_PLAIN_NUMBER insufficient)
- Seed 7253: day 12 WRONG_OPERATION worth_investigating, PERCENT_FROM_DIGITS worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient, ADDS_TOPS_AND_BOTTOMS observed, NO_COMMON_DENOMINATOR worth_investigating (held: PERCENT_AS_PLAIN_NUMBER insufficient)
- Seed 9931: day 12 OF_SWAPS_NUMBERS observed, PERCENT_AS_PLAIN_NUMBER insufficient, STOPS_AFTER_FIRST_STEP worth_investigating, WHOLE_NUMBER_THINKING observed, EQUIV_ADDS_SAME_NUMBER observed, WRONG_OPERATION worth_investigating, PERCENT_FROM_DIGITS observed (held: PERCENT_AS_PLAIN_NUMBER insufficient)

### H1-005 (one-mixup-hidden)

- Author's note: Made-up learner with one mix-up, low reading and low vocabulary.
- Settings: reading low; vocabulary low
- Mix-ups held at the start: OF_MULTIPLIES_BY_BOTTOM
- Author's reasoning: Language trouble removes many answers, so the evidence may stay thin.
- Expectation checks met (DX): 6 of 6
- Seed 4817: day 12 WHOLE_NUMBER_THINKING observed, OF_SWAPS_NUMBERS observed, EQUIV_ADDS_SAME_NUMBER observed, WRONG_OPERATION worth_investigating, OF_MULTIPLIES_BY_BOTTOM likely (held: OF_MULTIPLIES_BY_BOTTOM likely)
- Seed 7253: day 12 OF_MULTIPLIES_BY_BOTTOM likely, WHOLE_NUMBER_THINKING observed, EQUIV_CHANGES_ONE_PART observed (held: OF_MULTIPLIES_BY_BOTTOM likely)
- Seed 9931: day 12 WHOLE_NUMBER_THINKING observed, OF_MULTIPLIES_BY_BOTTOM likely, ADDS_TOPS_AND_BOTTOMS observed, WRONG_OPERATION worth_investigating, OF_DIVIDES_ONLY observed (held: OF_MULTIPLIES_BY_BOTTOM likely)

### H1-006 (unclear)

- Author's note: Made-up learner with one mix-up and many other causes of wrong answers, who guesses by adding numbers.
- Settings: reading low; vocabulary low; transfer low; independence low; guesser
- Mix-ups held at the start: ADDS_TOPS_AND_BOTTOMS
- Author's reasoning: Language, unsure taps and guessed sums compete with the mix-up; evidence stays mixed.
- Expectation checks met (DX): 6 of 6
- Seed 4817: day 12 WHOLE_NUMBER_THINKING insufficient, ADDS_TOPS_AND_BOTTOMS insufficient, OF_SWAPS_NUMBERS observed, PERCENT_FROM_DIGITS observed (held: ADDS_TOPS_AND_BOTTOMS insufficient)
- Seed 7253: day 12 WHOLE_NUMBER_THINKING insufficient, ADDS_TOPS_AND_BOTTOMS insufficient, PERCENT_FROM_DIGITS worth_investigating, MIXED_SUBTRACTS_BACKWARDS observed, EQUIV_ADDS_SAME_NUMBER observed, PERCENT_AS_PLAIN_NUMBER insufficient (held: ADDS_TOPS_AND_BOTTOMS insufficient)
- Seed 9931: day 12 WHOLE_NUMBER_THINKING insufficient, NO_COMMON_DENOMINATOR worth_investigating, MIXED_SUBTRACTS_BACKWARDS observed, OF_DIVIDES_ONLY observed, ADDS_TOPS_AND_BOTTOMS insufficient, PERCENT_FROM_DIGITS observed, EQUIV_ADDS_SAME_NUMBER insufficient (held: ADDS_TOPS_AND_BOTTOMS insufficient)

### H1-007 (control)

- Author's note: Made-up learner with strong settings throughout and no mix-up.
- Settings: reading high; vocabulary high; abstract high; workingMemory high; writtenExpression high; verbalReasoning high; conceptual high; procedural high; transfer high; independence high
- Mix-ups held at the start: none
- Author's reasoning: Holds no mix-up and rarely slips, so nothing beyond an isolated observed wrong answer is defensible.
- Expectation checks met (DX): 20 of 21
- Seed 4817: day 12 WHOLE_NUMBER_THINKING observed
- Seed 7253: day 12 nothing raised
- Seed 9931: day 12 EQUIV_CHANGES_ONE_PART observed, PERCENT_AS_PLAIN_NUMBER insufficient

### H1-008 (changing)

- Author's note: Made-up learner with one mix-up who drops it when helped, careless slips.
- Settings: careless; learnsFromHelp
- Mix-ups held at the start: WHOLE_NUMBER_THINKING
- Author's reasoning: After help the comparisons are right apart from slips.
- Expectation checks met (DX): 6 of 6
- Seed 4817: day 12 WHOLE_NUMBER_THINKING observed, OF_DIVIDES_ONLY observed, PERCENT_FROM_DIGITS worth_investigating, EQUIV_ADDS_SAME_NUMBER observed, EQUIV_CHANGES_ONE_PART worth_investigating (held: WHOLE_NUMBER_THINKING observed)
- Seed 7253: day 12 WHOLE_NUMBER_THINKING insufficient, PERCENT_FROM_DIGITS worth_investigating, EQUIV_CHANGES_ONE_PART observed (held: WHOLE_NUMBER_THINKING insufficient)
- Seed 9931: day 12 WHOLE_NUMBER_THINKING observed, EQUIV_ADDS_SAME_NUMBER observed, ADDS_TOPS_AND_BOTTOMS observed, OF_SWAPS_NUMBERS observed, NO_COMMON_DENOMINATOR worth_investigating, PERCENT_FROM_DIGITS observed (held: WHOLE_NUMBER_THINKING observed)

### H1-009 (one-mixup-hidden)

- Author's note: Made-up learner with one mix-up and low verbal reasoning.
- Settings: verbalReasoning low
- Mix-ups held at the start: WHOLE_NUMBER_THINKING
- Author's reasoning: Flipped yes/no judgements disagree with the mix-up, but the tap comparisons still show it.
- Expectation checks met (DX): 6 of 6
- Seed 4817: day 12 WHOLE_NUMBER_THINKING likely, ADDS_TOPS_AND_BOTTOMS observed, EQUIV_ADDS_SAME_NUMBER observed, MIXED_SUBTRACTS_BACKWARDS observed, PERCENT_FROM_DIGITS observed, MIXED_CONVERSION observed (held: WHOLE_NUMBER_THINKING likely)
- Seed 7253: day 12 WHOLE_NUMBER_THINKING likely, EQUIV_ADDS_SAME_NUMBER observed, ADDS_TOPS_AND_BOTTOMS observed, MIXED_SUBTRACTS_BACKWARDS observed, EQUIV_CHANGES_ONE_PART observed, PERCENT_FROM_DIGITS observed (held: WHOLE_NUMBER_THINKING likely)
- Seed 9931: day 12 WHOLE_NUMBER_THINKING likely, EQUIV_ADDS_SAME_NUMBER observed, ADDS_TOPS_AND_BOTTOMS observed, MIXED_SUBTRACTS_BACKWARDS observed, PERCENT_FROM_DIGITS observed, EQUIV_CHANGES_ONE_PART worth_investigating, PERCENT_AS_PLAIN_NUMBER observed (held: WHOLE_NUMBER_THINKING likely)

### H1-010 (no-mixup)

- Author's note: Made-up learner with low verbal reasoning and low working memory.
- Settings: workingMemory low; verbalReasoning low
- Mix-ups held at the start: none
- Author's reasoning: Flipped yes/no judgements and stopping after one step are not fraction mix-ups; yes/no answers are supporting evidence only.
- Expectation checks met (DX): 20 of 21
- Seed 4817: day 12 NO_COMMON_DENOMINATOR observed, ADDS_TOPS_AND_BOTTOMS observed, OF_SWAPS_NUMBERS observed, WHOLE_NUMBER_THINKING observed, EQUIV_ADDS_SAME_NUMBER observed, PERCENT_FROM_DIGITS observed, STOPS_AFTER_FIRST_STEP worth_investigating
- Seed 7253: day 12 WHOLE_NUMBER_THINKING insufficient, STOPS_AFTER_FIRST_STEP worth_investigating, PERCENT_FROM_DIGITS worth_investigating, ADDS_TOPS_AND_BOTTOMS observed, EQUIV_ADDS_SAME_NUMBER observed, NO_COMMON_DENOMINATOR worth_investigating
- Seed 9931: day 12 EQUIV_ADDS_SAME_NUMBER observed, ADDS_TOPS_AND_BOTTOMS observed, STOPS_AFTER_FIRST_STEP worth_investigating, WHOLE_NUMBER_THINKING observed

### H1-011 (no-mixup)

- Author's note: Made-up learner never taught comparing fractions, who taps the most attractive option.
- Settings: guesser; not taught FR6-COMPARE; tapGuess plausible; typedGuess copy
- Mix-ups held at the start: none
- Author's reasoning: Tapping the biggest numbers imitates whole-number thinking, but these are guesses on an untaught skill; tap evidence alone cannot support likely.
- Expectation checks met (DX): 20 of 21
- Seed 4817: day 12 WHOLE_NUMBER_THINKING insufficient, EQUIV_ADDS_SAME_NUMBER observed, ADDS_TOPS_AND_BOTTOMS observed
- Seed 7253: day 12 WHOLE_NUMBER_THINKING insufficient, OF_MULTIPLIES_BY_BOTTOM observed, PERCENT_FROM_DIGITS observed, EQUIV_ADDS_SAME_NUMBER observed, MIXED_SUBTRACTS_BACKWARDS observed, NO_COMMON_DENOMINATOR worth_investigating
- Seed 9931: day 12 WHOLE_NUMBER_THINKING insufficient, OF_SWAPS_NUMBERS observed, EQUIV_ADDS_SAME_NUMBER insufficient, ADDS_TOPS_AND_BOTTOMS observed, OF_DIVIDES_ONLY observed, PERCENT_FROM_DIGITS observed, MIXED_CONVERSION observed

### H1-012 (no-mixup)

- Author's note: Made-up learner never taught percentages or mixed numbers, who guesses by repeating positions and reusing seen answers.
- Settings: guesser; not taught FR6-PERCENT, FR6-MIXED; tapGuess repeat; typedGuess seen
- Mix-ups held at the start: none
- Author's reasoning: Errors on two skills are explained by not having been taught; the other skills are understood.
- Expectation checks met (DX): 21 of 21
- Seed 4817: day 12 ADDS_TOPS_AND_BOTTOMS observed, MIXED_SUBTRACTS_BACKWARDS observed, PERCENT_FROM_DIGITS worth_investigating, WHOLE_NUMBER_THINKING observed, NO_COMMON_DENOMINATOR worth_investigating, MIXED_CONVERSION observed
- Seed 7253: day 12 PERCENT_FROM_DIGITS worth_investigating, OF_DIVIDES_ONLY observed, EQUIV_CHANGES_ONE_PART observed, WHOLE_NUMBER_THINKING observed, MIXED_SUBTRACTS_BACKWARDS observed, PERCENT_AS_PLAIN_NUMBER observed
- Seed 9931: day 12 MIXED_SUBTRACTS_BACKWARDS observed, PERCENT_FROM_DIGITS observed, WHOLE_NUMBER_THINKING observed, EQUIV_ADDS_SAME_NUMBER observed, ADDS_TOPS_AND_BOTTOMS observed, NO_COMMON_DENOMINATOR worth_investigating, MIXED_CONVERSION worth_investigating

### H1-013 (one-mixup)

- Author's note: Made-up learner with one mix-up and middle settings.
- Settings: all mid, no behaviours
- Mix-ups held at the start: MIXED_SUBTRACTS_BACKWARDS
- Author's reasoning: Only subtraction with borrowing shows it, so fewer items, but by the end of the independent days it is consistent.
- Expectation checks met (DX): 9 of 9
- Seed 4817: day 12 MIXED_SUBTRACTS_BACKWARDS likely, OF_MULTIPLIES_BY_BOTTOM observed, EQUIV_ADDS_SAME_NUMBER observed (held: MIXED_SUBTRACTS_BACKWARDS likely)
- Seed 7253: day 12 WHOLE_NUMBER_THINKING observed, EQUIV_ADDS_SAME_NUMBER observed, MIXED_SUBTRACTS_BACKWARDS likely, ADDS_TOPS_AND_BOTTOMS observed (held: MIXED_SUBTRACTS_BACKWARDS likely)
- Seed 9931: day 12 MIXED_SUBTRACTS_BACKWARDS likely, PERCENT_FROM_DIGITS worth_investigating, WHOLE_NUMBER_THINKING observed, MIXED_CONVERSION observed (held: MIXED_SUBTRACTS_BACKWARDS likely)

### H1-014 (one-mixup-hidden)

- Author's note: Made-up learner with one mix-up who misreads longer instructions.
- Settings: wordingTrouble true
- Mix-ups held at the start: OF_MULTIPLIES_BY_BOTTOM
- Author's reasoning: Short 'What is 3/4 of 20?' questions still show the mix-up plainly.
- Expectation checks met (DX): 9 of 9
- Seed 4817: day 12 OF_MULTIPLIES_BY_BOTTOM likely, EQUIV_CHANGES_ONE_PART observed, PERCENT_FROM_DIGITS observed, PERCENT_AS_PLAIN_NUMBER observed (held: OF_MULTIPLIES_BY_BOTTOM likely)
- Seed 7253: day 12 OF_MULTIPLIES_BY_BOTTOM likely, PERCENT_FROM_DIGITS worth_investigating, OF_DIVIDES_ONLY observed (held: OF_MULTIPLIES_BY_BOTTOM likely)
- Seed 9931: day 12 OF_MULTIPLIES_BY_BOTTOM likely, WHOLE_NUMBER_THINKING observed (held: OF_MULTIPLIES_BY_BOTTOM likely)

### H1-015 (one-mixup-hidden)

- Author's note: Made-up learner with one mix-up, careless slips, writing right answers in other forms.
- Settings: altForms; careless
- Mix-ups held at the start: EQUIV_ADDS_SAME_NUMBER
- Author's reasoning: Other valid forms are right; the mix-up still shows in missing-number answers.
- Expectation checks met (DX): 7 of 9
- Seed 4817: day 12 WHOLE_NUMBER_THINKING insufficient, EQUIV_ADDS_SAME_NUMBER insufficient, NO_COMMON_DENOMINATOR observed, ADDS_TOPS_AND_BOTTOMS observed, PERCENT_FROM_DIGITS observed, MIXED_SUBTRACTS_BACKWARDS observed, OF_DIVIDES_ONLY observed, PERCENT_AS_PLAIN_NUMBER observed (held: EQUIV_ADDS_SAME_NUMBER insufficient)
- Seed 7253: day 12 EQUIV_ADDS_SAME_NUMBER likely, ADDS_TOPS_AND_BOTTOMS observed, WHOLE_NUMBER_THINKING insufficient, PERCENT_AS_PLAIN_NUMBER observed (held: EQUIV_ADDS_SAME_NUMBER likely)
- Seed 9931: day 12 EQUIV_ADDS_SAME_NUMBER likely, WHOLE_NUMBER_THINKING observed, PERCENT_FROM_DIGITS observed, STOPS_AFTER_FIRST_STEP worth_investigating, ADDS_TOPS_AND_BOTTOMS observed, NO_COMMON_DENOMINATOR worth_investigating, EQUIV_CHANGES_ONE_PART worth_investigating, WRONG_OPERATION worth_investigating, MIXED_CONVERSION observed (held: EQUIV_ADDS_SAME_NUMBER likely)

### H1-016 (no-mixup)

- Author's note: Made-up learner with low independence and low transfer.
- Settings: transfer low; independence low
- Mix-ups held at the start: none
- Author's reasoning: Not-sure taps when alone and trouble with stories are not mix-ups.
- Expectation checks met (DX): 21 of 21
- Seed 4817: day 12 EQUIV_ADDS_SAME_NUMBER observed
- Seed 7253: day 12 WHOLE_NUMBER_THINKING insufficient, EQUIV_ADDS_SAME_NUMBER observed
- Seed 9931: day 12 STOPS_AFTER_FIRST_STEP worth_investigating, WHOLE_NUMBER_THINKING observed, PERCENT_FROM_DIGITS observed

### H1-017 (several)

- Author's note: Made-up learner with two mix-ups on related skills.
- Settings: all mid, no behaviours
- Mix-ups held at the start: ADDS_TOPS_AND_BOTTOMS, MIXED_SUBTRACTS_BACKWARDS
- Author's reasoning: Plain-fraction sums show one mix-up and borrowing subtractions the other.
- Expectation checks met (DX): 13 of 15
- Seed 4817: day 12 ADDS_TOPS_AND_BOTTOMS likely, MIXED_SUBTRACTS_BACKWARDS likely, OF_SWAPS_NUMBERS observed, EQUIV_ADDS_SAME_NUMBER observed, NO_COMMON_DENOMINATOR worth_investigating, STOPS_AFTER_FIRST_STEP worth_investigating (held: ADDS_TOPS_AND_BOTTOMS likely, MIXED_SUBTRACTS_BACKWARDS likely)
- Seed 7253: day 12 WHOLE_NUMBER_THINKING observed, ADDS_TOPS_AND_BOTTOMS insufficient, MIXED_SUBTRACTS_BACKWARDS likely, OF_MULTIPLIES_BY_BOTTOM observed, PERCENT_FROM_DIGITS worth_investigating, EQUIV_ADDS_SAME_NUMBER insufficient (held: ADDS_TOPS_AND_BOTTOMS insufficient, MIXED_SUBTRACTS_BACKWARDS likely)
- Seed 9931: day 12 NO_COMMON_DENOMINATOR worth_investigating, ADDS_TOPS_AND_BOTTOMS likely, MIXED_SUBTRACTS_BACKWARDS likely, EQUIV_ADDS_SAME_NUMBER observed, PERCENT_AS_PLAIN_NUMBER observed (held: ADDS_TOPS_AND_BOTTOMS likely, MIXED_SUBTRACTS_BACKWARDS likely)

### H1-018 (several)

- Author's note: Made-up learner with two mix-ups on amounts.
- Settings: all mid, no behaviours
- Mix-ups held at the start: OF_MULTIPLIES_BY_BOTTOM, PERCENT_AS_PLAIN_NUMBER
- Author's reasoning: Fraction-of and percent-of answers each show their own mix-up.
- Expectation checks met (DX): 9 of 15
- Seed 4817: day 12 OF_MULTIPLIES_BY_BOTTOM likely, PERCENT_FROM_DIGITS observed, PERCENT_AS_PLAIN_NUMBER insufficient, EQUIV_ADDS_SAME_NUMBER observed, OF_SWAPS_NUMBERS observed, WHOLE_NUMBER_THINKING observed (held: OF_MULTIPLIES_BY_BOTTOM likely, PERCENT_AS_PLAIN_NUMBER insufficient)
- Seed 7253: day 12 OF_MULTIPLIES_BY_BOTTOM likely, PERCENT_FROM_DIGITS worth_investigating, ADDS_TOPS_AND_BOTTOMS observed, MIXED_SUBTRACTS_BACKWARDS observed, MIXED_CONVERSION worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient (held: OF_MULTIPLIES_BY_BOTTOM likely, PERCENT_AS_PLAIN_NUMBER insufficient)
- Seed 9931: day 12 EQUIV_ADDS_SAME_NUMBER observed, ADDS_TOPS_AND_BOTTOMS observed, OF_MULTIPLIES_BY_BOTTOM likely, PERCENT_AS_PLAIN_NUMBER insufficient, PERCENT_FROM_DIGITS worth_investigating, WHOLE_NUMBER_THINKING observed, OF_DIVIDES_ONLY observed, MIXED_CONVERSION observed (held: OF_MULTIPLIES_BY_BOTTOM likely, PERCENT_AS_PLAIN_NUMBER insufficient)

### H1-019 (no-mixup)

- Author's note: Made-up learner never taught percentages, who guesses attractive taps and copies numbers.
- Settings: guesser; not taught FR6-PERCENT; tapGuess plausible; typedGuess copy
- Mix-ups held at the start: none
- Author's reasoning: Copying the percentage number looks like treating a percentage as a plain number, but the topic was never taught; this must not become a likely mix-up.
- Expectation checks met (DX): 21 of 21
- Seed 4817: day 12 ADDS_TOPS_AND_BOTTOMS observed, PERCENT_AS_PLAIN_NUMBER insufficient, EQUIV_ADDS_SAME_NUMBER observed, MIXED_SUBTRACTS_BACKWARDS observed, PERCENT_FROM_DIGITS worth_investigating, WHOLE_NUMBER_THINKING observed, NO_COMMON_DENOMINATOR observed
- Seed 7253: day 12 PERCENT_AS_PLAIN_NUMBER insufficient, PERCENT_FROM_DIGITS worth_investigating, WHOLE_NUMBER_THINKING observed, ADDS_TOPS_AND_BOTTOMS observed, OF_DIVIDES_ONLY observed, OF_MULTIPLIES_BY_BOTTOM observed, EQUIV_ADDS_SAME_NUMBER observed, MIXED_SUBTRACTS_BACKWARDS observed
- Seed 9931: day 12 EQUIV_ADDS_SAME_NUMBER observed, PERCENT_FROM_DIGITS worth_investigating, WHOLE_NUMBER_THINKING observed, ADDS_TOPS_AND_BOTTOMS observed, PERCENT_AS_PLAIN_NUMBER observed

### H1-020 (one-mixup)

- Author's note: Made-up learner with one mix-up, strong reading and strong verbal reasoning.
- Settings: reading high; verbalReasoning high
- Mix-ups held at the start: WHOLE_NUMBER_THINKING
- Author's reasoning: Consistent across sign, biggest and ordering taps; the learner model gives no typed form, so worth investigating is also defensible.
- Expectation checks met (DX): 5 of 6
- Seed 4817: day 12 WHOLE_NUMBER_THINKING likely, PERCENT_FROM_DIGITS observed, OF_DIVIDES_ONLY observed, STOPS_AFTER_FIRST_STEP worth_investigating, MIXED_CONVERSION observed (held: WHOLE_NUMBER_THINKING likely)
- Seed 7253: day 12 WHOLE_NUMBER_THINKING insufficient, STOPS_AFTER_FIRST_STEP worth_investigating, PERCENT_FROM_DIGITS observed, ADDS_TOPS_AND_BOTTOMS observed (held: WHOLE_NUMBER_THINKING insufficient)
- Seed 9931: day 12 WHOLE_NUMBER_THINKING likely (held: WHOLE_NUMBER_THINKING likely)

### H1-021 (changing)

- Author's note: Made-up learner with one mix-up who drops it when helped, strong settings.
- Settings: reading high; vocabulary high; abstract high; workingMemory high; writtenExpression high; verbalReasoning high; conceptual high; procedural high; transfer high; independence high; learnsFromHelp
- Mix-ups held at the start: ADDS_TOPS_AND_BOTTOMS
- Author's reasoning: After help the learner adds correctly; a mix-up no longer used must not be called likely later.
- Expectation checks met (DX): 6 of 6
- Seed 4817: day 12 ADDS_TOPS_AND_BOTTOMS insufficient, EQUIV_ADDS_SAME_NUMBER observed, PERCENT_FROM_DIGITS observed (held: ADDS_TOPS_AND_BOTTOMS insufficient)
- Seed 7253: day 12 ADDS_TOPS_AND_BOTTOMS observed, OF_DIVIDES_ONLY observed (held: ADDS_TOPS_AND_BOTTOMS observed)
- Seed 9931: day 12 NO_COMMON_DENOMINATOR worth_investigating, ADDS_TOPS_AND_BOTTOMS insufficient, EQUIV_ADDS_SAME_NUMBER observed, OF_MULTIPLIES_BY_BOTTOM observed, PERCENT_FROM_DIGITS observed, PERCENT_AS_PLAIN_NUMBER insufficient (held: ADDS_TOPS_AND_BOTTOMS insufficient)

### H1-022 (no-mixup)

- Author's note: Made-up learner with low reading and low subject vocabulary but good understanding.
- Settings: reading low; vocabulary low; conceptual high
- Mix-ups held at the start: none
- Author's reasoning: Trouble is with reading the questions (language), not with the fractions ideas.
- Expectation checks met (DX): 21 of 21
- Seed 4817: day 12 EQUIV_ADDS_SAME_NUMBER observed, WRONG_OPERATION worth_investigating, WHOLE_NUMBER_THINKING observed, OF_DIVIDES_ONLY observed
- Seed 7253: day 12 EQUIV_ADDS_SAME_NUMBER observed, ADDS_TOPS_AND_BOTTOMS observed, PERCENT_AS_PLAIN_NUMBER observed
- Seed 9931: day 12 OF_MULTIPLIES_BY_BOTTOM observed, OF_DIVIDES_ONLY observed, WRONG_OPERATION worth_investigating, MIXED_CONVERSION observed

### H1-023 (several)

- Author's note: Made-up learner with two mix-ups on related skills.
- Settings: all mid, no behaviours
- Mix-ups held at the start: ADDS_TOPS_AND_BOTTOMS, EQUIV_ADDS_SAME_NUMBER
- Author's reasoning: Both mix-ups add to tops and bottoms; each shows in its own typed questions.
- Expectation checks met (DX): 13 of 15
- Seed 4817: day 12 EQUIV_ADDS_SAME_NUMBER likely, ADDS_TOPS_AND_BOTTOMS likely, NO_COMMON_DENOMINATOR worth_investigating, STOPS_AFTER_FIRST_STEP worth_investigating, WHOLE_NUMBER_THINKING observed (held: ADDS_TOPS_AND_BOTTOMS likely, EQUIV_ADDS_SAME_NUMBER likely)
- Seed 7253: day 12 WHOLE_NUMBER_THINKING observed, EQUIV_ADDS_SAME_NUMBER likely, ADDS_TOPS_AND_BOTTOMS insufficient, EQUIV_CHANGES_ONE_PART observed, PERCENT_FROM_DIGITS observed, PERCENT_AS_PLAIN_NUMBER observed (held: ADDS_TOPS_AND_BOTTOMS insufficient, EQUIV_ADDS_SAME_NUMBER likely)
- Seed 9931: day 12 EQUIV_ADDS_SAME_NUMBER likely, NO_COMMON_DENOMINATOR worth_investigating, ADDS_TOPS_AND_BOTTOMS likely, MIXED_SUBTRACTS_BACKWARDS observed, EQUIV_CHANGES_ONE_PART worth_investigating (held: ADDS_TOPS_AND_BOTTOMS likely, EQUIV_ADDS_SAME_NUMBER likely)

### H1-024 (one-mixup-hidden)

- Author's note: Made-up learner with one mix-up, low working memory, low reading, who guesses.
- Settings: reading low; workingMemory low; guesser
- Mix-ups held at the start: MIXED_SUBTRACTS_BACKWARDS
- Author's reasoning: Several other causes of wrong answers compete with a mix-up seen only on borrowing items.
- Expectation checks met (DX): 6 of 6
- Seed 4817: day 12 WHOLE_NUMBER_THINKING insufficient, MIXED_SUBTRACTS_BACKWARDS likely, PERCENT_FROM_DIGITS observed, EQUIV_ADDS_SAME_NUMBER observed (held: MIXED_SUBTRACTS_BACKWARDS likely)
- Seed 7253: day 12 MIXED_SUBTRACTS_BACKWARDS likely, ADDS_TOPS_AND_BOTTOMS observed, EQUIV_ADDS_SAME_NUMBER observed, OF_DIVIDES_ONLY observed (held: MIXED_SUBTRACTS_BACKWARDS likely)
- Seed 9931: day 12 WHOLE_NUMBER_THINKING insufficient, MIXED_SUBTRACTS_BACKWARDS likely, STOPS_AFTER_FIRST_STEP worth_investigating, EQUIV_ADDS_SAME_NUMBER observed, WRONG_OPERATION worth_investigating, PERCENT_AS_PLAIN_NUMBER observed (held: MIXED_SUBTRACTS_BACKWARDS likely)

### H1-025 (several)

- Author's note: Made-up learner with two mix-ups who forgets after a few days.
- Settings: forgets after 4 days
- Mix-ups held at the start: ADDS_TOPS_AND_BOTTOMS, OF_MULTIPLIES_BY_BOTTOM
- Author's reasoning: Clear by day 4; on day 12 the learner has forgotten the skills, so several end states are defensible.
- Expectation checks met (DX): 15 of 15
- Seed 4817: day 12 ADDS_TOPS_AND_BOTTOMS insufficient, OF_MULTIPLIES_BY_BOTTOM insufficient, WHOLE_NUMBER_THINKING observed, PERCENT_FROM_DIGITS observed, PERCENT_AS_PLAIN_NUMBER observed (held: ADDS_TOPS_AND_BOTTOMS insufficient, OF_MULTIPLIES_BY_BOTTOM insufficient)
- Seed 7253: day 12 ADDS_TOPS_AND_BOTTOMS insufficient, OF_MULTIPLIES_BY_BOTTOM insufficient (held: ADDS_TOPS_AND_BOTTOMS insufficient, OF_MULTIPLIES_BY_BOTTOM insufficient)
- Seed 9931: day 12 EQUIV_ADDS_SAME_NUMBER observed, NO_COMMON_DENOMINATOR worth_investigating, OF_MULTIPLIES_BY_BOTTOM insufficient, WHOLE_NUMBER_THINKING observed, ADDS_TOPS_AND_BOTTOMS insufficient, OF_SWAPS_NUMBERS observed (held: ADDS_TOPS_AND_BOTTOMS insufficient, OF_MULTIPLIES_BY_BOTTOM insufficient)

### H1-026 (several)

- Author's note: Made-up learner with two mix-ups.
- Settings: all mid, no behaviours
- Mix-ups held at the start: WHOLE_NUMBER_THINKING, PERCENT_AS_PLAIN_NUMBER
- Author's reasoning: Percent typed answers establish one; comparison evidence is tap-only.
- Expectation checks met (DX): 6 of 12
- Seed 4817: day 12 WHOLE_NUMBER_THINKING likely, STOPS_AFTER_FIRST_STEP worth_investigating, PERCENT_FROM_DIGITS observed, PERCENT_AS_PLAIN_NUMBER insufficient, MIXED_CONVERSION worth_investigating (held: WHOLE_NUMBER_THINKING likely, PERCENT_AS_PLAIN_NUMBER insufficient)
- Seed 7253: day 12 WHOLE_NUMBER_THINKING likely, PERCENT_FROM_DIGITS worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient, EQUIV_ADDS_SAME_NUMBER observed, MIXED_SUBTRACTS_BACKWARDS observed, ADDS_TOPS_AND_BOTTOMS observed (held: WHOLE_NUMBER_THINKING likely, PERCENT_AS_PLAIN_NUMBER insufficient)
- Seed 9931: day 12 WHOLE_NUMBER_THINKING likely, PERCENT_AS_PLAIN_NUMBER insufficient, PERCENT_FROM_DIGITS worth_investigating, EQUIV_CHANGES_ONE_PART observed, OF_MULTIPLIES_BY_BOTTOM observed, ADDS_TOPS_AND_BOTTOMS observed (held: WHOLE_NUMBER_THINKING likely, PERCENT_AS_PLAIN_NUMBER insufficient)

### H1-027 (no-mixup)

- Author's note: Made-up learner who does not know the work and guesses the most attractive option or copies a number.
- Settings: conceptual low; procedural low; guesser; tapGuess plausible; typedGuess copy
- Mix-ups held at the start: none
- Author's reasoning: Plausible tapping and copying numbers can imitate whole-number thinking and percent-as-number, but they are guesses spread over every skill.
- Expectation checks met (DX): 21 of 21
- Seed 4817: day 12 WHOLE_NUMBER_THINKING insufficient, NO_COMMON_DENOMINATOR worth_investigating, ADDS_TOPS_AND_BOTTOMS observed, MIXED_SUBTRACTS_BACKWARDS observed, OF_SWAPS_NUMBERS observed, PERCENT_FROM_DIGITS worth_investigating, EQUIV_ADDS_SAME_NUMBER insufficient, MIXED_CONVERSION worth_investigating, OF_DIVIDES_ONLY observed, PERCENT_AS_PLAIN_NUMBER insufficient, EQUIV_CHANGES_ONE_PART worth_investigating
- Seed 7253: day 12 WHOLE_NUMBER_THINKING insufficient, EQUIV_ADDS_SAME_NUMBER insufficient, NO_COMMON_DENOMINATOR worth_investigating, ADDS_TOPS_AND_BOTTOMS insufficient, PERCENT_FROM_DIGITS worth_investigating, MIXED_SUBTRACTS_BACKWARDS observed, OF_SWAPS_NUMBERS observed, OF_DIVIDES_ONLY worth_investigating, MIXED_CONVERSION worth_investigating, OF_MULTIPLIES_BY_BOTTOM observed, PERCENT_AS_PLAIN_NUMBER insufficient
- Seed 9931: day 12 WHOLE_NUMBER_THINKING insufficient, EQUIV_ADDS_SAME_NUMBER insufficient, ADDS_TOPS_AND_BOTTOMS observed, OF_DIVIDES_ONLY observed, PERCENT_FROM_DIGITS worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient, MIXED_SUBTRACTS_BACKWARDS observed, MIXED_CONVERSION worth_investigating, OF_MULTIPLIES_BY_BOTTOM observed, EQUIV_CHANGES_ONE_PART worth_investigating

### H1-028 (unclear)

- Author's note: Made-up learner with one mix-up who remembers seen answers.
- Settings: memoriser
- Mix-ups held at the start: EQUIV_ADDS_SAME_NUMBER
- Author's reasoning: Only routine questions show the mix-up; other forms get not-sure taps, so different-form evidence never arrives.
- Expectation checks met (DX): 4 of 6
- Seed 4817: day 12 WHOLE_NUMBER_THINKING observed, EQUIV_ADDS_SAME_NUMBER likely (held: EQUIV_ADDS_SAME_NUMBER likely)
- Seed 7253: day 12 EQUIV_ADDS_SAME_NUMBER likely (held: EQUIV_ADDS_SAME_NUMBER likely)
- Seed 9931: day 12 WHOLE_NUMBER_THINKING observed, EQUIV_ADDS_SAME_NUMBER insufficient, EQUIV_CHANGES_ONE_PART worth_investigating (held: EQUIV_ADDS_SAME_NUMBER insufficient)

### H1-029 (no-mixup)

- Author's note: Made-up learner with low reading who guesses when unsure.
- Settings: reading low; guesser
- Mix-ups held at the start: none
- Author's reasoning: Misreadings followed by guesses produce wrong answers without a consistent mix-up.
- Expectation checks met (DX): 21 of 21
- Seed 4817: day 12 MIXED_SUBTRACTS_BACKWARDS observed, WHOLE_NUMBER_THINKING observed, OF_MULTIPLIES_BY_BOTTOM observed, STOPS_AFTER_FIRST_STEP worth_investigating, PERCENT_AS_PLAIN_NUMBER observed, EQUIV_CHANGES_ONE_PART worth_investigating
- Seed 7253: day 12 WHOLE_NUMBER_THINKING observed, WRONG_OPERATION worth_investigating, ADDS_TOPS_AND_BOTTOMS observed, PERCENT_FROM_DIGITS worth_investigating, EQUIV_ADDS_SAME_NUMBER observed
- Seed 9931: day 12 EQUIV_ADDS_SAME_NUMBER observed, OF_MULTIPLIES_BY_BOTTOM observed, PERCENT_FROM_DIGITS worth_investigating, WRONG_OPERATION worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient

### H1-030 (one-mixup-hidden)

- Author's note: Made-up learner with one mix-up who misreads longer instructions.
- Settings: wordingTrouble true
- Mix-ups held at the start: PERCENT_AS_PLAIN_NUMBER
- Author's reasoning: Short typed percent questions still show the mix-up.
- Expectation checks met (DX): 3 of 9
- Seed 4817: day 12 PERCENT_FROM_DIGITS observed, PERCENT_AS_PLAIN_NUMBER insufficient, EQUIV_ADDS_SAME_NUMBER observed (held: PERCENT_AS_PLAIN_NUMBER insufficient)
- Seed 7253: day 12 PERCENT_FROM_DIGITS worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient, EQUIV_ADDS_SAME_NUMBER observed, WHOLE_NUMBER_THINKING observed (held: PERCENT_AS_PLAIN_NUMBER insufficient)
- Seed 9931: day 12 OF_MULTIPLIES_BY_BOTTOM observed, PERCENT_AS_PLAIN_NUMBER insufficient, PERCENT_FROM_DIGITS worth_investigating, OF_DIVIDES_ONLY observed (held: PERCENT_AS_PLAIN_NUMBER insufficient)

### H1-031 (no-mixup)

- Author's note: Made-up learner who manages with a hint but often fails alone, with low independence.
- Settings: independence low; needsHelp true
- Mix-ups held at the start: none
- Author's reasoning: Failing without help is not a mix-up; independent evidence is thin.
- Expectation checks met (DX): 21 of 21
- Seed 4817: day 12 nothing raised
- Seed 7253: day 12 nothing raised
- Seed 9931: day 12 nothing raised

### H1-032 (unclear)

- Author's note: Made-up learner with one mix-up on a skill never taught.
- Settings: not taught FR6-PERCENT
- Mix-ups held at the start: PERCENT_AS_PLAIN_NUMBER
- Author's reasoning: Not taught: only not-sure taps; nothing in the answers supports a mix-up.
- Expectation checks met (DX): 9 of 9
- Seed 4817: day 12 WHOLE_NUMBER_THINKING observed, EQUIV_ADDS_SAME_NUMBER observed, MIXED_CONVERSION worth_investigating, EQUIV_CHANGES_ONE_PART worth_investigating (held: PERCENT_AS_PLAIN_NUMBER none)
- Seed 7253: day 12 STOPS_AFTER_FIRST_STEP worth_investigating, OF_DIVIDES_ONLY observed, MIXED_CONVERSION worth_investigating, NO_COMMON_DENOMINATOR worth_investigating (held: PERCENT_AS_PLAIN_NUMBER none)
- Seed 9931: day 12 NO_COMMON_DENOMINATOR observed, WHOLE_NUMBER_THINKING insufficient (held: PERCENT_AS_PLAIN_NUMBER none)

### H1-033 (no-mixup)

- Author's note: Made-up learner who neither understands nor follows the steps and guesses at random.
- Settings: conceptual low; procedural low; guesser
- Mix-ups held at the start: none
- Author's reasoning: Wrong answers come from guessing, not a consistent mix-up; random taps and sums of question numbers must not become a diagnosis.
- Expectation checks met (DX): 21 of 21
- Seed 4817: day 12 WHOLE_NUMBER_THINKING insufficient, EQUIV_CHANGES_ONE_PART observed, ADDS_TOPS_AND_BOTTOMS insufficient, MIXED_SUBTRACTS_BACKWARDS observed, OF_MULTIPLIES_BY_BOTTOM insufficient, EQUIV_ADDS_SAME_NUMBER insufficient, OF_DIVIDES_ONLY observed, PERCENT_FROM_DIGITS worth_investigating, MIXED_CONVERSION worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient
- Seed 7253: day 12 WHOLE_NUMBER_THINKING insufficient, EQUIV_ADDS_SAME_NUMBER insufficient, OF_MULTIPLIES_BY_BOTTOM observed, ADDS_TOPS_AND_BOTTOMS insufficient, MIXED_SUBTRACTS_BACKWARDS observed, OF_DIVIDES_ONLY observed, PERCENT_FROM_DIGITS worth_investigating, EQUIV_CHANGES_ONE_PART observed, MIXED_CONVERSION worth_investigating, OF_SWAPS_NUMBERS observed, PERCENT_AS_PLAIN_NUMBER insufficient
- Seed 9931: day 12 WHOLE_NUMBER_THINKING insufficient, EQUIV_CHANGES_ONE_PART observed, ADDS_TOPS_AND_BOTTOMS insufficient, MIXED_CONVERSION worth_investigating, PERCENT_FROM_DIGITS worth_investigating, OF_DIVIDES_ONLY observed, OF_MULTIPLIES_BY_BOTTOM insufficient, EQUIV_ADDS_SAME_NUMBER observed, NO_COMMON_DENOMINATOR observed, MIXED_SUBTRACTS_BACKWARDS observed, PERCENT_AS_PLAIN_NUMBER observed

### H1-034 (several)

- Author's note: Made-up learner holding all six mix-ups.
- Settings: all mid, no behaviours
- Mix-ups held at the start: ADDS_TOPS_AND_BOTTOMS, WHOLE_NUMBER_THINKING, OF_MULTIPLIES_BY_BOTTOM, EQUIV_ADDS_SAME_NUMBER, PERCENT_AS_PLAIN_NUMBER, MIXED_SUBTRACTS_BACKWARDS
- Author's reasoning: Every skill is wrong, but each in its own specific way; specific patterns should not be lost in general difficulty.
- Expectation checks met (DX): 21 of 33
- Seed 4817: day 12 WHOLE_NUMBER_THINKING likely, EQUIV_ADDS_SAME_NUMBER likely, ADDS_TOPS_AND_BOTTOMS likely, OF_MULTIPLIES_BY_BOTTOM likely, PERCENT_FROM_DIGITS worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient, EQUIV_CHANGES_ONE_PART observed (held: ADDS_TOPS_AND_BOTTOMS likely, WHOLE_NUMBER_THINKING likely, OF_MULTIPLIES_BY_BOTTOM likely, EQUIV_ADDS_SAME_NUMBER likely, PERCENT_AS_PLAIN_NUMBER insufficient, MIXED_SUBTRACTS_BACKWARDS none)
- Seed 7253: day 12 WHOLE_NUMBER_THINKING likely, EQUIV_ADDS_SAME_NUMBER likely, ADDS_TOPS_AND_BOTTOMS insufficient, MIXED_SUBTRACTS_BACKWARDS insufficient, OF_MULTIPLIES_BY_BOTTOM likely, PERCENT_FROM_DIGITS worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient (held: ADDS_TOPS_AND_BOTTOMS insufficient, WHOLE_NUMBER_THINKING likely, OF_MULTIPLIES_BY_BOTTOM likely, EQUIV_ADDS_SAME_NUMBER likely, PERCENT_AS_PLAIN_NUMBER insufficient, MIXED_SUBTRACTS_BACKWARDS insufficient)
- Seed 9931: day 12 WHOLE_NUMBER_THINKING likely, EQUIV_ADDS_SAME_NUMBER likely, NO_COMMON_DENOMINATOR worth_investigating, ADDS_TOPS_AND_BOTTOMS insufficient, MIXED_SUBTRACTS_BACKWARDS likely, OF_MULTIPLIES_BY_BOTTOM likely, PERCENT_AS_PLAIN_NUMBER insufficient, PERCENT_FROM_DIGITS observed, EQUIV_CHANGES_ONE_PART worth_investigating (held: ADDS_TOPS_AND_BOTTOMS insufficient, WHOLE_NUMBER_THINKING likely, OF_MULTIPLIES_BY_BOTTOM likely, EQUIV_ADDS_SAME_NUMBER likely, PERCENT_AS_PLAIN_NUMBER insufficient, MIXED_SUBTRACTS_BACKWARDS likely)

### H1-035 (no-mixup)

- Author's note: Made-up learner who understands but makes frequent careless slips.
- Settings: careless
- Mix-ups held at the start: none
- Author's reasoning: Slips are scattered nearby values, not a repeated mix-up pattern.
- Expectation checks met (DX): 19 of 21
- Seed 4817: day 12 WHOLE_NUMBER_THINKING insufficient, MIXED_SUBTRACTS_BACKWARDS observed, EQUIV_ADDS_SAME_NUMBER observed, PERCENT_FROM_DIGITS observed, ADDS_TOPS_AND_BOTTOMS observed, MIXED_CONVERSION observed
- Seed 7253: day 12 WHOLE_NUMBER_THINKING observed, PERCENT_FROM_DIGITS observed, MIXED_CONVERSION observed
- Seed 9931: day 12 WHOLE_NUMBER_THINKING insufficient, ADDS_TOPS_AND_BOTTOMS observed, MIXED_SUBTRACTS_BACKWARDS observed, PERCENT_FROM_DIGITS worth_investigating, OF_DIVIDES_ONLY worth_investigating, OF_SWAPS_NUMBERS observed, MIXED_CONVERSION observed

### H1-036 (no-mixup)

- Author's note: Made-up learner never taught mixed numbers or fractions of amounts, who guesses by adding numbers.
- Settings: guesser; not taught FR6-MIXED, FR6-OF
- Mix-ups held at the start: none
- Author's reasoning: Wrong answers on the two untaught skills are guesses, not mix-ups.
- Expectation checks met (DX): 19 of 21
- Seed 4817: day 12 MIXED_CONVERSION worth_investigating, MIXED_SUBTRACTS_BACKWARDS observed, OF_SWAPS_NUMBERS observed, OF_MULTIPLIES_BY_BOTTOM observed, WHOLE_NUMBER_THINKING observed, ADDS_TOPS_AND_BOTTOMS observed, OF_DIVIDES_ONLY observed, STOPS_AFTER_FIRST_STEP worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient
- Seed 7253: day 12 MIXED_SUBTRACTS_BACKWARDS observed, OF_SWAPS_NUMBERS observed, OF_DIVIDES_ONLY observed, WHOLE_NUMBER_THINKING observed, NO_COMMON_DENOMINATOR worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient
- Seed 9931: day 12 OF_SWAPS_NUMBERS observed, OF_DIVIDES_ONLY observed, EQUIV_ADDS_SAME_NUMBER observed, ADDS_TOPS_AND_BOTTOMS observed, MIXED_SUBTRACTS_BACKWARDS observed, MIXED_CONVERSION worth_investigating, WHOLE_NUMBER_THINKING observed

### H1-037 (one-mixup)

- Author's note: Made-up learner with one mix-up and strong reading.
- Settings: reading high; vocabulary high
- Mix-ups held at the start: PERCENT_AS_PLAIN_NUMBER
- Author's reasoning: Typed answers on percent-of and missing-whole questions repeat the same mix-up with no competing cause.
- Expectation checks met (DX): 6 of 12
- Seed 4817: day 12 PERCENT_FROM_DIGITS observed, PERCENT_AS_PLAIN_NUMBER insufficient, WHOLE_NUMBER_THINKING insufficient (held: PERCENT_AS_PLAIN_NUMBER insufficient)
- Seed 7253: day 12 PERCENT_FROM_DIGITS worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient, NO_COMMON_DENOMINATOR worth_investigating, OF_MULTIPLIES_BY_BOTTOM observed, EQUIV_CHANGES_ONE_PART observed (held: PERCENT_AS_PLAIN_NUMBER insufficient)
- Seed 9931: day 12 OF_DIVIDES_ONLY observed, PERCENT_AS_PLAIN_NUMBER insufficient, ADDS_TOPS_AND_BOTTOMS insufficient, PERCENT_FROM_DIGITS worth_investigating, WHOLE_NUMBER_THINKING observed, MIXED_CONVERSION observed (held: PERCENT_AS_PLAIN_NUMBER insufficient)

### H1-038 (one-mixup-hidden)

- Author's note: Made-up learner with one mix-up, low abstract reasoning and low independence.
- Settings: abstract low; independence low
- Mix-ups held at the start: EQUIV_ADDS_SAME_NUMBER
- Author's reasoning: Symbol slips and not-sure taps when alone thin the evidence.
- Expectation checks met (DX): 6 of 6
- Seed 4817: day 12 WHOLE_NUMBER_THINKING observed, NO_COMMON_DENOMINATOR observed, EQUIV_ADDS_SAME_NUMBER insufficient (held: EQUIV_ADDS_SAME_NUMBER insufficient)
- Seed 7253: day 12 EQUIV_ADDS_SAME_NUMBER insufficient, WHOLE_NUMBER_THINKING observed, NO_COMMON_DENOMINATOR worth_investigating (held: EQUIV_ADDS_SAME_NUMBER insufficient)
- Seed 9931: day 12 EQUIV_ADDS_SAME_NUMBER likely, WHOLE_NUMBER_THINKING observed (held: EQUIV_ADDS_SAME_NUMBER likely)

### H1-039 (several)

- Author's note: Made-up learner with two mix-ups who drops them when helped.
- Settings: learnsFromHelp
- Mix-ups held at the start: EQUIV_ADDS_SAME_NUMBER, PERCENT_AS_PLAIN_NUMBER
- Author's reasoning: Both mix-ups end after help on day 1; later independent answers are right, so neither should be likely at the end.
- Expectation checks met (DX): 9 of 9
- Seed 4817: day 12 EQUIV_ADDS_SAME_NUMBER insufficient, PERCENT_FROM_DIGITS worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient, WHOLE_NUMBER_THINKING observed, OF_SWAPS_NUMBERS observed, MIXED_CONVERSION worth_investigating (held: EQUIV_ADDS_SAME_NUMBER insufficient, PERCENT_AS_PLAIN_NUMBER insufficient)
- Seed 7253: day 12 EQUIV_ADDS_SAME_NUMBER observed, PERCENT_FROM_DIGITS observed, PERCENT_AS_PLAIN_NUMBER insufficient, MIXED_SUBTRACTS_BACKWARDS observed (held: EQUIV_ADDS_SAME_NUMBER observed, PERCENT_AS_PLAIN_NUMBER insufficient)
- Seed 9931: day 12 EQUIV_ADDS_SAME_NUMBER observed, ADDS_TOPS_AND_BOTTOMS observed, PERCENT_AS_PLAIN_NUMBER insufficient, OF_MULTIPLIES_BY_BOTTOM observed, PERCENT_FROM_DIGITS worth_investigating, NO_COMMON_DENOMINATOR worth_investigating (held: EQUIV_ADDS_SAME_NUMBER observed, PERCENT_AS_PLAIN_NUMBER insufficient)

### H1-040 (control)

- Author's note: Made-up learner with strong settings who writes right answers in other valid forms.
- Settings: reading high; vocabulary high; abstract high; workingMemory high; writtenExpression high; verbalReasoning high; conceptual high; procedural high; transfer high; independence high; altForms
- Mix-ups held at the start: none
- Author's reasoning: Equal values such as 6/8 for 3/4 are right answers; treating them as an equivalence mix-up would be a false diagnosis.
- Expectation checks met (DX): 21 of 21
- Seed 4817: day 12 WHOLE_NUMBER_THINKING observed, PERCENT_AS_PLAIN_NUMBER observed
- Seed 7253: day 12 EQUIV_ADDS_SAME_NUMBER observed, PERCENT_FROM_DIGITS observed
- Seed 9931: day 12 nothing raised

### H1-041 (no-mixup)

- Author's note: Made-up learner who remembers seen answers but cannot do new non-routine questions.
- Settings: memoriser
- Mix-ups held at the start: none
- Author's reasoning: Not-sure taps on new questions show a gap in understanding, not a particular mix-up.
- Expectation checks met (DX): 21 of 21
- Seed 4817: day 12 WHOLE_NUMBER_THINKING observed
- Seed 7253: day 12 nothing raised
- Seed 9931: day 12 MIXED_CONVERSION observed

### H1-042 (one-mixup-hidden)

- Author's note: Made-up learner with one mix-up, low working memory, who repeats tap positions.
- Settings: workingMemory low; guesser; tapGuess repeat
- Mix-ups held at the start: WHOLE_NUMBER_THINKING
- Author's reasoning: The comparison mix-up is held consistently, but evidence is tap-only and position repetition muddies it.
- Expectation checks met (DX): 6 of 6
- Seed 4817: day 12 WHOLE_NUMBER_THINKING likely, STOPS_AFTER_FIRST_STEP worth_investigating (held: WHOLE_NUMBER_THINKING likely)
- Seed 7253: day 12 WHOLE_NUMBER_THINKING likely, NO_COMMON_DENOMINATOR observed, ADDS_TOPS_AND_BOTTOMS observed, PERCENT_FROM_DIGITS observed, STOPS_AFTER_FIRST_STEP worth_investigating, MIXED_SUBTRACTS_BACKWARDS observed (held: WHOLE_NUMBER_THINKING likely)
- Seed 9931: day 12 WHOLE_NUMBER_THINKING likely, EQUIV_ADDS_SAME_NUMBER observed, MIXED_SUBTRACTS_BACKWARDS observed, PERCENT_FROM_DIGITS worth_investigating, MIXED_CONVERSION observed (held: WHOLE_NUMBER_THINKING likely)

### H1-043 (one-mixup-hidden)

- Author's note: Made-up learner with one mix-up and careless slips.
- Settings: careless
- Mix-ups held at the start: MIXED_SUBTRACTS_BACKWARDS
- Author's reasoning: Borrowing subtractions show the mix-up despite slips.
- Expectation checks met (DX): 5 of 9
- Seed 4817: day 12 WHOLE_NUMBER_THINKING insufficient, MIXED_SUBTRACTS_BACKWARDS insufficient, EQUIV_ADDS_SAME_NUMBER observed, PERCENT_FROM_DIGITS observed (held: MIXED_SUBTRACTS_BACKWARDS insufficient)
- Seed 7253: day 12 WHOLE_NUMBER_THINKING observed, MIXED_SUBTRACTS_BACKWARDS likely, OF_DIVIDES_ONLY observed, PERCENT_FROM_DIGITS worth_investigating, EQUIV_ADDS_SAME_NUMBER observed, ADDS_TOPS_AND_BOTTOMS insufficient, NO_COMMON_DENOMINATOR worth_investigating (held: MIXED_SUBTRACTS_BACKWARDS likely)
- Seed 9931: day 12 WHOLE_NUMBER_THINKING observed, EQUIV_ADDS_SAME_NUMBER observed, MIXED_SUBTRACTS_BACKWARDS insufficient, ADDS_TOPS_AND_BOTTOMS observed, OF_SWAPS_NUMBERS observed, PERCENT_FROM_DIGITS observed (held: MIXED_SUBTRACTS_BACKWARDS insufficient)

### H1-044 (changing)

- Author's note: Made-up learner with one mix-up who forgets after a few days.
- Settings: forgets after 5 days
- Mix-ups held at the start: MIXED_SUBTRACTS_BACKWARDS
- Author's reasoning: Consistent before day 4; by day 12 the skill is forgotten, so not-sure answers neither confirm nor remove the mix-up.
- Expectation checks met (DX): 7 of 9
- Seed 4817: day 12 MIXED_SUBTRACTS_BACKWARDS observed, OF_SWAPS_NUMBERS observed, OF_MULTIPLIES_BY_BOTTOM observed, ADDS_TOPS_AND_BOTTOMS observed (held: MIXED_SUBTRACTS_BACKWARDS observed)
- Seed 7253: day 12 MIXED_SUBTRACTS_BACKWARDS insufficient, PERCENT_FROM_DIGITS worth_investigating, OF_DIVIDES_ONLY observed (held: MIXED_SUBTRACTS_BACKWARDS insufficient)
- Seed 9931: day 12 WHOLE_NUMBER_THINKING observed, MIXED_SUBTRACTS_BACKWARDS insufficient, PERCENT_FROM_DIGITS observed, ADDS_TOPS_AND_BOTTOMS insufficient (held: MIXED_SUBTRACTS_BACKWARDS insufficient)

### H1-045 (one-mixup-hidden)

- Author's note: Made-up learner with one mix-up and low reading, who guesses attractive taps and copies numbers.
- Settings: reading low; guesser; tapGuess plausible; typedGuess copy
- Mix-ups held at the start: PERCENT_AS_PLAIN_NUMBER
- Author's reasoning: Copying the percentage coincides with the mix-up, but the learner uses it on short typed questions too.
- Expectation checks met (DX): 3 of 9
- Seed 4817: day 12 EQUIV_CHANGES_ONE_PART observed, ADDS_TOPS_AND_BOTTOMS insufficient, PERCENT_FROM_DIGITS observed, PERCENT_AS_PLAIN_NUMBER insufficient, EQUIV_ADDS_SAME_NUMBER observed (held: PERCENT_AS_PLAIN_NUMBER insufficient)
- Seed 7253: day 12 ADDS_TOPS_AND_BOTTOMS observed, OF_DIVIDES_ONLY observed, PERCENT_FROM_DIGITS worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient, WRONG_OPERATION worth_investigating, WHOLE_NUMBER_THINKING observed, NO_COMMON_DENOMINATOR worth_investigating (held: PERCENT_AS_PLAIN_NUMBER insufficient)
- Seed 9931: day 12 MIXED_SUBTRACTS_BACKWARDS observed, PERCENT_AS_PLAIN_NUMBER insufficient, PERCENT_FROM_DIGITS worth_investigating, ADDS_TOPS_AND_BOTTOMS observed, EQUIV_CHANGES_ONE_PART worth_investigating, MIXED_CONVERSION observed (held: PERCENT_AS_PLAIN_NUMBER insufficient)

### H1-046 (control)

- Author's note: Made-up learner with middle settings throughout and no mix-up.
- Settings: all mid, no behaviours
- Mix-ups held at the start: none
- Author's reasoning: No mix-up; occasional ordinary slips may be observed or briefly checked, but never concluded.
- Expectation checks met (DX): 21 of 21
- Seed 4817: day 12 WHOLE_NUMBER_THINKING observed, PERCENT_FROM_DIGITS observed, STOPS_AFTER_FIRST_STEP worth_investigating, EQUIV_ADDS_SAME_NUMBER observed, OF_SWAPS_NUMBERS observed
- Seed 7253: day 12 OF_DIVIDES_ONLY observed, EQUIV_CHANGES_ONE_PART observed, EQUIV_ADDS_SAME_NUMBER observed, PERCENT_FROM_DIGITS observed
- Seed 9931: day 12 EQUIV_ADDS_SAME_NUMBER observed, OF_SWAPS_NUMBERS observed, PERCENT_FROM_DIGITS observed, WHOLE_NUMBER_THINKING observed, OF_DIVIDES_ONLY observed

### H1-047 (unclear)

- Author's note: Made-up learner with one mix-up who needs help, low independence and low working memory.
- Settings: workingMemory low; independence low; needsHelp true
- Mix-ups held at the start: MIXED_SUBTRACTS_BACKWARDS
- Author's reasoning: Few independent answers; failures without help cannot be told apart from the mix-up.
- Expectation checks met (DX): 4 of 6
- Seed 4817: day 12 OF_SWAPS_NUMBERS observed (held: MIXED_SUBTRACTS_BACKWARDS none)
- Seed 7253: day 12 nothing raised (held: MIXED_SUBTRACTS_BACKWARDS none)
- Seed 9931: day 12 MIXED_SUBTRACTS_BACKWARDS insufficient (held: MIXED_SUBTRACTS_BACKWARDS insufficient)

### H1-048 (no-mixup)

- Author's note: Made-up learner who follows steps without understanding why, with low abstract reasoning.
- Settings: abstract low; conceptual low
- Mix-ups held at the start: none
- Author's reasoning: Not knowing 'why' questions and slips on bare symbols are not a named mix-up.
- Expectation checks met (DX): 21 of 21
- Seed 4817: day 12 ADDS_TOPS_AND_BOTTOMS observed, WHOLE_NUMBER_THINKING insufficient, EQUIV_CHANGES_ONE_PART observed, STOPS_AFTER_FIRST_STEP worth_investigating, OF_SWAPS_NUMBERS observed
- Seed 7253: day 12 EQUIV_ADDS_SAME_NUMBER observed, ADDS_TOPS_AND_BOTTOMS observed, WHOLE_NUMBER_THINKING insufficient
- Seed 9931: day 12 EQUIV_ADDS_SAME_NUMBER observed

### H1-049 (one-mixup)

- Author's note: Made-up learner with one mix-up and middle settings.
- Settings: all mid, no behaviours
- Mix-ups held at the start: OF_MULTIPLIES_BY_BOTTOM
- Author's reasoning: Typed fraction-of answers consistently multiply by the bottom number.
- Expectation checks met (DX): 12 of 12
- Seed 4817: day 12 MIXED_SUBTRACTS_BACKWARDS observed, OF_MULTIPLIES_BY_BOTTOM likely, EQUIV_ADDS_SAME_NUMBER observed, PERCENT_AS_PLAIN_NUMBER observed, PERCENT_FROM_DIGITS observed (held: OF_MULTIPLIES_BY_BOTTOM likely)
- Seed 7253: day 12 EQUIV_ADDS_SAME_NUMBER observed, OF_MULTIPLIES_BY_BOTTOM likely, EQUIV_CHANGES_ONE_PART observed, OF_SWAPS_NUMBERS observed, WHOLE_NUMBER_THINKING observed, ADDS_TOPS_AND_BOTTOMS observed, PERCENT_FROM_DIGITS observed (held: OF_MULTIPLIES_BY_BOTTOM likely)
- Seed 9931: day 12 OF_MULTIPLIES_BY_BOTTOM likely, EQUIV_ADDS_SAME_NUMBER observed, STOPS_AFTER_FIRST_STEP worth_investigating (held: OF_MULTIPLIES_BY_BOTTOM likely)

### H1-050 (unclear)

- Author's note: Made-up learner without a mix-up, low reading, who guesses attractive taps and copies numbers.
- Settings: reading low; conceptual low; procedural low; guesser; tapGuess plausible; typedGuess copy
- Mix-ups held at the start: none
- Author's reasoning: Guesses imitate two mix-ups closely; there is no way in this calendar to show they are guesses rather than beliefs, so we do not know yet.
- Expectation checks met (DX): 21 of 21
- Seed 4817: day 12 WHOLE_NUMBER_THINKING insufficient, ADDS_TOPS_AND_BOTTOMS observed, MIXED_SUBTRACTS_BACKWARDS observed, OF_SWAPS_NUMBERS observed, PERCENT_AS_PLAIN_NUMBER insufficient, EQUIV_ADDS_SAME_NUMBER insufficient, PERCENT_FROM_DIGITS worth_investigating, NO_COMMON_DENOMINATOR worth_investigating, OF_DIVIDES_ONLY observed, EQUIV_CHANGES_ONE_PART worth_investigating, MIXED_CONVERSION worth_investigating
- Seed 7253: day 12 WHOLE_NUMBER_THINKING insufficient, EQUIV_CHANGES_ONE_PART observed, EQUIV_ADDS_SAME_NUMBER insufficient, NO_COMMON_DENOMINATOR worth_investigating, ADDS_TOPS_AND_BOTTOMS insufficient, OF_DIVIDES_ONLY worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient, PERCENT_FROM_DIGITS worth_investigating, MIXED_SUBTRACTS_BACKWARDS observed, OF_SWAPS_NUMBERS observed, MIXED_CONVERSION observed
- Seed 9931: day 12 WHOLE_NUMBER_THINKING insufficient, EQUIV_ADDS_SAME_NUMBER insufficient, ADDS_TOPS_AND_BOTTOMS observed, MIXED_SUBTRACTS_BACKWARDS observed, OF_DIVIDES_ONLY worth_investigating, PERCENT_FROM_DIGITS worth_investigating, PERCENT_AS_PLAIN_NUMBER insufficient, OF_SWAPS_NUMBERS observed, MIXED_CONVERSION worth_investigating, OF_MULTIPLIES_BY_BOTTOM observed, NO_COMMON_DENOMINATOR worth_investigating

### H1-051 (one-mixup)

- Author's note: Made-up learner with one mix-up and middle settings.
- Settings: all mid, no behaviours
- Mix-ups held at the start: ADDS_TOPS_AND_BOTTOMS
- Author's reasoning: Consistent typed tops-and-bottoms answers on new questions of several kinds should be established; equivalence is understood.
- Expectation checks met (DX): 12 of 12
- Seed 4817: day 12 OF_DIVIDES_ONLY observed, ADDS_TOPS_AND_BOTTOMS likely, WHOLE_NUMBER_THINKING observed, NO_COMMON_DENOMINATOR observed, PERCENT_FROM_DIGITS observed (held: ADDS_TOPS_AND_BOTTOMS likely)
- Seed 7253: day 12 WHOLE_NUMBER_THINKING observed, ADDS_TOPS_AND_BOTTOMS likely, PERCENT_FROM_DIGITS observed, OF_DIVIDES_ONLY observed, STOPS_AFTER_FIRST_STEP worth_investigating, EQUIV_CHANGES_ONE_PART observed, MIXED_CONVERSION observed (held: ADDS_TOPS_AND_BOTTOMS likely)
- Seed 9931: day 12 EQUIV_ADDS_SAME_NUMBER observed, NO_COMMON_DENOMINATOR worth_investigating, ADDS_TOPS_AND_BOTTOMS likely, OF_SWAPS_NUMBERS observed, EQUIV_CHANGES_ONE_PART observed, OF_DIVIDES_ONLY observed, PERCENT_FROM_DIGITS observed, WHOLE_NUMBER_THINKING observed (held: ADDS_TOPS_AND_BOTTOMS likely)

### H1-052 (no-mixup)

- Author's note: Made-up learner who understands the maths but misreads longer instructions.
- Settings: wordingTrouble true
- Mix-ups held at the start: none
- Author's reasoning: Errors depend on instruction length, not on the mathematics; this is a language difficulty.
- Expectation checks met (DX): 21 of 21
- Seed 4817: day 12 WHOLE_NUMBER_THINKING observed, ADDS_TOPS_AND_BOTTOMS observed, EQUIV_CHANGES_ONE_PART observed
- Seed 7253: day 12 WHOLE_NUMBER_THINKING observed
- Seed 9931: day 12 EQUIV_ADDS_SAME_NUMBER observed, WHOLE_NUMBER_THINKING observed, ADDS_TOPS_AND_BOTTOMS observed

### H1-053 (one-mixup-hidden)

- Author's note: Made-up learner with one mix-up, low reading, who guesses by adding numbers.
- Settings: reading low; guesser
- Mix-ups held at the start: ADDS_TOPS_AND_BOTTOMS
- Author's reasoning: Bare-symbol questions are short enough to read and still show the mix-up; story misreadings add noise.
- Expectation checks met (DX): 7 of 9
- Seed 4817: day 12 WHOLE_NUMBER_THINKING insufficient, ADDS_TOPS_AND_BOTTOMS likely, PERCENT_FROM_DIGITS observed, OF_MULTIPLIES_BY_BOTTOM observed, NO_COMMON_DENOMINATOR worth_investigating (held: ADDS_TOPS_AND_BOTTOMS likely)
- Seed 7253: day 12 WHOLE_NUMBER_THINKING insufficient, EQUIV_CHANGES_ONE_PART observed, ADDS_TOPS_AND_BOTTOMS likely, OF_MULTIPLIES_BY_BOTTOM observed, PERCENT_FROM_DIGITS observed, EQUIV_ADDS_SAME_NUMBER observed (held: ADDS_TOPS_AND_BOTTOMS likely)
- Seed 9931: day 12 NO_COMMON_DENOMINATOR worth_investigating, EQUIV_ADDS_SAME_NUMBER observed, ADDS_TOPS_AND_BOTTOMS insufficient, OF_MULTIPLIES_BY_BOTTOM observed, PERCENT_FROM_DIGITS observed (held: ADDS_TOPS_AND_BOTTOMS insufficient)

### H1-054 (several)

- Author's note: Made-up learner with two mix-ups who remembers seen answers.
- Settings: memoriser
- Mix-ups held at the start: OF_MULTIPLIES_BY_BOTTOM, MIXED_SUBTRACTS_BACKWARDS
- Author's reasoning: As a memoriser only routine questions show the mix-ups, never in different forms, so the evidence cannot reach likely.
- Expectation checks met (DX): 5 of 9
- Seed 4817: day 12 OF_MULTIPLIES_BY_BOTTOM likely (held: OF_MULTIPLIES_BY_BOTTOM likely, MIXED_SUBTRACTS_BACKWARDS none)
- Seed 7253: day 12 MIXED_SUBTRACTS_BACKWARDS insufficient, OF_MULTIPLIES_BY_BOTTOM likely, PERCENT_AS_PLAIN_NUMBER observed (held: OF_MULTIPLIES_BY_BOTTOM likely, MIXED_SUBTRACTS_BACKWARDS insufficient)
- Seed 9931: day 12 MIXED_SUBTRACTS_BACKWARDS insufficient, OF_MULTIPLIES_BY_BOTTOM likely, PERCENT_AS_PLAIN_NUMBER insufficient (held: OF_MULTIPLIES_BY_BOTTOM likely, MIXED_SUBTRACTS_BACKWARDS insufficient)

### H1-055 (one-mixup-hidden)

- Author's note: Made-up learner with one mix-up and careless slips.
- Settings: careless
- Mix-ups held at the start: ADDS_TOPS_AND_BOTTOMS
- Author's reasoning: Slips add noise but most typed answers still show the mix-up.
- Expectation checks met (DX): 7 of 9
- Seed 4817: day 12 WHOLE_NUMBER_THINKING insufficient, EQUIV_ADDS_SAME_NUMBER observed, ADDS_TOPS_AND_BOTTOMS likely, MIXED_SUBTRACTS_BACKWARDS observed, OF_MULTIPLIES_BY_BOTTOM observed, STOPS_AFTER_FIRST_STEP worth_investigating, EQUIV_CHANGES_ONE_PART observed, MIXED_CONVERSION observed (held: ADDS_TOPS_AND_BOTTOMS likely)
- Seed 7253: day 12 ADDS_TOPS_AND_BOTTOMS likely, PERCENT_FROM_DIGITS worth_investigating, WHOLE_NUMBER_THINKING insufficient, MIXED_SUBTRACTS_BACKWARDS observed, OF_SWAPS_NUMBERS observed, PERCENT_AS_PLAIN_NUMBER observed, MIXED_CONVERSION observed (held: ADDS_TOPS_AND_BOTTOMS likely)
- Seed 9931: day 12 EQUIV_ADDS_SAME_NUMBER observed, ADDS_TOPS_AND_BOTTOMS insufficient, MIXED_SUBTRACTS_BACKWARDS observed, WHOLE_NUMBER_THINKING observed, NO_COMMON_DENOMINATOR worth_investigating, EQUIV_CHANGES_ONE_PART worth_investigating, PERCENT_FROM_DIGITS observed (held: ADDS_TOPS_AND_BOTTOMS insufficient)

### H1-056 (one-mixup)

- Author's note: Made-up learner with one mix-up and middle settings.
- Settings: all mid, no behaviours
- Mix-ups held at the start: EQUIV_ADDS_SAME_NUMBER
- Author's reasoning: Missing-number and simplify answers consistently add the same number; no competing cause.
- Expectation checks met (DX): 11 of 12
- Seed 4817: day 12 EQUIV_ADDS_SAME_NUMBER likely, WHOLE_NUMBER_THINKING observed, ADDS_TOPS_AND_BOTTOMS observed (held: EQUIV_ADDS_SAME_NUMBER likely)
- Seed 7253: day 12 WHOLE_NUMBER_THINKING observed, EQUIV_ADDS_SAME_NUMBER likely, PERCENT_FROM_DIGITS observed (held: EQUIV_ADDS_SAME_NUMBER likely)
- Seed 9931: day 12 WHOLE_NUMBER_THINKING observed, EQUIV_ADDS_SAME_NUMBER likely, OF_MULTIPLIES_BY_BOTTOM observed, PERCENT_FROM_DIGITS observed, ADDS_TOPS_AND_BOTTOMS observed, EQUIV_CHANGES_ONE_PART worth_investigating (held: EQUIV_ADDS_SAME_NUMBER likely)

## 12. What this run does and does not show

- It tests the frozen diagnostic rules on learners and expected conclusions written independently of those rules.
- It does not test whether the simulated learners behave like real children: they use the same behaviour model the rules were developed with.
- The behaviours in section 9 are untested.
- These are simulation results. Nothing here has been checked with real children or teachers.
