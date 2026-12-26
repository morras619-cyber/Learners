# PS2C.6 — Pizza Shop curriculum verification (checkpoint)

18 December 2026. Independent check of the 70 existing Pizza Shop mappings against the CAPS, KABV and ATP
documents in `docs/sources/` (2023-24 FP/SP ATPs, 2026 G4–5 ATPs, 2027 G6–7 ATPs, CAPS FP/IP/SP, KABV IP,
Circular S19 of 2026). Three curriculum researchers, one per phase; every verdict is **AI-checked** against the
PDFs, generator pools were re-run (1,066 FP, 4,298 G4–5, 3,717 G6, 6,691 G7). Nothing is teacher-reviewed.
No file other than this one changed. The app keeps following the active topic maps (2023-24 / 2026 ATP);
2027 stays `BLOCKED_PENDING_CRA`.

Founder rules applied (18 Dec): do not force a topic into the game; where nothing fits, use same-grade
earlier-term **revision**; gameplay is never mastery evidence; the independent check after a revision session may
count as retention evidence under the existing rules.

## Result per grade and term

Legend: **V** verified as is · **N** verified after narrowing (in brackets) · **new** proposed mapping to an
existing topic code and template, source-quoted · **R** revision of an earlier term of the same grade.

| Grade | Term 1                                                                                                                                                                                                                                                                                                                                                                                                                                             | Term 2                                                                                                                                                                                                                         | Term 3                                                                                                                                                             | Term 4                                                     |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| 1     | V count ≤10; V share ≤5                                                                                                                                                                                                                                                                                                                                                                                                                            | N money (≤R10, coins); new count ≤20, share ≤10                                                                                                                                                                                | new count, share ≤15, money ≤R20 coins                                                                                                                             | new count, share ≤20, money ≤R20 (notes allowed)           |
| 2     | V count ≤20; V share ≤20 by 2; N money (≤R20)                                                                                                                                                                                                                                                                                                                                                                                                      | N unit fractions in words (thirds/fifths under 09-01; halves/quarters under 09-02); new share ≤30, money ≤R50                                                                                                                  | new share ≤40, money ≤R75; R T2 fractions                                                                                                                          | new share ≤50, money ≤R99; R T2 fractions                  |
| 3     | V count, money ≤R99, slice price, unit fractions; N share (re-code to G3-T1-07-03); V portion only after naming                                                                                                                                                                                                                                                                                                                                    | new unit fractions, money, share/slice price ≤50, portion                                                                                                                                                                      | V non-unit naming, half = two quarters; new money, share ≤75, portion                                                                                              | new non-unit + equivalent, money, share by 2/5/10, portion |
| 4     | V price, change, cash balance (whole rand); N slice price (divide by 2, 3, 4, 5, 10 only)                                                                                                                                                                                                                                                                                                                                                          | V whole-number sharing; new money sharing (rand ÷ 1-digit)                                                                                                                                                                     | V compare, unit, non-unit, like-denominator add, sharing as fractions; N portion (unit fractions only); N equivalent (denominators ≤8, pizza picture always shown) | R Terms 1 and 3                                            |
| 5     | V price, change, cash balance; V slice price                                                                                                                                                                                                                                                                                                                                                                                                       | V compare, add/subtract same denominator, mixed numbers, fraction of a whole number; N equivalent (≤12, picture shown); **blocked** share (IP-01)                                                                              | R Term 2                                                                                                                                                           | R Term 2                                                   |
| 6     | V price, change, cash balance, slice price (whole rand; to be generated from the G4–5 forms)                                                                                                                                                                                                                                                                                                                                                       | V compare, related-denominator add/subtract, mixed (same denominator), portion, percentage of a price (discount amount), fraction → percent, decimals with cents; N equivalent (≤99, G6-01); **dropped** duplicate G6-T2-06-08 | R Term 2                                                                                                                                                           | R Terms 1–2                                                |
| 7     | V discount → final price, unrelated-denominator add/subtract, fraction of a whole number, decimals in kg (3 places); N fraction → percent, mixed numbers, fraction × fraction (proper only, partial); N percentage decrease (final price; teacher-review); price and change as **warm-up only, no evidence**; new **rate** ("4 pizzas cost R260, what do 7 cost?", G7-T1-01-05); **blocked as evidence** equivalent (G7-01) and conversion (G7-02) | R Term 1                                                                                                                                                                                                                       | R Term 1                                                                                                                                                           | R Term 1                                                   |

Every cell has a safe activity. Pure revision combinations: 8 of 28 (G4 T4, G5 T3–4, G6 T3–4, G7 T2–4). Partial
revision: 2 (G2 T3–4: new sharing and money, Term 2 fractions revised).

## Deliberately not forced into the game

Integers, exponents, number patterns, algebra and flow diagrams (G7 T2); circle parts, length, shape, symmetry,
area (G6 T3, G7 T3–4); time and capacity (G4 T4); grams and kilograms (G5 T4, G6 T4 2027); data handling from the
shop's order log (G7 T4); recipe scaling (Grade 8 ratio work); probability; VAT (Grade 8). Some could suit a later
mechanic (cheese in grams, order-log bar graphs); none is added now.

## Fixes that go into the build (PS3)

1. Narrow the ranges above. Add a per-term range test so ranges grow from term to term and grade to grade.
2. Re-code G3 share; split G2 unit fractions by objective; G4 portion unit-only; equivalent denominators ≤8 (G4),
   ≤12 (G5), ≤99 (G6–7 warm-up); G4 Term 1 slice-price divisors.
3. Correct the wrong CAPS p.16 citation in the three compare mappings; label the unit/related restriction as our
   own narrowing ("not from CAPS/ATP").
4. Relabel the version: sources are the 2023-24 ATPs for G1–3 and G6–7 (files say "2026 ATP").
5. Blocked forms (FP-01 old form, IP-01, G6-01 denominator 100, G7-01, G7-02, G6-T2-06-08) are excluded at run
   time, not just documented.
6. No × or ÷ signs and no a/b in Grades 1–3. This is **our design choice**, not a CAPS rule (CAPS uses × and ÷
   in Grade 3).

## Remaining uncertainties (flagged, not guessed)

- **2027 plans for Grades 1–5.** Circular S19 of 2026 appears to keep the 2023/24 plans and revise only Grades 6–8
  maths; the circular in the repo is a scan. No 2027 Grade 4–5 maths ATP is on file. We stay on the active maps.
- **CAPS vs ATP term placement**: Grade 5 fractions (CAPS Terms 3–4, ATP Term 2), Grade 6 fractions and
  percentages (CAPS Terms 1, 3, 4; ATP Term 2), Grade 7 fractions and decimals (CAPS Term 2; ATP Term 1). The app
  follows the ATP. Founder decided this for Grade 4 only (3 Dec).
- **Number ranges for Grades 4–7 money** have no approved bound in the numeric registry; the generator uses at most
  R300 for G4–6, so the difficulty does not grow. We keep that ceiling and step up within it until a bound is
  approved.
- **Grade 1 change with a R10 note in Term 2** (CAPS lists notes only from Term 4): teacher-review.
- **Afrikaans**: "teller" (numerator) and "afslag" (discount) are not confirmed in KABV IP; KABV SP Grade 7 is
  missing from the repo; Grade 7 Afrikaans objective names are unmatched. Teacher-review.
- **Grade 7 equivalent fractions**: count unrelated-denominator items as evidence for G7-T1-03-06 too? We
  recommend no (one objective per item) until the founder decides.
- **English decimal mark**: CAPS writes 0,12; the game shows R12.50. Marking will accept both.

## What counts as evidence

The game itself: never. The independent check after a session uses fresh questions from the existing Practice
Centre templates for the same topic and the existing marking, with no hints. In a revision cell that check is for
the earlier-term topic, so it can add retention evidence under the existing rules. Warm-up forms (G7 price and
change) and blocked forms never lead to a check.

## Founder decisions (18 December 2026)

1. Grade 7 price-rate orders approved (G7-T1-01-05, rate kind only).
2. Grade 7 equivalent-fraction answers never count automatically towards a second objective.
3. R300 stays as a conservative, game-specific money ceiling for the supported Grade 4–6 activities. It is not an
   official CAPS maximum. Input and result limits are stated separately, including for Grade 7 rates.
4. Term placement follows the applicable authorised ATP; CAPS governs content. Unapproved 2027 mappings stay off.
5. Same-grade earlier-term revision approved.
6. Uncertain or teacher-review forms stay disabled until resolved: Grade 7 percentage decrease (G7-T1-03-08),
   Grade 2 quarters, Grade 7 conversion and equivalent as evidence. Grade 1 Term 2 money uses coins only (no R10
   note).
7. Simplified presentation for younger learners (no ×, ÷ or a/b in Grades 1–3) is a Pizza Shop design choice, not a
   universal CAPS rule.
8. This register corrected to 8 pure and 2 partial revision combinations.
