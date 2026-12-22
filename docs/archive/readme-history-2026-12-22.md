# Historical: README as it stood on 22 December 2026

> **Historical record, kept unchanged.** This is the project README exactly as it was before the
> business-grade consolidation of 22 December 2026 (founder directive,
> `docs/founder/directives/2026-12-22-business-grade-consolidation.md`). The current navigation
> page is the root `README.md`. Relative links below were written for the repository root, so
> some do not open from this folder. Sections other files still point to: "Build stages",
> "Demo family", "Important settings", "Curriculum content" and "Before launch".

---

# Learners

A mobile-first web app for South African learners in Grades 1-7, aligned to CAPS.
Parents sign up and monitor; children practise. **Early prototype: not for real users yet.**

## What you need installed

- **Node.js 22** or newer - https://nodejs.org
- **Docker Desktop** (runs the database and a fake mail inbox) - https://www.docker.com/products/docker-desktop

## First-time setup

```bash
npm install                      # download the project's libraries
cp .env.example .env             # local settings (safe defaults for your computer)
npm run db:up                    # start Postgres and the mail catcher in Docker
npm run db:migrate               # create the database tables
npm run db:seed                  # load grades, the Grade 4 topic map and the demo family
npx playwright install chromium  # browser used by the end-to-end tests (once)
```

## Everyday commands

| Command                | What it does                                                     |
| ---------------------- | ---------------------------------------------------------------- |
| `npm run dev`          | Start the app at http://localhost:3000 (reloads as code changes) |
| `npm run db:up`        | Start the database and mail catcher                              |
| `npm run db:down`      | Stop them (your data is kept)                                    |
| `npm run db:reset`     | Stop them **and wipe all local data**                            |
| `npm test`             | Run the fast unit tests                                          |
| `npm run test:e2e`     | Run browser tests against a production build (run `build` first) |
| `npm run lint`         | Check code for common mistakes                                   |
| `npm run typecheck`    | Check TypeScript types                                           |
| `npm run format`       | Auto-format all files                                            |
| `npm run check:config` | Check your `.env` settings without starting the app              |
| `npm run ci`           | Everything above, in the order CI runs it                        |

Caught emails (e.g. verification links) appear at http://localhost:8025.

## Parent accounts (Stage 2)

Parents sign up at `/signup` with email + password and must tick both agreement boxes. They get
a confirmation email; locally, open Mailpit at http://localhost:8025 to read it. After
confirming they land on `/account`, where they can see what they agreed to, withdraw consent,
and log out. Login is handled by the Better Auth library (argon2 password hashing, HttpOnly
cookies, same-site checks, rate limits); see `src/lib/auth.ts`.

## Children (Stage 3)

On `/account` a parent adds a child (nickname, grade, picture, 4-digit PIN, and ticks consent
for that child's data), edits details, and can set a new PIN. **"Set up this device for my
children"** turns the phone into a family device and logs the parent out. Children then open
`/kids`, tap their picture and type their PIN on a big keypad. A child's log-in lasts 2 hours
and covers only that child. 5 wrong PINs lock the profile for 15 minutes; a parent setting a
new PIN unlocks it. Parents can remove a device from their account page.

## Curriculum browsing and review (Stage 4)

Children see their own grade's subjects and topics (from the active curriculum version) on
their home screen. Learners see **approved** content only; draft and in-review content is also
shown while `ALLOW_DRAFT_CONTENT` is on, always with the "Prototype - content not yet
teacher-reviewed" banner. Retired content is never shown.

Admins review content at `/admin`: every topic and objective with its ATP page and CAPS
cross-reference, moving through **draft -> in review -> approved -> retired** (approving needs a
review step first). Each change records who and when, and goes in the audit log.

Admin accounts cannot be created on the website. Promote an existing account that has
confirmed its email:

```bash
npm run admin:grant -- person@example.com
npm run admin:revoke -- person@example.com
```

## Practice (Stage 5)

On a topic that has practice questions, a child taps **Start practice** and gets 10 questions,
one at a time: big answer buttons, or a number box with the number keypad. After each answer
they see whether it was right, the correct answer, and a worked step. At the end they see their
score and the XP they earned. Topics without questions say "No practice questions for this
topic yet."

- **Questions come from templates** (`src/practice/templates.ts`): code makes up the numbers and
  works out the answer, so answers are never typed in by hand. Which template is used for
  which ATP objective, and with which number ranges, is in
  `data/curriculum/grade4_maths_question_templates.json`, each with the ATP wording it is based
  on. All of them start as **draft**; admins can see three examples of each and review them
  at `/admin`.
- **Every answer is stored** (the answer given, right or wrong, time taken).
- **Mastery** (`src/practice/mastery.ts`) is careful: a topic is only marked "needs practice"
  after at least 6 answers over at least 2 separate sessions with fewer than half right, and
  only from the last 10 answers. One bad session never does it. Children never see this flag;
  it is for the parent dashboard (Stage 6).
- **XP** (`src/practice/xp.ts`): 10 XP for finishing a session, 5 more for doing better on a
  topic that needed practice, at most 50 XP a day (South African time). XP is only a number
  for now; it can never be bought, lost, or spent on anything but looks.

## Parent dashboard (Stage 6)

On `/account`, each child has a card: when they last practised, and this week's sessions, time
and number of topics (weeks start Monday, South African time). Tapping the child opens their
**progress page**:

- **Worth practising together**: only topics the cautious mastery rule has flagged (several
  answers over at least 2 sessions, mostly wrong), with a short explanation for the parent.
- **Topics** by subject and term, labelled "Getting started", "Building confidence" or
  "Strong" (never percentages). A topic only gets a label when every part the child has
  practised has reached it.
- **Recent activity**: the last 10 sessions ("7 of 10 right", or "Stopped after 4 questions").
- **Edit profile or change PIN** (the edit page is now `/account/children/<id>/edit`).

Time practised counts each answer for at most 3 minutes, so a phone left on a question does not
add hours. A **weekly summary** (`weeklySummary` in `src/dashboard/dashboard.ts`) is built from
the same data, ready for a weekly email once an email service is chosen; nothing extra is
stored for it. Locally, the demo child Lindi has made-up practice history so there is
something to see.

## Privacy and security (Stage 7)

- **Download a child's data**: on the child's Progress page, "Download <name>'s data" gives a
  JSON file with everything stored about that child.
- **Delete a child**: "Delete <name>'s profile", then type the child's name to confirm. The
  profile and all practice, progress, XP and log-ins are removed from the database.
- **Security headers** on every page (`next.config.ts`): the browser may only load scripts,
  styles, images and data from our own site, pages cannot be shown inside other sites, and
  https is enforced once visited.
- **Rate limits**: parent log-in and sign-up (login library), 5 wrong PINs lock a child for 15
  minutes, at most 20 PIN tries per family device per 15 minutes, 10 data downloads per parent
  per hour.
- **Authorization tests**: `src/authorization.db.test.ts` attacks one family's data from
  another family, child and device; `src/app/access-checks.test.ts` fails if any server
  action or private page forgets to check who is signed in.
- **Accessibility**: `e2e/accessibility.spec.ts` runs the axe checker (WCAG 2.1 AA) on every
  kind of screen and checks children's buttons are at least 48px tall.
- **Lighthouse** (mobile): results and how to re-run are in `docs/lighthouse.md`.

## More fun practice (Stage 8)

- **Start small, climb**: every question type has 3 levels. Level 3 uses exactly the ATP
  numbers; levels 1 and 2 use smaller numbers (for example 2-digit, then 3-digit, then 4-digit
  sums). Two right in a row moves up a level, a mistake moves down one; each objective
  remembers its level for next time. "Strong" is only shown at level 3. See
  `src/practice/levels.ts`; admins see an example at each level at `/admin`.
- **Pictures and tapping**: dots, number lines, place-value charts, sums in columns, fraction
  bars and bar models, drawn by the app (no downloads). At level 1 children tap one of 3
  answers; otherwise a big on-screen number pad.
- **The animal comes alive**: it bobs, jumps with stars for right answers and tilts its head
  after a mistake, with varied praise and a "Level up!" moment. Optional sounds (off by
  default). Phones set to reduce motion see no animation.
- **Dress-up**: XP unlocks hats and backgrounds at milestones (`src/lib/outfits.ts`). Nothing
  is spent, so nothing can be lost.

## The tutor (Stage 9)

- A teacher character (🧑🏾‍🏫) explains, one small step at a time, mostly with pictures:
  number lines with jumps, dots, place value charts, area models and fraction bars. The
  child's animal watches and cheers at the end. No voice yet; the child taps "Next".
- **"Show me how"** (before answering) works through a similar question with different
  numbers, so the child's answer is not given away. **After a mistake** the teacher walks
  through the child's own question; after a right answer, "See the smart way".
- The first time a child practises a topic, the tutor opens with an example.
- The methods are the ATP's calculation techniques (breaking numbers up, number lines,
  doubling and halving, rounding and compensating, inverse operations to check,
  estimation). Explanations for ideas the ATP gives no technique for are marked
  "our explanation" for a teacher to review. Every number is worked out by code, and a test
  checks every sum the tutor shows (`src/practice/tutor.ts`, `tutor.test.ts`).
- All tutor words are in `src/i18n/en.ts`, ready for an Afrikaans version. Admins see what
  the tutor says for each question at `/admin`.

## Afrikaans (Stage 10)

- Each child learns in **English or Afrikaans**, chosen by the parent when adding the child
  (and changeable on "Edit"). The parent's account shows each child's language.
- Everything the child sees follows that language: log-in, home, topics, questions, worked
  steps, the tutor, results and dress-up. The "Who is learning?" screen, shown before a child
  is chosen, says things in both languages.
- All words live in two phrasebooks, `src/i18n/en.ts` and `src/i18n/af.ts`. TypeScript checks
  they match, and tests check that Afrikaans questions use the same numbers and answers as
  English, contain no English words, and that every sum the tutor shows is right in both.
- **Draft Afrikaans:** written by Claude Code and not yet checked by a fluent Afrikaans maths
  teacher. Parent screens and legal documents are English only for now.

## Afrikaans curriculum names (Stage 11)

- An Afrikaans child sees "Wiskunde", Afrikaans topic names ("Heelgetalle: Vermenigvuldiging")
  and, under "Vir grootmense", the Afrikaans wording of each line. The yellow banner is in
  Afrikaans too.
- **Nothing is translated by us.** No Afrikaans 2026 Grade 4 ATP could be found online, so the
  names are copied word for word from the official Afrikaans CAPS (KABV Wiskunde Graad 4-6,
  `docs/sources/KABV_IF_Wiskunde_Gr4-6_2011.pdf`), each with its page number.
- A line gets Afrikaans only where the English 2026 ATP says the same as CAPS. 54 of 77 lines
  have official Afrikaans wording; the other 23 stay English (marked as English on the page)
  until we have the Afrikaans 2026 ATP. Open question 24 lists what to check.
- The names are in `data/curriculum/grade4_maths_afrikaans_names.xlsx` (built from
  `scripts/curriculum/g4-maths-caps-afrikaans.transcription.ts`). They load as **draft**, like
  the English. With drafts switched off (the live app), a topic shows its English name until its
  Afrikaans name is approved too.
- To load a corrected spreadsheet: `npm run curriculum:import-names -- <file.xlsx>`. As with the
  English, the import refuses to change wording already in the database, and refuses any row
  whose English does not match (so a name can never land on the wrong topic).

## Mathematics Grades 5, 6 and 7 (Stage 12)

- Children in Grades 5, 6 and 7 now see their own grade's Mathematics topics, term by term, with
  "For grown-ups: what this topic covers" copied word for word from the official DBE Annual
  Teaching Plans (ATP). Everything is **draft**, so the yellow banner shows, and the live app
  (drafts off) shows none of it until a teacher approves it.
- **Which plan each grade uses** (downloaded from the DBE website, in `docs/sources/`):
  - Grade 5: the **2026** ATP.
  - Grades 6 and 7: the **2023/24** ATP. The DBE has not published a 2026 plan for these
    grades. Every Grade 6 and 7 topic cites the 2023/24 document, and its Flags sheet says so.
- How it was copied: a script read the PDF tables, then every row was checked by hand against
  images of the pages, and every line was checked by a script to appear in the PDF. Every place
  where we had to make a choice, and every printing mistake in the plans, is listed in the
  "Flags" sheet of each spreadsheet (9, 9 and 10 flags).
- Spreadsheets: `data/curriculum/grade5_maths_2026_atp_topic_map.xlsx`,
  `grade6_maths_2023-24_atp_topic_map.xlsx`, `grade7_maths_2023-24_atp_topic_map.xlsx` (built
  with `npm run curriculum:build-g5-g7-maps` from `scripts/curriculum/g{5,6,7}-*.transcription.ts`).
- **Not yet:** practice questions (Grade 4 only), Afrikaans names (Grade 4 only), and the CAPS
  cross-check that Grade 4 has. Topics without questions say "No practice questions for this
  topic yet."
- New demo child **Thabo** (Grade 6, PIN 3579) to look at it.

## Mathematics Grades 1, 2 and 3 (Stage 13)

- Children in Grades 1, 2 and 3 now see their own grade's Mathematics topics, term by term, with
  "For grown-ups: what this topic covers" copied word for word from the official DBE plans.
  Everything is **draft** (yellow banner; the live app shows none of it until a teacher approves).
- **Which plan:** the **2023/24** ATP for all three grades. The DBE has not published a 2026 plan
  for Grades 1-3. Every topic cites the 2023/24 document, and each Flags sheet says so.
- These plans are laid out **per week** (Week 1 and 2 ... Week 9 and 10), not per topic. So:
  each bold heading row is a topic; a line printed in several weeks is stored once, and its
  "Concept" lists those weeks; formal assessment (SBA) is one row per term. Previous knowledge,
  DBE workbook pages and informal assessment are kept word for word in a "Weekly notes (not
  imported)" sheet for reviewers, but not loaded into the app.
- How it was copied: a script read the PDF tables, every page was checked by hand against page
  images, and a script checked that every line appears in the PDF. The only exception: Grade 3
  fractions are printed stacked (1 over 2), so we typed them as "1/2" by hand (flagged).
  Each spreadsheet has 11 flags, including possible slips in the plans.
- Spreadsheets: `data/curriculum/grade{1,2,3}_maths_2023-24_atp_topic_map.xlsx` (built with
  `npm run curriculum:build-g1-g3-maps` from `scripts/curriculum/g{1,2,3}-*.transcription.ts`).
- **Not yet:** practice questions, Afrikaans names and a CAPS cross-check for these grades.
- Demo child **Kabelo** (Grade 2, PIN 2468) now sees Grade 2 topics.

## Natural Sciences Grades 4-7 (Stage 14)

- Children in Grades 4, 5 and 6 now also see **Natural Sciences and Technology**, and Grade 7
  children see **Natural Sciences**, term by term, with "For grown-ups: what this topic covers"
  copied word for word from the official DBE **2026** plans (a 2026 plan exists for all four
  grades). Everything is **draft** (yellow banner; the live app shows none of it until a teacher
  approves).
- These plans have one table per strand (Life and Living; Matter and Materials; Energy and Change;
  Planet Earth and Beyond) and **do not print term numbers**. We took each strand as one term, in
  the order printed (flagged for a teacher to confirm). The printed duration (such as
  "2½ weeks") is kept; hours are not given in these plans.
- Objectives are the bullets under "Core Concepts, Skills and Values"; the bold sub-heading above
  them is the concept. "Remediation, revision and consolidation" and the formal assessment (SBA)
  rows are kept but are not shown to children as topics. Resources, informal assessment and the
  strand headings are kept in a "Weekly notes (not imported)" sheet for reviewers only.
- How it was copied: a script read the PDF tables, pages were checked by hand against page images,
  and a script checked that every topic, concept and objective appears in the PDF. One choice was
  ours (a Grade 6 line without a bullet became its own objective); it is flagged. Each spreadsheet
  has 6-8 flags, including footnote stars with no footnotes and a Grade 7 line that stops
  mid-sentence.
- **Please decide:** Grade 7 Term 1 "Sexual Reproduction" includes human reproduction, puberty and
  contraception, exactly as in the plan. Should children see these objectives in the app, or only
  parents (open question 28)?
- Spreadsheets: `data/curriculum/grade{4,5,6}_nst_2026_atp_topic_map.xlsx` and
  `grade7_ns_2026_atp_topic_map.xlsx` (built with `npm run curriculum:build-ns-maps` from
  `scripts/curriculum/nst-g*-2026-atp.transcription.ts` and `ns-g7-...`).
- **Not yet:** practice questions, Afrikaans names (an Afrikaans child sees the English subject
  name for now) and a CAPS cross-check.
- Demo children **Lindi** and **Anri** (Grade 4) and **Thabo** (Grade 6) now also see Natural
  Sciences and Technology.

## Social Sciences Grades 4-7 (Stage 15)

- Children in Grades 4-7 now also see **Social Sciences (Geography)** and **Social Sciences
  (History)**, as two subjects (the plan prints them as separate pages; flagged in case you want
  one subject). Each term has one CAPS topic per part, with "For grown-ups" copied word for word.
  Everything is **draft** (yellow banner; the live app shows none of it until a teacher approves).
- **Which plan:** the **2023/24** ATP for all four grades. The DBE has not published a 2026
  Social Sciences plan. Every topic cites the 2023/24 document, and each Flags sheet says so.
- These plans are laid out **per week**, like Mathematics Grades 1-3. Each week's "Content and
  concepts" cell is one objective; its concept lists the week(s) and the headings printed above
  it (for example "Week 2: People and places"). A cell printed the same in two weeks is stored
  once. Revision weeks, project submission and formal assessment are rows of their own, not
  topics. Skills, resources, informal assessment and mark breakdowns are kept in a "Weekly notes
  (not imported)" sheet for reviewers only.
- How it was copied: a script read every grid cell with the headings above it and the weeks
  below it, pages were checked by hand against page images, a script checked that every line
  appears in the PDF, and another that no grid cell was left out. The PDF does not always show
  where one point ends inside a cell, so line breaks were judged (the words are exactly as
  printed). One cell with spaced-out letters was typed by hand ("The contribution of:").
- Spreadsheets: `data/curriculum/grade{4,5,6,7}_ss_{geography,history}_2023-24_atp_topic_map.xlsx`
  (built with `npm run curriculum:build-ss-maps` from `scripts/curriculum/ss-*.transcription.ts`).
  Each has 7-10 flags, including possible slips in the plans.
- **Not yet:** practice questions, Afrikaans names and a CAPS cross-check.

## Life Skills Grades 4-6 (Stage 16)

- Children in Grades 4-6 now also see **Life Skills**. Each term lists the Personal and Social
  Wellbeing topics first, then **Physical Education**, then the **Creative Arts** topics, with
  "For grown-ups" copied word for word. Everything is **draft** (yellow banner; the live app
  shows none of it until a teacher approves).
- **Which plan:** the **2023/24** ATP for all three grades (the DBE has not published a 2026
  Life Skills plan). Every topic cites it, and each Flags sheet says so.
- The plan has two parts: Personal and Social Wellbeing with Physical Education (pages 1-4, one
  page per term) and Creative Arts (pages 5-12, two pages per term). Both are in one subject
  (flagged in case you want Creative Arts on its own). The Physical Education row is one topic
  per term, titled as the plan prints the row ("PHYSICAL EDUCATION"). In Creative Arts every
  week has its own list of CAPS topic names; weeks with the same list are one topic, and the
  names are joined with "; " (for example "Warm up and play; Improvise and create"). These
  titles repeat across terms; a teacher could give friendlier names later without changing
  the source wording.
- As before, each week's cell is one objective (concept = the week and any heading above it).
  Formal assessment weeks are assessment rows, not topics. "Basic hygiene principles" (printed
  across every term, apparently a COVID-19 addition), pre-knowledge, resources, informal
  assessment and test outlines are in a "Weekly notes (not imported)" sheet for reviewers.
- How it was copied: a script read every grid cell, pages were checked by hand against page
  images, a script checked that every line appears in the PDF, and another that no text on the
  pages was left out. Grade 4's Creative Arts pages have a stray line drawn through the Week 9
  column, which the script reads across. Five words split by the PDF's letter spacing were
  joined (for example "find h elp" to "find help"); each is listed in the flags.
- Spreadsheets: `data/curriculum/grade{4,5,6}_ls_2023-24_atp_topic_map.xlsx` (built with
  `npm run curriculum:build-ls-maps` from `scripts/curriculum/ls-*.transcription.ts`). Each has
  14-15 flags, including possible slips in the plans.
- Grades 1-3: see Stage 17 below.
- **Not yet:** practice questions, Afrikaans names and a CAPS cross-check.

## Life Skills Grades 1-3 (Stage 17)

- As you chose (option b), Grades 1-3 Life Skills come from the **CAPS document for Life Skills
  Grades R-3 (2011)**, not the COVID-era 2020 plans. Each term has the Beginning Knowledge and
  Personal and Social Well-being topics (for example "Me", "At school", "Healthy habits", "The
  weather"), then **Performing Arts**, **Visual Arts** and **Physical Education**. Everything is
  **draft**.
- CAPS gives hours per topic (kept, e.g. "6 hours") but no weeks. Each bullet is one objective,
  with its sub-points. "Religious days and other special days" (a heading with no content), the
  whole-term reminders (class calendar, weather chart, ...) and resources are kept for
  reviewers only.
- **Capital letters:** the PDF's hidden text loses some capitals ("topic: me" where the page
  prints "Topic: Me"). They were restored from the width of each printed letter, and pages were
  compared by eye with the page images. Two letters print the same width either way, so they
  were only made capital at the start of a line or after "Topic:"; flagged for the teacher.
- How it was checked: a script confirmed every line is in the PDF and that no words on the
  topic pages were left out; topic hours add up to each term's total.
- Spreadsheets: `data/curriculum/grade{1,2,3}_ls_caps_2011_topic_map.xlsx` (built with
  `npm run curriculum:build-ls-maps` from `scripts/curriculum/ls-g{1,2,3}-caps-2011.transcription.ts`).

## English and Afrikaans Grades 4-7 (Stage 18)

- Children in Grades 4-7 now also see **English Home Language**, **English First Additional
  Language**, **Afrikaans Huistaal** and **Afrikaans Eerste Addisionele Taal**, each from its
  official **2023/24** Annual Teaching Plan (no 2026 language plans are on the DBE website; every
  topic cites the plan). Everything is **draft** (yellow banner).
- A learner takes one Home Language and one First Additional Language. Since Stage 19 the parent
  chooses each child's **language subjects** ("English Home Language + Afrikaans First Additional
  Language" or the other way round) when adding or editing the child, and the child sees only
  those two (open question 31, decided).
- Each plan is a week grid with four skill columns. In each term every column is one topic,
  titled as printed ("LISTENING AND SPEAKING", "READING AND VIEWING", "WRITING AND PRESENTING",
  "LANGUAGE STRUCTURES AND CONVENTIONS"; in Afrikaans "LUISTER EN PRAAT", "LEES EN KYK", "SKRYF EN
  AANBIED", "TAALSTRUKTURE EN -KONVENSIES"). Each two-week cell is one objective, copied word for
  word with its bullets, ticks and bold sub-headings, under "Weeks 1-2" and so on. In Term 3 the
  creative writing project stage printed in the week column is kept too.
- Formal assessment tasks (oral, writing, tests) are assessment rows that children do not see.
  The baseline note, notes to the teacher and the term summary pages are kept word for word in
  each spreadsheet's "Weekly notes (not imported)" sheet.
- How it was copied: a script read every grid cell from the ruled lines of the tables, pages were
  compared by eye with the page images, and a second script confirmed that every printed word on
  every page is kept exactly once (the few differences are words the PDF prints letter by letter).
- Grades 1-3: see Stage 19 below.
- Spreadsheets: `data/curriculum/grade{4,5,6,7}_{english,afrikaans}_{hl,fal}_2023-24_atp_topic_map.xlsx`
  (built with `npm run curriculum:build-lang-maps` from
  `scripts/curriculum/lang-{english,afrikaans}-{hl,fal}-g{4,5,6,7}-2023-24-atp.transcription.ts`).

## English and Afrikaans Grades 1-3 (Stage 19)

- **Language subjects per child**: when adding or editing a child, the parent chooses "English
  Home Language + Afrikaans First Additional Language" or the other way round. The child sees
  only those two language subjects (in every grade). Stored as one more field on the child
  (`homeLanguage`, see the data inventory).
- Grades 1-3 now also have English and Afrikaans, from the **2021 revised** Annual Teaching
  Plans (written for catching up after COVID-19). They are the newest Foundation Phase language
  plans on the DBE website, so they are used and **labelled as the 2021 plan on every topic**.
  Everything is **draft** (yellow banner).
- The DBE publishes these plans **one file per term** (Afrikaans Huistaal: one file per year), so
  there is one spreadsheet per file. Each plan is a week grid: each "CAPS Topic" band (for example
  LISTENING AND SPEAKING, PHONICS, READING, WRITING, HANDWRITING; in Afrikaans LUISTER EN PRAAT,
  KLANKE, LEES, SKRYF, HANDSKRIF) is one topic, titled as printed, and each cell under it is one
  objective, copied word for word under "Week 1", "Weeks 2-3" and so on (plus the row's name
  where a topic has several rows, such as "Shared" or "Group Guided"). The suggested themes
  printed above the first topic are a topic of their own.
- Guidelines, resources, pre-requisite knowledge, assessment rows and checklists are kept word
  for word in each spreadsheet's "Weekly notes (not imported)" sheet only.
- **Gaps (flagged, not filled):** there is no Grade 3 English First Additional Language and no
  Grade 3 Afrikaans Huistaal plan on the DBE website, and two links give the wrong file, so
  Grade 1 Afrikaans FAL Term 4 and Grade 2 English HL Term 3 are missing. A Grade 3 child with
  Afrikaans as Home Language therefore sees no language subject yet (open question 32).
- How it was copied: a script read every cell from the ruled lines of the tables (cells spanning
  several weeks kept together), pages were compared by eye with the page images, and a second
  script confirmed that every printed word is kept. One song-and-rhyme row (Grade 1 Afrikaans FAL
  Term 2, page 3) is printed with overlapping tables and was **not** copied; it is flagged.
- Spreadsheets: `data/curriculum/grade{1,2,3}_{english,afrikaans}_{hl,fal}_2021_atp[_term{1-4}]_topic_map.xlsx`
  (built with `npm run curriculum:build-lang-fp-maps` from
  `scripts/curriculum/lang-{english,afrikaans}-{hl,fal}-g{1,2,3}[-t{1-4}]-2021-atp.transcription.ts`).

## Grade 7: EMS, Life Orientation, Technology and Creative Arts (Stage 20)

- Grade 7 now also has **Economic and Management Sciences**, **Life Orientation**,
  **Technology** and **Creative Arts**. The DBE has no 2026 plans for these, so they come from
  the **2023/24** Annual Teaching Plans and are **labelled as the 2023/24 plan on every topic**.
  Everything is **draft** (yellow banner).
- Creative Arts has one plan per art form (Dance, Drama, Music, Visual Arts), so it is four
  subjects. For now a Grade 7 child sees all four. As we understand the CAPS a school teaches
  two of the four, so the founder needs to decide whether parents should choose (open question 33).
- Each topic cell printed in a plan is one topic, titled as printed; where several cells are
  printed in one week, their names are joined with "; ". Neighbouring weeks with the same topic
  are one topic. Each content cell is one objective, copied word for word under "Week 1",
  "Weeks 2-3" and so on. In Life Orientation, each term's "Physical Education" row is its own
  topic.
- Assessment, examination, revision and school-closure weeks are kept as hidden rows (not shown
  to children). Resources, prior knowledge, informal assessment, days and dates, and the Visual
  Arts arrows and banners printed across several weeks are kept word for word in each
  spreadsheet's "Weekly notes (not imported)" sheet only.
- **To check (flagged):** the Life Orientation Term 4 assessment cell repeats Term 2's words
  (possible slip in the plan). Technology prints one Week 11 table headed only "TERM", loaded as
  Term 2. Life Orientation starts each term with "Basic hygiene principles", kept as printed.
- How it was copied: a script read every cell from the ruled lines of the tables (cells spanning
  several weeks or rows kept together, sideways text read in order), pages were compared by eye
  with the page images, and a second script confirmed that every printed word is kept.
- Spreadsheets: `data/curriculum/grade7_{ems,lo,technology,ca_dance,ca_drama,ca_music,ca_visual_arts}_2023-24_atp_topic_map.xlsx`
  (built with `npm run curriculum:build-g7-extra-maps` from
  `scripts/curriculum/g7-{ems,lo,technology,ca-dance,ca-drama,ca-music,ca-visual-arts}-2023-24-atp.transcription.ts`).

## Art forms and "In class now" (Stage 21)

- **Grade 7 art forms**: when adding or editing a Grade 7 child, the parent ticks **two** of
  the four Creative Arts subjects (Dance, Drama, Music, Visual Arts); the child then sees only
  those two. A Grade 7 child with no choice saved yet sees all four, and the parent's page says
  "not chosen yet". Other grades store no choice (moving a child out of Grade 7 clears it).
  Stored as one more field on the child (`artForms`, see the data inventory).
- **"In class now"**: classes are often ahead of or behind the teaching plan, so nothing is tied
  to the calendar. On a topic's screen the child taps "We're doing this in class"; the topic is
  then shown first: at the top of the subject (with a 📌) and on the child's home screen. Tapping
  "Not in class any more" removes it. One topic per subject; choosing another replaces it.
- The parent sees the child's "In class now" topics on the child's progress page and can choose
  them for every subject at once ("Choose what ... is doing in class": one list per subject,
  topics grouped by term with their weeks).
- Only topics the child may see can be chosen (own grade, own subjects, no assessment rows),
  and another family can neither see nor change them. Stored in a new table (`class_topics`),
  included in the data download and deleted with the child. It is never used to judge the child.

## Fractions check-up (Stage 22)

A first try at finding out **which part** of a topic is hard and **why**, for one topic in
depth: Grade 6 common fractions. The full method and its limits are in
[docs/diagnosis-method.md](docs/diagnosis-method.md).

- **Children** see a "Check-up" box on the topic's screen: about 12 questions, **no marks**,
  and an "I'm not sure yet" button. At most one check-up a day. Answers that match a common
  mix-up (e.g. 1/2 + 1/3 = 2/5) get a follow-up question, and so do wrong answers with an
  unexplained cause (an earlier-grade question). After enough evidence the child sees "My next
  steps" (also on their home screen): learn it, practise with hints, practise on my own, and
  show what you learnt (the next day).
- **Parents** get "See what the check-ups show" on the child's progress page. For each skill it
  shows a label, or **"Not enough evidence yet"**, with the number of answers and days it is
  based on. It also shows likely mix-ups with something to try together, a word-problem note,
  where the gap seems to start, improvement after practice, and an honest "how this works".
- Content (skills linked to ATP objectives, questions, 18 mix-ups, one lesson in English and
  Afrikaans) is in `data/diagnostics/grade6_fractions.json`. It is imported as **drafts** with
  the curriculum and shown with the prototype banner. The engine is in `src/diagnosis/`.
- Demo: Thabo (Grade 6) has 3 made-up check-ups that show adding fractions as "needs help",
  with the "adds tops and bottoms" mix-up.

## Maths questions for every grade (Stage 23)

Every Grade 1-7 Mathematics objective (1,037 of them) now has exactly one of three things:

- **Practice questions** (882 objectives, 1,008 links): 89 question kinds where the computer
  makes the numbers and works out the answer (counting, place value, the four operations,
  fractions, decimals, percentages, integers, exponents, patterns and flow diagrams, time,
  measurement, money, 2-D shapes and 3-D objects, angles, symmetry, transformations, graphs,
  mode/median/mean, chance). Grades 1-3 are short and picture-based (dots, bundles of sticks,
  clocks, shapes, number lines). Pictures are drawn in the page (no image downloads).
- **"Try this at home"** (113 objectives): things done away from the screen, such as measuring
  with real scales and jugs, drawing, building models, sorting real things and following
  directions. They are listed in each file's `activities` (no screen yet: Stage 24).
- **Still to build** (42 objectives): kinds we do not have yet, for example repeated addition
  (2 + 2 + 2), copying shape patterns, lengths of time on a 12-hour clock, laws of exponents and
  similar shapes. They are listed in each file's `later`, with the reason.

The links are data, in `data/curriculum/grade{1..7}_maths_question_templates.json`. Each link
quotes the objective's ATP wording (`basis`); a choice that is ours, not the ATP's (usually a
number range), is marked **NOT FROM ATP** for a teacher. Everything is a draft and shows the
prototype banner. A test (`src/practice/maths/mapping.test.ts`) checks that every objective is
covered once, and makes questions from every link at all 3 levels, in English and Afrikaans.

## Before launch (launch items)

- **Delete my account**: on the account page. The parent types their password and ticks a box;
  every child only they look after is deleted with them.
- **Two-step login for admins**: an admin must set up an authenticator app (Google
  Authenticator, Microsoft Authenticator and similar) on their first visit to `/admin`, and
  from then on log-in asks for a 6-digit code. They also get 10 one-time backup codes. Admins
  without it cannot open the admin area or change content status. Parents are not asked.
- **Old rate-limit records** (they contain IP addresses) are deleted after 24 hours.
- **Decisions for you** (nothing bought or switched on):
  [hosting and email](docs/decisions/hosting-and-email.md),
  [leaked-password check](docs/decisions/leaked-password-check.md).
- **Checklists for reviewers**: [lawyer](docs/review/lawyer-checklist.md),
  [teacher](docs/review/teacher-checklist.md).

## Important settings

`ALLOW_DRAFT_CONTENT` decides whether children can see curriculum content that no teacher has
approved. It is `true` on your computer and `false` by default in production. If someone sets
it to `true` in production, the app **refuses to start** (unless the override
`ALLOW_DRAFT_CONTENT_IN_PRODUCTION_I_UNDERSTAND=yes` is also set).

`NEXT_ENGINE_SHADOW` lets the next diagnostic engine (`src/learning/next`) run alongside the
Learning Brain on the same answers, for comparison only. Children and parents see nothing from
it. It is off unless set, and the app **refuses to start** with it on in production (not
approved yet; there is no override).

## Demo family (made-up, local and preview links only)

Parent `demo.parent@example.com`, password `demo-password-123`, with four children: **Lindi**
(Grade 4, lion, PIN 1234), **Kabelo** (Grade 2, giraffe, PIN 2468), **Anri** (Grade 4,
zebra, PIN 1357, learns in Afrikaans) and **Thabo** (Grade 6, rhino, PIN 3579). Log in as the demo
parent and tap "Set up this device for my children" to try child log-in. Lindi's calendar has a
Maths test 6 days after the seed runs (with a study plan, Monday to Thursday), a worksheet,
weekly netball, a school concert, a poster project, and one practice test she took 2 days
before. Demo admin:
`demo.admin@example.com`, same password; it asks for a two-step code. To get codes, add
this made-up key to an authenticator app: `NRSWC4TOMVZHGZDFNVXWCZDNNFXG2YLEMV2XA43FMNZGK5BQGAYQ` (or use a backup code: `demo1-backup`,
`demo2-backup`, `demo3-backup`; each works once until the next `npm run db:seed`). The demo
family is never created in production.

## Curriculum content

`data/curriculum/grade4_maths_2026_atp_topic_map.xlsx` is the Grade 4 Mathematics topic map,
copied word for word from the 2026 ATP (`docs/sources/`). It is **draft** until a teacher has
checked it. Grades 5, 6 and 7 (Stage 12), Grades 1, 2 and 3 (Stage 13), Natural Sciences
(Stage 14), Social Sciences (Stage 15), Life Skills (Stages 16-17), English and Afrikaans (Stages 18-19) and the Grade 7
extra subjects (Stage 20) have their own spreadsheets in the same format.
Corrections go into the spreadsheet; the import refuses to silently change wording
that is already in the database.

## Build stages

0. Scaffold - **done**
1. Schema and seed (Prisma, curriculum import, demo family) - **done**
2. Parent auth and consent - **done**
3. Child profiles and child login - **done**
4. Curriculum browsing and admin review - **done**
5. Practice loop - **done**
6. Parent dashboard - **done**
7. Privacy features and hardening - **done**
8. More fun practice (levels, pictures, animal buddy, dress-up) - **done**
9. The tutor (visual step-by-step explanations) - **done**
10. Afrikaans for children (per child) - **done** (Afrikaans parent screens: later)
11. Afrikaans curriculum names from the official Afrikaans CAPS - **done**
12. Mathematics Grades 5-7 topic maps from the official ATPs - **done**
13. Mathematics Grades 1-3 topic maps from the official ATPs - **done**
14. Natural Sciences and Technology Grades 4-6 and Natural Sciences Grade 7 - **done**
15. Social Sciences (Geography and History) Grades 4-7 - **done**
16. Life Skills Grades 4-6 - **done**
17. Life Skills Grades 1-3 from the CAPS - **done**
18. English and Afrikaans Grades 4-7 (Home Language and First Additional Language) - **done**
19. English and Afrikaans Grades 1-3, and parents choose each child's language subjects - **done**
20. Grade 7 Economic and Management Sciences, Life Orientation, Technology and Creative Arts -
    **done**. Every Grades 1-7 subject on the DBE plan pages is now loaded (as drafts).
21. Parents choose the Grade 7 art forms; "In class now" picker for children and parents -
    **done**
22. Grade 6 fractions check-up: skill map, mix-up detection, evidence rules, next steps for
    the child and an honest report for parents - **done** (first version, to be reviewed)
23. Mathematics questions for every grade: every Grades 1-7 objective has practice
    questions, a "try this at home" activity, or is listed as still to build - **done**
    (drafts, to be reviewed)
24. The Grade 6 fractions learning loop: lessons, practice with hints, re-checks, "learn it
    another way", the parent report over time and acceptance tests - **done** (24a-24f; the
    teacher review pack, 24g, is on hold) - `docs/specs/stage-24-fractions-learning-loop.md`
25. Questions for every other subject - `docs/specs/stage-25-questions-for-every-subject.md`.
    25a tap question formats (choose one, choose all, best explanation, put in order, match,
    word bank, true or false, spell it), a marking plan in English and Afrikaans, the import
    and review sheets (`npm run review:questions`) - **done**. 25b, Grade 6 Natural Sciences
    and Technology Term 1 (51 questions, drafts) - **done**.
26. The rest of Natural Sciences (and Technology), one grade at a time. 26a, Grade 6 Terms
    2-4 (183 questions, drafts; every Grade 6 NST objective now has questions) - **done**.
    26b, Grade 4 Terms 1-4 (180 questions, drafts; one objective classroom only) - **done**.
    26c, Grade 5 Terms 1-4 (222 questions, drafts) - **done**. 26d, Grade 7 Natural Sciences Terms 1-4 (387 questions, drafts; human reproduction left for the classroom) - **done**. 26e, Grade 7 Technology Terms 1-4 (96 questions, drafts) - **done**. Stage 26 complete.
27. Afrikaans from the official Afrikaans CAPS (KABV). 27a, official Afrikaans topic and
    objective names for every non-language subject, copied word for word from the KABV with its
    page (`scripts/curriculum/afrikaans-names/`, `npm run curriculum:build-af`); where the plan
    rewords CAPS or the KABV has no matching line, the app shows the English - **done**. 27b,
    a KABV word list (`data/questions/kabv-word-list.json`) and the science and technology
    questions corrected to use it; draft questions can have their wording corrected by an
    import - **done**. 27c, language subjects practised in their own language only - **done**.
28. English Home Language and First Additional Language Grades 4-7. 28a, short reading
    passages written for the app (shown above a question) and English Home Language Grade 6,
    Terms 1-4 (104 questions, 16 passages; listening and whole-text writing are classroom only)
    - **done**.
      28b, English Home Language Grade 4, Terms 1-4 (100 questions, 16 passages) - **done**.
      28c, English Home Language Grade 5, Terms 1-4 (99 questions, 16 passages) - **done**.
      28d, English Home Language Grade 7, Terms 1-4 (134 questions, 22 passages) - **done**.
      28e, English First Additional Language Grade 4, Terms 1-4 (104 questions, 16 passages) -
      **done**.
      28f, English First Additional Language Grade 5, Terms 1-4 (101 questions, 16 passages) -
      **done**.
      28g, English First Additional Language Grade 6, Terms 1-4 (101 questions, 16 passages) -
      **done**.
      28h, English First Additional Language Grade 7, Terms 1-4 (111 questions, 19 passages) -
      **done**. Stage 28 complete.
29. Social Sciences Grades 4-7, History and Geography, in English and Afrikaans (KABV words).
    29a, Grade 4 Terms 1-4 (151 questions: 93 Geography, 58 History; drafts) - **done**.
    29b, Grade 5 Terms 1-4 (163 questions: 78 Geography, 85 History; drafts) - **done**.
    29c, Grade 6 Terms 1-4 (168 questions: 82 Geography, 86 History; drafts) - **done**.
    29d, Grade 7 Terms 1-4 (174 questions: 90 Geography, 84 History; drafts) - **done**. Stage 29 complete.
30. Afrikaans Huistaal and Eerste Addisionele Taal Grades 4-7, in Afrikaans only.
    30a, Afrikaans Huistaal Grade 4, Terms 1-4 (117 questions, 16 passages; drafts) - **done**.
    30b, Afrikaans Huistaal Grade 5, Terms 1-4 (110 questions, 16 passages; drafts) - **done**.
    30c onwards (Afrikaans Huistaal Grades 6-7, Eerste Addisionele Taal Grades 4-7) moves to
    Stage 33 (founder decision: content and game stages alternate; see the
    [learning-experience plan](docs/specs/learning-experience-plan.md)).
31. School calendar, exam preparation and practice tests
    ([plan](docs/specs/stage-31-calendar-and-exam-preparation.md)).
    31a, past papers and test blueprints: OCR of the scanned DBE papers, 96 blueprints for every
    subject with a written test in Grades 4-7 (`data/exams/blueprints.json`, each number cited),
    common mistakes from the ANA reports ([research](docs/research/exam-blueprints.md); drafts) -
    **done**.
    31b, the family calendar: parents add tests, exams, projects, homework, sport and school
    events (weekly repeats, topics from the curriculum list, reminders 1, 2 or 7 days before);
    children see "coming up" and their week and tick homework and projects done; in the data
    download, deleted with the child, removed 3 months after the date - **done**.
    31c, study plans: worked out from each test's topics, the study times the parent sets
    (default Monday to Thursday, 20 minutes), sport days and the child's progress; more time for
    topics found hard; a day to go over everything before the test; adjusts after every session
    and missed day; parents skip or add days; the child's "Today's session" - **done**.
    31d, practice tests: started from a test or exam on the child's calendar (or the study
    plan's last day), shaped like the school test from its blueprint, at most 20 questions the
    app can mark for certain; no hints, a gentle clock, every answer explained at the end; the
    child sees "x out of y" and last time's mark; parents see marks per topic, kinds of
    mistakes, time taken and what to work on next, and can delete a test; kept apart from
    everyday practice - **done**.
    31e, wrap-up: the demo family's calendar, study plan and practice test, a walk-through
    browser test, screenshots (`docs/screenshots/stage31-*.png`) - **done**.
32. Daily missions, "Today's adventure"
    ([plan](docs/specs/stage-32-daily-missions.md), part of the
    [learning-experience plan](docs/specs/learning-experience-plan.md)).
    32a, the rules: 1 to 4 steps chosen from the study plan (tests take at most about
    two-thirds of the time, other subjects keep a place), check-up next steps, revision that is
    due (Remember for topics still being learned, Keep it strong for mastered ones), "in class
    now" and the next new topic; sized by the parent's study minutes and the child's own pace;
    5-question short rounds - **done**.
    32b, keeping the day's mission (South African days), steps ticked by activities from
    anywhere in the app (one activity ticks one step), "Carry on", swaps, a 10 XP bonus given
    once within the daily cap, the parent's switch; in the data download, deleted with the child
    and after 3 months; database and security tests - **done**.
    32c, the screens: the home card (in place of "Today's session", which comes back when
    missions are off), the mission screen, the animal's line after each step, the
    end-of-adventure screen; the parent's daily missions page (today's steps with reasons, the
    last 14 days) and switch; English and Afrikaans - **done**.
    32d, browser and accessibility tests, screenshots (`docs/screenshots/stage32-*.png`) -
    **done**.
33. Afrikaans Huistaal Grades 6-7 and Eerste Addisionele Taal Grades 4-7, in Afrikaans only
    (the rest of Stage 30; drafts, passages written for the app).
    33a, Afrikaans Huistaal Grade 6, Terms 1-4 (136 questions, 16 passages; drafts) - **done**.
    33b, Afrikaans Huistaal Grade 7, Terms 1-4 (143 questions, 20 passages; drafts) - **done**.
    33c, Afrikaans Eerste Addisionele Taal Grade 4, Terms 1-4 (122 questions, 16 passages;
    drafts) - **done**.
    33d, Afrikaans Eerste Addisionele Taal Grade 5, Terms 1-4 (160 questions, 17 passages;
    drafts) - **done**.
    33e, Afrikaans Eerste Addisionele Taal Grade 6, Terms 1-4 (160 questions, 16 passages;
    drafts) - **done**.
    33f, Afrikaans Eerste Addisionele Taal Grade 7, Terms 1-4 (173 questions, 18 passages;
    drafts) - **done**.
34. Different activity types ([plan](docs/specs/stage-34-activity-types.md), part of the
    [learning-experience plan](docs/specs/learning-experience-plan.md)).
    34a, the rules: quick challenge (5 questions from practised topics, 5 XP), memory
    challenge (things practised a week or more ago, no hints), mastery challenge (8 questions
    at the ATP's own numbers, no hints, once a day, a star at 7 of 8), puzzles; a mission's
    Remember step a week later is a memory challenge; database and family tests - **done**.
    34b, the screens for children and parents, English and Afrikaans - **done**.
    34c, Maths puzzles made by code: number chain, code breaker, number square, balance (24
    links to existing objectives; drafts) - **done**.
    34d, browser and accessibility tests, the demo child's star, screenshots
    (`docs/screenshots/stage34-*.png`) - **done**.
35. Grades 1-3 English Home Language ([plan](docs/specs/stage-35-grade1-3-english-hl.md)).
    35a, picture options (the phone's own emoji, words can be hidden), "make the word" with
    letter tiles, a hidden "Read to me" button for later recordings, Grade 1-3 limits (six-word
    instructions, 3 or 4 choices, short stories) - **done**.
    35b-d, 546 questions on 183 objectives (Grade 1: 183, Grade 2: 150 on Terms 1, 2 and 4,
    Grade 3: 213; drafts; 317 objectives classroom only, each with its reason) - **done**.
    35e, browser and accessibility test for a Grade 1 child, screenshots
    (`docs/screenshots/stage35-*.png`), the list of clips to record - **done**.
36. Grades 1-2 English First Additional Language ([plan](docs/specs/stage-36-grade1-2-english-fal.md);
    no Grade 3 FAL plan has been published, so Grade 3 waits).
    36a, 35 new picture-words for the FAL themes - **done**.
    36b-c, 488 questions on 216 objectives (Grade 1: 242, Grade 2: 246; drafts; 453 objectives
    classroom only, each with its reason) - **done**.
    36d, a note asking parents of Grade 1 FAL children to read along until recordings exist,
    browser test, screenshots (`docs/screenshots/stage36-*.png`), FAL first in the clip list -
    **done**.
37. Character artwork ([plan](docs/specs/stage-37-character-artwork.md)): our own code drawings of
    the 12 animals in four moods (idle, happy, thinking, cheering), on every child screen and the
    parent's animal choice; cheering for a finished mission, a level up and a new outfit; real
    artwork files can replace any drawing later (`public/characters/`, listed in
    `src/lib/character-art.json`); screenshots (`docs/screenshots/stage37-*.png`) - **done**.
38. Life Skills Grades 4-6; Grade 7 Life Orientation, EMS and Creative Arts theory
    ([plan](docs/specs/stage-38-life-skills-lo-ems-creative-arts.md)).
    38a-c, Life Skills Grades 4-6, 324 questions on 108 objectives - **done**.
    38d, Grade 7 Life Orientation (29 questions) and EMS (97 questions, plus five money sums
    the code works out) - **done**.
    38e, Grade 7 Dance, Drama, Music and Visual Arts theory, 120 questions - **done**.
    38f, the "never ask about the child" check, browser test, screenshots
    (`docs/screenshots/stage38-*.png`) - **done**. 27 sensitive objectives wait for the
    founder's decision (classroom only).
39. Grades 1-3 Life Skills ([plan](docs/specs/stage-39-40-grade1-3-life-skills-and-afrikaans.md)):
    Afrikaans names for 174 picture-words, then 447 questions in English and Afrikaans on 149 of
    596 CAPS objectives (Grade 1: 168, Grade 2: 144, Grade 3: 135); 12 sensitive objectives wait
    for the founder (open questions 77 and 79); browser test with a Grade 2 child in Afrikaans,
    screenshots (`docs/screenshots/stage39-*.png`) - **done**.
40. Grades 1-3 Afrikaans (same plan): 1,620 draft questions in Afrikaans on 540 of 1,616 ATP
    objectives (Huistaal Grade 1: 360, Grade 2: 363; Eerste Addisionele Taal Grade 1: 246,
    Grade 2: 261, Grade 3: 390); the Afrikaans read-along note for parents of Grade 1 EAT
    children; Afrikaans picture-words and instructions in the recording list; browser test,
    screenshots (`docs/screenshots/stage40-*.png`). Huistaal Grade 3 and EAT Grade 1 Term 4 wait
    for published plans (open question 80) - **done**.
41. Children's own phones ([plan](docs/specs/stage-41-child-phone-linking.md)): the parent
    shows a one-time code and QR code on their phone; the child types it (or scans it) on their
    own phone, which then shows only the children chosen for it; the parent can remove a phone
    at once. One shared device still works as before. Two home-screen apps, Learners and
    Learners Kids. Browser test with separate parent and child phones, screenshots
    (`docs/screenshots/stage41-*.png`) - **done**.
42. Written answers in practice tests ([plan](docs/specs/stage-46-written-answers-in-practice-tests.md)),
    built before Stage 42: Grades 4-7 type short answers in practice tests (a word, a short
    answer or a few sentences) and write longer answers on paper. The app marks a typed answer
    only when it matches an accepted answer; the rest waits for the parent, who ticks the
    marking guide's points on their own phone. 279 draft Grade 6 questions with marking guides
    (Natural Sciences and Technology, History, Geography, English HL and FAL, Afrikaans HL and
    FAL) and review sheets. Typed answers are kept in the test history (lawyer: open question
    82). Browser test with separate parent and child phones, screenshots
    (`docs/screenshots/stage46-*.png`) - **done**.
43. Ready for the test ([plan](docs/specs/stage-47-ready-for-the-test.md)), built as Stage 47:
    a "Ready for the test?" card for each test in the next two weeks (each topic: ready, nearly,
    needs work, not started, too early to tell; never judged from one session); a short
    "Quick check: where are we?" for the child with no clock and no score, which puts weak
    topics first in the study plan; a dress rehearsal two days before; "Help tonight" with two
    questions to ask at supper and a common mix-up to watch for; and free phone notifications
    (web push, no email or SMS) that the parent chooses, plus one friendly daily reminder on a
    child's phone when the parent switches it on. Browser test with separate parent and child
    phones, screenshots (`docs/screenshots/stage47-*.png`) - **done**.
44. Written answers for Grades 7, 4 and 5 ([plan](docs/specs/stage-48-written-answers-grades-7-4-5.md)),
    one grade at a time. **48a, Grade 7:** 434 draft questions with marking guides in ten
    subjects (Natural Sciences, Technology, History, Geography, EMS, Life Orientation, English
    HL and FAL, Afrikaans HL and FAL), with 10-mark summaries on paper for the June and
    year-end language tests. Life Orientation questions never speak to the child about
    themselves and never cover puberty or abuse (a test checks every file). Review sheets,
    Word documents, browser test with two phones, screenshots
    (`docs/screenshots/stage48-*.png`) - **48a done** (approved 8 December 2026); 48b (Grade 4)
    and 48c (Grade 5) **paused** while Stage 49 goes deep.
45. The Learning Brain, proven on Grade 6 fractions
    ([plan](docs/specs/stage-49-learning-brain.md)): help, then try again after every wrong
    answer in every subject; one evidence record per child and skill with four levels (getting
    it, can do it alone, remembers it, can use it); hands-on fraction pieces and other ways of
    teaching; transfer questions; a weekly rhythm and a weekly parent report; a pilot plan. No
    AI marking (founder decision). Plan approved 8 December 2026. **49a done** (help, then try
    again; approved). **49b built, waiting for review:** the Learning Brain for Grade 6
    fractions only - per skill, what the child did, what the answers show (on their own vs with
    help, unfamiliar questions only) and what we can say (provisional level, what is missing,
    slips vs a pattern, a later check, the next step), on a new parent page "What Learners
    knows"; and the cosmetic "Never gave up" sticker for persistence. **Next (plan version 2
    confirmed):** find the missing idea and teach it (`docs/specs/stage-49b-plan.md`), released
    only after a Grade 6 teacher's review (`docs/review/stage-49b-teacher-review.md`). **49b-2
    approved:** the evidence rules (ideas, the four cases, overlaps, the teaching record). **49b-3
    revised twice (plan sections 15 and 16; checked against CAPS and the 2023/24 ATP), waiting
    for review; 49b-4 not authorised:** the draft teaching content (8 ideas, explanations A and B with
    pictures, 17 idea checks, reason choices, EN/AF), the separation sweep, and the teacher review
    in Word (`docs/review/word/13-grade6-fractions-ideas.docx`); nothing shown to children.
46. S1, synthetic learner simulation (internal testing only;
    [spec](docs/specs/stage-s1-simulation.md)): made-up learners built from ten developmental
    dimensions and behaviours, answering the real Grade 6 fraction questions and judged by the
    real Learning Brain, then checked by an independent rule-based evaluator. No AI, no real
    learners, no database. Report: `docs/review/simulation/fractions-report.md`
    (`npm run sim:report`). **Built, waiting for review; not committed.**

Project rules for contributors (and for Claude Code) are in [CLAUDE.md](CLAUDE.md).
