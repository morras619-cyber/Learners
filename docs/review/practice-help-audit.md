# Practice help: what a child reads, and whether it teaches

Status: 26 December 2026. Written by the learning designer after the founder's rejection of the
practice help on 25 December ("not teaching advice"). **AI-checked only.** No teacher and no child has
judged it. Counts come from `scripts/review/practice-help-inventory.ts`; run it again after any change.

**In one line:** the founder is right. In Grades 1 to 3, where most maths questions are, about 6 in 10
maths questions have help that says what to find but not how. Of the hand-written hints, about 1 in 5
gives a way to work; most only point somewhere.

Six drafts of better help are ready to look at (section 6). **Nothing else has been changed.**

## 1. Where a child meets help

| Route                                       | What the child sees today                                                                     | Where it comes from                                                                            |
| ------------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Maths, "Show me how", before answering      | A similar question, worked in steps                                                           | `tutorExample` in `src/practice/session.ts`; steps in `src/practice/maths/*.ts` and `tutor.ts` |
| Maths, after a first wrong answer           | "Not quite", the same button, the same kind of steps, then the same question again            | The same                                                                                       |
| Maths, after a second wrong answer          | The answer, one sentence, and the steps for the child's **own** question; then a new question | `workedStep` and `explain`                                                                     |
| Other subjects, "Hint", before answering    | One sentence                                                                                  | `hint` in `data/questions`                                                                     |
| Other subjects, after a first wrong answer  | **The same sentence again**, then the same question                                           | The same                                                                                       |
| Other subjects, after a second wrong answer | The answer and one sentence of explanation; then a new question                               | `why` in `data/questions`                                                                      |
| Memory and mastery challenges               | No help, on purpose                                                                           | Unchanged                                                                                      |

Help before or between answers counts as **supported**, never as proof that the child can do it alone.
The files `src/i18n/reason-*.ts` only ask a child "How did you choose your answer?" in check-ups. They
hold no help.

## 2. How the help was sorted

| Class                      | Means                                                                                 | Example                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **Teaches how**            | Something to do, a test to use, or a rule with its meaning                            | "Say the name of each picture. Listen to the first sound."                            |
| **Points only**            | A fact, a question back, or a place to look. It can help, but it gives no way to work | "Think about where people get on trains."                                             |
| **Says only what to find** | The question again in other words                                                     | "Find the smallest number first." "Read the sentence. Which word makes sense?"        |
| **Gives the answer**       | The help is the answer, or contains it                                                | "19 is 'nineteen'." "Va-kan-sie: begin met v ..."                                     |
| **Encouragement only**     | "You can do it"                                                                       | None found                                                                            |
| **None**                   | No help                                                                               | None found, except written answers on paper (716), which have a marking guide instead |

"Points only" was added to the five classes asked for. Putting those hints under "circular" would have
been unfair to them, and under "teaches how" would have been too kind.

**Maths (99 question kinds):** sorted by hand, by reading the real steps of every kind. This is one
reader's judgement and has no measured error rate. A second reader must repeat it.

**Hand-written questions (21 631 questions, 29 150 hints):** too many to read, so rules in the script
sort them. To measure the rules, two random samples were read by hand:

- 80 hints were used to improve the rules (9 still sorted wrongly);
- **64 fresh hints, not used for the rules: 7 sorted wrongly, 11%.** Four were better than the rules
  said (a real rule or way, sorted as "points only"); three were worse. So "teaches how" is probably a
  little higher than shown. With a sample of 64, the true error could be anywhere from about 5% to 21%.

## 3. Maths: counts

One line is one link between a CAPS or ATP objective and a question kind. A child meets a kind more
often when it has more links. English and Afrikaans have the same steps for every link (checked by
code), so one table holds for both languages.

| Grade   | Teaches how | Says only what | Gives the answer | All       | Weak help |
| ------- | ----------- | -------------- | ---------------- | --------- | --------- |
| 1       | 72          | 154            | 22               | 248       | 71%       |
| 2       | 84          | 124            | 26               | 234       | 64%       |
| 3       | 112         | 118            | 19               | 249       | 55%       |
| 4       | 51          | 23             | 2                | 76        | 33%       |
| 5       | 40          | 28             | 5                | 73        | 45%       |
| 6       | 57          | 40             | 5                | 102       | 44%       |
| 7       | 38          | 27             | 7                | 72        | 47%       |
| **All** | **454**     | **514**        | **86**           | **1 054** | **57%**   |

By question kind: 62 teach how, 29 say only what, 8 give the answer. The table shows the help
**before** the drafts in section 6.

## 4. Hand-written questions: counts

| Subject (language)               | Teaches how | Points only | Says only what | Gives the answer | All      |
| -------------------------------- | ----------- | ----------- | -------------- | ---------------- | -------- |
| English First Additional         | 1 475       | 1 230       | 1 248          | 15               | 3 968    |
| English Home Language            | 1 016       | 1 578       | 116            | 11               | 2 721    |
| Afrikaans First Additional       | 1 508       | 1 616       | 608            | 9                | 3 741    |
| Afrikaans Home Language          | 1 051       | 2 368       | 214            | 49               | 3 682    |
| Life Skills (en)                 | 159         | 1 895       | 0              | 2                | 2 056    |
| Life Skills (af)                 | 151         | 1 902       | 0              | 3                | 2 056    |
| NS and Technology 4-6 (en)       | 124         | 1 567       | 0              | 5                | 1 696    |
| NS and Technology 4-6 (af)       | 122         | 1 570       | 0              | 4                | 1 696    |
| Natural Sciences 7 (en)          | 90          | 940         | 0              | 2                | 1 032    |
| Natural Sciences 7 (af)          | 87          | 945         | 0              | 0                | 1 032    |
| Geography (en / af)              | 79 / 87     | 832 / 825   | 0              | 1 / 0            | 912 each |
| History (en / af)                | 52 / 48     | 764 / 768   | 0              | 0                | 816 each |
| EMS (en / af)                    | 40 / 39     | 216 / 217   | 0              | 0                | 256 each |
| Technology 7 (en / af)           | 22 / 20     | 232 / 234   | 0              | 1 / 1            | 255 each |
| Creative Arts, 4 forms (en / af) | 68 / 66     | 364 / 365   | 0              | 0 / 1            | 432 each |
| Life Orientation (en / af)       | 7 / 7       | 57 / 57     | 0              | 0                | 64 each  |

| Grade   | Teaches how (en / af) | Points only (en / af) | Says only what (en / af) | Gives the answer (en / af) |
| ------- | --------------------- | --------------------- | ------------------------ | -------------------------- |
| 1       | 769 / 735             | 738 / 1 185           | 284 / 217                | 1 / 4                      |
| 2       | 669 / 651             | 729 / 1 177           | 431 / 296                | 3 / 4                      |
| 3       | 627 / 768             | 807 / 1 094           | 644 / 299                | 18 / 49                    |
| 4       | 208 / 226             | 1 509 / 1 491         | 0 / 1                    | 3 / 2                      |
| 5       | 200 / 212             | 1 608 / 1 599         | 2 / 1                    | 6 / 4                      |
| 6       | 266 / 233             | 1 604 / 1 625         | 1 / 4                    | 1 / 2                      |
| 7       | 393 / 361             | 2 680 / 2 696         | 2 / 4                    | 5 / 2                      |
| **All** | **3 132 / 3 186**     | **9 675 / 10 867**    | **1 364 / 822**          | **37 / 67**                |

After a mistake, 1 386 of 29 150 explanations (5%) are hardly longer than the right answer itself. This
is a rough count by length.

## 5. Findings

Each has one proposed outcome. IDs are for tracking under #67 and #51.

| ID    | Finding                                                                                                                                                                                                                               | Outcome                                                                                                                    |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| PH-01 | 37 of the 99 maths kinds say only what to find or give the answer. They cover 600 of 1 054 links.                                                                                                                                     | **Fix**: five kinds drafted (section 6); the rest after the founder's feedback                                             |
| PH-02 | Adding and subtracting big numbers: the help for 276 403 − 146 332 says "Start at 276 403 and count back 146 332". No child can do that.                                                                                              | **Fix**: drafted. Columns from Grade 5; the example opens or swaps in the same way as the child's sum                      |
| PH-03 | After the second mistake the child sees the steps for their own question. For most kinds those are still the old, weak steps.                                                                                                         | **Test**: drafted for putting numbers in order only, on the website. **Open question**: do the same for the other kinds?   |
| PH-04 | In all other subjects, the help after a first mistake is the hint the child may already have read. There is no second way.                                                                                                            | **Open question**: needs a small new field and a place on the screen                                                       |
| PH-05 | One sentence, "Read the sentence. Which word makes sense?", is the hint of 930 English questions; "Lees die sin. Watter woord pas?" of 664 Afrikaans ones. It is the task itself.                                                     | **Fix** later: a real way to test a word in a sentence, per kind of word                                                   |
| PH-06 | The same kind of hint sometimes sits on the wrong question: ENGHL-G2-T3-02-11-Q6 ("Kabelo and Tumi \_\_\_ a dog") gets a spelling hint, but the child must choose have or has.                                                        | **Fix** later: a content reviewer reads the shared hints of each objective                                                 |
| PH-07 | About 100 hints contain the answer. The rules miss some: NST-G6-T1-01-01-Q4, "It is a kind of sugar", where only one choice has "sugar" in it.                                                                                        | **Fix**: draft hints in `docs/drafts/practice-hints-nst-draft.md`; then the others                                         |
| PH-08 | In Grades 4 to 7, most hints of the content subjects point only. A hint such as "Four purposes." or "It is pure." does not help a child who is stuck.                                                                                 | **Teacher review**: a teacher reads a sample per subject before rewriting                                                  |
| PH-09 | Small language slips in the maths steps: "1 weeks = 7 days", "A equilateral triangle", "colour 1 parts", "1 year(s)".                                                                                                                 | **Fix** later: these words are in frozen files, so they need their own change                                              |
| PH-10 | On a small phone the Afrikaans "Volgende" button broke into "Volgend / e" on every step.                                                                                                                                              | **Fix**: done in `src/components/kids/Tutor.tsx`                                                                           |
| PH-11 | The phone app shows only the words of a step: no picture, and no second way (`mobile/LivePractice.js`). Words that point at a picture would point at nothing.                                                                         | **Fix**: the phone keeps the steps from before. **Open question**: draw the pictures in the phone app                      |
| PH-12 | Every picture in the tutor was hidden from a screen reader, and each new step was put in a new live region, which is often not read out.                                                                                              | **Fix**: each picture has words now, and the live region stays. **Teacher review**: listen to it with a real screen reader |
| PH-13 | × and ÷ stories with a number above 10 (247 ÷ 19): a small picture shows the meaning, not a method.                                                                                                                                   | **Fix**: those keep the steps from before. **Open question**: which written method, per grade?                             |
| PH-14 | Fractions with different bottom numbers where a whole must be opened (3 1/4 − 1 2/3) have no draft.                                                                                                                                   | **Fix**: those keep the steps from before. **Open question**: write that lesson                                            |
| PH-15 | The app says "units" and the table says U in Grades 1 to 3; the drafts now say "ones" and O. The child's own question still says U.                                                                                                   | **Teacher review**: which word do the schools use, in both languages?                                                      |
| PH-16 | A separate maths review of the drafts (AI) found six serious and thirteen medium points: examples that missed the child's difficulty, counting back over 403 − 398, number lines without pieces, a "?" over a number the child knows. | **Fix** and **Test**: done, see "third round" in `src/practice/how-to/how-to.test.ts`                                      |
| PH-17 | Grade 3 subtraction now starts with jumps; opening a hundred is the second way. The review found opening a hundred in the CAPS notes for Grade 4 only.                                                                                | **Teacher review**: is this the order schools use?                                                                         |
| PH-18 | The jump pictures are not to scale: −40 and −1 are drawn equally long.                                                                                                                                                                | **Teacher review**: is an empty number line fine, or must the big jump be longer?                                          |

### The ten to fix first

Chosen by how often a child meets them, then by how little today's help teaches.

| #   | Kind                                                          | How often                                                     | Why                                                                      | Draft now?                   |
| --- | ------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------- |
| 1   | "Read the sentence. Which word makes sense?" (missing word)   | About 2 100 hints say only this or nearly this, Grades 1 to 3 | The task again, not a way to do it                                       | No                           |
| 2   | Compare two numbers (`compare-symbol`)                        | 98 links, Grades 1-3 and 5-7                                  | Says what the words or signs mean, not how to see which number is bigger | No (same method as draft 1)  |
| 3   | Just before, after, between, more, less (`number-neighbours`) | 76 links, Grades 1-3                                          | "Look at the numbers in order"                                           | **Draft 2**                  |
| 4   | Add and subtract (`add-subtract-within`)                      | 49 links, Grades 1-6                                          | "Count back", even for 146 332                                           | **Draft 3**                  |
| 5   | Put numbers in order (`order-numbers`)                        | 49 links, Grades 1-3, 5, 6                                    | The founder's example                                                    | **Draft 1**                  |
| 6   | Story sums (`word-problem`, `measure-story`)                  | 62 links, Grades 1-6                                          | Names the sum; does not show how the story becomes that sum              | **Draft 5** (`word-problem`) |
| 7   | Missing number (`missing-number`)                             | 34 links, Grades 1-6                                          | "Use the opposite operation": which one, and why?                        | No                           |
| 8   | Break up a number (`expand-number`)                           | 34 links, Grades 1-3, 5, 6                                    | One step, and it is the answer                                           | No                           |
| 9   | Number names (`number-names`)                                 | 26 links, Grades 1-3                                          | One step, and it is the answer                                           | No                           |
| 10  | Read the clock and time passed (`read-clock`, `time-passed`)  | 22 links, Grades 2-6                                          | Says which hand is which; not how to count the minutes                   | No                           |

Fractions (`add-subtract-fractions`, draft 4) has only 5 links but is the hardest step in Grades 5 to 7:
"First make the bottom numbers the same: 12" does not say how, or why.

"How often" is counted from the question bank. There are no real children yet, so nobody knows how often
"Show me how" is really opened.

## 6. The six drafts

Drafts 1 to 5 work on the website, but not in the phone app (PH-11), and **only where draft content may be shown** (the setting
`ALLOW_DRAFT_CONTENT`; it is off for real use). With it off, the help is exactly as before.

| Draft | Kind                                       | First way                                                                                                                                                                                       | Second way ("Show me another way")                        | Band               |
| ----- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------ |
| 1     | Put numbers in order                       | Digits under each other: count them, then compare from the left, place by place                                                                                                                 | Walk along a number line                                  | Intermediate       |
|       | the same, up to 20                         | Count from 0 and listen for the numbers                                                                                                                                                         | A bar for each number                                     | Foundation         |
| 2     | Just before, after, between                | Count, and stop at the number                                                                                                                                                                   | A number line with a gap                                  | Foundation         |
|       | More and less                              | Count on or back; count the jumps, not the start                                                                                                                                                | Tens and ones with sticks                                 | Foundation         |
| 3     | Add and subtract                           | Up to 99 and all of Grade 3: jumps, through the ten. Grade 4: places apart. Grades 5 and 6 from 1 000: columns, with what the digits are worth under them. Close together (403 − 398): count up | Sticks, places apart, or jumps: never the first way again | Both               |
| 4     | Add and subtract fractions                 | Colour the pieces, or cut them until they are the same size                                                                                                                                     | A number line, or count in the bottom numbers             | Intermediate and 7 |
| 5     | Story sums                                 | What do we know? See it as a bar, rows or rounds. Then the sum, and a check                                                                                                                     | Jumps on a number line                                    | Both               |
| 6     | Five Natural Sciences and Technology hints | Words only: `docs/drafts/practice-hints-nst-draft.md`                                                                                                                                           | Something to try or picture                               | Intermediate       |

Every draft uses a fresh, smaller example. The last step goes back to the child's own question and says
how to start, never the answer. Code works out every number.

| Draft | What a child may think now                                  | Independent check after it (a new form, no help)                          |
| ----- | ----------------------------------------------------------- | ------------------------------------------------------------------------- |
| 1     | A 9 in front makes 986 bigger than 4 372                    | Write a 4-digit number that fits between two others                       |
| 2     | The start counts as the first jump                          | "I am on 31. Two jumps back I was on ..."                                 |
| 3     | Always take the small digit from the big one (52 − 38 = 26) | A finished sum with that mistake: is it right? Say why                    |
| 4     | Add the tops and add the bottoms                            | Is 1/2 + 1/4 more or less than 1? How do you know without working it out? |
| 5     | A word such as "more" always means add                      | Make up a story for 15 − 7                                                |

These checks are a design. They are not built. A right answer straight after the help is still not proof of
understanding.

## 7. Limits

- The hand-written counts carry the 11% error above. The maths classes are one reader's judgement.
- The "Creative Arts" row adds up dance, drama, music and visual art.
- Lessons and check-ups (the teaching engine, journeys, Grade 6 fractions ideas) are outside this audit.
- Draft 3 uses four digits in columns and three elsewhere. For a bigger sum the last step says that each place
  works the same way.
- The column method is listed for Grade 5 in CAPS (Intermediate Phase Mathematics) and in the 2026 Grade 5 ATP,
  page 1, and for Grade 6 in the 2023-24 ATP, page 1, according to the maths review. The CAPS specialist must
  confirm the pages.
- About 1 in 20 questions of the five kinds have no draft and keep the steps from before: very small
  numbers in Grade 1 (every example would show the answer), PH-13 and PH-14.
- Draft 4 does not show how to simplify an answer.
- Draft lessons still move on with "Next". Two steps ask the child to decide first, but no answer is taken.
- The methods follow the objective's own wording and number range. A CAPS page for each method still has to
  be added by the CAPS specialist.
- The drafts were never read by a teacher, by a first-language Afrikaans speaker, or by a child.
- Nobody can say yet that the drafts help children learn.

Corrected on 26 December 2026 after two separate AI reviews of the first version. Those reviews are not
a teacher's judgement.

Next: `subject-specialist` checks the maths and the words per grade, `language-accessibility` checks the
Afrikaans and the reading level, and `content-auditor` repeats the hand-sort of the 99 kinds.
