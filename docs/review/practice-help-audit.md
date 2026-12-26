# Practice help: what a child reads, and whether it teaches

Status: 26 December 2026. Written by the learning designer after the founder's rejection of the
practice help on 25 December ("not teaching advice"). **AI-checked only.** No teacher and no child has
judged it. Counts come from `scripts/review/practice-help-inventory.ts`; run it again after any change.

**In one line:** the founder is right. In Grades 1 to 3, where most maths questions are, about 6 in 10
maths questions have help that says what to find but not how. Of the hand-written hints, about 1 in 5
gives a way to work; most only point somewhere.

Drafts of better help are ready to look at (section 6): 21 of the 37 weak maths kinds, times tables, a line
that says why for every maths kind, and five Natural Sciences and Technology hints. **Nothing else has been
changed**, and every draft still waits for a teacher.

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
**before** the drafts in section 6. That is still what a real child would get, because drafts are off for
real use.

How many of the weak links have a draft now (counted from the question files, 26 December 2026):

| Grade   | Weak links | With a draft | Still weak, even with drafts on |
| ------- | ---------- | ------------ | ------------------------------- |
| 1       | 176        | 172          | 4                               |
| 2       | 150        | 144          | 6                               |
| 3       | 137        | 132          | 5                               |
| 4       | 25         | 20           | 5                               |
| 5       | 33         | 26           | 7                               |
| 6       | 45         | 30           | 15                              |
| 7       | 34         | 12           | 22                              |
| **All** | **600**    | **536**      | **64**                          |

"With a draft" means that a lesson exists. It does not mean that the lesson is good: no teacher has read it.
**Grade 7 is still the weakest:** 22 of its 34 weak links have no draft.

The 16 kinds with no draft, most links first: `decimal-calc` 8; `fraction-decimal-percent`, `symmetry`,
`position`, `name-solid` 6 each; `solid-properties`, `name-lines` 5 each; `share-equally`, `shape-pattern` 4
each; `squares-cubes`, `transformation` 3 each; `prime-factors`, `outcomes`, `decimal-compare` 2 each;
`simplify-fraction`, `circle-part` 1 each. The shape kinds need other pictures than the tutor can draw
now, and `decimal-calc` is eight different methods in one kind.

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

| ID    | Finding                                                                                                                                                                                                                               | Outcome                                                                                                                                                                                                                           |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PH-01 | 37 of the 99 maths kinds say only what to find or give the answer. They cover 600 of 1 054 links.                                                                                                                                     | **Fix**: 21 kinds drafted, 536 links (section 6); 16 kinds and 64 links left                                                                                                                                                      |
| PH-02 | Adding and subtracting big numbers: the help for 276 403 − 146 332 says "Start at 276 403 and count back 146 332". No child can do that.                                                                                              | **Fix**: drafted. Columns from Grade 5; the example opens or swaps in the same way as the child's sum                                                                                                                             |
| PH-03 | After the second mistake the child sees the steps for their own question. For most kinds those are still the old, weak steps.                                                                                                         | **Test**: drafted for putting numbers in order only, on the website. **Open question**: do the same for the other kinds?                                                                                                          |
| PH-04 | In all other subjects, the help after a first mistake is the hint the child may already have read. There is no second way.                                                                                                            | **Open question**: needs a small new field and a place on the screen                                                                                                                                                              |
| PH-05 | One sentence, "Read the sentence. Which word makes sense?", is the hint of 930 English questions; "Lees die sin. Watter woord pas?" of 664 Afrikaans ones. It is the task itself.                                                     | **Fix** later: a real way to test a word in a sentence, per kind of word                                                                                                                                                          |
| PH-06 | The same kind of hint sometimes sits on the wrong question: ENGHL-G2-T3-02-11-Q6 ("Kabelo and Tumi \_\_\_ a dog") gets a spelling hint, but the child must choose have or has.                                                        | **Fix** later: a content reviewer reads the shared hints of each objective                                                                                                                                                        |
| PH-07 | About 100 hints contain the answer. The rules miss some: NST-G6-T1-01-01-Q4, "It is a kind of sugar", where only one choice has "sugar" in it.                                                                                        | **Fix**: draft hints in `docs/drafts/practice-hints-nst-draft.md`; then the others                                                                                                                                                |
| PH-08 | In Grades 4 to 7, most hints of the content subjects point only. A hint such as "Four purposes." or "It is pure." does not help a child who is stuck.                                                                                 | **Teacher review**: a teacher reads a sample per subject before rewriting                                                                                                                                                         |
| PH-09 | Small language slips in the maths steps: "1 weeks = 7 days", "A equilateral triangle", "colour 1 parts", "1 year(s)".                                                                                                                 | **Fix** later: these words are in frozen files, so they need their own change                                                                                                                                                     |
| PH-10 | On a small phone the Afrikaans "Volgende" button broke into "Volgend / e" on every step.                                                                                                                                              | **Fix**: done in `src/components/kids/Tutor.tsx`                                                                                                                                                                                  |
| PH-11 | The phone app shows only the words of a step: no picture, and no second way (`mobile/LivePractice.js`). Words that point at a picture would point at nothing.                                                                         | **Fix**: the phone app plays the same hands-on lessons and word lessons as the website (`mobile/HandsOnLesson.js`, `mobile/WordLesson.js`, `mobile/sceneParts/`). **Open question**: try it on a real iPhone, also with VoiceOver |
| PH-12 | Every picture in the tutor was hidden from a screen reader, and each new step was put in a new live region, which is often not read out.                                                                                              | **Fix**: each picture has words now, and the live region stays. **Teacher review**: listen to it with a real screen reader                                                                                                        |
| PH-13 | × and ÷ stories with a number above 10 (247 ÷ 19): a small picture shows the meaning, not a method.                                                                                                                                   | **Fix**: those keep the steps from before. **Open question**: which written method, per grade?                                                                                                                                    |
| PH-14 | Fractions with different bottom numbers where a whole must be opened (3 1/4 − 1 2/3) have no draft.                                                                                                                                   | **Fix**: those keep the steps from before. **Open question**: write that lesson                                                                                                                                                   |
| PH-15 | The app says "units" and the table says U in Grades 1 to 3; the drafts now say "ones" and O. The child's own question still says U.                                                                                                   | **Teacher review**: which word do the schools use, in both languages?                                                                                                                                                             |
| PH-16 | A separate maths review of the drafts (AI) found six serious and thirteen medium points: examples that missed the child's difficulty, counting back over 403 − 398, number lines without pieces, a "?" over a number the child knows. | **Fix** and **Test**: done, see "third round" in `src/practice/how-to/how-to.test.ts`                                                                                                                                             |
| PH-17 | Grade 3 subtraction now starts with jumps; opening a hundred is the second way. The review found opening a hundred in the CAPS notes for Grade 4 only.                                                                                | **Teacher review**: is this the order schools use?                                                                                                                                                                                |
| PH-18 | The jump pictures are not to scale: −40 and −1 are drawn equally long.                                                                                                                                                                | **Teacher review**: is an empty number line fine, or must the big jump be longer?                                                                                                                                                 |
| PH-19 | In the child's own question the long hand covered a number on the clock. In the lesson it no longer does.                                                                                                                             | **Fixed** in the lesson; the question screen itself is for the visual designer                                                                                                                                                    |
| PH-20 | Patterns with jumps that grow, and pictographs where one picture is 1: are they right for these grades?                                                                                                                               | **Teacher review**                                                                                                                                                                                                                |

### The ten to fix first

Chosen by how often a child meets them, then by how little today's help teaches.

| #   | Kind                                                          | How often                                                     | Why                                                                      | Draft now?          |
| --- | ------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------- |
| 1   | "Read the sentence. Which word makes sense?" (missing word)   | About 2 100 hints say only this or nearly this, Grades 1 to 3 | The task again, not a way to do it                                       | No                  |
| 2   | Compare two numbers (`compare-symbol`)                        | 98 links, Grades 1-3 and 5-7                                  | Says what the words or signs mean, not how to see which number is bigger | **Draft 7**         |
| 3   | Just before, after, between, more, less (`number-neighbours`) | 76 links, Grades 1-3                                          | "Look at the numbers in order"                                           | **Draft 2**         |
| 4   | Add and subtract (`add-subtract-within`)                      | 49 links, Grades 1-6                                          | "Count back", even for 146 332                                           | **Draft 3**         |
| 5   | Put numbers in order (`order-numbers`)                        | 49 links, Grades 1-3, 5, 6                                    | The founder's example                                                    | **Draft 1**         |
| 6   | Story sums (`word-problem`, `measure-story`)                  | 62 links, Grades 1-6                                          | Names the sum; does not show how the story becomes that sum              | **Drafts 5 and 12** |
| 7   | Missing number (`missing-number`)                             | 34 links, Grades 1-6                                          | "Use the opposite operation": which one, and why?                        | **Draft 8**         |
| 8   | Break up a number (`expand-number`)                           | 34 links, Grades 1-3, 5, 6                                    | One step, and it is the answer                                           | **Draft 9**         |
| 9   | Number names (`number-names`)                                 | 26 links, Grades 1-3                                          | One step, and it is the answer                                           | **Draft 10**        |
| 10  | Read the clock and time passed (`read-clock`, `time-passed`)  | 22 links, Grades 2-6                                          | Says which hand is which; not how to count the minutes                   | **Draft 11**        |

Fractions (`add-subtract-fractions`, draft 4) has only 5 links but is the hardest step in Grades 5 to 7:
"First make the bottom numbers the same: 12" does not say how, or why.

"How often" is counted from the question bank. There are no real children yet, so nobody knows how often
"Show me how" is really opened.

## 6. The drafts

The maths drafts (1 to 5 and 7 to 16) work on the website and in the phone app (PH-11), and **only where draft content may be shown** (the setting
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

The second set (26 December 2026), after the founder's directive to keep improving the help. Pages are
pages of the PDF files (the printed number is 4 or 5 lower): FP = Foundation Phase, IP = Intermediate
Phase, SP = Senior Phase Mathematics.

| Draft | Kinds                                                                   | First way                                                                | Second way                                                         | CAPS                                        |
| ----- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------- |
| 7     | Compare two numbers (`compare-symbol`)                                  | Match one to one; count; bigger: digits place by place                   | Count; sticks; a number line                                       | FP 62, 79, 105                              |
| 8     | Missing number (`missing-number`)                                       | A bar: the whole, the part we know, the part we look for                 | Jumps from the part we know; × and ÷: groups or doubling           | FP 47, 63-65; IP 25, 44                     |
| 9     | Break up a number (`expand-number`)                                     | Tens and ones with sticks; bigger: a place value table                   | Take the known part away; number cards                             | FP 21, 62, 79; IP 19                        |
| 10    | Number names (`number-names`)                                           | Hear the parts of the name (six-ty two), then write them                 | Count in tens, then ones                                           | FP 45, 62, 79                               |
| 11    | Read the clock; how long (`read-clock`, `time-passed`, `time-interval`) | Short hand, then long hand in fives; full rounds; through the full hours | Quarters on a bar; 15, 30 and 45 as places; a time line            | FP 34, 74; IP 32, 60                        |
| 12    | Measuring stories (`measure-story`)                                     | Bars: what is put on, taken away, or repeated                            | Walk along the scale of the jug, tape or balance                   | FP 36-37, 75-76; IP 30-32                   |
| 13    | Money (`money`)                                                         | Put the prices together, then count up to the money paid                 | Pay for one thing at a time                                        | FP 48, 63                                   |
| 14    | Patterns (`number-pattern`, `puzzle.number-chain`, `table-rule`)        | How do two neighbours change? Test it on every pair                      | Numbers under each other, the middle, or a rule and a jump         | FP 29, 52-53, 68-69; IP 23-24               |
| 15    | Graphs (`read-bar-graph`, `read-double-bar-graph`, `read-pictograph`)   | From the top of the bar across; count pictures in the size of the key    | Climb line by line; match one to one; how many lines               | FP 40, 60; IP 35-36, 62                     |
| 16    | Percentages (`percent-of`)                                              | Build it from easy ones: half, 10%, 1%                                   | So many equal parts of a bar; the new price in parts               | IP 21; SP 22, 53-54                         |
| 17    | Times tables, × and ÷ (`times-table`, 29 links)                         | Fill equal groups, then one count for each group; ÷: make the groups     | The dots as rows, turned a quarter turn: 4 × 2 = 2 × 4; ÷ undoes × | ATP Gr 2 p. 2, 8; Gr 3 p. 2, 7; Gr 4-5 p. 1 |

After a separate maths review and a language review (both AI, 26 December 2026) this changed:

- At "Your question" the child sees the picture of their own question (clock, graph, table), in every draft.
  It is as big as the free space on a 390 x 664 phone allows; letters stay 12 px or more.
- In the second set no two steps next to each other show the same picture: each step points at what it says
  (a ring, one bright bar, a dotted line to the side, a number under each picture). A test keeps it so. The
  first five kinds still have such pairs (open question for their author).
- Times tables got a lesson after an independent walk through the app: before, it only said "Count in 2s".

### The line under the answer: why it is right

The stored line often gave no reason ("6 − 3: Count in order: 6 − 3 = 3"), or was untrue for some numbers
("Work without the comma" where there is no comma). Stored questions stay as they are. Where drafts are
allowed, `src/practice/why` now writes the explanation from the question's own numbers, and the example for
a number law is about the same law as the child's question.

**Correction (26 December 2026).** The first count said "0 faults after". That was wrong: two separate AI
reviews found untrue reasons ("before noon" for 22:05), an empty list for zero, and examples that held the
child's own answer. The script could not see those. It now can. Counted again over 42 160 new random
questions, all 99 kinds, both languages (`scripts/review/why-survey.ts 20 --seed=9100000`):

| Fault                                       | Stored | First version | Now |
| ------------------------------------------- | ------ | ------------- | --- |
| Any of these                                | 17 320 | 352           | 0   |
| Only repeats the question and answer        | 15 453 | 0             | 0   |
| "The answer is", without the sum            | 160    | 0             | 0   |
| Does not get to the answer, or gives no why | 707    | 16            | 0   |
| Not true for these numbers or this hour     | 263    | 264           | 0   |
| An empty list                               | 0      | 36            | 0   |
| "1 weeks", "1 learners", "a octagon"        | 928    | 36            | 0   |

Examples behind "Show me how", for questions without a drafted lesson: 1 560 of 15 956 held the child's own
answer, and 4 168 more questions fell back to an example nobody checked. After that fix 0 of 19 575 held it.

**Second correction (26 December 2026).** A fresh AI review failed those examples all the same: the words
talked about a picture or choices that were not there, some examples were about another task (× for +, sides
for angles), and the hours of a party were counted one too many. The script could not see this either. It
now looks for a missing picture, missing choices, another task, a wrong count of hours, and a reason that is
true for another choice too ("4 square corners" for a rectangle, with "square" on offer).

Counted over 42 160 new questions (`--seed=15100000`): 0 of 19 055 examples have one of these faults, and none
holds the child's own answer. For 1 021 questions there is no safe example; there are more of these than
before, because an example must now ask for the same thing. The child then gets the first steps for the own
question, without the answer ("One more means the next number when you count. Start at 0 and count one
on."). "Show me how" is never empty: 0 of 126 480 questions, and a test checks it.

**Third correction (26 December 2026).** Two fresh AI reviews failed the examples a third time, while the
script again said "0 faults". What was wrong stood in several rules in several files, and nobody had written
down the question that matters: when is another question an example for this one? That is one function now
(`src/practice/why/like.ts`): the same task, as hard, and no giveaway. The code that picks the examples, the
tests (new random questions every run; the seed is printed when one fails) and the survey all use it.

Counted with that rule on the old and the new code, 40 questions for each of the 99 kinds and each language:

| Fault in "Show me how"                                                             | Before | Now |
| ---------------------------------------------------------------------------------- | ------ | --- |
| Another task (LCM for HCF, × 5 for × 100, the units digit for a thousands digit)   | 155    | 0   |
| Two names to choose from and only the other one shown, which gives the answer away | 245    | 0   |
| Easier numbers: no carry, exchange or remainder where the child's question has one | 371    | 29  |
| Half a sentence on the board as if it was a sum                                    | 452    | 0   |
| Drafted lessons with easier numbers (stories, money, measures, first sums)         | 68     | 15  |

Before: 5 978 examples. Now 4 188, because more kinds have a lesson of their own. What is left is mostly very
small numbers (2 + 2 when the question is 5 + 5): there every harder example says the child's answer.

Also new: with two names, both cases are shown; an example always ends with the child's own question and a way
to check; Grades 1 to 3 get shorter words; an explanation never ends in a label and the whole answer again
("From biggest to smallest: 9, 5, 1"), but in how to check it. That was so for ordering numbers and for comparing rows.

**Lessons on a small phone (26 December 2026).** 1 206 lessons of all 99 kinds, English and Afrikaans, both
ways, every step and every question in it: 6 808 screens.

| Size      | Did not fit before | Now |
| --------- | ------------------ | --- |
| 390 × 664 | 141                | 0   |
| 375 × 553 | 3 064              | 1   |

Counted again the same day, after other lessons were added and the wording above changed: 9 870 screens per
size. Nothing is cut off and no button is covered at either size. On the smallest size 38 screens show the
child's own shape with letters of 10 to 11 px (perimeter, area and equal fractions). The picture now takes
the room that is left. `e2e/lesson-fit.spec.ts` plays one lesson of every kind and measures it.

A script counts empty and untrue texts. It cannot say that a text is good: that is for a teacher
(teacher-review). The phone app, test results and parent pages still show the stored lines, and
questions such as "How many months are in 1 year(s)?" are stored text (open questions).

- On the clock one hand is bright and the other pale. The child taps the numbers while counting in fives.
- A time on the hour and the word for 1 have one way only: no honest second way was found.
- In bar graphs the example has the same steps on the side as the child's graph, except when the child's
  answer is exactly one step (then "every line is 100" would give it away).

**After the fourth review (26 December 2026).** The review found eleven things to better (N1 to N11). Changed in
the examples: the first thing in a row is never the example for a later place; the digit 1, midnight and 1% of a
round amount now have first steps that teach; "factor of" tries every choice and shows one that fails; the
remainder is written as the child must choose it; 3 ℓ 71 mℓ goes through 3 000 mℓ; angles, triangles, outcomes
and tallies say how to look; and a small story says what to do when the child's own numbers are bigger. The last
step of every example is now a check that fits its kind ("Put your number in the box. Is it true now?"), no
longer "Can my answer be right?". `src/practice/why/like.test.ts` holds a test for each.

Counted on 1 782 new questions (18 of each of the 99 kinds): no example has more than 7 steps and none ends in
the words meant for an unknown kind. In Grades 1 to 3 a bubble should have ten words or fewer. After the drafted
lessons were shortened as well (a separate change), about 70 of 2 408 bubbles for these grades (3%) are still
longer. Most are a sum written out; numbers and signs count as words here. A teacher must say if ten words is right.

**After the fifth review (26 December 2026).** Two serious faults in the questions themselves: a name question could
have one button only (Grade 6, rectangle or parallelogram, level 1), and a square, rhombus, cube or equilateral
triangle still stood beside a second true name. A false name now takes that place, also in rounds that are still
open. In the examples: the check for an average fits the average that is asked; loose marbles are counted; the check
for a highest common factor stops a common factor that is too small; stages above 6 are not drawn; no example has numbers where the
usual mistake is right as well (2², 4⁴, x² with x = 2, a side of 2 made 2 times as long); a four-sided shape gets
another four-sided shape as its example (not in the Grade 5 set that has the square only) and ends with
comparing the sides; angles answer their own two questions. `src/practice/why/checks.test.ts` and
`src/practice/fair-draw*.test.ts` hold a test for each. For a teacher: open questions 473, 475 and 476.

**After the third walk (26 December 2026).** These kinds could only be watched; now they are draft lessons in
which the child does something and decides something. Each has a second way with another picture or method.

| Kind                                                      | First way                                                                           | Second way                                                    |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Lowest common multiple (Grade 7)                          | Two rows of blocks: where do they end together first?                               | Prime factors on cards: every column once                     |
| Highest common factor (Grade 7)                           | Two ribbons cut into equal pieces: how long at most?                                | The same cards: only what both have                           |
| Plus 0, times 1 (Grades 4 to 7)                           | An empty box is tipped out; one counter on every plate                              | A jump of 0 on a number line; one plate with all the counters |
| Turn round, move brackets, break up (Grades 4 to 7)       | Counters or dots turned, ringed again, or cut in two                                | Two walks on a number line, or worked out; bags of marbles    |
| Grams to kilograms and other units with a comma (Grade 6) | Whole boxes are filled, then tenths of the last box. 2 060 g is 2,06 kg, not 2,6 kg | Digits move in a place value table                            |
| Function tables (Grades 4 to 7)                           | The child makes the jumps and chooses what comes out                                | The rule, or one far jump                                     |

When the multiples would take more than six counts (99 and 69), the primes come first. When one number fits into
the other (6 and 18, as on Senior Phase p. 46), the example has such a pair too. Pages used: CAPS Intermediate Phase
Mathematics p. 20 and 31, Senior Phase p. 17 and 43 to 46 (pages of the PDF files, looked up by the writer).

**After the maths review of these lessons (26 December 2026).** Each second way of these kinds now asks one "why" or
"which", never the result again: which cards do we multiply, which rule fits 1 and also 2, do we need more or fewer of
the bigger unit, why the total stays the same, which jump leaves you where you are, what was forgotten. In the
function tables the child says how far one jump is, or makes the jump, before a step tells it. "9 cm is 9 hundredths
of 1 m" is now said. The other kinds listed in this audit still have second ways with taps only, or with nothing to
do: they are next, most used first (story sums, times tables, missing numbers, adding and subtracting).

**Two measures in different units (26 December 2026, Grades 4 to 6).** Which is heavier, 2 kg 50 g or 1 980 g?

- What a child may think now: 2 kg 50 g is 250 g, because the numbers stand side by side.
- First way: the child opens each kg into 1 000 g, says how many grams that is, and compares digits.
- Second way: a line with a mark at every kg. The child says where the amount lies, and which unit decides.
- Independent check after it (a design, not built): "Write a mass in grams that lies between 3 kg 90 g and 3 kg 200 g."
- Pages, looked up by the writer: CAPS Intermediate Phase Mathematics p. 79 and 169 (pages of the PDF file).

**Flow diagrams (26 December 2026, Grades 4 to 7).** 5 goes into the box × 2, and then into − 4. What comes out?

- What a child may think now: every box works with the first number; or the number that leaves the first box is the end.
- First way: the child says what the box makes, which number goes into the second box, and what comes out. Then
  back through the boxes as a check.
- Second way: counters. The child does what the box says, then decides: if 1 more goes in, how many more come out?
  After + 5 it is 1 more; after × 2 it is 2 more. So the child sees what a rule does to every number, not to one.
- Independent check after it (a design, not built): "A box makes 12 of 4 and 15 of 5. What does the box say?"
- Page, looked up by the writer: CAPS Intermediate Phase Mathematics p. 51 (page of the PDF file).

**Story sums, made again (26 December 2026, Grades 1 to 6).** The child used to tap and read; now the child decides.

- What a child may think now: "more" always means plus; the numbers go into the sum as they come; the last number
  is the answer.
- First way: the child sees the picture, then chooses the sum that fits the story. From Grade 4 also: do we look for
  the whole or a part? With something left over: can each child get 1 more?
- Second way: the number line, and then "Where do you see the answer?" It is where we landed (adding, groups), how
  far we jumped (taking away) or how many jumps (sharing). The same line, but another answer for each kind of story.
- Independent check after it (a design, not built): "Make up a story for 15 − 7. Now one for 15 ÷ 3."
- Page: CAPS Intermediate Phase Mathematics p. 41 to 44 for number sentences; the CAPS specialist must still check it.

**How long a lesson is.** Counted per way: each step, each tap and each question is one screen, over every kind
with a draft lesson. A times-table example is now about as big as the child's own sum: 3 × 2 gets 2 × 5 (9 screens),
not 4 × 10. Long runs of taps are cut short, and the rest follows by itself.

| Grade | Middle, before and after | Longest before | Longest now | More than 10 before | More than 10 now |
| ----- | ------------------------ | -------------- | ----------- | ------------------- | ---------------- |
| 1     | 5 and 5                  | 17             | 10          | 1,1%                | 0%               |
| 2     | 6 and 6                  | 19             | 10          | 10,3%               | 0%               |
| 3     | 7 and 7                  | 17             | 10          | 12,7%               | 0%               |
| 4     | 7 and 7                  | 17             | 12          | 7,8%                | 6,9%             |
| 5     | 7 and 7                  | 17             | 12          | 7,5%                | 7,2%             |
| 6     | 7 and 7                  | 19             | 12          | 8,0%                | 7,0%             |
| 7     | 6 and 6                  | 11             | 11          | 0,2%                | 0,2%             |

The limits, 10 screens in Grades 1 to 3 and 12 after that, are a choice, not a finding: open question 512.
Subtracting and multiplying in columns without a draft lesson (Grades 4 to 6) still go up to 17 screens.

Every draft uses a fresh, smaller example. The last step goes back to the child's own question and says
how to start, never the answer. Code works out every number.

| Draft | What a child may think now                                  | Independent check after it (a new form, no help)                          |
| ----- | ----------------------------------------------------------- | ------------------------------------------------------------------------- |
| 1     | A 9 in front makes 986 bigger than 4 372                    | Write a 4-digit number that fits between two others                       |
| 2     | The start counts as the first jump                          | "I am on 31. Two jumps back I was on ..."                                 |
| 3     | Always take the small digit from the big one (52 − 38 = 26) | A finished sum with that mistake: is it right? Say why                    |
| 4     | Add the tops and add the bottoms                            | Is 1/2 + 1/4 more or less than 1? How do you know without working it out? |
| 5     | A word such as "more" always means add                      | Make up a story for 15 − 7                                                |
| 7     | The number with the bigger digit is bigger (9 > 12)         | Make the biggest and the smallest number with the cards 3, 0 and 7        |
| 8     | See + and add the two numbers you see                       | Write a story for 8 + □ = 13. What does the box stand for?                |
| 9     | The 4 in 42 is worth 4                                      | "I have 3 ones and 5 tens. What is my number?"                            |
| 10    | Write what you hear: sixty-two is 602                       | Which is wrong: fifty 50, fifteen 51, five 5? Say why                     |
| 11    | The short hand is close to 11, so it is 11:35               | Draw the two hands for a time before a story starts                       |
| 12    | Always add the two numbers                                  | Two stories, one sum: which story fits 12 − 5?                            |
| 13    | The change is the price                                     | "I paid R20 and got R6 back. What could I have bought?"                   |
| 14    | Look only at the first two numbers                          | A row with one wrong number: which one spoils the pattern?                |
| 15    | One picture is always one child                             | Draw the row for 15 when one picture is 5                                 |
| 16    | 20% means take away 20                                      | Is 50% of 40 more or less than 25% of 100? Say how you know               |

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
- About 1 in 20 questions of the first five kinds have no draft and keep the steps from before: very small
  numbers in Grade 1 (every example would show the answer), PH-13 and PH-14. In the second set, the same
  happens for the number names one and two, and for a few questions with a very small number range.
- Long numbers get a shorter example (`expand-number` and `compare-symbol`: four digits; `measure-story`:
  three). The last step says how to start, not how the longer number goes on.
- `compare-symbol` is the one kind where the child's answer (a sign, or "more than") does stand in the
  example. There are only three possible answers, so the lesson always says it both ways round.
- Percentages other than 5, 10, 12, 15, 20, 25, 30, 40, 50 and 75 keep the steps from before. None is asked now.
- On a 390 x 664 phone the drafts were looked at in the new screen where the child does the steps
  (not merged when this was written). In the older screen, some long steps still scroll a little.
- Draft 4 does not show how to simplify an answer.
- Draft lessons still move on with "Next". Two steps ask the child to decide first, but no answer is taken.
- The methods follow the objective's own wording and number range. The CAPS pages of drafts 7 to 16 were
  looked up by the writer; the CAPS specialist still has to check them, and to add those of drafts 1 to 5.
- The drafts were never read by a teacher, by a first-language Afrikaans speaker, or by a child.
- Nobody can say yet that the drafts help children learn.

Corrected on 26 December 2026 after two separate AI reviews of the first version. Those reviews are not
a teacher's judgement.

Next: `subject-specialist` checks the maths and the words per grade, `language-accessibility` checks the
Afrikaans and the reading level, and `content-auditor` repeats the hand-sort of the 99 kinds.
