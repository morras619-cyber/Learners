# MIF2 review passes (20 December 2026)

One independent, adversarial review. It was done by a separate assessment-specialist agent that did
not write the work. It was read-only, and a file check before and after showed that no file
changed. It reviewed the difficulty reader (`src/teaching/difficulty/`), the contrast module, the
taxonomy, the scorer, framework section 10, the validation standard and the held-out records.
It re-ran set 4 and reproduced every number. Unit tests passed 75/75. Both freeze manifests were
checked and found intact.

Verdicts on the founder's ten requirements:

- Pass: 1 (contradiction without deletion), 7 (targets and coverage), 8 (permanent records), 9
  (freeze and fresh set).
- Fail in part: 2, 3, 4, 5, 6 and 10 (below).

Everything here is AI-checked on simulated inputs. None of it is teacher-reviewed.

## Why the logic defects are recorded, not fixed

Set 4 measured freeze r1. Changing the reader or the taxonomy now would make that measurement
describe code that no longer exists, and would start the tuning loop the founder warned against.
So each logic defect below is recorded with the exact input that shows it. The fixes are proposed
as **freeze r2**, for founder approval, followed by a fresh set (open question 194). Tests that
expect the correct behaviour are not added now: they would fail against the frozen reader, and a
failing or skipped test is never committed.

## Logic defects (proposed for freeze r2)

| #   | Defect                                                                                                                                                                                     | Input that shows it                                                                                                                   | Proposed fix                                                                                                              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| R1  | `pv-blocks` cannot show face value (a face-value learner answers "4 rods" correctly), yet its right answers count against PV-001                                                           | Grade 3: two `pv-blocks` right answers in one sitting give PV-001 "not supported"                                                     | Quarantine `pv-blocks`                                                                                                    |
| R3  | "Resolved" is reachable without the pattern ever being likely. It ignores wrong answers on the difficulty's own questions since the last fitting one, and it ignores the contradiction cap | Two fitting answers on day 1 only, then 3 right answers on days 2-3, give "resolved". So do wrong answers interleaved with the rights | Require the pattern to have reached the likely bar (2 days), and no own-question wrong answers since the last fitting one |
| R4  | Contrast: wrong-operation answers in the written and read-aloud forms, but right in everyday words, are read as "operation selection"; the pattern is vocabulary                           | numeric right; written and read-aloud WRONG_OPERATION; everyday right                                                                 | Operation selection needs the everyday form wrong too; everyday right means vocabulary                                    |
| R5  | Contrast: the picture form is never read. A set with numbers right, writing wrong and the picture right gives no explanation and asks for nothing more                                     | numeric right, written wrong, visual right, read-aloud and everyday wrong                                                             | Use the visual form, or remove it from the type                                                                           |
| R6  | `across.ts` reading-load lead still reads quarantined and above-grade questions                                                                                                            | Grade 3, three wordy wrongs, plus a quarantined `meas-paper-clips` right, gives a reading-load lead; without it there is none         | Apply the same quarantine and grade filters as the reader                                                                 |
| R7  | With no fitting answer, 2 targeted right answers in one sitting (or one question asked twice) give "not supported". This is lower than the set-aside bar, and it was undocumented          | Grade 3: `pv-digit-worth` and `pv-ten-more` right on one day give PV-001 "not supported"                                              | Align with the set-aside bar (2 days, 2 different questions), or the founder approves the lower bar                       |
| R11 | A helped first try, followed by an unhelped answer to the same question, counts the second as a first answer                                                                               | Day 1 K1 with hint, then K1 without hint, then day 2 another fit gives "likely"                                                       | Mark a question as seen before the independence filter (reader, across and contrast)                                      |
| R15 | "Not supported" and "resolved" are not subject to the contradiction and conflict caps                                                                                                      | A heavy contradiction followed by 3 right answers still gives "resolved"                                                              | Covered by R3; policy wording in open question 191                                                                        |

Stale comments in `hypotheses.ts` (header lines 10-21) describe older thresholds. They are part of
the frozen file and will be corrected in r2.

## Documentation findings (fixed now)

| #      | Finding                                                                                                                                                                                                                                | What was done                                                                                                                                                    |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R2     | The standard says a question that fails any check is quarantined, but no question has yet passed all five checks                                                                                                                       | The standard now says so plainly: the 34 in use are provisional, fit only for the inactive simulation, and must pass or be quarantined before anything is active |
| R5     | Section 10.7 claimed the picture form counts                                                                                                                                                                                           | The table was corrected to what the code does, and the gap is noted                                                                                              |
| R7, R8 | Section 10.2, which was also the set 4 brief, left out rules the reader applies (tap weight in "2 answers", separating rivals, the conflict cap, the zero-fitting route). Section 10.9 overstated "the policy, not the implementation" | 10.2 now states those rules. 10.9 now says at least T03 and T06 come from unstated rules, and that set 4 measured a reader with known defects                    |
| R9     | "SUB-001 can never gather evidence" is true of the policy wording, not of the reader                                                                                                                                                   | Reworded in 10.10 and open question 191                                                                                                                          |
| R10    | Unrecorded development numbers (adjudicator-1 "12/14", set 2 "about 11 of 15"); a mis-scored set 1 file                                                                                                                                | The 12/14 figure was removed. The set 2 figure is now labelled as our unadjudicated reading. A note sits next to the mis-scored file, which is kept unedited     |
| R12    | Thresholds chosen during development were described as "adopted"                                                                                                                                                                       | 10.2 now calls them proposals for the founder (open question 191)                                                                                                |
| R13    | "AI-checked validation"; "founder" read as authorship; "struggles" in the section title                                                                                                                                                | Changed to "an AI check", "written at the founder's request", "where understanding breaks down"                                                                  |
| R14    | The freeze guard excluded the scorer, and some hashed records carry old paths                                                                                                                                                          | The scorer's checksum was added to `records.sha256`, and the README has path notes                                                                               |
