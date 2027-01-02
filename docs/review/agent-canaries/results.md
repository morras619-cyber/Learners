# Canary results

## Set 1, 9 December 2026 (14 items: 12 planted mistakes, 2 clean controls)

| Agent                  | Planted mistakes caught | Clean items passed | False alarms | Notes                                                                                       |
| ---------------------- | ----------------------- | ------------------ | ------------ | ------------------------------------------------------------------------------------------- |
| content-auditor        | 12 of 12                | 2 of 2             | 0            | Checked C4 against the ATP PDF (page 2); recomputed every sum                               |
| assessment-specialist  | 12 of 12                | 2 of 2             | 0            | Proposed a test for each of C7, C11 and C12, citing the BRAIN_RULES numbers                 |
| language-accessibility | 11 of 12                | 2 of 2             | 0            | C4: INSUFFICIENT EVIDENCE (did not check the source; outside its role), which is acceptable |

Working tree checked after the runs: no files changed by any reviewer. None opened the key.

**What this shows, and what it does not.** Set 1's mistakes are deliberately clear. The result
shows the agents follow the method:

- they recompute;
- they quote sources;
- they apply the band, marking and proof-of-learning rules;
- they say "insufficient evidence" instead of guessing.

It does **not** show that they catch subtle mistakes in real content. Set 2 must be harder:

- a plausible distractor that is actually right;
- an Afrikaans term that is close to the KABV one;
- an accepted-answers list missing a single valid form;
- a picture whose parts are unequal but labelled as equal;
- a diagnosis with two plausible causes.

**Overlap.** All three gave nearly the same verdicts, because each was asked to judge every item.
That is not yet evidence for merging them. Compare them again on real content, where each works
only in its own area.

**Real finding from the run** (not planted): page 3 of `docs/sources/2023-24_ATP_Mathematics_Grade_6.pdf`
is headed "GRADE 5 (TERM 3)". It was raised by two agents and confirmed by the main session.
Recorded as open question 85.
