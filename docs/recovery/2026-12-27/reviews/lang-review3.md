# Language review 3 (Grades 1-3 worked examples; five language-lesson points)

Agent: Language and Accessibility Specialist
Task: read-only review of le-next at c849673 in /home/user/wt-p4
Inputs read: educational-standards.md (all), learners-philosophy.md, how-to(-2,-3) en/af, do-it.ts, story.ts, clock.ts, commits f0e0e30, f2af21d, 90dd841, lessons-language-en/af.ts. KABV IF Wiskunde Gr 4-6 (word counts only).
Evidence label: AI-checked only. I am not a teacher or a first-language Afrikaans speaker.
Band judged: Foundation (1-3) for Part 1; Intermediate and Grade 7 for Part 2.

Method: every Grade 1-3 row, 3 levels, 3 seeds each, both languages, was rendered with real values (2 241 different lesson ways, lang3/out.txt). I read the distinct lines, not all 2 241 ways. Replacement word counts were checked with the app's own countWords.

ALL AFRIKAANS BELOW: HUMAN REVIEW REQUIRED (first-language reader). These are suggestions, not approved wording.

## Part 1. Worked examples, Grades 1 to 3

### BLOCK

1. how-to-2-en.ts:177 and how-to-2-af.ts:169 (yoursTable; expand-number, Grade 3)
   Now: "Which digit has no part? Fill up with 0." / "Watter syfer se deel ontbreek? Vul aan met 0."
   Wrong for the child: this is the last line before their own box, e.g. 253 = □ + 50 + 3 (answer 200). "Fill up with 0" reads as "put 0 in the box". For 123 = 100 + 20 + □ no zero is needed at all. Shortening broke the meaning.
   New en: "Which digit has no part? What is it worth?" (9)
   New af: "Watter syfer se deel ontbreek? Hoeveel is dit werd?" (9)
   Outcome: fix.

### CHANGE: maths meaning or the HOW was lost

2. how-to-2-en.ts:287 / how-to-2-af.ts:275 (landmarks, clock)
   Now: "3 is 15, 6 is 30, 9 is 45 minutes." / "3 is 15, 6 is 30, 9 is 45 minute."
   "3 is 15" is false on its own; it does not say the long hand is AT the 3.
   New en: "At 3: 15 minutes. At 6: 30. At 9: 45." (10)
   New af: "By 3: 15 minute. By 6: 30. By 9: 45." (10)

3. how-to-en.ts:177 and 178 / how-to-af.ts:151 and 152 (fewOpen, openLine; Grade 3 subtraction)
   Now: "Too few ones. Take 10 from the tens: 11 ones." / "Te min ene. Vat 10 van die tiene: 11 ene." and "Take 10 from the tens. Now there are 11 ones." / "Vat 10 van die tiene. Nou is daar 11 ene."
   Can be heard as "take ten tens". The Afrikaans says almost exactly that. The stick way already says "Open one ten".
   New en 177: "Too few ones. Open one ten: now ${newOnes} ones." (9)
   New en 178: "Open one ten. Now there are ${newOnes} ones." (8)
   New af 151: "Te min ene. Maak een tien los: nou ${newOnes} ene." (10)
   New af 152: "Maak een tien los. Nou is daar ${newOnes} ene." (9)

4. how-to-en.ts:167, 184 / how-to-af.ts:143, 158 (yoursBig, addBig)
   Now: "Too few? Open one on its left." / "Te min? Maak een links daarvan los."; "10 or more? Make one on the left." / "10 of meer? Ruil vir een links."
   "One" what, left of what? The sum is worked in parts, not columns, so nothing is "on the left".
   New en 167: "Now you. Too few? Open a ten or hundred." (9)
   New en 184: "Now you. 10 or more? Make a ten or hundred." (10)
   New af 143: "Nou jy. Te min? Maak 'n tien of honderd los." (10)
   New af 158: "Nou jy. 10 of meer? Maak 'n tien of honderd." (10)

5. how-to-af.ts:148, 159 (yoursOpen, yoursAdd): Afrikaans lost the object that English kept.
   Now: "Eers die ene. Te min? Maak los." / "Eers die ene. 10 of meer? Ruil." (both after "Nou jy.")
   Loosen what? Swap what? "Ruil" was never taught in this lesson.
   New 148: "Eers die ene. Te min? Maak een tien los." (9)
   New 159: "Eers die ene. 10 of meer? Maak een tien." (9)

6. how-to-en.ts:116 / how-to-af.ts:99 (tensIn)
   Now: "The tens in 95: 9 tens and 5 ones." / "Die tiene in 95: 9 tiene en 5 ene."
   The heading says tens, the list has ones too.
   New en: "Break up ${n}: ${parts}." New af: "Breek ${n} op: ${parts}." (8)

7. how-to-2-en.ts:20 / how-to-2-af.ts:19 (compare.why)
   Now: "Each number is one more. So 5 is more." / "Elke getal is een meer. Dus is 5 groter."
   One more than what? The reason was cut.
   New en: "Each next number is one more. So ${hi} is more." (10)
   New af: "Elke volgende getal is een meer. Dus is ${hi} groter." (10)

8. how-to-en.ts:326 / how-to-af.ts:283 (shareCheck, only when something is left over)
   Rendered: 10 stickers, 4 children: "Check: give them all back. 2 + 2 + 2 + 2 + 2 = 10."
   The last 2 is the leftover, but it looks like a fifth child.
   New en (left over): "Check: also add what is left over. ${s}." (8)
   New af (left over): "Kontroleer: tel ook by wat oorbly. ${s}." (7)
   Keep the present line when nothing is left. Needs a small code change (story.ts:230 passes only the sum).

9. how-to-2-en.ts:280, 282 / how-to-2-af.ts:268, 270 (hourFirst, hourLate)
   Now: "The short hand is between 3 and 4. Take 3." / "... Vat 3."
   Says what, not why 3 and not 4; "take" sounds like subtraction.
   New en 280: "The short hand is past ${h}. The hour is ${h}." (10)
   New en 282: "Not at ${next} yet. So the hour is still ${h}." (10)
   New af 268: "Die kort wyser is verby ${h}. Die uur is ${h}." (10)
   New af 270: "Nog nie by ${next} nie. Die uur is nog ${h}." (10)

10. how-to-2-en.ts:299 / how-to-2-af.ts:286 (time total, half = true)
   Rendered: "Every round is an hour: 2 and a half hours." Just before, the hand went only halfway round. The half is not explained.
   New en: "The last half round is half an hour: 2½ hours." (10; the number form must come from code). If "2½" is not wanted, make it two bubbles.
   New af: "Halwe draai is 'n halfuur: 2 en 'n half uur." (10)
   Keep the present line for full hours.

11. how-to-2-en.ts:454 / how-to-2-af.ts:433 (money.start)
   Now: "Start on the bigger price, R13. It costs the same." / "Dit kos ewe veel."
   After one price, "it costs the same" says both things cost R13.
   New en: "Start on R${a}, the bigger price. Same total either way." (10)
   New af: "Begin by R${a}, die groter prys. Die totaal bly dieselfde." (10)

12. how-to-2-af.ts:194 (teenEnd)
   Now: "Tien is een tien. Tig is meer tiene." The first sentence is a tautology; the word ending is no longer mentioned.
   New: "Tien agteraan beteken een tien. Tig beteken meer tiene." (9)

13. how-to-2-en.ts:200 (teenFrom)
   Rendered: "Hear two parts: three and ten. That is thirteen." Also "five and ten: fifteen". A child does not hear three, five or ten in those words. The Afrikaans line is already right.
   New: "Think of ${d} and ten. That is ${w}." (8)

14. how-to-3-en.ts:426 (part.equal)
   Now: "The parts are the same size, with the same name." Not natural, and no reason.
   New: "Every part is the same size. Same size, same name." (10)

15. how-to-3-en.ts:160 / how-to-3-af.ts:156 (tipCurved): shown for a ball.
   Now: "One side is round, like a tin." / "Een kant is rond, soos 'n blik." A ball has no such side.
   New en: "Look again. Part of it is round, not flat." (9)
   New af: "Kyk weer. 'n Deel daarvan is rond, nie plat nie." (10)

### CHANGE: grammar and natural language

16. src/i18n/maths-af.ts:388 (clockWords; seen in all clock and party lessons)
   Rendered: "vier-uur, ses-uur, elf-uur, twaalf-uur". The hyphen belongs where vowels meet (twee-uur, drie-uur, sewe-uur, nege-uur). The project's own Afrikaans texts write "vyfuur", "sesuur", "agtuur", "twaalfuur".
   New: hyphen only when the number name ends in e: eenuur, vieruur, vyfuur, sesuur, agtuur, tienuur, elfuur, twaalfuur. Accept both forms if a child must type it. Add a test.

17. how-to-2-en.ts:461 / how-to-2-af.ts:440
   Now: "Count up from R16 to R20, like a shop." / "soos 'n winkel."
   New en: "Count up from R${t} to R${p}, like in a shop." (10)
   New af: "Tel aan van R${t} tot R${p}, soos in 'n winkel." (10)

18. how-to-2-af.ts:444. Now: "Betaal een ding op 'n slag." You pay FOR a thing.
   New: "Jy het R${p}. Betaal vir een ding op 'n slag." (10)

19. how-to-2-en.ts:331 (bigger). Now: "Start with more: 39 cm. The total stays the same." "Start with more" means nothing alone.
   New: "Start at the bigger one: ${a}. Same total." (9)

20. how-to-2-en.ts:325 (yoursJoin). Now: "Your story: do amounts join, or does part go away?" Not natural.
   New: "Your story: put together, or take away?" (7)

21. how-to-2-af.ts:396 (pattern.into). Now: "Gaan van 20, net voor die blokkie: ..." Incomplete ("go from 20").
   New: "Gaan verder van ${a} af, net voor die blokkie: ${sum}." (10)

22. how-to-2-af.ts:323 (leftOver). Now: "Die ? is wat oorbly. Neem dus weg." The verb needs an object.
   New: "Die ? is wat oorbly. Trek dus af."

23. how-to-2-af.ts:329 (jumpsMake). Now: "Tel die spronge op". Also reads as "pick up"; elsewhere it is "bymekaar".
   New: "Tel die spronge bymekaar: ${sum}. Daar bly ${ans} oor." (10)

24. how-to-2-af.ts:36 (yoursDigits). Now: "Jou getalle: watter het meer syfers?"
   New: "Watter getal het meer syfers? Ewe veel? Begin links." (9)

25. how-to-2-af.ts:37 (signs). Now: "Groter kom by die oop kant: 95 > 91 en 91 < 95." Not natural.
   New: "Oop kant by die groter getal: ${hi} > ${lo} en ${lo} < ${hi}." (9)

26. how-to-3-en.ts:56 (bundles.why). Now: "In each bundle are 10 sticks." Afrikaans word order.
   New: "There are 10 sticks in each bundle. Count the bundles." (10)

27. how-to-3-en.ts:74 (bundles.place). Now: "Each kind gets its own place. Count them apart." "Count apart" is not English.
   New: "Each kind has a place. Count one kind first." (9)

28. Child's own question, not a bubble: src/i18n/maths-en.ts:172-175 and the Afrikaans storyAdd. "Zanele has 1 oranges." / "Zanele het 1 lemoene." The text of the question itself.
   Fix: use the singular for 1 ("1 orange", "1 lemoen"), or never draw 1 as the first number. Add a test.

### NOTE

29. how-to-3-en.ts:128. "🔺 🔴 comes again and again. That is the part." The part of what? Suggest: "${part} comes again and again. That part repeats."
30. how-to-3-en.ts:126. "Listen where it starts again." Suggest: "Say the shapes. Listen for where it starts again." (9)
31. how-to-2-af.ts:252. "Nou die kort wyser. Dit is presies op 9." Suggest: "Kyk na die kort wyser. Hy wys na 9." First-language judgement (Dit or Hy).
32. how-to-2-af.ts:457. "Jy het daardie staaf nodig" is English thinking. Suggest: "Soek ${x} onderaan. Kyk na daardie staaf."
33. "1 with sticks: 1 one", "1 met stokkies: 1 een": grammatically right but odd for a six-year-old. A Grade 1 teacher should say if single-digit numbers rather say "1 stick / 1 stokkie".
34. "Dus is 10 + 5 = 15": fine if "=" is read "gelyk aan"; a double "is" if it is read "is". First-language and read-aloud judgement; "Dus: 10 + 5 = 15" avoids it.
35. story.ts:220, Grade 3: "Each child gets 2: 10 ÷ 5 = 2. 4 stay in the box." The story had 14, and nobody said where 10 comes from. Teacher judgement: a bubble "2 rounds used 10" first?

### Checked and good
- tiene, ene, honderde and een/ene, tien/tiene with 1 are right in every rendered Grade 1-3 line; "eenhede" from Grade 4. The KABV IF uses both "ene" and "eenhede"; no Afrikaans Foundation Phase maths document is in docs/sources, so the Grade 1-3 terms rest on that one.
- "een helfte van 8" sounds stiff to me; maths-af.ts cites the KABV GF for it. Leave it, teacher to confirm.
- Half hours: "Ons noem die uur wat kom: halfagt" (af) against "the hour that is past: half past seven" (en) is right, and not a translation error.
- "Ons sê ene eerste, maar skryf tiene eerste: 45" is a good Afrikaans-only line.
- The closing "Now you" lines I read do not give the child's own answer, and the examples use other numbers. Item 1 is worse than a giveaway: it suggests a wrong answer.

Verdict Part 1: FAIL until item 1 is fixed; with item 1 fixed, PASS WITH CHANGES.
Fix 1 to 11 and 16 first.

## Part 2. Five language-lesson points (limit 20 words)

A. Second way for "sound" / "swaar": CHANGE. A same-meaning sentence is a real second way, and better than "not sound". Two lines need work.
 - lessons-language-en.ts:404 / af.ts:417
   Now: "Now you. Say another sentence with your word. Does it mean the same there? Then test each answer in both." / "... Toets dan elke antwoord in albei."
   A child who only knows "a loud sound" makes that sentence, answers "no", and must then still test each answer in both. There the trap ("a noise") fits and the right answer does not.
   New en: "Now you. Say another sentence with your word. Same meaning there? If not, trust the text, not your sentence." (19)
   New af: "Nou jy. Sê nog 'n sin met jou woord. Dieselfde betekenis? Indien nie, volg die teks, nie jou sin nie." (20)
 - af.ts:412. Now: "Een woord kan ander werk doen." Not natural.
   New: "Een woord kan verskillende dinge beteken. Kyk wat daarby staan." (10)
   en.ts:399, same idea: "One word can mean different things. See what stands with it." (11)
 - NOTE af.ts:396: "dieselfde" twice. Suggest: "'n Ander manier: soek nog 'n sin met 'swaar'. Waar beteken dit dieselfde as by Ouma?" (16)

B. Ending of clutched / vasgeklem: CHANGE.
 - en.ts:343. "What do you do?" fits only action words, and "in your own words" is gone, so "nearest" to what?
   New: "Now you. Read around your word. Picture it. Say it in your own words. Which answer comes nearest?" (18)
 - af.ts:348. "Dink jy is daar" is not natural, and the same step is missing.
   New: "Nou jy. Lees rondom jou woord. Maak of jy daar is. Sê dit self. Watter antwoord kom naaste?" (18)

C. "hoofletters" (af.ts:1589-1626): example PASS, closing rule CHANGE.
 - "in junie het ons hond wagter weggeloop" is natural, and In, Junie and Wagter are the right three.
 - af.ts:1626. Now: "Is dit die naam van 'n mens, plek, taal, dag of maand?" "Dier" is gone although Wagter is a dog, and "eie" is gone although the opening line rests on it ("hond" is also a name for an animal).
   New: "Nou jy. Eerste woord? Of die eie naam van 'n mens, dier, plek, taal, dag of maand?" (17)
 - NOTE en.ts:1692 has the same gap (no animal, no language). Suggest: "Now you. First word? Or the special name of a person, animal, place, language, day or month?" (17)

D. "Kraan" and "want ... ons haal" (af.ts:1377): CHANGE.
   Now: "Nou is die rivier die rede dat die kraan breek! En ná 'want' sê ons 'ons haal', nie 'haal ons' nie."
   The grammar is right, but "sê ons 'ons haal'" is a stumble, it is 21 words, and it is two ideas with one buried.
   New: "'Want' bring 'n rede. Water haal breek nie 'n kraan nie. Dit sou wees: want ons haal." (17)
 - NOTE af.ts:1358: "Daarna moet hulle rivier toe loop", but the sentence says "ons". New: "Daarna moet ons rivier toe loop."

E. Self-word board (en.ts:1630-1638): PASS, two NOTES.
 - "he → himself, she → herself" on one line is clear and correct.
 - The board has no "you". Teacher choice: "you → your[self]" is more useful to an FAL child than "it → it[self]", and the title says "the same person". A swap keeps the line count.
 - I did not look at it on a real small phone.

Verdict Part 2: PASS WITH CHANGES.

## Needs a human
- First-language Afrikaans reader: every Afrikaans replacement above, and items 12, 16, 25, 31, 34, C and D most of all.
- Grade 1-3 teacher: items 8, 9, 10, 33, 35 and "een helfte".
- FAL teacher: E ("you" or "it") and whether children of 9 to 10 can make their own sentence (A).

## Not checked / limits
- No browser, no contrast, touch target or screen-reader check. No look at bubble next to picture.
- Not every rendered way was read. Grades 4 to 7 maths lines, and language lessons outside the five points, were not reviewed.
- "uur" spelling: from general knowledge of the Afrikaans spelling rules plus the project's own texts, not from a source document.
