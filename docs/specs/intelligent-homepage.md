# Intelligent homepage (A-PLN-2, issue #38)

Status: **built behind an off switch, not yet independently verified or approved.**
Switch: `INTELLIGENT_HOME` (read through `getConfig().intelligentHome`). It is off by default
everywhere, and the server refuses to start in production with it on. With it off, the child's
home renders exactly as before. That rests on reading the code (every change is behind the
switch) and on one browser test of the existing labels and XP line; there is no pixel comparison.

Scope (founder, 24 December 2026, following ChatGPT on #38, comment 8035585317): a functional
homepage first, from the approved LE2 specification and the existing approved assets: the
wooden board (`mission.webp`), the home scene and the mascots. Astra's final graphics, layout
and animation come later. There are no new illustrations, games or edits to protected files.

## The Sketchbook look (switch on, founder approval 24 December 2026)

With the switch on, the home uses the approved Sketchbook look (`docs/design/visual-direction.md`)
in place of the Horizon scene: `src/app/kids/home/Sketchbook.tsx`. It shows the same planner board
and the same six destinations as below; only the look is new.

- The Wraggies logo (the Afrikaans "Nou verstaan ek!" logo, `public/sketch/wraggies-logo.webp`).
- The child's own hand-drawn buddy with its name tag (`public/sketch/<animal>-idle.webp`, 384px
  tall, at most 30 KB, see-through; originals by Astra in `docs/design/mascot/sketchbook/`).
  Only the child's own buddy appears.
- "Hi <name>!", "Today's page is ready." and the grade.
- The invitation on a taped, lined note, with an equally clear "Something else".
- The six destinations as pinned sticky notes, each with one small line ("Coming soon" on the
  ones not built yet; the calendar shows "Coming up" or "Don't forget").
- A short "Prototype" word beside the logo whose accessible name is the full notice; the full
  notice is also shown below the scene.
- The whole home (founder, 24 December 2026: "We have the main page and that's it"): nothing of
  the old page is shown below it. The subject list opens from the Learn & Practise note as a
  sketchbook panel, each subject a real link, shown as the same pinned sticky notes as the
  home (founder, 24 December 2026: "It needs to look like 1 solid platform").
- Movement (founder: "It should feel alive"): the invitation is taped down and the notes are
  pinned on as the page opens, a tapped note wiggles on its pin before its page opens, the
  buddy breathes and hops when tapped, the highlighter draws across the grade, and the Start
  arrow nudges. All of it is off when the device asks for reduced motion; the page then works
  the same, at once.
- Not yet: "Choose my buddy" (its own page, a later stage) and the hand-drawn logo.
- Open items, no longer on the switched-on home: the button that lets a child allow daily
  reminders on this phone, the sound on/off button, the quick challenge, the teaching-journey
  cards and Today's session card. Each needs a place in the Sketchbook pages before the
  switch is turned on for families.

With the switch off, the Horizon home is unchanged.

## What the child sees (switch on)

1. **One invitation on the wooden board.** The Unified Recommendation Planner
   (`src/learning/planner`, A-PLN-1) chooses it, safety first, for the `home` surface. The
   board shows only `childView(plan)`: kind, purpose, subject, topic and whether it continues
   open work. No situation code, rank, hold or reason reaches the child (tested in
   `home.test.ts`). The words depend on the purpose, in English and Afrikaans
   (`src/i18n/home-en.ts`, `home-af.ts`), with no time estimates and no "test" except for test
   preparation.
2. **"Something else" is just as clear.** It goes straight to the six destinations. The
   invitation is optional (LE2.22), and open work is _offered_ as "carry on", never forced
   (founder decision on A-PLN-1).
3. **The invitation opens the topic's own page** (`/kids/topics/<id>`), which checks again on
   the server what the child may do. The home itself never starts an activity.
4. **When there is nothing to suggest** (first visit, all done, a rest, a holiday, or the
   planner is unavailable), the board says so plainly and offers the six destinations. It never
   shows a pretend action.
5. **Direct choices stay.** The subject list, the class topics and next steps (as lists; the
   big "carry on" card is not shown, because the board gives the one invitation), the calendar
   reminders and the study-plan card are still on the page.
6. **No XP line and no clubhouse tile** (legacy retirement, founder roadmap approval on #60,
   24 December 2026). The clubhouse page itself still exists and nothing was deleted.

If the planner fails, the board falls back to "unavailable" and logs the error on the server.
The rest of the page is still built.

## Six destinations: reconciliation with existing features (LE2.03, LE1.03/04, CAR1 Q3-Q9)

| LE2 destination  | EN / AF label                    | Route today                                                                                       | State                                                                                                                                                                                                                               | CAR1 / LEC1        |
| ---------------- | -------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| Learn & Practise | Learn & Practise / Leer en oefen | `#subjects` (the subject list on the home page), then `/kids/subjects/...` and `/kids/topics/...` | Working                                                                                                                                                                                                                             | LE3, Q3/Q4         |
| Exam Centre      | Exam Centre / Eksamensentrum     | `/kids/exams` (#67 Q6-a)                                                                          | Recorded tests, practice tests to carry on with or look back at, and any subject: tick topics for a practice test, or practise them, with no calendar event. Grades 1-3: the topics to practise only, no test they start themselves | LE4.01, LE4.12, Q6 |
| Homework Helper  | Homework Helper / Huiswerkhulp   | `/kids/homework` (typed sums only; `docs/specs/homework-helper.md`)                               | Built behind the switch, and only where drafts may be shown; otherwise the tile says "not ready yet".                                                                                                                               | LE6, Q8            |
| Wraggies World   | Wraggies World / Wraggies-wêreld | `/kids/world/pizza` when `PIZZA_SHOP` is on                                                       | Working when the switch is on, otherwise not ready                                                                                                                                                                                  | LE7.01, Q9         |
| My Calendar      | My Calendar / My kalender        | `/kids/calendar`                                                                                  | Working. The study plan stays reachable through its own card                                                                                                                                                                        | LE5.01/02, LE2.04  |
| My Progress      | My Progress / My vordering       | `/kids/progress`                                                                                  | Working (25 December 2026): "on my own", "still learning" or "we don't know yet", no scores. Its icon is a placeholder (`club.webp`) until Astra supplies one                                                                       | LE7                |

An unready destination is a button with an honest notice, never a dead link (CAR1). Nothing that
works today was removed:

- **Clubhouse** (`/kids/dress-up`): the page still exists, but the new home has no tile for it.
  A child can still open it from the end of a practice session and from the mission page. The
  founder has since decided to retire dress-up (24 December 2026, `docs/design/visual-direction.md`);
  that removal is a later stage, not part of A-PLN-2.
- **Today's adventure** (the old daily mission). Founder decision 5 (24 December 2026, #38
  comment 8037029768): with the switch on there is **one** invitation, the board's. There is no
  second "Today's adventure" card. The parent's daily-mission setting still governs: with
  missions **off**, the board shows the plain choice ("Choose") and no suggestion, so the
  parent's opt-out is never silently overridden. With missions on, the board shows the planner's
  invitation, or the plain choice when nothing fits. The mission page itself (`/kids/mission`),
  its history and the parent's mission page are kept, but with the switch on **the home has no
  link to the mission page**: a child reaches it only from the end of a practice session that
  belongs to a mission. Whether it needs another way in is an open item below. The old mission logic stays until its
  successor is verified (retirement item; it is not retired here).
- **Hero list**: with the switch on, the board's invitation replaces the old "next step" hero,
  so the "more next steps" list shows every step instead of skipping the first.
- **Study plan**: its card shows on the new home whatever the mission setting is.

## Phone

The phone draws the same home (founder, 27 December 2026: "prioritise synchronising the website and
mobile learner experience"; FD-0103). `src/lib/home-view.ts` works the page out once, from the one
planner; the website's page and `GET /api/mobile/v1/home` both use it. The phone chooses nothing.

- **The same on both:** the Sketchbook look by grade group, the one invitation and the equal other
  choice, the six destinations in order with their small lines, English and Afrikaans, and the
  parent's setting for suggestions. Pictures and icons come from the website's own files
  (`phone-art.test.ts` fails when they differ).
- **Also brought into line:** a subject's page (one invitation, topic notes by term), what is coming
  up and the term or holiday in My Calendar, and the way on from an empty My Progress.
- **At the tap:** both ask the planner again before anything opens, by one shared rule
  (`invitationAtTap`). A home left open never starts what is no longer offered: after a change the
  shown topic's page opens, and with suggestions switched off nothing does. The phone's home also
  asks again when the child comes back to the app.
- **Wraggies World** is ready only where the game can really open: the switch is on and that
  website or app holds its copy. An app without it says "not yet", so this tile can differ.
- **Switch off, or an older server:** the phone keeps its earlier home. Nothing new was switched on.
- **Still in the older card look on the phone:** the lists inside the Exam Centre, the homework
  keypad, the calendar's day cards, and the topic, question, welcome and Pizza Shop screens.
- **Checked** with the real phone code in a browser beside the website, and in tests. A browser is
  not a phone: **the founder's own iPhone check is still to come.**

## Measured cost

For a made-up Grade 7 child with three recorded tests, the board makes **71 database calls**
(`home.db.test.ts`, measured, not a limit). Most of them are the per-topic Brain reads in
`plannerFacts`. This is recorded for review, not optimised here (no new thresholds).

## Tests

- `src/learning/planner/home.test.ts` checks every purpose and situation in EN and AF; that the
  targets are only a topic page or `#destinations`; that no internal values or difficulty words
  appear; that EN and AF have the same keys; and the six approved names.
- `src/learning/planner/home.db.test.ts`, with fixed made-up fixtures:
  - a marked class topic becomes the invitation, opening exactly `/kids/topics/<that id>` and
    naming the topic;
  - with drafts off (the production setting) a draft topic is never invited;
  - a topic from another grade is never invited, even when written straight to the table;
  - a new child's board opens only a topic that child may see, or gives the plain choice;
  - another family's phone never reads the child, and an unknown phone gets the plain board;
  - the board makes no create, update, delete, raw-write or transaction call, also when the
    Brain is consulted for a real invitation;
  - the query count.
- `src/lib/config.test.ts` checks that the switch is off by default and refused in production.
- `e2e/intelligent-home.spec.ts`, against a third test server with the switch on (port 3102),
  checks:
  - the six destinations, no XP, no clubhouse, no "Today's adventure", the unready notice;
  - a fresh child with nothing to suggest gets "Choose" (no "Something else"), which moves
    focus to the first destination;
  - a class topic the child marks becomes the one invitation, opens that topic's page, and has
    an equal "Something else" that moves focus to the destinations;
  - a parent who turns daily missions off gets no invitation;
  - the two board buttons are at least 48 by 48 pixels, stay on the board and do not clip their
    words, at 390x844, 320x568 and 568x320, in English and Afrikaans;
  - My Calendar.

  Against the default server it checks the existing labels and the XP line.

## Open items (not decided here)

- **Wording.** The language-accessibility agent reviewed the EN and AF wording (read-only;
  git status was the same before and after). Its must-fix item (the Afrikaans "-toets" compound)
  and its should-fix items are applied:
  - the topic goes last, after a colon;
  - no "quick" time promise;
  - "I'll try" for on-your-own checks;
  - no repeated words on one board;
  - a fuller accessible name for "Something else";
  - the arrow is hidden from screen readers.
    This is AI-checked only. **All of the Afrikaans needs a first-language reviewer, and the
    Foundation Phase reading load needs a teacher.**
- **Decided by the founder (24 December 2026, #38 comment 8037029768):**
  - "Wraggies World" has no apostrophe (as in LE2/LE7). The Afrikaans label awaits the
    language review.
  - Exam Centre stays one of the six destinations for Grades 1-3. Its future page must offer
    only age-appropriate, low-pressure revision and approved eligible activities within the
    real CAPS assessment scope (LE4). Built that way (Q6-a): for Grades 1-3 every subject there
    opens its topics to practise, and a self-started practice test is refused on the server.
  - One invitation only (see "Today's adventure" above).
  - The old 17 December layout stash is left untouched: not published, not deleted.
- **The mission page under the switch (SK-4, 24 December 2026; approved by the founder, FD-0079).**
  With the switch on, `/kids/mission` and its actions send the child to the home, and the home
  no longer plans or stores a mission. The board is the one invitation (LE2.02, LE2.12, FD-0077:
  no duplicate recommendations). Practice no longer offers "back to your adventure". Mission
  records already stored and the parent's mission pages are unchanged. Switch off: unchanged.
  See `docs/reconciliation/car1/sk-4-le-reconciliation.md`.
- **My Calendar holds the whole study plan (SK-4, LE5.02; completed in #67 Q7-b).** With the
  switch on, today's session is in My Calendar with everything it offers (topics, rounds, the
  "Where are we?" check, the practice test, "I did it", the test-day warm-up), and coming study
  days are dashed suggestions apart from the recorded school dates. `/kids/study` leads there, and
  the home has no study card. A topic the Brain rests is in no study session (Q7-d). Missed days
  are never shown or carried over. A practice test is not offered while the Brain holds one of
  its topics (planner decision 1). The readiness check keeps its Stage 47 eligibility (open
  question 331).
  - The payload guard (approved): the existing build check `scripts/build/check-trace-size.mjs`
    now also refuses a build when the committed or the staged copy of
    `mobile/pizzaShopPreviewPayload.json` is not the small placeholder. It never reads the
    working file, which a build legitimately fills. No new workflow; Pizza Shop is unchanged.
- **Holidays (#67 Q7-c): built, not switched on.** In a verified school or public holiday there is
  no invitation, study day, mission or reminder; every choice stays, and a day the parent adds
  counts. The seam is `src/lib/day-kind.ts`; it answers "unknown" for every day until the founder
  approves reading the gazetted dates (`src/curriculum/cra-inactive.test.ts`).
- **The My Progress tile reuses the clubhouse picture** until Astra supplies its own.
- **71 database calls** for the board (see above): there is no agreed latency budget yet.
- **An Afrikaans child can see an English topic name** when no Afrikaans name exists (the
  existing `browse.ts` fallback). Open question: what should the board show then?
- **The board has no "Read to me" yet** for weak readers (Foundation Phase).
- **The My Calendar tile duplicates the calendar strip** (NAV-02). Astra will settle the layout.
- **Layout in a short landscape window** is now covered by the bounding-box test above.
  Astra will settle the final layout.
- **The subject page shows the planner's invitation** (24 to 25 December 2026): one step in the
  subject the child chose, by the same Brain, rests and rules as the board. The class topic is not
  shown twice, and every topic stays a direct choice.
- **A My Progress icon** is needed (LE2.05). The page is built (`src/practice/child-progress.ts`): it
  says "on my own" only from the approved progress rules or, for Grade 6 fractions, the Learning
  Brain, on the child's own answers to questions new to them. A teacher still has to agree that
  these words fit those rules.
- **The Exam Centre's test patterns are drafts** (`data/exams/blueprints.json`): the page and
  every practice test carry the prototype banner until a teacher has reviewed them.
- **After a practice test** the result page offers the planner's own next step in that subject
  (LE4). It never reads the mark and says nothing about what the child can or cannot do.
- **The founder's check on a real phone**, and the phone screens still in the older look (see above).
