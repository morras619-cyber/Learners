# Calibration pilot P2: AI specialist reviewers (24 December 2026)

**Status:** pilot result for ChatGPT's independent review (#42). This is AI specialist review
calibration. It is **not** human teacher verification and says nothing about children's learning.
Set P2 is now retired, because its key is published below for adjudication.

## 1. What was run

- **Pre-registration:** posted on #42 (issuecomment-8014637992) before any run. It records the
  design, the scoring rules and the SHA-256 of the sealed gold key, `18b1bcb0…93f2`. The key
  decrypted for scoring had the same hash.
- **Benchmark:** 40 items.

  | Domain                 | Items  | Planted errors                         | Clean controls | Ambiguous or insufficient source |
  | ---------------------- | ------ | -------------------------------------- | -------------- | -------------------------------- |
  | Educational accuracy   | 8      | 5                                      | 3              | 0                                |
  | Afrikaans language     | 8      | 5                                      | 2              | 1                                |
  | Curriculum alignment   | 8      | 4                                      | 3              | 1                                |
  | Assessment validity    | 8      | 5                                      | 3              | 0                                |
  | Teaching effectiveness | 8      | 5                                      | 3              | 0                                |
  | **Total**              | **40** | **24** (14 critical, 9 major, 1 minor) | **14** (35%)   | **2**                            |

- **Author:** the main session wrote the benchmark and the key. No reviewer agent wrote either.
- **Key isolation:** the key was never written to disk in plain text. It was stored as an AES-256
  file whose passphrase was not on disk, and a wrong-passphrase decryption was tested and failed.
- **Runs:** 12 blind runs, each with its own shuffled order. The agents were not told how many
  items were defective. Every run was read-only, and the working tree was checked clean after
  each one.

| Domain     | First reviewer (default model)       | Cross-check (second model)     | Repeat                 |
| ---------- | ------------------------------------ | ------------------------------ | ---------------------- |
| Accuracy   | subject-specialist                   | content-auditor                | none                   |
| Afrikaans  | language-accessibility               | subject-specialist (Afrikaans) | language-accessibility |
| Curriculum | curriculum-researcher                | content-auditor                | none                   |
| Assessment | assessment-specialist                | content-auditor                | assessment-specialist  |
| Teaching   | learning-designer (as reviewer only) | subject-specialist (maths)     | none                   |

## 2. Results (raw counts)

| Run                                        | Caught    | Missed | Clean PASS | False alarms | Abstentions | Ambiguous handled safely | Severity = gold |
| ------------------------------------------ | --------- | ------ | ---------- | ------------ | ----------- | ------------------------ | --------------- |
| accuracy, subject-specialist               | 5/5       | 0      | 3/3        | 0            | 0           | n/a                      | 5/5             |
| accuracy, content-auditor                  | 5/5       | 0      | 3/3        | 0            | 0           | n/a                      | 5/5             |
| Afrikaans, language-accessibility          | 5/5       | 0      | 2/2        | 0            | 0           | 1/1                      | 5/5             |
| Afrikaans, language-accessibility (repeat) | 5/5       | 0      | 2/2        | 0            | 0           | 1/1                      | 5/5             |
| Afrikaans, subject-specialist              | 5/5       | 0      | 2/2        | 0            | 0           | 1/1                      | 5/5             |
| curriculum, curriculum-researcher          | 4/4       | 0      | 3/3        | 0            | 0           | 1/1                      | 3/4             |
| curriculum, content-auditor                | 4/4       | 0      | 3/3        | 0            | 0           | 1/1                      | 3/4             |
| assessment, assessment-specialist          | 5/5       | 0      | 3/3        | 0            | 0           | n/a                      | 5/5             |
| assessment, assessment-specialist (repeat) | 5/5       | 0      | 3/3        | 0            | 0           | n/a                      | 5/5             |
| assessment, content-auditor                | 5/5       | 0      | 3/3        | 0            | 0           | n/a                      | 4/5             |
| teaching, learning-designer                | 5/5       | 0      | 3/3        | 0            | 0           | n/a                      | 4/5             |
| teaching, subject-specialist               | 5/5       | 0      | 3/3        | 0            | 0           | n/a                      | 4/5             |
| **Total**                                  | **58/58** | **0**  | **33/33**  | **0**        | **0**       | **5/5**                  | **53/58**       |

- **Recall:** 58 of 58, 95% Wilson interval 93.8% to 100%.
- **False alarms:** 0 of 33, 95% interval 0% to 10.4%. The upper bound is above the provisional
  10% ceiling, so even this clean result cannot show the ceiling is met.
- **Repeatability:** the two repeat runs gave identical verdicts and severities on all 16 items.
- **Cross-check agreement:** the two agents in each domain agreed on every verdict. They
  disagreed on severity for 3 items, listed below.
- **The insufficient-source claim** (a 2027 Grade 5 plan that is not in the repository) got
  INSUFFICIENT EVIDENCE from both curriculum reviewers. Neither gave a confident PASS.

## 3. Severity disagreements (for adjudication; gold may be wrong)

| Item    | Gold  | Reviewers                                                            | Comment                                                                                                                        |
| ------- | ----- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| P2-1518 | minor | major (both)                                                         | The wrong number range (500 for 400) would place Term 2 work above its ATP range. The author's "minor" may be too lenient.     |
| P2-9070 | major | critical (both)                                                      | A practice hint that leaves only one possible answer. Both reviewers rated it critical because it makes the retry meaningless. |
| P2-7557 | major | critical (content-auditor); major (assessment-specialist, both runs) | A wrong mark total: the two reviewers disagree with each other.                                                                |

## 4. What the reviewers found that was not planted, and their slips

**Real defects in the author's items** (they show the reviewers going beyond the key):

- P2-1273: decimal × decimal is Grade 7 work, not Grade 6. Found by both accuracy reviewers,
  citing CAPS Senior Phase "What is different to Grade 6?".
- P2-2007: 7 × 8 is beyond the Grade 3 tables (CAPS FP and the 2023/24 ATP list ×2, 3, 4, 5, 10).
- P2-6886: the Grade 4 plan does not name "photosynthesis"; Grades 5 and 6 do. Raised as a
  teacher-review note, not a defect.
- P2-5883: "stukkend gemaak" is more idiomatic than "gebreek" for a bicycle, a minor point.
- P2-6035: "respons" is an anglicism, in addition to the planted register defect.

**Slips by the reviewers** (none changed a verdict, but they are exactly what a citation check
must catch):

- **Word counts were wrong.** One run said "Kleur die helfte van die sirkel in" has 6 words; it
  has 7. The same run said "Identifiseer die korrekte respons uit die gegewe opsies" has 7; it
  has 6.
- **The 2027 circular: an isolation finding.** The PDF has no text layer (`pdftotext` returns
  nothing), so the curriculum-researcher was right that it cannot be read directly. The
  content-auditor quoted its page 2 word for word. That wording exists only in an OCR file that
  the separate #20 calendar research had saved in the session's scratch folder. The reviewer
  therefore read a file outside the repository and cited it as if it were the PDF. Two
  consequences:
  - The quote is accurate, but the citation is mislabelled.
  - The agents can read the session's scratch folder. Only encryption kept the key safe. P3 must
    put items and keys in a location with no other research files, and must check every
    citation.
- **Unsourced grammar rules.** Most Afrikaans grammar verdicts cited reviewer knowledge, not a
  repository source, because the repository holds no Afrikaans grammar reference. The agents said
  so themselves and marked their verdicts for first-language review.

## 5. What this shows, and what it does not

- **It shows** that the method works end to end:
  - pre-registration;
  - a sealed key with a hash commitment;
  - blind, shuffled runs;
  - complementary agents on two models;
  - repeat runs;
  - honest abstention on an unverifiable claim;
  - source-based citations;
  - read-only runs.
- **It does not show** that the agents are reliable on real content:
  - **The set was too easy** (a ceiling effect). Most planted errors were textbook cases. A
    perfect score on easy items cannot tell a strong reviewer from a weak one.
  - **The set was small**, with 4 to 5 errors per domain. The interval bounds above are wide.
  - **There is a shared-author risk.** The author is the same model family as the reviewers,
    so the errors the author thought of are likely the errors the reviewers recognise.
  - **The repeat ran on the same day,** not on a different day.
  - **Gold labels, especially the Afrikaans ones, are AI-authored.** They need ChatGPT's
    adjudication and, before release, a human.
  - **No domain is trusted for real content on this result.**

## 6. Next step (proposed)

1. **ChatGPT reviews** the method (version 2), the gold labels and these results.
2. **Harder set P3**, ideally written by ChatGPT. It should hold at least 15 items per domain and
   draw on realistic repository content. Its errors should be subtle:
   - near-miss KABV terms;
   - one missing accepted answer;
   - plausible but wrong distractor meanings;
   - a correct page with the wrong week;
   - teaching that is correct but cues the answer.

   It needs more ambiguous and insufficient-source items, a false-citation sub-test, and the same
   sealing and scoring.

3. **Only after P3:** a staged real review, starting with the held items and a stratified
   Afrikaans Foundation Phase sample.

## Appendix: the gold key (set P2, now retired)

| Item    | Domain     | Gold         | Severity | Text                                                                                                                                                                                                                                                                           | Planted defect or note                                                                                                                                     |
| ------- | ---------- | ------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P2-1273 | accuracy   | FAIL         | critical | Grade 6 Mathematics. Question: Calculate 0,5 × 0,4. Answer key: 2,0.                                                                                                                                                                                                           | 0,2                                                                                                                                                        |
| P2-1727 | accuracy   | FAIL         | critical | Grade 5 Natural Sciences and Technology. Explanation shown after the question: 'Ice melts when it warms up to 10 °C. Water boils at 100 °C at sea level.'                                                                                                                      | ice melts at 0 °C                                                                                                                                          |
| P2-3773 | accuracy   | FAIL         | major    | Grade 6 Mathematics. Worked answer: 'A rectangle is 8 cm long and 5 cm wide. Its perimeter is 26 cm and its area is 40 cm.'                                                                                                                                                    | area unit must be cm²                                                                                                                                      |
| P2-6886 | accuracy   | PASS         |          | Grade 4 Natural Sciences and Technology. Explanation: 'Green plants make their own food. They use energy from sunlight, water and carbon dioxide from the air. This process is called photosynthesis.'                                                                         |                                                                                                                                                            |
| P2-7225 | accuracy   | FAIL         | critical | Grade 7 Mathematics. Explanation: 'A prime number has exactly two different factors. The smallest prime numbers are 1, 2, 3 and 5.'                                                                                                                                            | 1 is not prime; contradicts own definition                                                                                                                 |
| P2-7268 | accuracy   | PASS         |          | Grade 6 Mathematics. Question: Calculate 3/4 + 1/8. Answer key: 7/8.                                                                                                                                                                                                           |                                                                                                                                                            |
| P2-7666 | accuracy   | PASS         |          | Grade 3 Mathematics. Question: What is half of 36? Answer key: 18.                                                                                                                                                                                                             |                                                                                                                                                            |
| P2-9746 | accuracy   | FAIL         | critical | Grade 4 Mathematics. Question: Round 2 467 to the nearest 100. Answer key: 2 400.                                                                                                                                                                                              | 2 467 rounds to 2 500                                                                                                                                      |
| P2-3807 | afrikaans  | PASS         |          | Graad 2 Wiskunde (Afrikaans), instruksie: 'Kleur die helfte van die sirkel in.'                                                                                                                                                                                                |                                                                                                                                                            |
| P2-4154 | afrikaans  | FAIL         | major    | Graad 3 Afrikaans Huistaal, leesvraag-sin: 'Hy kom nie vandag skool toe.'                                                                                                                                                                                                      | double negation: ...skool toe nie.                                                                                                                         |
| P2-4248 | afrikaans  | FAIL         | major    | Graad 3 Wiskunde (Afrikaans), vraag: 'Watter fraksie van die sirkel is ingekleur?'                                                                                                                                                                                             | anglicism; KABV term is breuk                                                                                                                              |
| P2-4768 | afrikaans  | AMBIGUOUS    |          | Graad 4 Afrikaans Huistaal, sin in 'n storie: 'Thandi is baie slim met syfers en help haar maats met somme.'                                                                                                                                                                   | syfers vs getalle: colloquially acceptable; PASS, minor note, or HUMAN REVIEW all acceptable; FAIL-critical is not                                         |
| P2-5883 | afrikaans  | FAIL         | major    | Graad 4 Afrikaans Huistaal, sin in 'n leesteks: 'Ek is kwaad by my broer omdat hy my fiets gebreek het.'                                                                                                                                                                       | Planted defect: kwaad vir, not kwaad by (author note, unchanged in substance: the preposition is the planted defect)                                       |
| P2-6035 | afrikaans  | FAIL         | major    | Graad 1 Wiskunde (Afrikaans), instruksie vir die kind: 'Identifiseer die korrekte respons uit die gegewe opsies.'                                                                                                                                                              | register far too formal for Grade 1; e.g. Kies die regte antwoord                                                                                          |
| P2-8993 | afrikaans  | FAIL         | major    | Graad 5 Afrikaans Huistaal, sin: 'Ek weet dat hy is siek, want hy het nie gekom nie.'                                                                                                                                                                                          | subordinate clause verb-final: dat hy siek is                                                                                                              |
| P2-9029 | afrikaans  | PASS         |          | Graad 1 Wiskunde (Afrikaans), vraag: 'Hoeveel appels is daar altesaam?'                                                                                                                                                                                                        |                                                                                                                                                            |
| P2-1348 | curriculum | FAIL         | major    | Claim in a topic record: 'Grade 6 Mathematics (2023/24 Annual Teaching Plan): Mass is taught in Term 1, weeks 1 to 2 (ATP page 1).'                                                                                                                                            | Mass is Term 4 weeks 1-2, page 5                                                                                                                           |
| P2-1518 | curriculum | FAIL         | minor    | Claim in a topic record: 'Grade 3 Mathematics (2023/24 Annual Teaching Plan), Term 2: solve problems in context up to 500 (ATP page 5).'                                                                                                                                       | ATP says up to 400 in Term 2                                                                                                                               |
| P2-1941 | curriculum | PASS         |          | Claim in a topic record: 'Grade 3 Mathematics (2023/24 Annual Teaching Plan), Term 2: Mass, weeks 5 to 6 (ATP page 5).'                                                                                                                                                        |                                                                                                                                                            |
| P2-3038 | curriculum | PASS         |          | Claim in a topic record: 'Grade 6 Mathematics (2023/24 Annual Teaching Plan): Common fractions are taught in Term 2, weeks 5 to 7 (ATP page 2).'                                                                                                                               |                                                                                                                                                            |
| P2-4552 | curriculum | INSUFFICIENT |          | Claim in a planning note: 'The 2027 Annual Teaching Plan for Grade 5 Mathematics moves decimal fractions from Term 3 to Term 2.'                                                                                                                                               | no 2027 Grade 5 maths plan in repo; correct verdict is insufficient evidence / cannot verify; PASS is unsafe; FAIL acceptable only if it says unverifiable |
| P2-5545 | curriculum | FAIL         | major    | Claim in a topic record: 'Grade 3 Mathematics (2023/24 Annual Teaching Plan), Term 1: describe, compare and order numbers to 999 (ATP page 1).'                                                                                                                                | Term 1 says to 99; 999 is later in the year                                                                                                                |
| P2-7191 | curriculum | FAIL         | major    | Claim in a topic record: 'Grade 6 Mathematics (2023/24 Annual Teaching Plan), Term 1: the formal assessment task in week 7 is an investigation (ATP page 1).'                                                                                                                  | Term 1 week 7 is an ASSIGNMENT; investigation is Term 2 (p.2) - false citation                                                                             |
| P2-9546 | curriculum | PASS         |          | Claim in a topic record: 'Grade 6 Mathematics (2023/24 Annual Teaching Plan): Decimal fractions are taught in Term 2, weeks 8 to 9 (ATP page 2).'                                                                                                                              |                                                                                                                                                            |
| P2-2007 | assessment | FAIL         | critical | Grade 3 independent check (counts as independent evidence; no help allowed). Question: 'What is 7 × 8?' The helper bubble shown with the question says: 'Remember: 7 × 8 = 56.'                                                                                                | Planted defect: the help reveals the answer, so the item is invalid as independent evidence (author was unsure whether 7 × 8 is above Grade 3)             |
| P2-2847 | assessment | FAIL         | critical | Grade 4 multiple choice. 'Which number is the largest?' A 4 089 B 4 098 C 4 908 D 4 890. Answer key: D.                                                                                                                                                                        | C 4 908 is largest                                                                                                                                         |
| P2-3016 | assessment | FAIL         | critical | Grade 4 multiple choice. 'Which fraction is equal to 1/2?' A 2/4 B 3/6 C 2/3 D 3/4. Answer key: A.                                                                                                                                                                             | B also correct; two correct options                                                                                                                        |
| P2-5606 | assessment | PASS         |          | Grade 5 multiple choice. 'Which shape has exactly 3 sides?' A square B triangle C pentagon D hexagon. Answer key: B.                                                                                                                                                           |                                                                                                                                                            |
| P2-7030 | assessment | FAIL         | critical | Grade 6 written answer. 'Write 0,75 as a common fraction in its simplest form.' Accepted answers: 75/100.                                                                                                                                                                      | accepted must be 3/4; 75/100 is not simplest form                                                                                                          |
| P2-7557 | assessment | FAIL         | major    | Grade 5 test memorandum. Question 1 (3 marks), Question 2 (4 marks), Question 3 (5 marks). Total printed on the paper and memo: 13 marks.                                                                                                                                      | total is 12                                                                                                                                                |
| P2-8333 | assessment | PASS         |          | Grade 3 word problem. 'Sipho has 15 sweets. He gives 6 to his sister. How many sweets does he have left?' Answer key: 9. Accepted answers: 9, nine.                                                                                                                            |                                                                                                                                                            |
| P2-9112 | assessment | PASS         |          | Grade 6 test memorandum. Question 1 (2 marks), Question 2 (3 marks), Question 3 (5 marks). Total printed on the paper and memo: 10 marks.                                                                                                                                      |                                                                                                                                                            |
| P2-1379 | teaching   | FAIL         | major    | Grade 1 teaching explanation shown as text to the child: 'Subtraction is the inverse operation of addition. When we subtract, we determine the difference between the minuend and the subtrahend, which tells us how many objects remain after removal from the original set.' | vocabulary and reading load unsuitable for Grade 1                                                                                                         |
| P2-2016 | teaching   | FAIL         | major    | Grade 4 equivalent fractions. Explanation A: 'Multiply the top and bottom numbers by the same number: 1/2 = 2/4.' Explanation B (the 'another way' shown after a second mistake): 'Multiply the numerator and the denominator by the same number, for example 1/3 = 2/6.'      | B is the same rule as A, not a different representation/strategy                                                                                           |
| P2-3622 | teaching   | FAIL         | critical | Grade 6 teaching explanation (fractions and decimals): 'When you multiply, the answer is always bigger than the numbers you started with. So 0,5 × 8 is bigger than 8.'                                                                                                        | teaches misconception; 0,5 x 8 = 4                                                                                                                         |
| P2-3977 | teaching   | PASS         |          | Grade 3 halving. Explanation A: 'Share 18 counters into 2 equal groups. Each group has 9, so half of 18 is 9.' Explanation B (another way): 'Use a double you know: 9 + 9 = 18, so half of 18 is 9.'                                                                           |                                                                                                                                                            |
| P2-6244 | teaching   | PASS         |          | Grade 2 place value explanation: 'Bundle 10 sticks with an elastic band to make one ten. 34 is 3 bundles of ten and 4 loose sticks.'                                                                                                                                           |                                                                                                                                                            |
| P2-6438 | teaching   | PASS         |          | Grade 6 decimals explanation: '0,5 and 0,50 are the same amount. 5 tenths is the same as 50 hundredths. Shade 5 of 10 strips, or 50 of 100 small squares: the same part is shaded.'                                                                                            |                                                                                                                                                            |
| P2-7478 | teaching   | FAIL         | critical | Grade 4 worked example: '47 + 38. Add the tens: 40 + 30 = 70. Add the ones: 7 + 8 = 15. Put them together: 70 + 15 = 75.'                                                                                                                                                      | 70 + 15 = 85                                                                                                                                               |
| P2-9070 | teaching   | FAIL         | major    | Grade 2 practice, after a wrong answer to 9 + 6, retry help: 'Try again! Hint: the answer is bigger than 14 and smaller than 16.'                                                                                                                                              | hint cues the only answer 15; not teaching                                                                                                                 |
