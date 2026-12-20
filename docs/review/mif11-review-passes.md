# MIF1.1 review passes (20 December 2026)

Three separate read-only AI reviewer agents checked the MIF1.1 work. The writer (the main
session) did not review its own work. After each run, `git status` was compared with the list
saved before the review: no reviewer changed a file.

**This is AI review, not review by a qualified teacher, and not evidence from real learners.**
Nothing here approves content or changes a status.

Every finding ends as a fix, a test, a teacher-review line or an open question (§9.4 of
`docs/standards/wraggies-pedagogical-framework.md`).

## Language and accessibility (language-accessibility)

| #      | Finding                                                                                 | Outcome                                                                                         |
| ------ | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| A1     | FR-003 proposed title implied a rule that is not true for every numerator               | Fix: MTL-CR-001 now "smaller parts of the same whole"                                           |
| A2     | FR-005 proposed title named the error, not the idea                                     | Fix: MTL-CR-001 gives the idea-first title, with the error-naming title as alternative          |
| A3     | FR-006: KABV uses "herlei" only for conversions                                         | Fix: "herlei" removed; three Afrikaans options for a teacher; "gemene noemer" in step 5 is open |
| A4     | FR-007 "omruil" not KABV; MIXED_CONVERSION against CAPS IP pp.181, 232                  | Fix: new title; open question recorded in MTL-CR-001                                            |
| A5     | FR-002 Afrikaans                                                                        | Fix: "Ewe groot dele en die geheel herken"; teacher chooses "ewe groot" or "gelyke"             |
| A6     | FR-008: KABV "tellers" also means counters                                              | Teacher-review line in MTL-CR-001 ("telblokkies" suggested)                                     |
| A7     | FR-009 and FR-010 wording                                                               | Optional; left unchanged                                                                        |
| B9-B13 | Profiles: Grade 2-3 instruction length, ideas per step, Grade 4 start, Grade 1 pictures | Fix: 6 words for Grades 1-3 (standards 1.1), one idea per step in every grade                   |
| B14    | "drag objects" not usable by every child                                                | Fix: "drag objects (or tap to place)"                                                           |
| C15    | Unread reference rows stated findings                                                   | Fix: rows 3, 4, 13 and 16 reworded; test added (see assessment 11)                              |
| C16-20 | Framework and status wording overclaimed ("resolved", "checked")                        | Fix: "proposed resolution", "AI-checked"; D-24 relabelled `wraggies-default`                    |
| C21    | "reference-verification" implies a person verified                                      | Fix: renamed `docs/research/reference-check.*` and its test                                     |

## Assessment and evidence (assessment-specialist)

| #   | Finding                                                                                                                  | Outcome                                                                                                                                                                                        |
| --- | ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | BLOCKER: the live Brain does not read "after teaching"; a separate session a minute after a lesson counts as independent | Fix: immediate check must be `recordedIn: "teaching-session"`. Test: `src/teaching/brain-immediate-gap.test.ts` pins today's Brain. Open question §9.4. Framework 6.2 and principle 9 reworded |
| 2   | Checks could repeat each other with punctuation changed; retention compared with nothing                                 | Fix: all four checks compared pairwise, ignoring case and punctuation. Test added                                                                                                              |
| 3   | Wording alone counts as "more than numbers"                                                                              | Open question §9.4 and teacher-review line (standards 1.3 counts wording as form, so not changed)                                                                                              |
| 4   | Transfer was a label only                                                                                                | Fix: transfer has `differsBy` (must include context) and `revealsMixUps`. Test added                                                                                                           |
| 5   | `revealsMixUps` not checked                                                                                              | Fix: each code must be in `rationale.mixUpCodes`. Test added                                                                                                                                   |
| 6   | Transfer "counts towards Can use it", which the Brain never gives                                                        | Fix: "not yet given by the Brain (part 49f)"                                                                                                                                                   |
| 7   | A numbers-only immediate twin was refused, though the founder said immediate checks are allowed                          | Fix: allowed for the immediate check only (it never counts as independent). Test updated                                                                                                       |
| 8   | Profiles clashed with standards on Grade 2-3 reading length                                                              | Already fixed by B9-B13 (6 words)                                                                                                                                                              |
| 9   | Grade 7 two ideas per step                                                                                               | Already fixed (one idea per step in every grade)                                                                                                                                               |
| 10  | Profile quote test compares with the framework, not the source                                                           | Reviewer checked all 11 quotes against the CAPS PDFs (pdftotext): all match. The local check `scripts/curriculum/check-profile-quotes.ts` stays the source check (the PDFs are not in CI)      |
| 11  | "Used for" lines for unread rows 3, 4, 13, 16 stated findings                                                            | Fix and test: `usedFor` of unread rows must say not read, or secondary                                                                                                                         |
| 12  | SP p.8 says "fear of Mathematics", not "anxiety"                                                                         | Fix: principle 12 cites both correctly                                                                                                                                                         |
| 13  | No rule for what moves a child's presentation; could infer reading ability                                               | Fix: framework 3.5 and the profiles file: only the child's own choices or the Brain's rules, never one session, never shown to a parent as a reading judgement                                 |
| 14  | "When a learner struggles"; "effort is noticed"                                                                          | Fix: "when a learner's independent answers show a pattern"; "what the child tried is named"                                                                                                    |

## Curriculum (curriculum-researcher)

All 276 previous-knowledge statements matched the ATP cells word for word; no match points to a
later term; all six inferred-link quotes and 13 register items' quotes are on their stated pages.

| #   | Finding                                                                                           | Outcome                                                                                                                                                                                                                   |
| --- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Merged Weeks 7-10 cells (ATP G1 p.11, G2 p.11) labelled "Week 7 and 8"                            | Fix: 11 statements relabelled; topic lists rechecked against the topic maps (no Weeks 9-10-only topic was missing)                                                                                                        |
| 2   | Five "same" fits take their number range from the term, not the objective                         | Fix: changed to "part" with the reason; teacher checks                                                                                                                                                                    |
| 3   | "Grade R" stated as fact                                                                          | Fix: "before Grade 1 Term 1 (presumably Grade R ...)"                                                                                                                                                                     |
| 4   | Inferred links 1-3: the ATP uses the sign in Grade 1 Term 1, before CAPS does                     | Fix: each link carries the conflict as `interpretation`, confidence low; open question in framework 9.4                                                                                                                   |
| 5   | Inferred links 4-5 go beyond their quotes                                                         | Fix: every inferred link now has `interpretation` and `confidence` (schema)                                                                                                                                               |
| 6   | Grade 2 Term 3-4 fractions: in CAPS, only in ATP workbook rows                                    | Open question: new register item D-26 (wraggies-default); teacher-review line                                                                                                                                             |
| 7   | Framework 9.1 quoted IP/SP pacing wording as FP p.36's                                            | Fix: FP wording quoted separately                                                                                                                                                                                         |
| 8   | "No DBE text says the ATP overrides CAPS" unqualified                                             | Fix: limited to `docs/sources/`, naming the missing circulars; test updated                                                                                                                                               |
| 9   | D-01 to D-06 and D-14 labelled follows-DBE, though the circular does not retain those ATPs        | Fix: relabelled wraggies-default with `dependsOn: ["D-22"]`. Test: anything waiting on D-22 is wraggies-default                                                                                                           |
| 10  | D-13, D-25 cite a "new directive" the circular does not name                                      | Fix: wording says it is our inference; confidence medium                                                                                                                                                                  |
| 11  | D-25 reading of CAPS is our interpretation                                                        | Fix: relabelled wraggies-default (teacher reviews every such row)                                                                                                                                                         |
| 12  | D-15 "high" on a rule that covers other ATPs                                                      | Fix: confidence medium, rule says "by analogy"                                                                                                                                                                            |
| 13  | Fraction-symbol conclusion left out counter-evidence                                              | Fix: register and framework 9.3 now say "no objective explicitly asks learners to write"; workbook titles and FP p.256 cited; teacher checks Workbook pp.130-133. The blanket rule stays (still consistent with CAPS p.9) |
| 14  | Three KABV counts wrong                                                                           | Fix: 19, 13 and 26, with the counting method                                                                                                                                                                              |
| 15  | "teller" is never "numerator" in KABV IP                                                          | Fix: table corrected; Afrikaans teacher-review line on the FR-005 alternative                                                                                                                                             |
| 16  | Some proposed Afrikaans phrases are not KABV                                                      | Fix: marked "not in KABV IP"                                                                                                                                                                                              |
| 17  | Skill map showed 0 previous-knowledge statements for Grades 1-3; old note said "not imported yet" | Fix: counts include the Grade 1-3 import; note updated; map rebuilt                                                                                                                                                       |

Also fixed: `docs/open-questions.md` row 189 no longer says "resolved".

## Teacher-review lines (for a qualified human teacher)

1. Every row of `data/curriculum/caps-atp-discrepancies.json` labelled `wraggies-default`.
2. The 276 Grade 1-3 previous-knowledge statements and their matches, and the six inferred
   prerequisites (all `ai-proposed-not-teacher-reviewed`).
3. The presentation profiles for Grades 1-7, especially the Grade 4 start and Grade 1 pictures.
4. Does the later independent check differ from the worked example in more than its numbers and
   wording?
5. The MTL-CR-001 Afrikaans titles, "ewe groot" or "gelyke dele", and "tellers" or
   "telblokkies".
6. Foundation Phase teacher: whether content only in the ATP's DBE workbook rows counts as taught
   (D-26), and whether Grade 3 learners read the printed symbols in DBE Workbook pp.130-133.
7. The five previous-knowledge fits changed to "part" (number range taken from the term).
8. A person checks every research reference against the original publication; none is verified
   by a person (`docs/research/reference-check.md`).
