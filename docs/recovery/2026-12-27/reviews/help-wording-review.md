Wording review of help drafts (AI, not a first-language reader). Verdict: teaches, but clipped; order PASS with fixes, others FAIL until fixed.
Pictures/screen reader:
1 neighbours.ts, add-subtract.ts: count back drawn left to right. Draw backward jumps leftwards.
2 Tutor.tsx:425 every picture aria-hidden: give tables/number lines/"Now your numbers" a spoken text; test that the remounted aria-live line is announced.
3 how-to-en:171 "Blue is the 9. Orange is the 4": unlabelled bar, colour only. Print numbers on it.
4 Sums break across lines: non-breaking spaces.
5 Fractions stacked in heading but 4/10 in picture: stack both.
6 Grades 1-3: use "ones" not "units" (order draft).
English src/i18n/how-to-en.ts (af line in brackets):
32 "Same length?" -> "Same number of digits?" (27 "Ewe veel syfers?")
59 -> "Just before means one number back." (52 "Net voor beteken een getal terug.")
63 -> "Between means after the first number and before the second." (56 "Tussen beteken ná die eerste getal en voor die tweede.")
104 "Where did you land? X" -> "Look where you landed: X" (95 "Kyk waar jy geland het: X")
115 five sentences: split in two steps (106)
122 -> "Give the 10 to the ones. Now there are 16 ones." (113 "Gee die 10 vir die ene. Nou is daar 16 ene.")
126 "new one" -> "new ten" (117 "nuwe tien")
152 -> "5 x 2 = 10. So do x 2 on top too. The amount stays the same." (141 "5 x 2 = 10. Doen ook bo x 2. Dan bly dit ewe veel.")
168 -> "Take the blue part away from the whole" (156 "Neem die blou deel van die geheel weg")
177 "count 4, 3 times" -> "Add 4 for each row" (165 "Tel 4 by vir elke ry")
180 "children" -> match story "friends" (168 "maats")
"Now you." -> "Now you try." ("Probeer nou self.")
Afrikaans only how-to-af.ts:
64-65 -> "2 minder as 6 is dus 4."
92 -> "As jy wegneem, gaan jy terug."
114 -> "Doen laaste die honderde"
129 -> "Hou die heelgetalle en die breuke apart"
docs/drafts/practice-hints-nst-draft.md:
31 -> "Now lift your finger away. Is the ring still whole?" / "Lig nou jou vinger weg. Is die ring nog heel?"
64 af -> "deur die persoon se liggaam gaan"; 66 af -> "Stel jou by elke keuse voor"
82 -> "Sound spreads out the way the rings do." / "Klank versprei soos die kringe."; 83 "Whom" -> "Who"
47 plants also use oxygen: check the science.
