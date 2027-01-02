# MIF2 continuation: independent AI review of the teacher packs and catalogues

Step 3 of the founder's plan of 21 December 2026 (framework section 10.14). **This is AI preparation,
not teacher validation.** No teacher has seen any of this material.

## What was reviewed

- Teacher review packs: `data/review/teacher-packs/mif2-teacher-review-1.json`, generated into
  `docs/review/teacher-packs/` by `scripts/review/teacher-packs.ts`.
- Difficulty catalogues: `data/curriculum/difficulties/catalogues/d1-grade2-place-value.json` (5
  difficulties) and `d2-grade6-decimals.json` (7 difficulties).

## How

Five read-only reviewer agents worked independently and in parallel, each from its own brief, without
the author's conclusions:

| Reviewer               | Looked at                                                                          | Verdict                                                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| subject-specialist     | mathematical accuracy of every key, prediction and teaching step                   | 17 findings (4 errors)                                                                                  |
| assessment-specialist  | whether questions separate explanations, false positives, overfitting, Part 1 bias | 18 findings; separating questions FAIL, evidence tiers FAIL, Part 1 blindness PASS, Part 3 human review |
| curriculum-researcher  | CAPS, ATP and KABV references, grades, terms, ranges                               | 17 findings; 4 CAPS and ATP disagreements                                                               |
| language-accessibility | English and Afrikaans wording, reading load, the packs as Word documents           | 26 findings; all Afrikaans needs a first-language teacher                                               |
| content-auditor        | answer keys recomputed, DOIs checked on Crossref and doi.org, scenario codes       | 1 invented title, 1 missing title, duplicates, range errors; 32 of 35 pack questions PASS               |

The working tree was fingerprinted before the reviewers ran and compared afterwards: no reviewer
changed a file, so every run counts. Overlapping findings were merged.

## Findings and how each ended

Every finding ends as a fix, a test, or a teacher-review or open-question line (CLAUDE.md).

### Fixed in the data

| Where                        | Finding                                                                                                      | Fix                                                                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| D2 DEC-003                   | "0,05 or 0,5?" predicted 0,5 for longer-is-larger, but reading digits as whole numbers gives "the same"      | prediction corrected; DEC-001 now separated by the non-zero pair                                                           |
| D2 DEC-002                   | the ordering transfer check (0,4; 0,35; 0,5) comes out right under shorter-is-larger                         | now 0,4; 0,45; 0,5                                                                                                         |
| D2 DEC-007                   | "ten R2,50 coins": there is no R2,50 coin                                                                    | "ten lots of R2,50 (a R2 coin and a 50c coin each)"                                                                        |
| D2 DEC-007                   | estimate prediction contradicted its own "weakens" line; DEC-003 prediction had no basis; same sum repeated  | treated as a procedure; strengthens and weakens rewritten; new numbers (3,4 x 10)                                          |
| D2 DEC-003, DEC-004, DEC-005 | labelled research-supported with no source read first-hand                                                   | now experimental until the library check                                                                                   |
| D2 DEC-005                   | the pre-aligned sum separated nothing; one example needed two errors at once                                 | no padding zero; purpose stated honestly; example replaced                                                                 |
| D2 DEC-006                   | two questions with identical text would count as two checks                                                  | second one now asks 34 hundredths                                                                                          |
| D2 DEC-003                   | the whole-number rival was mislabelled (face value); 4 006 rejected                                          | relabelled "placeholder"; 4 006 accepted                                                                                   |
| D2 curriculum                | "x1 000 is Grade 7" not in the ATP; CAPS p.261 uses it in Grade 6; number lines are in Grade 6 (IP p.292)    | reworded; number-line notes corrected in the catalogue and the pack                                                        |
| D2 transfer checks           | measurement and percentages fall in later terms than Term 2                                                  | term notes added                                                                                                           |
| D1 PV-004                    | English says "forty-six" tens first, so 64 does not fit the difficulty in English                            | English versions use a teen (seventeen / 71); results kept per language                                                    |
| D1 PV-002                    | counting in ones gives the right answer while the picture is in view; 8 loose sticks too many to see at once | 3 loose sticks; prediction now "right but slow"; working memory added as a rival                                           |
| D1 build questions           | keys rejected correct builds (3 tens and 16 ones is 46); 105 is beyond Grade 2                               | "a build worth 46"; the hundreds question removed and replaced by 73                                                       |
| D1 Term 1 questions          | 35, 48, 58 and 29 are above the Term 1 range (to 25)                                                         | numbers lowered or questions moved to Term 2                                                                               |
| D1 PV-003                    | p.251 is Grade 2 Term 2, not Term 4; 102 is above the ATP writing range                                      | two-digit question added (seventy-three / 703); 102 kept with a range note; open question                                  |
| D1 PV-001                    | the beans question uses the very words the vocabulary rival doubts; 30 taps is a heavy load                  | reworded; vocabulary separated only by a teacher; counting load added as a rival                                           |
| D1 PV-005                    | guessing and addition missing as rivals; CAPS p.253 already teaches non-standard splits                      | both added; CAPS p.253 cited; objective corrected to G2-T2-06-03                                                           |
| D1 PV-002 transfer           | 34c and 1c coins cannot be made with South African coins                                                     | R10 notes and R1 coins                                                                                                     |
| D1 sources                   | Herzog & Fritz (2022) title was invented; Hewitt & Alajmi had no title; Graven co-authors unconfirmed        | titles taken from Crossref; Graven marked for a library check                                                              |
| Both catalogues              | written answers had no list of accepted forms (1,30; R3,3; 4 006)                                            | accepted forms listed for every written question                                                                           |
| Pack Afrikaans               | "(or tap to place)" and the ruler marks missing in Afrikaans                                                 | added                                                                                                                      |
| Pack questions               | "copied backwards" impossible; the 17 answer misfiled; three-choice question showed two; "as above" notes    | corrected; choices now shown; every note stands on its own                                                                 |
| Pack curriculum notes        | conservation is in CAPS (FP p.212, p.93); facts to 15 are Term 3 in CAPS; paraphrases unlabelled; p.217      | cited; disagreement stated; marked "Summary, not a quotation"; p.253                                                       |
| Pack Part 1                  | "typical of real ones" was unverified and could anchor the teacher                                           | "made up for this review; not taken from real learners"                                                                    |
| Pack Part 2                  | "we think this may..."; six ratings on one line; one answer line                                             | "we think the learner may..."; a table per question; room for three lines                                                  |
| Pack Part 3                  | no "not enough evidence" choice; "set aside" unexplained; question notes hidden; vague wording               | choice added, plus "What would you conclude instead?"; explained; each learner lists the notes for its questions; reworded |
| Pack scenarios               | too clean (overfitting); Learner E in Term 2 given a Term 3 sum; a sentence answer a child cannot type       | two mixed learners added (one end-reading among right answers; one slip among right decimals); Term 3; "writes 'can't'"    |
| Pack titles and Word files   | "Wraggies" means nothing to a teacher; no document title or language                                         | "Teacher review of a maths learning app"; README marked coordinator-only; title and en-ZA set                              |

### New tests (`scripts/review/catalogues.test.ts`, `scripts/review/teacher-packs.test.ts`)

- Two predictions separate explanations only if they share no alternative ("the same or 0,05" does
  not separate from "the same"), and neither is "any".
- No two catalogue questions have the same text.
- Every written question lists its accepted answers.
- Every Grade 2 question stays within the number range of the term it is first asked, or says why.
- A language-specific difficulty asks English learners about a teen number.
- Every difficulty says one answer never establishes it.
- Part 3 offers "not enough evidence to say" and asks what the teacher would conclude instead.
- Each pack contains at least one learner with mixed answers.
- The two cases where our own rules fall short (below) are put to the teacher directly.

### Put to teachers (in the packs)

- **Learner D (Foundation, Part 3):** our frozen r2 rules say "likely", although two explanations
  are still open (not yet taught, CAPS FP p.439; did not notice the start). By our own written
  standard this should not be "likely". The question is asked directly; the r2 rules are not changed
  (frozen).
- **Learner R (Grade 6, Part 3):** one ambiguous answer holds back a conclusion about two consistent
  subtraction answers. Asked directly.
- Yes/no and two-option questions for Grade 2; tapping 30 beans; whether "5" can be face value for
  "2 tens and 3 ones"; whether shorter-is-larger learners shade grids wrongly; the frozen English
  "Put 5 more"; Afrikaans number names (vierhonderd-en-ses?), "tiene-stafies", "bene", "ongeveer",
  "Hoeveel is die 4 in 46 werd?"; whether DEC-004 and DEC-005 are one difficulty.

### Open questions for the founder

Open questions 254-263 in `docs/open-questions.md`; 259-263 were added by this review: response time,
CAPS and ATP disagreements, the decimal point, read-aloud audio, and the two r2 readings above.

## What this review cannot show

It checks that the material is internally consistent, mathematically right and faithful to the
documents. It cannot show that any difficulty exists in South African classrooms, how common it is,
or that any question or teaching approach works with children. Only teachers, and later a consented
pilot, can.

## Founder review findings (21 December 2026) and how each ended

The founder approved K0 to K3 as draft research and preparation, not teacher-validated content,
and found six more issues in the catalogues. Each one is now fixed and has a test.

| Finding                                                            | Fix                                                                                                                                                                                                                                                    | Test (`scripts/review/catalogues.test.ts`)                     |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| PV-002 said 31 one-cent coins make R31                             | The pattern now reads "31 R1 coins, with no R10 notes used".                                                                                                                                                                                           | (data fix; the money transfer steps were replaced, see below)  |
| PV-002 assumed a slow answer means weak place value                | The question that needed answer speed was removed. A smaller hidden-picture question (2 bundles and 1 stick) now separates forgetting from counting in ones. "A slow answer is not evidence" is in doNotInfer.                                         | answer speed is never evidence                                 |
| PV-003 taught and checked numbers past the Grade 2 bound           | The 102 items are withheld from learner use (Grade 2 bound 99 in the curriculum authority). New in-range choice question with 73, 703 and 37. Teaching, independent and transfer checks now stay within two-digit numbers. PV-003 is now experimental. | range test (withheld, not just a note); curriculum holds       |
| PV-004 proposed invented temporary number names                    | Removed. The alternative is now a hundred chart: find the row (tens), then the place along it (ones), then write.                                                                                                                                      | no invented temporary number names                             |
| PV-001's 30-bean tapping task had heavy counting and motor demands | The learner now chooses one of three pictures (3, 30 or 5 beans circled) instead of tapping 30 beans.                                                                                                                                                  | (data fix; the question still separates the rivals, as tested) |
| Retention checks repeated familiar questions                       | All 12 retention checks now use a fresh example (new numbers and a new picture or context) about three weeks later.                                                                                                                                    | retention checks use fresh examples                            |

Founder decisions applied at the same time:

- CAPS/ATP differences are resolved by the existing curriculum authority, and unresolved items
  are withheld (`data/curriculum/difficulties/catalogues/curriculum-holds.json`: 2 catalogue
  questions and 7 frozen r2 probes, with the r2 files unchanged). Grade 2 money, which is not yet
  in the authority, was replaced in three teaching steps, and a percentage transfer step was
  replaced in DEC-006. Decimal number lines were replaced in two teaching alternatives because
  their placement is unresolved.
- Decimal answers are accepted with a comma or a point when they can only be read one way. Every
  accepted comma form now lists its point twin, and ambiguous forms such as 1,250 are refused.
- No response-time data. Teacher recruitment deferred. The two frozen r2 shortcomings stay as
  unresolved findings.
