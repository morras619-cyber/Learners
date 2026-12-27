# Review 1: 65 language "Show me how" lessons (Gr 4-7), commits 308f2f7 + 59e49e4

Agent: Subject Specialist (AI-checked only; not a teacher, not a first-language speaker).
Inputs: lessons-language-en.ts (32 lessons), lessons-language-af.ts (33), kinds-language.ts, choose.ts, kinds.ts, open.ts; educational-standards.md; the 16 ATP 2023/24 language PDFs Gr 4-7; the question bank through `askedQuestions` (854 recognised question views; 848 get a lesson). Seeded sample of 15 per concept per language (all where fewer), plus every other recognised question of figure, saying, proverb, image, who-does, main-idea, time-verb, sentence-job, word-parts, adj-form, joining, compare. Pictures: 3 sheets only (af-clauses-g4-11, af-adj-form-g4-21, af-figure-g4-3).
Band judged against: Intermediate (4-6) and Senior (7).

## Overall: CHANGE before use. 22 PASS, 43 CHANGE, 0 CUT
These are not the generic, padded lessons of the earlier rounds. Nearly every lesson has a test a child can use again, wrong taps mostly explain why, and the examples are concrete. The best: AF want/omdat verb place, main idea (small / wide / not there), EN "cross out behind the gate", AF skaduwee, adjective pairs. Most CHANGES are one or two lines. Ten matter most (M1-M10); the rest are polish or wider fit.

### Must fix
- M1 EN image: gives a child's answer away (beehive).
- M2 EN image: "Finish the simile" (choose_one) gets the meaning lesson.
- M3 AF who-does: "Vra voor die werkwoord" misleads when the sentence starts with Gister / Na skool.
- M4 AF clauses: "Zodwa was die kar" reads as "Zodwa was the car".
- M5 stem EN + AF: the test stops too early (helpful, vriendelik are real words that keep the meaning, and are wrong options).
- M6 AF split: "twee: een na elke kant" leads to the WRONG option bib-li-o-teek. EN split: "say them all?" does not reject ba-sket.
- M7 abc order EN + AF: "Long or short does not count" is false for bed / bedel, plan / plant (both in the bank).
- M8 EN time: "Soon we drank..." and "One day..." are both possible in the past; the reply is untrue.
- M9 AF figure: "Doen 'n ding wat mense doen?" can be read as "a thing that people do"; also "Daar is niks snaaks aan nie".
- M10 EN joining: when / until / so that are recognised but are not on the board.

## English lessons
| # | Lesson | Verdict |
|---|---|---|
| 1-4 | figure: Sizwe / gate / news / exam | CHANGE (shared board + ending) |
| 5 | word-meaning 'clutched' | PASS |
| 6 | word-meaning 'sound' | CHANGE (only `when`) |
| 7 | sentence-job | CHANGE |
| 8 | time past | CHANGE (one card) |
| 9 | time future | CHANGE (one card) |
| 10 | time now | PASS |
| 11 | stem 'replanted' | CHANGE (M5) |
| 12 | prefix 'mid-' | CHANGE (one word) |
| 13 | saying 'call it a day' | PASS |
| 14 | proverb 'A stitch in time' | PASS |
| 15 | image 'beehive' | CHANGE (M1, M2) |
| 16 | clauses | CHANGE |
| 17 | who-does | CHANGE (one step) |
| 18-19 | agree (sister; dogs behind the gate) | PASS, PASS |
| 20 | abc order | CHANGE (M7) |
| 21 | abc guide words | PASS |
| 22 | syllables count | CHANGE |
| 23 | syllables split | CHANGE (M6) |
| 24-25 | synonym; opposite | PASS, PASS |
| 26 | compare | CHANGE |
| 27-28 | joining (cold; tap) | CHANGE (M10) |
| 29 | passive | CHANGE (wording) |
| 30 | active | PASS |
| 31-32 | fact/opinion; main idea | PASS, PASS |

### Replacement text, English
**1-4 figure.** 12 of 33 questions are "Which SENTENCE has...": the ending "Which one gets a yes?" does not fit them. And 'Thunder grumbles like a bear' says yes twice (like + acts like a person), so an order is needed.
- figureTests say: "Three questions find it. Start at the top. Stop at the first yes."
- figureEnd: "Now you. Ask the three questions about each sentence you see. Stop at the first yes."

**6 'sound'.** Its hook ("You may know a word and still be caught") is untrue for one-meaning words: anonymous, applicant, compulsory, inconvenience, poaching. About two in three Gr 6-7 questions are of that kind (AF 'swaar' too: prestasie, waterdig, aanpasbaar). Fix: `when` = grade >= 6 AND prompt matches /\b(here|hier)\b|in (this|hierdie) (sentence|sin)|in die sin|mean in '/i. All other Gr 6-7 questions get lesson 5 (clutched / vasgeklem).

**7 sentence-job.** (a) "What a mess this is" is the same pattern as "What a beautiful sunset ___", so it shows the answer. (b) Warnings ("Watch out, the pot is boiling over ___") fit no line. (c) three HL questions say "imperative mood"; the lesson never does.
- Board: "[do] it → command (imperative)" and "[feel] it with me, or watch out → exclamation"
- Step 3 cards: "How cold it is today" fits: "You hear the feeling, and nobody must answer. It is an exclamation: it ends with !" / "How cold is it today": "'Is it' turned around: now somebody must answer. That is a question." / "It is cold today": "It just tells you something. That is a statement."

**8 past, `another`.** Replace card "Soon" with "Later this week": "That still has to come. 'Drank' is over."
**9 future, `another`.** Replace card "One day" with "Next winter": "Next winter still has to come, and 'will' points there too."

**11 stem.** In 5 of 9 questions a longer real word (helpful, replay, kindness) is a wrong option and passes both checks.
- Checks step: say "Two checks after every cut. Both yes? Then try to cut again." Show "1. Is it a [real word]?" "2. Is the [meaning] still inside?" "Sometimes a letter changed: lazi-ness → lazy"
- End: "Now you. Keep cutting, front and end. Stop when the next cut breaks the word or its meaning."

**12 prefix.** "The same piece does the same job" is not always true (-er in teacher and in taller). Say: "The same piece mostly does the same job. So what does 'midweek' mean?"

**15 image.** ENGHL-G6-T2-02-03-Q5: 'The rank is a beehive' with the answer "It is busy and noisy, full of people". The lesson says "busy and humming", "Everybody was busy and talking". New example:
- prompt "'At six in the morning our kitchen was a train station.' What does this mean?"
- step 1: show "[our kitchen]  and  [a train station]"
- share: "people rush in and out" (fits) "True of a station all day. In a kitchen before school too." / "trains stop there": "True of a station. No train stops in a kitchen." / "it has a stove": "True of a kitchen. A station does not need one."
- meaning: "Everybody was rushing about." (fits) "That is what the kitchen and the station share. That is the meaning." / "A train came into the kitchen.": "That takes the words exactly. It is only a picture." / "Everybody was still asleep.": "Is a station asleep at a busy time? No, so they cannot share this."
- Recogniser (M2): in byTerm, a prompt with "___" and as/so must give ask "finish" (now ENGFAL-G5-T4-04-03-Q7 gives "meaning"). Write an EN "finish" lesson; two word_bank questions have none. Draft, prompt "The wet floor was as slippery as ___.": step 1 "Look at the word between 'as' and 'as'. That is what they share." show "as [slippery] as ..."; try "soap": "Wet soap slides out of your hand. Slippery, just like the floor." / "sandpaper": "Sandpaper is rough. Your foot would stop." / "a chair": "You can sit on it, but nobody thinks of 'slippery'."; end "Now you. Which word stands between 'as' and 'as'? What is that most true of?"

**16 clauses.** The lesson asks "What kind of sentence is this?" and never answers; "main clause" is asked (Gr 4, 2 questions) but never named.
- Card "Neo swept the yard." reply: "You wait for nothing more. It can stand alone. That is the main clause."
- Step 4 say: "Our sentence had one part that cannot stand alone. So it is complex."
- `another`, second reply: "It breaks. 'And', 'but', 'or' and 'so' stay in the middle, between two equal parts: compound." ("so" is in the questions.)
- The front test itself is sound, in one direction only: if it moves, it is a subordinate clause. A part with "so that", "who" or "which" often cannot move. As written ("a part that can move like this leans on the other") it is true. Keep.

**17 who-does.** "what or whom" is right. 6 of 24 questions open with a time phrase, and the lesson never shows one.
- Add before the summary: tryOut "The subject does not always stand first. 'At six my aunt sells vetkoek.' Who sells?" cards "my aunt": "She still does it. She is the subject." / "At six": "That tells when. Six o'clock sells nothing." / "vetkoek": "That is what she sells: the object."
- `another`: show "[him, her, them] right after the verb → object"

**20 abc order.** Replace "Long or short does not count...": say "The first letter that differs counts, not the length. One word stops first? Then it comes first." show "tra[p] → tra[y]", "car → car[t]".

**22 count.** The board already prints cat · er · pil · lar, so the tap only counts pieces. Show "caterpillar" unsplit in countParts; the reply for 4 shows the parts.

**23 split.** 'ba-sket' passes "Can you say them all?" (sk can start a word; 2 questions). Add before the end: say "Now check the first piece. It must sound as it does in the word." show "[sis]-ter", "si-ster → 'si' sounds like 'sigh'". End: "Now you. Clap the beats. Say each piece. Does the first one still sound right?"

**26 compare.** 6 questions ask best / better / worst; the lesson says only "learn by heart". Replace with: say "A few words change completely. Look at the end: -st still means one above all the others." show "little → less → lea[st]", "far → furth[er] → furth[est]".

**27-28 joining.** 3 of the 10 questions that get the cold lesson have when / until / so that. "A turn" is unclear for FAL.
- Board in both: "a reason → because", "a result → so", "a surprise or a difference → but", "a choice → or", "a time → when, until", "a purpose → so that"
- Card "because" (cold): "'Because' brings a reason. Singing does not give anybody a cold."
- End: "Now you. What does the second part give: a reason, a result, a surprise, a choice, a time or a purpose?"

**29 passive.** "something gets it" is vague ("get it" = understand). Step 1: "First see what happens. One does something, and it happens to the other." Board: "What it happens to [comes first]". End: "Now you. Who does it, and what does it happen to? Which one stands first?"

## Afrikaans lessons
| # | Lesson | Verdict |
|---|---|---|
| 1-4 | beeldspraak: hondjie / yskas / stilte / toets | CHANGE (M9) |
| 5 | 'vasgeklem' | CHANGE (one card) |
| 6 | 'swaar' | CHANGE (`when`, two lines) |
| 7 | sinsoorte | CHANGE |
| 8 | stamwoord 'onveiligheid' | CHANGE (M5) |
| 9 | 'mede-' | CHANGE (two lines) |
| 10 | 'met lang tande' | PASS |
| 11 | 'Soos jy saai' | CHANGE |
| 12-13 | donderslag; so glad soos | PASS, PASS |
| 14-15 | saamgesteld; bysin | CHANGE (M4) |
| 16 | sinsdele | CHANGE (M3) |
| 17-18 | lydend; bedrywend | CHANGE (small) |
| 19 | alfabeties | CHANGE (M7) |
| 20 | tussen twee woorde | CHANGE |
| 21 | lettergrepe tel | CHANGE (as EN 22) |
| 22 | lettergrepe verdeel | CHANGE (M6) |
| 23-24 | sinoniem; teenoorgestelde | PASS, PASS |
| 25 | trappe | CHANGE |
| 26-27 | voegwoorde (verkoue; kraan) | CHANGE |
| 28 | want / omdat | PASS (best lesson of the set) |
| 29 | hoog / hoe | CHANGE (one step) |
| 30-31 | jonk / jong; oud / ou | PASS, PASS |
| 32-33 | feit / mening; hoofgedagte | PASS, PASS |

### Replacement text, Afrikaans
**1-4 beeldspraak.**
- Board say: "Drie vrae help jou. Begin bo. Stop by die eerste ja."; third line: "Doen 'n ding iets wat [mense] doen? → personifikasie"
- Cards "'n Ding doen wat mense doen." → "'n Ding doen iets wat mense doen." "Doen 'n ding wat mense doen?" → "Doen 'n ding iets wat mense doen?" Question "Waar doen 'n ding wat net mense doen?" → "Waar doen 'n ding iets wat mense doen?"
- "Daar is niks snaaks aan nie." → "Daar is niks snaaks daaraan nie."
- figureEnd: "Nou jy. Vra die drie vrae by elke sin wat jy sien. Stop by die eerste ja."
- Stilte: walking is not only human, and "Die stilte kry dit hier" is clumsy. Card → "Die stilte klop aan elke deur." reply "Mense klop aan 'n deur. Hier doen die stilte dit. Personifikasie."
- Toets: "Die toets doen hier niks. Dit is net iets." → "Die toets doen hier niks. Die sin sê net wat dit is."

**5** card "styf gehou" → "styf vasgehou".
**6** `when` as EN 6. Card "vol gewig" (not idiomatic) → "met baie gewig". Card "Sy moes honger skool toe loop." → "Sy moes elke dag ver en honger skool toe loop." (the reply already speaks of "ver").

**7 sinsoorte.** Board: "saam [voel], of oppas → uitroepsin" ("Pasop, die stoof is warm___"). "Wat 'n gemors" copies 4 word-bank questions "Wat 'n pragtige dag___". Step 3 cards: "Sjoe, maar dit is koud vandag" (fits): "Jy hoor die gevoel, en niemand hoef te antwoord nie. Uitroepsin, met 'n !" / "Is dit koud vandag": "Nou moet iemand antwoord. Dit is 'n vraagsin." / "Dit word vandag koud": "Dit vertel jou net iets. Dit is 'n stelsin." End: "...Moet die luisteraar antwoord, iets doen, saamvoel of net weet?"

**8 stamwoord.** 'veil' is a real Afrikaans verb (iets opveil) and the reply is true: keep it. But vriendelik and skuldig pass both checks and are wrong options in 3 of 5 questions (key: vriend, skuld).
- Checks: say "Toets ná elke sny. Twee keer ja? Probeer dan nog 'n stukkie afhaal." show "1. Is dit 'n [regte woord]?" "2. Is die [betekenis] nog daar?"
- End: "Nou jy. Hou aan sny, voor en agter. Stop as die volgende sny die betekenis breek."

**9 mede-.** "Dan sou daar iets soos 'nie' in moes wees." → "Dan moes die woord met iets soos 'nie-' begin." and "Dieselfde stukkie doen dieselfde werk." → "Dieselfde stukkie doen gewoonlik dieselfde werk."

**11 spreekwoord.** Usual form: "Wat jy saai, sal jy maai" (prompt + step 1). 'maai' is unknown to many FAL children: add show line "maai = oes". "Dit is van 'n plaas" → "Dit gaan oor 'n plaas".

**14-15 clauses.** "was" is first read as "is/was"; "vee" is also livestock. Use hark / skil throughout:
- "Neo [hark] die werf en Zodwa [skil] aartappels." / "Neo hark die werf. Zodwa skil aartappels. Dit is 'n saamgestelde sin." / "Neo hark, maar die wind waai alles terug." / "Neo en Zodwa hark die werf." / "Neo hark die groot werf ná ete."
- bysin: "Neo [hark] die werf," / "omdat dit vol blare [is]." Main clause card "Neo hark die werf".
- "werkwoord gewoonlik agter" is true, and 'gewoonlik' is right (after "dat" may be left out: "Ek weet hy is siek"). Keep. "bysin" stands in the ATP only for Gr 7 (HL and FAL), where the questions about it are. Gr 5 has "komplekse sinne", and the lesson explains the word: acceptable.

**16 sinsdele.** 4 of 33 questions start "Gister het..." or "Ná skool speel...": in front of the verb stands the time, not the subject.
- Step 2 say: "Vra met die werkwoord: wie of wat verkoop?" Step 3: "Vra nou: sy verkoop wat?"
- Add: tryOut "Die onderwerp staan nie altyd eerste nie. 'Vanoggend verkoop my tannie vetkoek.' Wie verkoop?" cards "my tannie": "Sy staan nou ná die werkwoord, maar sy doen dit nog. Onderwerp." / "vanoggend": "Dit sê wanneer. Vanoggend verkoop niks nie." / "vetkoek": "Dit word verkoop. Dit is die voorwerp."
- "altyd om die werkwoord" → "altyd rondom die werkwoord". Show the gesegde step only when ask is "verb" or "all" (the lesson is long for Gr 4 FAL).

**17-18 passive.** "ge-" is not true of verbs with her-, ver-, be- (bank: 'is ... herstel'). Boards: "nou: [word] deur die bok gevreet", "verby: [is] deur die bok gevreet"; active: "[word] gevreet → nou: vreet", "[is] gevreet → verby: het gevreet". "iets kry dit" → "Een doen iets, en met die ander een gebeur iets."; "Waarmee dit gebeur, staan [eerste]"; end "Nou jy. Wie doen dit, en met wie of wat gebeur dit? Watter een staan eerste?"

**19** "Lank of kort maak nie saak nie..." → "Die eerste letter wat verskil, tel, nie hoe lank die woord is nie. Hou een woord eerste op? Dan kom hy eerste." show "bra[a]i → bra[n]d", "vis → vis[ser]".
**20** 2 of 3 questions give PAIRS (rigwoorde, kopwoorde) and ask between which pair the word stands. Step 1: "Bo-aan die bladsy staan die eerste en die laaste woord. Dit is die rigwoorde (of kopwoorde)." End: "Nou jy. Doen albei toetse met elke keuse, letter vir letter."
**21** show "lappieskombers" unsplit until the tap.
**22** Last tell: "Kyk na die medeklinkers in die middel." show "twee: gewoonlik een na elke kant → mu[s-k]ie", "met l of r agteraan bly hulle saam → fa-[br]iek", "een: gaan saam met wat volg → kie-[t]e".

**25 trappe.** Signals: "met een ander → [-er], met 'as' of 'nog'" (4 of 20 questions have "nog ___", without "as"). Endings: say "Party woorde verander heeltemal. Kyk na die einde: -ste wys nog een bo almal." show "laag → la[er] → laag[ste]", "min → min[der] → min[ste]".

**26-27 voegwoorde.** "Kagiso is verkoue" → "Kagiso het verkoue" (prompt, board, frame); "As jy verkoue het, sing jy gewoonlik sleg."; "'n Verkoue maak sing moeiliker" → "'n Verkoue maak dit moeiliker om te sing, nie makliker nie."; "'n draai → maar" → "'n verrassing of verskil → maar" (and in both endings). Kraan card "want": "Nou is die rivier die rede dat die kraan breek! En ná 'want' sou ons sê: want ons haal."

**29 hoog / hoe.** "die stomp mes" is right and "stompe" is not used. But "Jou oor help jou" does not help a FAL child, and "Leer hulle in pare" gives no how. Replace step 4: say "Kyk na die laaste letter. Kort woorde op -g of -d verander dikwels voor die ding." show "is droog → die dro[ë] pad", "is breed → die bre[ë] rivier", "is vars → die [vars] brood".

### The author's own doubts
| Doubt | My reading (AI-checked) |
|---|---|
| 'jonge' not used | Fine for "'n jong man" ("die jonge" lives on only in old or fixed use). Teacher line. |
| 'stompe'; "die stomp mes" | Right |
| 'veil' inside onveiligheid | True, and a good trap |
| bysin: werkwoord gewoonlik agter | True with "gewoonlik" |
| the word "bysin" | In the Gr 7 ATP, HL and FAL (HL PDF p.3, 8, 10, 12, 18, 20; FAL p.3, 13, 19); not in Gr 4-6 |
| 'lang tande' | A real idiom, right meaning (eat without wanting to) |
| EN "move it to the front" | Valid in the direction used; add "so" |
| EN "what or whom" | Right |
| "metafoor" missing in Gr 4 and 7 | NOT so: the plural "metafore" is there (Gr 4 PDF p.1, 5, 9; Gr 7 p.2; HL and FAL). No term problem. |

Terms absent from the ATPs though asked: guide words / rigwoorde / kopwoorde (no grade); personification / personifikasie in Gr 7 (in Gr 4-6 yes); stamwoord in Gr 4-5 (there "basisvorm"). A matter for the questions, not a lesson fault.
FAL level: sentences are short and mostly concrete. Hard spots: maai, "a turn" / "'n draai", "gets it" / "kry dit"; the AF sinsdele lesson is long. All handled above.

## Recogniser
Sample = 15 per concept per language (all where fewer). "Wrong" = lesson for another task, or gives the answer. "Weak" = right concept, but the lesson misses what this question needs.
| Concept | EN wrong / weak | AF wrong / weak | Examples |
|---|---|---|---|
| figure | 0 / 0 of 15 | 0 / 0 of 15 | all 77 read: no misfire; the ending fits "find" badly |
| saying | 0 / 0 of 15 | 0 / 0 of 15 | all 50 read; weak: AFRFAL-G7-T1-04-01-Q8 (choose the idiom for a story) |
| proverb | 0 / 0 of 15 | 0 / 0 of 15 | all 38 read |
| image | 2 / 0 of 15, and 1 without a lesson | 0 of 13 | ENGHL-G6-T2-02-03-Q5 gives away; ENGFAL-G5-T4-04-03-Q7 wrong side |
| word-meaning | 0 / 6 of 15 | 0 / 5 of 15 | "two meanings" hook on anonymous, prestasie |
| agree | 0 / 0 of 15 | none | |
| time-verb | 0 / 0 of 15 | none | all 29 read |
| joining | 0 / 3 of 14 | 0 / 0 of 15 | when, until, so that |
| compare | 0 / 3 of 15 | 0 / 5 of 15 | best, better; nog ___, beste, meeste |
| sentence-job | 0 / 1 of 15 | 0 / 0 of 15 | imperative mood; whole bank: two warnings (Watch out, Pasop) |
| who-does | 0 / 3 of 15 | 0 / 1 of 15 | "After lunch, ..."; "Gister het my ouma ..." |
| clauses | 0 / 2 of 15 | 0 of 12 | ENGFAL-G4-T1-04-03-Q7 (is it a complete sentence?), main clause |
| passive | 0 of 13 | 0 / 1 of 13 | 'herstel' has no ge- |
| same / opposite | 0 of 30 | 0 of 30 | |
| word-parts | 0 / 3 of 15 | 0 / 2 of 15 | replayed, unhelpful, unkindness; onskuldig, vriendelikheid |
| fact-opinion | 0 of 15 | 0 of 15 | |
| main-idea | 0 of 13 | 0 of 15 | all 29 read |
| abc | 0 / 1 of 15 | 0 / 3 of 15 | plan / plant, bed / bedek; rigwoord pairs |
| adj-form (goed / goeie) | none | 0 of 14 | all 14 right, ou / jong split right |
| split-word | 0 / 3 of 15 | 1 / 0 of 15, and 2 without a lesson | basket, elephant; biblioteek: the rule points to a wrong option |
In the samples: 3 wrong of about 550 (well under 1%), about 42 weak (about 8%). The recogniser itself is sound; the misfit sits in lesson lines. Limit: I judged only what it recognises, not questions it misses.

## Gives the answer away?
One clear case (beehive). Near-copies: "What a mess this is" and "Wat 'n gemors is dit tog" for "What a / Wat 'n ... ___". `givesAway` compares card text only, so a shared image or pattern slips through.
Proposed tests: (1) for `image`, the lesson must not name either of the two things in the question; (2) for sentence-job "!", no lesson card starts with the same two words as the question; (3) replay the split rule on every split question: the right option must survive, with biblioteek and basket as fixed cases; (4) a prompt with "___" and as/soos always gives ask "finish".
Every lesson names all the options of a small set (simile / metaphor..., because / so / but). That is the method, not a give-away.

## Only a teacher or first-language speaker can settle (HUMAN REVIEW REQUIRED)
1. "is verkoue" or "het verkoue" as the school norm.
2. "Wat jy saai" or "Soos jy saai" as the form taught.
3. "jonge" never before a noun in school Afrikaans?
4. Do schools call an "omdat" sentence "saamgesteld" or only "kompleks"? The lesson's count test (twice who + do) would call it saamgesteld; the bank keeps them apart. No bank question has both as options for "saamgesteld".
5. Gesegde = all the verbs only, or everything but the subject?
6. daarom / dus after a comma or a semicolon; does the school call them voegwoorde?
7. "vang" for trick ("die betekenis kan jou vang") and "sommer" in the metafoor question: natural to a child?
8. EN el-e-phant: by ear a child cannot decide between el-e- and e-le-; which dictionary rule does the school use?
9. The chin test with FAL speakers: does it give the right count?
10. rigwoorde, kopwoorde or trefwoorde: which word is used in class?

Proposed outcome: M1-M10 and the replacement lines = fix; the four checks above = test; the ten points = teacher-review.
Not checked: how children react; screens beyond 3 sheets; questions the rules do not recognise; my replacement lines have not been run through the lesson tests or phone fit, and need a second reader (I wrote them).
