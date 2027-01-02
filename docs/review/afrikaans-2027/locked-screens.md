# Locked Afrikaans texts, learner screens: proposals only

Written by an AI editor and corrected with `check-screens.md`, 2 January 2027. Not teacher-reviewed. Nothing in this
list was changed: these files are frozen, belong to the content version, or need the founder's yes. Screens outside
lessons and questions only. "Together" names the free website or phone line that must change at the same time.
**(T)** = a teacher must choose.

## A. src/i18n/af.ts

### Wrong or misleading

| Line | Now | Better | Reason |
|---|---|---|---|
| 164 | Vandag: gaan oor al die onderwerpe. | Vandag: gaan deur al die onderwerpe. | "gaan oor" means "is about". Together: planWords.cjs `study.review` |
| 237 (shown by 245) | Maak gereed | Maak jou gereed | "Make what ready?" The free files already say it right |
| 249 | Beter as laas keer. Uitstekend! | Beter as laas. Puik werk! | "laas keer" is not standard |
| 182 | Op van {n} die vorige keer | Vorige keer was dit {n}. Nou is dit meer. | "Up from" word for word |
| 105 | Jy het dit! | Reggekry! | "You got it" word for word |
| 492 | Jy het dit! Mooi so dat jy weer probeer het. | Jy het dit reggekry! Mooi dat jy weer probeer het. | Same. The phone (tutorFlow.cjs:295) already says the better line, so website and phone differ until this is done |
| 94, 95, 213 | Gaan aan met leer / Gaan aan / Gaan aan met die vinnige kyk | Leer verder / Gaan voort / Gaan voort met die vinnige kyk | One word for "Continue". Together: planWords.cjs `checkContinue` |

### Translated English

| Line | Now | Better | Reason |
|---|---|---|---|
| 53 | Vir grootmense: wat hierdie onderwerp dek | Vir grootmense: waaroor hierdie onderwerp gaan | "covers" word for word |
| 46 | Trek aan | Trek jou dier aan | Alone it tells the child to get dressed. Lines 117 and 120 are good |
| 47 | Teken uit | Meld af | Usual word. Together: SketchHome.js:174, e2e/practice.spec.ts:268, e2e/intelligent-home.spec.ts:1150, mobile-family-screens.db.test.ts:534 |
| 110 | Sien my uitslae | Kyk hoe dit gegaan het | "uitslae" is the language of exam results |
| 135 | Week tevore | Vorige week | Goes with "Volgende week". Together: planWords.cjs `prevWeek` |
| 141 | Niks wat kom nie. | Hier kom nou niks. **(T)** | Half a sentence. The list holds every kind of event, not only tests and tasks, so the line must not name those two |
| 142 | Niks nie | Niks | "Niks nie" does not stand alone. Together: planWords.cjs `free` |
| 158, 159 | Vandag se sessie / Geen studiesessie vandag nie. | Vandag se leertyd / Geen leertyd vandag nie. | "sessie" is not a child's word. Together: planWords.cjs `study.title` |
| 165, 246 | Hersien dit uit jou skoolboek | Leer dit weer uit jou skoolboek | "Hersien" is hard below Grade 4. Together: planWords.cjs `study.book` |
| 168 | 'n Vinnige opwarming, as jy wil: | 'n Paar vinnige vrae, as jy wil: | "warm-up" word for word |
| 177 | Vat jou tyd. Jy mag ná die horlosie klaarmaak. | Vat jou tyd. Jy mag klaarmaak, al is die tyd om. | "after the clock" word for word |
| 218 | Kleedrepetisie | Laaste oefentoets **(T)** | Theatre word. One set with `src/exams/readiness.ts` (done), `parent/af.ts:372-393` and `parentWords.cjs:666-683`: release them together |
| 241 | Hou dit sterk | Hou dit vars **(T)** | "Keep it strong" word for word |
| 248 | Jy het dit gedoen! Op na die volgende een. | Jy het dit reggekry! Nou die volgende een. | "On to the next one" word for word |
| 259 | Jou dier is steeds trots op jou! | Jou dier is nog altyd trots op jou! | "steeds" is bookish |
| 491 | reeds probeer | al probeer | Child's word. Together: LiveCheckup.js:58 |
| 495, 503 | Nooit opgegee nie | Nooit moed opgegee nie | The phrase is "moed opgee". Line 511, the sticker's name, may stay |
| 507 | Dit vat moed. | Dit was dapper! **(T)** | The old line is ordinary spoken Afrikaans; the new one is nicer for a child |
| 515 | Sien die slim manier | Kyk na die slim manier | |
| 91 | Op 'n iPhone voeg jou grootmens eers Wraggies Kids by die tuisskerm. | Op 'n iPhone moet jou grootmens eers Wraggies Kids by die tuisskerm voeg. | The split verb hides what must be done |
| 276 | 'n Vinnige uitdaging meng onderwerpe wat jy al geoefen het. Oefen eers twee onderwerpe in 'n vak. | 'n Vinnige uitdaging het vrae uit onderwerpe wat jy al geoefen het. Oefen eers twee onderwerpe in 'n vak. | A challenge does not "mix" |

Keep as they are: 103 "Mooi werk!", 106 "Goeie poging!", 228 and 229 (already "Gaan voort"), 261 "Terug huis toe" **(T)**,
268, 283, 285 and 286 "Meesteruitdaging" **(T)**.

### Maths words in af.ts

| Line | Now | Better | Reason |
|---|---|---|---|
| 16 | eenhede | ene **(T)** | KABV Wiskunde Gr 4-6 says "tiene en ene". **Do not change this line alone.** More than twenty code files ask `places[0] === "eenhede"` to know that the child reads Afrikaans (how-to-2.ts to how-to-14.ts, own-solution.ts, practice/place-names.ts, practice/why/*), and `how-to.ts` changes "ene" into "eenhede" from Grade 4 on purpose. Changing the word would show English lessons |
| 363, 465 | is reeds 'n veelvoud van | is al 'n veelvoud van | Child's word |
| 343 | Elke getal is {step} meer / minder as die een voor hom | ... as die vorige getal | Clearer |
| 411 | Maal 10: sit 'n 0 agteraan! | Maal 10: elke syfer skuif een plek na links. **(T)** | Teaching, not style, and the English has it too: the trick fails for decimals. Decide for both languages |
| 413, 416, 419 | Slim truuk: | Slim plan: **(T)** | "truuk" suggests cheating. `src/practice/session.db.test.ts:510` looks for "Slim truuk" |

## B. "Toets-jouself" becomes "kort toets", for child and parent: one set, one release

"Toets jouself" is an instruction, not a thing. "Vinnige kyk" stays the study plan's quick check only. `dx-af.ts` is
frozen, so the whole set needs the founder's yes.

| File and line | New |
|---|---|
| dx-af.ts:194; LiveCheckup.js:253; LiveLearningCentre.js:532 | Kort toets |
| dx-af.ts:196 | 'n Kort toets wys wat jy goed ken en wat jy volgende moet oefen. Geen punte en geen sterre nie. Doen net jou bes. |
| dx-af.ts:200; LiveLearningCentre.js:556 | Begin die kort toets |
| dx-af.ts:201; LiveLearningCentre.js:555 | Gaan voort |
| LiveCheckup.js:246 (now "Maak toe") | Maak die kort toets toe |
| LiveLearningCentre.js:580 (now "Ons kon nie die vrae laai nie.") | Ons kon nie die kort toets laai nie. |
| homework-open.ts:18 | ’n kort toets (small letter: it stands inside a sentence; keep the curly apostrophe) |
| what-i-did.ts:21 | Ek het ’n kort toets klaargemaak. |
| Parent: calm-words.ts:241-288; page-words-af.tsx:5, 76, 84, 135; parent/checkup.ts:168, 197, 201, 202; parent/af.ts:125, 140, 290; parent/story.ts:102 | kort toets (parent work) |
| Tests that quote it: mobile-same-as-web.db.test.ts:845; same-words.db.test.ts:141, 150; parent-facts.test.ts:91; e2e/intelligent-home.spec.ts:754 | follow the words |

Also in dx-af.ts, line 198: "Dankie! Op na die volgende een." becomes "Dankie! Nou die volgende een."

## C. data/diagnostics/grade6_fractions.json:1127 and its copy mobile/lessonFixture.json:12

"'n Breuk is 'n deel van 'n heel." becomes "'n Breuk is 'n deel van 'n hele." "Heel" is not a noun (KABV: "'n hele").

## D. src/games/pizza/orders.ts:181

"een heel" becomes "een hele". This is an answer choice, so only with a new question version.

## E. Phone files pinned by mobile/tests/visualStandard.test.cjs

| File and line | Now | Better |
|---|---|---|
| AdventureHome.js:152 | Kon nie stoor nie. Probeer weer. | Ons kon dit nie stoor nie. Probeer weer. |
| AdventureHome.js:157 | Voltooi missie | Maak die missie klaar |
| AdventureHome.js:161 | Sluit uitdaging | Maak die uitdaging toe |
| AdventureHome.js:171, 216 | Hersien missie | Kyk weer na die missie |
| AdventureHome.js:172, 191 | Voltooi | Klaar |
| LiveLearner.js:376 | Maak pizzas en voltooi bestellings! | Maak pizzas en maak elke bestelling klaar! |
| App.js:203 | nie as bemeestering aangeteken nie | tel nie vir jou vordering nie |
| App.js:209 | Aktiwiteit voltooi! | Aktiwiteit klaar! |
| App.js:210 | Eerste pogings korrek: | Met die eerste probeerslag reg: |
| App.js:300 | Maatjievoorkeur kon nie gestoor of gelaai word nie. | Ons kon nie jou maatjie stoor of laai nie. |
| App.js:334 | Foto → Kontroleer teks → Leer | Foto → Gaan die teks na → Leer |

## F. Founder-approved, safety or privacy lines (suggestions only)

| File and line | Now | Suggestion |
|---|---|---|
| round-length.ts:25 | {what} was vandag korter: dit het {count} gehad. | {what} was vandag korter: daar was {count}. |
| session-end.ts:34, 35 | Gaan aan of stop? Jy kies. / Gaan aan | Gaan voort of stop? Jy kies. / Gaan voort. Test: session-end.db.test.ts:193 |
| MobileAccess.js:298, SketchAccess.js:202 | Die gedeelde voorskoubediener is nog nie gekoppel nie. Geen rekeningbesonderhede word versamel nie. | Die voorskou is nog nie gekoppel nie. Ons versamel geen besonderhede van jou rekening nie. |
| MobileAccess.js:378, SketchAccess.js:262 | Slegs voorskou. Die toestelkoppeling word veilig gestoor; jou PIN word nie gestoor nie. | Net 'n voorskou. Ons stoor veilig dat hierdie toestel gekoppel is. Ons stoor nie jou PIN nie. |
| pin-words.ts:37 | Nou eers toe. | No change: a test forbids "gesluit" on purpose |

## G. English lines to look at (not edited)

| File and line | English | Why |
|---|---|---|
| scripts/pizza-preview/connected.js:201 | We could not reach Learners. | Old product name |
| practice-exam.ts `missingTopics` | These topics have no questions in the app yet: | The Afrikaans will say Wraggies |
| orders.ts, about line 1096 | Line up the decimal points (commas) | South African decimals use the comma; "digits after the point" confuses |
| af.ts and en.ts 411 | Times 10: put a 0 on the end! | See A, maths words |
