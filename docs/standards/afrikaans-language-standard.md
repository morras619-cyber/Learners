# Afrikaans language standard

For everyone who writes or edits Afrikaans in Wraggies (FD-0140, January 2027). The founder's aim: natural, professional Afrikaans that is familiar
to South African parents and learners, never directly translated English.

**Status: draft by an AI writer, not a first-language human reader.** Choices marked **(TC)** are for a teacher or another first-language speaker
to confirm. Counts are texts found on 2 January 2027 by `scripts/review/afrikaans-sheets.ts`.

## 1. Hard limits, before any edit

1. **Marking is sacred.** Never change an answer, accepted answer, option, question id or anything the marker compares (`[M]` in the sheets). A
   published question's marking never changes. If an edit would touch the meaning of the question, its options or its answers, leave it: the
   question is retired and a **new question** replaces it ([lesson-writing.md](lesson-writing.md), section 1).
2. **In a language subject the wording is the content.** Never "improve" a deliberate error in a spot-the-mistake question, dialect or style in a
   text, or the sentence a question is about.
3. **Same meaning as the English, never more.** To parents: no percentages, and never _bemeester, sukkel, swak, agter, druip_. Do not say that
   something _bewys_ learning ("Nog nie genoeg bewyse nie" is allowed: it claims nothing). Say _ná_ the lesson, never _danksy_ the lesson.
4. **Safety, consent, privacy and legal sentences:** suggest only. List them for the founder or a lawyer.
5. **Official curriculum wording** (objectives, topic names, ATP lines) is never reworded, only checked against the printed page.
6. **Locks.** The index of the reading sheets gives the lock of every file. FROZEN: do not touch. CONTENT: an edit makes a new content version,
   which the founder must approve. PAIRED: change both files together.
7. **Lessons:** at most 16 words a sentence in Grades 1 to 3, 20 in Grades 4 to 7, board lines at most 60 characters
   (`src/practice/words/lessons.test.ts`). Instructions for Grades 1 to 3: at most six words.
8. Wording that code reads, and the exact text of questions and passages with a lesson, picture or sound clip, is listed in the same index.

**Founder-approved wording: keep as it is.** "Nou verstaan ek!" · "Wraggies is reg vir jou wanneer jy reg is!" · "Van hierdie werk was vroeër vir jou
moeilik. Jy word op jou eie al beter daarmee!" (FD-0104) · "Daar is binnekort 'n toets oor die onderwerp, dus kom dit eerste." (FD-0106) · the WP02 and
WP03 wording in `round-length.ts`, `lesson-first.ts`, `test-length.ts`, `help-end.ts`, `kind-names.ts`, `session-end.ts` and `help-offer.ts`
(FD-0105, FD-0106). If one of these reads badly, propose a change to the founder; do not make it.

## 2. Voice

- **Parents: _u_**, warm and direct, like a good teacher at a parents' evening. Not officialese, no slogans. To fix: "jou kind" in
  `homework-parent.ts` (about 12 lines), `evidence.ts` and wherever a parent is addressed. Words the _child_ sees or hears inside a parent screen stay _jy_.
- **Children: _jy, jou_.** The adult is _'n grootmens_ (189 uses; never _volwassene_ in our own voice). _Dis_, _kom ons_, _mooi so_ are right here; in
  parent text write _dit is_.
- **The buddy** (_maatjie_) is patient and cheerful, speaks as _ek_ or _ons_, and never scolds. "Nog nie reg nie", not "Foutief".
- **Reading load.** Grades 1 to 3: one short idea a sentence, everyday words, no _indien, slegs, reeds, voltooi, benodig_. Grades 4 to 7: school terms,
  explained at first use. Parents: one idea a sentence, mostly under 20 words (31 parent sentences now have more than 25).
- **Write the line, do not translate it.** Cover the English, say what it means aloud in Afrikaans, write that, then compare the meaning.

## 3. Wraggies, and words for technology

- **Never _die toep_** (17 places in our own voice; the 18th is a question about buying something in a game). Say **Wraggies**, _hier_, or nothing:
  "Die toep merk 'n antwoord self net wanneer dit seker is" → "Wraggies sien 'n antwoord net self na as ons seker is."
- _Die app_ (Huiswerkhulp, about 6 places) → _Wraggies_ or _die Huiswerkhulp_. Only the installed phone app, as against the website, is **die Wraggies-app**.
- _Wraggies se_, _Wraggies Kids_, compounds with a hyphen (_Wraggies-app_). Refer back with **ons** or the name again; not _hy, sy_ or _dit_. No article.
- "On this phone" is _op hierdie foon_. "On this website" is _op Wraggies se webwerf_, and only if the difference matters.

| English                       | We write                                                   | Not                                          |
| ----------------------------- | ---------------------------------------------------------- | -------------------------------------------- |
| phone, tablet, device         | foon, tablet, toestel (only for both)                      | selfoon                                      |
| email, link, password         | e-pos, skakel, wagwoord                                    | email, link                                  |
| notification, reminder        | kennisgewing, herinnering                                  | notifikasie                                  |
| download, save, delete        | laai af, stoor, vee uit                                    | skrap, bewaar                                |
| tap / type                    | tik op / tik ... in                                        | klik (on a phone)                            |
| sign in, sign out             | meld aan, meld af                                          | teken in, teken uit (4 child uses, 1 parent) |
| settings, page, screen        | instellings, bladsy, skerm                                 |                                              |
| browser, server, QR code, PIN | blaaier, bediener, QR-kode, PIN (PIN's)                    | PIN-nommer                                   |
| Parent Dashboard, Overview    | **Oorsig**; from elsewhere "die oorsig vir ouers" **(TC)** | paneelbord, dashboard, ouerarea              |
| connected, not connected      | gekoppel, nie gekoppel nie                                 |                                              |

Button names of a phone itself stay as the phone shows them: _Share_, _Add to Home Screen_. Our **own** buttons are always quoted in Afrikaans ("Link a child's
phone" in `src/app/kids/link/page.tsx` must become the name of the Afrikaans button).

## 4. English showing through, and the fix

| Pattern                                    | Now                                                                   | Better                                                                   |
| ------------------------------------------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| "to ... about" kept at the end             | Geen lesse om van te vertel vir hierdie keuse nie.                    | Daar was geen lesse in die tydperk of vak wat u gekies het nie.          |
| a heading that is half a sentence          | Niks om vir hierdie keuse te vertel nie.                              | Daar is niks om hier te wys nie.                                         |
| _so_ + normal word order (57 parent texts) | ..., so dit het nog onderrig nodig.                                   | ..., dus het dit nog onderrig nodig.                                     |
| "a break is fine"                          | 'n Blaaskans is reg.                                                  | 'n Bietjie rus is heeltemal in orde.                                     |
| "is right, and that is fine"               | Dit is reg so. (to a parent)                                          | Dit is heeltemal normaal.                                                |
| "labels are about now"                     | Die etikette is oor nou, uit al die werk tot dusver.                  | Die beskrywings wys hoe dit nou gaan, volgens al die werk tot nou toe.   |
| a topic that "has right"                   | Hierdie onderwerpe het minder as omtrent 6 uit 10 reg gehad.          | In hierdie onderwerpe was minder as omtrent 6 uit elke 10 antwoorde reg. |
| passive on passive                         | Waar dit reeds sonder hulp gewys is, kom daar nog 'n latere kontrole. | As {n} dit al sonder hulp kon doen, vra ons dit later weer.              |
| no subject                                 | Kon nie die rondte oopmaak nie.                                       | Ons kon nie die rondte oopmaak nie.                                      |
| stacked nouns                              | toets-jouself-verslag                                                 | wat die kort toetse wys                                                  |
| _dek_ for what a test covers               | wat die toets dek                                                     | waaroor die toets gaan                                                   |
| _direk ná_, _by benadering_                | direk ná onderrig                                                     | net ná 'n les                                                            |
| _vir_ for "of" or "about"                  | 'n punt vir wiskunde                                                  | 'n punt **in** wiskunde, 'n toets **oor** breuke                         |
| _maak seker_ with nothing after it         | Maak seker elke groep kry ewe veel.                                   | Kyk **dat** elke groep ewe veel kry.                                     |
| _het ... gehad_ for a simple past          | Jy het alles reg gehad.                                               | Jy het alles reg. / Alles was reg.                                       |
| _dit is_ as an empty start                 | Dit is die punte wat ...                                              | Hierdie punte ...                                                        |
| _kan_ in every sentence                    | U kan dit nou oopmaak.                                                | Maak dit nou oop (when it is simply the next step)                       |

- **Word order.** After _dus, daarom, nou, hier, ná die les_ the verb comes second. After _dat, omdat, sodat, wanneer, totdat_ it goes last.
- **_wanneer_ and _as_.** _As_ for a condition; _wanneer_ for a time. _Toe_ for one moment in the past.
- **_sodra dit ... het/is_** chains: two sentences instead.
- Do not mend what is good. "Jy het aangehou!", "Kom ons probeer dit anders" and "U hoef nou niks te doen nie" are natural Afrikaans.

**The child has no gender in the app.** Never write _hy, sy, hom, haar, seun_ or _dogter_ for the user's child, and not _hy/sy_. In this order: use the name again;
use _u kind_; leave the pronoun out (_{n} het die PIN vergeet_); turn the sentence round (_wat nuut geleer is_). _Hulle_ and _hul_ for one child are
translated English ("iets nuuts wat hulle geleer het", "op hul foon"): replace them when you edit a line **(TC)**. Named people in a sum or story keep their
_hy_ or _sy_.

## 5. Spelling, grammar and signs

Follow the _Afrikaanse Woordelys en Spelreëls_. We had no copy open while writing this; look a word up when in doubt.

- **Compounds are one word:** _oefentoets, huiswerkhulp, leerdoel, wiskundetoets, tuisskerm, bymekaartel_ (not "bymekaar tel" in `scene-library.json`). With a name,
  number or letter: a hyphen: _Graad 6-breuke, Wraggies-app, QR-kode, 3D-voorwerp_. A hyphen also where vowels clash
  (_see-eend_), otherwise none (_toetsuitslag_).
- **Verbs that split:** _U moet dit nagaan_, but _Gaan dit na_; _nagesien, nagegaan, afgemeld_ are one word.
- **Double negative:** close with _nie_ at the end of the whole thought: "Ons weet nog nie wat {n} alleen kan doen **nie**." One _nie_ is enough where two would
  stand together. _Geen, niks, niemand, nooit_ also need the closing _nie_, except as a one-word answer.
- **'n** is always the straight apostrophe and small n (26 723 texts; 231 have the curly ’n: use the straight one **unless the file is compared with another**, then
  change both or neither). At the start of a sentence the next word takes the capital: _'n Bietjie_. Never _'N_.
- **Apostrophe plurals:** _foto's, ma's, PIN's_; no apostrophe in _tablette, fone, pizzas, oumas, oupas_.
- **Signs on letters:** _ná_ (after) against _na_ (to); _vóór_ only where _voor_ could be misread; _reël, hoër, oë, geïnteresseerd, môre, sê, één_ (only for stress).
- **Small words:** _asseblief_ once a screen, not in every line. _Hoekom_ everywhere, also to parents (68 uses; _waarom_ 4).
- **Numbers:** decimal comma (_0,25_), a space in thousands (_1 000_), _R18,99_ with no space, _25%_, _60 cm_. Ordinals: _1ste, 2de, 3de_.
- **Time and date:** _08:00_ and _20:00_ (24 hours), _14 Maart 2027_, _Mrt._ only where space is short. Days and months have capitals. _Kwartaal 1, Graad 4_ have a
  capital; _die kwartaal, die graad_ do not. School subjects have a capital as a name (_Wiskunde_), not inside a word (_wiskundesom_).
- **Quotation marks:** “ ” in new visible text. Keep what a file already uses throughout. Never an apostrophe as an opening quote before _'n_.
- **Lists:** no comma before _en_, unless a whole clause follows. Sentences in a list end in a full stop, labels do not.
- **Dashes:** none inside a sentence; use a comma, a colon or two sentences.

## 6. School words

"KABV" is the Afrikaans CAPS of 2011; pages are **pages of the PDF file**. W3, W6 and W9 = Wiskunde Grades 1-3, 4-6 and 7-9. "Ours" = our own choice, no KABV source
found in the documents searched, teacher to confirm. Further terms: `data/questions/kabv-word-list.json`, `src/i18n/kabv-terms.ts`, `scripts/curriculum/afrikaans-names/`.

| English                                  | We write                             | Source                        | Do not use, or note                                               |
| ---------------------------------------- | ------------------------------------ | ----------------------------- | ----------------------------------------------------------------- |
| Home Language, First Additional Language | Huistaal, Eerste Addisionele Taal    | KABV EAT Gr 1-3 p. 9          | the English name on an Afrikaans screen                           |
| topic, term, learner                     | onderwerp, kwartaal, leerder         | W6 p. 12, 18, 40              | tema; _leerling_. To a parent: _u kind_                           |
| revision, assessment                     | hersiening, assessering              | W6 p. 11, 40                  |                                                                   |
| annual teaching plan (ATP)               | jaarlikse onderrigplan               | KABV EBW Gr 7-9 p. 15         | To a parent: _die skool se plan_; not _leerplan_ or _skoolplan_   |
| test, exam                               | toets, eksamen                       | KABV EBW Gr 7-9 p. 16, 17     |                                                                   |
| mark(s); to mark; to check               | punt(e); nasien; nagaan              | punte: KABV LO Gr 7-9 p. 23   | _merk_ for marking an answer (_merk_ = tick a box)                |
| mental maths                             | hoofrekene                           | W3 p. 13, W6 p. 41            |                                                                   |
| number sentence                          | getallesin                           | W6 p. 15                      | W3 has _getalsin_ (p. 113): keep it in young official lines       |
| number line, place value                 | getallelyn, plekwaarde               | W6 p. 20, 15                  |                                                                   |
| tens and ones                            | tiene en ene                         | W3 p. 62, W6 p. 19            | _eenhede_ for ones: that is units of measurement                  |
| add, subtract, multiply, divide          | optel, aftrek, vermenigvuldig, deel  | W6 p. 15, 19, 69              | young: _sit by, neem weg_ (W3 p. 115), _maal_ (W3 p. 237)         |
| remainder                                | res                                  | W6 p. 21                      |                                                                   |
| round off                                | afrond                               | W6 p. 20                      | up: _rond op_, down: _rond af_                                    |
| whole number                             | heelgetal                            | W6 p. 19                      | _hele getal_. "The whole" of a fraction is _die hele_             |
| equivalent fractions                     | ekwivalente breuke                   | W6 p. 22 (72 lines), W9 p. 23 | _gelykwaardige_ (`mobile/QuestionScreen.js`, `LearningCentre.js`) |
| numerator, denominator                   | teller, noemer                       | W9 p. 56, W6 p. 22            | first meeting: _boonste getal, onderste getal_                    |
| mixed number                             | gemengde getal                       | W6 p. 22                      |                                                                   |
| input, output                            | inset, uitset                        | W6 p. 24                      | invoer, uitvoer                                                   |
| HCF                                      | GGD                                  | W9 p. 20                      | the full words **(TC)**                                           |
| line segment                             | lynsegment                           | W9 p. 35                      | lynstuk                                                           |
| perimeter, area, capacity                | omtrek, oppervlakte, kapasiteit      | W6 p. 16                      |                                                                   |
| bar graph, pictograph                    | staafgrafiek, piktogram              | W6 p. 37                      |                                                                   |
| mode, median                             | modus, mediaan                       | W6 p. 38                      |                                                                   |
| word problem                             | woordsom; Grades 1-3 storiesom       | W3 p. 109, 25                 | woordprobleem                                                     |
| phonics sounds, sight word               | klanke, sigwoord                     | KABV Afr. HT Gr R-3 p. 13, 20 |                                                                   |
| reading text; comprehension test         | leesstuk; begripstoets               | ours                          |                                                                   |
| key (of a map)                           | sleutel                              | KABV SW Gr 4-6 p. 27          | legende                                                           |
| food, non-metals, habitats, crank        | voedsel, nie-metale, habitatte, kruk | `kabv-word-list.json`         | kos, niemetale, habitats, slinger (in science)                    |

## 7. One word for one thing, in the app

Counts are texts now. Use the chosen word in every line you edit; do not hunt through CONTENT files for these alone.

| English                              | Choice                                                                               | Found now                                       |
| ------------------------------------ | ------------------------------------------------------------------------------------ | ----------------------------------------------- |
| lesson; to practise; round           | les; oefen; rondte                                                                   | consistent                                      |
| Start practice                       | Begin oefen                                                                          | Begin oefen, Begin oefening                     |
| practice test, practice paper        | **oefentoets**; oefenvraestel only for a whole exam paper                            | oefentoets 55, oefenvraestel 15, oefeneksamen 3 |
| dress rehearsal                      | **laaste oefentoets** if it is the last one, else _oefentoets_ **(TC)**              | kleedrepetisie 12                               |
| check-up, for child and parent       | **kort toets** (until the locked round the child's screens still say toets-jouself)  | toets-jouself 24, kontrole                      |
| quick check in the study plan only   | **vinnige kyk**; never for the check-up: the plan tells the child it is not a test   | vinnige kyk 6                                   |
| later check                          | a verb: **"toe ons dit later weer gevra het"**; label: **later weer gevra** **(TC)** | latere kontrole 11, latere toets 11             |
| hint; clue in a text                 | wenk; leidraad                                                                       | wenk 62, leidraad 84: two things, keep both     |
| worked example                       | uitgewerkte voorbeeld                                                                | consistent                                      |
| Show me how; Show me the answer      | Wys my hoe; Wys my die antwoord                                                      | consistent                                      |
| Check (button)                       | Kontroleer                                                                           | also "Kontroleer my antwoord"                   |
| right, wrong                         | reg, verkeerd; kind first: _nog nie reg nie_                                         | korrek 30, foutief 2                            |
| try; Try again                       | probeerslag; Probeer weer                                                            | poging 3                                        |
| next step; Continue; Close; Finished | volgende stap; Gaan voort; Maak toe; Klaar                                           | Gaan aan, Sluit, Voltooi                        |
| alone, without help                  | parent: sonder hulp, alleen; child: op jou eie                                       | all three, mixed                                |
| mix-up                               | verwarring, better: _wat {n} nog deurmekaar maak_                                    | verwarring 34, misverstand 3                    |
| well done                            | Mooi so! Puik werk!                                                                  | Mooi gedoen, Puik gedoen, Uitstekend            |
| buddy, star, badge                   | maatjie, ster, kenteken (_plakker_ for a sticker)                                    | badge: not in the app yet, ours                 |
| report; progress                     | verslag; vordering                                                                   | consistent                                      |
| so far                               | tot nou toe                                                                          | tot dusver 25, tot nou 9                        |
| coming up; soon                      | Wat kom; Binnekort                                                                   | Wat voorlê, Kom binnekort                       |
| this week                            | hierdie week                                                                         | dié week (only to avoid repeating)              |
| so, therefore                        | dus, daarom                                                                          | so 87, dus 623                                  |
| nickname                             | noemnaam                                                                             | consistent                                      |

Parent results use icon **and** words: ✓ **Reg** and ✗ **Verkeerd** or **Nog nie reg nie**, as the English beside it says. "Maths test" is _Wiskundetoets_.

## 8. Before you hand an edit back

1. Read it aloud. Would a teacher in Paarl, Pretoria or Upington say it this way to a parent or child?
2. Meaning the same as the English, no new claim, every `{...}` still there, also right when the number is 1 and when the name ends in _s_.
3. `[M]` text untouched; paired file changed too; tests that quote the sentence updated, never skipped.
4. Doubt? Leave the line, and list it with your suggestion for the teacher.
