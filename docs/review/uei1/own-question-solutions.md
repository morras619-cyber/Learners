# What a child gets about their own question after "Show me the answer"

Date: 2 January 2027. Counted from the code and the question files by
`npx tsx --tsconfig tsconfig.json scripts/review/own-question-solutions.ts`. Nothing here is
teacher-reviewed, and nothing here measures learning.

**In short:** 62 of the 99 kinds of maths question now walk through the child's own question step
by step; 794 of the 1 054 question links are of such a kind. In a sweep of 89 160 drawn questions of
the 60 kinds added last, 94% had their steps; the others keep the short explanation. No other subject
has steps for the child's own question: the child gets one stored text of about 8 to 21 words.

## Maths (99 kinds made by code, 1 054 question links, Grades 1 to 7)

| What the child gets about the own question                                                                                         | Kinds | Question links |
| ---------------------------------------------------------------------------------------------------------------------------------- | ----- | -------------- |
| The whole question worked through: prime factors, ordering numbers, and 60 kinds by the lesson of that kind with their own numbers | 62    | 794            |
| A short why only, usually about three sentences, with the own numbers                                                              | 35    | 257            |
| Only the line stored with the question, usually one sentence                                                                       | 2     | 3              |

The two are `add-zero` and `shape-property-problem`.

### How a lesson becomes the solution of the child's own question

`src/practice/own-solution/from-lesson.ts` gives the lesson of that kind the child's numbers in place
of drawn ones. It is used only when the lesson ends with the stored answer, every number of the
question is in it, and it fits a small phone; else the short why stays, as for about one question in
sixteen. Least often served: whole numbers below zero (a third: only numbers up to 11 and small sums),
data summary (half: not the mode), simple interest (six in ten) and factors (seven in ten).
`from-lesson.test.ts` checks every template, level and language.

29 lesson kinds stay with the short why. In nine the lesson is about its own picture and the child's
picture has to be read instead (graphs, tallies, pie charts, counting, patterns in shapes). Fifteen are
short recall (names of shapes, angles and lines, odd or even, calendar). Five lessons cannot take any
numbers they are given (`powers-mixed`, `number-properties`, `add-zero`, `enlargement`,
`share-equally`).

A picture is refused, and with it that way of working, when its smallest words would be under about
10 pixels high on the smallest phone (375 by 553). Where the second way is refused, the first stands
alone.

After "Show me the answer" one new question of the same kind follows for every kind that is switched
on, also when this one question itself had only the short why: then the child sees the answer, the
short why and "Try a new one". About one question in a hundred has no fair new one (counting in 5s in
Grade 1, for example: the numbers run out); the way on is then the next question.

### What prime factors now does

- Two ways of thinking: a factor tree that tests every prime by what is left over, and rows of tiles
  that show what a prime number is. The child may ask for the other way from the first test on.
- The answer and the first step come together, at once, after "Show me the answer" or a second
  mistake: on the page itself, with no other tap and no window over the answer. "Next step" goes on;
  the answer, and the way to a new question, stay in sight at every step. After a right answer the
  steps wait behind their button, as before. Looking is not recorded.
- After "Show me the answer" one new question of the same kind follows, to try alone, on website and
  phone. Before, only a second wrong answer brought one. It is stored as a try after help, so it never
  counts as the child's own work, and nothing follows it.
- Taken as known, not proved: the short list of first primes that the lesson starts with, and that a
  number ending in 0 or 5 is the only kind that 5 fits into. Only a last number that is not on the
  list is proved prime.

## All other subjects (hand-written, each question counted once per language it is asked in)

"Answer only" means the stored text has no word of three letters or more that is not already in the
question, its choices or the answer. The rest is "short why", but the count cannot say whether that
why is good enough, so read it as the **most** that could be explained, not as a pass.

| Subject                             | Questions | Steps of own question | Answer only | Short why, at most | Lesson with other example |
| ----------------------------------- | --------- | --------------------- | ----------- | ------------------ | ------------------------- |
| Afrikaans First Additional Language | 3 887     | 0                     | 1 016       | 2 871              | 2 883                     |
| Afrikaans Home Language             | 3 812     | 0                     | 971         | 2 841              | 2 701                     |
| Creative Arts: Dance                | 192       | 0                     | 2           | 190                | 54                        |
| Creative Arts: Drama                | 272       | 0                     | 2           | 270                | 88                        |
| Creative Arts: Music                | 192       | 0                     | 10          | 182                | 96                        |
| Creative Arts: Visual Arts          | 208       | 0                     | 2           | 206                | 96                        |
| Economic and Management Sciences    | 512       | 0                     | 15          | 497                | 337                       |
| English First Additional Language   | 4 076     | 0                     | 1 568       | 2 508              | 3 227                     |
| English Home Language               | 2 793     | 0                     | 480         | 2 313              | 1 964                     |
| Life Orientation                    | 128       | 0                     | 0           | 128                | 17                        |
| Life Skills                         | 4 112     | 0                     | 168         | 3 944              | 1 804                     |
| Natural Sciences                    | 2 088     | 0                     | 118         | 1 970              | 1 446                     |
| Natural Sciences and Technology     | 3 392     | 0                     | 243         | 3 149              | 2 401                     |
| Social Sciences: Geography          | 1 824     | 0                     | 45          | 1 779              | 1 199                     |
| Social Sciences: History            | 1 644     | 0                     | 4           | 1 640              | 839                       |
| Technology                          | 510       | 0                     | 16          | 494                | 265                       |
| **All**                             | 29 642    | 0                     | 4 660       | 24 982             | 19 417                    |

| Format           | Questions | Answer only | Short why, at most |
| ---------------- | --------- | ----------- | ------------------ |
| Best explanation | 1 744     | 28          | 1 716              |
| Build a word     | 467       | 430         | 37                 |
| Choose all       | 2 751     | 145         | 2 606              |
| Choose one       | 12 611    | 1 690       | 10 921             |
| Match            | 1 712     | 341         | 1 371              |
| Put in order     | 1 061     | 254         | 807                |
| Spell            | 11        | 5           | 6                  |
| True or false    | 5 112     | 150         | 4 962              |
| Word bank        | 4 173     | 1 617       | 2 556              |

Questions answered on paper (716) show a model answer and marking points to compare with. They are
not part of "Show me the answer".

Limits of the count: it reads the files, so it does not know which questions a child really meets;
a text can repeat a rule and still not help; rounds without hints (memory and mastery challenges)
keep the short text, also for prime factors.

## Next slices (proposed, each small, each with its own review)

1. **Maths: highest common factor and lowest common multiple** (`lcm-hcf`, Grades 6 and 7). Gap:
   for 40 and 80 the child sees two finished factor lists and "the biggest is 40", but not how the
   list was found or how we know none is missing. Needs one new solver; the facts can be computed.
2. **Language: fill in the word** (English First Additional Language, `word_bank`, grammar first).
   Gap: "Herself points back to my aunt: it is a reflexive pronoun" names the rule but does not test
   the other words in the sentence. Code cannot work this out. It needs written reasons per wrong
   choice, so a content change with a new content version and the founder's decision.
3. **Natural Sciences and Technology: true or false** (Grades 4 to 6). Gap: "True: because fossil
   fuels are non-renewable, people are looking for renewable ways" says the statement again. It
   needs the fact, the link from the fact to the statement, and the word that makes it false.
4. **Economic and Management Sciences: choose one** (Grade 7). Gap: the texts are good but arrive in
   one block ("a cooler box is paid for once, so it is a fixed cost"). Splitting them into question,
   test, each choice and check needs little new wording.

Slice 1 fits the registry in `src/practice/own-solution/` as it is. Slices 2 to 4 first need a
decision on where per-question steps are stored, because `data/` is under the content version.

## For a teacher

- "If 13 or more fits, its partner is smaller than 13", and then "every number from 2 to 12 is made
  from primes we tested": clear enough for Grade 6? It is the hardest idea in both ways.
- "Fits" and "pas" mean "nothing left over". The digit sum is only a quick check on the board.
- Is the list of first primes a fair thing to take as known in Grade 6?
- The tiles cut full rows of 6 into rows of 2, and are turned, so that long rows become short ones.
  Would you say it like that?
- Length: 6 to 16 steps the first way, mostly 12 to 14; 5 to 11 the second way.
- After an answer that was right the first time the same steps can be opened (open question 632).

## For a first-language Afrikaans reader

- "pas" for fits; "maat" and "Maats maal jy om 139 te kry"; "tak" for the end of the tree.
- "Elke getal van 2 tot 12 bestaan uit getoetste priemgetalle. Nie een pas nie." (shortened to stay
  within 20 words).
- "Dus pas 7 en 11 nie." stands where "Nie een van die twee pas nie" made the step 21 words.
- "Sny vol rye van 6, en jy kry vol rye van 2. Maar 2 werk nie, dus 6 ook nie."; "Draai die teëls: minder
  as 13 rye word rye korter as 13"; "sulke lang rye"; "Daar bly altyd oor"; "Vinnige toets" for quick check.
- "Twee sien dikwels meer as een" as the warm last line.
