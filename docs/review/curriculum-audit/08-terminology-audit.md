# 08 Terminology audit (English and Afrikaans)

Deliverable 08, CA-5, 10 December 2026. Consolidates CA-4b (full EN/AF term audit against the KABV and English CAPS) and
the term findings of CA-3a..CA-3j. Evidence label: **AI-checked**, except the maths EN/AF structural comparison (code ran
both languages from the same seed: 5,155 pairs, 0 differences in type, answer, choices or key position). **No Afrikaans is
approved. Every Afrikaans proposal below needs a first-language Afrikaans teacher (HUMAN REVIEW REQUIRED).**

## In plain language

- Most terms already match the official Afrikaans curriculum documents (KABV): science, geography, history, life skills,
  EMS, creative arts and Afrikaans grammar terms are almost all correct.
- The main problems are in **Afrikaans maths strings** (e.g. "oppervlakte" used for flat area, "tolletjie" for a spinner,
  "lynstuk", "GGF") and a handful of **Technology and science words** ("krag" for effort, "eersteklas" for "klas 1",
  "gestippelde" for "gebroke" line, "produseerder" for "produsent").
- Two term problems also **change marking** (a correct KABV word is marked wrong): "triangulering" and "werweldiere"
  (see 07, P0).
- The same idea is sometimes written two ways in different files (e.g. "netto verdienste" vs "netto waarde"). A child
  meets inconsistent words.
- The existing KABV word-list test does not read the *-written.json files, so some violations pass CI (CA4b-26).

## 1. Afrikaans: NEEDS-CORRECTION (proposed term; KABV page = printed page)

| Id                | Gr   | Subject       | Learners uses (where)                                                                                  | KABV term (page)                                                                                                              | Proposed                                                      | Severity         |
| ----------------- | ---- | ------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ---------------- |
| CA4b-03 (CA3c-11) | 4-7  | Maths         | "oppervlakte" for 2-D area (maths-af.ts:423-434)                                                       | "Area en omtrek" (SF p.32); IF "oppervlakarea", "area" (p.31, p.115); GF "Area" (p.90); "Oppervlakte" = 3-D surface (SF p.33) | "area" (Gr 4-6 optional gloss "(oppervlakarea)")              | major            |
| CA4b-06 (CA3b-19) | 4-5  | Maths         | "'n tolletjie met n gelyke dele" (maths-af.ts:661)                                                     | "draaibord" (IF p.34, p.213, p.299)                                                                                           | "draaibord" (a tolletjie is a spinning top: different object) | major            |
| CA4b-20 (3h-H18)  | 7    | Tech          | "gestippelde lyn" (tech/grade7.json:545, written :230); EN says "dashed"                               | "verborge detail (gebroke)" (TG p.15)                                                                                         | "gebroke lyn" (also fixes an EN/AF meaning mismatch)          | major            |
| CA4b-27           | 7    | Tech          | "triangulasie" in accept list; "triangulering" taught                                                  | "triangulering" (TG p.17, p.20)                                                                                               | see 07 #4                                                     | major (marking)  |
| CA4b-28           | 7    | NS            | accept "gewerweldes" only                                                                              | "werweldiere" (SF NS p.18), "gewerweldes" (p.17)                                                                              | accept both                                                   | major (marking)  |
| CA4b-30           | 7    | CA Music      | "Lae ritme"                                                                                            | -                                                                                                                             | "Ritmes in lae oor mekaar"                                    | major (meaning)  |
| CA4b-01 (CA3c-11) | 7    | Maths         | "lynstuk" (maths-af.ts:579, 586)                                                                       | "Lynsegment" (SF p.30, p.49)                                                                                                  | "lynsegment"                                                  | minor            |
| CA4b-02 (CA3c-11) | 7    | Maths         | "grootste gemene faktor (GGF)" (maths-af.ts:195)                                                       | "KGV en GGD" (SF p.15, p.40; GGF once p.80)                                                                                   | "grootste gemene deler (GGD)"                                 | minor            |
| CA4b-05 (CA3b-19) | 5-6  | Maths         | "skuif (translasie)", "spieël (refleksie)" (maths-af.ts:592-598)                                       | IF "verplasing", "refleksies (weerspieëlings)" (p.24); SF has both verplasings and translasies                                | "skuif (verplasing)" for Gr 5-6                               | minor            |
| CA4b-08           | 5-6  | Maths         | "driehoekige piramide" (maths-af.ts:484)                                                               | "viervlak(ke)" (IF p.23); "Tetraëder (viervlak)" (SF)                                                                         | "viervlak (driehoekige piramide)"                             | minor            |
| CA4b-09           | 4-7  | Maths         | "Sirkelgrafiek" (screen-reader description, maths-af.ts:713)                                           | "sirkeldiagramme" (IF p.33; SF p.35)                                                                                          | "sirkeldiagram"                                               | minor            |
| CA4b-10           | 7    | Maths         | "die gemiddeld" (maths-af.ts:643, 653)                                                                 | "gemiddelde" (SF p.35)                                                                                                        | "gemiddelde"                                                  | minor            |
| CA4b-11 (3a-N24)  | 1-4  | Maths         | "Tel vorentoe / agteruit in 2'e" (af.ts:343)                                                           | "Tel aan en terug in ..." (GF p.18, p.56; IF p.15)                                                                            | "Tel aan / terug in ..." (within six words)                   | minor            |
| CA4b-13           | 6    | Maths dx      | "'n heel", "1 heel" (dx-af.ts; ideas file)                                                             | "'n geheel" (IF p.73; GF p.14)                                                                                                | "geheel"                                                      | minor            |
| CA4b-15           | 4-5  | Maths         | "uitslag" (maths-af.ts:665) next to "uitkomste"                                                        | "uitkomste" (IF p.299)                                                                                                        | "uitkoms"                                                     | minor            |
| CA4b-18 (3h-H17)  | 7    | Tech          | "krag" for effort in levers (9 items + mix-up)                                                         | "mag" (TG p.16)                                                                                                               | "mag" in lever items only (keep "krag" = force)               | minor            |
| CA4b-19 (3h-H17)  | 7    | Tech          | "eersteklas-/tweedeklas-/derdeklashefboom" (22 strings)                                                | "Klas 1 hefbome" (TG p.16)                                                                                                    | "klas 1-hefboom" etc.                                         | minor            |
| CA4b-21 (3h-H19)  | 4    | NST           | "materiale (stof)" (nst/grade4.json:1957)                                                              | "tekstiele" (IF NST p.20)                                                                                                     | "tekstiele"                                                   | minor            |
| CA4b-22 (3h-H20)  | 6    | NST           | "geprosesseerde" (nst/grade6.json:788 ff.)                                                             | "verwerk (vervaardigde) voedsel" (IF NST p.48)                                                                                | "verwerkte"                                                   | minor            |
| CA4b-23 (new)     | 6    | NST           | "produseerder(s)" (8 strings)                                                                          | "produsente" (IF NST p.50; SF NS p.40)                                                                                        | "produsent(e)"                                                | minor            |
| CA4b-24           | 7    | Tech          | "slinger" (tech/grade7-written.json:570)                                                               | "kruk" (TG p.19; on the word list)                                                                                            | "kruk"                                                        | minor            |
| CA4b-25           | 6    | NST           | "kos" (nst/grade6-written.json:184)                                                                    | "voedsel"                                                                                                                     | "voedsel"                                                     | minor            |
| CA4b-31           | 7    | EMS           | "netto waarde" (EMS-G7-T2-03-01-W1) beside "netto verdienste"                                          | "persoonlike staat van netto verdienste" (EBW p.12)                                                                           | "netto verdienste"                                            | minor            |
| CA4b-32           | 7    | EMS           | "las" (singular, maths-af.ts:722); "verkoopprys" once                                                  | "laste"; "verkoopsprys" (EBW p.12, p.14)                                                                                      | consistent forms                                              | minor            |
| CA4b-33           | 4-7  | blueprints    | "Kontroletoets", "Eindeksamen", "Lae/Laer orde" mixed                                                  | "gekontroleerde toets", "Jaareindeksamen", "Lae orde / Hoë orde"                                                              | one form                                                      | minor            |
| CA4b-35           | 6-7  | SSH           | word order / Anglicism ("Soos meer ...")                                                               | Afrikaans idiom                                                                                                               | "Namate ...", reorder                                         | minor            |
| CA4b-37           | 4    | SSG           | "jou boeredorpie" for "your village"                                                                   | -                                                                                                                             | "jou dorpie"                                                  | minor            |
| CA4b-38           | 5, 7 | LS, LO        | missing full stop; "Regte" (law) beside "regte" (rights)                                               | -                                                                                                                             | fix punctuation; "Die reg"                                    | minor            |
| CA4b-39           | 7    | EMS           | "Verkoop iets iewers" for "sometime"                                                                   | -                                                                                                                             | "een of ander tyd"                                            | minor            |
| CA4b-42 (CA3f-16) | 6    | AFRHL, AFRFAL | 17 af marking points read "Writes ..."                                                                 | Afrikaans guide in Afrikaans                                                                                                  | "Skryf ..."; test                                             | minor            |
| CA4b-26           | 4-7  | test          | src/questions/kabv-word-list.test.ts reads only grade[1-7].json (seed.ts:118-127) and misses compounds | -                                                                                                                             | include *-written.json; check compounds                       | minor (test gap) |

## 2. Afrikaans: AWAITING-SUBJECT-REVIEW (KABV itself varies, or the "correct" word is debatable)

| Id                      | Item                                                                                                               | Note                                               |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| CA4b-04                 | "buiteoppervlakte" vs KABV "buite-oppervlakte"                                                                     | AWS hyphenation                                    |
| CA4b-12 (CA3b-18)       | "tellers" used for numerators (af.ts:390) and counters (maths-af.ts:655); KABV IF uses "tellers" only for counters | teacher picks Gr 4-6 wording                       |
| CA4b-16 (3a-N24)        | Gr 2-3 "sfeer", "reghoekige prisma" vs KABV GF "balvorms (sfere)", "boksvorms (prismas)"                           | needs grade-aware labels                           |
| CA4b-17 (3h-H16 partly) | "rekbaar" vs KABV "buigbaar" for ductile                                                                           | suggest "rekbaar (buigbaar)"; do not ban "rekbaar" |
| CA4b-29                 | "spil" not accepted beside steunpunt/spilpunt                                                                      | teacher                                            |
| CA4b-36                 | "Nulmeridiaan" vs KABV "Greenwich Meridiaan"                                                                       | gloss at first use                                 |
| CA4b-40 (CA3f-18)       | "klinker" + "konsonant" pairing (KABV uses vokaal/konsonant and klinker/medeklinker)                               | one pair throughout                                |
| CA3c-11 / CA4a-34       | "skerp hoek", "stomp hoek" vs KABV "skerphoeke", "stomphoeke" (KABV varies)                                        | teacher                                            |
| CA3i-39                 | "die Wright broers", "afleweringswaens", "skrywers" (scribes)                                                      | teacher                                            |
| 3g-G21                  | "verjaarsdag" vs "verjaardag"                                                                                      | AWS form                                           |
| CA3j-07                 | "goeie verskoning" for apology                                                                                     | teacher                                            |
| CA4a-32                 | sol-fa "doh, ray, me" (LS G4 EN) vs "do, re, mi" (LS G4 AF; Music G7)                                              | teacher                                            |

Withdrawn (no action): "piramide" (KABV GF and SF use it; CA4b-07) and "een-en-twintig" (KABV uses the hyphenated form;
CA4b-41). The CA-3b and CA-3f corrections on these are dropped.

## 3. English terms (CAPS wording)

| Id                       | Item                                                | Learners                                                  | CAPS                                                                                     | Status / outcome                                         |
| ------------------------ | --------------------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| 3a-N25                   | FP comparison words                                 | "biggest", "bigger than"                                  | "greatest", "greater than" (CAPS FP p.41)                                                | NEEDS-CORRECTION minor: fix                              |
| 3a-N18, CA3b-22, CA4b-14 | plurals and articles                                | "1 hours", "1 weeks", "A isosceles triangle", "1 line(s)" | grammar                                                                                  | NEEDS-CORRECTION minor: fix + test                       |
| CA3b-22                  | "use a dice"                                        | dice                                                      | "rolling a die" (ATP G4 p.5)                                                             | fix                                                      |
| CA3b-18                  | "numerators (top numbers)" in G4                    | numerator                                                 | 0 occurrences in CAPS IP                                                                 | teacher-review                                           |
| CA3b-20                  | G6 solids                                           | "triangular pyramid" only                                 | "Tetrahedrons are new objects" (CAPS p.244); "tetrahedron or triangular pyramid" (p.245) | teacher-review: show both                                |
| CA3b-17, CA3c-10         | enlargement                                         | "scale factor of 3"; "reduced by a scale factor of 2"     | IP: draw larger/smaller copies; SP: "factor of enlargement or reduction"                 | teacher-review                                           |
| CA4a-08                  | FP solids                                           | "cube, rectangular prism" from G2                         | "box shapes (prisms)" FP; "cubes" G5                                                     | teacher-review                                           |
| CA3d-24                  | "infinite verbs" (DBE wording in ATP objectives)    | questions say finite/infinitive                           | ATP G4 T2 p.8, G5 T1 p.1                                                                 | teacher-review: show "non-finite/infinitive" with a note |
| 3e-F13                   | "Find the angry." / "This is a angry."              | ungrammatical model English for FAL                       | -                                                                                        | fix + lint test                                          |
| CA3i-17                  | "eight cardinal" (ATP G7) vs "four cardinal" (CAPS) | verbatim ATP                                              | -                                                                                        | CONFLICT; teacher on "cardinal" for 8 points             |
| CA1-13                   | "Creative Arts" vs NPPPR "Arts and Culture"         | Creative Arts                                             | CAPS title                                                                               | keep; open-question line                                 |

## 4. Proposed KABV word-list additions (data/questions/kabv-word-list.json; proposals only)

Science/technology: produsent (not produseerder); verwerkte (vervaardigde) voedsel (not geprosesseerde); klas 1-/2-/3-hefboom
(not eersteklas...); gebroke lyn (not gestippelde); tekstiele (not materiale (stof)); triangulering (not triangulasie).
Notes: "mag" for effort cannot be enforced by word list ("krag" = force is correct elsewhere); both "werweldiere" and
"gewerweldes" must appear in every accept list.
New maths list with a similar test: lynsegment (not lynstuk); GGD (not GGF); draaibord (not tolletjie); sirkeldiagram (not
sirkelgrafiek); tel aan / tel terug (not vorentoe/agteruit); verplasing for Gr 4-6; area for 2-D (not oppervlakte);
geheel (not "'n heel"); gemiddelde. EMS: netto verdienste, verkoopsprys, laste, gekontroleerde toets.
All exact KABV sources: CA-4b section 5.

## 5. Coverage of official Afrikaans objective wording (names files)

Filled: NST G4-6 209/213; NS G7 138/140; LS G1-3 331/596; Maths G4 54/77. Empty: Maths G1-3, G5, G6, G7; SS G4-7; CA; EMS;
LO; Technology (CA4b-43, open-question: fill word for word from the KABV with page). LS G4-6: MISSING-SOURCE (KABV IF
Lewensvaardighede is a 2-page cover on the DBE site; CA1-14, CA4b-44). Wrong page citations in names files: see 04 section 1.

## 6. Limits

No full AWS spelling review; Afrikaans HL/FAL content accuracy is CA-3f/CA-3g; 115 "key is the longest option" flags were
not all read (an item-writing pattern, passed to item reviewers); option shuffling not re-checked by CA-4b (CA-3d/3g/3h
confirm shuffling at display).
