# Language and reading load: hands-on "Show me how" maths lessons, commit 14e916a

Agent: Language and Accessibility Specialist. Method: **AI-checked** only.
Inputs: educational-standards.md, learners-philosophy.md, kabv-word-list.json (science words only, no maths terms), KABV IF Wiskunde Gr 4-6 (2011, text search), all of `src/i18n/how-to*-{en,af}.ts`, `do-it.ts`, `homework-round.ts`. A script printed every kind and grade in both languages (3 samples: `lt14-full3.txt`; 60 seeds for counts: `lt14big/`). I read all the wording at its source, and rendered samples of 14 kinds plus the round-number helper, not every printed sample.

## Verdicts

| Part | Verdict |
|---|---|
| English | **PASS WITH CHANGES** (1, 3, 5, 6, 7 first) |
| Afrikaans | **PASS WITH CHANGES** (1, 2, 3, 4, 6, 7, 8 first); **HUMAN REVIEW REQUIRED** |
| Reading load, Grades 4-7 (16 words) | PASS WITH CHANGES: 7-13% of bubbles shown are longer; 3-8% if numbers are not counted as words |
| Reading load, Grades 1-3 (10 words) | **FAIL against that limit**: 56-64% of bubbles shown are longer (41-50% without numbers), 9-11% are over 15 words, longest 29. See 9-14 |

Bands: Foundation 1-3, Intermediate 4-6, Senior 7. Outcome is **fix** unless stated. Paths are under `src/i18n/`: H1 = `how-to-{en,af}.ts`, H2 to H6 = `how-to-2` to `how-to-6`, DO = `do-it.ts`, RN = `homework-round.ts`. Every Afrikaans replacement is a suggestion for a first-language reader.

## Wrong

1. **EN + AF, H2 `graph.same`** (en 519, af 499; Grades 2-7), when the number is 1:
   - "The first 1 are the same in both. Take them away." -> "Both have 1. Take that away from both. Only the extra ones stay."
   - "Die eerste 1 is dieselfde in albei. Neem hulle weg." -> "Albei het 1. Neem dit by albei weg. Net die ekstra kinders bly oor."
   - This wording works for every number: `Both have ${y}. ...` / `Albei het ${y}. ...`. **Test**: no "first 1 are" or "eerste 1".
2. **AF, H6:189 `unlike.noCut`**, a capital in the middle of a sentence: "Jy kan nie Agstes in gelyke tiendes sny nie." -> "Agtstes kan nie in gelyke tiendes gesny word nie." Template: `${x} kan nie in gelyke ${no} gesny word nie. Watter getal is in albei maaltafels?` **Test**.
3. **EN + AF, H4 `times.notPlus`** (en 332, af 310): "We have 1 pieces, 5 times." / "Ons het 1 stukke, 5 keer." -> "We have 1 piece, 5 times." / "Ons het 1 stuk, 5 keer." **Test**.
4. **AF, H4:44 `wholeNow`**: "Nou het ons by albei 'n heel aantal tiendes." This means "quite a few tenths", so the maths meaning is lost. -> "Nou is albei heelgetalle, in tiendes getel." (same for honderdstes)
5. **EN, RN `shareMany`** (28): "Share the hundreds by 9." We divide *by*, we share *between*. -> "Divide the hundreds by 9. The answer is also hundreds." (same for tens, thousands)
6. **EN + AF, Grades 4-6 add and subtract, H1 `sum.*` and DO `why.lostTen`**: "Start with the ones", "8 ones", "die ene". The code says "units" from Grade 4, and the KABV has "eenhede".
   - Both words appear in one lesson set in 25 of 60 Grade 4 samples, 14 of 60 in Grade 5 and 13 of 60 in Grade 6, e.g. way A "Start with the ones: 4 + 5 = 9." and way B "Then the units: 864 + 5 = 869."
   - From Grade 4 -> "Start with the units: 4 + 5 = 9." / "Begin by die eenhede: 4 + 5 = 9." Do the same in every `sum.*` line and in `lostTen` ("Look at the units." / "Kyk na die eenhede."). Pass the place name in, as `placeNames()` does. **Test**.
7. **EN + AF, H3 `share.someLeft`** (en 462, af 454): "Gee vir 3 maats net heles, en van die 8 pizzas bly oor. So ons sny." The Afrikaans has no subject, and the English "some ... are left" is wrong when 1 is left.
   - EN "Give 3 friends only whole ones, and some of the 8 pizzas are left. So we cut." -> "3 friends share 8 pizzas. We cannot give them all out whole. So we cut."
   - AF -> "3 maats deel 8 pizzas. Ons kan nie almal heel uitdeel nie. Ons sny dus."
8. **AF, H6:180 `piece[8]`**: "agste", "agstes" -> "agtste", "agtstes". The KABV has "agtste(s)" 24 times and "agste" never. The other lessons of the same kind already say "agtstes" (`af.ts`, `maths-af.ts`).

## Hard to understand

9. **EN + AF, H1 `sum.yoursBig`** (en 182, af 160; Grades 3-6, 29 words, the longest bubble). For Grade 3:
   - "Now you try. Start at the right. ... Go one more place left." -> "Now you try. Start at the right. Too few? Open one on the left."
   - "Probeer nou self. Begin regs. ... na links." -> "Nou jy. Begin regs. Te min? Maak links een los."
   - The rule for 0 becomes its own bubble: "Is that a 0? Go one more place left." / "Is dit 'n 0? Gaan nog een plek na links."
10. **EN + AF, H1 `story.yoursLeft`** (en 353, af 320) and `story.yoursPast` (en 377, af 342), Grades 1-3, 20-23 words:
    - yoursLeft -> "Now your story. Give everyone 1. Stop when there are too few." / "Nou jou storie. Gee elkeen 1. Stop as daar te min is."
    - yoursPast -> "Now your story. How big is one jump? Do not jump past." / "Nou jou storie. Hoe groot is een sprong? Moenie verbyspring nie."
11. **EN + AF, H1 `sum.opened` (20 words), `sum.fewOpen` (20-21), Grade 3.** One idea each:
    - opened -> "Open one ten. Now there are 5 tens and 14 ones." / "Maak een tien los. Nou is daar 5 tiene en 14 ene."
    - fewOpen -> bubble 1 "We need 7 ones. There are only 5." / "Ons soek 7 ene. Daar is net 5."; bubble 2 "Take 10 from the tens. Now there are 15 ones." / "Vat 10 van die tiene. Nou is daar 15 ene."
12. **EN + AF, H2 `compare.yoursMatch`, `yoursCount`** (Grades 1-3, up to 22 words):
    - "Nou jou getalle. Maak twee rye en pas hulle een vir een by mekaar. Bly niks oor nie? Dan is hulle gelyk." -> "Nou jou getalle. Maak twee rye. Watter ry is langer?"
    - "Now your numbers. Make two rows and match. ..." -> "Now your numbers. Make two rows. Which row is longer?"
    - "Now your numbers. Count up. Which one do you say last? ..." -> "Now your numbers. Which one do you say last?" / "Nou jou getalle. Watter een sê jy laaste?"
    - Give "The same? Then they are equal." / "Dieselfde? Dan is hulle gelyk." its own bubble.
13. **EN + AF, last bubble of Grade 1 lessons** (17-19 words):
    - H2 `pattern.yours` -> "Now you try. How big is each jump?" / "Nou jy. Hoe groot is elke sprong?"
    - H1 `near.yoursGap` -> "Now you try. Draw a line. Where is your gap?" / "Nou jy. Teken 'n lyn. Waar is jou gaping?"
    - H3 `shapes.yours` -> "Find the part that comes back. What comes next?" / "Soek die deel wat terugkom. Wat kom volgende?"
    - H2 `name.ending` -> "Look at the end too: three ends with e." / "Kyk ook na die einde: drie eindig op e."
14. **AF, everywhere in Grades 1-3**: "Probeer nou self." -> "Nou jy." It is already the app's own word (DO `you`), and it saves a word in most closing bubbles (73 lines in H1 and H2).
15. **EN + AF, H5 `yoursGrowPercent`, `yoursGrowDecimal`** (en 240-243, af 232-235):
    - "Times how many is your bottom number 100?" -> "What must you multiply your bottom number by to get 100?"
    - "Maal hoeveel is jou onderste getal 100?" -> "Met wat moet jy jou onderste getal maal om 100 te kry?"
16. **EN + AF, H4 `takenAway`, H5 `takenAway`** (tip after a wrong tap): "That is 8 taken away." / "Dit is 8 weggeneem." It reads as if 8 is the answer. -> "That takes 8 away. We share into 8 equal parts." / "Hier is 8 afgetrek. Ons verdeel in 8 gelyke dele."
17. **AF, H5:23 `howMany`**: "Dit tel by hoeveel sye daar is. Ons soek hoe ver ons geloop het." -> "Hier is die aantal sye bygetel. Ons soek net hoe ver ons geloop het." EN: "That adds how many sides there are." -> "That adds the number of sides too. We want only how far we walked."
18. **AF, H6:196 `lookEnough`, 227 `tops`**: "Kyk na die tellers: 4 is minder as 7." In H4 to H6 "tellers" are also the counters that get dealt, and every other lesson says "boonste getal".
    - -> "Kyk na die boonste getalle: 4 is minder as 7." and "Die stukke is ewe groot. Werk dus net met die boonste getalle: ...".
    - EN "Look at the tops" / "use the tops" -> "Look at the top numbers" / "use the top numbers".
19. **EN + AF, H4 `moveLeft`, `moveRight`; RN `thenTimes`, `thenShare`**:
    - "Maal 100 is maal 10, 2 keer." -> "Om met 100 te maal, is om 2 keer met 10 te maal."
    - "Deel deur 100 is deel deur 10, 2 keer." -> "Om deur 100 te deel, is om 2 keer deur 10 te deel."
    - "Times 100 is times 10, done 2 times." -> "To multiply by 100, multiply by 10 twice." (3: "three times")
    - "worth 10 times less" / "10 keer minder werd" -> "worth a tenth of what it was" / "'n tiende werd van wat dit was".
    - The Homework Helper bubble is 20-23 words: put "Zeros fill the empty places." / "Nulle vul die leë plekke." in its own bubble.
20. **EN + AF, H3 `shapes.find`** (en 145, af 141, Grades 1-3): "Every 1 is the same shape: [square]. So that comes next." -> "At every 1 you see [square]. So [square] comes next." / "Elke 1 is dieselfde vorm: [square]. So dit kom volgende." -> "By elke 1 staan [square]. Dus kom [square] volgende."
21. **EN + AF, H6 `divide.askFirst`** (en 124, af 115): "Which is the most groups that still fit into 96?" -> "What is the biggest number of groups that fits into 96?" / "Watter een is die meeste groepe wat nog in 96 pas?" -> "Wat is die meeste groepe wat in 96 pas?"
22. **AF, H5:373 `primes.yours`**: "En maal hulle tot jou getal?" (word for word from English) -> "En kry jy jou getal as jy hulle maal?"
23. **AF, H5:142-145**: "Om −3 by te tel, is soos 3 skuld kry." -> "Om −3 by te tel, is soos om R3 skuld te kry." and "Om −3 weg te neem, is soos 3 skuld wat verdwyn." -> "Om −3 weg te neem, is soos R3 skuld wat wegval." EN: "a debt of 3" -> "a debt of R3".
24. **EN, H5 `primes.yoursLadder`** (24 words): "Is what is left prime? Then stop." -> "Is the last number prime? Then stop." Shorten both: "Divide by 2 while it fits. Then try 3, 5, 7. Is the last number prime? Then stop." / "Deel deur 2 solank dit pas. Probeer dan 3, 5, 7. Is die laaste getal 'n priemgetal? Stop dan."
25. **EN + AF, H3 `bundles.zeroSaid`**: "A place with nothing in it gets a 0, or the other digits move up." -> "Is a place empty? Write 0 there. Then the other digits keep their places." / "Is 'n plek leeg? Skryf 0 daar. Dan bly die ander syfers op hulle plek."

## Polish

26. **AF, "So X is" -> "Dus is X"**. Lessons H1, H2 and H6 already say "Dus is".
    - H4:47, 241, 265, 286, 312; H5:87, 125, 132, 190, 196, 322, 337, 338. E.g. "So 3/4 is groter." -> "Dus is 3/4 groter."; "So √64 is 8." -> "Dus is √64 gelyk aan 8." (H5:322; the earlier √ fix reached only line 316, "Dus: √64 is 8.")
    - "..., so ons sny / so ons stop / so dit tel" (H3:319, 329, 363, 453; H4:104, 109, 215, 260, 271, 277; H5:141, 143, 280; H6:227): new sentence with "dus", e.g. "Ons is terug by die begin. Ons stop dus."
    - H3:17 "So hoeveel is daar nog?" -> "Hoeveel is daar nou?"
27. **AF, H5:24 `onlyTimes`** (known issue, only partly solved): "Ons het langs een sy ná die ander geloop. Ons tel dus bymekaar." -> "Ons het langs al die sye geloop. Ons tel dus hulle lengtes bymekaar."
28. **AF, H5:375 `ladder`**: "hou aan deel deur die kleinste priemgetal wat pas" -> "deel aanhoudend deur die kleinste priemgetal wat pas" (already the wording in `maths-af.ts`:225).
29. **AF, H5:372**: "Elkeen tel, ook as dit weer kom." -> "Elkeen tel, ook as dit meer as een keer voorkom." EN: "also when it comes again" -> "even if it comes up again".
30. **AF, H3:195, 280, 288**: "dink dit is op 'n tafel" -> "maak asof dit op 'n tafel staan"; "Dink die voorwerp is 'n leë boks." -> "Maak asof die voorwerp 'n leë boks is."; "Dink joune is oopgesny en plat." -> "Maak asof joune oopgesny en plat is."
31. **AF, H3:61-74**: "Tel in 100's / 10's / 1's" -> "100'e / 10'e / 1'e". H2 already writes "10'e", and the KABV text has "100'e".
32. **AF, "balk" -> "staaf"** (H4 `fractionOf`, `times`; H6 `divide`). The tap words (DO) and H1, H2 say "staaf", and the KABV never uses "balk". Also "gekleur(de)" -> "ingekleur(de)" in H4 and H5, as in H1, H3 and the questions themselves.
33. **AF, "Nog 'n manier:" (H6) -> "'n Ander manier:"**, as in H3 to H5 and on the button.
34. **AF, "eerste" for "eers"**: H6:109 "Hoeveel nulle skryf jy dan eerste?" -> "Hoeveel nulle skryf jy dan eers?"; H1:173 "Doen laaste die honderde" -> "Doen laastens die honderde". H4:37 "Breek 1 van links oop." -> "Maak 1 van links los." (the word everywhere else).
35. **AF, H5:297, 326**: "Dit is 7 twee keer bymekaar" -> "Dit is 7 twee keer bymekaargetel". EN 307, 336: "7 twice added" / "three times added" -> "7 added twice" / "added three times".
36. **AF, H5:190**: "Al die plekke voor dit is dieselfde." -> "Al die plekke daarvoor is dieselfde."
37. **EN, H4 and H5 "equally long / equally big"** (H4-en 208-309, H5-en 48, 54, 68): -> "the same length" / "the same size". "The parts are equally big, so more parts is more" -> "The parts are the same size, so more parts means more". H2-en 595 "Every part is just as big. So the new price: ..." -> "All the parts are the same size. So the new price is ...".
38. **EN, H3-en 397**: "just as far from every place on the edge" -> "the same distance from every place on the edge". H5-en 353: "The small 3 also asks for high." -> "The small 3 asks for the height too." H5-en 175: "What stays?" -> "What is left?"
39. **EN, "Percent" / "Per cent"** in one lesson (H5-en 216, 277, 287): use "per cent". **AF + EN, H3 `sumUp`**: "2 whole and 2/3 together" / "2 hele en 2/3 saam" -> "2 wholes and 2/3" / "2 heles en 2/3" (keep "1 whole" / "1 hele").
40. **AF, H1:289 `subPicture`** (Grade 1): "Die lang staaf is al 12." can be read as "is already 12". -> "Die lang staaf is die hele 12." H1 `yoursBar`: "Moet jy die geheel vind, of 'n deel?" -> "Soek jy die geheel of 'n deel?"

## Good, keep

- No empty praise and no filler. Wrong-tap replies are kind and say what to look at, and nearly all give the reason.
- "en niks bly oor nie" is gone. The Afrikaans "Is wat oorbly priem?" is solved.
- Decimal comma, thin-space thousands, number words ("drie-en-twintig") and half hours are right in what I read.

## Teacher-review: only a first-language teacher can settle

- Counters: is "tellers" clear next to "teller" (numerator)? The KABV uses "tellers" for counters.
- "die hele" / "heles" / "geheel": which one for Grades 4-7? The KABV uses "hele" and "geheel".
- "viervlak" (KABV) or "driehoekige piramide" (the app and also the KABV); "vierkantige piramide"; "middellyn" (not in the KABV Gr 4-6; there is no Grade 7 maths KABV in the project to check).
- Splitting words: is "losmaak" best for opening a ten, or "herskryf" / "ruil"?
- Classroom talk: "Doen eers die tiene", "Kontroleer" for Grade 1, "die maat tel" for a shape pattern, "Nou jy".
- Whether Grade 1-3 children may get bubbles over 10 words when they are read aloud. **Open question for the founder**: the standards call six words "a flexible guideline"; about 60% of bubbles are over 10.

## Not checked / limits

- Words only. I did not look at screens, contrast, touch targets, reduced motion or screen-reader order. I read the picture descriptions (alt) only at source.
- 1-3 of 12 tries gave no lesson for some kinds (e.g. squares-cubes Grade 7, word-problem Grades 2 and 6). The app then uses the older lesson, which I did not review.
- No teacher or child has judged any of this.
