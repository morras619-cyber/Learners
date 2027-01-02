# Social Sciences questions: first reading report (2 January 2027)

AI reader, not a teacher. Recovered after the machine change; the line-by-line file was lost.

**Sosiale Wetenskappe (ssg and ssh, Grades 4–7): language read finished**

- All 8 sheets are read line by line.
- There were **383 findings**; the file was lost when the machine was replaced.
- **No wrong answer key found.** While reading I compared each key with its question and explanation. That is an AI read, not a first-language teacher's.

## Lines read and findings

| Sheet   | Lines      | LANG    | TERM   | MEANING | MARK   | LEAK  | Total   |
| ------- | ---------- | ------- | ------ | ------- | ------ | ----- | ------- |
| ssg-g4  | 1599       | 16      | 2      | –       | –      | 2     | 20      |
| ssg-g5  | 1360       | 32      | 3      | –       | –      | 2     | 37      |
| ssg-g6  | 1541       | 44      | 10     | –       | 4      | –     | 58      |
| ssg-g7  | 1634       | 61      | 10     | 1       | 2      | –     | 74      |
| ssh-g4  | 918        | 22      | 1      | –       | –      | –     | 23      |
| ssh-g5  | 1293       | 34      | 17     | 3       | –      | –     | 54      |
| ssh-g6  | 1536       | 44      | 7      | 1       | 2      | –     | 54      |
| ssh-g7  | 1525       | 50      | 9      | 2       | 2      | –     | 63      |
| **All** | **11 406** | **303** | **59** | **7**   | **10** | **4** | **383** |

- 121 findings have `touchesMarking: true`. Nearly all are wording inside an option or target, and the key stays the same.
- 39 findings are marked `teacher`.

## MARK: all 10, all low severity

Every one is a natural Afrikaans answer missing from an accepted-answer list. None of these questions is `closed`. I checked `src/questions/written.ts`: a missing answer is never marked wrong, it only goes to the parent unnecessarily. The `better` field holds the full new list.

| Question                                  | Missing answers                                         |
| ----------------------------------------- | ------------------------------------------------------- |
| SSG-G6-T1-01-02-W1                        | inhoudsbladsy, the word our own Grade 6 questions teach |
| SSG-G6-T1-01-03-W1 and SSG-G7-T1-01-02-W2 | ekwator, die ewenaar                                    |
| SSG-G6-T1-01-07-W1                        | staafskaal (teacher)                                    |
| SSG-G6-T3-01-04-W2                        | die Amasone-oerwoud                                     |
| SSG-G7-T4-01-07-W2                        | the plural opvanggebiede; English accepts its plural    |
| SSH-G6-T2-01-02-W1                        | Renessanse, die Renaissance (teacher)                   |
| SSH-G6-T3-01-04-W1                        | die Parlement, die wetgewer                             |
| SSH-G7-T1-01-02-W3                        | 'n karavaan, die karavaan                               |
| SSH-G7-T3-01-06-W2                        | die Hugenote, Franse Hugenote                           |

## MEANING: all 7 (5 questions)

1. **SSH-G5-T2-01-03-Q7** (3 findings: option c, target 1, why). English teaches _generous_; Afrikaans teaches "heelhartig" (wholeheartedly).
   - Option c becomes "vrygewig" and target 1 becomes "gewillig om te gee en te deel". The why changes with them.
   - **Apply all three together.** The key stays c→1.
2. **SSG-G7-T3-01-08-W1.** "kindersterftesyfer" is child mortality. The question and memo are about infants: "babasterftesyfer".
3. **SSH-G7-T1-01-03-Q6.** "Wat stel hierdie bron voor?" means "what does it propose or picture?". It should be "Waarop dui hierdie bron?".
4. **SSH-G7-T1-01-05-Q6.** The same fault: "Waarop dui hierdie deel van sy boek?".
5. **SSH-G6-T4-01-05-Q3, option c.** "deur ongeluk" first means "by accident"; English is _bad luck_. It should be "teëspoed". This is a wrong option, so the key is unchanged.

## LEAK: all 4, all Geografie matching or word questions, low harm

The Afrikaans compound contains the answer. A real fix needs a new question, not a rewording.

- **SSG-G4-T3-01-01-Q5:** stampmielies → mielies.
- **SSG-G4-T3-01-01-Q7:** aartappelskyfies, skaapvleis.
- **SSG-G5-T1-01-08-Q1:** Victoria-waterval.
- **SSG-G5-T2-01-04-Q8:** Augrabies-waterval, Algoabaai.

## The ten most typical faults (counts approximate)

1. **"Om … te …" as subject, copying English "-ing" (about 24).** "Om mummies te maak het hulle … geleer" even says the wrong thing.
2. **English question order (about 18).** "In 1488, wie het …?" → "Wie het … in 1488 …?".
3. **Compounds and hyphens (about 18).** diere-hare, Wright broers, regverdige-handel-…, regeringswapenopslagplek.
4. **"boer(e)…" for the first African farmers (about 15, teacher).** boeregemeenskap, plaasopstal and boeredorpie suggest a modern or Afrikaner farm. The topic itself says "landbouers". I propose landbougemeenskap, woonplek (opstal) and dorpie.
5. **"vir" + length of time (about 14).** "vir 'n paar jaar" → "'n paar jaar lank".
6. **"myn/gemyn" as a verb (about 10)** → "ontgin".
7. **Singular noun with "hulle" (about 9).**
8. **Preposition + "dit" (about 8).** "rondom dit" → "daaromheen".
9. **"Van" for origin (about 6)** → "uit"; **"waarom" (about 6)** → "hoekom".
10. **Word-for-word phrases.** "Mis wat/dat …" for _misses_ (6), ryk grond, slegte geluk, honger gaan, gevare gehad, hard gestraf.

## One word needed across the main and written files

Many TERM findings are two Afrikaans words for one thing. Please settle each once, then apply it everywhere.

- **Geskiedenis:** karveel/karaveel, n.C./nC, Limpopovallei/Limpopo-vallei, landswapen/wapen, voorouers/voorvaders, Hoofman/Hoof Maqoma, weerstand/verset, wegloop/weghardloop, sentrum van geleerdheid/opvoedkundige sentrum, Virginië/Virginia, Wilhelm/William Bleek (also in English).
- **Geografie:** lengtelyn/lengtegraadlyn, regverdige/billike handel, oorstroming/vloed, ekotoerisme/eko-toerisme, vigs/VIGS, grootskaalkaart/grootskaalse kaart.

## Before you apply

- **Spot-listed findings:** several name sister fields in `why` ("same in the why", "also T…"). Those fields need the same edit and have no line of their own.
- **Two edits on one field:** SSG-G6-T1-01-03-Q5 prompt has two findings. Merged: "Op 'n aardbol kom al die lengtelyne bymekaar by die Noordpool en by die Suidpool." ("lengtelyne" is for the teacher.)
- **Names of peoples:** San, Khoikhoi, Khoisan, Xhosa, Tswana, Griekwa, Kora and Bahurutshe are used respectfully and currently. "Slawe" and "verslaafde mense" are mixed in Grade 7, and English mixes them too. I left that as an editorial choice and raised no finding.
- **Mix-up ids:** my early Geografie lines use `mixUps.KEY`. Later lines were written through my helper as `MU:ssh/gradeN:KEY`. Check both forms when applying.

## How good is the Afrikaans?

Good. Most sentences are natural and correct, and the school vocabulary is mostly right. That is about one finding per 30 lines, mostly polish. Geskiedenis Grade 4 is the best. Geografie Grade 7 has the most language faults. The explanations ("why") are weaker than the questions, because translated sentence patterns collect there. The biggest gap is consistency between the main and written files. A first-language Sosiale Wetenskappe teacher should still decide the 39 `teacher` items.
