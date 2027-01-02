# Locked Afrikaans texts, maths: proposals only

Written by an AI editor, 2 January 2027. Not teacher-reviewed. Nothing in this list was changed: these files belong to the
content version or are frozen. "Line" is the line in the source file.

## src/i18n/maths-af.ts

Terms first:

| Line                         | Now                          | Better                      | Reason                                                                                                  |
| ---------------------------- | ---------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------- |
| 525                          | rombus                       | ruit                        | The same file says "ruit" in lines 635 and 644: one shape, two names                                    |
| 227                          | grootste gemene faktor (GGF) | grootste gemene deler (GGD) | kabv-terms.ts already replaces it while the app runs; put it in the file                                |
| 246, 247, 818                | Invoer, Uitvoer              | Inset, Uitset               | Same                                                                                                    |
| 668, 675                     | lynstuk                      | lynsegment                  | Same                                                                                                    |
| 753, 763                     | die gemiddeld                | die gemiddelde              | "Gemiddeld" is not a noun                                                                               |
| 771                          | tolletjie (spinner)          | draaibord                   | KABV word, see the terminology audit                                                                    |
| 823                          | sirkelgrafiek                | sirkeldiagram               | KABV word, see the terminology audit                                                                    |
| 119, 315, 345, 398, 433, 436 | na (after)                   | ná                          | "na" = to, "ná" = after; the help texts say ná                                                          |
| 846, 848                     | netto verdienste             | keep                        | The KABV EBW (p. 12) itself says this; "netto waarde" also stands in the app. A teacher must choose one |

Language:

| Line     | Now                                                     | Better                                                                                           | Reason                          |
| -------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------- |
| 765      | Watter kleur is jy die waarskynlikste om te kry?        | Watter kleur sal jy heel waarskynlik kry? (and: Watter kleur sal jy die minste waarskynlik kry?) | Word for word English           |
| 766      | hoe meer waarskynlik kry jy dit                         | hoe waarskynliker is dit dat jy dit kry                                                          | Same                            |
| 768      | Daar is die meeste / die minste {ans} tellers.          | Die sak het die meeste / die minste {ans} tellers.                                               | Not a good sentence             |
| 180      | Gelyke groepe, so ons tel ... bymekaar.                 | Gelyke groepe. Ons tel dus ... bymekaar.                                                         | "so" with English word order    |
| 835, 836 | ..., so daar is 'n wins / 'n verlies.                   | ... Daar is dus 'n wins / 'n verlies.                                                            | Same                            |
| 207      | Om 0 by te tel, verander 'n getal nie                   | 'n Getal verander nie as jy 0 bytel nie                                                          | Broken sentence                 |
| 208      | Om met 1 te maal, verander 'n getal nie                 | 'n Getal verander nie as jy dit met 1 maal nie                                                   | Same                            |
| 398      | Na 12-uur middag, tel 12 by die ure                     | Ná 12-uur die middag tel jy 12 by die ure                                                        | Word order                      |
| 181      | totdat daar nie genoeg oorbly om rond te gaan nie       | totdat daar nie genoeg is vir nog 'n rondte nie                                                  | "to go round" translated        |
| 744      | die tellingmerke                                        | die telstrepies                                                                                  | The word in the rest of the app |
| 822      | 'n Tellingtabel                                         | 'n Tabel met telstrepies                                                                         | Same                            |
| 686      | Dit het langs geskuif sonder om te draai of om te slaan | Dit het net geskuif. Dit het nie gedraai of omgeslaan nie                                        | "slid along" translated         |
| 821      | 'n Piktogram waar elke prentjie                         | 'n Piktogram waarin elke prentjie                                                                | waar to waarin                  |

English, same file pair (not changed): line 335 "Cubed means times itself three times" is loose (5³ = 5 × 5 × 5 is only two
multiplications), and the Afrikaans copies it. Line 662 "A chord ... but not through the centre": in mathematics a diameter
is also a chord. Both are simplifications a teacher should confirm.

## src/i18n/dx-af.ts (frozen)

| Line                      | Now                                                          | Better                                                     | Reason                                |
| ------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------- | ------------------------------------- |
| 101                       | ... is klaar dieselfde, so {a} {op} {b} = {ans}.             | ... is reeds dieselfde. Dus is {a} {op} {b} = {ans}.       | "so" as in English                    |
| 105                       | ..., so ruil een heel vir dele                               | ... Ruil dus een hele vir dele                             | so; heel                              |
| 107                       | Indien nie, breek een heel in dele.                          | Nee? Breek dan een hele in dele op.                        | Stiff; heel                           |
| 132                       | ..., so {b} is die eenvoudigste vorm.                        | ... {b} is dus die eenvoudigste vorm.                      | so                                    |
| 135                       | ..., so eet {k} keer soveel                                  | ... Eet dus {k} keer soveel stukke                         | so                                    |
| 142                       | Elke heel het {d} dele, so die hele gee {wd} dele.           | Elke hele het {d} dele. Die heles gee dus {wd} dele.       | so; three forms of one word           |
| 144                       | Hoeveel hele pas in? ... So {a} = {ans}.                     | Hoeveel heles pas daarin? ... Dus is {a} = {ans}.          | so                                    |
| 148                       | {a} is {x}, so een deel is {one}.                            | {a} is {x}. Een deel is dus {one}.                         | so                                    |
| 159                       | die heel is in MEER stukke gesny, so elke stuk is KLEINER    | die hele is in MEER stukke gesny. Elke stuk is dus KLEINER | so                                    |
| 167                       | ..., so hulle kan nog nie bymekaargetel word nie             | ... Jy kan hulle dus nog nie bymekaartel nie               | so                                    |
| 84, 109, 111, 149         | 'n heel, EEN heel, al die hele                               | 'n hele, EEN hele, al die heles                            | One form (line 169 already has heles) |
| 103                       | Hele by hele, breuke by breuke.                              | Heles by heles, breuke by breuke.                          | Same                                  |
| ui texts (from about 194) | Toets-jouself; 'n Toets-jouself wys; Begin die toets-jouself | Kort toets; Hierdie kort toets wys; Begin die kort toets   | "Toets-jouself" is not a noun         |
| ui texts                  | Gaan aan met                                                 | Gaan voort met                                             | Consistent                            |
| ui texts                  | Op na die volgende een.                                      | Nou die volgende een.                                      | "On to the next one"                  |

The terminology audit (docs/review/curriculum-audit/08-terminology-audit.md, CA4b-13) gives "'n geheel" as the KABV word for
"a whole". The free help texts say "hele, heles". One choice for a teacher, then everywhere the same.

## src/i18n/board-words.ts (content version)

| Line | Now                                                       | Better                                                 | Reason            |
| ---- | --------------------------------------------------------- | ------------------------------------------------------ | ----------------- |
| 32   | Die noemer {d} sê ons verdeel {whole} in {d} gelyke dele. | Die noemer {d} sê: verdeel {whole} in {d} gelyke dele. | Clear instruction |

## src/teaching/scene-library.json (generated from docs/specs/master-teaching-library)

| Place                                     | Now                                                                                          | Better                                                                              | Reason                         |
| ----------------------------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------ |
| lessons 0, 1 and others, complete         | Daar sal geen onderrigleidrade in die onafhanklike vrae wees nie.                            | Jy kry nie wenke by hierdie vrae nie.                                               | Very stiff for a child         |
| lesson 5, guided-done                     | Geen leidrade sal in die onafhanklike vrae verskyn nie.                                      | Jy kry nie wenke by hierdie vrae nie.                                               | Same                           |
| lesson 6 and others, complete             | Probeer twee ander vrae onafhanklik                                                          | Probeer twee ander vrae op jou eie                                                  | Same                           |
| lesson 3, contrast                        | Om een by elke getal te tel, het nie elke deel in dieselfde aantal kleiner dele verdeel nie. | As jy een by elke getal tel, verdeel jy nie elke deel in ewe veel kleiner dele nie. | English sentence               |
| lesson 5, restored                        | Om die weggeneemde hoeveelheid terug te tel, kontroleer die aftrekking.                      | Ons tel terug wat ons weggeneem het. So kontroleer ons die aftrekking.              | English sentence               |
| lesson 10, check                          | dus is 25% van R40 R10                                                                       | dus is 25% van R40 gelyk aan R10                                                    | Two amounts next to each other |
| lesson 6, all frames                      | gehele                                                                                       | heles (or the word a teacher chooses)                                               | Not the word in the help texts |
| lesson 2, labels                          | Eerste / Tweede ewe groot geheel                                                             | Eerste / Tweede geheel (ewe groot)                                                  | Hard to understand             |
| lesson 2 different-top, lesson 3 contrast | Watter is groter? Watter is gelyk aan                                                        | Watter een is groter? Watter een is gelyk aan                                       | Missing "een"                  |
| lesson 3, same                            | Voltooi 2/4 = ?/8.                                                                           | Vul in: 2/4 = ?/8.                                                                  | Everyday word                  |
| lesson 1, fair                            | die korrekte naam                                                                            | die regte naam                                                                      | Everyday word                  |
| lesson 1, total                           | Tel 3 rooi sirkels plus 5 blou vierkante.                                                    | Tel 3 rooi sirkels en 5 blou vierkante.                                             | Natural                        |
| lesson 5, remove-0                        | Tik die skêr                                                                                 | Tik op die skêr                                                                     | tik op                         |
| lesson 9, coach-join                      | Ons benodig albei lengtes saam                                                               | Ons het albei lengtes saam nodig                                                    | Stiff                          |

## mobile/teaching/TeachingScene.js line 185 and its twin review/teaching/TeachingScene.js

"Die heelgetal-blokkie" could be "Die heelgetalblokkie". Left alone: the two files must stay the same
(scripts/review/mtl-boundary.test.ts).
