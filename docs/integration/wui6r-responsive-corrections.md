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
