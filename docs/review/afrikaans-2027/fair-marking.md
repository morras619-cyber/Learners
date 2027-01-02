# Fair marking: can a child write or tap good Afrikaans and still be marked wrong?

Date: 2 January 2027. Work under FD-0142. Afrikaans Home Language (HL) and First Additional Language (FAL).
This review was done by an AI reader, not by a first-language teacher. Nothing here is teacher-reviewed. Lines marked *teacher* need a teacher's decision. Question files were only read, not changed. Every row, with the answers to accept and to reject, is in `fair-marking.jsonl`.

## How much was read

| Grade | HL questions | HL unfair now (sure / teacher) | FAL questions | FAL unfair now (sure / teacher) |
|---|---|---|---|---|
| 1 | not yet read |  | not yet read |  |
| 2 | not yet read |  | not yet read |  |
| 3 | not yet read |  | not yet read |  |
| 4 | 309 | 1 / 5 | 308 | 2 / 3 |
| 5 | 299 | 1 / 4 | 308 | 2 / 3 |
| 6 | 311 | 2 / 2 | 334 | 2 / 2 |
| 7 | 360 | 1 / 2 | 354 | 0 / 2 |
| Total | 1279 | 5 / 13 | 1304 | 6 / 10 |

All questions of a grade were read by eye, with their options and keys, and the explanations of the language questions. 'Unfair now' means: correct Afrikaans is marked wrong by the app today. Questions that were already replaced (marking-changes.jsonl) are not counted again.

## 1. Most serious: correct Afrikaans is marked wrong, or a false rule is taught

| Question | What a child may answer | What happens now | Fix | Sure? |
|---|---|---|---|---|
| AFRFAL-G4-T3-04-02-Q6 | Lerato sê: "Ek het die boek gelees."; Lerato sê: "Sy het die boek gelees." (until the question says who is meant) | The 'Hy/Sy' sentence is marked wrong. | Say who is meant in the question: 'Lerato praat oor haarself: ...'. Then only the 'Ek' sentence is right and the same skill is tested. | yes |
| AFRHL-G4-T1-04-03-Q3 | thabo; johannesburg; maandag | A child who also picks 'maandag' is marked wrong, and is told a false rule. The app holds the question back, but the text in the file is still wrong. **open (held back, text not yet corrected)** | Key a, b and c right, and say: 'Thabo en Johannesburg is eiename. Maandag is die naam van 'n dag. Name van dae en maande kry ook 'n hoofletter.' | yes |
| AFRFAL-G5-T2-04-04-Q2 | voëltjie; voël; voëls | 'voël' and 'voëls' are marked wrong. | 'Gebruik die verkleinwoord van voël: Kyk na die ___ in die nes.' (take 'klein' out) | yes |
| AFRFAL-G5-T2-04-04-Q7 | Sipho sê: "Ek is honger."; Sipho sê: "Hy is honger." (until the question says who is meant) | The 'Hy/Sy' sentence is marked wrong. | Say who is meant in the question: 'Sipho praat oor homself: ...'. Then only the 'Ek' sentence is right and the same skill is tested. | yes |
| AFRHL-G5-T2-04-04-Q4 | Pa sê: "Ek sal laat wees."; Pa sê: "Hy sal laat wees." (until the question says who is meant) | The 'Hy/Sy' sentence is marked wrong. | Say who is meant in the question: 'Pa praat oor homself: ...'. Then only the 'Ek' sentence is right and the same skill is tested. | yes |
| AFRFAL-G6-T4-04-03-Q8 | Zanele sê: "Ek het die prent geteken."; Zanele sê: "Sy het die prent geteken." (until the question says who is meant) | The 'Hy/Sy' sentence is marked wrong. | Say who is meant in the question: 'Zanele praat oor haarself: ...'. Then only the 'Ek' sentence is right and the same skill is tested. | yes |
| AFRHL-G6-T4-04-02-Q4 | Zanele sê: "Ek gaan die pap kook."; Zanele sê: "Sy gaan die pap kook." (until the question says who is meant) | The 'Hy/Sy' sentence is marked wrong. | Say who is meant in the question: 'Zanele praat oor haarself: ...'. Then only the 'Ek' sentence is right and the same skill is tested. | yes |
| AFRHL-G7-T2-04-04-Q4 | Sipho; Durban; maandag; desember | A child who also picks 'maandag' and 'desember' is marked wrong, and is told a false rule. The app holds the question back, but the text in the file is still wrong. **open (held back, text not yet corrected)** | Key a, b, c and d right, and say that names of days and months also take a capital. Take the second sentence out of the hint. | yes |

## 2. Correct Afrikaans is marked wrong; the fix is small

| Question | What a child may answer | What happens now | Fix | Sure? |
|---|---|---|---|---|
| AFRFAL-G4-T4-04-01-Q1v2 | onderwyser; onderwyseres; juffrou; meneer | 'meneer' is marked wrong. | Add 'meneer'. | yes |
| AFRFAL-G6-T3-04-02-Q1v2 | skrywer; skryfster; outeur; boekskrywer | Typed tap question: another word is marked wrong at once. | Add 'boekskrywer' and 'romanskrywer'. | yes |
| AFRHL-G6-T3-04-02-W1 | skrywer; skryfster; outeur; boekskrywer | Closed question: one other word is marked wrong at once. | Add 'boekskrywer' and 'romanskrywer'. | yes |
| AFRFAL-G4-T1-04-05-Q6 | Ons swem Saterdag lekker in die dam. | All three other orders are marked wrong, and all three are only less usual. | Replace options b, c and d with errors in the place of the verb, for example 'Saterdag ons swem lekker in die dam.' | teacher |
| AFRHL-G4-T2-04-03-Q4 | weet; ken | 'ken' is marked wrong. | Use a sentence that takes only one: 'Ek ___ dat die winkel oop is.' (weet), and take 'antwoord' out of the explanation. | teacher |
| AFRHL-G4-T2-04-04-Q6 | Sizwe is moeg omdat hy tot laat gelees het.; Sizwe is moeg omdat hy gelees het tot laat. | Marked wrong. | Replace the option with a clear error, for example 'Sizwe is moeg omdat hy tot laat het gelees.' | teacher |
| AFRHL-G5-T3-04-03-Q5 | Ons gaan môre met die bus skool toe.; Ons gaan met die bus môre skool toe. | Marked wrong. | Keep the key; replace options b and c with clear errors, for example 'Ons môre gaan met die bus skool toe.' | teacher |
| AFRFAL-G6-T1-04-05-W1 | toet-toet; toet; toettoet; blaf | 'blaf' is marked wrong at once because the question is closed. | Take away 'closed', so that another sound word goes to the parent; or add 'blaf'. | teacher |

## 3. Arguable: a teacher should decide

| Question | What a child may answer | What happens now | Fix | Sure? |
|---|---|---|---|---|
| AFRFAL-G4-T3-04-02-Q1 | vriend; vriendelik (until the question asks for the word without any affix) | Marked wrong. | Ask: 'Haal al die voor- en agtervoegsels af. Watter woord bly oor?' or ask for the 'stamwoord', as Grades 6 and 7 do. | teacher |
| AFRHL-G4-T1-04-05-Q7 | Ons speel vanmiddag lekker in die park. | Marked wrong. | Replace with a clear error in the place of the verb, for example 'Lekker ons speel vanmiddag in die park.' | teacher |
| AFRHL-G4-T3-04-01-Q5 | geduld; geduldig (until the question asks for the word without any affix) | Marked wrong. | Ask: 'Haal al die voor- en agtervoegsels af. Watter woord bly oor?' or ask for the 'stamwoord', as Grades 6 and 7 do. | teacher |
| AFRFAL-G5-T1-04-05-Q2 | the sentence with two main clauses; Ek eet, omdat ek honger is. (where the school uses the wider meaning) | Marked wrong. | Ask 'Watter sin bestaan uit twee hoofsinne?', or replace the option with a single sentence. | teacher |
| AFRFAL-G5-T3-04-02-Q1 | vriend; vriendelik (until the question asks for the word without any affix) | Marked wrong. | Ask: 'Haal al die voor- en agtervoegsels af. Watter woord bly oor?' or ask for the 'stamwoord', as Grades 6 and 7 do. | teacher |
| AFRHL-G5-T3-04-01-Q2 | the sentence with the verb first and a question mark | Marked wrong. | Replace the option with the same sentence and a full stop, as the Additional Language questions do. | teacher |
| AFRHL-G5-T3-04-02-Q5 | veilig; onveilig (until the question asks for the word without any affix) | Marked wrong. | Ask: 'Haal al die voor- en agtervoegsels af. Watter woord bly oor?' or ask for the 'stamwoord', as Grades 6 and 7 do. | teacher |
| AFRHL-G5-T4-04-03-Q6 | the sentence with the verb first and a question mark | Marked wrong. | Replace the option with the same sentence and a full stop, as the Additional Language questions do. | teacher |
| AFRFAL-G6-T1-04-05-Q5 | Juffrou sê dat ons moet stilbly. | Marked wrong. | Replace with 'Juffrou sê dat ons stilbly.' or another clear error. | teacher |
| AFRHL-G6-T1-04-04-W1 | jonk; nuut; modern; jeugdig | Closed question: marked wrong at once. | Add 'modern' and 'jeugdig'. | teacher |
| AFRFAL-G7-T2-04-04-Q5 | the sentence with two main clauses; Thabo is honger, omdat hy nie ontbyt geëet het nie. (where the school uses the wider meaning) | Marked wrong. | Ask 'Watter sin bestaan uit twee hoofsinne?', or replace the option with a single sentence. | teacher |
| AFRFAL-G7-T3-04-04-Q3 | lewe in gevaar first, lyk sleg last | Any other order is marked wrong. | Keep the question for the lesson, but let only the first and the last place count, or ask 'Watter rede is die belangrikste?' | teacher |
| AFRHL-G7-T3-04-05-Q3 | die; 'n | ''n' is marked wrong. | Name the apple first: 'Lwazi se ma het 'n appel gekoop. Lwazi eet nou ___ appel.' | teacher |
| AFRHL-G7-T4-04-04-Q3 | the sentence with the verb first and a question mark | Marked wrong. | Replace the option with the same sentence and a full stop, as the Additional Language questions do. | teacher |

## 4. Small: goes to the parent, or unlikely in practice

| Question | What a child may answer | What happens now | Fix | Sure? |
|---|---|---|---|---|
| AFRHL-G6-T1-04-03-W1 | Amahle het gesê dat sy moeg is.; Amahle het gesê sy is moeg. | Goes to the parent, not marked wrong. | Add 'Amahle het gesê dat sy moeg is.' and 'Amahle het gesê sy is moeg.' | yes |
| AFRHL-G6-T4-04-01-W1 | beste; die beste | Two words: goes to the parent, not marked wrong. | Add 'die beste'. | yes |
| AFRFAL-G7-T4-04-04-W2 | Neem Anele die flitslig?; Hoekom neem Anele die flitslig? | Goes to the parent, not marked wrong. | Add 'Hoekom neem Anele die flitslig?', 'Waarom neem Anele die flitslig?' and 'Het Anele die flitslig geneem?' | yes |
| AFRHL-G7-T3-04-04-W1 | vuurtoringwagter; vuurtoringopsigter; vuurtoringbewaarder | Goes to the parent, not marked wrong. | Add 'vuurtoringopsigter' and 'vuurtoringbewaarder'. | yes |
| AFRFAL-G4-T4-04-03-Q2 | 'n | 'die' is marked wrong. | 'Kies enige een: Neem ___ appel uit die bak.' as in AFRFAL-G6-T2-04-02-Q7. | teacher |
| AFRHL-G4-T4-04-03-Q6 | beddens | Marked wrong. | Replace 'bedde' with a form that nobody uses, for example 'beddels'. | teacher |
| AFRFAL-G5-T2-04-02-Q6 | (wording only) | Only the words; the marking is right. | 'Kyk wie die werk doen. Daardie persoon is die onderwerp.' | teacher |
| AFRFAL-G5-T3-04-01-Q6 | beddens | Marked wrong. | Replace 'bedde' with a form that nobody uses, for example 'beddels'. | teacher |
| AFRHL-G6-T3-04-02-Q3 | woordeboek; leksikon | Marked wrong. | Add 'accept': ['leksikon']. | teacher |
| AFRHL-G6-T4-02-03-W2 | drup; klap; woe-oe; dreun | Goes to the parent, not marked wrong. | Add 'dreun'. | teacher |
| AFRHL-G7-T1-04-03-W1 | bitsig; nukkerig; suur | Goes to the parent, not marked wrong. | Add 'bitsig', 'nukkerig' and 'suur'. | teacher |

