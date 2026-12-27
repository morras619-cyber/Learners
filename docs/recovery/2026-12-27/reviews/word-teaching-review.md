**Agent:** Subject Specialist (not a qualified teacher). **Task:** word lessons, `help-words-2` (dbd0dfb).
**Inputs read:** both standards, the philosophy, the author's report, every EN/AF lesson and both ways, 2 of the picture sheets.
**Method:** own random sample, seed 777: 18–26 questions per kind, plus counts over the whole bank. Tree clean after the run. **All AI-checked only.**

## Answer
- **Better than the hint:** sounds, spelling, word order, rhyme, claps, opposites, and most "find it" and "why" lessons.
- **Not better:** true/false, choose-all and matching in content subjects (about half of all "covered" questions). There the question's own hint usually teaches more. Example: "Can a haircut be kept in a cupboard?" beats a penguin example. The founder's complaint still holds there.

## Verdicts
"Wrong" means a wrong or misleading lesson for that question.

| Kind | Wrong | Verdict |
|---|---|---|
| same-letters, make-word, sentence-order, syllables, opposite, rhyme, gap-many | 0/18 each | PASS |
| sound-first | 1/18 | PASS after M3 |
| sound-last | 1/18 | PASS after M3 |
| sound-in | 1/18 (same sound as the child's) | PASS after M3 |
| gap-word | 0/18 | PASS. No help if a word is unknown |
| gap-who | 3/18 | FAIL (H2) |
| gap-when | 4/18 | FAIL (M2) |
| read-find | 4/26 | FAIL (M1) |
| read-true | 2/26 | PASS after M1 |
| read-why | about 13/26 | FAIL (H1) |
| why | 1/26 | PASS. Best content lesson |
| order-events | 9/26 | FAIL (M4) |
| match | 0/26 | Harmless, generic |
| choose-all | 2/26 | FAIL for content (H3) |
| true-false | neither way fits most single facts | FAIL (H3) |
| All Afrikaans | – | HUMAN REVIEW REQUIRED |

I found no answer given away in the samples. Wrong taps are explained kindly. Second ways really differ, except claps/chin (same strategy) and rhyme (recalls the word just shown).

## HIGH

**H1. read-why tells the child something untrue.** It says "The story does not say it" or "No sentence says because". In 115 of 378 questions at least 75% of the answer's words are in the text, and in 19 feeling questions the feeling itself is. 100 hints say which sentence or part to read, so the lesson contradicts the hint. **fix**

Opening bubble (true of the example only):
- `lessons-en.ts:987`, `1014`: "This story does not say it. It gives clues. Tap a clue."
- `lessons-en.ts:1046`, `1097`: "This text does not say it straight out. The writer leaves clues."
- `lessons-af.ts:852`, `879`: "Hierdie storie sê dit nie. Dit gee leidrade. Tik op 'n leidraad."
- `lessons-af.ts:911`, `962`: "Hierdie teks sê dit nie reguit nie. Die skrywer gee leidrade."

Last bubble:
- EN: "Now you. First look: does the text say it? If not, find the clues."
- AF: "Nou jy. Kyk eers: sê die teks dit? Indien nie, soek die leidrade."

Also, "Why does Ricardo feel ashamed?" gets the "How does Ben feel?" lesson (2 questions). In `lesson.ts`, `asksFeeling` should match only `^(how|hoe)\b` prompts. **fix + test**

**H2. gap-who teaches a false rule: "s at the end = more than one".** "The school **bus** ___ late" gets the birds lesson, so the child picks "are". "The **children**" and "Ama and Sipho" get "no s at the end of soup. It is one", so the child picks "is". "I ___ eating" gets "One goes with is". **fix**
- `lessons-en.ts:135`: "Think of them: birds. There are more than one."
- `:136`: "Yes. Birds means more than one bird."
- `:155`: "It is one pot of soup."
- `:174`: "The boy is one person."
- `:187`: "The girls are more than one person."
- `:188`: "Yes. Girls means more than one girl."
- `:103` board, add: "I: [am]", "we, you, they: [are]"
- English only; no AF lesson.

**H3. True/false and choose-all cannot help a child who lacks the fact.**
- "Cut it in parts" and "break it" do not fit single facts. By keyword count, 1,279 of 3,088 (Grades 4–7) and 504 of 560 (Grades 1–3) have no joining word or all/only/never.
- **Every** true-false example ends false, yet 63–65% of the questions are true. The Grade 1–3 read-true example is also false.
- In Grades 4–7, one penguin lesson per language serves all 3,088. One lid lesson serves 1,237 "why" and one people-and-jobs lesson 1,216 "match". By the third time it is noise.

**fix:** keep the penguin lesson only where the statement has two parts or all/only/never. Otherwise use the lesson below.

## Proposal for content subjects: "Use your clue"
It uses only the child's own prompt, options and hint. The `why` text stays hidden until after the answer.

1. "What is this about? Find the big word." / "Waaroor gaan dit? Soek die groot woord."
2. "Here is your clue." + the hint / "Hier is jou leidraad." + the hint
3. By format:
   - True/false: "Does the clue fit the sentence, or go against it?" / "Pas die leidraad by die sin, of stry dit daarmee?"
   - Choose-all: "Hold the clue next to one answer. Yes or no? Then the next." / "Hou die leidraad by een antwoord. Ja of nee? Dan die volgende."
   - Match: "Which one does the clue help with first?" / "By watter een help die leidraad eerste?"
4. "Not sure? That is fine. Choose, then read why. That is how you learn it." / "Nie seker nie? Dis reg so. Kies, en lees dan hoekom. So leer jy dit."

- With a passage, step 2 becomes "Look back at the text" / "Kyk weer in die teks".
- Never mark an option in this lesson.
- 228 true/false hints are three words or fewer ("Try copper."): improve those hints first.
- Hints that nearly give the answer ("One is made from milk") must stay as written: **teacher-review**.

## MEDIUM

**M1. `kinds.ts:140–192`: not "find one sentence".** Exclude these. **fix + test**
- Weather tables ("Which town will be the hottest/coldest?")
- "What is the moral / sedeles?"
- "What is the story about?"
- read-true: "main character" and "same number … as"

**M2. gap-when.** **fix**
- "Gister het Pa die koerant ___" (8 questions) needs *ge-*, but the lesson chooses het/sal/gaan. Return null where het/sal is already in the sentence, or add a lesson: "Het is al daar. Nou kort die doenwoord ge-: geklim."
- is/was/were also needs one or many ("Mom ___ cooking", "They ___ watching"). Return null where two options share the same time.

**M3. Sounds.** **fix**
- `lessons-af.ts:256`: "begin met f" (7 questions) can be told "Ons skryf v". Add `&& letters(q) !== "f"`.
- `lessons-en.ts:546`: exclude "er" (tiger); it is not "two sounds, one after the other".
- `choose.ts` `givesAway`: for "die oe-klank" the last word read is "klank", so the child's own sound is taught (2 questions). Use `soundOf(q)`.

**M4. order-events: 204 language questions, mostly stories, and 31 "oldest to newest" get "what needs nothing before it?".** Cause does not date a telegram or K2. **fix**: null, or two short lessons.
- Story: "Go back to the text. Find each card. Which comes first?" / "Gaan terug na die teks. Soek elke kaart. Watter een kom eerste?"
- Dates: "Look for years first. No years? Ask: what did people have then?" / "Soek eers jaartalle. Geen jaartalle nie? Vra: wat het mense toe gehad?"

**M5. Language choose-all (561) and match (327) get "Which ones can fly?" or animal homes.** Asked "Which two have eu?", a child learns nothing about eu. `kinds.ts:210–213`: null for language subjects, or route to the sound, rhyme or plural lesson. **fix**

**M6. gap-word (1,525) relies on silly wrong words.** Real questions fail on vocabulary ("compassionate / strange"). Change the ending of the second way. **fix**
- `lessons-en.ts:50`: "Now you. Which word in the sentence gives a clue? Use it."
- `lessons-af.ts:47`: "Nou jy. Watter woord in die sin gee 'n leidraad? Gebruik dit."

## LOW
- `lessons-en.ts:1256`: "so it burns" is muddled. Use "It burns to ash. It does not turn runny." `lessons-af.ts:1128`: "Dit brand tot as. Dit word nie vloeibaar nie." **fix**
- Add one true example each for Grade 1–3 read-true and for true-false. **fix**
- Opposites with un-/dis- (kind/unkind) are not taught. **open-question**

## Five gaps with the most benefit (still hint only)
1. **Content choose-one, Grades 4–7** (3,833; most in NST, NS, SSG, LS, SSH): "Use your clue".
2. **Grammar, idioms and spelling, Grades 4–7, HL and FAL** (about 1,860): one lesson each for tense, word class, idiom and direct/indirect speech.
3. **Language choose-one, Grades 1–3** (2,185): spelling, word meaning, plurals. Hints are thin ("Which one looks right?").
4. **Reading, Grades 4–7** (1,094): message, character, word in context, text features.
5. **Grades 1–3 missing words without a lesson** (892) **and word-meaning true/false** (820): many hints only say "Read the sentence" or "Think about what the words mean".

**Order I suggest:** H1, H2 and M1–M5 (mostly narrowing), then "Use your clue". Coverage will fall below 50%. That is right: a wrong lesson is worse than none.

## Not checked / limits
- Whether it helps children: INSUFFICIENT EVIDENCE.
- Afrikaans idiom needs a first-language speaker.
- Text-match and keyword counts are approximate.
- I did not run the app or the test suite.