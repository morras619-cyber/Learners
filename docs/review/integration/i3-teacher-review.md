# Grade 6 fractions teaching journeys: CAPS and teaching review (10 December 2026)

Founder request: "We really need to ensure that it follows the exact CAPS per grade and the exact
teaching required. Do not slip up on this."

**Who reviewed.** Three specialist agents, reading only, each as an experienced Grade 6 teacher:

- the curriculum researcher (CAPS 2011 IP Mathematics and the Grade 4–7 ATPs, quoted with pages);
- the content auditor (re-worked every lesson, explanation and picture, and ran every question
  generator with 400 seeds);
- the language reviewer (English and Afrikaans, against KABV).

No files were changed by any reviewer (`git status` checked after each).

**How far to trust it.** The content auditor and language reviewer have passed their trust test
(canary set 1). The curriculum researcher has not had one yet, so the main session checked its
key quotes against the PDFs itself. Every finding below marked "confirmed" was checked by the
main session against the source or the code. All of this is **AI-checked**, not
teacher-approved. The content stays "draft, not yet teacher-reviewed" until a human teacher signs
it off.

Page numbers are the numbers printed on the page. For the CAPS PDF, the PDF page is the printed
page + 5.

## A. Errors to fix (confirmed)

| #   | Problem                                                                                                                                                                                                                                                                                                                                                         | Source                                                                                                                                                                                                   | Where                                                                                     | Frozen file?                                   |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------- |
| A1  | **False worked step.** For "5/6 − 1/3" the step shows "Then 2/6 − 5/6 = 3/6". The two fractions are written in the wrong order when the first one has the bigger bottom number. This happens in about 1 in 4 of these subtraction questions, and it models the very mistake we teach against.                                                                   | Arithmetic (confirmed in code)                                                                                                                                                                           | `src/diagnosis/generators.ts` `sumStep`                                                   | **Yes**                                        |
| A2  | **Simplifying is assessed.** The `simplify` check marks 6/8 wrong for 12/16, and lesson FR6-EQUIV 2 teaches "this is called simplifying". It is used as evidence in EQUIV_ADDS_SAME_NUMBER journeys.                                                                                                                                                            | CAPS p.227: "It is not expected that learners know rules for simplifying fractions or for converting between mixed numbers and fraction forms." Grade 7 ATP p.1: "write fractions in the simplest form". | generator `simplify`; `data/engine/grade6-fractions-check-kinds.json`; lesson FR6-EQUIV 2 | generator and lesson: **yes**; check kinds: no |
| A3  | **Converting mixed numbers ⇄ improper fractions is assessed** (`mixed-to-improper`, `improper-to-mixed`), and lesson FR6-MIXED 2 teaches "2 3/4 = 11/4". This contradicts our own idea I4, which deliberately teaches no conversion.                                                                                                                            | CAPS p.227 (same quote). Grade 7 ATP p.1: "Convert mixed numbers to common fractions in order to perform calculations with them".                                                                        | generators; lesson FR6-MIXED 2; skill journeys take every FR6-MIXED kind                  | generator and lesson: **yes**; pack: no        |
| A4  | **Fractions of amounts only ever have whole-number answers.** Grade 6 must also include answers that are fractions or mixed numbers (e.g. 1/4 of 18). As built, FR6-OF only tests Grade 5 content.                                                                                                                                                              | CAPS p.227: "In Grade 6 learners should do examples in which the answer can be a whole number, a fraction or a mixed number e.g. What is 1/4 of 18?" Grade 5 ATP p.3: "…which result in whole numbers".  | generator `ofWhole` (the number is always a multiple of the bottom number)                | **Yes**                                        |
| A5  | **Grouping and sharing problems are missing**, e.g. "how many 3/4 m pieces fit in 6 m?" or "3 pizzas shared by 4 people".                                                                                                                                                                                                                                       | Grade 6 ATP p.2: "Solve problems in contexts involving common fractions, including grouping and sharing". CAPS p.227 (division and fractions).                                                           | no generator, lesson or check covers it                                                   | new content                                    |
| A6  | **Wrong South African money fact:** "Four 25c coins make R1". There is no 25c coin.                                                                                                                                                                                                                                                                             | South African coins in use: 10c, 20c, 50c, R1, R2, R5                                                                                                                                                    | `grade6_fractions_ideas.json` I6 explanation B                                            | no                                             |
| A7  | **Some story checks cannot show the mix-up they confirm.** A child can be confirmed "can do it alone" without meeting the mix-up in a new context. Example: PART_TO_PART is checked by "who walked further, 2/3 km or 2/5 km?"; the OF\_\* mix-ups by `of-missing-whole`, which can show only one of them.                                                      | Assessment rule (application check must reveal the mix-up)                                                                                                                                               | `grade6-fractions-check-kinds.json`                                                       | no                                             |
| A8  | **Idea I1 does not teach what it is first used for.** The mix-up "adds the tops and the bottoms" goes to I1 first, but neither I1 explanation shows adding fractions.                                                                                                                                                                                           | Teaching                                                                                                                                                                                                 | `grade6_fractions_ideas.json` I1; `MIX_UP_IDEAS`                                          | no                                             |
| A9  | **Afrikaans terms differ from KABV:** "gelykwaardige breuke" → "ekwivalente breuke"; "agstes" → "agtstes"; "helftes" (fraction parts) → "halwes"; "as 'n persent" → "as 'n persentasie". Plus spelling and grammar slips ("saam getel", "heel spronge", "1 1/4 pizzas", unfinished sentences such as "15 is."; the same unfinished sentence is in the English). | KABV IF Wiskunde Gr 4-6 (2011) p.17, 73, 93, 180 (confirmed: "ekwivalent" 76 times, "gelykwaardig" once; "agtstes" 22, "agstes" 0; "halwes" 18, "helftes" 0)                                             | `grade6_fractions.json`, `grade6_fractions_ideas.json`                                    | `grade6_fractions.json`: **yes**; ideas: no    |
| A10 | Smaller errors: a mislabelled wrong answer in `of-missing-whole`; English slips "1 parts", "= 64., then"; "No other number divides both" is untrue in `simplest`; the percentages source cites CAPS p.266 (it is p.267); the percentage hint "find 1% or 10% first" leads to decimals for 25% (CAPS p.267 uses 25% = 1/4).                                      | CAPS p.267                                                                                                                                                                                               | generators, `dx-en.ts`, ideas sources                                                     | generators and `dx-en.ts`: **yes**             |
| A11 | **My own new line** "You'll see your progress at the end" promises more than the end screen shows (only "You answered N questions today"), so it can feel like something is held back.                                                                                                                                                                          | Founder decision 4                                                                                                                                                                                       | `src/i18n/journey-en.ts`, `journey-af.ts`                                                 | no                                             |

## B. For a teacher to decide

1. "Top/bottom number" or "numerator/denominator"? In Afrikaans, "teller" appears in KABV only from
   Grade 7; in the Grade 4–6 KABV, "tellers" means counters.
2. "'n heel" / "1 heel" for "a whole": KABV uses "'n geheel" / "'n hele". This also appears in the
   frozen `dx-af.ts`.
3. Should `of-missing-whole` ("3/4 of a number is 15") stay? It is not in any Grade 6 document.
4. Explanations that are not different enough: I7 B (picture only); FR6-ADDSUB explanation 2;
   I5 B (only for halves, quarters and eighths).
5. Grade 4–5 equivalence questions without a diagram. CAPS Gr 4 p.91 and Gr 5 p.176 recommend
   fraction strips or walls when assessing equivalence.
6. Tenths and hundredths are thinly covered in comparing (CAPS p.226 calls them a "special
   focus").
7. Weak links: percentage-question distractors; an `order-fractions` distractor that equals the
   reversed order; the option "a/d × b/d" (multiplication, not Grade 6); the MIXED_CONVERSION
   message always talks about quarters.
8. Prerequisites: percentages should build on fractions of amounts and on equivalence (CAPS
   p.267).
9. Afrikaans style points (natural wording of some journey lines; "eenheidsbreuke" is not in
   KABV).
10. Page 3 of the Grade 6 ATP, headed "GRADE 5 (TERM 3)", looks like Grade 6 content with a wrong
    title. This adds evidence to open question 85. It does not affect fractions.

## C. Already-known founder questions (no new decision, new evidence added)

- **Term placement.** CAPS puts Grade 6 common fractions in Terms 1 and 4 and percentages in Term
  3 (p.212). The ATP puts both in Term 2 (p.2). Our content follows the ATP (open questions 25
  and 89).
- **Mixed numbers with different bottom numbers.** Neither document says; the CAPS examples use the
  same bottom number (p.227). See open question 39.
- **CAPS contradicts itself:** 10 hours on p.212 against 5 hours on p.226.

## D. What passed

- The pictures: equal parts are really equal, and labels and number lines match the text.
- Ideas I1–I8: arithmetic and wording correct in 15 of 16 explanations (the exception is A6).
- English lessons: 17 of 20 (the exceptions are A2, A3, and B4 for FR6-ADDSUB explanation 2).
- Number ranges: within the ATP (bottom numbers that are multiples of each other; tenths and
  hundredths; percentages with bottom numbers that divide 100). No Grade 7 "unrelated bottom
  numbers" anywhere.
- Marking: across 60 question kinds × 400 seeds, every right answer is accepted and no wrong
  option equals the answer. Equal and unsimplified answers are accepted everywhere except
  `simplify` (A2).
- Representations: area, length and set models, as CAPS p.226–227 asks. Mixed-number regrouping
  follows the CAPS example "2 3/5 + 3 4/5 = 5 7/5 = 6 2/5".
- The journey wording follows the founder's rules: no marks or percentages, none of the forbidden
  words, positive tone (apart from A11).

## E. The frozen-baseline problem

Fixes A1–A4, A9 (part) and A10 (part) are in `src/diagnosis/generators.ts`,
`data/diagnostics/grade6_fractions.json` or `src/i18n/dx-*.ts`. These files are fingerprinted in
the frozen DX v2 baseline, and the guard test fails if they change. The founder must decide how
to handle this before those fixes are made (see the I3 report for the options).
