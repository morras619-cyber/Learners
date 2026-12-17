# WUI6 · Application-wide responsive reconciliation: inventory, audit and TeachingScene refinements

Branch: `wraggies-unified-candidate`. Standard: [universal design standard](../standards/wraggies-universal-design-standard.md) (issue #4). Coordination: issue #2.

Nothing here deploys, migrates, activates draft lessons or changes the MTL isolation guard. All measurements used a **local** server and database with **made-up** demo data only.

## 1. What WUI6 did

| Step                              | Result                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Astra's responsive Home (232868e) | Cherry-picked with its design record (9b9cd1c) onto the candidate. Two text conflicts (`AGENTS.md`, `mobile/WRAGGIES-VISUAL-STANDARD.md`) resolved by keeping the candidate's universal-standard sections and adding a pointer to `docs/design/home/README.md`. Astra's 36d8ae0 (a preview-trigger file only) was deliberately not brought in. All newer candidate changes kept. |
| Astra's further corrections       | None committed on `wraggies-v3-mobile` beyond 232868e at the time of writing. To be incorporated when handed over.                                                                                                                                                                                                                                                               |
| Screen inventory                  | Every web route (45) and every native screen (sample-rendered and code-only), sections 2 and 3.                                                                                                                                                                                                                                                                                  |
| Audit                             | 53 web screen patterns × 9 sizes (477 measurements) and 7 native screens × 8 sizes × 2 languages (112), section 4.                                                                                                                                                                                                                                                               |
| TeachingScene refinements         | Slim desk on narrow portrait, one connected lesson card on wider screens, Pizza Shop answer controls, section 5. Architecture kept.                                                                                                                                                                                                                                              |

## 2. Method

Maintainer-only scripts in `review/responsive/` (they refuse any host but `localhost`):

| Script         | What it does                                                                                                                                                                                                                                                                                                                                         |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `discover.cjs` | Crawls links (GET only) as visitor, parent, family device and each demo child (English and Afrikaans), and records every distinct screen pattern.                                                                                                                                                                                                    |
| `sessions.cjs` | Starts the screens a crawl cannot reach by link: practice, practice test, check-up, journey lesson, mission.                                                                                                                                                                                                                                         |
| `measure.cjs`  | Opens every pattern at the 6 principal formats plus 320×568, 568×320 and 360×800, and measures page overflow, clipped short text, tap targets (child < 44 px, parent < 24 px), text below 14 px (child) or 12 px (parent), heading and button fonts, content width share and page length in screens. Saves screenshots at the six principal formats. |
| `native.cjs`   | Renders the mobile sample app (react-native-web export) and visits Home plus the six destinations at 8 sizes.                                                                                                                                                                                                                                        |

Limits: browser simulation only, no physical devices; the native app was rendered through react-native-web, which is close to but not the same as iOS/Android; the Afrikaans switch did not take effect in the native harness (both runs rendered English), so native Afrikaans is **not yet audited**; native live screens need the backend and were inventoried from code only; `/consent` was not reached by the crawl (it needs a fresh parent mid-signup).

Evidence: contact sheets in [`wui6/`](wui6/) (each sheet shows the six principal formats left to right: phone portrait, phone landscape, tablet portrait, tablet landscape, desktop, ultrawide).

## 3. Screen inventory

### 3.1 Web (Next.js), all 45 routes

| Area          | Screens                                                                                                                                                                                                                                                                                                                 | Platforms                        |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Public        | `/`, `/login`, `/signup`, `/consent`, `/privacy`, `/terms`                                                                                                                                                                                                                                                              | Web                              |
| Family device | `/kids` (child picker), `/kids/[childId]` (PIN), `/kids/link` (link a phone)                                                                                                                                                                                                                                            | Web, installable home-screen app |
| Learner       | `/kids/home`, `/kids/subjects/[code]`, `/kids/topics/[id]` (with and without journey card), `/kids/practice/[id]`, `/kids/test/[id]`, `/kids/checkup/[id]`, `/kids/lesson/[skillId]`, `/kids/journey/[id]` (redirects to the lesson), `/kids/mission`, `/kids/quick`, `/kids/study`, `/kids/calendar`, `/kids/dress-up` | Web                              |
| Parent        | `/account`, `/account/notifications`, `/account/delete`, `/account/phones/new`, `/account/calendar` (+ `add/[id]`, `event/[id]`, `event/[id]/ready`, `plan/[id]`), `/account/children/new`, `/account/children/[id]` (+ `edit`, `class`, `delete`, `missions`, `tests`, `tests/[id]`, `checkup`, `learning`)            | Web only (no native parent area) |
| Admin         | `/admin`, `/admin/two-step`, `/admin/topics/[id]`                                                                                                                                                                                                                                                                       | Web only, staff                  |

### 3.2 Native (Expo, `mobile/`)

| Screen                                                                 | File                                                                                                                                                                             | Status                      | Responsive handling                                  |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | ---------------------------------------------------- |
| Home (Horizon)                                                         | `HorizonHome.js`, `AdventureHome.js`                                                                                                                                             | Sample-rendered             | Yes (Astra, 232868e)                                 |
| Practice Centre                                                        | `LearningCentre.js`, `PracticeCentreHeading.js`, `PracticeSubjectGrid.js`, `SubjectCarousel.js`, `SubjectOverview.js`                                                            | Sample-rendered             | Partly                                               |
| Exam Centre, Homework Helper, Learners World, Study plan, My clubhouse | `App.js` placeholders                                                                                                                                                            | "Preview, not connected"    | Bounded column only                                  |
| Question / practice desk                                               | `QuestionScreen.js`, `PracticeDesk.js`, `LessonScreen.js`                                                                                                                        | Sample                      | Yes                                                  |
| Live practice, check-up, learning centre                               | `LivePractice.js`, `LiveCheckup.js`, `LiveLearningCentre.js`, `LiveLearner.js`                                                                                                   | Needs backend; code-only    | **No window-size handling**                          |
| Sign-in / linking                                                      | `MobileAccess.js`                                                                                                                                                                | Needs backend; code-only    | Not checked                                          |
| Reading templates                                                      | `StoryReading.js`, `PoetryReading.js`, `DramaReading.js`, `InstructionsReading.js`, `DiaryReading.js`, `InformationReading.js`, `NewspaperReading.js`, `ReadingComprehension.js` | Approved templates, preview | Only `ReadingComprehension.js` reads the window size |
| Visuals                                                                | `GeometryVisual.js`, `PracticeVisual.js`, `FractionExplorer.js`                                                                                                                  | Sample                      | `FractionsUI.js` only                                |
| TeachingScene review                                                   | `review/teaching/`                                                                                                                                                               | Isolated review harness     | Yes (section 5)                                      |

## 4. Audit findings

### 4.1 Web measurements (worst value across the 9 sizes)

"Share" is how much of the window width the content uses at desktop (1440) and ultrawide (2560). The standard asks for no blank side rails.

| Area       | Screen                               | Desktop share | Ultrawide share | Overflow (px) | Text under minimum | Small targets | Heading font | Phone-landscape length (screens) |
| ---------- | ------------------------------------ | ------------- | --------------- | ------------- | ------------------ | ------------- | ------------ | -------------------------------- |
| public     | `/`                                  | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1.5                              |
| public     | `/login`                             | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1                                |
| public     | `/privacy`                           | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 2.9                              |
| public     | `/signup`                            | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1.9                              |
| public     | `/terms`                             | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1.4                              |
| device     | `/kids`                              | 25%           | 14%             | 0             | 0                  | 0             | nunitoSans   | 2.6                              |
| device     | `/kids/[childId]`                    | 22%           | 12%             | 0             | 0                  | 0             | nunitoSans   | 2.2                              |
| device     | `/kids/link`                         | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1.5                              |
| parent     | `/account`                           | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 7.8                              |
| parent     | `/account/calendar`                  | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 5                                |
| parent     | `/account/calendar/add/[id]`         | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 2.6                              |
| parent     | `/account/calendar/event/[id]`       | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 5.3                              |
| parent     | `/account/calendar/event/[id]/ready` | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 3.4                              |
| parent     | `/account/calendar/plan/[id]`        | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 5.7                              |
| parent     | `/account/children/[id]`             | 28%           | 16%             | 2             | 0                  | 0             | nunitoSans   | 8.1                              |
| parent     | `/account/children/[id]/class`       | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 2.8                              |
| parent     | `/account/children/[id]/delete`      | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1.4                              |
| parent     | `/account/children/[id]/edit`        | 64%           | 58%             | 0             | 0                  | 0             | nunitoSans   | 4.2                              |
| parent     | `/account/children/[id]/missions`    | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 2.8                              |
| parent     | `/account/children/[id]/tests`       | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1.4                              |
| parent     | `/account/children/[id]/tests/[id]`  | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 8.6                              |
| parent     | `/account/children/new`              | 64%           | 58%             | 0             | 0                  | 0             | nunitoSans   | 4.4                              |
| parent     | `/account/delete`                    | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1.8                              |
| parent     | `/account/notifications`             | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 5.2                              |
| parent     | `/account/phones/new`                | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1.6                              |
| parent     | `/account/children/[id]/checkup`     | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 5.4                              |
| parent     | `/account/children/[id]/learning`    | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 12.9                             |
| learner-en | `/kids/calendar`                     | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 4.7                              |
| learner-en | `/kids/dress-up`                     | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 3                                |
| learner-en | `/kids/home`                         | 98%           | 99%             | 0             | 19                 | 0             | nunitoSans   | 6                                |
| learner-en | `/kids/mission`                      | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 3.5                              |
| learner-en | `/kids/quick`                        | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1                                |
| learner-en | `/kids/study`                        | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1.3                              |
| learner-en | `/kids/subjects/[code]`              | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 4.1                              |
| learner-en | `/kids/topics/[id]`                  | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1.4                              |
| learner-en | `/kids/practice/[id]`                | 29%           | 16%             | 0             | 0                  | 0             | -            | 1.8                              |
| learner-en | `/kids/test/[id]`                    | 29%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 2.5                              |
| learner-af | `/kids/calendar`                     | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 2.1                              |
| learner-af | `/kids/dress-up`                     | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 3                                |
| learner-af | `/kids/home`                         | 98%           | 99%             | 0             | 19                 | 0             | nunitoSans   | 5.4                              |
| learner-af | `/kids/mission`                      | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 2.2                              |
| learner-af | `/kids/quick`                        | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1                                |
| learner-af | `/kids/study`                        | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1                                |
| learner-af | `/kids/subjects/[code]`              | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 4.1                              |
| learner-af | `/kids/topics/[id]`                  | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1.5                              |
| learner-af | `/kids/practice/[id]`                | 29%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 3.5                              |
| learner-en | `/kids/checkup/[id]`                 | 29%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1.8                              |
| learner-en | `/kids/topics/[id] (journey card)`   | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 2.2                              |
| learner-en | `/kids/lesson/[skillId]`             | 29%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1.8                              |
| learner-en | `/kids/journey/[id]`                 | 29%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 1.8                              |
| admin      | `/admin`                             | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 398.4                            |
| admin      | `/admin/two-step`                    | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 398.4                            |
| admin      | `/admin/topics/[id]`                 | 28%           | 16%             | 0             | 0                  | 0             | nunitoSans   | 7.6                              |

### 4.2 Native measurements (Home plus destinations, English)

| Screen                                              | Page overflow (px) by size                                                                               | Text under 14 px                                                     | Width share desktop / ultrawide |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------- |
| Home                                                | none                                                                                                     | 11 (phone portrait), 16 (phone landscape), 18 (compact); 1 elsewhere | 95% / 96%                       |
| Practice Centre                                     | 510 phone portrait, 56 phone landscape, 132 tablet portrait, 580 compact portrait, 332 compact landscape | 9                                                                    | 85% / 70%                       |
| Exam Centre, Homework, World, Study plan, Clubhouse | none                                                                                                     | 6                                                                    | 85% / 70%                       |

### 4.3 Findings, by severity

| #   | Finding                                                                                                                                                                                                                                   | Where                                      | Standard rule                                         |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------- |
| F1  | **Blank side rails.** Every web screen except Horizon Home and two parent forms is a fixed ~400 px phone column: 28% of a desktop window, 16% of ultrawide.                                                                               | 50 of 53 web patterns                      | No blank side rails; bounded, purposeful wide layouts |
| F2  | **Typography differs.** Web headings and buttons use Nunito Sans everywhere; Fredoka is used only on Horizon Home buttons.                                                                                                                | All web screens                            | Fredoka 600/700 for display headings and controls     |
| F3  | **Text too small on Horizon Home** (web and native): labels scale with the window and reach 8–13 px on phones and compact sizes ("Practice Centre", "4 steps · about 20 minutes"); the prototype badge is 11 px.                          | `/kids/home`, native Home                  | Child text ≥ 14 px                                    |
| F4  | **Native Practice Centre overflows sideways** on phones and tablet portrait (up to 580 px; the dev-preview stripe/banner runs past the edge).                                                                                             | `LearningCentre.js`                        | No horizontal overflow                                |
| F5  | **Native scenery stops at 1100 px**, leaving cream side areas on desktop/ultrawide (70% share).                                                                                                                                           | Native destinations                        | No blank rails                                        |
| F6  | **Phone landscape is header-heavy**: native header and Practice Centre sign fill the screen, subjects fall below the fold; web parent pages run 5–13 screens long, admin 398.                                                             | Native centre, parent learning page, admin | Landscape never a stretched portrait stack            |
| F7  | **Missing functionality on native**: Exam Centre, Homework Helper, Learners World, Study plan and Clubhouse are "preview, not connected"; there is no native parent area. On the web, Home names those three destinations as unavailable. | Native and `/kids/home`                    | One coherent feature set across platforms             |
| F8  | **Clipped label**: "Afrikaans Huistaal" subject chip is cut off at every size.                                                                                                                                                            | `/kids/practice/[id]` (Afrikaans)          | No clipping                                           |
| F9  | **2 px overflow at 320 px**: "Building confidence" pill.                                                                                                                                                                                  | `/account/children/[id]`                   | No overflow at 320                                    |
| F10 | **Live native screens and most reading templates have no window-size handling** (code review; not rendered).                                                                                                                              | `Live*.js`, reading templates              | All formats                                           |
| F11 | A decorative element extends past the right edge on learner and device pages but is clipped (no scroll). Low risk; confirm when F1 is fixed.                                                                                              | `/kids/*`                                  | —                                                     |
| F12 | Not yet audited: `/consent`, native Afrikaans, native live screens, physical devices.                                                                                                                                                     | —                                          | —                                                     |

No page errors, no failed loads, and no tap targets below the minimum were found on the web.

### 4.4 Preserved (not touched by WUI6)

Approved graphics, mascots, reading templates, the Pizza Shop benchmark, Horizon Home art, the MTL isolation guard and all educational interactions. No question, curriculum record, template, ID or learner record changed.

### 4.5 Proposed order of fixes (for founder and ChatGPT review; not started)

1. **Shared web page frame** (F1, F2, F6): one bounded layout component for learner and parent pages with phone, tablet and wide arrangements (e.g. practice question beside its picture and help on wide screens; parent report in two columns), Fredoka for headings and buttons. Roll out screen family by screen family: practice/test/check-up/lesson first, then learner hub pages, then parent pages, then admin.
2. **Horizon Home text floor** (F3): clamp scaled labels to ≥ 14 px, badge to ≥ 12 px. Needs Astra's/ChatGPT's agreement because it touches the approved Home.
3. **Native Practice Centre** (F4, F5, F6): remove sideways overflow, let scenery fill wide screens, compact landscape header.
4. **Small fixes** (F8, F9).
5. **Native live screens and reading templates** (F10), then the native Afrikaans and physical-device pass (F12).
6. **Feature parity** (F7) is a product decision, not a layout fix: which destinations to build next, and whether a native parent area is wanted.

## 5. TeachingScene visual refinements for ChatGPT design review

Same architecture (envelope, transitions, layout, inputs, `TeachingScene.js`, `Models.js`); no rebuild. Mathematical content, roles, accessibility labels and test IDs unchanged.

| Review finding                                              | Before (WUI5d)                                                                                 | After (WUI6)                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chalkboard too tall on compact portrait                     | Full 3:2 desk scene ≈ 260 px (31% of a 390×844 screen)                                         | Slim strip ≈ 84 px: mascot portrait beside the same chalkboard button. Same accessibility label and value, same editor. Opt-in `slim` prop on `PracticeDesk`; every other screen using the desk is unchanged. Used below 600 px wide in portrait.                                                                                                               |
| Models, explanations and actions separated on wider screens | Split: model in one column, reasons and action in the other; ultrawide: three separate columns | Two columns everywhere wide: **question** (desk and prompt) beside **one lesson card**. The card holds the picture, the maths, the reasons and the action together; on very wide lesson columns (ultrawide) the picture sits beside the reasons and action inside the same card with a soft divider.                                                            |
| Answer cards and keypad vs Pizza Shop                       | White keys with grey edge; beige boxes; plain buttons for choices                              | Cream (#FFFDF5) surfaces, soft teal outlines (teal at 28–38%), caramel bottom edge (#D7B88A), warm shadow, 16–18 px rounding, deep teal (#075353) digits and labels; selected state mint (#E1F4ED) with full teal outline; keys press down 2 px. Choices are now answer cards (≥ 64 px tall). Gold action button keeps its colour with a stronger caramel edge. |

Layout arrangements are now `stack` (portrait), `split` (landscape ≥ 560 px) and `wide` (≥ 1800 px and ≥ 1.9:1). The keypad is capped at 480 px wide so it never stretches across a wide card.

Checks: 14/14 layout tests (new: the card fits the lesson column; row cards keep visual ≥ 480 and side ≥ 280; narrow portrait uses the slim desk). Full render sweep: 420 screens × 11 sizes = 4,620 renders, 0 failures (no errors, no refused screens, no overflow, every target ≥ 44 px), every action kind tapped. 48 refreshed screenshots in [`review/teaching/screens/`](../../review/teaching/screens/) and the [review README](../../review/teaching/README.md).

Questions for ChatGPT: whether the slim strip should also apply to tablet portrait (currently full scene); whether the divider in the ultrawide card is wanted; and the exact teal outline strength.

## 6. What to check by hand

- Phone portrait TeachingScene: the slim strip opens the chalkboard editor and shows written working.
- Ultrawide TeachingScene: the picture and the reasons/action read as one unit.
- Keypad and answer cards beside the Pizza Shop preview.
- The audit contact sheets in `wui6/`, especially the blank rails on desktop and ultrawide.
