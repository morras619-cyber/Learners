# MTL-CR-001: fraction struggle titles (terminology)

Status: **proposed, awaiting the founder as MTL decision-maker.** Nothing in
`docs/specs/master-teaching-library/` has changed. If approved, the change goes through the MTL
sources and the pins in `mtl5b/consolidate.cjs`, and is recorded in the MTL README (the MTL's own
process). The frozen registry `fractions.json` is not edited by hand.

Raised by: MIF1 review passes (`docs/review/mif1-review-passes.md`, findings 10-12 and the
English and Afrikaans section). Checked for MIF1.1 item 9 on 20 December 2026.

Evidence level: AI review plus a word search of the KABV Intermediate Phase Wiskunde (2011,
`docs/sources/KABV_IF_Wiskunde_Gr4-6_2011.pdf`; page numbers are PDF pages). This is **not**
qualified teacher review. A first-language Afrikaans teacher must confirm every Afrikaans line.

## KABV word check (Intermediate Phase Wiskunde)

| Word or phrase          | Times found   | Where (PDF page)                            | Meaning for the titles                                                                 |
| ----------------------- | ------------- | ------------------------------------------- | -------------------------------------------------------------------------------------- |
| gemene noemer           | 0             | -                                           | not a KABV IP term; KABV says "dieselfde noemer(s)"                                    |
| woordprobleem, woordsom | 0, 0          | -                                           | neither is used; KABV says "probleme in konteks" (52)                                  |
| hergroepeer(ing)        | 0             | -                                           | not a KABV IP term                                                                     |
| tellers                 | 9             | 44, 60 (twice), 78, 131, 168, 224, 228, 236 | every use means counters (apparatus); "teller" never appears as "numerator" in KABV IP |
| vergelyk en orden       | 19 (17 pages) | 22, 78, 98, 118, 168, 185 and others        | the KABV phrase for comparing fractions                                                |
| rangskik                | 6             | 45, 78, 132                                 | used, but not in the fraction content statements                                       |
| ekwivalente breuke      | 3             | 98, 169, 185                                | KABV term, keep                                                                        |
| gemengde getal(le)      | 13            | 22, 168, 185 and others                     | KABV term, keep                                                                        |
| breukdele               | 26            | 78, 79, 97, 98 and others                   | KABV term                                                                              |

Counted with pdftotext on the KABV IP Wiskunde PDF; counts corrected by the MIF1.1 curriculum review (a
word split across lines may be missed). Phrases marked "not in KABV IP" below are our own wording.

## Proposals

Each title becomes a noun phrase that names the idea, not an instruction (an imperative title can
read as "do this", which is wrong for FR-005, whose title names the error).

| ID     | Current (en / af)                                                                 | Proposed (en / af)                                                                                                                                                                                                                                                                                                                                                                                                                               | Reason                                                                                                                                                                                           |
| ------ | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR-002 | Equal-sized parts and identifying the whole / Ewe groot dele en die geheel        | unchanged / Ewe groot dele en die geheel herken (**teacher to choose** "ewe groot dele" or "gelyke dele")                                                                                                                                                                                                                                                                                                                                        | the af drops "identifying"                                                                                                                                                                       |
| FR-003 | A bigger denominator does not always mean a bigger fraction / (af matching)       | A bigger denominator means smaller parts of the same whole / 'n Groter noemer beteken kleiner breukdele van dieselfde geheel                                                                                                                                                                                                                                                                                                                     | names the key fact; for the same numerator a bigger denominator never gives a bigger fraction, so "not always" misleads                                                                          |
| FR-004 | Equivalent fractions: same amount, different pieces / ... ander stukke            | unchanged / Ekwivalente breuke: dieselfde hoeveelheid, verskillende breukdele                                                                                                                                                                                                                                                                                                                                                                    | KABV "breukdele"                                                                                                                                                                                 |
| FR-005 | Adding the numerators and denominators / Tel die tellers én noemers bymekaar      | Adding fractions: the denominator names the size of the parts / Breuke optel: die noemer benoem die grootte van die breukdele (**teacher**: KABV IP never uses "teller" for numerator, so the alternative's "teller" needs an Afrikaans teacher; alternative that names the error: "Adding fractions as if the numerator and denominator were separate whole numbers" / "Breuke optel asof die teller en die noemer twee aparte heelgetalle is") | the current af is an instruction to make the error; KABV "tellers" also means counters (pp.44, 131, 224)                                                                                         |
| FR-006 | Using a common denominator / Gebruik 'n gemene noemer                             | Renaming fractions to the same denominator / **teacher to choose**: "Breuke met dieselfde noemer herskryf", "Breuke gelyknamig maak" or "Breuke na dieselfde noemer omskakel" (none of these phrases is in KABV IP)                                                                                                                                                                                                                              | "gemene noemer" is not KABV IP (KABV says "dieselfde noemer(s)"); KABV uses "herlei" only for conversions, so it is not proposed; the lesson's step 5 still says "gemene noemer" (open question) |
| FR-007 | Mixed numbers and regrouping / Gemengde getalle en hergroepering                  | Mixed numbers: breaking a whole into equal parts / Gemengde getalle: 'n hele in breukdele opbreek (phrase not in KABV IP)                                                                                                                                                                                                                                                                                                                        | "hergroepering" is not KABV IP; open question: MIXED_CONVERSION against CAPS IP pp.181, 232 and KABV pp.185, 237 (learners are "not expected to know rules for converting")                      |
| FR-008 | Finding a fraction of an amount / Bereken 'n breuk van 'n hoeveelheid             | unchanged / 'n Breuk van 'n hoeveelheid bepaal                                                                                                                                                                                                                                                                                                                                                                                                   | af was an imperative; KABV says "breuke van heelgetalle bepaal"; **teacher**: KABV "tellers" (counters) clashes with "teller" in the FR-002 and FR-008 steps, "telblokkies" suggested            |
| FR-009 | Comparing and ordering fraction magnitudes / Vergelyk en rangskik breukgroottes   | Comparing and ordering fractions by size / Breuke volgens grootte vergelyk en orden ("volgens grootte" not in KABV IP)                                                                                                                                                                                                                                                                                                                           | "magnitudes" is jargon; "breukgroottes" not KABV; KABV says "vergelyk en orden"                                                                                                                  |
| FR-010 | Choosing the operation in a word problem / Kies die bewerking in 'n woordprobleem | Solving fraction problems in context / Breukprobleme in konteks oplos ("breukprobleme" not in KABV IP)                                                                                                                                                                                                                                                                                                                                           | KABV "probleme in konteks"; FR-010 also holds STOPS_AFTER_FIRST_STEP and ANSWERS_A_DIFFERENT_QUESTION, which are not about choosing the operation                                                |

Not proposed: FR-001 and FR-011 (no finding).

Revised after the MIF1.1 language-accessibility review (20 December 2026): FR-002, FR-003,
FR-005, FR-006, FR-007 and FR-008 above. FR-009 and FR-010 wording is optional and unchanged.

## Not settled by this request (stays with the MTL owner and a teacher)

1. FR-003's code WHOLE_NUMBER_THINKING can also show FR-004 or FR-009. Titles cannot fix that;
   MIF2 records it as a competing explanation, and a code never routes to one lesson without a
   question that tells them apart.
2. FR-010 may be better split (operation choice versus multi-step reading). Splitting changes
   lesson identity, so it is a separate MTL decision, not a title change.
3. Every Afrikaans line above: first-language Afrikaans teacher.

## Decision record

| Date | Decision | By                           |
| ---- | -------- | ---------------------------- |
|      | pending  | founder (MTL decision-maker) |
