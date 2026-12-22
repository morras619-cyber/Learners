# K4.2 External case-reading evaluation (limited)

Founder approval: decision 267, 21 December 2026. Draft research record. AI-checked only; no
teacher has reviewed it.

**What this is:** two blind readers compared published real-learner cases with our draft
difficulty catalogues, for DEC-001, DEC-002, DEC-003 (Grade 6 decimals) and PV-002 (Grade 2,
a ten not yet used as one unit).

**What this is not:** an accuracy score. MIF2 r2 was not run, changed or scored. No thresholds,
engine or diagnostic logic changed. Nothing is active.

## 1. How it was done

1. **Extraction.** Two research agents read openly published papers and theses from their
   official hosts. They recorded only what each learner did and said, with page numbers.
   - Decision 266 applied: no restricted datasets (MIME, Eedi and DataShop were excluded), and
     nothing taken from images of children's scanned work. Herholdt & Sapire 2014 was excluded
     because its answers appear only in scans.
   - Ambiguous and contradictory cases were kept on purpose. There was no target number.
2. **Sealing.** Each published interpretation (the author's reading, level or rule name) went into
   a separate sealed file that the readers could not open.
3. **Masking.** Before reading, I removed citations, author names and learner pseudonyms, and
   checked by script that no rule names or diagnoses were left in the case text.
4. **Blind reading.** The assessment specialist and the mathematics subject specialist each read
   all 88 cases separately against the catalogues. For every case they gave: what was observed (no
   cause), fit or contradiction per difficulty, rivals, whether no catalogue entry fits,
   confidence, whether the catalogue's own questions would have told the case apart, and any
   catalogue claim the case shows to be wrong. `git status` was checked after each run: no
   repository change.
5. **Comparison.** I then opened the sealed interpretations and compared them with the two
   readings. I was not blind at this step.

Which source each case came from is in `data/review/external-evidence/k4-2-case-manifest.json`.
The repository is public, so learner answers and published interpretations are not committed;
they stay outside it, so later evaluators can still be kept blind.

## 2. The evidence

| Area                   | Cases | Holdout | Partly independent | Development | Studies |
| ---------------------- | ----- | ------- | ------------------ | ----------- | ------- |
| Decimals (DEC-001–003) | 50    | 42      | 0                  | 8           | 10      |
| PV-002                 | 38    | 17      | 18                 | 3           | 9       |

**Holdout sources:**

- **Decimals:** Owens & Menon 1991, Yıldız et al. 2011, Gorman & Way 2018, Gorman 2024, Roche &
  Clarke 2004, Roche 2005, Hunter & Anthony 2003, MacDonald 2008, Seah 2012.
  - Roche 2005 and Roche & Clarke 2004 use the same interviews, so they are not independent of
    each other.
- **PV-002:** Mathews 2025 (South Africa; the same six learners appear in Lavans 2025) and Behr 1976.

**Partly independent (PV-002):** Stott 2014, Graven et al. 2015, Chetty 2014, Morrison 2018 and
Ellemor-Collins & Wright 2009. Their research groups or supervisors overlap with sources used
when we built the catalogue.

**Development:** Resnick et al. 1988 (capped at 8 cases), Weitz 2012 and Graven et al. 2013.
These shaped the catalogue, so agreement with them proves little.

**Not reached:**

- Hosts that refused access: the UCT, Stellenbosch (Afrikaans) and Rhodes repositories, the PME
  archive and the Melbourne thesis.
- SciELO SA returned nothing on decimals.
- No Afrikaans cases were obtained. Mathews 2025 gives the only South African individual
  learners.

## 3. What the two readers found

**Agreement between the readers.**

- They gave the same direction on almost every case. Where their verdicts differed, it was mostly
  strength ("fits" against "partly fits"), or one reader not listing a difficulty the other
  rejected.
- Real direction differences were rare: DEC-C13, C20, C27 and C38. These are learners whose
  answers mix two patterns.
- Both readers marked most cases "ambiguous" or "insufficient evidence". The usual reasons were a
  single sitting, help given during the interview, or a paraphrased summary rather than full
  answers. This is the honest state of published case evidence.

**Against the published interpretations.**

| Group                                  | Cases                                                                                   | What happened                                                                                                                                                                                              |
| -------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Agreement, DEC-001 (longer is larger)  | DEC-C01, C46 (holdout); C31, C36, C37 (development)                                     | Authors read whole-number or "longer is larger" thinking; both readers chose DEC-001 independently                                                                                                         |
| Agreement, DEC-002 (shorter is larger) | DEC-C16 (holdout); C32, C33, C34, C38 (development)                                     | Authors read "more digits, smaller" or a fraction rule; both readers chose DEC-002                                                                                                                         |
| Agreement, no difficulty               | DEC-C35, C40, C41                                                                       | Authors read competent or flexible reasoning; both readers said no catalogue difficulty fits                                                                                                               |
| Agreement, PV-002                      | PV2-C10 (holdout); C25 (development); partly C05, C06                                   | Authors read counting single units, or a ten not seen as a unit; readers chose PV-002                                                                                                                      |
| Readers more cautious than the author  | DEC-C49, C44; PV2-C23, C26, C38                                                         | Author named a difficulty; readers said "cannot tell" from the published evidence. The author had more data (whole interviews, earlier sessions) than was printed                                          |
| Author's reading not in our catalogue  | DEC-C13, C20 (1.3 read as 1⅓ or ⅓); DEC-C42 ("oneths"); DEC-C19 (representing the zero) | Readers split or said "cannot tell", because the catalogue has no representation item and does not predict these answers                                                                                   |
| The authors disagree with each other   | PV2-C01 to C06 (Mathews 2025 compared with Lavans 2025, same learners)                  | One publication places a learner at Level 0 and the other says she shows high base-ten proficiency. Our readers mostly said "partly fits" or "ambiguous", which is appropriate                             |
| Different framework, not comparable    | Most PV-002 partly-independent cases (Stott, Morrison, Graven 2015 levels)              | Published levels (LFIN or Mathematics Recovery aspects) do not map onto one difficulty. No agreement or disagreement claimed                                                                               |
| Author doubts the task, not the child  | PV2-C33, C36                                                                            | The author thought the learners misunderstood what was asked. One learner said "Because that's how my teacher showed me". The catalogue does not cover counting in ones used as a taught way of explaining |

Most of the agreement on DEC-002 comes from development cases, so it proves little. The holdout
agreements are few: DEC-C01, C16, C46 and PV2-C10. This is far too little evidence to call any
difficulty validated.

## 4. Catalogue findings and how each ends

Both readers raised these on their own, unless marked "one reader". None is applied yet. All are
proposed changes to the draft catalogues, for founder approval before the next catalogue revision.

| #   | Finding                                                                                                                                                                                                                | Cases                            | Ends as               |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------- |
| 1   | DEC-001's main item (0,25 v 0,5) uses 0,5, which learners know as "a half". Whole-number readers got that pair right while getting other pairs wrong. Add a longer-is-smaller pair with no benchmark (e.g. 0,4 v 0,36) | DEC-C25, C28, C29, C30, C37      | fix + teacher review  |
| 2   | DEC-002's two items are not interchangeable. Learners who pick the shorter number only when the first digits tie fail 4,4 v 4,45 but pass 0,3 v 0,45                                                                   | DEC-C33, C34, C38                | fix + test            |
| 3   | DEC-003 joins two behaviours that come apart: leading zeros and trailing zeros. Its "0,50 v 0,5" pattern has no question, and its doNotInfer line is contradicted                                                      | DEC-C04, C07, C15, C16, C20      | fix                   |
| 4   | DEC-006's claim that a learner with only place-name trouble compares correctly is too strong. In one case the place-name confusion was itself the reason for longer-is-larger answers (one reader)                     | DEC-C18                          | fix                   |
| 5   | Reading 1,3 as 1⅓ or ⅓ shows in drawing and representation tasks while comparisons are right. Add a picture-choice representation item                                                                                 | DEC-C13, C19, C20                | test + teacher review |
| 6   | Right on every pair but wrong when ordering a set. Add an ordering item (3 or 4 decimals)                                                                                                                              | DEC-C39                          | test                  |
| 7   | Answers the catalogue does not predict: "oneths"; one hundredth written 0,100; a zero-count rule                                                                                                                       | DEC-C27, C42, C45                | teacher review        |
| 8   | Many cases are decided only by the learner's stated reason. The app has no child free text; tap-choice reasons (as in Stage 49b) may help (one reader)                                                                 | DEC-C14, C19, C25, C27           | open question 271     |
| 9   | Overcorrection runs both ways: help flipped one learner from shorter-is-larger to longer-is-larger. The catalogue only warns about the other direction                                                                 | DEC-C43, C05                     | fix                   |
| 10  | PV-002 is written as all-or-nothing, but learners show it in steps: adding ten on a decade, then off it, then tens and ones apart, then combined                                                                       | PV2-C02, C31, C32, C34, C35      | fix + teacher review  |
| 11  | The hidden-bundles items predict only "wrong". "6" for 6 bundles (each bundle counted as one) also fits PV-001                                                                                                         | PV2-C08, C11, C12, C14           | fix                   |
| 12  | The hidden-bundles "basis" overstates: answers are untimed, so a learner can count on in ones on their fingers after the cover                                                                                         | PV2-C31, C32                     | fix wording           |
| 13  | Missing prerequisites and rivals for PV-002: the number-word sequence and decade counting, reading numerals, missing-part reasoning, and counting in ones as a taught way of explaining                                | PV2-C03, C06, C25, C26, C33, C36 | teacher review        |
| 14  | "Quick right ten-more answers" weakens PV-002 too strongly: a digit rule gives the same answers (one reader)                                                                                                           | PV2-C12                          | fix                   |
| 15  | Difficulties co-occur in one learner (PV-001 with PV-002; DEC-001 with DEC-006). The catalogue treats rivals as alternatives                                                                                           | PV2-C09, C10; DEC-C31            | open question 272     |
| 16  | PV-004 calls English reversals outside the teens slips; one learner reverses repeatedly outside the teens (one reader)                                                                                                 | PV2-C10                          | teacher review        |

**Confirmed, no change:**

- Right written answers can hide counting in ones (PV2-C20, C25, C26).
- A single occasion can swing completely (PV2-C05).
- Success in the taught format did not carry over (PV2-C34).
- Passing comparisons hid misunderstanding (DEC-C08, C10, C13). The catalogue already warns
  about this.

## 5. Limitations

- **Small and narrow.** 88 cases from 19 studies. Two studies give 17 of the PV-002 cases, and
  only 4 holdout cases show clear agreement.
- **Not our learners.** Only six learners are South African, and none works in Afrikaans.
- **Second-hand.** Most cases are paraphrased summaries from one sitting, often with interviewer
  help. Under our own rules (standards 1.3) none of them is independent evidence.
- **Different grades.** Many decimal cases are Grades 4–5 or 7–8, outside Grade 6.
- **Different frameworks.** Many published readings use levels or frameworks that do not map
  onto one catalogue difficulty, so no agreement can be claimed for them.
- **Extraction errors are possible.** Example: PV2-C04 records 59 as wrong for 36 + 20 + 3, but 59
  is correct. The extractor matched test items to sums by inference, so that item is not used.
  Other source problems are noted in the case files: Yıldız's table names a different student
  from the text, and Owens & Menon list more interviewees than their method states.
- **Licences.** The Yıldız paper prints "© Elsevier" with no open licence. Most other sources are
  all rights reserved. Only short quotes were kept, and none is committed.
- **AI readers.** Both blind readers are AI, not teachers. Their agreement shows the catalogue
  reads consistently, not that it is right.
- **The comparison step was not blind.**

## 6. What this means

- **The catalogue entries are recognisable in real published cases.** DEC-001, DEC-002 and PV-002
  each match the authors' own readings in a few holdout cases.
- **But the evidence is far too thin to validate anything.** The clearest lesson is about the
  question sets, not the difficulty names: findings 1, 2, 5, 6 and 11 show that our own
  diagnostic items would have missed or misread real learners. Those are fixable now, as
  drafts.
- **Most published cases cannot be told apart with confidence**, even by careful readers. This
  supports the founder's direction (decision 268): Wraggies must teach the demonstrated gap well
  even when the cause stays uncertain, rather than wait for a confident label.

## 7. Outcome (founder, 22 December 2026)

K4.2 approved as complete. Findings 1–6, 9–12 and 14 are applied to the draft catalogues
(`d1-grade2-place-value.json`, `d2-grade6-decimals.json`). New draft questions: 0,4 v 0,36, an ordering task, a
picture of 1,3, and 0,50 v 0,5. Findings 7, 13 and 16 are kept for future teacher review and do not block development.
Decisions 271 and 272 are approved in principle. **The K4 research phase is closed.** K4.3 to K4.6 will not be started.
