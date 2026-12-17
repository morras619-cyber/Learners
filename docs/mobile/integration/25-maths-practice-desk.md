# Maths practice desk

The mobile Practice Centre offers a chalkboard beside the learner’s chosen mascot, a highlighter and guided clues in English and Afrikaans. These tools apply to assisted Maths practice across Grades 1–7, Terms 1–4, including rounds reopened through **Carry on**.

## Try a question

1. Open Mathematics in the Practice Centre and start an assisted round. For a question about two bottles holding 29 ℓ each, tap **Highlight / Merk**, then tap **2** and **29** in the question. Each occurrence can be marked separately. Tap again to remove a mark. The bin beside Highlight clears learner marks.
2. Tap the board. Type `2 × 29`, start a new line and enter `= 58`. The working appears in white chalk. The keypad includes fractions via `/` and a decimal point in English or comma in Afrikaans. **ABC** opens the phone keyboard for notes. **123** restores the keypad.
3. Use Erase, Undo or Clear board to edit. **Done / Klaar** returns to the question with the working still on the board. Choose or type an answer separately and tap **Check answer**. The board never calculates, fills in or submits an answer.
4. When available, try **Show me how / Wys my hoe**. A worked example has its own board. Return via **My turn** to see the original question with guided clues. A released hint or guided retry can also trigger clues. The usual limits on help still apply.

Yellow shows the learner’s marks. Mint shading and an underline show guided clues. A learner’s yellow mark keeps the underline if both apply. Clearing personal marks leaves the guidance visible.

## How guidance works

`mobile/practiceDesk.cjs` splits the displayed prompt into selectable parts. It keeps decimal commas, fractions and times together. After help, it marks quantities and familiar relationship words such as “each” and “altogether” or “elk” and “altesaam”. It can also match words in a released hint and fall back to instruction words. It never reads the answer key. These rules can mark an irrelevant number or miss an unfamiliar clue. They need teacher review on multi-step questions.

`mobile/PracticeDesk.js` holds up to 360 characters and 50 undo steps in memory. Closing the editor keeps the working for that question. A new question, a retry that remounts the question, or leaving the round clears working and personal marks. They are never sent to the server or saved to device storage. Existing hint indices in SecureStore and server tracking for examples remain in place. Scoring is unchanged.

## Where the desk appears

- `LiveLearningCentre.js` supplies the selected subject code. `OpenPractice.js` forwards the resumed topic’s subject code from Carry on.
- `LivePractice.js` checks the returned topic and the entry subject through `allowsPracticeTools`. At least one code must be present and every supplied code must be `MATH`. A missing or conflicting identity keeps the desk hidden. Titles, language and question format never determine the subject.
- `allowsPracticeHelp` requires explicit `noHints: false`, a practice or omitted kind, and a round, quick, puzzle or omitted activity. Other subjects retain their existing permitted hints, examples and reading layouts without the Maths desk.
- Independent work, memory and mastery checks, diagnostics and exams receive no desk. The separate checkup flow and Exam Centre are unchanged. The offline Grade 6 fractions sample is separate from live curriculum coverage.

## Verification

Run `npm test` from `mobile/`. The desk tests check the subject and assistance rules, clue matching, working history and answer separation. They also check supported question formats in each term of the seven Maths template files under `data/curriculum/`.

| Grade | Term 1 | Term 2 | Term 3 | Term 4 |
| ----: | -----: | -----: | -----: | -----: |
|     1 |     52 |     72 |     61 |     63 |
|     2 |     58 |     57 |     58 |     61 |
|     3 |     55 |     73 |     55 |     66 |
|     4 |     27 |     19 |     15 |     15 |
|     5 |     21 |     22 |     18 |     12 |
|     6 |     28 |     30 |     19 |     25 |
|     7 |     28 |     16 |     13 |     15 |

These 1,054 template records cover 28 grade and term combinations at the time of the change. Live availability depends on the server and content approvals.

Browser simulation with sample responses covered board entry, undo, highlights, worked examples, an English language hint and a no-help session. Layout checks ranged from 320 × 568 to tablet and landscape sizes. Both native bundles exported successfully.

Before release, repeat the walkthrough on a physical iPhone and Android phone in both languages. Check keyboard dismissal, long prompts, a resumed Maths round, a resumed language round and a no-help assessment. Confirm that only the selected answer is marked and that a new question starts with a clean board.
