# MIF2 r2: independent review passes before freeze r2 (20 December 2026)

These are AI reviews only, not teacher review. The reviewers were read-only. `git status` and
file checksums were compared before and after every run, and no reviewer changed a file. The
author fixed each finding, never the reviewer, and every fix has a test.

## Pass 1: adversarial review of the reader, origin, contrast reading and scorer (assessment-specialist)

| #   | Finding                                                                                                                                                                                 | Outcome                                                                                            |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 1   | BLOCKER: live mode read contrast answers when no set list was passed                                                                                                                    | Fixed. Live mode then reads nothing; test "finding 1"                                              |
| 2   | Contrast sets ignored the child's grade                                                                                                                                                 | Fixed. Sets above the grade are never read or proposed; test "finding 2"                           |
| 3   | "Not supported" ignored later answers shared with an unchecked prerequisite                                                                                                             | Fixed. The clock starts at the last answer showing any predicted code; test "finding 3"            |
| 4   | Any wrong answer straight after teaching counted, even one that does not fit                                                                                                            | Fixed. Only fitting ones count (MIF1.2); two tests "finding 4"                                     |
| 5   | Shared or non-discriminating wrong answers on its own questions did not block "resolved"                                                                                                | Fixed. Every wrong answer on its own questions blocks it; synthetic-probe test "finding 5"         |
| 6   | A prerequisite could never be "in place" again after one gap answer                                                                                                                     | Fixed. Right answers after the last gap answer count (policy section 3); test "finding 6"          |
| 7   | "Prerequisite gap" could be named from one answer                                                                                                                                       | Fixed. Fewer than 2 answers give "undetermined"; test "finding 7"                                  |
| 8   | A right answer separated rivals, so it could raise a stage                                                                                                                              | Fixed. Only a counted fitting answer separates a rival (policy item 7); synthetic test "finding 8" |
| 9   | Scorer gaps: above-grade proposals from origins and contrast sets were missed; unknown IDs were skipped silently; empty denominators passed as "met"; the set day came from input order | Fixed in the scorer and in `readSet`                                                               |

## Pass 2: maths of the probes and contrast sets (content-auditor)

The keys and wrong answers were recomputed independently. 22 of 35 probes passed.

Fixed:

- `op-make-smaller`: the key now accepts 0 and negative numbers.
- `op-price-half`: the key now accepts 40 ÷ 2, and the error code is narrowed.
- Tap probes now list their choices. This is a new check: a usable tap probe needs its choices,
  with exactly one right.
- `meas-*` probes: they now have a ruler picture and a unit.
- `cnt-moved-objects`: it no longer gives the answer away and can be read on its own.
- `wp-more-read-aloud`: now predicts adding both numbers too.
- `meas-from-zero`: counting the marks predicts 6 (found in the re-check).

Quarantined: `cnt-how-many-after`. The app cannot see a child count again.

Human review lines are recorded in each probe's validation record:

- `eq-balance-story`
- `dec-pair-longer-larger`
- `op-same-story-whole`
- `meas-from-zero` (unit)
- `dec-number-line` (no marking tolerance)
- `cnt-moved-objects` (counting again is normal at Grade 1)

The contrast sets' mathematics passed for all six. Their objective and grade fit is flagged for a
teacher: `cs-cars` and `cs-fruit` are Grade 2 sets on a Grade 1 objective.

Re-check: 15 of 17 changed items passed, and the 2 failures were then fixed.

## Pass 3: English and Afrikaans wording of the contrast sets (language-accessibility)

Fixed:

- `cs-fruit`: the everyday question used take-away wording ("left", "bly ... oor").
- `cs-bus`: the written question ("difference between the seats and the people") was ambiguous.
  The Afrikaans now uses "die aantal".
- `cs-pages`: the written question now reads "number of pages" in English and "aantal" in
  Afrikaans.
- `cs-sweets`: the Afrikaans word order was changed.

The forbidden-word lists now include operation words. Matching is by whole words, and a split
verb ("bly … oor") is caught. Both have tests.

Teacher-review lines:

- Grade 1 written forms are 17 to 21 words long.
- Setting sentences differ between sets.
- "net soveel", "in die bus", "In 'n mandjie is".
- All the Afrikaans needs a first-language teacher, and a KABV Foundation Phase Wiskunde source
  is missing.

## Pass 4: verification of the pass 1 fixes (assessment-specialist)

- Findings 1 to 5, 8 and 9 are confirmed fixed.
- Two new mismatches were found, and both are fixed with tests:
  - O1: one answer with the prerequisite in place gave "current concept", but the brief says
    "undetermined";
  - a prerequisite could be "in place" while it read likely. It now never is.
- The brief now states the clock and the treatment of answers after teaching in the policy's own
  words.

## What these passes are not

- They are not teacher review. Every validation record is "ai-checked" at most, and no question
  or set is eligible for live use.
- They do not show that the reader diagnoses children correctly. Held-out set 5 measures only
  agreement with an AI-written set that follows this policy.

Development results after all fixes are in `data/simulation/difficulty/development/r2/README.md`.
