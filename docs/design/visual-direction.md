# Visual direction (from the founder, Stage 24)

The founder's reference images, to guide every screen from now on:

- `founder-brand-sheet.jpg`: logo, tagline, mascot, colours, typeface, design principles.
- `founder-mockup-lesson-screen.jpg`: how a lesson screen should look and feel.
- `founder-example-home-and-screens.jpg` and `founder-example-question-screen.jpg`: the "premium"
  standard to aim for (home, question, result screens).

## Brand

- **Name and tagline:** Learners. "Learn with confidence, one step at a time." "A CAPS-aligned
  learning experience that helps learners build skills, track progress and stay motivated."
- **Colours:**

  | Colour      | Hex       | Suggested use                                  |
  | ----------- | --------- | ---------------------------------------------- |
  | Deep teal   | `#105B56` | Headings, logo, main buttons                   |
  | Cream       | `#FFF7E6` | Page background                                |
  | Warm yellow | `#FFB84D` | Highlights, progress, stars                    |
  | Lavender    | `#8B80E8` | Second accent (e.g. one bar colour)            |
  | Coral       | `#E98270` | Third accent, gentle "try again" (never harsh) |

- **Typeface in the sheet:** Nunito Sans ("Clear. Friendly. Easy to read."). See decision 1
  below.
- **Mascot:** a round teal character with a leaf, a pencil and books; the mockup also shows an
  owl as a helper. See decision 2 below.
- **Design principles:** focused learning; motivating progress; safe and supportive; built for
  Grades 4-6 (the app also serves Grades 1-3 and 7).

## The lesson screen (mockup)

1. A back button (top left) and a **progress bar** with "4 of 7" instead of plain text.
2. The lesson title with the book icon.
3. A **helper speech bubble** (mascot + one short sentence), soft coloured background.
4. **Fractions written stacked** (3 above the line, 4 below), large, not "3/4". The current result
   is shown in a badge.
5. **Big rounded, slightly 3D bars** in the palette colours, with the label on the right.
6. **Something to do:** "Tap a whole bar to split it into 4 quarters", with tap hints on the bar.
7. A large rounded "Next" button at the bottom.

## Decisions (founder, Stage 24; open questions 50-53)

1. **Typeface:** Nunito Sans, stored in the project (`src/app/fonts/`, SIL Open Font License) and
   served by our own server. No other website is contacted. About 31 KB on the first visit.
2. **Mascot:** a placeholder drawn in code (`Mascot` in `src/components/kids/ui.tsx`) until the
   founder has final artwork they own.
3. **Tap-to-split bars:** later in Stage 24.
4. **Screens:** all child screens now; parent screens later.

## How it is built

Shared pieces live in `src/components/kids/ui.tsx`: the cream background, the back button, the
progress bar ("4 of 7"), the helper speech bubble, big rounded "3D" buttons and cards
(`BTN_PRIMARY`, `BTN_DONE`, `BTN_QUIET`, `CHOICE`, `cardClass`), and `FractionText`, which
writes fractions stacked (the text underneath is still "3/4" for screen readers and copying).
Colours are Tailwind tokens in `src/app/globals.css` (`bg-brand-cream`, `text-brand-teal`, ...).

## The premium pass (after the founder's examples)

- **Own icon set** (`src/components/kids/icons.tsx`): every subject, step and control has a
  drawn icon in one style. Emoji remain only where they are the content itself until we have
  artwork: the animal avatars, the dress-up hats and the counting pictures in questions
  (apples, balls).
- **Teal for the main action**, green only for "Check answer". Soft, layered shadows instead of
  thick borders. One corner size family (20-28px).
- **Home:** logo, XP, the child's animal; greeting; XP card with the next dress-up item; one
  big "Continue learning" card; subject tiles with icons.
- **Questions:** teal top band (logo, subject, close), grade + one segment per question + XP,
  the helper (check-up) or the child's animal (practice) "asking" the question in a speech
  bubble, hint pill, big white answer keys, "Your answers are saved as you go".
- **Every child screen** now uses this look: start, PIN, home, subject list, topic, lesson,
  check-up and practice questions, "Show me how", the end card and dress-up. Screenshots:
  `docs/screenshots/stage24-style-*.png`.
- **Topic names** in ALL CAPITALS are shown in sentence case on child screens
  (`displayTitle`), including capital words inside mixed names ("WHOLE NUMBERS: Division"
  shows as "Whole numbers: Division"); the stored curriculum wording is unchanged.

Not copied from the examples, on purpose (see open questions 54-55):

- **"12 day streak":** project rule, no loss-based streaks.
- **Bottom tab bar (Home, Learn, Goals, Progress):** the Goals and Progress screens do not exist
  yet.
- **A photo of a child as the avatar:** children only have animal avatars (privacy rule).
- **Handwritten headline font:** a second font costs more data.

## Moving pictures in "Show me how" (Stage 24, founder request)

The founder asked for motion that shows exactly how an answer is worked out. First example
(prototype, for approval before the rest): the equivalent-fractions question
("3/4 = 6/□").

- Step 1: the fraction as a bar, an empty bar below it, and the sum with a dashed "?" box.
- Step 2: each part of the bar is cut into smaller parts, the coloured parts are counted
  1, 2, 3... on the second bar, "× 2" appears on the top and the bottom, and the answer pops
  into the box. "Watch again" replays it.
- Built with plain SVG and CSS animation (`src/components/kids/anim/`): no video files, no
  animation library, nothing extra to download. Every number comes from the question's
  code-computed facts.
- Phones set to "reduce motion" see the finished picture straight away.
- A tutor step with no picture no longer shows an empty white box.
- Video: `docs/screenshots/stage24-motion-equivalent.mp4`; mid-way:
  `docs/screenshots/stage24-motion-equivalent-mid.png`; end state:
  `docs/screenshots/stage24-motion-equivalent-end.png`.

## Character artwork refresh (founder, 6 December 2026)

The founder shared a mockup of the question screen (lion in a hoodie, "Measurement" label,
question card, four big answer buttons) and a sheet of characters, expressions, frames, icons and
scenery. Decisions:

- **When:** a separate stage **after Stage 31** is finished; now Stage 36 in the learning-experience plan.
- **Animals:** keep the **12 animals** children choose from today (lion, giraffe, elephant,
  zebra, rhino, hippo, leopard, penguin, turtle, owl, butterfly, dolphin). The sheet has 7 of
  them; rhino, leopard, owl, butterfly and dolphin still need drawing in the same style, and
  its fox is not used.
- **Use:** full-body characters (home, end card), expression faces for the buddy's moods,
  frames, bubbles, subject tiles, round buttons, the star XP bar; scenery later and lightly.
- **Not used (project rules):** hearts (lives), treasure chests, gift boxes, diamonds and crowns
  (loot boxes or currency), the lightning "energy" bar; no hints in practice tests.
- **Still open:** who made the artwork and whether it may be used in a paid app (open question
  72); each character and face as a separate transparent file; a size budget per screen for
  mobile data.
- **Stage 37 (founder, 7 December 2026):** the artwork was made with ChatGPT. Until the lawyer
  questions are answered, the app uses our own code drawings of all 12 animals in four moods
  (`docs/screenshots/stage37-all-animals.png`). Real files can replace them one by one later
  (`public/characters/`, at most 30 KB each, see-through background). The teal mascot is for the
  logo and grown-up screens only; the crown hat stays because it is earned with XP.

## The website is for testing; the goal is a phone app (founder, 6 December 2026)

Learners runs as a website for now so everything is easy to test, but it will become a phone app
(open question 73). Screens are designed phone-first and must work the same when packaged as an
app: no hover-only actions, big touch targets, pictures sized for phone screens and mobile data.

## The Learners lion is the mascot (founder, 11 December 2026)

- **Picture:** `docs/design/mascot/lion-original.png`: a lion cub with round navy glasses, a blue
  hoodie with a yellow open-book badge, a backpack and books, giving a thumbs up. **The founder owns
  this picture outright** (stated 11 December 2026), so it is not held back by open question 72,
  which still covers the earlier ChatGPT character sheet.
- **Role:** the lion **replaces the teal code-drawn mascot** as the logo, on grown-up screens and as
  the **guide in the helper speech bubble** on child screens. Children still choose their own buddy
  from the 12 animals; the buddy lion is matched to him.
- **Name:** none yet; docs call him "the Learners lion".
- **Files:** web copies follow the real-art rule (see-through background, at most 30 KB each):
  `public/mascot/lion-head-192.webp` (head and shoulders, thumbs-up removed, soft round edge; the
  guide in speech bubbles, "Let's learn!" and the logo), `lion-full-256.webp` ("Who is learning?")
  and `lion-full-384.webp` (parents' front page). Home-screen icons (`public/icon-192.png`,
  `public/icon-512.png`, `src/app/apple-icon.png`) and `src/app/favicon.ico` show his head on a
  cream circle on brand teal. Placement: `docs/design/mascot/placement-spec.md`.
- **One lion per screen:** in "Let's learn!" the guide is the lion, so a child whose buddy is the
  lion does not also see their small buddy there. The buddy lion's code drawing keeps its own look
  (no glasses or hoodie) with a mane closer to the mascot's colour.
- **Still open:** open question 131 (icon size, the welcome screen, parent-page colours) and more
  expressions of the lion (thinking, cheering, a gentle "let's try another way"): spec section 4.

## The ten buddies (founder, 11 December 2026)

The founder shared ten finished characters (owl, lion, elephant, zebra, fox, rabbit, giraffe,
penguin, panda, rhino) and decided: **"We only keep the 10 mascots I shared now."** This replaces
the 12-animal list above.

- **Choice:** children choose from these ten only (`src/lib/avatars.ts`). Hippo, leopard, turtle,
  butterfly and dolphin are gone; a child who had one of them is moved to the lion (migration
  `20270513090000_buddies_ten`), and the parent can pick another buddy.
- **Pictures:** each buddy shows the founder's picture on every child screen and in the parent's
  picker (`public/characters/<animal>-idle.webp`, 384 px tall, see-through, at most 30 KB). The
  originals, lossless, are in `docs/design/mascot/buddies/`. The pictures are taller than wide
  and are fitted inside the round frames without stretching.
- **Faces (founder, same day):** a head-and-shoulders picture in two moods, normal and excited, for
  all ten buddies (`<animal>-face-idle.webp`,
  `<animal>-face-happy.webp`, 256 px, at most 30 KB; originals in `docs/design/mascot/buddies/faces/`).
  The round buddy (beside questions, on the home and dress-up screens, missions and check-ups)
  shows the face: normal while the child works, excited after a right answer or a cheer, and the
  calm normal face after a mistake (never a sad face). It still moves for its mood. The whole body
  stays on "Who is learning?", the PIN screen and the parent's picker.
- **Choose your buddy (founder mock-up, 11 December 2026):** when a child profile is added or
  edited, the ten buddies sit on a slider under a teal "Choose your buddy" band: swipe, use the
  arrows or tap a buddy; the one in the middle is chosen (name pill with a tick, orange dot).
  The lion starts in the middle. Each buddy is a real radio button, so the form works as before
  (`src/app/account/children/BuddyPicker.tsx`).
- **Code drawings:** kept only as a stand-in for the seven animals that had them, in case a picture
  is ever missing.
- **Still open:** the founder's mock-ups of how the buddies fit on each screen (sizes and hat
  positions may change); picture rights for the ten (open question 133).

## Soft Mint is the look of every learner screen (founder, 2 January 2027, FD-0133)

Soft Mint replaces the Sketchbook look below on every learner screen, website and phone. The page
structure, the sticky notes, the shared parts and the rules about one platform stay; the squared
paper, hand-drawn lines and hand-drawn buddies go. Values live in one place per platform, and a test
keeps them equal: `src/components/sketch/sketch.module.css` and `mobile/softMint.cjs`. Each child
sees their own buddy in Astra's approved welcoming pose. Design references: #66. The parent area does
not change. Not finished: screens are restyled in stages (#66).

## The Sketchbook look (replaced on 2 January 2027; kept as history) (founder, 24 December 2026)

The founder chose concept "D · Sketchbook" from the homepage concepts and approved it as
**the standard style for every page**: "This is approved. This is the standard style we would need
across every page. This is definitely our new look." Concepts and the approved page are on the
design canvas "Wraggies home page: three new concepts" (page "Sketchbook with our buddies").

- **The page is the child's own sketchbook:** cream squared paper (`#FFFDF6` with a faint teal grid),
  hand-drawn dark-teal ink lines, coloured sticky notes held by pins or washi tape, yellow
  highlighter under key words, buttons with a slightly uneven hand-drawn shape and a solid offset
  shadow. Colours stay the brand palette above, plus highlighter `#FFD99A` and mint `#BFE6DF`.
  Font stays Nunito Sans.
- **Home page layout:** the Wraggies logo top left; the child's own buddy beside "Hi <name>!"
  with a name tag; one invitation on a lined, taped note ("Let's find out together", Start and an
  equally clear Something else); the six destinations as pinned sticky notes. Only the child's own
  buddy appears on the home page.
- **Logo:** keep the Afrikaans "Wraggies · Nou verstaan ek!" logo (founder). A hand-drawn version
  in the same style is requested from Astra.
- **Buddies:** redrawn in the sketch style: felt-tip outline, textured crayon-like fills, transparent
  background. The approved model is the sketch lion, original at
  `docs/design/mascot/sketchbook/lion-idle-original.png` (1024 x 1536, see-through). The other nine
  buddies, more poses and the logo follow from the Astra brief (same style, transparent, same size).
- **Choose my buddy:** tapping the buddy, or the "Choose my buddy" button, opens a new
  "Choose my buddy" page. Buddies are unlocked with XP there (founder decision, option b).
- **Dress-up is retired; XP unlocks buddies only** (founder, 24 December 2026): "Hats get removed.
  XP only works for unlocking more buddies." Hats and backgrounds go, with the links to them from
  the home, mission and practice screens. Buddies have different XP prices, and some cost much
  more than others. Rewards stay cosmetic, with the small daily XP cap and nothing to buy with
  money.
- **Buddy stories** (founder, later): on "Choose my buddy", tapping a buddy shows a short text story
  about it before the child chooses. Stories are child-facing content, so they are written in
  English and Afrikaans and reviewed like other content.
- **Order of work** (founder agreed): first the child home page in the new look, behind its off
  switch; then the "Choose my buddy" page.
- **Rights:** the founder owns the rights to the new art, which Astra created (24 December 2026;
  open question 133; the tool-terms question in row 72 still applies).
- **Still open:** web copies of the sketch art must meet the real-art rule (see-through, at most
  30 KB; the first lion web copy is about 43 KB and needs resizing); the XP price of each buddy,
  and what children who already use a buddy keep, to be proposed to the founder before building.

### One platform, one look (founder, 24 December 2026)

"The whole platform should look the same overall. It doesn't help to have different graphical
looks in other sections. Yes, we can perhaps make it look a bit different, but the sticky notes
should be there. It needs to look like 1 solid platform and not differently."

Every child page uses the Sketchbook parts: squared paper, ink-teal hand-drawn lines, taped
lined notes for the main message, and pinned sticky notes for choices. A page may vary the
layout, but choices are always sticky notes with the same pins, colours, tilt and tap wiggle.

### Shared Sketchbook parts (24 December 2026)

The founder approved the rollout order (24 December 2026): subject and topic pages first, then
practice and questions, then lessons, check-ups and journeys, then the daily pages, then the
child picker and PIN. Every converted page builds from one shared set, so the pages cannot drift
apart:

- `src/components/sketch/sketch.module.css`: squared paper, the page column, the dashed Back
  button, the taped lined note, the ink buttons (`go`, `other`), plain paper cards, and the
  pinned sticky-note grid (tilt, pin colours, colours, opening pin-on and tap wiggle).
- `src/components/sketch/StickyNote.tsx`: a sticky note that wiggles on its pin when tapped and
  then opens its page, submits its form or runs its action; with reduced motion it acts at once.
- `src/components/sketch/SketchPage.tsx`: the page frame and Back button.

Converted so far, behind the intelligent homepage switch: the home page, the subject page (topics
as sticky notes, the class topic on a taped note) and the topic page (Start practice on a taped
note, other ways to practise as sticky notes). Parent pages are not converted: that decision is
open. With the switch off, every page is exactly as before.

### Calm Sketchbook for practice, teaching and assessment (founder, 24 December 2026)

> "The Sketchbook design is our official learner-facing visual standard. However, adapt its
> visual complexity to the purpose of each screen. Practice, teaching and assessment screens
> must remain calm, focused, accessible and educationally effective. Avoid unnecessary
> decorations, distracting animations or visual clutter around questions and teaching content.
> Continue using shared design components across phones, tablets and computers."

So question screens use the **calm** Sketchbook parts (`sk.calm`, `question`, `answer`, `key`,
`answerInput`, `check` in `src/components/sketch/sketch.module.css`, switched on by
`<CalmSketchLook>` in `src/components/sketch/QuestionLook.tsx`):

- fainter squares; the question on a plain paper note with a strip of tape;
- answers as flat sticky notes in one soft colour: no tilt, no opening animation, no wiggle,
  and they answer at once (a colour never carries a meaning);
- the only movement is a small press on a tapped answer or key, and only when the device
  allows motion;
- teaching panels (hints, worked steps, "show me how") keep their plain cards for now.

Hubs and menus (home, subjects, topics) keep the full Sketchbook, with tilt and tap wiggle.

### Teaching screens: lessons, check-ups and journeys (24 December 2026, for founder review)

Founder brief (24 December 2026): the design must support teaching, not only change the look;
room for pictures and interactive teaching; the child's buddy as a friendly teacher; no
unintended clues in diagnostic or independent questions; supported and independent learning
clearly told apart; approved teaching and evidence rules unchanged; phones, tablets and
computers in both languages. The redesign changes **looks only**: no Educational Brain
decision, evidence or marking rule was touched (the screens show what the server already
decides).

- **The buddy teaches.** In a lesson each step is a speech bubble from the child's own buddy
  (`.teacher`, `.speech`). In check-up and journey questions the buddy sits beside the question
  on the question note, calm (no animation, no mood change while answering).
- **Pictures get the room.** A step's picture sits on its own squared board (`.board`). On a
  phone it fills the width; on a computer (1024px and wider) words and picture sit side by side
  (`.lessonWide`, 5:7), so the picture is never squeezed.
- **Help and on-my-own are told apart by a tag** (`ModeTag`, `.tag`), with words and an icon,
  never colour alone:
  - _With help_ (bulb, dashed lavender border): worked example, hint, try-first.
  - _On my own_ (pencil, solid border): the check-up, lesson check, questions alone, memory
    check.
  - _Extra practice_ (star, amber): extra practice, never evidence.
    The tag words are the screen's existing approved wording; the mapping is in
    `TONE` in `src/app/kids/journey/[sessionId]/page.tsx`. Note: a check-up step called "Practise
    on my own" may still offer help after a wrong answer (existing rule); its tag follows its
    own words.
- **No clues.** Every answer note in a question looks exactly alike (same colour, border,
  weight, size, shadow); nothing tilts or moves; "not sure" never shows right or wrong in an
  on-my-own question. A browser test compares the computed style of every answer note.
- **The end of a sitting** is one taped note: buddy, honest message, progress (never a mark),
  XP, and one way on.

Founder decisions (24 December 2026, FD-0077): keep the three tags, with clear wording,
accessible colours and recognisable icons. The buddy stays beside "on my own" questions, neutral
and still (`.quiet`: idle face, no bob, no reactions; checked by a browser test). If an "on my
own" question gives a hint or help, a "with help" tag appears at once ("You had help with this
one" / "Jy het hulp met hierdie een gekry"; `showsSupported` in
`src/components/sketch/supported.ts`); the approved independence rules on the server are
unchanged. Formal assessments (the check-up) stay calm, offer no hint before answering, and have
no help tag.

### The question screen, quieter (founder on a real iPhone, 25 December 2026)

> "I feel severely overwhelmed with all the text."

Behind the same switch, looks only. A question screen shows the question, its answers, one optional
help and one progress sign ("Question 2 of 5", beside the ✕).

- **Gone from the question:** progress bar, grade, difficulty stars, challenge badge, subject name and
  "Your answers are saved as you go". The challenge and subject are the page's heading for screen
  readers; saving is mentioned only when an answer could not be sent.
- **Waits:** in practice the buddy appears once there is an answer. "No hints in this challenge" is
  said on the first question after opening or carrying on. The practice test's clock is a small line after the answers.
- **Kept:** prototype notice, ✕, the "with help" / "on my own" tag (now on the top line) and the still
  buddy (smaller) in check-ups, teaching sittings and tests (FD-0077).
- **Answers:** side by side only when each whole answer fits on one line there. Lists and sentences are
  20px, from the left, digits of one width. Help comes after the answers. No pin on the answers.
- `e2e/question-calm.spec.ts` checks inside every card, with the longest answers in the bank.

After an independent review (26 December 2026), one thing to do at a time:

- **A second mistake:** first only how it works (a long explanation one step at a time) with one
  button, "Try a new one"; then the new question alone. A worked step that only repeats the answer is
  left out. The drawn steps open when the child asks, also in a no-hints challenge.
- **Focus:** "Not quite", the explanation and each new question take the focus and are on the screen;
  an opened hint scrolls into view (no movement with reduced motion).
- **Teaching sittings:** "Question 2", a short "With help" / "On my own" tag, a small buddy and the
  question. The full sentence (with "no hints") is said once for each kind of step. A worked example
  stands alone first and stays one tap away.
- **The end of a round:** one button (stop for now); practise again and another topic are quiet words.
- **By age:** Grades 1 to 3 bigger question, answers and keys, and only praise after a right first
  answer. Grade 7 plain cards with an ink edge, no tape, no buddy beside a practice answer.

### Parent Centre: future visual direction (founder, 24 December 2026)

> "Regarding the parent pages: do not apply the full Sketchbook design to them. The Parent
> Centre should have a premium, modern, professional and graph-first design, retaining the
> Wraggies brand identity but tailored specifically to adults. Do not start redesigning the
> Parent Centre yet. Record this as its future visual direction."

Recorded only: no parent page changes until the founder starts that work. When it starts: the
Wraggies colours, logo and font; clean adult layouts led by clear graphs of what the child can
do alone, what is improving and what needs teaching; no sticky notes, tilt or squared paper.

### Calendar, study and practice tests (SK-4, 24 December 2026, approved by the founder, FD-0079)

Behind the same switch, with looks only. The events, plans, tests and marking are unchanged.

- **My Calendar.**
  - Each recorded school date is a paper card with a coloured edge for its kind: test (yellow),
    homework (lavender), project (mint) or event (coral). A ticked item fades slightly.
  - Day headings are hand-written labels, and today is underlined.
  - Today's suggested study is a taped note, so it never looks like a school date (LE5
    section 2).
- **Study.**
  - The buddy's words become plain paper notes.
  - Topics to practise are sticky notes; school-book revision is a plain card.
  - Back returns to My Calendar, where the study plan lives (LE5.02).
- **Practice tests and the "Where are we?" check.**
  - They use the calm question look: the question on plain paper, an "on my own" tag, and the
    child's own buddy, small, still and neutral, which does not react to answers (FD-0077,
    LE4.19).
  - The answer buttons look alike.
  - There are no hints and no right-or-wrong until the end.
  - The gentle clock never ends the test (LE4.20).

### Child picker and PIN (SK-5, 24 December 2026, approved by the founder, FD-0080)

With `INTELLIGENT_HOME` on, the child picker and the PIN screen use the Sketchbook paper. With it off, they
are exactly as before.

- **Picker:** each child is a pinned sticky note (colour by position) showing their animal and nickname.
  The heading, the parent log-in link and the link-a-new-code link are unchanged.
- **PIN screen:** a dashed "Not Lindi? Go back" link at the top, the child's animal in an inked circle, the
  greeting, four inked dots, and keys in the shared `key` style. The delete key is shaded.
- **Looks only.** The PIN check, the wrong-PIN wording (role=alert), the attempt limits and lock-out, the
  key labels for screen readers and the "no device" flow are unchanged. No new wording.
- Checked at 320, 390, 768 and 1280 px in English and Afrikaans. Every target is at least 48 px and nothing
  scrolls sideways (`e2e/intelligent-home.spec.ts`, SK-5 test).
