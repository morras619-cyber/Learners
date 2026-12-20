**AI review, not teacher review**

Agent: Subject Specialist (maths). Task: adversarial review of the MIF2-1 draft taxonomy. Judged against the Foundation, Intermediate and Senior bands.
Inputs read: taxonomy JSON; hypotheses.ts, across.ts, taxonomy.ts; sources-A/B.json; FR registry; maths-skill-map.json (objective texts). I changed no files, ran no tests, and opened no hidden, key or heldout files.

**P0: these can mark a right answer wrong** (fix + test)
1. **op-make-smaller**: 0 is correct (40 x 0 = 0 < 40), but the key says "between 0 and 1". 0 is also a whole number, so the predicted error "writes a whole number" clashes with a right answer. Fix: "a number bigger than 0" and accept 0 < n < 1 in any form (½, 0,5).
2. **op-price-half**: "40 ÷ 2 = 20" and "half of 40" are valid methods. A classifier that keys on "divides" would code them OP_DIVIDES_FOR_SMALLER. Fix: code by the value and the operands (40 ÷ 0,5 = 80; 0,5 ÷ 40 = 0,0125) and accept every equivalent calculation.
3. **pv-blocks**: the question asks "How many rods?" but the key is "4 rods, 6 cubes". Fix: key "4". **pv-digit-worth**: accept "4 tens" and "forty".
4. **meas-shifted / meas-shifted-ribbon / meas-from-zero**: the question gives no unit, but the key is "5 cm". Accept "5".
5. **meas-paper-clips**: the "answer" ("the gaps do not count") is a teaching note, not an answer, and MEAS_COUNTS_GAPS is undefined. Fix: rewrite it as a two-ribbon "fair measure?" tap.

**High: the probe cannot discriminate**
6. **cnt-how-many-after** and **cnt-moved-objects** say "6" in the question, so a child can just repeat the 6. CNT_RECOUNTS is behaviour the app cannot see, and on a tap it is impossible. cnt-moved-objects tests conservation, which is a rival in its own right and is not listed. Fix: "Count the blocks. How many?" Code only final answers. Add a conservation rival.
7. **dec-order-built**: the order shown (0,4; 0,35; 0,375) is exactly the longer-is-larger answer. A child who copies the given order gets coded DEC-001. Fix: show 0,375; 0,4; 0,35.
8. **Leaking rival predictions** (allProbes + readDifficulty): rival entries on another difficulty's probes count as evidence for that rival. Two swaps on subtraction add support to PV-001. Any "other-wrong" on a SUB probe supports FLU-001, and on a FLU probe supports CNT-001. This goes against across.ts ("No relationship adds evidence"). Fix: mark rival predictions as separating-only. Test: subtraction-only answers give PV-001 no support.
9. **SUB-001 is missing rival bugs** that a teacher would check:
   - borrows without reducing the next digit (352 − 128 → 234; 614 − 251 → 463);
   - regrouping not yet taught.
   At present these become "other-wrong", which counts as FLU-001.
10. **FLU-001 rests on speed, which the app does not use.** The only thing it can observe is off-by-one, and that equally fits a slip or a count-on error (counting the start number). Add the rival "counts the starting number". flu-bond-ten (7 + __ = 10) also needs EQ-ADDS-ALL (17).
11. **sub-place-value-check** ("how many tens altogether", key 35): many children who understand place value answer 5. "Altogether" makes the language load high, not low. Fix: ask with blocks, or "352 = __ tens and 2 ones".
12. **eq-balance-story**: the story itself supports the "same as" reading, so EQ-001 need not give 8. It is a "how many more" equalise item, so WP-001 is an unlisted rival. It gives two instructions and runs past the Grade 1-3 six-word limit. Fix: move it to Grade 4+, add WP-001, or drop it.
13. **LANG-001 mixes up reading with the language of learning**:
    - Read-aloud (wp-more-read-aloud) separates reading the words, not understanding English or Afrikaans.
    - LANG-001 has no probes. Its "separatedBy wp-wont-get" can never separate, because LANG predicts "any" there.
    Fix: split reading-load from LoLT, and flag that the app is EN/AF only.
14. **Two-option taps can be guessed half the time.** eq-true-false-easy, dec-pair-*, op-predict-size and wp-fewer-picture each have only two choices. They are the only separator for FLU-001 under EQ-001 and for DEC-SHORTER. Fix: add a constructed separator each.

**Medium: rivals and links**
15. **PV-001**:
    - Add an Afrikaans number-word rival: "ses-en-veertig" says the ones first, so writing 64 for 46 can be language.
    - Add a placeholder-zero rival (46 for 406).
    - pv-blocks: Fuson's "separate tens and ones" conception builds 4 rods correctly, so the prediction is wrong. The expected error is 46 loose cubes (unitary).
    - pv-ten-more reuses the code PV_DIGIT_FACE, which has no meaning for "10 more". Define 387 or 486.
16. **OP-001 uses WP-001 to mean "keyword choice"**, but WP-001 is comparison language for Grades 1-4, and the stories contain no "of" or "each". Fix: create a KEYWORD rival. Add DEC-001 as a rival, not only a prerequisite, and add "reads 0,5 as 5" (gives 200). Link FR-008 (fraction of an amount; objective G6-T2-05-04) and FR-010 (choosing the operation).
17. **DEC-001**:
    - The title and reason claim both rules, but the probes give DEC-001 only longer-is-larger. Split out DEC-SHORTER as its own difficulty.
    - The FR-003 link fits only longer-is-larger. Shorter-is-larger may be FR-003 learning over-applied. Add FR-004 and FR-009.
    - The PV-001 prerequisite points to whole-number probes ("46"), and across.ts will raise "check earlier first" for almost every likely DEC-001. Point it to decimal place value (G6-T2-06-03).
18. **MEAS-001**: the title says "starting at 1", but no probe tests it. MEAS_COUNTS_MARKS is listed under MEAS-001 yet predicted for MEAS-UNITS. A text-only "starts at 2, ends at 7" is a subtraction question, not ruler reading. A ruler picture must be specified.
19. **wp-fewer-picture**: the likely error for "fewer blue" is 4 (the blue cars), not only the larger number. Also add a numeral-recognition rival for cnt-give-me.

**Developmental suitability** (teacher-review)
20. **WP-001 stillDevelopingUntilGrade 1**: Riley's own record shows compare(6) at .35 in Grade 2, with objects, and Carpenter's first-graders at .81. That is mixed. Grade 2 seems safer.
21. **EQ-001**: "not a normal stage at any grade" is stronger than the abstract. It sits oddly with G1-T1-08-02 (bonds to 3 with the box) and with blank-in-the-middle sentences that only appear formally at G4-T1-02-02.
22. **MEAS-001**: the Kamii & Clark finding (76% by Grade 4) is about unit iteration, which is the rival MEAS-UNITS, not reading the ruler.
23. **flu-count-on-objects** (13, Grade 1): no term is given. FLU's objective G1-T1-08-02 covers bonds to 3 only.
24. **Open question:** SUB-001 starts at Grade 4. Column subtraction in Grade 3 CAPS is not shown in the objectives listed. Flag it; do not decide it.

**Source honesty** (fix)
25. **WP_ADDS_BOTH ("answers 8") is called "stated in the source"**, but Riley/Hudson say "the larger set, or both set sizes", which means giving both numbers, not adding them. Fix: "derived by the author".
26. **Content claimed from record-only sources**:
    - Solomon 2015 called "the broken-ruler study" and "shifted objects on a ruler";
    - Kieran 1981 "operational reading";
    - Siegler 1987 "several strategies";
    - an OP-001 strategy "derived from" Bell, Swan & Taylor;
    - the EQ-001 strategy rests on Falkner, whose findings were not read.
    Fix: mark these "title only, not support".
27. **"Hudson (1980)" is cited via Riley**, but sources-B records Hudson (1983, Child Development) as a publisher record. Reconcile the two.
28. **Originality (standards 0.3):** wp-how-many-more and wp-wont-get copy Hudson's birds/worms items exactly. Rewrite them.

**Wording** (fix or open-question)
29. "Wraggies" appears in notes (EQ-001, FLU-001, LANG-001) and in the source records. It is not the product name in the Learners docs.
30. FLU-001's "slowly" is a speed and ability framing. Use "still counts each fact".
31. No medical inference found. The Geary note is a safe "do not infer", but Geary is not in FLU-001's sources list.

**Verdicts:**
- **FAIL:** OP-001, CNT-001, MEAS-001, DEC-001 (items 1-7).
- **HUMAN REVIEW REQUIRED:** EQ-001, PV-001, SUB-001, WP-001, FLU-001, LANG-001.
- Method: recomputing by hand, tracing the reader code, and comparing against the source records.

**Not checked / limits:**
- I ran no code, so coverage() output was not observed.
- CAPS PDFs were not opened; I used the skill-map texts only.
- No original sources were read beyond the records.