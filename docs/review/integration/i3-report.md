# I3: teaching sittings on the child screens — report for founder review

10 December 2026. Nothing is committed, pushed or deployed. Production stays off: the
`TEACHING_ENGINE` switch is refused in production. Development and private preview only.

**Evidence label.** Everything here is checked by code, automated tests and made-up children.
None of it is evidence from real children. The engine rules are still v4.3, **not independently
validated**. The child wording is a draft. The Afrikaans needs a language reviewer (section 6).

## 1. Short summary

| Step | What was built                                                                                             | Status           |
| ---- | ---------------------------------------------------------------------------------------------------------- | ---------------- |
| I3-1 | Safer database writes for journeys (all-or-nothing saves, answer ownership checked, no repeated questions) | Done             |
| I3-2 | A new kind of practice session, "Teaching session", kept apart from check-up evidence                      | Done             |
| I3-3 | Server logic for a sitting: start, lesson, questions, help, finish, come back tomorrow                     | Done             |
| I3-4 | Child screens: journey card on the topic page, sitting page, lesson hook, English and Afrikaans            | Done             |
| I3-5 | Browser test, screenshots, full checks, this report                                                        | Done (section 7) |

## 2. What a child sees

1. **Topic page.** A Grade 6 child whose check-ups rate a mix-up "likely" on a fractions skill
   sees one card, "Let's learn this together", instead of that skill's old steps. The other
   skills on the page are unchanged.
2. **First sitting: the lesson.** Tapping the card opens the existing lesson screen, with the
   explanation the engine chose (A first, B if A did not work). "I've got it!" moves on.
3. **Questions.** One line tells the child what kind of questions these are, for example "Now try
   a few on your own." or "Look at the example first. Then try one like it." A worked example
   shows above the question when the engine asks for one. Hints and help after a wrong try
   use the existing help ladder.
4. **End of the sitting.** "Done for today. Well done!", the XP earned, and "Next time: (date)".
5. **Back on the topic page.** "Done for today. Come back tomorrow." with nothing to press. On a
   later day the card says "Carry on" or "Today's learning". Before a memory check it says
   "Time to remember on (date)."
6. **When the journey ends**, the card shows one honest word: "You can do this on your own. Well
   done!", "Let's do this one with a grown-up next." or "We'll come back to this one another
   time." Never "mastered" and no percentages.

Screenshots (mobile, made-up child): `docs/review/integration/i3-screens/`.

## 3. Choices I made (please confirm or change)

| #   | Choice                                                                                                                                      | Why                                                                                                                                                                                    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1  | Sittings are stored as a new session kind, "Teaching session", not as check-ups or practice                                                 | Their answers must never count twice. The check-up and report code ignores them (tested)                                                                                               |
| F2  | One journey per mix-up, on the first topic skill where it was seen and the pack supports it                                                 | Founder decision C (two mix-ups are two journeys) without the same mix-up being taught twice                                                                                           |
| F3  | Right/wrong is shown only during practice and extra practice. Questions after a lesson, checks and memory checks show "saved", with no mark | These are "finding out" questions. A mark there changes what they measure                                                                                                              |
| F4  | Home, "Today's session" and missions are unchanged. No new home card                                                                        | Keeps the change small and reversible. The topic card is the only way in. A home card can come later                                                                                   |
| F5  | **One sitting per journey per day, and no extra sittings.** A child cannot do a second sitting on the same day                              | "Come back tomorrow" is then always true, and the engine's spacing works as designed. An eager child cannot do more on that skill today, but can still use every other part of the app |
| F6  | A finished journey shows its result word (on their own / with a grown-up / not yet)                                                         | Honest. The child is not told "done" when the engine referred them to a grown-up                                                                                                       |

Also fixed by design:

- The day of a sitting is always the server's South African date, never the phone's.
- Every sitting screen shows the prototype banner (the fractions pack is draft content).
- Every action checks the signed-in child, that the sitting belongs to that child, and that the
  switch is on. A test tries another family's sitting and is refused.
- A double tap on an answer saves it once.
- Each answer's question is never repeated within a journey, and questions from the child's
  earlier check-ups on that topic are avoided.

## 4. What stays exactly as before

- Skills with no engine pack, and the six blocked mix-ups (founder decision 4), keep the
  existing steps. A test checks that a blocked mix-up (MIXED_CONVERSION) gives no card.
- Check-up results, the topic diagnosis, the parent report and the later re-check status are
  unchanged by sittings (database test compares them before and after a whole journey).
- With the switch off, no card appears and every journey page and action refuses.
- The frozen DX v2 files and the sealed hidden sets are untouched (guard test passes). The new
  child wording lives in its own files (`src/i18n/journey-*.ts`) because the main word files
  are part of the frozen system.

## 5. Known limitations

1. **A sitting left open keeps its original day.** If a child stops halfway and comes back
   another day, the rest of that sitting is recorded on the day it started. This is honest about
   when the teaching happened, but a memory check left open over several days would look shorter
   than it was. Rare. Could be closed in I4 by ending unfinished sittings at midnight.
2. **The question pool can run out.** For a very long journey the chooser could find no new
   question for a form. It then refuses rather than repeats. All 10 open mix-ups ran whole
   journeys without this happening, but a real child taking many more days could reach it.
   The child would see an error page. Fix before real children: fall back to a seen question
   from long ago.
3. **No home-screen card** (F4). A child has to open the topic to see the journey.
4. **Parents see nothing new yet.** That is I4.
5. **Afrikaans wording** is a first draft (section 6).

## 6. Wording review

An independent read-only language reviewer checked the English and Afrikaans (it changed no
files). None of the banned words and no percentages appear. "With a grown-up" does not read as
blame. Fixed after the review:

- "Try first" now says help comes after a wrong try ("Try first this time. If it's not right yet,
  we'll help."). Before, it promised help at any time, which was wrong.
- The memory-check line now reads "On (date), let's see what you remember."
- Afrikaans: the hint line no longer says the hint is already showing; word order in "Ons kom later
  weer na hierdie een terug."; "Vandag se leerwerk"; "'n soortgelyke een"; the grown-up line matches
  the English.

Left for a teacher or language reviewer (not changed):

- Should the questions after a lesson say "No marks yet"? The reviewer suggested it, and it is a
  teaching choice.
- Two optional button words ("Start" instead of "Let's learn this"; "Gaan voort" instead of
  "Gaan aan").
- **All Afrikaans needs a first-language reviewer**, including how dates look in Afrikaans. It
  belongs in the teacher-review pack.

## 7. Checks run

Final run of `npm run ci` on the finished code:

| Check                        | Result                                                                                                                                                                                |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Formatting, lint, type check | Pass                                                                                                                                                                                  |
| Unit and database tests      | **3,292 passed, 0 failed** (103 files), including 19 new sitting database tests and 6 sitting-rule tests                                                                              |
| Frozen DX v2 guard           | Pass (frozen files unchanged)                                                                                                                                                         |
| Production build             | Pass                                                                                                                                                                                  |
| Browser tests                | 63 passed, 3 failed: the three known parent-page locator failures (`accessibility.spec.ts:26`, `dashboard.spec.ts:21`, `dashboard.spec.ts:57`), left alone as agreed. No new failures |

Two things changed in the test set-up, and both are worth knowing:

- **The browser tests now start a second copy of the app with the engine off**, as in production
  (`playwright.config.ts`, port 3101). The old "next steps" acceptance test
  (`e2e/checkup.spec.ts`) runs there. With the engine on, its made-up child now gets the journey
  instead, which is correct, so that test now proves that with the engine off the old experience
  is unchanged.
- During this work my first attempt put the new words into the main word files, which the frozen-DX
  guard test caught. They were put back exactly. The new words live in separate files.

## 8. Open questions for you

All four were answered by the founder on 10 December 2026; see section 10 for what was built.

## 9. Files (all uncommitted)

New: `src/learning/engine/sitting.ts`, `sitting-rules.ts` and their tests;
`src/app/kids/journey/` (page and server actions); `src/i18n/journey.ts`, `journey-en.ts`,
`journey-af.ts`; `e2e/teaching-journey.spec.ts`, `e2e/seed-journey.ts`; migration
`20270511090000_journey_sessions`.

Changed: `src/learning/engine/store.ts` (start check), `pack.ts` and the fractions pack (question
key), `src/diagnosis/checkup.ts` (two helpers exported, no behaviour change), the lesson page and
`LessonSteps` (lesson inside a sitting), `DxCard` (reused for sitting questions), the topic panel
and its actions (journey card; old steps hidden only for journey skills), `prisma/schema.prisma`,
`docs/data-inventory.md`, `PROJECT_STATUS.md`, `playwright.config.ts` (second, engine-off
server) and `e2e/checkup.spec.ts` (old-steps test runs on it).

I4 (parent experience) has not started.

## 10. Follow-up: the founder's four decisions (I3-6)

1. **Extra practice: allowed.** Once today's sitting is done, the card says "Done for today. Come
   back tomorrow." and offers **Practise more**. That starts a short extra sitting of 3 practice
   questions, with "right / not yet" shown after each and the usual help after a wrong try.
   Safeguards: extra sittings are our own sessions, not engine sittings. Their answers belong to
   no journey (`skillJourneyId` empty), so they are never evidence. The engine gets one note
   only: "practised on this day". The journey's next step, its decisions and the check-up result
   stay exactly as before; a database test checks all of this. A child may practise more as often
   as they like.
   Two consequences you should know about (both follow your rule 3, "practice is not fresh
   evidence"):
   - if a child practises in the 7 days before a memory check, that check can only say "can do
     it alone while practising", not "remembered";
   - practising during the second-explanation round means the engine will not credit
     "explanation B helped".
2. **Home-screen card: added.** "Your learning" on the child home screen lists each open journey
   (skill and topic) with the same button as the topic page: Start, Continue, or Practise more.
   Finished journeys are not shown on home; they stay on the topic page.
3. **Reusing questions: allowed with safeguards.** A fresh question is always tried first. Only
   when none is left may a practice question (practice, extra practice, examples, twins) reuse
   one the child last saw **28 or more days ago**, and never one from the same sitting. Questions
   after a lesson, checks and memory checks are never reused. A reused question is marked
   `repeat` on the answer record. Where a check pool runs out, the sitting still stops with an
   error page rather than repeat a check question. This never happened in whole-journey tests
   of the 10 open mix-ups, but it is possible in theory.
4. **"No marks yet": replaced.** The lesson-check line now reads "Now try a few on your own.
   You'll see your progress at the end." (AF "Probeer nou 'n paar op jou eie. Aan die einde sien
   jy hoe jy vorder."). The end card now keeps that promise with "You answered N questions
   today." This is progress, not a mark or score.

**Also fixed:** the new home-screen accessibility check found an older problem. The "Continue
learning" card's hidden screen-reader name did not include its visible "Continue" text. The
hidden name was removed, so screen readers now read the card's own words.

**Wording still to review by a person:** the new Afrikaans lines ("Ekstra oefening! Jy sien by
elkeen of dit reg is.", "Goed geoefen. Mooi so!", "Jy het vandag N vraag/vrae beantwoord.",
"Oefen nog", "Jou leerwerk" and the lesson-check line above).

**Files changed in I3-6 (uncommitted):** `src/learning/engine/sitting.ts`, `sitting-rules.ts`
(reuse rule), `store.ts` (practice note on every open journey of the skill), and their tests;
`src/app/kids/journey/JourneyCardItem.tsx` (new, shared card), `actions.ts`, the journey page,
`CheckupPanel.tsx`, `src/app/kids/home/page.tsx`; `src/i18n/journey-en.ts` and `journey-af.ts`;
`e2e/teaching-journey.spec.ts`; screenshots `journey-extra.png` and `journey-home.png`; this report,
`PROJECT_STATUS.md` and `docs/data-inventory.md`.

**Checks (I3-6):** full `npm run ci` on 10 December 2026. Format, lint, type
check and build pass. Unit and database tests: 3,301 passed in 103 files. Browser tests: 63
passed and 3 failed. The 3 failures are the known, older locator failures
(`e2e/accessibility.spec.ts:26`, `e2e/dashboard.spec.ts:21` and `:57`), which are not related to
this work and are left unfixed as instructed. The new journey test (lesson, questions alone,
extra practice, home card, accessibility checks) passes.
