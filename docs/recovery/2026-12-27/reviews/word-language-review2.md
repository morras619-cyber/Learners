**Agent:** Language and Accessibility Specialist
  **Task:** re-review of word lessons, 826932a + 348c5b0 against dbd0dfb
  **Method:** AI-checked. I read all EN and AF lesson text and clue.ts, ran one read-only script listing which bank questions get which lesson, and viewed s2, s3, s6 and s9. No files changed.
  
  ## Verdicts
  | Part | Verdict |
  |---|---|
  | English | PASS WITH CHANGES |
  | Afrikaans | **FAIL** until 1 is fixed. Errors found. HUMAN REVIEW REQUIRED |
  | `do-it.ts`, `how-to-af.ts` | Earlier findings fixed. Afrikaans HUMAN REVIEW REQUIRED |
  
  **Earlier HIGH and MEDIUM, word lessons:** fixed or removed, except:
  - HIGH 4 is only partly fixed (see 6).
  - HIGH 5 has a new error (see 1).
  - MEDIUM 21 has one leftover (see 7).
  
  `how-to-2-af.ts` is unchanged, so earlier HIGH 8 (line 177, "Sê eers die ene… Sê dan tien") and its MEDIUMs are still open.
  
  Grammar terms (selfstandige naamwoord, indirekte rede, verlede tyd) look right. "Spraakborrel" is in the Grade 7 Afrikaans ATPs. Every replacement below is a **fix** unless marked otherwise.
  
  AF = `src/practice/words/lessons-af.ts`, EN = `lessons-en.ts`, CL = `clue.ts`.
  
  ## HIGH
  1. **AF:94, 101, 103, 129, 135, 136**: English inside Afrikaans, "The word 'ons' sê wie dit doen."
     - Replace `The word` with `Die woord` in all six.
     - **Test:** no `\bThe\b` in AF lesson text.
  
  ## MEDIUM
  2. **CL true/false step**: "The clue is a question. Answer it in your head first. Does the clue fit the sentence?" A question cannot "fit". This hits 548 EN and 520 AF questions, plus "Think about whether…" hints. For true/false, drop `sayClue` and use:
     - `sentence`: "Think about the clue. Can the sentence be right?" / "Dink aan die leidraad. Kan die sin reg wees?"
     - `agree`: "You say it can be right. Now read the sentence once more, slowly." / "Jy sê dit kan reg wees. Lees die sin nog een keer, stadig."
     - `against`: "You say it cannot be right. Which word is the problem?" / "Jy sê dit kan nie reg wees nie. Watter woord is die probleem?"
  3. **CL `look`**: "Now look at the answers…" shows an empty screen (s2, last column).
     - "When you go back, look at the answers. Which one is closest to yours?"
     - "Kyk na die antwoorde wanneer jy teruggaan. Watter een is die naaste aan joune?"
  4. **EN:1256, 1257; AF:1121, 1122** (true-all): "enough" for what? "Regtes" does not mean "real ones".
     - "The word 'all' means every one. One that does not fit makes it false." / "Die woord 'alle' beteken elkeen. Een wat nie pas nie, maak die sin onwaar."
     - "Test some examples. Tap each one." / "Toets 'n paar voorbeelde. Tik op elkeen."
  5. **`kinds.ts` ALL_NEVER**: the "all" lesson goes to sentences it does not explain.
     - "Net soos 'n motor petrol nodig het…" (NST-G5-T3-02-04-Q7; "net soos" = "just like").
     - "even if they have never…" (LS-G5-T1-01-05-Q6).
     - "vir altyd beskadig" (NST-G4-T3-04-05-Q1).
     - "Only/Net…" sentences: the test runs the other way round ("Only men can be engineers").
     - Exclude these. **Test.**
  6. **Unquoted words read as broken sentences.**
     - EN:221 → "'We climb' is for now, or for every day. Yesterday is over."
     - EN:223 → "'Will climb' still has to happen. Yesterday is over."
     - EN:255 → "'Washed' is over. Tomorrow must still come."
     - EN:894 → "'Dad' is here, but 'helps' is not. Read on."
     - AF:742 "Hond is hier, maar speel nie" reads "dog is here but doesn't play" → "Die woord 'hond' is hier, maar 'speel' nie. Lees verder." Same pattern at AF:744, 759.
  7. **AF:1380** "Niks hoef voor dit te gebeur nie." → "Niks hoef eers te gebeur nie."
  8. **AF:1294** "'n Teks kan laat vertel wat vroeg gebeur het" reads as "can have told". → "'n Teks kan later vertel wat eerste gebeur het. Kyk dus na die tydwoorde."
  9. **AF:1752, 1759** (plural-af, Grade 3): the board teaches "boo-te", then the reply calls it wrong.
     - 1751-1753: "Sê die woord stadig. Is die klank lank of kort?", board "b[oo]t: lank", "p[o]t: kort".
     - 1759: "Klap: bo-te. Hier is een o te veel."
  10. **AF:1579, 1580, 1590**: "naamwoord" alone is unclear beside "byvoeglike naamwoord". → "selfstandige naamwoord" each time.
  11. **EN:1436; AF:1309**: unclear what to tap.
      - "No years? Which one did people use first? Tap it."
      - "Geen jaartalle nie? Wat het mense eerste gebruik? Tik daarop."
  12. **EN:1832** "Then move the verb one step back." → "Then change the verb: 'am' becomes 'was'."
  
  ## LOW
  13. **EN:1749** "Underline the verb": not possible on screen. → "Find the verb".
  14. **EN:1773, 1775**: "it must still happen" / "Must it still come?" → "it has not happened yet" / "Is it still to come?"
  15. **CL `none`** → "You kept none. That is fine. Which one fits the question best?" / "Jy het niks gehou nie. Dis reg so. Watter een pas die beste by die vraag?"
  16. **CL `start`** → "Start there. Which one goes with it?" / "Begin daar. Watter een pas daarby?"
  17. **AF:1525** "Werk die sin nog?" → "Is dit nog 'n goeie sin?"
  18. **AF:1738** "Sien 'n spraakborrel." → "Dink aan 'n spraakborrel."
  19. **AF:1708** "speel dit" → "speel dit uit".
  20. **AF:1278** "sit dit eerste" → "wys dat dit eerste gebeur het".
  
  ## Reading level
  - **Grades 1-3:** new bubbles reach about 16 words, above the flexible six-word guide. The clue lesson is all reading; a weak reader gets only option pictures, where they exist. **Teacher-review.**
  - **Grades 4-7:** suitable length and tone.
  
  ## Not checked
  Contrast, a real screen reader, and touch-target sizes. CAPS grade placement of the grammar was not compared with the documents. Nothing here is approved.
  
