Agent: Language and Accessibility Specialist. Task: "Show me how" words, branch help-words-2 (dbd0dfb). Method: **AI-checked** reading, plus a read-only script matching lessons to the real question files. `git status` was clean before and after.
  
  **Verdicts**
  
  | Part | Verdict |
  |---|---|
  | Word lessons EN | **FAIL** until 1-4 and 9 are fixed, then PASS WITH CHANGES |
  | Word lessons AF | **FAIL** until 1, 5-7 and 9 are fixed; HUMAN REVIEW REQUIRED |
  | Maths AF (`how-to-af`, `how-to-2-af`) | PASS WITH CHANGES; HUMAN REVIEW REQUIRED |
  | `do-it.ts`, `question-calm.ts` | EN PASS; AF PASS WITH CHANGES; HUMAN REVIEW REQUIRED |
  | WordTutor/WordAct | PASS WITH CHANGES |
  
  Paths: `src/practice/words/lessons-af.ts` = **AF**, `lessons-en.ts` = **EN**, `src/i18n/how-to-af.ts` = **H1**, `src/i18n/how-to-2-af.ts` = **H2**. Outcome is **fix** unless stated. All proposed Afrikaans is a suggestion for a first-language reviewer.
  
  ## HIGH
  
  1. **EN:1246, 1277; AF:1116, 1150**, "If it says not, keep the ones with a no."
     - This gives wrong answers. ENGFAL-G4-T1-02-04-Q7 asks for "tools, **not** food", ENGFAL-G7-T1-02-04-Q8 for "main ideas, **not** small details". The irregular-verb questions say "do **not** add -ed". There the *yes* cards are right.
     - It also inverts twice if the child's own yes-or-no question already contains "not".
     - EN: "Does it ask which ones do not fit? Then keep the ones with a no." Board: "which are [not] cold? keep no".
     - AF: "Vra die vraag watter nie pas nie? Kies dan dié met 'n nee." Board: "wat is [nie] koud nie? kies nee".
     - **Test**: do not show this step when the prompt has ", not" or brackets.
  2. **EN:135-136, 155, 174, 187**, "Look at the end: birds has an s. So there are more" and "There is no s at the end of soup. It is one."
     - This fails for real questions that get these lessons: "The **children** ___" (no s, but more than one) and "The school **bus** ___" (an s, but one).
     - 135: "Think of the picture: many birds, not one."
     - 136: "Yes. Birds means more than one bird."
     - 155: "Think of the picture: one pot of soup."
     - 174: "The boy is one child."
     - 187: "Girls means more than one girl."
  3. **EN:103**, "One goes with is. More than one goes with are." ENGHL-G3-T2-04-02-Q3 "**I** ___ eating" gets this lesson, so one gives *is*. Fix: "One: is. More than one: are. But I am, and you are."
  4. **EN:144-146, 163-165, 212-213, 218**, "**They is** for more than one", "**We tells** who". An additional-language child reads this as wrong English.
     - Quote every word that is being talked about, e.g. "The word 'they' is for more than one." and "The word 'we' tells who does it."
  5. **AF:91, 98-100, 132-134**, "**Ons sê** wie dit doen", "Is sê nie dat...". The same problem: it reads as "we say who does it".
     - 91: "Die woord 'ons' sê wie dit doen. Ek soek wanneer."
     - 133: "Die woord 'is' wys nie dat dit nog moet kom nie."
     - Use the same pattern for het, sal and gaan.
  6. **AF:369-371, 379-381**, "K-**aaa**-t", "S-**ooo**-n", "P-**aaa**-n". These are the short vowels a, o, i and u.
     - Stretched, they become long aa and oo. The lesson at 395-404 teaches that as a *different* sound ("Dit is kort").
     - Write "K-a-t", "S-o-n", "P-a-n", "V-i-s", "B-u-s", "B-o-k".
     - For short sounds, 360: "Sê elke woord stadig. Luister na die middel. Tik op een." and 361: "Nou jy. Luister na die middel van elke woord."
  7. **AF:242-257**, the v lesson: "Sê eers die klank: fff... Ons skryf v."
     - No "begin met v" question ever gets it. All six "begin met f" questions found (fiets, foto, fluks, foon, fluit) can get it, and it tells them to write **v**.
     - Fix: exclude f and w in `when`. Say: "Die letter v klink soos fff. Jou tande raak aan jou lip." **Test**.
  8. **H2:177-178, 171**, "Sê eers die ene: vier. Sê dan tien: veertien."
     - The rule breaks for 13, 14, 17, 18 and 19 (dertien, veertien, sewentien, agttien, negentien).
     - 177: `Dink aan ${d} en tien. Saam sê ons: ${w}.` 171: `Dink aan ${d} en tien. Party name verander 'n bietjie: ${w}.`
     - 178: "Nou jou getal. Dink aan die ene en tien. Klink die naam 'n bietjie anders?"
  9. **EN:1334; AF:1209**, "Watch for big words... easy to break. [always]".
     - Every "always/altyd" statement my script listed was **true** (red and blue litmus, output energy, Earth's orbit). The lesson steers children to "false".
     - EN: "Do you see all or always? Look for one example that breaks it. None? Then it can be true."
     - AF: "Sien jy alle of altyd? Soek een voorbeeld wat nie pas nie. Kry jy niks nie? Dan kan dit waar wees."
  
  ## MEDIUM
  
  10. **AF:1298**, "dus is dit reg" reads as "so it is correct". → "dit bars, dus bel sy, dus grawe hulle, dus maak hulle dit reg."
  11. **EN:1256; AF:1128**, "It does not turn runny, **so** it burns" is false reasoning. → "It burns and turns to ash. It does not turn runny." / "Dit brand en word as. Dit word nie vloeibaar nie."
  12. **AF:1203**, "vlerke is vinne" (fish fins). → "Hulle vlerke help hulle swem, nie vlieg nie. Dié deel is onwaar."
  13. **EN:1312; AF:1187**, "it is all false" / "dus is alles onwaar", but the first half is true. → "so the whole sentence is false" / "dus is die hele sin onwaar".
  14. **AF:1233, 1255**, "voor alles" can mean "above all". → "Wat het ek heel eerste nodig? Tik daarop." / "Nou jy. Wat het jy heel eerste nodig?"
  15. **AF:1272, 1300**, "niks voor hom nodig het nie" is word-for-word English. → "Soek die begin: die kaart wat eerste kan gebeur." / "Nou jy. Watter kaart kan eerste gebeur?"
  16. **AF:927, 974**, "kry steun van die leidrade". → "Watter antwoord pas by die leidrade?" At 932 and 976: "Die leidrade pas daarby."
  17. **AF:865, 870, 896, 901**, "jy is Ben", "Wees die kind". → "Maak asof jy Ben is.", "Maak asof jy die kind in jou storie is." Same pattern for Lerato.
  18. **AF:1076, 1091**, "Ek hou elke ja." → "Ek kies elkeen met 'n ja."
  19. **AF:1214, 1217-1220**, "probeer dit breek". → "Nog 'n manier: soek een voorbeeld wat wys dit is nie waar nie." / "Watter voël wys die sin is onwaar?" / "Dit pas by die sin."
  20. **AF:802, 816**, "Waarmee gee ... water?" with "reën is water".
      - 802: "Watter water gebruik Thabo en sy tante vir die spinasie?"
      - 814: "Hulle maak dit nat met reënwater uit 'n tenk."
      - Match 805, 828, 816 and 838.
  21. **AF:263, 280, 334, 336, 344, 346, 507, 531**, "voor dit" / "ná dit". → "daarvoor" / "daarna", e.g. "maar geen r daarvoor nie". H2:21, 362, 365: "die getal net daarvoor".
  22. **AF:444**, "Die einde is nie." is an English cut-off. → "Die einde is nie dieselfde nie."
  23. **EN:721; AF:583**, "I put the before dog" / "Ek sit die voor hond". → "I put 'The' before 'dog'." / "'Die' kom voor 'hond'."
  24. **AF:1238**, "Dit het brood onder nodig." → "Dan die konfyt. Dit kom bo-op die brood."
  25. **AF:825**, "staan vir 'n naam". → "Dit, hy of hulle kom in die plek van 'n naam. Vra: wie of wat?" H2:456 "staan vir" → "beteken".
  26. **`do-it.ts`:148, 149; H1:224, 116**, "so daar is meer". → "Dus is daar meer.", "Dus is daar minder." H1:116: "Maak dus 3 spronge".
  27. **H1:224**, "Doen ook bo × k." → `Maal die boonste getal ook met ${k}.`
  28. **H1:43, 47, 52; AF:332, 342**, "Luister vir". → "Tel van 0 af. Wanneer sê jy ...?" / "Hoor jy albei aan die einde?"
  29. **H2:14, 18, 472, 476**, "Pas hulle een vir een." → "Pas hulle een vir een by mekaar."
  30. **H2:280**, "Ons lê hulle punt aan punt." → "Ons sit hulle punt aan punt."
  31. **H2:232, 234**, "'n kwart van die pad om". → "Dit is 'n kwart van die uur." / "Daar is nog 'n kwart van die uur oor."
  32. **H2:231**: Afrikaans says the *next* hour (halfvier = 3:30), but no step explains it. Add before `soTime`: "Ons noem die uur wat kom: half**vier**." Board: 3:30. Outcome: fix and teacher-review.
  33. **H2:174**, "Tien is een tien. Tig is meer tiene." → "Luister na die einde. 'n Woord met tien het een tien. 'n Woord met tig het meer tiene."
  34. **WordTutor.tsx:102, 142**: "___" is raw text in the title and on the board, so a screen reader says "underscore" or nothing. Show it hidden, with sr-only "missing word" / "woord wat weg is".
  35. **WordTutor.tsx:120-127**: tapping the same card again leaves the text unchanged, so many screen readers will not repeat the reason, although WordAct.tsx:6-7 promises it. Outcome: **test** with a screen reader.
  36. **WordAct.tsx:140-149**: a placed card's button disappears and focus is lost. Move focus to the next card, or to "Next" when done.
  
  ## LOW
  
  37. **AF:711**, "die sin wat dit vertel". → "Tik op die sin met die antwoord."
  38. **AF:729, 746**, "Die vraag sê waar." → "Die vraag begin met 'waar'. Ek soek dus 'n plek."
  39. **AF:217**, "Stop by die begin." → "Luister na die begin."
  40. **AF:1327**, "Ek ken voël." → "Ek ken die voël." EN: "I know the bird."
  41. **AF:1175**, "Is dit rooi?" after a plural. → "Is hulle almal rooi?"
  42. **H2:84**, "maak mekaar ongedaan". KABV Wiskunde Gr 4-6 uses "omgekeerde bewerkings". → "× en ÷ is omgekeerde bewerkings." for Grades 4-7.
  43. **H2:207**, "Die 0'e". → "Die nulle" (as in `do-it.ts`:146).
  44. **H2:416**, "maak nie saak". → "Dit maak nie saak watter prys eerste kom nie."
  45. **AF:345** and all sound splits: *melk* is often said "mellek", so a child may hear a vowel between l and k. Outcome: teacher-review.
  
  ## Reading level and sound
  - **Grades 1-3:** many bubbles have 12-18 words in 3 or 4 short sentences, above the flexible six-word guide. The longest replies in "gap" and "missing word" hold two ideas. **Teacher-review** for additional-language Grade 1.
  - **Sound kinds** (first, last, in, rhyme, syllables, make-word) need the child to say the word. Pictures with names help, but a child who cannot decode "Sss-on" gets nothing from the bubble. **Open-question**: hold these for Grade 1 until "Read to me" exists.
  - **Grades 4-7:** the tone is respectful and not childish.
  - **Language mixing:** I found no text in the wrong language. Buttons follow the app language by design.
  
  ## Not checked / limits
  - I viewed 4 picture sheets in full, not every screen. Some are older than the code (`xaf.png` shows "Dus is 4 rondtes 4 elk", since corrected).
  - I did not measure contrast or use a screen reader.
  - I checked KABV only in the Grade 4-6 Wiskunde document. The Afrikaans FAL ATPs were not compared page by page.
  - Nothing here is approved. All Afrikaans, including my proposals, is **HUMAN REVIEW REQUIRED**.
