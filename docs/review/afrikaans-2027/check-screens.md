# Independent check of the learner screens (commit 911372a): what to change

AI check, not a first-language reader. Saved again after the machine was replaced on 2 January 2027.

## Changed lines to fix
- `src/games/pizza/orders.ts:1173`: "{k} pizzas kos R{given}. Elke pizza kos ewe veel. Hoeveel kos {m} pizzas?" (the "each" was lost; answer unchanged)
- `mobile/LivePractice.js:321`: "Vee uit", not "Begin weer"
- `mobile/LiveCheckup.js:273`: "Ons kon nie verder gaan nie. Maak dit weer oop. Jou gestoorde werk is nog hier."
- `src/i18n/after-test.ts:24, 25, 28`: "Jy het alles reg in:" / "Jy het party vrae reg in:" / "Nog nie al jou antwoorde oor {topic} was reg nie."
- `scripts/pizza-preview/connected.js:351`, `math-first.js:117`: "Nog nie reg nie. Probeer weer!"
- `scripts/pizza-preview/connected.js:298`: "Jou sterre raak nooit op nie."
- `scripts/pizza-preview/math-first.js:97`: "Die somme wat jy reg het"
- `mobile/LivePractice.js:835`: "Maak weer oop"
- `src/exams/readiness.ts:226`: keep "die laaste oefentoets"; `af.ts:218`, `parent/af.ts:372-393`, `parentWords.cjs:666-683` follow in the same release
- `mobile/MobileAccess.js:303`, `SketchAccess.js:47`: "Probeer weer"

## "Toets-jouself" becomes "kort toets" (child and parent); locked round, one set
- `dx-af.ts:194`, `LiveCheckup.js:253`, `LiveLearningCentre.js:532`: "Kort toets"
- `dx-af.ts:196`: "'n Kort toets wys wat jy goed ken en wat jy volgende moet oefen. Geen punte en geen sterre nie. Doen net jou bes."
- `dx-af.ts:200`, `LiveLearningCentre.js:556`: "Begin die kort toets"; `dx-af.ts:201`, `LiveLearningCentre.js:555`: "Gaan voort"
- `LiveCheckup.js:246`: "Maak die kort toets toe"; `LiveLearningCentre.js:580`: "Ons kon nie die kort toets laai nie."
- `homework-open.ts:18`: "'n kort toets"; `what-i-did.ts:21`: "Ek het 'n kort toets klaargemaak."
- Parent: `calm-words.ts:241-288`, `page-words-af.tsx:76, 84, 135`, `parent/checkup.ts:168, 197, 201, 202`, `parent/af.ts:125, 140, 290`, `parent/story.ts:102`
- Tests: `mobile-same-as-web.db.test.ts:845`, `same-words.db.test.ts:141, 150`, `parent-facts.test.ts:91`, `e2e/intelligent-home.spec.ts:754`
- Safe now: `LiveCheckup.js:246` "Maak toe"; `LiveLearningCentre.js:580` "Ons kon nie die vrae laai nie."

## Missed faults, free files
- `exam-centre.ts:31` + `planWords.cjs:206`: "Maak jou gereed vir enige vak"; `home-af.ts:65`: "Maak jou gereed vir toetse"
- `invitations/af.ts:23, 24, 40`: "Ons gaan voort met / Gaan voort / Gaan voort met"
- `practice-exam.ts:133` + `planWords.cjs:227`: "Hierdie oefenvraestel is nou nie hier nie. Jy kan nog onderwerpe kies."
- `practice-exam.ts:137` + `planWords.cjs:231`: "Daar is nou geen oefenvraestel vir hierdie vak nie."
- `homework-kinds.ts:273`: "Lees jou woordsom weer."; `homework.ts:103`: "Lees jou woordsom weer, of ..."
- `orders.ts:824`: "... is meer, dus is {x} meer."; `orders.ts:1151`: "... = {n}. Dus: {a} = {b}."
- `tutorFlow.cjs:295` (with `af.ts:492`): "Jy het dit reggekry! Mooi dat jy weer probeer het."

## Parent lines (parent work)
- `practice-exam.ts:145` "wat u kind weet"; `:147` "moet dus nie hul punte vergelyk nie"; `:153, 154, 159` "Wraggies" for "die toep"
- "die toep" also in `parent/af.ts:242, 444, 447, 484, 486, 504, 519, 531`, `parentWords.cjs:709, 725, 740, 751`

## Frozen lines
- `af.ts:105` "Reggekry!"; `dx-af.ts:198` "Dankie! Nou die volgende een."
- Keep `af.ts:103, 106`. `af.ts:182` "Vorige keer was dit {n}. Nou is dit meer."; `:343` "as die vorige getal"; `:411` a teaching question for both languages (the "add a 0" trick fails for decimals)
