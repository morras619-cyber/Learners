**Agent:** Subject Specialist (not a qualified teacher). **Task:** re-review of the word lessons, `help-words-2` at 348c5b0.
  **Inputs read:** the standards, the earlier review, every EN/AF lesson, `kinds.ts`, `choose.ts`, `clue.ts`, `WordAct.tsx`, and pictures s2, s3 and s5.
  **Method:** own sample, seed 90417, read by hand, plus counts over the whole bank. Working tree clean. **AI-checked only.**
  
  Files are in `/home/user/wt-help/src/practice/words/`.
  
  ## 1. Earlier findings
  - **Fixed:** H1, H2, M1, M3, M4, M5, M6.
  - **H3 partly fixed:** single facts moved to "Use your clue", which does not solve the problem (section 3).
  - **M2 fixed in AF only:** "Next week we will ___" still opens gap-when in English (2 questions).
  
  ## 2. Wrong-lesson counts and verdicts
  
  | Kind | EN | AF | Verdict |
  |---|---|---|---|
  | gap-word | 1/15 | 0/15 | PASS |
  | gap-who (all) | 0/30 | – | PASS |
  | gap-when (all) | 2/31 | 0/41 | EN PASS after N5; **AF FAIL (N1)** |
  | gap-many (all) | 1/42 (mango) | – | PASS |
  | same-letters, sound-first, rhyme, make-word, opposite | 0/15 each | 0/15 each | PASS |
  | sentence-order | 0/15 | 0/15 | PASS |
  | syllables | 0/6 (all) | 0/15 | PASS |
  | sound-in | – | 0/15 | PASS |
  | sound-last | 2/15 | 3/15 | FAIL (N4) |
  | read-find | 0/9 | 0/9 | PASS |
  | read-why | 2/9 | 1/9 | PASS |
  | read-true | 2/9 | 0/8 | PASS |
  | true-parts (all) | 0/11 | 2/14 | PASS after N6 |
  | true-all | about 17/71 (all) | similar | **FAIL (N2)** |
  | order-events | 1/10 | 0/10 | PASS |
  | order-story | 0/10 | 0/10 | PASS |
  | order-dates (all) | about 3/25 | about 3/25 | PASS |
  | why | 0/10 | 0/10 | PASS |
  | word-class (all) | 5/19 | 4/20 | **FAIL (N3)** |
  | tense, speech (all) | 0/17 | 0/32 | PASS after N7 |
  | plural-y, plural-af (all) | 0/5 | 0/6 | PASS after N7 |
  | clue | see section 3 | see section 3 | **FAIL as built** |
  
  All Afrikaans also stays **HUMAN REVIEW REQUIRED** (first-language speaker).
  
  ## New findings
  
  **N1 HIGH: English words in Afrikaans lessons.** `lessons-af.ts:94, 101, 103, 129, 135, 136` say "The word 'ons' sê wie dit doen". This can reach all 41 AF gap-when questions.
  - **fix:** replace "The word" with "Die woord" on all six lines.
  - **test:** no AF lesson text contains "The word".
  
  **N2 HIGH: "only / net" gets the "all" lesson and points to the wrong answer.**
  - About 24 questions, all false, for example "Only insects can be pollinators."
  - The lesson says to test members of the group, and that outsiders "do not count". Every insect fits, so the child concludes "it can be true". The proof is the outsider, a sunbird.
  - "Net soos 'n motor…" and "…even if they have never…" also match wrongly.
  - **fix:** in `kinds.ts`, `ALL_NEVER = /^(all|every|alle|elke)\b|\b(always|altyd)\b/i`. **test.**
  
  **N3 HIGH: word-class accepts wrong options.**
  - "Konkrete selfstandige naamwoord" (2 AF): the lesson counts an idea as a noun, so "liefde" passes. **fix:** add `concrete|konkrete` to `NARROWER`. **test.**
  - Adverb of time, manner or frequency: "how, when or where?" also accepts the other adverbs offered (beautifully/Yesterday), in 5 EN and 2 AF questions. **fix** the `yours` text:
    - `lessons-en.ts`: "Now you. Does your question want how, when or where? Ask the verb only that."
    - `lessons-af.ts:1611`: "Nou jy. Vra jou vraag hoe, wanneer of waar? Vra net dít vir die werkwoord."
  - Lists without a sentence have no verb or noun to find. **fix:** return null.
  
  **N4 MEDIUM: sound-last.**
  - Afrikaans final d sounds like t. Listening cannot separate "punt/pond" or "tent/hond" (AFRFAL-G3-T1-05-08-Q1, Q2), and "hand" sounds like "-nt". **fix:** null for AF nd, nt and rd. The wording of Q1 itself: **teacher-review**.
  - "Ends with y" (shy, try): the last sound is not a y sound. **fix:** null for EN y.
  
  **N5 MEDIUM: gap-when.** **fix:** return null when an English prompt already has "will".
  
  **N6 LOW: true-parts AF.** LS-G4-T4-01-06-Q3 and CADRAMA-G7-T1-01-05-Q8 cannot be cut in two. **fix:** null.
  
  **N7: grammar and plural rules**
  - **MEDIUM**, `lessons-af.ts:1752`: the board shows the wrong spelling "boo-te", which the next step rejects. **fix:** `"boot: bo-te  (lank)"`.
  - **MEDIUM**, `:1768`: "Lank: een letter" can mean any letter. **fix:** "Nou jy. Klap jou woord. Lank: dikwels een klinker. Kort: dikwels twee dieselfde medeklinkers."
  - **LOW**, EN past tense: "The verb itself must change" is false for put, cut and read. **fix:** "Past tense: it is over. Most verbs change." This lesson reaches 0 questions now.
  - **LOW**, EN noun test: "the old" also passes "can I put 'the' before it?". **fix:** "A noun names a person, place, thing or idea. Ask: does this word name something?" The AF "die" test has the same fault: "Vra: noem hierdie woord iets?"
  - **LOW**, EN indirect speech: "one step back" does not say how. **fix:** add to the board "like → [liked]" and "will → [would]".
  - **LOW**, `addsEs`: "mangoes" has no extra beat. **fix:** exclude words ending in -o.
  - **LOW**, `lessons-af.ts:1738`: "Sien 'n spraakborrel" is odd Afrikaans. **fix:** "Stel jou 'n spraakborrel voor."
  
  The other grammar rules I read are sound for the questions they serve.
  
  ## 3. "Use your clue" (8,621 questions)
  **As built it is mostly padding.**
  - **Step 1** repeats the question. "Find the most important word" does not say how.
  - **Step 3** is one bubble on an empty screen.
  - **Second way, step 2** says "look at the answers", but none are shown.
  - **What the child gains:** only the one-answer-at-a-time check. That helps when the hint states something to test ("Needs are things people cannot live without"): 16 of 28 non-true/false EN questions I read. With "Where is a magnet's pull strongest?" the child gains nothing.
  - **What it costs:** opening it still marks the answer as supported.
  
  The dividing line is format and hint type, not subject:
  
  | Group | Decision |
  |---|---|
  | True/false (3,084) | **Withhold.** "Does the clue fit the sentence?" is the question again. It can also mislead: a clue on the same topic "fits" a false sentence. |
  | Choose-all, choose-one, best explanation, word bank | **Keep with changes, only where the hint states a fact or rule** (about 2,430 of 4,881, rough keyword count). Otherwise withhold until the hint is better. |
  | Match (656) | **Keep with changes.** It stops after one pair. |
  
  Share of non-true/false questions with a stating hint:
  - CA 57%, SSH 54%, NST 53%, EMS 50%, NS 49%, SSG 48%, TECH 48%
  - LS 40% and LO 38%: weakest
  
  **Exact changes in `clue.ts`** (**fix + test**)
  1. Delete the `about` step and the separate `end` step.
  2. Leave out questions that ask which is NOT / nie.
  3. `each`: "What does the clue tell you to look for? Do you see it in this answer?" / "Wat sê die leidraad moet jy soek? Sien jy dit in hierdie antwoord?"
  4. `keep` and `aside`, the same words: "Which words in the clue helped you decide? Now the next one." / "Watter woorde in die leidraad het jou gehelp? Kyk nou na die volgende een."
  5. `many`: "Compare two of them. What is different? Which one fits the clue better?" / "Vergelyk twee van hulle. Wat is anders? Watter een pas beter by die leidraad?"
  6. `pair`: "Take that pair away. Fewer partners are left. Which one is easiest now?" / "Haal daardie paar weg. Nou is daar minder oor. Watter een is nou die maklikste?"
  7. Second way, one screen: "Another way: cover the answers. Use the clue to say your own answer. Then find the closest one." / "Nog 'n manier: maak die antwoorde toe. Gebruik die leidraad en sê jou eie antwoord. Soek dan die naaste een."
  
  I saw no answer revealed in the clue lessons I read.
  
  ## Not checked / limits
  - Whether any lesson helps real children: **INSUFFICIENT EVIDENCE**.
  - I did not run the app or the test suite.
  - Hint-type counts are by keyword, so approximate.
