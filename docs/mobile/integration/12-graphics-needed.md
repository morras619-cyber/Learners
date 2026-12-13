# 12 · Graphics needed (register for ChatGPT)

Status: [PROPOSED]. Founder decisions, 12 December 2026: **ChatGPT is responsible for all mobile graphics, illustrations, animations and native visual design.**

**Claude supplies, for every item:**

- the data;
- the educational rules and any computed numbers;
- the EN/AF wording, including the spoken description;
- a JSON example of the data for each item.

**Claude does not draw anything.** Every place in documents 00–11 that needs drawing is marked **[GRAPHICS NEEDED – ChatGPT]** and listed here.

**What "drawing" means here:** the picture itself. That covers shapes, colours, layout, animation, art and icons. It never covers _what_ the picture shows: the numbers, which parts are shaded, the right answer, the words. That always comes from the server, so web and phone stay identical.

**Reference for how each item looks today:** the web drawing code, named in each section, together with the screenshots in `docs/screenshots/`.

---

## Rules for every graphic (founder, 12 December 2026)

1. **Text is never part of a picture.** Subject names, instructions, questions, answers, translations, labels, numbers on progress displays and every other functional word are **editable interface text**, drawn by the app on top of or beside the artwork. Claude can then change educational content or wording **without any picture being regenerated**.
2. **Educational diagrams whose values vary are drawn from structured data**, not from generated illustrations. Fraction bars, number lines, clocks, shapes, graphs and similar are rendered by code from the numbers the server sends, so they are always mathematically exact.
3. **Generated illustrations never replace an accurate diagram**, and never show or hint at an answer (for example, a picture that already shows the right number of apples).
4. **Progress indicators** are interface elements driven by server data, never baked into art. No percentages on child screens.
5. Every asset has a recorded **provenance** (who or what made it, when, for which purpose) and any open **commercial rights questions** are listed separately (section G).

## A. Question pictures (29 kinds)

These are sent as `visual: {kind, ...}` with each question.

- Web reference: `src/components/kids/Visual.tsx` and `MathsVisual.tsx`.
- Types: `src/practice/visuals.ts`.
- Claude adds `alt` (the spoken description, EN/AF) to every picture.
- A golden example per kind will be published in `docs/mobile/visual-spec-v1.md`.

| #   | Kind             | What the server sends                                                        | Graphics needed                                                  |
| --- | ---------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 1   | `fractionBars`   | a, b, d                                                                      | One bar of d parts; first a parts one colour, next b another     |
| 2   | `fractionStrips` | up to 4 strips {n, d, label}                                                 | Stacked strips, n of d shaded, label as stacked fraction         |
| 3   | `pie`            | slices {label, parts}; **Claude adds total**                                 | Pie chart with labelled wedges                                   |
| 4   | `grid`           | width, height, cells                                                         | Square grid with coloured cells (also used for the hundred grid) |
| 5   | `barModel`       | part, total                                                                  | Bar model: whole bar plus a known part and a "?" part            |
| 6   | `numberLine`     | numbers (null = "?"), step, forwards                                         | Boxes along a line with jump arrows "+step"/"−step"              |
| 7   | `roundLine`      | below, above, value                                                          | Line between two round numbers with a marker at value            |
| 8   | `dots`           | rows, cols                                                                   | Dot array, rows in alternating colours                           |
| 9   | `pairs`          | count; **Claude adds pairs and leftover**                                    | Dots grouped in pairs, leftover shown alone (odd/even)           |
| 10  | `objects`        | count, thing (8 kinds)                                                       | Count of a picture object (now emoji)                            |
| 11  | `bundles`        | hundreds, tens, ones                                                         | Base-ten blocks: flats, rods, units                              |
| 12  | `row`            | things[], marked                                                             | A row of objects with one highlighted (ordinal position)         |
| 13  | `placeValue`     | numbers[], highlightPlace; **Claude adds the column headings and digits**    | Place-value table (U/T/H/Th/TTh)                                 |
| 14  | `columns`        | a, b, op; **Claude adds the aligned digits**                                 | Column sum layout                                                |
| 15  | `shape`          | shape (19 names), sideLabels; **Claude adds which label goes on which side** | Flat shape with side labels                                      |
| 16  | `solid`          | solid (8 names)                                                              | 3-D solid with hidden edges dashed                               |
| 17  | `angle`          | degrees                                                                      | Angle with arc (square marker at 90°)                            |
| 18  | `lines`          | parallel / perpendicular / segment / ray / line                              | Line drawing                                                     |
| 19  | `circle`         | centre / radius / diameter / circumference / chord                           | Circle with the part highlighted                                 |
| 20  | `transform`      | move (translate / reflect / rotate)                                          | An "F" shape before and after the move                           |
| 21  | `cuboid`         | l, w, h, cubes                                                               | Cuboid with labelled edges and optional unit cubes               |
| 22  | `clock`          | hour, minute                                                                 | Analogue clock                                                   |
| 23  | `bars`           | bars {label, length}                                                         | Horizontal bars to compare length                                |
| 24  | `barGraph`       | bars {label, value, value2}, step, legend                                    | Bar graph (single or double) with axis                           |
| 25  | `pictograph`     | rows {label, count}, per, thing; **Claude adds the picture count per row**   | Pictograph with key                                              |
| 26  | `tally`          | rows {label, count}                                                          | Tally marks grouped in fives                                     |
| 27  | `table`          | top, bottom, columns (null = "?")                                            | Two-row input/output table                                       |
| 28  | `flow`           | input, ops[], output (null = "?")                                            | Flow diagram with arrows                                         |
| 29  | `stickPattern`   | pattern, stages[]                                                            | Matchstick or dot pattern stages                                 |

**Also needed:** a **fallback** for a kind the app doesn't know yet, e.g. a small "picture not available in this version" card. The question must still work without it.

**Not needed yet:** money, ruler, scale and thermometer pictures do not exist on the web either. Money questions are text only.

## B. Tap-question pictures

| Item                                             | What the server sends        | Graphics needed                                                                                                     |
| ------------------------------------------------ | ---------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Option pictures (1,037 questions)                | `options[].emoji`            | Show the picture on each option. Also on **match** and **order** questions, which the web currently misses          |
| Big question picture (823 questions)             | `picture: {emoji, word}`     | Large picture above the question; the word visually hidden when `showWords` is false (screen readers still read it) |
| Picture set                                      | 185 picture-words, now emoji | Optional later: one consistent picture set (about 200 images), because emoji look different on Android and iOS      |
| Reading passages (858)                           | `passage: {title, text}`     | Readable passage panel above the question                                                                           |
| Letter tiles, word bank, match pairs, order list | options / targets            | Tap controls (large, at least 48 px)                                                                                |

## C. "Show me how" tutor scenes and animation

- Sent as `steps: [{say, scene, mood}]`.
- Web reference: `src/components/kids/Tutor.tsx` and `anim/EquivalentAnim.tsx`.
- Claude adds every number the scene shows (e.g. partial products, groups and remainders, the animation's answer), so the drawing only places them.

| Scene kind                                                          | Graphics needed                                                                |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `lines` (coloured tokens: thousands, hundreds, tens, units, answer) | Lines of text with coloured place-value parts                                  |
| `jumps`                                                             | Number-line jumps revealed step by step                                        |
| `ruler`                                                             | Ruler with marks and labels                                                    |
| `dots` (with split)                                                 | Dot array split into parts                                                     |
| `groups`                                                            | Objects in groups plus leftover                                                |
| `chart`                                                             | Number chart with highlights                                                   |
| `area`                                                              | Area model, cells filled step by step with products                            |
| `bar`                                                               | Fraction bar model                                                             |
| `visual`                                                            | Any question picture from section A                                            |
| `anim: equivalent`                                                  | Animated "cut into more parts" for equivalent fractions; respect Reduce Motion |

Step text (`say`) and "step i of n" come from the server.

## D. Lessons and check-ups (Grade 6 fractions)

- Lesson steps use `fractionStrips`, `dots`, `hundredGrid` (sent as `grid`) and `pie` from section A. No new kinds.
- Fraction answer input is three boxes (whole / top / bottom). It needs a native input design.
- The "not sure" button, the hint panel and the greyed-out ruled-out choice (help step "again") all need styling.

## E. Buddy, mascot and reactions

| Item                                | What the server sends                                                    | Graphics needed                                                                                                                                    |
| ----------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Buddy (10 animals)                  | `avatarKey`                                                              | Buddy art and moods (idle / happy / thinking / cheering): ChatGPT's area. Mood art may already exist on the phone side; Claude only sends the mood |
| Mood                                | Server results (`correct`, `levelUp`, help open) plus the suggested mood | Animate the mood                                                                                                                                   |
| Lion mascot                         | —                                                                        | **Exists on the phone** (founder, 12 Dec 2026). No action                                                                                          |
| Star burst on a correct answer      | `correct`                                                                | Small celebration (respect Reduce Motion)                                                                                                          |
| "Never gave up" sticker             | `stickers`                                                               | Sticker art                                                                                                                                        |
| Dress-up hats (7) and backgrounds   | `outfitHat`, `outfitBackground`, unlock levels                           | Hat and background art; locked/unlocked states                                                                                                     |
| Sounds (right, try again, level up) | —                                                                        | Optional; off by default                                                                                                                           |

## F0. Home screen as it is today (founder screenshot, 12 December 2026)

**The graphics already exist on the phone. Nothing here needs drawing.** What is missing is **real data**: every item below is still demo data built into the app. The table shows what replaces each item and in which phase.

| On screen now                                                       | Today it comes from                                                                                 | Real data from (endpoint → existing service)                                                                                                                                           | Phase                                    |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Lion, "Learners" header, EN ⇄ toggle                                | App                                                                                                 | No change. The toggle should switch to the child's `language` from `/profile` (the server then sends questions in that language)                                                       | 3                                        |
| "Hi, Thabo!"                                                        | Built-in demo name                                                                                  | `profile.nickname` → `findLearnerSession`                                                                                                                                              | 3                                        |
| "Grade 6"                                                           | Built-in grade picker                                                                               | `profile.gradeNumber`                                                                                                                                                                  | 3                                        |
| Today's mission "Time Detective · Mathematics · ~1 min · Completed" | `daily.cjs` (4 rotating demo missions; answers and marking on the phone; "done" saved on the phone) | `home` / `mission` → `todaysMission`: real steps chosen from the child's own practice, check-ups, calendar and class topics; minutes from `stepMinutes`; done state kept on the server | 9 (title and status can show in Phase 5) |
| "Review mission ›" button                                           | Opens the built-in demo challenge                                                                   | `mission/steps/{i}/start` → `startStep` → a real practice session                                                                                                                      | 9                                        |
| Mission picture (calendar)                                          | App art                                                                                             | No change. The server sends the step kind (e.g. revise, practise, book); ChatGPT picks the picture per kind                                                                            | 9                                        |
| Practice Centre tile                                                | Built-in 3 fraction questions                                                                       | `subjects`, `practice*` → curriculum and practice services                                                                                                                             | 4–5                                      |
| Exam Centre tile                                                    | Placeholder                                                                                         | `tests*` → practice tests                                                                                                                                                              | 7                                        |
| Homework Helper tile                                                | Placeholder (camera off)                                                                            | **No backend yet.** Typed homework help is a separate feasibility study; photos need a lawyer and a cost decision. Keep it marked "coming later"                                       | Not planned                              |
| Learners World tile                                                 | Placeholder                                                                                         | Games served as practice sessions                                                                                                                                                      | 14                                       |
| Study plan tile                                                     | Placeholder                                                                                         | `study/today`, `calendar` → `todaysSession`, `childCalendar`                                                                                                                           | 8                                        |
| My clubhouse tile                                                   | Placeholder                                                                                         | `outfit`, `stickers`, XP total                                                                                                                                                         | 10                                       |
| "Upcoming school tests — School calendar not connected yet."        | Text                                                                                                | `calendar?from&to` → `childCalendar` (tests and exams the parent entered)                                                                                                              | 8                                        |
| Bottom tabs (Home, Learn, Homework, World, My space)                | App                                                                                                 | No change                                                                                                                                                                              | —                                        |
| (Not shown) "Prototype – content not yet teacher-reviewed"          | —                                                                                                   | Must appear on any screen showing real content while `showsDraft` is true                                                                                                              | 4                                        |

**First milestone on this screen:** the name, grade, language, buddy, the real mission card and the Practice Centre become real. The other tiles stay as they are, clearly labelled "coming soon".

## F. Screens (layout and art)

These need graphics, while Claude supplies the data and wording:

- Adventure dashboard and the centre tiles.
- **Learning Centre subject illustrations** (the original 3D subject art; outstanding). One picture per subject code, with the subject name as text outside the picture, because names differ by grade, language and Home Language/FAL.
- Today's mission card and mission screens.
- Subject and topic lists.
- Practice question screen, feedback, help ladder, finish screen.
- Progress display (no percentages).
- Practice test screens, including the written-answer box and timer.
- Calendar "coming up" and week view.
- Study plan "today".
- Clubhouse.
- Learners World and games.
- Parent Portal: see F2 below.
- Prototype banner: always visible when `showsDraft` is true.
- Login: link code, choose child, PIN pad.
- Offline states: "saved – we'll check it when you're online", "please connect", download progress.
- Error and "please update the app" screens.

## F2. Native Parent Portal screens (mobile roadmap, Phases 2b, 11 and 15b)

**[GRAPHICS NEEDED – ChatGPT]** for each screen below. Claude supplies the data and all parent wording from the server, so the app and website say the same thing.

- Welcome, register, verify email, sign in, forgot password.
- Family home: children cards; "add a child" (nickname, grade, buddy, PIN only).
- Switch to a child / hand the phone to a child (shared device), and the parent re-authentication screen to come back.
- Child report: subjects and topics, Brain insights ("Getting it / Can do it alone / Remembers it"), misconceptions in parent words, exam readiness, recommendations. **No percentages on child screens. Parent screens follow the existing parent wording rules.**
- Study plan and calendar, activity history.
- Devices: list, link a phone (code and QR), remove.
- Subscription (Phase 15b, after your decisions).
- Privacy and security settings, data export, delete account.

The **website** keeps its current look for now. Any future customer-website design is a separate request, and should share the same brand direction (`docs/design/visual-direction.md`).

## G. Provenance and rights

### Asset provenance (founder statement, 12 December 2026)

| Assets                                                            | Where                                        | Made by                                                   | Purpose                                                            | Status                                                             |
| ----------------------------------------------------------------- | -------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| Adventure dashboard artwork (9 pictures, including the landscape) | `mobile/assets/adventure/`                   | Generated with ChatGPT **specifically for Learners**      | Native app home                                                    | Founder statement recorded; per-file record to be added by ChatGPT |
| Ten selectable mascots                                            | `mobile/assets/` (mascot set)                | Generated with ChatGPT specifically for Learners          | Buddy choice, breathing animation                                  | As above                                                           |
| Temporary subject icons                                           | Ionicons (vector icon set bundled with Expo) | Open-source icon set                                      | Learning Centre placeholders until the subject illustrations exist | Open-source licence (MIT); to be replaced                          |
| Website buddies, lion mascot, picture-words                       | `public/`, `src/`                            | Drawn by Claude in code (SVG), recorded in `docs/design/` | Website                                                            | Recorded                                                           |

**Action for ChatGPT:** add a provenance file (for example `mobile/assets/PROVENANCE.md`) listing each asset file, the tool, the date and the purpose, and keep it current as art is added.

### Open commercial rights questions (separate; for you and, where needed, a lawyer)

1. Terms of use of the image tool used to generate the art: confirm that commercial use in a paid app is allowed under the account plan used, and whether any attribution is required.
2. Whether generated images can be protected as Learners' own (copyright in AI-generated images is uncertain in many countries, including South Africa); this affects stopping others from copying them, not our right to use them.
3. Similarity check: make sure no mascot or picture closely resembles an existing character or brand before release.
4. App-store listing rules on disclosing AI-generated content, if any apply at release.

These are listed in `docs/open-questions.md` row 133b for a decision before commercial launch.
