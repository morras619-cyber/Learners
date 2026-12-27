# Language review 3: maths help, EN and AF (AI check, 26 December 2026)

Agent: Language and Accessibility Specialist. AI-checked only: nothing here is approved. All Afrikaans, my wording included, is HUMAN REVIEW REQUIRED.
Inputs: `/home/user/wt-maths2` 5c126c3 (`why-*.ts`, `begin-*.ts`, `how-to*.ts`, `why/kinds.ts`, `why/calc.ts`); `/home/user/wt-p4` c7a76f6 (tips, topic names); KABV Wiskunde GF/IF/SF; earlier review.
Method: 37 944 texts made with seeds from 770 000 000. Read: AF 349 why + 35 first steps + 87 examples + 58 lessons (both ways) + 76 tips; EN 99 why + 30 first steps + 75 tips. Script checks over all: decimal point, number spacing, "niks" without "nie", pronouns, English words left in Afrikaans.
Raw texts: `lang3/` next to this file.

## Verdicts
| Part | EN | AF |
|---|---|---|
| Why texts | PASS after 4, 5, 8 | FAIL until 1; rest HUMAN REVIEW REQUIRED |
| First steps, no safe example | PASS after 12 | HUMAN REVIEW REQUIRED (2, 12) |
| How-to lessons | PASS | HUMAN REVIEW REQUIRED (13, 14) |
| Tips (c7a76f6) | PASS | HUMAN REVIEW REQUIRED (14) |
| Topic names | PASS | HUMAN REVIEW REQUIRED, no change proposed |
| Reading load, Grades 1-3 | FAIL for the texts in 4 | the same |

Paths: AF = /home/user/wt-maths2/src/i18n/why-af.ts, EN = why-en.ts, BA/BE = begin-af.ts/begin-en.ts, H2 = how-to-2-af.ts, M = maths-af.ts (same folder). Outcome = fix unless stated.

## HIGH
1. AF:416-419 grammar: "en niks bly oor." (every even number) -> `${d} maak ${k} ${k === 1 ? "paar" : "pare"}, en ${left ? "1 bly oor" : "niks bly oor nie"}.` Test: "niks bly oor" is always followed by "nie".

## MEDIUM
2. "heel" as a noun; KABV and how-to-af.ts say "hele". AF:267 "heel" -> "hele"; AF:282 "in die heel" -> "in die hele"; BA:62, 66 "Teken 'n heel" -> "Teken 'n hele"; BA:68 "in die heel" -> "in die hele".
3. "net so veel as" -> "net soveel soos" (KABV; "as" means "than"). AF:36, 242, 320; how-to-af.ts:218 "net so veel soos" -> "net soveel soos". BA:118 already writes "Net soveel".
4. Too long for Grades 1-3 (265 of 6 579 AF texts have 35 words or more, longest 65). whyFor gets no grade: pass it (show-me-how.ts:248), then:
   - Sharing (AF:58-60, EN:66-70), 65 words. AF `Hoeveel groepe van 5 pas in 33? 6 groepe: 6 × 5 = 30. 3 bly oor. Elke kind kry dus 6.` EN `How many groups of 5 fit into 33? 6 groups: 6 × 5 = 30. 3 are left over. So each child gets 6.`
   - giveOut (AF:65, EN:74). AF `Een rondte is 5: elke kind kry 1. Tel: 5, 10, 15. Dit is 3 rondtes. Elke kind kry dus 3.` EN `One round is 5: each child gets 1. Count: 5, 10, 15. That is 3 rounds. So each child gets 3.`
   - Compare (AF:80-82, 95; EN:95-97, 110), 36 words. AF `Kyk na die honderde: 2 en 1. 2 is meer as 1. Dus: 297 > 195.` EN `Look at the hundreds: 2 and 1. 2 is more than 1. So: 297 > 195.` When the front digits are the same, first: `Die tiene is dieselfde.` / `The tens are the same.`
   - Add in stories (AF:55 etc.), 34 words. AF `Ons tel op. Eers die tiene: 20 + 20 = 40. Dan die ene: 40 + 3 = 43.` EN `We add. First the tens: 20 + 20 = 40. Then the ones: 40 + 3 = 43.`
   - Change (AF:70, EN:82): drop that sentence. `Die twee pryse saam: R16 + R44 = R60. Tel terug van 100 af: ...`
   - Missing number (AF:349, EN:383), Grade 1. AF `3 is alles. 2 is een deel. Tel 2 terug van 3 af: 2, 1.` EN `3 is the whole. 2 is one part. Count back 2 from 3: 2, 1.`
   - Graph difference (AF:356, 361, 364; EN:392, 397, 401). AF `Appels: 7. Druiwe: 5. 7 − 5 = 2. Dit is 2 meer.` EN `Apples: 7. Grapes: 5. 7 − 5 = 2. That is 2 more.` This also removes "Pears has 8 pictures".
   - Symmetry, 40 words: drop the definition and the last sentence. AF `Vou van elke hoek tot by die middel van die sy oorkant. Daar is 3 hoeke, dus 3 simmetrielyne.` EN `Fold from each corner to the middle of the opposite side. 3 corners, so 3 lines of symmetry.`
5. Order, kinds.ts:171-200: for 24, 18, 12, 10 it says only "10 en 12 begin dieselfde" and never places 18 (4 of 60 sampled Grade 1-3 AF texts). When three or more share the first digit: AF `10, 12 en 18 begin dieselfde. Kyk na die ene: 0, 2, 8.` EN `10, 12 and 18 start the same. Look at the ones: 0, 2, 8.` Also "0, 1 het die minste syfers" -> "0 en 1 het" (AF:85, EN:100). Test.
6. Grades 1-3 read "eenhede"/"units" in why lines but "ene"/"ones" in the lesson. kinds.ts:13 placesOf: use "ene"/"ones" for Grades 1-3. KABV GF uses both (ene 238, eenhede 204). fix + teacher-review.
7. M:388 "agt-uur", "vyf-uur" but the app's own question files write "agtuur", "sesuur", "vyfuur". M:388 -> hyphen only after a vowel: `${name(h)}${/e$/.test(name(h)) ? "-" : ""}uur` (agtuur, eenuur; twee-uur, nege-uur). Changes stored answers: teacher-review first.
8. Unnatural English. "It stays as much" EN:262, 267 -> "It is still the same amount"; EN:345 "Together it stays as much." -> "The total stays the same."; EN:317 -> `Give both the same number of digits after the comma: ${eq}.`; EN:322-323 "First a guess:" -> "Estimate first:" (Grade 6-7 term); EN:63 -> "We put them together, so we add."; EN:392 "the bar of" -> "the bar for"; EN:159 "0 lines" -> "0 lines of symmetry".
9. Rectangle says nothing (long and short sides are not equal). AF:119-120 -> "Dit het 4 reguit sye en 4 regte hoeke. Twee sye is langer as die ander twee." EN:136-137 -> "It has 4 straight sides and 4 square corners. Two sides are longer than the other two."
10. "gemaal"/"maal" for powers; KABV IF/SF says "vermenigvuldig". AF:334 "neer en maal" -> "neer en vermenigvuldig"; AF:336 -> `${p} beteken: skryf ${b} drie keer neer en vermenigvuldig. ${eq}.`; AF:338 -> `Skryf 'n getal ${three ? "drie" : "twee"} keer neer en vermenigvuldig. Watter getal gee ${n}? ${eq}.`; AF:318 "met mekaar gemaal ... eerste maal" -> "met mekaar vermenigvuldig ... eerste vermenigvuldig".
11. Folding "regop en plat" / "upright and flat" is unclear. AF:145-146 -> "Vou links op regs. Vou dan bo op onder" (145: + ": 2."); EN:165, 167 -> "Fold left onto right. Then fold top onto bottom" (165: + ": 2.").
12. First steps.
   - BA:13 "die getal net voor hom wanneer jy tel" -> "die getal net daarvoor as jy tel".
   - BA:46 -> "Gee elke kind 1. Gee dan elke kind nog 1. Hou so aan." BE:46 -> "Give every child 1. Then give every child 1 more. Keep going."
   - BA:111 -> `Is daar meer as een? Doen dit vir elkeen. Tel dan alles op.` BE:112 -> `Is there more than one? Do the same for each one. Then add.`
   - BA:118 (27 words) -> `Dink aan 'n meter. Hoeveel millimeter is daarin? In een ${big} is net soveel ${small}.` BE:119 -> `Think of a metre. How many millimetres are in it? One ${big} has just as many ${small}.`
   - BA:38 -> "Tel een groep of ry op 'n slag by. Stop as niks oor is nie." BE:39 -> "Add one group or row at a time. Stop when none is left."
   - BA:172 "wat nog oop is" -> "wat nog kort". BE:174 "what is still open" -> "what is still missing".
   - BE:92-93 "strokes" -> "marks" (the why text says marks).
13. H2:229 "Moet dit nie omdraai nie." -> "Moenie dit omdraai nie."; H2:512 "Moet dus nie in ene tel nie." -> "Moenie in ene tel nie."
14. Tip and lesson, AF only asks and does not say how (EN does): H2:219 (wt-p4 H2:213) "Dink aan die ene en tien. Klink die naam 'n bietjie anders?" -> "Sê eers die ene. Sê dan tien. Party name verander 'n bietjie."
   Same place, both languages: H2:165 (wt-p4:159) "Tiene eindig op 0." -> "Die deel met die tiene eindig op 0." EN "Tens end in 0." -> "The tens part ends in 0." ("3 tens" itself does not end in 0.)

## LOW
15. AF:259 "Al trek jy hulle hoe ver, hulle kruis nie." -> "Hoe ver jy hulle ook al trek, hulle kruis nooit nie."
16. AF:248 "is klaar meer as" -> "is reeds meer as".
17. AF:370 "kom minder kere voor" -> "kom minder dikwels voor".
18. AF:390 "Dus is 2%: 2 × R74 = R148." -> `Dus is ${r}% gelyk aan ${sum}.`
19. AF:301, EN:332 "10 keer meer werd" / "10 times more" -> "10 keer soveel werd" / "10 times as much".
20. kinds.ts:504 ends "12 + 8 = 20, 20:45." -> "12 + 8 = 20. Dit is dus 20:45." / "So it is 20:45."
21. AF:63-65 "dit gebruik 10" is English-like -> "daarvoor het jy 10 nodig".
22. AF:125 kite -> "Twee lang sye langs mekaar is ewe lank. Twee kort sye langs mekaar is ook ewe lank."
23. AF:137 "Op na die punt" -> "Boontoe na die punt".
24. kinds.ts:1087-1088, tally lines start with a small letter ("pers: tel eers") -> capital letter.
25. Longer/heavier question ends "Dus is 24 mm meer." -> "Dus is 24 mm langer." (swaarder / hou meer); EN the same (stored line).
26. H2:101 "Begin met 10 groepe, of 100." -> "Begin met 10 groepe van die getal wat jy ken." EN how-to-2-en.ts:108 -> "Start with 10 groups of the number you know."
27. Stored text: M:753, 763 "gemiddeld van" -> "gemiddelde van"; M:416 "11 ure" -> "11 uur" and "1 weke/1 dae"; M:738 "Hoeveel het Druiwe gekies?" -> "Hoeveel kinders het druiwe gekies?". open-question.

## For a first-language reader
Everything above in Afrikaans, and: 2's/5'e; agttien or agtien (M:32; the KABV prints agtien, the app has both); "vierkantige piramide"; "stokkies" and "bondels"; "Tyd gaan verby", "Waar dinge is", "Volg aanwysings", "Wat elke syfer werd is"; "'n skuld wat wegval" for −(−21).

## What is fine
Decimal comma and number spacing: 0 faults. No he/she for a child, no blame, no praise that is not earned, no English left in Afrikaans. "so" for "therefore" is gone, and the 22:xx fault is fixed. Meaning is the same in both languages in what I read, except 14.

## Not checked
Screens, contrast, screen reader, touch size; every story; stored lines beyond those met; Home Language against First Additional Language (maths has one version).
