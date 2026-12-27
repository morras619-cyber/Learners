
  Agent: Language and Accessibility Specialist. Task: wording review EN/AF.
  Method: AI-checked reading, plus a read-only script that rendered about 15 000 "why" texts (scratchpad `lang-why/out.txt`). I changed no files. `wt-p4` already had an unfinished merge.
  
  **Verdicts**
  
  | Part | EN | AF |
  |---|---|---|
  | A why texts | FAIL until 1 is fixed | FAIL until 1-3; HUMAN REVIEW REQUIRED |
  | A how-to-2 changes | PASS | PASS WITH CHANGES; HUMAN REVIEW REQUIRED |
  | B `wt-six` | PASS WITH CHANGES | PASS WITH CHANGES; HUMAN REVIEW REQUIRED |
  | C `wt-p4` | PASS | PASS, no language errors; HUMAN REVIEW REQUIRED |
  
  **Earlier review:** HIGH 8 is **fixed** (how-to-2-af.ts:203, 210-213). All `how-to-2-af.ts` MEDIUM items (21, 25, 29-33) are **fixed**, and so are LOW 43-44. For LOW 42 the new term is at :85, but the old wording stays at :84 and :135. Item 31's wording has come back in `why-af.ts` (4 below).
  
  Outcome is **fix** unless stated. AF = `/home/user/wt-maths2/src/i18n/why-af.ts`, EN = `why-en.ts` beside it.
  
  ## HIGH
  1. **False explanation in both languages**, `/home/user/wt-maths2/src/practice/why/kinds.ts:437` (same file in `wt-p4`). The code reads the hour from the answer, not the question.
     - 23:35 → "Dit is voor die middag, so die ure bly dieselfde: 11:35 nm."
     - 00:40 → "12 p.m. is noon itself. The 12 stays: 12:40 a.m."
     - It affects every 22:xx, 23:xx and 00:xx question turned into a.m./p.m. time.
     - Fix: when the answer is not 24-hour time, search only `prompt`. **Test** hours 00, 12, 22 and 23.
  
  ## MEDIUM
  2. **AF, about 30 lines: "so" used for "therefore"**, e.g. "So 74 is minder", "so ons tel op". This is spoken, English-like Afrikaans. The how-to files use "dus", and the last review had it changed.
     - Rule: "Dus" + verb first.
     - 8-9: `dus bly ${n} ${n}`
     - 49-50: "Ons tel dus op." / "Ons trek dus af."
     - 64, 79: `Dus is ${small} minder.`
     - 66, 69, 179, 204, 206: `Dus is ${big} meer/groter.`
     - 131, 140: "Dit is dus…"
     - 232: "Doen hulle dus eerste"
     - Same pattern for 74-75, 107, 118-119, 124, 165, 171, 193, 208, 212, 216, 221, 227-231, 248, 282, 287, 290, 294.
     - Keep "net so veel" and "So 'n vorm".
  3. **AF:277, 280: words differ from the question.** The question says "tolletjie" and "uitkomste".
     - `Die draaibord kan…` → `Die tolletjie kan…`
     - `Die eerste het ${a} uitslae.` → `Die eerste het ${a} uitkomste.`
  4. **AF:136**, "Dit is 'n kwart van die pad om." → "Dit is 'n kwart van die uur."
     - **:137**, "Daar kort nog 'n kwart." → "Daar is nog 'n kwart van die uur oor."
     - **:135**, "Die kort wyser is halfpad tussen 3 en 4" is followed directly by "halfvier". Add: "Ons noem die uur wat kom."
  5. **Wrong plural for 1**: "1 learners/leerders", "1 cubes/kubusse". EN and AF `onePiece`, `oneLayer`, `boxLayer`. Use "1 learner/leerder", "1 cube/kubus". **Test:** the plural checker lacks these words.
  6. **EN:59, AF:53**, "4 times 3 each uses up 12" / "4 keer 3 elk gebruik 12 op".
     - EN: `Give everyone 1 at a time. Everyone gets ${each}. That uses up ${used}.`
     - AF: `Gee elkeen 1 op 'n slag. Elkeen kry ${each}. Dit gebruik ${used} op.`
  7. **EN `sharedOut` in Grade 3 remainder stories**: "15 is shared into 2 equal parts… 1 left over" contradicts itself. When there is a remainder: `We share ${n} equally between ${k}.` / `Ons verdeel ${n} gelykop tussen ${k}.`
  8. **EN `change`**, "Your change is what you paid too much" → "Your change is the extra money you paid". AF is fine.
  9. **`difference`**
     - EN "How many more is the difference" → "The difference tells how many more"
     - AF "Hoeveel meer, is die verskil" → "Die verskil sê hoeveel meer"
  10. **`onePen`**
      - EN "5 pens cost the same each, so 1 pen" → "Every pen costs the same. 1 pen"
      - AF → "Elke pen kos ewe veel. 1 pen"
  11. **`modeCount`**
      - EN → `${n} comes up ${k} times. Every other number comes up fewer times.`
      - AF → `${n} kom ${k} keer voor. Elke ander getal kom minder kere voor.`
  12. **AF:107**, "Maak nie saak hoe jy dit vou nie, …" → "Dit maak nie saak hoe jy dit vou nie: die twee helftes pas nooit presies nie. Daar is dus 0 simmetrielyne."
  13. **AF:118, 290**, "so dit is al" is word-for-word English.
      - 118: "Die boks is net 1 cm hoog, dus is daar net 1 laag."
      - 290: "Die geld word net 1 jaar gespaar. Dit is dus al die rente."
  14. **Grade 1 pictographs** show "7 × 1 = 7", but × is not yet taught (`kinds.ts` says so itself). When each picture is worth 1: `${label} has ${k} pictures. Each one is 1. So ${k}.` / `${label} het ${k} prentjies. Elkeen is 1. Dus ${k}.`
  15. **Two spellings in one times-table lesson**: "Tel in 5's" (how-to-2-af.ts:120, 125; do-it.ts:122; AF:16, 28, 42) but "5'e" elsewhere (how-to-2-af.ts:284, do-it.ts:148). Use `inThe()` everywhere. KABV itself is mixed ("2's", "10e"). **Teacher-review** the form.
  16. **Reading load**: Grade 1-3 explanations average 15-21 words, with a maximum of 49-54 (money and shared-out stories). For Grades 1-3, drop the opening sentence where the sum already shows it, and aim for two sentences. **Teacher-review.**
  17. **B: `/home/user/wt-six/src/app/kids/subjects/[code]/page.tsx:171`** shows "We have no questions for these yet." alone when a subject has no questions, so "these" refers to nothing. Add a line: "We have no questions for this subject yet." / "Ons het nog geen vrae vir hierdie vak nie."
  
  ## LOW
  18. **`/home/user/wt-six/src/i18n/child-pages.ts` (af)**
      - `noTest` "Nou is daar geen toets nie. Sal ons iets leer?" → "Daar is nou geen toets nie. Kom ons leer iets." EN → "No test now. Let's learn something." The button is "Learn and practise", so a yes/no question has no matching button.
      - `grownUpAdds` "kan datums hier byvoeg" → "kan hier datums byvoeg"
      - `seeWeek` "Sien my week" → "Kyk na my week"
  19. **invitations/af.ts:191**, "Het dit jou bygebly?" is an idiom that is hard for additional-language readers → "Onthou jy dit nog?" The other shorter invitations read naturally and make no false claims.
  20. **AF:7**, "die grootste getal" (of two) → "die groter getal". **:221**, "grootste/kleinste een" → "groter/kleiner een".
  21. **AF:245-246**, "Om 5 by te tel, gaan jy…" → "As jy 5 bytel, skuif jy 5 na regs." / "As jy 5 wegneem, skuif jy 5 na links."
  22. **AF:15**, "Gaan een 10 aan" → "Tel een keer 10 by" / "Neem een keer 10 weg".
  
  ## C: end-of-round lines
  - "Dankie dat jy probeer het!" and "Klaar!" are correct, honest and the same for every child.
  - "Klaar!" is looser than "Check-up finished." Optional: "Jou vrae is klaar."
  - "Hierdie een rus nou. Jy kan iets anders kies." is correct. Optional and clearer: "Ons laat hierdie een nou rus. Kies iets anders." **Teacher-review.**
  - "Mooi probeer!" (older text): can it sound sarcastic, like "nice try"? **Teacher-review.**
  - Phone (`/home/user/wt-p4/mobile/LiveCheckup.js:247-254`): "Klaar!" appears in the text and on the button. Text → "Kom terug om jou volgende stappe te sien."
  - I found no "mastered", "struggling" or false praise in the new wording.
  
  ## Not checked / limits
  - No live screens, contrast or screen reader.
  - The script covered numbers and plurals, not every story.
  - All Afrikaans, including my proposals, is HUMAN REVIEW REQUIRED. Nothing here is approved.
