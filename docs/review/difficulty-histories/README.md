# Made-up histories: the old and the new rule for "needs help" (#117, WP01)

Invented children only. The expected conclusions were written by one AI author who had not seen
either rule. **No teacher has reviewed them.** They show how the software behaves, not that children
learn more. The test `src/evidence/histories.test.ts` pins every figure below.

"Old" is the stored flag as the pages read it before WP01. "Missed" = the author says the child needs
help and the rule does not. "False alarm" = the rule says so and the author does not.

| Set         | Cases             | Old: missed | Old: false alarm | New: missed | New: false alarm |
| ----------- | ----------------- | ----------- | ---------------- | ----------- | ---------------- |
| 1, clear    | 26 (11 need help) | 3           | 2                | 0           | 0                |
| 1, arguable | 22 (7 need help)  | 2           | 2                | 1           | 5                |
| 2, clear    | 25 (10 need help) | 3           | 2                | **2**       | **0**            |
| 2, arguable | 15 (4 need help)  | 2           | 1                | 2           | 2                |

- **Set 1 is no longer a fair test of the new rule.** The first run missed three clear cases (H28,
  H31, H41): earlier good or easier answers hid two bad rounds since. The rule was corrected with the
  existing numbers only. Set 2 was then written, stored (`9a5b114`) and run.
- After that run the reader of these files was corrected (not the rule, not a history): it had left
  out the rounds before interleaved ones (H06, H07, K33, K34).
- One later correction of the rule, after set 2: two bad rounds must together hold the six answers of the
  existing rule. A test family showed that a round with one wrong answer could count as a bad round.
  No result in the table changed by it; neither set had such a case.
- **Still missed, clear:** K01 (five wrong answers at the grade's own level; the existing rule asks
  for six answers) and K20 (good rounds straight after lessons hide a relapse). Both rules miss them.
- **More arguable false alarms in set 1 (5, was 2):** H18 (wrong again on questions met before), H24
  (right straight after a lesson, no later check yet) and H37 (slowly improving, just at half).
  In set 2, K21 is of the same kind. The need stays until there is enough new work of the child's
  own. A child may so be offered help a little longer than needed.
- Both rules count rounds, not days (H03, H05, K05: several bad rounds in one day).

The six answers, two rounds and rounds-not-days are existing numbers. Changing them is a teacher's
and the founder's decision, so nothing here was tuned to them.
