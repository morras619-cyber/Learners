# WUI6R · Universal responsive corrections

Branch: `wraggies-unified-candidate`. Standard: [universal design standard](../standards/wraggies-universal-design-standard.md). Audit it corrects: [WUI6 audit](wui6-responsive-audit.md). Coordination: issue #2.

Nothing here deploys, migrates, promotes the candidate, activates draft lessons, changes marking or touches the MTL isolation guard. Screens were measured on a **local** server with **made-up** demo data only.

## WUI6R.1 · Home: one set of controls, readable text, shared typography

### Duplicate controls removed (founder decision 4, audit F13)

The older Home content under Horizon repeated controls that Horizon already holds. Each was removed only after its destination and its live value had a home in Horizon:

| Removed older control                         | Where it lives now (Horizon)                                                                                                     |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Header logo, XP badge, buddy link to dress-up | Logo in the scene; XP in "Your XP" card below (same `0 XP` label); dress-up via **My clubhouse**                                 |
| Time-of-day greeting, `h1` "Hi …", grade pill | Sign: greeting is now the page `h1`, grade below it; time-of-day greeting heads the board when there is no adventure             |
| "Today's adventure" card                      | Mission board: title (or "Adventure done!"), steps or "n of m done", minutes, and one button: Let's go / Carry on / What you did |
| "My calendar" card                            | Horizon calendar strip (same `/kids/calendar`)                                                                                   |
| "Dress up" card                               | **My clubhouse** tile (same `/kids/dress-up`)                                                                                    |
| Bottom Log out                                | Horizon Log out (same switch-child action)                                                                                       |

Kept below Horizon, unchanged: the prototype banner, phone-reminder card, Your XP, today's study session, coming-up events, teaching journeys, Continue learning, In class now, Next steps, the subject list (`#subjects`), Quick challenge and the sound switch.

A side effect worth checking by hand: the old Horizon board always said "Let's go" and "n steps", even for an adventure already started. It now matches the old card (Carry on, n of m done).

Tests: the `.first()` workarounds added in WUI6 (2f8c161) are reverted, so each test again requires exactly one matching control. Two tests that used the removed controls now use the Horizon ones: the XP check reads the XP card, and the dress-up step taps **My clubhouse**. The buddy check finds the Horizon buddy by its `data-animal`.

### Text sizes and touch targets (audit F3)

| Item                     | Before                    | After                                         |
| ------------------------ | ------------------------- | --------------------------------------------- |
| Tile labels              | 9–11 px, cut off          | ≥ 14 px; two lines take room from the picture |
| Mission title and button | ≥ 10 px                   | ≥ 14 px                                       |
| Mission detail, calendar | 0.8 em (8–12 px)          | ≥ 14 px                                       |
| Bottom navigation        | 11–12 px                  | ≥ 14 px                                       |
| Grade on the sign        | 10–12 px on small screens | ≥ 14 px                                       |
| Prototype badge          | 11 px                     | 12 px (badge, not child reading text)         |
| Calendar and navigation  | 45–46 px tall             | ≥ 48 px (geometry in `mobile/horizon.cjs`)    |

Afrikaans compounds break at their real joins (Oefen-sentrum, Eksamen-sentrum, Huiswerk-hulp, Studie-plan) instead of mid-word.

Native Home (`mobile/HorizonHome.js`) gets the same floors; its labels may shrink to fit by at most 14 % (`minimumFontScale`). Both files are pinned by `mobile/tests/visualStandard.test.cjs`; their pins were updated under this WUI6R.1 approval.

**Documented exception:** at 568×320 (the smallest landscape size) the mission board is 72 px tall. It shows the title and the button at 12 px, and the detail line is read aloud but not shown. Every other size meets the 14 px floor.

Measured with `review/responsive/home.cjs` (English and Afrikaans, 8 sizes): no clipped text, no Home control under 48 px, exactly one Log out, one calendar link and one `h1`.

### Shared typography (founder decision 5, audit F2)

Fredoka 600/700 is now served by our own server for the whole web app (`src/app/fonts/`, cut to Latin including Afrikaans letters, about 16 KB per weight, SIL OFL). It is used for `h1`/`h2` headings, the shared action buttons (`BTN_PRIMARY`, `BTN_CHECK`, `BTN_QUIET`) and Horizon. Nunito Sans stays for everything that teaches, including answer choices, matching the native app and TeachingScene.

### Comparison screenshots ([`wui6r/`](wui6r/))

- `home-<lang>-<format>.jpg`: first screen before and after, six formats, English and Afrikaans.
- `home-full-<lang>-<phone-portrait|desktop>.jpg`: the whole page before and after, showing the removed duplicates.

## Astra ebcebf2 reconciliation (before WUI6R.2)

Founder instruction, 17 December 2026: Astra's graphical designs stay the visual foundation of
Wraggies. Astra's commit `ebcebf2` (responsive Practice Centre, subjects, lessons, Homework
Helper, Learners World, My Space, mascot selection, Practice Desk, keypad, Pizza Shop landscape
and shared website layouts) was brought into the candidate with a three-way cherry-pick against
Astra's own parent, so Astra's changes apply line by line instead of replacing whole files.

- **Applied as Astra wrote them (34 files):** `PageScene.js`, `pageLayout.cjs`, `CentreIntro.js`,
  App, LiveLearner, the Learning Centre and subject screens, LessonScreen, QuestionScreen,
  Workshop, BuddyPicker, MobileAccess, Pizza Shop, `KidsPage` with its CSS module, the web centre
  dialog in `Horizon.tsx`, the three-column subject grid on `/kids/home`, Astra's tests and
  screenshots. Claude's WUI6R.1 Home corrections are untouched (Astra's web changes are the
  dialog and subject grid only).
- **`mobile/PracticeDesk.js` (merged by hand):** Astra's wide arrangement (desk scene left at
  43%, question right; chalkboard beside the keypad) is combined with the candidate's desk:
  slim desk, column width and bleed, authored highlight rows, highlight state in the reducer,
  "clear my highlights" and the current tip wording. The wide arrangement is used only on
  ordinary practice screens: the TeachingScene column and the slim desk keep their own layout,
  and TeachingScene still passes `autoChalk={false}` (no automatic operation inference).
- **`mobile/wraggies-dashboard-baseline.json`:** only the Cape Home pins for `App.js` and
  `LiveLearner.js` move to the merged files. The earlier main-menu manifest is unchanged.
- **Review harness:** `review/teaching/prepare.sh` now also copies `PageScene.js` and
  `pageLayout.cjs`, which PracticeDesk imports. No answer keys, library or compiler are bundled;
  the MTL isolation guard is unchanged.
- **Formatting:** Prettier reflowed Astra's `docs/design/home/README.md` table spacing; no words
  changed.

### Visual regression against Astra's approved screens

[`wui6r-astra/astra-vs-candidate.webp`](wui6r-astra/astra-vs-candidate.webp): Astra's approved
capture on the left, the candidate after reconciliation on the right, same sizes (390×766,
744×372, 1024×760 sample learner; 844×390 Afrikaans website dialog). The sample learner screens
were captured with the same React Native Web approach Astra describes (a temporary copy with a
web-only `Image.resolveAssetSource` shim; nothing added to the app). Pixel difference: 0.2% to
1.9%, from anti-aliasing and the moving scenery. The website dialog matches Astra's; the Home
around it shows the approved WUI6R.1 corrections (single sign-out, larger labels). Made-up data
only. Not physical-device acceptance.

### Open points for the founder

- The sample (preview) app's old "DEVELOPMENT PREVIEW • sample learner" line is now Astra's
  "Sample learner" badge, with "Preview • sample content only" on the Practice Centre. Kept as
  Astra designed it; say if the stronger wording should return.
- The uncommitted WUI6R.2 layout experiment is kept in a local git stash and not applied.
