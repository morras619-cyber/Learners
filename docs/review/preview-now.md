# The branch `preview-now`: what you can see, and what waits

> **History.** This was the first calm version on the preview (pull request #126, 26 December 2026). Pull request #77 brings back everything listed under "Left out for now"; this page stays as the record.

Made on 26 December 2026, so that the calmer screens can be seen on the permanent preview now. The preview's database holds one approved version of the questions and rules (it starts with `b8f5eab8`). This branch uses exactly that version and changes nothing in the database. Everything new is a draft: checked by software and AI only, not yet by a teacher or a child.

## In

- **Question screens:** one calm look for practice, check-ups and lessons, and a clear note when an answer is still on its way.
- **"Show me how":** lessons where the child does the steps, and word lessons for written questions.
- **Ends of rounds, check-ups and lessons:** honest and short. No stars, XP or unlocks in the new experience, also in the Pizza Shop on the website.
- **Home and other child pages:** the calm look by grade group, the mascot's new words, the Exam Centre, tests, calendar, My Progress and more kinds of sums in the Homework Helper.
- **Parent pages:** the calmer overview, week, month, learning and family pages, in English and Afrikaans.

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
