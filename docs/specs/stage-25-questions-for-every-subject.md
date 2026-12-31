# Stage 25 onwards: questions for every subject and grade

**Status: approved plan (5 December 2026). 25a and 25b are built (sections 9 and 10); Stage 26 is being built in parts, one grade at a time (26a: section 11; 26b: section 12; 26c: section 13; 26d: section 14; 26e: section 15). Stage 27 was used for the official Afrikaans names (KABV); Stage 28 is English (28a: section 16; 28b: section 17). Social Sciences questions, first planned as Stage 27, are Stage 29 (29a: section 24; 29b: section 25; 29c: section 26; 29d: section 27; Stage 29 is complete); the Afrikaans languages are Stage 30 (30a: section 28; 30b: section 29), continued as Stage 33 (33a: section 30; 33b: section 31; 33c: section 32; 33d: section 33; 33e: section 34; 33f: section 35).**

## 1. What the founder decided (5 December 2026)

1. **Other subjects first.** Maths already has practice questions for all 1,037 objectives
   (Stage 23, made by code). Next: every other subject, Grades 1-7. Taking the full
   fractions-style learning loop to every maths topic comes after.
2. **Claude drafts the questions** for subjects where code cannot work out the answer: the
   question, its answer key and its tempting wrong answers, from the CAPS/ATP objectives. All
   marked **draft**, with the Prototype banner. No teacher review for now.
3. **Children answer by tapping**, plus one typed word for spelling in language subjects. No
   typed sentences, so still no free text from children.
4. **English and Afrikaans together**: every question in both languages from the start.
5. Already decided: **no AI marking**; our own code marks every answer against the stored key.

**Before real families:** drafts are hidden in production by default (`ALLOW_DRAFT_CONTENT`).
Before launch someone qualified should review the content, or the founder consciously allows
drafts in production. This plan does not change that.

## 2. What exists today

| Subject area                                              | Curriculum loaded      | Questions                    |
| --------------------------------------------------------- | ---------------------- | ---------------------------- |
| Mathematics Gr 1-7                                        | 1,037 objectives       | All, made by code (Stage 23) |
| Natural Sciences (and Technology) Gr 4-7, Technology Gr 7 | about 390 objectives   | None                         |
| Social Sciences: History and Geography Gr 4-7             | about 250 objectives   | None                         |
| Life Skills Gr 1-6, Life Orientation Gr 7                 | about 880 objectives   | None                         |
| EMS Gr 7, Creative Arts Gr 7                              | about 170 objectives   | None                         |
| English and Afrikaans, Home Language and FAL, Gr 1-7      | about 4,200 objectives | None                         |

The grade-6 fractions check-up and learning loop (Stages 22-24) stay as they are.

## 3. The shared parts (built once, in Stage 25)

### 3.1 Question formats (all by tapping)

| Format                    | What the child does                                      | Marked as right when                                  |
| ------------------------- | -------------------------------------------------------- | ----------------------------------------------------- |
| Choose one                | Taps one of 2-4 answers (already exists)                 | The right one                                         |
| Choose all that apply     | Taps every right answer, then "Check"                    | Exactly the right set                                 |
| Best explanation          | Chooses the best of 3-4 reasons                          | The right one; each wrong one names a mix-up          |
| Put in order              | Taps the items in order (no dragging: easier on a phone) | The stored order                                      |
| Match                     | Taps a left item, then its partner                       | Every pair right                                      |
| Word bank                 | Taps the missing word for a gap in a sentence            | The right word                                        |
| True or false             | Taps one of two                                          | The right one                                         |
| Spell it (languages only) | Types one word on an on-screen letter keyboard           | Exactly the stored spelling (or a listed alternative) |

Not now: "label a picture" (needs pictures we would have to draw for every question); typed
sentences, paragraphs and creative work (classroom only).

### 3.2 A marking plan stored with every question

Each question stores, for **both** languages: the prompt, the options, the answer key, accepted
alternatives, a hint, a short "why" shown after answering, and for each tempting wrong answer
the mix-up it shows (a code with a parent explanation, as for fractions). The key is the same
in both languages (options have fixed keys), so a translation can never change what is right.
The importer refuses a question whose two languages do not match in shape.

Marking is code: compare the child's taps (or the one spelled word) with the key. Nothing is
guessed. An answer the code cannot mark is never counted (the "never pretend to know" rule).

### 3.3 Where questions live

- One file per subject and grade, for example `data/questions/nst/grade6.json`, imported like
  the fractions content, every question linked to its objective (so its source document, year
  and page come from the objective), status **draft**.
- Imports never change a stored question: a correction is a new version through review (as
  today), so nobody's history changes under them.
- A review sheet per file (like `docs/review/fractions-loop-content.md`) so anyone can read every
  question and answer without opening the app.

### 3.4 What children's data changes

- The answer stored for a tap question is the keys tapped (for example `b,d`), as today.
- **Spelling** stores the one word typed (letters only, at most 20). That is new child input,
  checked on the server (letters only), listed in the data inventory. It cannot hold a sentence.
- No other new fields about children.

### 3.5 Objectives that cannot be practised by tapping

Some objectives are practical: "performs a dance", "writes a paragraph", "investigates",
"plays a ball game". They are marked **classroom only** (no questions) and listed per subject
for the founder, so nobody wonders why they have no practice.

### 3.6 Young children (Grades 1-3)

Grade 1-3 children often cannot read a question yet. Questions for them are short, use
pictures made by our code where possible, and use very few words. **Decision needed (25.1):**
a "read it to me" button. On-device speech (the phone's own voice, no outside service) is free
but sounds different on each phone, and Afrikaans voices are often missing; recorded audio
costs money and data. Until decided, Grades 1-3 languages and Life Skills come last.

## 4. How many questions

To start: **3 practice questions per objective that can be practised by tapping**, each in
both languages, using at least 2 formats per topic. Re-check forms and lessons (the full
learning loop) come later, subject by subject, as for fractions.

Rough size: about 5,900 objectives outside maths, perhaps 4,000 that can be practised by
tapping, so about 12,000 questions, each in 2 languages. That is many stages of writing.

## 5. Stages (each: build, check, report, stop for approval)

| Stage   | Work                                                                                                               |
| ------- | ------------------------------------------------------------------------------------------------------------------ |
| **25a** | Question formats and marking plan: schema, importer, marking code, child screens for each format, EN and AF        |
| **25b** | Pilot: Grade 6 Natural Sciences and Technology, Term 1 (photosynthesis, nutrients, nutrition, food webs)           |
| 26      | Natural Sciences and Technology Gr 4-6 (rest), Natural Sciences Gr 7, Technology Gr 7                              |
| 27      | Official Afrikaans names from the KABV (Social Sciences moved to 29)                                               |
| 28      | English Home Language and FAL Gr 4-7 (spelling, language structures, comprehension with short original texts)      |
| 29      | Social Sciences Gr 4-7: History and Geography, one grade at a time (29a Gr 4, 29b Gr 5, 29c Gr 6, 29d Gr 7)        |
| 30      | Afrikaans Huistaal and EAT Gr 4-7                                                                                  |
| 31      | Life Skills Gr 4-6 and Life Orientation Gr 7; EMS Gr 7; Creative Arts Gr 7 (the theory parts)                      |
| 32      | Grades 1-3: Life Skills, English and Afrikaans (after decision 25.1)                                               |
| 33+     | The full learning loop (check-up, lessons, re-checks, report over time) for more maths topics, then other subjects |

Each stage has a review sheet, the content checks below, and screenshots.

## 6. Checks (automated, run with `npm run ci`)

- Every question: both languages present and the same shape; the key points at a real option;
  every wrong option is a different text from the right one; no duplicate questions; linked to
  a real objective; draft.
- Every format: marked right only for the key, wrong for every other answer; nothing else
  (free text, unknown keys) is accepted.
- Wording: the same child-screen rules as Stage 24 (no labels, no "wrong" about the child).
- Coverage per stage: every objective of the stage has questions or is marked classroom only.
- Authorization: as today, one family can never see another's answers.

## 7. Never invent CAPS

Questions are written **from** the objectives, never add new objectives, and keep the
objective's source reference. Where an objective is unclear, or the 2012 CAPS and the ATP
disagree, it is flagged for the founder, not guessed. Facts in questions (science, history,
geography) are kept to what a Grade-level textbook would state; anything uncertain is left out
and flagged.

## 8. Decisions needed

- **25.1** "Read it to me" for Grades 1-3: phone's own voice (free), recorded audio (cost), or
  none for now.
- **25.2** Content quality before launch: a qualified review later, or allow drafts in
  production (a conscious choice; not recommended for real families).
- **25.3 (for a lawyer)** Spelling stores one typed word from a child. Fine as listed in the
  data inventory?

## 9. 25a as built

**Where things are**

| Part                                              | File                                                                                                 |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Formats, the checks a question must pass, marking | `src/questions/formats.ts`                                                                           |
| Import (safety rules)                             | `src/questions/import.ts`; run by `npm run db:seed` for every `data/questions/<subject>/gradeN.json` |
| Review sheets                                     | `npm run review:questions` writes `docs/review/questions/<subject>-gradeN.md`                        |
| Serving and marking in practice                   | `src/practice/session.ts` (`tapVariant`, `submitAnswer`)                                             |
| Child screens                                     | `src/app/kids/practice/[sessionId]/TapAnswer.tsx` (one part per format), `QuestionCard.tsx`          |
| Database                                          | migrations `20270219090000_tap_questions` and `20270219090100_tap_questions_check`                   |

**The question file.** One block per language (`en`, `af`), each with the prompt, the options by
key, the hint and the "why". The answer key (`answer`), accepted spellings (`accept`) and
mix-ups (`mixUps`: wrong option key -> code) are stored once, for both languages. The mix-up
codes are explained for parents at the top of the file. Example: `data/questions/nst/grade6.json`.

**What the checks refuse** (the import stops, nothing is stored): the two languages with
different options or targets; a key that is not an option; the wrong number of options for the
format; two options with the same text; "choose all" where every option is right; "put in
order" that leaves an item out; "match" that pairs two items with one partner; a word-bank
sentence without exactly one gap `___`; a spelling with anything but lower-case letters; a
mix-up on the right option, or on a format where the child taps more than once; "best
explanation" with a wrong reason that names no mix-up; the same id or question twice; a mix-up
code not explained; an objective that is not of the file's subject and grade; and any change
to a question already stored.

**Marking** (all on the server). Choose one, best explanation, word bank, true or false: the one
key tapped. Choose all: the set of keys, any order. Put in order: the keys in order. Match:
every left item paired once, every partner used once. Spell: the word, ignoring capitals and
spaces around it, letters only (Afrikaans letters such as ê and ë count), at most 20, the
stored spelling or a listed alternative. Anything else is "cannot mark": the child sees
"Finish your answer first, then tap Check." and nothing is stored or counted.

**Decisions taken while building (tell me if you want them different)**

1. **A session of written questions asks each question once**, up to 10. Maths questions made
   by code are new each time, so maths sessions stay at 10. Written questions have one fixed
   answer; asking the same one twice in a session teaches nothing. With 3 questions per
   objective (25b onwards), most topics will have 10 or more.
2. **A wrong tap answer shows "The right answer:" on its own line**, then the "why". Answers
   here can be whole sentences, which read badly inside "The answer is ...".
3. **"Hint" replaces "Show me how"** for written questions: it shows the stored hint. The
   maths tutor still works as before.
4. **Options are shuffled** each time (true/false is always True then False; "put in order"
   never starts in the right order).
5. **A wrong tap that names a mix-up is recorded** in the answer (as check-ups do). Nothing
   shows it to parents yet: one answer is never enough, and the parent view for other subjects
   comes later.
6. "Choose one" is stored with the existing name `multiple_choice`, so nothing about maths
   questions changed.

**Sample questions.** 8 questions, one per format, so the formats can be seen and tested:
7 for Grade 6 Natural Sciences and Technology Term 1 (photosynthesis, nutrients, food webs)
and 1 spelling question for Grade 6 English Home Language (abstract nouns). All draft, written
by Claude from the objectives' own words. 25b writes the rest of NST Term 1.

**Flagged for the founder**

- **Language subjects and the child's language.** An English-subject question for a child who
  uses the app in Afrikaans: the instruction is in Afrikaans, the word to spell stays English.
  For Stage 28/29 (English and Afrikaans subjects) it may be better to write language-subject
  questions in the subject's own language only. Decide before Stage 28.
- The review sheets list objective codes, not the objective wording (that lives in the
  curriculum pages). Say if reviewers need the wording on the sheet.
- 25.1-25.3 in section 8 are still open.

## 10. 25b as built: Grade 6 Natural Sciences and Technology, Term 1

- **51 questions, 3 for each of the 17 objectives** of the four Term 1 topics (photosynthesis,
  nutrients in food, nutrition, ecosystems and food webs), each in English and Afrikaans. The
  7 questions from 25a are kept unchanged. Term 1 topics 5 and 6 (revision; formal
  assessment) have no objectives of their own. No objective here is "classroom only".
- Every topic uses at least four formats. 18 mix-up codes, each explained for parents in both
  languages.
- File: `data/questions/nst/grade6.json`. Review sheet: `docs/review/questions/nst-grade6.md`.
- **Coverage test:** `src/questions/coverage.ts` lists the finished parts (now NST Grade 6
  Term 1). A test fails if any of their objectives has fewer than 3 questions (and is not
  classroom only), or a topic uses fewer than 2 formats.

**A bug found and fixed.** The database only accepted mix-up codes of capitals and
underscores, while the question files allowed digits. The 25a sample code
`PLANTS_GIVE_OFF_CO2_IN_PHOTOSYNTHESIS` has a digit, so tapping "False" on that question crashed
the page. The database now accepts digits too (migration `20270226090000_misconception_code_digits`).
We did not rename the code, because stored questions are never changed. A new test stores every
mix-up code from every question file in the real database.

**Flagged for the founder (facts a teacher should confirm)**

1. **NST-G6-T1-03-03 "some diseases can be related to diet"** names no diseases. The questions
   use common Grade 6 textbook examples: too much sugar and tooth decay, too little protein
   and kwashiorkor, too little vitamin C and scurvy, too much salt and high blood pressure,
   too much fatty and sugary food and obesity.
2. **NST-G6-T1-02-03** lists what is added to processed food but not why. One match question
   gives the usual reasons (preservatives make food last longer, colourings give colour,
   flavourings give taste).
3. **NST-G6-T1-04-03**: the biodiversity sentence ("Healthy ecosystems depend on sufficient
   biodiversity...") is marked with `*` in our copy of the ATP. One question uses it. Please
   check that it belongs to the objective.
4. **Animals named as examples** (whale in the sea, zebra in grassland, frog in a pond; lion
   as a carnivore; a grass, grasshopper, bird and snake food chain) are not in the ATP text;
   they are everyday examples.
5. **Afrikaans** terms follow common school use (fotosintese, koolstofdioksied, voedingstowwe,
   ontbinders, vetsug, skeurbuik). A first-language Afrikaans teacher should read them.

## 11. 26a as built: Grade 6 Natural Sciences and Technology, Terms 2-4

Stage 26 is built in parts, with a report and approval after each: 26a Grade 6 (rest), 26b
Grade 4, 26c Grade 5, 26d Grade 7 Natural Sciences, 26e Grade 7 Technology.

- **183 new questions, 3 for each of the 61 objectives** in Terms 2-4, each in English and
  Afrikaans. With Term 1, Grade 6 NST now has 234 questions, and every Grade 6 objective has
  practice questions.
  - Term 2, Matter and materials (solids, liquids and gases; mixtures; solutions; dissolving;
    water resources; cleaning water): 72 questions, 24 objectives. Topics 7 and 8 (revision;
    formal assessment) have no objectives.
  - Term 3, Energy and change (simple circuits; conductors and insulators; circuits that solve
    problems; mains electricity): 60 questions, 20 objectives.
  - Term 4, Planet Earth and beyond (the Solar System; movements of the Earth; the Moon;
    telescopes; exploring the Moon and Mars): 51 questions, 17 objectives.
- Every topic uses at least four formats. 30 new mix-up codes (48 in the file), each explained
  for parents in both languages. No objective is "classroom only".
- The coverage list (`src/questions/coverage.ts`) now includes Grade 6 Terms 2, 3 and 4, so
  the test fails if any of their objectives drops below 3 questions.
- No code changes in 26a: only the question file, its review sheet, the coverage list and docs.

**Flagged for the founder (facts a teacher should confirm)**

1. **Examples not in the ATP text.** The objectives give the idea; the questions add everyday
   examples. In Term 2: sugar, salt, sand and oil for mixtures and solutions, and soap and
   fertiliser as soluble substances that pollute water. In Term 3: metal and plastic objects,
   which toys use which part, and coal mines, pylons and substations. In Term 4: which planets
   have no moons (Mercury, Venus) and that the farther planets take longer to go round the
   Sun.
2. **Water cleaning order (NST-G6-T2-06-02, -06-03).** One question orders the steps for
   making muddy water safer (let it settle, pour it off, filter it, boil it). Another orders
   the journey of municipal water (taken from a dam, cleaned at a treatment works, used at
   home, cleaned again). The ATP names the methods but not an order.
3. **Rocky and gas planets (NST-G6-T4-01-03).** The questions follow the ATP's two groups:
   Mercury, Venus, Earth and Mars are rocky; Jupiter, Saturn, Uranus and Neptune are gas.
   Some books call Uranus and Neptune "ice giants". The questions never use that name.
4. **Moon timings.** The ATP gives about 28 days for both the Moon's rotation and its trip
   around the Earth, and the questions use 28. Some textbooks say about 27 or 29½ days.
5. **South African telescopes (NST-G6-T4-04-02).** The ATP names no telescope. Two questions
   name SALT in Sutherland (Northern Cape) as an example.
6. **"Renewable" examples (NST-G6-T3-04-10).** The ATP says only that people are looking for
   renewable ways to make electricity. The questions give sunlight, wind and moving water as
   examples.
7. **Afrikaans terms** follow common school use: stroombaan, geleier, isolator, skakelaar,
   fossielbrandstowwe, nie-hernubaar, kragmaste, wentelbaan, omwenteling, asteroïdegordel. For
   "Moon Rover" and "Mars Rover" we chose the plain **maanvoertuig** and **Marsvoertuig**,
   because we could not confirm the word the Afrikaans ATP or textbooks use. A first-language
   Afrikaans teacher should confirm these.

## 12. 26b as built: Grade 4 Natural Sciences and Technology, Terms 1-4

- **180 questions for 60 of the 61 Grade 4 objectives, 3 each**, in English and Afrikaans.
  New file: `data/questions/nst/grade4.json`. Review sheet: `docs/review/questions/nst-grade4.md`.
  - Term 1, Life and living (living and non-living things, plant and animal structure, what
    plants need to grow, habitats, animal shelters): 51 questions, 17 objectives.
  - Term 2, Matter and materials (solids, liquids and gases, changes of state, the water
    cycle, raw materials, properties, strengthening paper, struts and frames, traditional
    homes): 30 questions, 10 objectives.
  - Term 3, Energy and change (energy for life, input and output energy, musical
    instruments, vibrations, volume and pitch, noise pollution): 48 questions, 16 objectives.
  - Term 4, Planet Earth and beyond (the Earth, the Sun, the orbit, the Moon and its phases,
    rockets): 51 questions, 17 objectives, plus one classroom only.
- **One objective is "classroom only": NST-G4-T4-04-03, Moon stories.** The ATP asks for
  cultural stories about the Moon. They differ by culture and family, and we should not
  write our own versions and test children on them.
- Sentences are shorter and simpler than in Grade 6. Every topic uses at least three formats.
  25 mix-up codes, each explained for parents in both languages.
- The coverage list now includes Grade 4 Terms 1-4. No code changes in 26b.

**Flagged for the founder**

1. **Two ATP numbers that differ between grades.** The Grade 4 ATP says the Moon's phases
   repeat every **29½ days**. The Grade 6 ATP says the Moon takes **about 28 days** to go
   around the Earth. Both are right, because they measure different things, but a child who
   meets both may be confused. Each grade's questions use that grade's own number. A teacher
   may want one sentence explaining the difference.
2. **Moon stories (NST-G4-T4-04-03) are classroom only** (see above). Please confirm, or tell
   us which stories to use if you want questions on them.
3. **Examples not in the ATP text.** These were added as everyday examples:
   - animals and their habitats (a dolphin in the sea, a zebra in grassland, a monkey in a
     forest, a crocodile in a river);
   - body coverings (feathers, scales, wool);
   - instruments (flute, drum, guitar, marimba);
   - machines and their input and output energy (bicycle, car, television, heater, radio,
     fan, lamp, torch);
   - kinds of noise pollution;
   - that clouds form when water vapour condenses;
   - that sound cannot travel through empty space;
   - that a rocket moves the opposite way to its gases;
   - that South Africa is on the continent of Africa.
4. **Traditional homes.** The names and spellings come from the ATP: Zulu uguqa, Xhosa
   rontabile, Nama matjieshuis. We did not use "ungqu-phantsi", because we could not check
   its spelling. Someone who knows these homes should read the questions about them.
5. **Afrikaans terms** follow common school use:
   - the seven life processes: voeding, groei, voortplanting, asemhaling, uitskeiding,
     waarneming, beweging;
   - other terms: steggies, ontkieming, stutte, dakkappe, toonhoogte, geraasbesoedeling,
     gehoorapparate, vuurpyl, uitlaatgasse, dryf.

   "Fabrics" appears as "materiale (stof)", which is clumsy. A first-language Afrikaans
   teacher should read them.

## 13. 26c as built: Grade 5 Natural Sciences and Technology, Terms 1-4

- **222 questions, 3 for each of the 74 Grade 5 objectives**, in English and Afrikaans. No
  objective is classroom only. New file: `data/questions/nst/grade5.json`. Review sheet:
  `docs/review/questions/nst-grade5.md`.
  - Term 1, Life and living (South African plants and animals, interdependence, vertebrates and
    invertebrates, skeletons and movement, food and food chains, life cycles): 69 questions,
    23 objectives.
  - Term 2, Matter and materials (metals and non-metals, magnetism and rust, uses of metals,
    combining materials, processed materials): 33 questions, 11 objectives.
  - Term 3, Energy and change (fuels, burning, fire safety, cells and batteries, mains
    electricity, electrical safety, elastic and springs): 45 questions, 15 objectives.
  - Term 4, Planet Earth and beyond (day and year, rocks and soil, soil types, sedimentary
    rock, fossils, South African fossils): 75 questions, 25 objectives.
- Every topic uses at least four formats. 26 mix-up codes, each explained for parents in both
  languages. The coverage list now includes Grade 5. No code changes in 26c.

**Flagged for the founder**

1. **Safety advice (NST-G5-T3-01-06, NST-G5-T3-02-06).** The ATP only says that fires can be a
   threat and that safety precautions should be taken. The questions give specific advice:
   - keep candles away from curtains;
   - never leave a stove on alone;
   - do not sleep with a paraffin heater burning;
   - for a pot of burning oil, turn off the stove, cover it with a lid, never use water, and
     call an adult;
   - use dry hands on switches and pull a plug by the plug, not the cord;
   - keep away from fallen power lines, and do not try to get a kite off one;
   - no hair dryer in the bath.

   This is standard safety advice. Because it is safety, please have a teacher (or a fire
   safety source) confirm it.

2. **"Only iron rusts" (NST-G5-T2-02-01).** The questions use the ATP's own words. Steel also
   rusts, because it is mostly iron. A teacher may want to add that.
3. **The Coelacanth (NST-G5-T4-04-07).** The ATP lists it as an important South African
   fossil, but it is also a living fish, found off our coast in 1938. The questions say only
   that it is a fish and is one of the important fossils linked to South Africa. A teacher
   should check this wording.
4. **Examples not in the ATP text:**
   - fynbos, springbok and African penguins as indigenous living things;
   - the frog and bean-plant life cycles;
   - grass, locust and bird, and seaweed, small fish, big fish and seal, as food chains;
   - a catapult (kettie) and a jack-in-the-box;
   - firefighters' suits;
   - air bubbles in soil;
   - planting and not overgrazing to save topsoil;
   - a fossil bird, fish and fern.
5. **Afrikaans terms** follow common school use:
   - werweldiere, ongewerwelde diere, gewrigte, rugmurg;
   - herbivoor, karnivoor, omnivoor;
   - smeebaar, rekbaar, bros, verdof;
   - gips (plaster of Paris), brandbestand;
   - bogrond, ondergrond, leemgrond, humus;
   - sedimentêre gesteente, skalie, kalksteen;
   - liggaamsfossiele, spoorfossiele, selakant;
   - Wieg van die Mensdom.

   A first-language Afrikaans teacher should read them.

## 14. 26d as built: Grade 7 Natural Sciences, Terms 1-4

- **387 questions, 3 for each of 129 Grade 7 objectives**, in English and Afrikaans. The other
  11 objectives (human reproduction) are classroom only for now; see flag 1. New file:
  `data/questions/ns/grade7.json`. Review sheet: `docs/review/questions/ns-grade7.md`.
  - Term 1, Life and living (the biosphere, biodiversity and classification, sexual
    reproduction in plants, variation): 114 questions, 38 of 49 objectives.
  - Term 2, Matter and materials (properties of materials, the periodic table, separating
    mixtures, waste and recycling, acids and bases, indicators): 81 questions, 27 objectives.
  - Term 3, Energy and change (energy sources, potential and kinetic energy, heat transfer,
    insulation, useful and "wasted" energy): 102 questions, 34 objectives.
  - Term 4, Planet Earth and beyond (seasons, solar energy and life, fossil fuels, the Moon,
    gravity, tides): 90 questions, 30 objectives.
- Every topic uses at least four formats. 40 mix-up codes, each explained for parents in both
  languages (for example "thinks seasons come from the Earth's distance from the Sun",
  "thinks cold flows into warm things", "thinks tides are caused by wind"). The coverage list
  now includes Grade 7 Natural Sciences. No code changes in 26d.

**Flagged for the founder**

1. **Human reproduction is classroom only (NS-G7-T1-03-13 to 03-23, 11 objectives).** These
   cover puberty, the reproductive organs, menstruation, fertilisation, pregnancy,
   contraception and HIV. They are part of CAPS, but children use the app alone at home, and
   parents may want a say. I wrote no questions for them. Please decide: leave them for the
   classroom, write plain factual questions that a parent can switch on, or write them for
   everyone. This may also need a teacher's and a lawyer's view (children's data and
   sensitive topics).
2. **Classification order (NS-G7-T1).** The ATP lists the levels as "Phyla/Divisions, then
   Classes, then Families, then Orders, then Genera". Standard science puts Orders before
   Families. I wrote no question on the order of the levels. A teacher should check the ATP
   wording.
3. **Acids "feel rough on the skin" (NS-G7-T2).** That is the ATP's wording. The questions
   instead stress never tasting or touching unknown chemicals. Please have a teacher confirm.
4. **Examples not in the ATP text:**
   - element symbols (O, Fe, Au), tungsten in light bulbs, hydrogen's atomic number 1,
     silicon as a semi-metal, copper being cheaper than gold for wiring;
   - everyday waste examples;
   - monocot and dicot leaf veins and seed leaves;
   - sunbirds and bats as pollinators; blackjacks, dandelions and coconuts for seed
     dispersal; a Great Dane and a Chihuahua for variation;
   - a catapult, dominoes, a fan, a kettle and a bicycle dynamo for energy transfer;
   - car sunshades, solar water heater panels, geyser blankets, ceiling insulation, a
     thatched rondavel with thick mud walls;
   - a phone charger, drill, hair dryer, candle and engine for "wasted" energy;
   - a lion, zebra and grass for energy from the Sun; astronauts on the Moon; mussels,
     anemones and starfish in rock pools.
5. **Seasons.** The questions follow the ATP (tilt, intensity, day length) and say clearly
   that seasons are not caused by the Earth's distance from the Sun, a very common
   misunderstanding.
6. **Afrikaans terms** follow common school use:
   - Mendelejef, broodboom (cycad), eensaadlobbige and tweesaadlobbige, lakmoes, Swamme,
     selakant;
   - potensiële en kinetiese energie, geleiding, konveksie, straling, isolator;
   - kanteling, intensiteit, wentelbaan, swaartekrag, getye, springgetye.

   A first-language Afrikaans teacher should read them.

## 15. 26e as built: Grade 7 Technology, Terms 1-4

- **96 questions, 3 for each of 32 Grade 7 Technology objectives**, in English and Afrikaans.
  The other 5 objectives are revision weeks or the formal test, so they are classroom only;
  their topics are practised through the other objectives. New file:
  `data/questions/tech/grade7.json`. Review sheet: `docs/review/questions/tech-grade7.md`.
  - Term 1, the design process (IDMEC), levers, hydraulics and pneumatics, design brief and
    fitness for purpose, drawing conventions, the "Jaws of Life" model: 24 questions,
    8 of 10 objectives.
  - Term 2, structures (purposes, types, triangulation, stiffening, stability), the cell
    phone tower project, evaluating designs: 24 questions, 8 of 11 objectives.
  - Term 3, magnetism, simple circuits, electromagnets, cranks and pulleys, the scrap-metal
    crane project: 27 questions, 9 objectives.
  - Term 4, refugees' needs, emergency food, protective clothing, emergency shelters,
    traditional building materials, textiles: 21 questions, 7 objectives.
- Most Grade 7 Technology objectives are steps of a class project (a model to make, a sketch
  to draw). The questions test the ideas behind each step, not the making itself.
- 17 mix-up codes, each explained for parents in both languages (for example "thinks every
  lever makes work easier", "thinks all metals stick to a magnet", "judges a design only on
  how it looks"). The coverage list now includes Grade 7 Technology. No code changes in 26e.

**Flagged for the founder**

1. **Staplers (TECH-G7-T1-02-02).** The ATP calls most office staplers third-class levers.
   Many sources call a desk stapler second-class, depending on how it is pressed. I wrote no
   question about staplers. A teacher should check.
2. **The crank (TECH-G7-T3-04-01).** The questions use the ATP's own words, that a crank is
   "an adaptation of a second-class lever". A teacher should confirm this is how it is taught.
3. **"Jaws of Life"** is the ATP's name for the rescue tool. It is also a brand name; the
   questions use it only as the ATP does.
4. **Examples not in the ATP text:**
   - a wheelbarrow (second-class lever), a see-saw, a plank lifting a rock;
   - an egg, a pylon and a dam wall as shell, frame and solid structures; a bird's nest,
     tortoise shell and spider's web as natural structures;
   - landline and mobile phone advantages; desk specifications;
   - war, floods and drought as causes of refugees; maize meal, dried beans and tinned fish
     as camp food; the steps for making pap;
   - reflective strips on firefighters' suits; NSRI clothing that is waterproof and helps
     rescuers float;
   - how cotton, nylon and wool burn; mud, thatching grass and wooden poles as traditional
     building materials.
5. **Refugees and disasters (Term 4).** This is the ATP's scenario. The questions stay
   practical (shelter, food, water). The founder may want a teacher to check that the tone
   suits children who may have lived through such events.
6. **Afrikaans terms** follow common school use:
   - steunpunt, las, krag, meganiese voordeel, eersteklas-, tweedeklas- en derdeklashefboom;
   - hidroulika, pneumatika, spuit;
   - ontwerpopdrag, spesifikasies, beperkings, ergonomie, estetika;
   - skuinsprojeksie, werkstekening, konstruksielyne, verborge detail;
   - dop-, raam- en soliede strukture, triangulering, hoekplate, kruisstutte;
   - slinger (now kruk, the KABV word, Stage 27b), katrol, elektromagneet, ysterhoudend, geelkoper, seil.

   A first-language Afrikaans teacher should read them.

## 16. 28a as built: English Home Language Grade 6, Terms 1-4

Stage 28 is built in parts, with a report and approval after each: 28a English Home Language
Grade 6 (with reading passages); 28b-28d English Home Language Grades 4, 5 and 7; 28e-28h
English First Additional Language Grades 4-7.

**Language subjects in their own language only** (Stage 27c, approved): the file has
`"language": "en"` and one English block per question. The same words are shown whatever the
child's app language is.

**Reading passages (new).** A question file can hold short reading passages (a title and at
most 1,500 characters) and a question can name one. The passage is shown above the question on
the child's screen and stays there after answering; it is stored with each question that uses
it, so a stored question is complete on its own. Every passage was written for this app (never
copied from a book) in the text type the objective names: a newspaper article, a novel extract,
an advertisement, a short story, a play, a recipe, a poem, a weather report, a fable, research
notes, a play review, a comic strip (described panel by panel; no pictures yet), a legend and
directions. The review sheet prints every passage.

**What was written.** 103 new questions (104 with the 25a spelling sampler) on 33 objectives,
and 16 passages:

| Strand                              | Objectives | Questions | Classroom only |
| ----------------------------------- | ---------- | --------- | -------------- |
| Listening and speaking              | 17         | 0         | 17             |
| Reading and viewing                 | 17         | 48        | 1              |
| Writing and presenting              | 17         | 0         | 17             |
| Language structures and conventions | 17         | 56        | 0              |

**Classroom only, and why.**

- Listening and speaking: the app has no listening (audio) yet (decision 25.1).
- Writing whole texts: done in class with the writing process. The language they use
  (punctuation, connecting words, tenses, paragraphs) is practised under Language Structures.
- Term 3 reading, weeks 5-6 (creative writing project stage 2): the teacher guides the writing
  process and the rubric.

**Mix-ups** (parent explanations): main idea vs a detail, fact vs opinion, an answer the text
does not support, reading a figure of speech word for word, subject-verb agreement, tense,
homophones, reported speech, active and passive voice, simile and metaphor, part of speech.

**For the founder and a teacher to check:**

1. **Listening and writing as classroom only.** Half of the Grade 6 objectives have no practice
   in the app. "Read it to me" (decision 25.1) would allow listening questions; writing could
   get questions about text features (letter layout, dialogue format) if wanted.
2. **Bundled objectives.** Each language objective is two weeks of work with several skills;
   three or four questions cannot cover every skill in it. The questions pick the skills that
   can be marked by tapping.
3. **Original texts.** The passages are Claude's own, set in South Africa. The fable about the
   tortoise and the birds and the Rain Queen legend retell traditional stories in new words; a
   teacher should check they are told respectfully.
4. **Grammar terms** follow the ATP's names (e.g. "adverb of duration", "auxiliary verb",
   "gerund"). Some answers are phrases (e.g. "for hours" as an adverb of duration); a teacher
   should confirm they match how the terms are taught.

## 17. 28b as built: English Home Language Grade 4, Terms 1-4

Built the same way as 28a (section 16), with shorter, simpler passages and Grade 4 grammar.

**What was written.** 100 questions on 33 objectives, and 16 passages written for the app: a
class-vote table, a novelette extract, a short story (a hen tricks a jackal), a recipe, a
notice, a limerick, a weather table, a library dialogue, hand-washing instructions, a myth (how
the zebra got its stripes), research notes on folktales, a poem, an advertisement, a short
story about a new learner, a short play and a newspaper article.

| Strand                              | Objectives | Questions | Classroom only |
| ----------------------------------- | ---------- | --------- | -------------- |
| Listening and speaking              | 17         | 0         | 17             |
| Reading and viewing                 | 17         | 48        | 1              |
| Writing and presenting              | 17         | 0         | 17             |
| Language structures and conventions | 17         | 52        | 0              |

Classroom only: listening and speaking, writing whole texts (as in 28a), and Term 3 reading
weeks 5-6 (creative writing project, stage 3: the oral presentation and its rubric).

**For a teacher to check:**

1. **Capital letters.** The checks compare options without capitals, so "which sentence uses
   capitals correctly" cannot be asked with whole sentences; these questions ask the child to
   choose every word that needs a capital instead.
2. **Abbreviations (Term 3).** The ATP names acronyms, truncation and initialisation. The
   question uses SA (said letter by letter), Dr (a word cut short) and UNICEF (said as one
   word). Teachers differ on whether "SA" is an initialism or an acronym.
3. **Collective nouns and agreement.** "The team is playing well" follows the usual South
   African school rule (a collective noun as one group takes a singular verb).
4. **The zebra myth** is a retelling in new words of a story told in several African
   traditions; a teacher should check it is told respectfully.

## 18. 28c as built: English Home Language Grade 5, Terms 1-4

Built the same way as 28a and 28b (sections 16 and 17).

**What was written.** 99 questions on 33 objectives, and 16 passages written for the app: an
email about a class outing, a novella extract, a short story ("Two Seeds"), a newspaper
article, instructions for a paper boat, a poem about a taxi rank, a weather report, a short
play, a report with a table, a legend, research notes on drama, a poster advertisement, a
poem about the bushveld at night, a folktale (why the hare has a split lip), an information
text about a frog's life cycle, and a rainfall table.

| Strand                              | Objectives | Questions | Classroom only |
| ----------------------------------- | ---------- | --------- | -------------- |
| Listening and speaking              | 17         | 0         | 17             |
| Reading and viewing                 | 17         | 48        | 1              |
| Writing and presenting              | 17         | 0         | 17             |
| Language structures and conventions | 17         | 51        | 0              |

Classroom only: listening and speaking, writing whole texts (as in 28a), and Term 3 reading
objective 02-03 (creative writing project: understanding the rubric, guided in class).

**For a teacher to check:**

1. **The frog life-cycle diagram (Term 4)** is described in words, because the app has no
   picture for it yet. The ATP asks for a text with a diagram; a teacher should say whether
   the described version is good enough until there is a picture.
2. **The hare folktale** is a retelling in new words of a story told in several southern African
   traditions; a teacher should check it is told respectfully.
3. **Fixed question order.** While building 28c, a parent-dashboard test failed once in the
   full test run (not on its own). The cause: the questions for a practice session were read
   from the database in no fixed order, so the demo child's made-up history came out
   differently depending on what ran before. The questions are now read in a fixed order
   (objective, then question id in the file). Children still get them shuffled.

## 19. 28d as built: English Home Language Grade 7, Terms 1-4

Built the same way as 28a-28c (sections 16-18), with longer passages and Grade 7 language work
(clauses, active and passive voice, reported speech, bias, stereotypes and rhetorical
questions).

**What was written.** 134 questions on 36 objectives, and 22 passages written for the app: three
short stories, three poems, two novel extracts, a newspaper article, an advertisement, a recipe,
a library membership form, a youth drama, research notes, a folktale, social-media posts, a map
with directions, meeting minutes, a flyer, a diary entry, a comic strip and a bar graph. Some
objectives name two kinds of text (for example a recipe and a poem), so some objectives have two
passages.

| Strand                              | Objectives | Questions | Classroom only |
| ----------------------------------- | ---------- | --------- | -------------- |
| Listening and speaking              | 18         | 0         | 18             |
| Reading and viewing                 | 18         | 66        | 0              |
| Writing and presenting              | 18         | 0         | 18             |
| Language structures and conventions | 18         | 68        | 0              |

Classroom only: listening and speaking, and writing whole texts (as in 28a).

**For a teacher to check:**

1. **Pictures described in words.** The map (Term 4), the comic strip and the bar graph (Term
   4 revision) are described in words because the app cannot show them yet. A teacher should
   say whether that is good enough until there are pictures.
2. **The tortoise folktale (Term 3)** retells, in new words, a story best known from West
   Africa, not South Africa. A teacher may prefer a South African folktale.
3. **Term 3 project language (objective T3-04-03).** The ATP says the language work depends on
   the topic each learner chose for the project. The questions practise spelling patterns and
   vocabulary in context for a sample topic (endangered animals).
4. **Borrowed words.** The question says "indaba" comes from isiZulu; it is also used in
   isiXhosa.

## 20. 28e as built: English First Additional Language Grade 4, Terms 1-4

Built the same way as the Home Language files (sections 16-19), but in simpler English: short
sentences, everyday words and short passages, because English is the child's second language.

**What was written.** 104 questions on 33 objectives, and 16 passages written for the app: a
class-pet table, a novelette extract, two short stories, a recipe, a poster, a poem about rain,
a weather chart, a dialogue at a shop, road-safety instructions, a myth, research notes on
poems, a poem about a cat, an advertisement, a short play and a newspaper article.

| Strand                              | Objectives | Questions | Classroom only |
| ----------------------------------- | ---------- | --------- | -------------- |
| Listening and speaking              | 17         | 0         | 17             |
| Reading and viewing                 | 17         | 49        | 1              |
| Writing and presenting              | 17         | 0         | 17             |
| Language structures and conventions | 17         | 55        | 0              |

Classroom only: listening and speaking, writing whole texts (as in 28a), and Term 3 reading
objective 02-03 (creative writing project: the rubric and writing frame).

**For the founder to decide:**

1. **Hints and explanations are in English.** Since Stage 27c a language subject is practised
   in its own language only, so a child whose home language is Afrikaans sees the English FAL
   hints and "why" explanations in English too. That is good practice for a second language,
   but a struggling child may not understand the help. An Afrikaans hint next to the English
   one is possible later; it needs your decision (and a teacher's view). This is open question
   64 in `docs/open-questions.md`.

**For a teacher to check:**

1. **Level of English.** The passages and questions were kept short and simple. A FAL teacher
   should say whether they suit Grade 4 FAL learners.
2. **The Sun and Moon myth (Term 3)** retells, in new words, a story told in West Africa; a
   teacher may prefer a South African myth.

## 21. 28f as built: English First Additional Language Grade 5, Terms 1-4

Built the same way as 28e (section 20), a little harder than Grade 4 FAL.

**What was written.** 101 questions on 33 objectives, and 16 passages written for the app: a
school-garden text with a picture (described), a novelette extract, a short story, a newspaper
article about a library, planting instructions, a soccer poem, a weather report, a short play,
a report with a table, a legend, research notes on folklore, a bicycle advertisement, a poem
about a baobab, a fable, a water-cycle text with a diagram (described) and a bar graph.

| Strand                              | Objectives | Questions | Classroom only |
| ----------------------------------- | ---------- | --------- | -------------- |
| Listening and speaking              | 17         | 0         | 17             |
| Reading and viewing                 | 17         | 48        | 1              |
| Writing and presenting              | 17         | 0         | 17             |
| Language structures and conventions | 17         | 53        | 0              |

Classroom only: listening and speaking, writing whole texts, and Term 3 reading objective
02-03 (creative writing project: the rubric and writing frame).

**For a teacher to check:**

1. **The ATP repeats itself.** Term 3 language objective 04-02 has the same words as Term 1
   04-01, and Term 3 04-05 the same as Term 2 04-01. The app keeps both as printed, with
   different questions for each.
2. **"Diminutive prefixes (African languages)"** (Term 3, 04-01) is not asked: it is about
   other languages' word-building, and is better taught in class.
3. **The fable "The Hare and the Tortoise"** is a very old story told in many countries,
   retold here in new words. **The legend "Naledi's Spring"** was written for this app; it is
   not a traditional legend, and a teacher may prefer a real South African one.
4. **Pictures described in words:** the garden picture and the water-cycle diagram.

## 22. 28g as built: English First Additional Language Grade 6, Terms 1-4

Built the same way as 28e and 28f (sections 20-21).

**What was written.** 101 questions on 33 objectives, and 16 passages written for the app: a
newspaper article about a netball team, a novel extract, a persuasive letter, a short story, a
short play, bird-feeder instructions, a story about a radio, a poem about a train, a weather map
(described), a fable, research notes on plays, a play review, a comic strip (described), a myth,
party directions and a poem about a grandfather's hat.

| Strand                              | Objectives | Questions | Classroom only |
| ----------------------------------- | ---------- | --------- | -------------- |
| Listening and speaking              | 17         | 0         | 17             |
| Reading and viewing                 | 17         | 49        | 1              |
| Writing and presenting              | 17         | 0         | 17             |
| Language structures and conventions | 17         | 52        | 0              |

Classroom only: listening and speaking, writing whole texts, and Term 3 reading objective
02-03 (creative writing project: the rubric and writing process).

**For a teacher to check:**

1. **Old stories retold.** "The Crow and the Water Jug" and "How the Tortoise Got Its Shell"
   are retellings, in new words, of very old fables told in many countries (both are in
   Aesop's collection). A teacher may prefer South African folklore.
2. **Pictures described in words:** the weather map and the comic strip.
3. **Grammar terms.** Grade 6 FAL names the participle, the past perfect and future perfect
   tenses, and adverbs of duration and frequency; a teacher should check the questions use
   these terms the way South African textbooks do.

## 23. 28h as built: English First Additional Language Grade 7, Terms 1-4

Built the same way as 28e-28g (sections 20-22). The Grade 7 FAL plan has the same topics as
Grade 7 Home Language (section 19), so the passages are new and written in simpler English.

**What was written.** 111 questions on 36 objectives, and 19 passages written for the app: three
short stories, a poem, two novel extracts, a magazine article, an anti-bullying poster, a recipe
(pap and chakalaka), a sports registration form, a radio drama, research notes on penguins, a
folktale, an infographic with a social-media post, a map (described), a notice and agenda, an
email to a pen pal, a cartoon (described) and a rainfall graph (described).

| Strand                              | Objectives | Questions | Classroom only |
| ----------------------------------- | ---------- | --------- | -------------- |
| Listening and speaking              | 18         | 0         | 18             |
| Reading and viewing                 | 18         | 56        | 0              |
| Writing and presenting              | 18         | 0         | 18             |
| Language structures and conventions | 18         | 55        | 0              |

Classroom only: listening and speaking, and writing whole texts.

**For a teacher to check:**

1. **Childline's number.** The anti-bullying poster gives Childline South Africa's free number
   as 116. Please confirm it is still correct before the content is approved.
2. **Pictures described in words:** the map, the cartoon and the rainfall graph.
3. **Term 3 project language (T3-04-03)** depends on each learner's project topic; the
   questions use the penguin research notes as a sample topic (as in section 19).
4. **The hyena folktale** was written for this app; it is not a traditional story.

## 24. 29a as built: Social Sciences Grade 4, Terms 1-4

Stage 29 is Social Sciences, built one grade at a time with a report and approval after each:
29a Grade 4, 29b Grade 5, 29c Grade 6, 29d Grade 7. History (SSH) and Geography (SSG) are
separate subjects in the curriculum, so each grade has two files:
`data/questions/ssh/gradeN.json` and `data/questions/ssg/gradeN.json`. Like the science
files, every question is in English and Afrikaans. The Afrikaans uses the words of the KABV
Sosiale Wetenskappe Intermediêre Fase (2011), for example nedersetting, baken, planaansig,
syaansig, ruitverwysing, bestaansboerdery, kommersiële boerdery, grootvee, kleinvee,
pluimvee, watersiklus, suiweringsaanleg, boorgat, ossewa, stoomenjin, lugskip, telegraaf and
tikmasjien.

**What was written.** 151 questions: 93 in Geography on 31 objectives and 58 in History on 19
objectives (one History objective has 4 questions, one each on Mandela and Gandhi).

| Subject   | Term topic                   | Objectives | Questions | Classroom only |
| --------- | ---------------------------- | ---------- | --------- | -------------- |
| Geography | 1 Places where people live   | 8          | 21        | 1              |
| Geography | 2 Map skills                 | 8          | 24        | 0              |
| Geography | 3 Food and farming in SA     | 8          | 24        | 0              |
| Geography | 4 Water in South Africa      | 8          | 24        | 0              |
| History   | 1 Local history              | 6          | 12        | 2              |
| History   | 2 Learning from leaders      | 3          | 7         | 1              |
| History   | 3 Transport through time     | 8          | 21        | 1              |
| History   | 4 Communication through time | 7          | 18        | 1              |

Classroom only: the Geography orientation lesson, the History introductions and baseline
assessments, and the Term 1 History project.

**For a teacher or the founder to check:**

1. **Mandela OR Gandhi.** The ATP lets the teacher choose one leader. The app has questions on
   both, so a child whose class studied only Mandela may also meet Gandhi questions.
   Founder decision: keep both, or let parents pick (as with Creative Arts)?
2. **"Own province" (SSG-G4-T2-01-08).** The objective is about the child's own province and
   settlement. The app does not know where a child lives and must not ask, so the questions
   are about the capital cities of all provinces instead.
3. **Facts to confirm** before approval: Mandela born 1918, 27 years in prison (18 on Robben
   Island), freed 1990, president 1994; Gandhi about 21 years in South Africa, put off the train
   at Pietermaritzburg in 1893; the Wright brothers' first flight in 1903 (about 12 seconds);
   Bell's telephone 1876; television in South Africa 1976; Gauteng the smallest province with
   the most people.
4. **A little beyond the ATP wording:** one question on staying safe on the internet
   (T4-01-07) and one on ways to cut exhaust fumes (T3-04). A teacher may prefer to drop them.
5. **Social Sciences words are not yet in the KABV word list** (`kabv-word-list.json`), so no
   test yet checks the Afrikaans terms automatically; they were checked by hand against the
   KABV. Adding them is a small follow-up.

## 25. 29b as built: Social Sciences Grade 5, Terms 1-4

Built the same way as 29a (section 24): two files, every question in English and Afrikaans,
Afrikaans in KABV words (for example ewenaar, landgeslote, kusvlakte, eskarp, plato, sytak,
opvanggebied, neerslag, reënmeter, weerhaan, bedompig, natuurlike plantegroei,
nie-hernieubare hulpbron, oopmynbou, skag, jagter-versamelaars, herders, rotstekeninge,
landbouers, Ystertydperk, opperhoofskap, plaasopstal, farao, hiërogliewe, erfenis). The KABV
asks writers not to call the first farmers' societies "tribes"; the questions use "chiefdom"
(opperhoofskap) and avoid describing any society as unchanging.

**What was written.** 163 questions: 78 in Geography on 26 objectives and 85 in History on 27
objectives.

| Subject   | Term topic                             | Objectives | Questions | Classroom only |
| --------- | -------------------------------------- | ---------- | --------- | -------------- |
| Geography | 1 Map skills (focus: Africa)           | 8          | 21        | 1              |
| Geography | 2 Physical features of South Africa    | 8          | 21        | 1              |
| Geography | 3 Weather, climate and vegetation      | 8          | 15        | 3              |
| Geography | 4 Minerals and mining in South Africa  | 7          | 21        | 0              |
| History   | 1 Hunter-gatherers and herders         | 8          | 21        | 1              |
| History   | 2 The first farmers in southern Africa | 8          | 21        | 1              |
| History   | 3 An ancient African society: Egypt    | 8          | 21        | 1              |
| History   | 4 A heritage trail through SA          | 7          | 22        | 1              |

Classroom only: orientation, introductions and baseline assessments, and the Term 3
Geography weather project (two weeks of observing and recording the real weather).

**For a teacher or the founder to check:**

1. **Teacher's choice in Term 4 History.** Objectives T4-01-04 to T4-01-07 each let the teacher
   choose one of two examples (Mapungubwe gold OR Frances Baard; Free State names OR the
   Castle; the aloe OR Kaditshwene; the Makhonjwa Mountains OR Drakensberg rock art). The app
   has two questions on each example, so a child may meet the one their class did not study.
   This is the same decision as Mandela/Gandhi in 29a.
2. **Coal is not a mineral.** The ATP lists "minerals such as gold, diamonds and coal", but the
   KABV (Grade 5 Term 4 note) says coal forms from plant remains and is therefore not a
   mineral. The questions say "minerals and coal" and never call coal a mineral. Please confirm.
3. **"Astrology" in the ATP (T3-01-05).** The ATP says "hieroglyphics, mathematics and
   astrology"; the KABV says "sterrekunde" (astronomy). The questions are about studying the
   stars to make a calendar (astronomy). Please confirm.
4. **"The Van Riebeeck Castle" (T4-01-05).** The ATP's name; the KABV says "Die Kasteel". Van
   Riebeeck built an earlier mud fort; the Castle of Good Hope was built from 1666 to 1679,
   after he left. The questions call it the Castle of Good Hope.
5. **Swaziland.** The ATP names "Swaziland"; the country has been called Eswatini since 2018.
   The questions do not name it, to avoid the clash; a teacher may want a question using the
   current name.
6. **"Own province" (T2-01-04)** is again answered with features in all provinces (see 29a).
7. **Facts to confirm** before approval: Kilimanjaro and Mount Kenya as Africa's highest
   mountains; the Gariep Dam as South Africa's largest dam; gold found on the Witwatersrand in
   1886; Mrs Ples found at Sterkfontein in 1947; Tutankhamun's tomb found by Howard Carter in
   1922; the Castle built 1666-1679; Kaditshwene "as big as Cape Town" around 1820; Makhonjwa
   rocks over 3 billion years old; the coat of arms figures from the Linton panel.

## 26. 29c as built: Social Sciences Grade 6, Terms 1-4

Built the same way as 29a and 29b (sections 24-25), with KABV Afrikaans words such as
breedtegraad, lengtegraad, halfrond, Greenwich-meridiaan, grootskaalse kaart, woordskaal,
lynskaal, uitvoer, invoer, grondstowwe, vervaardigde goedere, regverdige handel, uitbuiting,
tropiese reënwoud, naaldwoud, ontbossing, bevolkingsdigtheid, verstedeliking, Renaissance,
karaveel, kruit, Grondwet, Konstitusionele Hof, Kinderhandves, landswapen, inenting, narkose
and hartoorplanting.

**What was written.** 168 questions: 82 in Geography on 27 objectives and 86 in History on 28
objectives.

| Subject   | Term topic                                   | Objectives | Questions | Classroom only |
| --------- | -------------------------------------------- | ---------- | --------- | -------------- |
| Geography | 1 Map skills (focus: world)                  | 8          | 21        | 1              |
| Geography | 2 Trade                                      | 8          | 21        | 1              |
| Geography | 3 Climate and vegetation around the world    | 8          | 22        | 1              |
| Geography | 4 Population                                 | 7          | 18        | 1              |
| History   | 1 An African kingdom long ago: Mapungubwe    | 7          | 18        | 1              |
| History   | 2 Explorers from Europe find southern Africa | 9          | 25        | 1              |
| History   | 3 Democracy and citizenship                  | 9          | 25        | 1              |
| History   | 4 Medicine through time                      | 7          | 18        | 1              |

Classroom only: orientation, introductions, revision and baseline assessments.

**For a teacher or the founder to check:**

1. **Teacher's choice again.** Leonardo da Vinci OR Galileo (T2-01-03) and Fatima Meer OR Pius
   Langa (T3-01-07): the app has questions on both people (same decision as 29a and 29b).
2. **Three identical ATP lines.** Geography T3-01-04, T3-01-06 and T3-01-08 all read
   "Location on earth / Climate: temperature and rainfall patterns". The KABV shows they belong
   to tropical rainforests, hot deserts and coniferous forests, in that order, so the questions
   follow that. The ATP has no "vegetation" line for coniferous forests; T3-01-08 includes one
   question on conifer trees and one on logging, from the KABV.
3. **Other repeated ATP lines.** T1-01-08 repeats the last line of T1-01-07 (measuring
   distances), and T3-01-02 repeats the climate-and-weather line of T3-01-01. The questions on
   each are different.
4. **In the KABV but not in the ATP:** Marco Polo, Great Zimbabwe, Alexander Fleming and
   penicillin, and "life of a sailor on a VOC ship". Only Great Zimbabwe (T1-01-07) and the
   sailor's life (T2-01-09) have questions, because they fit an ATP line; Marco Polo and Fleming
   are not practised. Please confirm.
5. **ATP typos.** "Explores from Europe" (T2-01-01) and "DIEC" (T2-01-09, for the Dutch East
   India Company, VOC). The questions use the correct names.
6. **Apartheid laws (Geography T4-01-03).** One question explains that laws such as the Group
   Areas Act forced people to live in separate areas by race. A teacher should check the
   wording suits Grade 6.
7. **Population figures** are not given as numbers; questions ask only which province has the
   most people or the lowest density, so they do not go out of date with each census.
8. **Facts to confirm** before approval: about 5 000 people at Mapungubwe; Schroda before K2;
   Dias at Mossel Bay 1488 and Da Gama in India 1498; the first election on 27 April 1994;
   voting from 18; the Children's Charter written by children in 1992; flag 1994, combined
   anthem 1997, coat of arms 2000; Jenner 1796; smallpox declared gone 1980; Koch 1882;
   Barnard's transplant on 3 December 1967 and Washkansky living 18 days.

## 27. 29d as built: Social Sciences Grade 7, Terms 1-4

Built the same way as 29a-29c (sections 24-26). Grade 7 is in the Senior Phase, so the
Afrikaans words come from the KABV Sosiale Wetenskappe Grade 7-9 document, for example
kaartvaardighede, direkte en indirekte skaal, rooster-verwysing, kern, mantel, kors,
tektoniese plate, aardbewing, vulkaan, geboortesyfer, sterftesyfer, bevolkingsgroei,
pandemie, hernubare en nie-hernubare hulpbronne, Timboektoe, kameelkaravane,
trans-Atlantiese slawehandel, Ondergrondse Spoorweg, vryburgers, Franse Hugenote, trekboere,
grondonteiening, grensoorloë, Kora en Griekwa and sendelinge.

**What was written.** 174 questions: 90 in Geography on 30 objectives and 84 in History on 28
objectives (plus classroom-only entries).

| Subject   | Term topic                                           | Objectives | Questions | Classroom only |
| --------- | ---------------------------------------------------- | ---------- | --------- | -------------- |
| Geography | 1 Map skills (focus: local maps)                     | 9          | 21        | 2              |
| Geography | 2 Earthquakes, volcanoes and floods                  | 8          | 24        | 0              |
| Geography | 3 Population growth and change                       | 8          | 24        | 0              |
| Geography | 4 Natural resources and conservation in South Africa | 7          | 21        | 0              |
| History   | 1 The kingdom of Mali and the city of Timbuktu       | 8          | 21        | 1              |
| History   | 2 The transatlantic slave trade                      | 8          | 24        | 0              |
| History   | 3 Colonisation of the Cape, 17th-18th centuries      | 8          | 21        | 1              |
| History   | 4 Co-operation and conflict on the Cape frontiers    | 6          | 18        | 0              |

Classroom only: orientation (both subjects), the Geography sketch-map project, and the
History Term 3 introduction with essay writing and revision.

**For a teacher or the founder to check:**

1. **Pandemics.** The ATP compares the Spanish flu with COVID-19 (and says COVID is not
   examinable); the KABV names the Black Death and smallpox at the Cape instead. The questions
   follow the ATP, with one question comparing the Spanish flu and COVID-19.
2. **In the KABV but not in the ATP**, and not practised: family needs, government policy
   (China) and increased food production (Geography Term 3); Andries Stockenström, the Great
   Trek and inboekelinge (History Term 4). Please confirm.
3. **Compass directions.** The ATP says "eight cardinal directions"; the KABV says four
   cardinal points. Questions use the four cardinal points plus the in-between directions
   without calling those "cardinal".
4. **Date of abolition.** The ATP gives 1836. Slavery at the Cape was abolished by law in 1834,
   with "apprenticeship" until 1838. The questions avoid the disputed year and mention only the
   apprenticeship ending in 1838. Please check against the textbook the school uses.
5. **"The Great Mosque".** The ATP does not say which mosque. Questions name the Djinguereber
   Mosque in Timbuktu (built in Mansa Musa's time) and describe mud-brick mosques in general.
6. **Distressing material.** The ATP lists suicide and murder among forms of individual
   resistance to slavery. These are left for the teacher; the app practises working slowly,
   running away, songs and stories, revolts, the Amistad and the Underground Railroad, without
   graphic detail. A teacher should check the slavery questions suit Grade 7.
7. **No percent sign** on child screens, so water use is given in words ("more than half").
8. **ATP typos.** "Welcome learners to Grade 6" in the Grade 7 orientation line
   (SSG-G7-T1-01-01) and "DEIC" for the VOC (SSH-G7-T3-01-02). The questions use the correct
   names.
9. **Facts to confirm** before approval: the KwaZulu-Natal floods of April 2022; the size of
   the Kruger National Park; world population figures; South Africa's average rainfall of about
   450 mm; Mansa Musa's hajj in 1324; Leo Africanus's book published in 1550; Timbuktu a World
   Heritage Site since 1988; about 12 million people taken across the Atlantic; Nat Turner 1831;
   the Amistad 1839 and the court ruling of 1841; Harriet Tubman's escape in 1849 and about 70
   people guided; Harpers Ferry 1859; free burghers 1657; Huguenots 1688; Genadendal 1738;
   the slave rebellion of 1808; the British at the Cape in 1795 and 1806; the 1820 settlers;
   Maqoma's death on Robben Island in 1873; Moffat's Setswana Bible printed at Kuruman.
10. **Social Sciences terms** are still not in `kabv-word-list.json` (same as 29a-29c).

**Stage 29 is complete:** Social Sciences Grades 4-7, History and Geography, in English and
Afrikaans, 3 or more questions per objective. All are drafts, not teacher-reviewed.

## 28. 30a as built: Afrikaans Huistaal Grade 4, Terms 1-4

Stage 30 is built in parts, with a report and approval after each, in the same order as
Stage 28: 30a-30d Afrikaans Huistaal Grades 4-7, then 30e-30h Afrikaans Eerste Addisionele Taal
Grades 4-7.

Built the same way as English Home Language (sections 16-17), but **in Afrikaans only**: the
file has `"language": "af"`, and the questions follow the Afrikaans ATP objectives' own words
and grammar terms (lidwoord, soortnaam, abstrakte selfstandige naamwoord, hulpwerkwoord,
trappe van vergelyking, intensiewe vorm, bywoord van tyd / plek / wyse, onderwerp / gesegde /
voorwerp, samestelling, afleiding, homoniem, homofoon, leenwoord, versamelnaam, lydende en
bedrywende vorm, direkte en indirekte rede, skryftekens). The mix-up explanations for parents
are in Afrikaans too. Every reading passage was written in Afrikaans for this app (not
translated from the English ones, and not copied from a book).

**What was written.** 117 questions on 33 objectives, and 16 passages: a table of the class's
favourite fruit, a novelette extract (a lost puppy), a short story (a birthday cake that sinks),
a fruit-salad recipe, a concert notice, a poem (rain on a tin roof), a weather forecast table, a
library dialogue, road-crossing instructions, a myth (why the owl stays awake at night), research
notes on folktales, a poem about a grandmother's hands, an advertisement for school shoes, a
short story (a lost key), a short play at a bus stop and a newspaper article (learners plant
100 trees).

| Strand                       | Objectives | Questions | Classroom only |
| ---------------------------- | ---------- | --------- | -------------- |
| Luister en praat             | 18         | 0         | 18             |
| Lees en kyk                  | 18         | 50        | 2              |
| Skryf en aanbied             | 18         | 0         | 18             |
| Taalstrukture en -konvensies | 18         | 67        | 1              |

Classroom only: listening and speaking, and writing whole texts (as for English); Term 3 Lees
en kyk 02-03 (the creative writing project's rubric, guided in class); and the two Term 4 lines
that are "Hersiening / Formele assessering van die mondelinge aanbieding" (T4-02-04 and
T4-04-04). One question is typed (spell: the plural of "dag"); the rest are tapped.

**For a teacher (Afrikaans first language) or the founder to check:**

1. **Written by Claude in Afrikaans.** The Afrikaans should be read by a teacher who teaches
   Afrikaans Huistaal before any question is approved, for natural wording as well as grammar.
2. **Vokaalgroep 1, 2 en 3 and klankgrepe.** The ATP names these but does not say what is in
   each group, and schools teach them differently. The questions do not name the groups: they
   ask about a diphthong (diftong) and about dividing words into lettergrepe. A teacher should
   say how the groups are taught so later stages can ask about them.
3. **Indirekte rede.** The questions use a reporting verb in the present tense ("Lindiwe sê
   dat sy moeg is"), so they avoid the question of whether the tense changes after "het gesê".
   A teacher should confirm the rule the school uses.
4. **Woordorde with voegwoorde.** Questions teach that the word order stays the same after
   "want" and the verb goes to the end after "omdat". Please confirm this suits Grade 4.
5. **Days of the week** are written with a small letter in Afrikaans (maandag); one question
   relies on this.
6. **ATP wording.** Several language objectives end with a stray "-KONVENSIES" and T2-04-02
   lists "werkwoorde" twice; these look like copying slips in the ATP and do not change the
   questions.
7. **The owl myth** is a new story written for the app, told in the style of a traditional
   "why" story; it is not a retelling of a particular culture's myth.
8. **Afrikaans Huistaal Grade 3** has no objectives in the database (Grades 1, 2 and 4-7 do).
   This does not affect Grade 4, but it matters for Stage 32 (Grades 1-3); the Grade 3 ATP
   document may still need to be imported.

## 29. 30b as built: Afrikaans Huistaal Grade 5, Terms 1-4

Built the same way as 30a (section 28): in Afrikaans only, from the Afrikaans ATP objectives'
own words, with Afrikaans mix-up explanations. New Grade 5 terms include akroniem, verkorting,
voorletters, komplekse sin, bywoord van graad, ellips, tussenwerpsel, assonansie, oksimoron,
kommapunt, polisemie and naamwoordfrase. One new mix-up was added (the three kinds of
sentence: enkelvoudig, saamgestel, kompleks).

**What was written.** 110 questions on 33 objectives, and 16 passages written in Afrikaans for
the app: an e-mail to a grandmother, a novella extract (an owl in an old pump house), a story
about cause and effect (a dam wall), a newspaper report (a young inventor's water filter), two
poems (an old tree, the sea), a weather report with a map described in words, a short drama
(a hat blown away by the wind), a report with a table (how learners get to school), a legend
(how the town Rooiklip got its spring), research notes on drama, an advertisement for juice, a
winter poem, a fable (a baboon who would not share), the butterfly life cycle (diagram
described in words) and a family's water use in a table.

| Strand                       | Objectives | Questions | Classroom only |
| ---------------------------- | ---------- | --------- | -------------- |
| Luister en praat             | 18         | 0         | 18             |
| Lees en kyk                  | 18         | 49        | 2              |
| Skryf en aanbied             | 18         | 0         | 18             |
| Taalstrukture en -konvensies | 18         | 61        | 1              |

Classroom only: as in 30a (listening and speaking, writing whole texts, the Term 3 creative
writing rubric, and the two Term 4 "Hersiening / Formele assessering van die mondelinge
aanbieding" lines). One question is typed (spell: "beste").

**For a teacher (Afrikaans first language) or the founder to check:**

1. **Written by Claude in Afrikaans**, as in 30a: a teacher of Afrikaans Huistaal should read
   it all before approval.
2. **Unclear ATP terms, not practised yet:** "naamwoordsin, werkwoordsin" (T4-04-03),
   "verkleinwoorde (Afrikatale)" (T2-04-04) and "toon" (T2-04-01, one easy question about the
   tone of a friendly letter only). A teacher should say what these mean in the school's
   textbook.
3. **Homoniem or polisemie.** "Pad" (a road, and a kind of frog) is used as a homonym and
   "kop" (a person's head, the head of a nail, the head of a procession) as polisemie. Teachers
   sometimes draw this line differently.
4. **Afkorting, akroniem, verkorting.** The questions use mnr. (afkorting), Unisa (akroniem,
   said as one word) and foto (verkorting of fotografie). Please confirm these match the
   textbook's definitions.
5. **Indirect questions** use "of" with the verb at the end ("Ma vra of ek geëet het"), with
   the reporting verb in the present tense as in 30a.
6. **ATP typos:** "onbepaalse" (onbepaalde), "Werkwoordee", "intige" (intrige), "onbekendde".
   The questions use the correct words.
7. **The juice advertisement** is for a made-up product ("Span-Sap"); its claims are there to
   be questioned (fact or opinion), not because they are true.

## 30. 33a as built: Afrikaans Huistaal Grade 6, Terms 1-4

The rest of Stage 30 became Stage 33 (founder decision, 6 December 2026: content and game
stages alternate). Same approach as 30a and 30b: drafts only, in Afrikaans only, passages
written for the app, and only questions the app can mark for certain. Order: 33a-33b
Afrikaans Huistaal Grades 6-7, then 33c-33f Afrikaans Eerste Addisionele Taal Grades 4-7.

**What was written.** 136 questions on 32 objectives, and 16 passages written in Afrikaans for
the app: a newspaper report (learners build a "bee hotel"), a novella extract (two children
find old rock paintings instead of gold), an advertisement for a school bag, a short drama (a
dog that got out because the gate was left open), a poem (the wind as a thief), a recipe
(banana bread), a story (coming second in a maths olympiad), a poem (Grandma's kitchen), a
weather report with a table of six cities, a fable (a meerkat who left his lookout post),
research notes on folktales, a review of a school play, a comic strip described in words
(four pictures), a legend (a girl whose whistling brings the rain), directions from school to
the library, and a storm poem with onomatopoeia.

| Strand                       | Objectives | Questions | Classroom only |
| ---------------------------- | ---------- | --------- | -------------- |
| Luister en praat             | 18         | 0         | 18             |
| Lees en kyk                  | 18         | 67        | 2              |
| Skryf en aanbied             | 18         | 0         | 18             |
| Taalstrukture en -konvensies | 17         | 69        | 1              |

Classroom only: as in 30a and 30b (listening and speaking, writing whole texts, the Term 3
creative writing project T3-02-03, and the two Term 4 "Hersiening / Formele assessering van
die mondelinge aanbieding" lines, T4-02-04 and T4-04-03). Two questions are typed (spell:
"skepe" and "woordeboek"); the rest are tapped. Two mix-ups were added: the kinds of pronoun
(persoonlik, besitlik, refleksief) and the inflected adjective ('n nuwe huis, die huis is
nuut).

The review sheets now keep a passage's lines (a poem's lines, a table's rows) as separate lines;
before, a sheet ran them together. This changed the English and Afrikaans language sheets,
not the questions.

**For a teacher (Afrikaans first language) or the founder to check:**

1. **Written by Claude in Afrikaans**, as in 30a and 30b: a teacher of Afrikaans Huistaal
   should read it all before approval.
2. **Objective text that runs into the next objective (curriculum import).** In the database,
   some Grade 6 objectives end with the first line of the next one: T2-02-02 ends with "Lees 'n
   eenvoudige gedig" (the title of T2-02-03), T3-02-03 with "Lees resensies van 'n toneelstuk /
   drama" (T3-02-04's title), T3-02-04 with "Lees 'n spotprent / strokiesprentverhale"
   (T3-02-05's title), and T4-02-02 with "Lees 'n gedig". T4-04-02 holds two lists that look like
   two objectives. The questions follow the objective the title belongs to (T3-02-04 is about a
   play review; T3-02-05 is the comic strip). **The Grade 6 Afrikaans Huistaal ATP pages
   should be checked against the database before these objectives are approved**; the import
   was not changed.
3. **Byvoeglike naamwoorde "vraend en betreklik" (T2-04-03).** One question calls "watter" in
   "Watter fiets is joune?" a vraende byvoeglike naamwoord. "Betreklik" is not practised:
   textbooks differ on what it covers. A teacher should say how the school teaches both.
4. **Refleksiewe voornaamwoord.** "Sipho het hom seergemaak" uses "hom" (not "homself");
   both are correct Afrikaans. Please confirm this is how it is taught.
5. **Homofone ys / eis and pyl / peil** rely on "y" and "ei" sounding the same, as in standard
   Afrikaans.
6. **Kommapunt question.** The only options are ; ? and !, so a learner is not asked to rule
   out a comma, which some teachers would accept.
7. **The novella extract** mentions old rock paintings of eland and hunters in general; it does
   not name a site or a people. The play, fable, legend and comic strip are new stories written
   for the app.
8. **The comic strip** is described in words, picture by picture, until the app has artwork
   (Stage 36).

## 31. 33b as built: Afrikaans Huistaal Grade 7, Terms 1-4

Built the same way as 33a (section 30). The Grade 7 ATP lists each term's language work as
"Vaslegging van taalstrukture en -konvensies wat in vorige weke behandel is", so the language
questions revise earlier grades' terms and add the Grade 7 ones: bysin (byvoeglike en
bywoordelike bysin), infinitief, polisemie, leenwoord, geslag, aanwysende en betreklike
voornaamwoorde, maatnaam, intensiewe vorm, kern en bepaler, denotasie en konnotasie,
dubbelsinnigheid, woordspeling, omgangstaal, jargon, partydigheid, stereotipe, aandagstreep
and klemteken.

**What was written.** 143 questions on 35 objectives, and 20 passages written in Afrikaans for
the app: two short stories (a girl who misses a bus to help a stranger; a boy who gives away
his bicycle savings), a poem with a refrain (a mother's voice), a cartoon described in words (a
playground taken over by adults), a novel extract (a farm in a drought), an information text
for summarising (the penguins at Boulders), a learner leader's speech on recycling, a poster
for an athletics club, instructions for a simple water filter, a poem with a refrain (walking
to school), a second novel extract (a cellar and a code), how to fill in an application form,
a radio drama (a lighthouse in a storm), research notes on radio drama as a mind map, a "why"
folktale (why the tortoise carries a shell), tweets from a municipality about a water outage,
a nature reserve map described in words, the minutes of an eco-club meeting, a flyer for a book
sale and a bar graph described in words.

| Strand                       | Objectives | Questions | Classroom only |
| ---------------------------- | ---------- | --------- | -------------- |
| Luister en praat             | 18         | 0         | 18             |
| Lees en kyk                  | 19         | 72        | 0              |
| Skryf en aanbied             | 18         | 0         | 18             |
| Taalstrukture en -konvensies | 17         | 71        | 1              |

Classroom only: listening and speaking, writing whole texts, and T3-04-03, whose language work
the ATP gives only as "Soos vereis deur die onderwerp van die projek". Unlike Grade 6, the
project line T3-02-03 and the revision line T4-02-04 also name text types the app can practise
(a folktale or drama and the project's research notes; cartoons and graphs), so they have
questions. All questions are tapped.

**For a teacher (Afrikaans first language) or the founder to check:**

1. **Written by Claude in Afrikaans**, as before: a teacher of Afrikaans Huistaal should read it
   all before approval.
2. **Grammar choices to confirm:** "wie" after a preposition for a person ("die man met wie ek
   gepraat het"); "wie se" as a betreklike voornaamwoord; "dus" followed by the verb ("dus het
   ek ..."); "kamera's" with an afkappingsteken (corrected on 31 December 2026: "kameras"); "see-eend" with a koppelteken; "vigs" as an
   akroniem; and days and months with a small letter (maandag, desember).
3. **Homofone.** lei / ly and vee / fee rely on standard pronunciation (y = ei; v = f).
4. **Polisemie or homoniem.** "Voet" (a person's foot, the foot of a mountain) is used as
   polisemie, because the meanings are related. Teachers sometimes draw this line differently
   (see 30b).
5. **Konnotasie and denotasie** are explained to the child as "figuurlike" and "letterlike"
   betekenis, the way the ATP itself puts it.
6. **Real places:** Boulders (Simon's Town) and Kaap Agulhas appear. The penguin facts (two
   breeding pairs in 1982, a fall of more than 90 percent over about a hundred years, overfishing
   of sardines and anchovies as the main reason) are commonly published figures. They should be
   checked against a current source (for example SANParks) before approval.
7. **Made-up names:** the athletics club, the shoe brand in one question, the municipality
   (@StadMunisipaliteit) and the school are invented.
8. **Visual texts** (cartoon, map, graph) are described in words until the app has artwork
   (Stage 36).

## 32. 33c as built: Afrikaans Eerste Addisionele Taal Grade 4, Terms 1-4

The first Afrikaans First Additional Language file (`data/questions/afrfal/grade4.json`, a new
folder; question files are found by folder, so no code changed). Built like the Home Language
files, in Afrikaans only, but for learners who are learning Afrikaans as an additional
language: shorter passages, short sentences, everyday words, and hints and explanations in
simple Afrikaans. As for English FAL (Stage 28e-28h), the questions follow the FAL ATP's own
lists, which are simpler than Home Language's.

**What was written.** 122 questions on 33 objectives, and 16 short passages written in
Afrikaans for the app: a table of the class's pets, a novella extract (a mouse in a school
bag), a short story (a ball over a neighbour's wall), a peanut-butter sandwich recipe, a sports
day notice, a rain song, a weather table, a dialogue at the tuck shop, how to wash your hands,
a "why" story (why the hare has a split lip), research notes on poems, a poem about a
grandmother, an advertisement for biscuits, a short story (a lost tooth), a short play (a
"magic" hat) and a newspaper report (a school plants 50 trees).

| Strand                       | Objectives | Questions | Classroom only |
| ---------------------------- | ---------- | --------- | -------------- |
| Luister en praat             | 18         | 0         | 18             |
| Lees en kyk                  | 18         | 59        | 2              |
| Skryf en aanbied             | 18         | 0         | 18             |
| Taalstrukture en -konvensies | 18         | 63        | 1              |

Classroom only: listening and speaking, writing whole texts, the Term 3 creative writing
project (T3-02-03), and the two Term 4 "Hersiening / Formele assessering van die mondelinge
aanbieding" lines (T4-02-04, T4-04-04). T4-04-03 ("Geïntegreerde taalleer (hersiening)") has
general revision questions. One question is typed (spell: "onderwyser").

**For a teacher of Afrikaans FAL or the founder to check:**

1. **Written by Claude in Afrikaans** for second-language learners: a teacher of Afrikaans
   Eerste Addisionele Taal should check that the words and sentences suit Grade 4 FAL, not only
   that they are correct.
2. **Vokaalgroep 1, 2 en 3** are named in the ATP but not explained, as in 30a. The questions
   ask about a diphthong (ei, ui, ou) and lettergrepe only.
3. **The hare story** retells a traditional Khoekhoe story (the Moon sends the Hare with a
   message about death and life; the Hare gets it wrong). It is retold in our own words and
   simplified; a teacher should say whether it is suitable and told respectfully, or whether a
   newly written story is better.
4. **Homofone.** ys / eis and fee / vee rely on standard pronunciation (y = ei; v = f).
5. **"Bywoorde" match** (môre: Wanneer?, buite: Waar?, vinnig: Hoe?) uses question words
   instead of the terms tyd / plek / wyse, to suit FAL learners.
6. **ATP wording:** several Grade 4 FAL lines end with a stray "-KONVENSIES" and T2-04-02 has
   "byvoeglike werkwoorde"; these look like copying slips and do not change the questions.

## 33. 33d as built: Afrikaans Eerste Addisionele Taal Grade 5, Terms 1-4

`data/questions/afrfal/grade5.json`, built like 33c (section 32): Afrikaans only, simple
Afrikaans for learners of Afrikaans as an additional language, following the Grade 5 FAL ATP's
own lists.

**What was written.** 160 questions on 33 objectives, and 17 short passages written in
Afrikaans for the app: an information text with a picture (the African penguin), SMS messages
(a late bus), a novella extract in diary form (two boys teach each other a word), a story with
cause and effect (a kite in a tree), a newspaper report (a beach clean-up), two poems (a bicycle;
the wind), a weather report with a map described in words, a short play (a lost dog), a report
with a table (how learners get to school), a "why" story (why the owl is awake at night),
research notes on folktales, an advertisement (a bicycle sale), a poem (Saturday morning), a
legend (Thembi and the Rain Bird), an information text with a diagram (a frog's life cycle) and a
bar graph (favourite fruit).

| Strand                       | Objectives | Questions | Classroom only |
| ---------------------------- | ---------- | --------- | -------------- |
| Luister en praat             | 18         | 0         | 18             |
| Lees en kyk                  | 18         | 75        | 2              |
| Skryf en aanbied             | 18         | 0         | 18             |
| Taalstrukture en -konvensies | 18         | 85        | 1              |

Classroom only: listening and speaking, writing whole texts, the Term 3 creative writing
project (T3-02-03), and the two Term 4 "Hersiening / Formele assessering van die mondelinge
aanbieding" lines (T4-02-04, T4-04-04). One question is typed (spell: "leeg").

**For a teacher of Afrikaans FAL or the founder to check:**

1. **Written by Claude in Afrikaans** for second-language learners: a teacher of Afrikaans
   Eerste Addisionele Taal should check that the words and sentences suit Grade 5 FAL.
2. **The owl story and the Thembi legend are newly written** in the style of a folktale, not
   retellings of traditional stories. A teacher may prefer a real South African folktale from
   the class reader (the ATP says "uit die klasleesboek" for Term 4).
3. **Pictures, maps and graphs are described in words** (the penguin picture, the weather map,
   the frog diagram) or drawn with blocks (the fruit graph), because question files have no
   images yet. The advertisement describes its colours and letter sizes in brackets.
4. **Unclear ATP terms, not asked:** "naamwoordsin, werkwoordsin" (T4-04-03) and "verkleinwoorde
   (Afrikatale)" (T2-04-04) are not explained in the ATP; polisemie (T4-04-02) is not asked on
   its own because it is hard to separate from homonieme at this level. Afkortings, akronieme
   and verkortings are used differently in different books: the questions use only clear
   examples (mnr., bv., SA, dr., nr., mev.; foto as a verkorting of fotografie).
5. **Naamwoordfrase** (T4-04-02) is asked once, with "Die groot bruin hond" as the frase.
6. **ATP typing slips** that do not change the questions: "onbekendde", "onbepaalse", "intige",
   "sentrate", "idiomr", "kommentaaroor", "byvoeglike naamwoorden".

## 34. 33e as built: Afrikaans Eerste Addisionele Taal Grade 6, Terms 1-4

`data/questions/afrfal/grade6.json`, built like 33c and 33d (sections 32-33).

**What was written.** 160 questions on 33 objectives, and 16 short passages written in
Afrikaans for the app: a Heritage Day newspaper report with a photo caption, a novella extract
with suspense and a twist (an old mine), a water-saving poster and a shower-head advertisement to
compare, a short play about honesty (test answers left on a desk), a poem (the city wakes up),
a banana-bread recipe, a story (saving for new sneakers), a poem (the sea as a giant and a cat),
a weather forecast with a map described in words, a fable (the hen who wanted to fly), research
notes on drama, a review of a school play, a comic strip described panel by panel (a girl and her
phone), a legend (the Weeping Rock), two sets of directions to compare, and a poem (a storm).

| Strand                       | Objectives | Questions | Classroom only |
| ---------------------------- | ---------- | --------- | -------------- |
| Luister en praat             | 17         | 0         | 17             |
| Lees en kyk                  | 17         | 78        | 1              |
| Skryf en aanbied             | 17         | 0         | 17             |
| Taalstrukture en -konvensies | 17         | 82        | 0              |

Classroom only: listening and speaking, writing whole texts and the Term 3 creative writing
project (T3-02-03). Term 4 has three objectives per strand in this ATP. Two questions are typed
(spell: "skrywer", "biblioteek").

**For a teacher of Afrikaans FAL or the founder to check:**

1. **Written by Claude in Afrikaans** for second-language learners: a teacher should check that
   the words and sentences suit Grade 6 FAL.
2. **The fable and the legend are newly written** in a traditional style; the Weeping Rock is not
   a real place or a real legend. A teacher may prefer real folktales.
3. **Pictures, photos, maps and the comic strip are described in words**, because question files
   have no images yet.
4. **Curriculum import problems (not changed):** T2-04-03 has exactly the same text as T2-04-01
   (the questions on it differ); T4-02-01 ends with the first words of T4-02-02 ("Lees 'n
   instruksieteks bv. 'n resep,"), and T4-04-01 ends with "Woordvlakwerk", the first word of
   T4-04-02.
5. **Terms not asked:** "klankgrepe" (T1-04-01) is not explained in the ATP. "Simboliek"
   (T4-04-03) is asked once (a white dove for peace), which a teacher should confirm is suitable.
6. **"Robot"** for a traffic light is used in the directions, as South Africans say; the
   question explains it.
7. **ATP typing slips** that do not change the questions: "Llanke", "voksverhaal", "besonderse".

## 35. 33f as built: Afrikaans Eerste Addisionele Taal Grade 7, Terms 1-4

`data/questions/afrfal/grade7.json`, built like 33c-33e (sections 32-34). This completes
Afrikaans FAL Grades 4-7 and Stage 33's question files.

**What was written.** 173 questions on 35 objectives, and 18 passages written in Afrikaans for
the app: two short stories (a lost bicycle and a new friend; Ouma's koeksister recipe), a poem
(Ma's kitchen) and a comic strip (a selfie at a waterfall), two novel extracts (a school team
before a big match; a fishing village waiting for a boat), a magazine article on screen time, a
juice advertisement, instructions for a container vegetable garden, a poem (the taxi), a choir
application form, a radio drama (a "ghost" in a boarding house), a folktale (Jackal, Wolf and the
fish cart), a short play (a great-great-grandmother's calabash), an infographic with a tweet
(water in South Africa), a camp map described in words, student council minutes and an e-mail
asking for more time.

| Strand                       | Objectives | Questions | Classroom only |
| ---------------------------- | ---------- | --------- | -------------- |
| Luister en praat             | 18         | 0         | 18             |
| Lees en kyk                  | 18         | 88        | 0              |
| Skryf en aanbied             | 18         | 0         | 18             |
| Taalstrukture en -konvensies | 18         | 85        | 1              |

Classroom only: listening and speaking, writing whole texts, and T3-04-03, whose language work
is "Soos vereis deur die onderwerp van die projek". As in Home Language Grade 7 (33b), T3-02-03
(reading the research and a literary text for the project) and the Term 3 and Term 4 revision
lines (T3-02-04, T4-02-04) have questions; the revision questions go back to this file's earlier
passages and say "Hersiening" or "Eksamenhersiening".

**For a teacher of Afrikaans FAL or the founder to check:**

1. **Written by Claude in Afrikaans** for second-language learners: a teacher should check that
   the words and sentences suit Grade 7 FAL.
2. **The folktale** follows the well-known Jackal-and-Wolf type (Jackal plays dead to get fish
   off a cart), retold in our own words; a teacher should say whether it is suitable or whether a
   newly written tale is better.
3. **Pictures, the map, the infographic and the comic strip are described in words**, because
   question files have no images yet. The infographic's figures (6, 3 and 1 out of every 10
   litres for farming, homes and industry) are rounded for children; a teacher should check them
   against a current source.
4. **Slang and loan words:** "Howzit, my bra!" is used as an example of omgangstaal and "selfie"
   as a geleende woord. A teacher may prefer other examples.
5. **Terms not asked:** "klankgrepe", "kern en bepaler" and "denotasie / konnotasie" (named in the
   ATP) are not explained there; the questions ask about letterlike and figuurlike betekenis
   instead. Polisemie is asked once (kop), which is close to homonymie at this level.
6. **ATP typing slips** that do not change the questions: "karaktarisering", "ritm", "persoonllike",
   "Tdens", "and" for "en".
