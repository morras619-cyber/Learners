# MIF3.3 demonstration D2: which is bigger, 0,25 or 0,5?

**Status:** draft for founder review (21 December 2026), revision d2-child-2. Experimental,
inactive, not teacher-reviewed. Nothing here reaches a child, the live app or the database. MIF2
stays frozen and inactive.

D2 applies the approved D1 principles (`child-centred-teaching.md`) to Grade 6 decimal fractions,
in a voice for an eleven- or twelve-year-old: short, direct and respectful, with no baby talk.

## 1. Curriculum placement

- CAPS Intermediate Phase Mathematics 2011 p252 (Grade 6, topic 1.3 "Decimal fractions"):
  "Compare and order decimal fractions to at least two decimal places"; "Place value of digits
  to at least two decimal places"; "Recognize equivalence between common fraction and decimal
  fraction forms of the same number". 2023/24 ATP Grade 6, Term 2. The 2027 ATP is not yet
  checked (open question 221).
- CAPS p252 also names the slip D2 listens for: "instead of writing 12 hundredths as 0,12 they
  write it as 0,012" (checked in the PDF, page 257 of the file).
- CAPS p226 names "length models including number lines" for fractions, which supports the
  number line as the second way.
- KABV IF Wiskunde p259: "desimale breuke", "tiendes en honderdstes", "desimale plekke".
- Decimal comma throughout, in both languages. A checker refuses a decimal point.
- Left out on purpose: thousandths, rounding, multiplying by 10 and 100.

## 2. The difficulty

r2 DEC-001 "longer is larger" (0,25 > 0,5, error code DEC_LONGER_LARGER). Its mirror DEC-002
"shorter is larger" (0,3 > 0,45) must not be taught by accident, so:

- some guided and later questions have the longer number as the right answer, and some have it
  as the wrong one. "Always pick the longer" and "always pick the shorter" both fail (checker and
  test);
- the rule line says "Compare hundredths, not how many digits", never "the shorter one wins";
- the right answer is not always in the same place (auditor F1, test).

## 3. The three lessons

Values are stored as whole hundredths (0,25 is 25), and code computes every right answer
(`decimal-script.cjs`).

**LESSON-DEC-001-A: Hundredths grid** (ST-DEC-01, 14 screens). I show: one square is one whole;
a column is one tenth (0,1), a small square one hundredth (0,01); 0,5 is 5 tenths; 0,25 is 2
tenths and 5 hundredths; both on the same whole, then counted as 50 and 25 hundredths. Together:
the child shades 0,4 by tapping columns (help is offered after a pause, never forced); 0,4 or
0,35; how many hundredths is 0,3. You try: 0,6 or 0,65; which grid shows 0,07.

**LESSON-DEC-001-B: Zoom in on the number line** (ST-DEC-02, the genuinely different way:
position instead of area, 13 screens). The line from 0 to 1 is drawn to scale. The tenth between
0,4 and 0,5 is shown again in a separate magnified view, joined by dashed guides (founder rule
for number lines). Together: the child taps the magnified line to put a dot on 0,63 (it snaps to
the nearest hundredth and can be moved; help offered after a pause); predicts which of 0,25 and
0,5 is further from 0; finds 0,72. You try: 0,8 or 0,84; which line shows 0,05.

**LESSON-PV-001-C: Tenths and hundredths of one whole** (the step back, 13 screens). One whole
split into 10 equal parts, then each tenth into 10; 3 tenths cover 30 hundredths; "3/10 and
30/100 are both 0,3". Together: shade 6 tenths; how many hundredths in 6 tenths. You try: 2
tenths; which grid shows 9 hundredths.

After a second wrong answer Wraggies explains why while the picture demonstrates it, and the
child can watch again or go on (founder). That is recorded as explained, never as understood.

## 4. Later questions (on your own, another day)

Each lesson mixes at least two forms, with typed answers, so one right choice proves nothing
(founder). A uses compare, hundredths (typed), write as a decimal (typed on a pad with a comma
key) and a mass transfer (which bag is heavier, 0,35 kg or 0,4 kg). B uses compare, write the
number at a dot, hundredths and a length transfer (0,9 m or 0,85 m). C uses hundredths in 0,5
(no grid to count), hundredths shaded, which number matches a grid, and cents in R0,80.

The reviewer screen reports which shortcut a wrong choice fits (longer, shorter) and the CAPS
0,012 slip.

## 5. Journeys and the step back

`src/teaching/mif3/d2-journeys.ts` runs four scripted learners through the same founder default
as D1 (`reteach.ts`). Routes: J1 right alone; J2 investigate, teach again, then the number line;
J3 investigate, step back, return; J4 an early change to the number line. Every journey that ends
a decimals path checks with a question "longer is larger" gets wrong (auditor F2, test). These
journeys test Wraggies' routing only, never whether the teaching works.

The founder allowed D2 to step back to tenths and hundredths (open question 200). The frozen r2
taxonomy lists only PV-001 under DEC-001, so the step-back lesson is filed as INT-PV-001-C
instead of inventing a new difficulty. This is a teacher-review judgement (open question 222).

## 6. Records

`data/curriculum/teaching/mif3-records/d2-records.json` (MIF3-D2-records-1, draft): INT-DEC-001-A,
INT-DEC-001-B (alternative to A) and INT-PV-001-C. All pass the record and demonstration checks
(`src/teaching/mif3/d2.test.ts`). None can go to the founder for approval: they are drafts and
have no teacher review.

## 7. Read-aloud

The audio manifest (`review/teaching/audio-manifest.cjs d2`) lists every D2 line in both
languages, versioned by the script revision: 178 clips (89 English, 89 Afrikaans), about 8.5
minutes. Nothing is recorded or bought. How a decimal is spoken needs a decision first (open
question 225).

## 8. Reviews (AI-checked, 21 December 2026)

- Content auditor: the maths, pictures and keys hold. Two failures were fixed: the right answer
  was always second, and two journeys ended on questions a "longer is larger" child would also
  get right. Lesson C's later questions repeated the teaching, so they now use numbers without a
  grid, a picture-to-number match and money. The common-fraction link was added.
- Language and accessibility: units added ("25 hundredths", not "25"); "een hele", not "een
  heel"; "posisie", not "plek" (a child may read "plek" as decimal places); C's closing line no
  longer tells the child they understand. Remaining Afrikaans terms are listed for a teacher
  (open question 223).

## 9. Checks

`scripts/review/mif3-d2.test.ts` and `src/teaching/mif3/d2.test.ts`; browser walks of all three
lessons and the later questions in English and Afrikaans.

Still needed: teacher review, a physical-device review (open question 224) and Astra's styling
of the grid and line.
