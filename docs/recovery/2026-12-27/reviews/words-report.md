# Word lessons ("Show me how" outside maths): report

**Agent:** learning-designer. **Branch:** `help-words` in `/home/user/wt-words`, commits `2b460da` and `bb4ca47` on top of `881a952`. Not pushed.
**Status:** DRAFT, AI-checked only. No teacher, first-language speaker or child has seen it.

**Memory request:** I committed first, then stopped my dev server (process 10776, 3.6 GB). Later picture runs used the 1200 MB cap, and the server was stopped after each one. My databases, `.next` and `.env` are removed. No server of mine is running.

## What a child now experiences
- **Before answering:** the child opens the Hint, and "Show me how" / "Wys my hoe" appears under it.
- **After a first mistake:** "Show me how" sits in the "Have another look" panel. If the child already opened the hint, that sentence is not repeated.
- **In the lesson:** Wraggies thinks aloud about a different example in 3-6 short steps. The child does one of three things:
  - tries words in the gap;
  - taps the sentence that helps;
  - puts cards in order.
- **Every tap gets a reason.** There is no score, nothing tapped is stored, and "Next" never locks.
- **Second way:** most kinds have one that differs in strategy. Examples: cover the words and think of your own; a time line; take the thing away and see what goes wrong. These kinds have only one way: sound-last, sound-in, one-or-many (EN), read-true, choose-all in Grades 1-3, and matching.
- **Language:** the lesson is in the question's language and the buttons are in the child's app language.

## Design answers
- **Must understand:** how to attack this kind of task, not this one answer.
- **Likely misunderstandings the examples target:**
  - the first word that matches is the answer;
  - something true is therefore the reason;
  - one "yes" ends a choose-all;
  - words that start alike rhyme.
- **Bands:** Grades 1-3 get at most 4 steps per way and up to 18 words a bubble. Grades 4-7 get up to 6 steps and 22 words. The limits are tested, but some bubbles are longer than the brief's 6-14 words.
- **Independent check:** none is new. The existing follow-up question is recorded as help, so only a later unaided question shows independence.
- **CAPS:** the lessons make no CAPS claim and cite no page.

## Coverage (question × language; a lesson fits and does not give the answer away)
**14,709 of 29,150 (50%):** English 7,204 of 14,208, Afrikaans 7,505 of 14,942. The rest keep only the hint.

| Subject | G1 | G2 | G3 | G4 | G5 | G6 | G7 |
|---|---|---|---|---|---|---|---|
| English HL | 306/488 | 265/576 | 176/576 | 84/264 | 47/264 | 57/264 | 57/289 |
| English FAL | 524/856 | 522/872 | 597/1160 | 79/264 | 75/264 | 54/264 | 46/288 |
| Afrikaans HT | 489/960 | 504/968 | 173/690 | 74/264 | 41/264 | 61/256 | 43/280 |
| Afrikaans EAT | 403/733 | 494/776 | 642/1160 | 70/264 | 66/264 | 62/264 | 46/280 |
| Life Skills (EN / AF) | 209 / 209 of 448 | 210 / 210 of 384 | 212 / 213 of 360 | 192 / 192 of 312 | 145 / 146 of 272 | 166 / 166 of 280 | - |
| NS&T (EN / AF) | - | - | - | 285 / 285 of 480 | 349 / 351 of 592 | 350 / 353 of 624 | - |
| Geography (EN / AF) | - | - | - | 150 / 150 of 248 | 110 / 111 of 208 | 113 / 116 of 216 | 149 / 150 of 240 |
| History (EN / AF) | - | - | - | 88 / 97 of 152 | 142 / 143 of 216 | 136 / 136 of 224 | 132 / 132 of 224 |

Grade 7 only (EN / AF): NS 611 / 609 of 1032; EMS 157 / 159 of 256; Technology 164 / 164 of 255; LO 38 / 38 of 64; Dance 51 / 51 of 96; Drama 71 / 71 of 136; Music 37 / 37 of 96; Visual Arts 48 / 48 of 104.

**Read the 50% with care.** 6,322 of the 14,709 are true/false (3,648) and choose-all (2,674). Those lessons teach a general way of testing a statement. They cannot supply a missing fact.

## Recogniser accuracy (hand-read by me, not by a second reader)
Sample 1 was 12 per kind, 252 in all. Sample 2 was fresh, for the kinds I had tightened. I fixed each clear miss and added a test for most of them.

| Kind | Sample 1 | Later sample |
|---|---|---|
| missing word | 12/12 | 24/25 (a choice of spellings) |
| one or many (EN) | 10/12 (pie, tie) | 15/15 |
| find it in the text | 11/12 | 18/20, then 19/20 |
| why / how someone feels | 11/12 | 20/20 |
| true or false about a text | 11/12 | 19/20 |
| order of events | 9/12 (sol-fa, food chain, song) | 20/20 |
| sentence order | 11/12 (ends with "?") | not re-sampled |
| the other 14 kinds | 12/12 each | not re-sampled |

- **Small samples:** 12 out of 12 can still hide a real error rate.
- **Later miss:** the pictures showed "What is the email mainly about?" getting the find-it lesson. Fixed and tested, but not re-sampled.

## Verdicts
| Check | Result |
|---|---|
| Unit tests (`src/practice`, `src/learning`, `src/i18n`) | PASS, 3,052 |
| Database tests, new | PASS, 6: own child only; first answer supported; help step recorded; none in no-hint rounds; none with drafts off; Afrikaans subject gets Afrikaans |
| Browser test `e2e/word-lesson.spec.ts` | PASS on my dev server at port 3133, **not** on the production build at port 3102 it is written for |
| tsc; eslint and prettier on changed files | PASS |
| Content version `2d31c570…`; 51 frozen files; no seed file changed | PASS |
| No scrolling at 390x664 | PASS for the 40 grade-and-kind walks I made. Not every example was opened |
| Teaching quality, Afrikaans | HUMAN REVIEW REQUIRED |
| Whether it helps children | INSUFFICIENT EVIDENCE |

I did not run full `npm run ci`, `next build` or the existing browser tests.

## Findings
1. **Few-choice questions** ("is/are", "het/sal"): the lesson's rule names the word the child needs, for example "het is for what is over". **teacher-review**
2. **Afrikaans** wording and sound descriptions, such as v said as "fff". **teacher-review**
3. **Choose-all or matching in language subjects** (rhymes, plurals) gets the general method, not the sound or plural lesson. **open-question**
4. **No lesson yet** for general-knowledge choose-one, Grade 4-7 grammar, spelling, and language true/false without a text. **open-question**
5. **Run the browser test** against the production build. **test**
6. **Lesson on the new question after a second mistake:** the code offers it behind the hint, but I did not open one there. **test**

## Phone app, later
- An endpoint calling `openWordLesson` with the same child scoping, plus the "lesson offered" flag on questions and help replies.
- The three tap activities, a reply that is read aloud, and the second way.
- The recording stays on the server.

## Mistakes I made
- My first rule gave "pie → pies" the "add es" lesson.
- My first layout scrolled by up to 34px, and "tamatie" broke across two lines.
- My first browser test expected a lesson where there is rightly none.
- I let the dev server grow to 3.6 GB.

## Files
- **Pictures:** `/tmp/claude-0/-home-user-Learners/4ceb8e36-1c19-5c54-878d-a2a88984774a/scratchpad/night3/words/`. Start with `sheet-after-a-mistake.png`, `sheet-en-g2-missing-word.png`, `sheet-af-g2-missing-word-sounds-order.png` and `sheet-en-g5-why.png`. `sheet-af-g2-other-kinds.png` predates the word-break fix. Single screens are in `en2`, `en5` and `af2`; full counts are in `cov.txt`.
- **Code:** `/home/user/wt-words/src/practice/words/`, `/home/user/wt-words/src/components/kids/WordTutor.tsx` and `WordAct.tsx`, with small edits in `/home/user/wt-words/src/app/kids/practice/`.
- **Counts and samples:** `/home/user/wt-words/scripts/review/word-lesson-coverage.ts`.

**Next reviewers:** language-accessibility (Afrikaans and FAL wording) first, then subject-specialist (kinds and examples).
