# The preview without a database change: what you can see, and what waits

Made on 26 December 2026, so that the calmer screens can be seen on the permanent preview now. The preview's database holds one approved version of the questions and rules (it starts with `b8f5eab8`). This branch uses exactly that version and changes nothing in the database. Everything new is a draft: checked by software and AI only, not yet by a teacher or a child.

## In

- **Question screens:** one calm look for practice, check-ups and lessons, and a clear note when an answer is still on its way.
- **"Show me how":** lessons where the child does the steps, and word lessons for written questions.
- **Ends of rounds, check-ups and lessons:** honest and short. No stars, XP or unlocks in the new experience, also in the Pizza Shop on the website.
- **Home and other child pages:** the calm look by grade group, the mascot's new words, the Exam Centre, tests, calendar, My Progress and more kinds of sums in the Homework Helper.
- **Parent pages:** the calmer overview, week, month, learning and family pages, in English and Afrikaans.

Added in the second update (branch `preview-now-2`, 26 December 2026):

- **Question screens:** after a first mistake, one short line on how to start. The question stays in sight. A check-up has no "of 12" any more, because its length follows from the answers.
- **"Show me how":** more pictures that point at what is said, explanations that say why, and a "Use your clue" lesson for written questions. The phone app shows these lessons too.
- **End of a check-up:** the next step is offered only when there is one. Else one lesson to look at together, on that day only. It is written down as an opened lesson, so answers soon after it count as "after teaching".
- **Six places for the child:** calmer calendar, Exam Centre, subjects, My Progress and Pizza Shop. With the new look, topics with nothing to do in the app are no longer offered. Friendlier topic names for young children.
- **Parent pages:** what the child did (questions, subjects, check-ups), a calmer check-up page, and one word for one skill on every page.
- **Safety:** a PIN try is counted before the PIN is checked, and there is a limit on password tries, also for deleting the account.
- **"Prototype" notice:** at the top and the foot of every child page, and inside full-screen lessons.

Marking, what counts as a child's own work, when a topic rests, and who may see what are the same as on the live version.

## Left out for now

Each of these is finished on `le-next`. It changes the questions, the rules or the code that the database version is made of, so it waits until you approve that version.

| Left out                                                                     | What you see here instead                                                                             |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Practice exams (June and end of year) and thinking levels                    | The Exam Centre: practise a topic, or tick topics for a test                                          |
| The next topic after a finished one                                          | No new topic is suggested by itself                                                                   |
| The newer rules for "nearly ready" and "too early"                           | The live version's rules                                                                              |
| After a hard Pizza Shop game: help chosen by the Brain                       | Ordinary practice on that topic, as on the live version                                               |
| A Pizza Shop check that waits when its topic begins to rest                  | A check already begun can be finished                                                                 |
| Skills taught step by step as lines of their own in My Progress              | The topic's own line; lessons still show under "lessons" for the parent                               |
| Giving back a lost reply in check-ups, lessons and help steps                | The answer is kept; the page moves on without showing that reply. In practice it works                |
| Counting "we don't know if the hint was open" as help                        | As on the live version: after a page refresh, an opened hint is not remembered                        |
| The newest lessons and their extra checks                                    | The lessons already in the database                                                                   |
| "The words are not in your language yet" in the newer places                 | The live version's note                                                                               |
| A daily mission that still opens after a parent changes the child's subjects | The live version: that one step may not open that day                                                 |
| The parent area in the phone app                                             | Closed for real families. A preview build of the app has a button to look at it with a made-up family |
| Practice exams on the phone, Grades 1 to 3                                   | A card in the Exam Centre says there are none for that grade                                          |

Tests of the parts left out are left out too, or are the live version's tests. No other test was made easier.
