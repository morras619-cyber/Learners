# Wraggies · universal responsive visual standard

Founder-approved direction for the learner home on iOS, Android, tablets and web. Applies to every future graphics update. This supersedes fixed portrait framing and opaque teal gutters. Keep the original Cape assets for recovery. The approved reference compositions below show placement. Text, names, badges and controls belong to the interface.

[Portrait reference · 863 × 1822](portrait.png) · [Landscape reference · 1672 × 941](landscape.png)

## Rule for ChatGPT, designers, engineers and reviewers

Every graphical change is a cross-format change. Supply and inspect portrait and landscape for phones and tablets, plus responsive desktop and browser widths, together in one review. Update shared art once and verify every surface. Include the same screenshots for unchanged surfaces and explain any intentional differences. An isolated mobile or web screenshot is insufficient for approval. Preserve all ten selected companions, both languages, readable type, screen reader order and reduced motion. Record source hashes, licenses, dimensions, clipping limits and physical-device findings. Require visual sign-off before promotion.

| Surface                  | Minimum review viewports in logical points or CSS pixels          | Arrangement                                                                     |
| ------------------------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Phone                    | 320×568, 375×667, 390×844, 430×932 and each reversed              | Stack in portrait, mission and calendar beside tiles in landscape               |
| Tablet and split windows | 600×960, 768×1024, 820×1180, 1024×1366 and each reversed, 800×800 | Reflow by available space and rotate during use                                 |
| Browser                  | 360×800, 1024×768, 1280×720, 1440×900, 1920×1080, 2560×1080       | Full-width panorama with a bounded working area. Preserve learner detail below. |

Check compact safe areas, sensor cutouts, home indicator, 100%, 150% and 200% type, long names, EN and AF, keyboard and touch. The default home fits in one view. At accessibility sizes allow content to flow before sacrificing readability. Let safe areas inset controls only. No flat edge bars, repeated seams, stretched faces, baked buttons or empty side rails. Keep the wood continuous behind the ivory navigation. Keep mission state, school calendar and all six destinations functional or honestly labelled when unavailable.

## Asset contract

- Deliver editable artwork separately from the application. Keep lossless sRGB PNG masters, transparent alpha for independent objects and opaque edge-to-edge scenery. Export mobile and web from the same source as WebP with alpha where needed. Record native dimensions and preserve aspect ratios for characters and icons. Prefer at least 2× intended render size for new assets. Target portrait 1290×2796, tablet 2048×2732 and wide 3840×2160 for future scenery, with extra width for wide crops. Never upscale a small source and label it a higher-resolution master.
- Current files in `mobile/assets/horizon/` are WebP. Portrait 863×1823 has rail at y=562, landscape 1672×941 at y=361. The rail anchors the mascot hem and bird. Keep mountain and bay in the central crop and foliage at edges. Keep the lower deck clear. Sign 1774×887 and mission 2200×715 use transparency. Keep names, grade and action copy live. The compass occupies the left 30%. Use a 1:1 tile shell and the existing illustrated inserts. Leave space for bilingual captions.
- Use Wraggies wordmark and “Nou verstaan ek!”, Fredoka 600/700 display, Nunito Sans content, teal #075353 for detail, ink #062C29, cream #FFF7E6 and gold #FDCB7E. See `mobile/WRAGGIES-VISUAL-STANDARD.md` for other approved surfaces. Aim for 48 logical units per touch target, minimum 44. Keep focus visible, accessible labels and equivalent actions.
- Implement using reusable layers. Share geometry and art across native and web. Never ship the reference screenshots as interactive backgrounds. Retain a static pose for reduced motion. Distinguish free decorative space from the safe region for actions. Never invent educational data to match a mockup.

## Implementation and checks

`mobile/horizon.cjs` calculates shared layout in screen units. The backdrop extends under safe areas and clips at the viewport. Keep the original rail height when replacing a background or update the measured anchor and tests. `mobile/HorizonHome.js` is mounted by AdventureHome for the sample and connected home. The sample has a language switch, sample badge and local mission. Connected controls retain sign-out and the existing service availability messages. Enlarged native text and insufficient space use the existing flowing dashboard. Educational pages and mission challenges can still scroll.

`src/app/kids/home/Horizon.tsx` and `Horizon.module.css` use the same assets and geometry for the authenticated website's /kids/home. A ResizeObserver updates frames on browser resize. Keep the existing learner sections, warnings, journeys, progress, events and profile tools below this first viewport. Practice links to subjects, Study plan to study, clubhouse to dress-up and My space to profile. The web app has no separate Exam Centre, Homework Helper or Learners World routes here. Those controls explain their availability. Do not supply fake results or activate services. Fredoka 600 and 700 are self-hosted copies from @expo-google-fonts/fredoka under the accompanying SIL license. Source art for the four new layers was generated for Wraggies against the approved compositions. The WebP assets and their Git hashes are in the repository and mobile/wraggies-dashboard-baseline.json. Preserve the approved reference images without editing them.

| Simulated implementation           | Portrait                         | Landscape                                                                |
| ---------------------------------- | -------------------------------- | ------------------------------------------------------------------------ |
| Phone browser                      | [390 × 844](checks/phone.webp)   | [844 × 390](checks/phone-wide.webp)                                      |
| Tablet browser                     | [768 × 1024](checks/tablet.webp) | [1024 × 768](checks/tablet-wide.webp)                                    |
| Afrikaans native layout simulation | [390 × 844](checks/native.webp)  | [568 × 320](checks/native-wide.webp)                                     |
| Desktop browser                    |                                  | [1440 × 900](checks/desktop.webp) · [2560 × 1080](checks/ultrawide.webp) |

These are development captures with synthetic data. Web captures use an isolated Next.js component fixture. Native captures use a React Native Web harness with simulated system insets. Neither is physical-device acceptance. No learner data was used.

From mobile run `npm ci`, `npm test`, `npx expo export --platform ios` and `npx expo export --platform android` in separate output directories. Run `node --test mobile/tests/horizon.test.cjs` from the root for geometry alone. Check web route types and TypeScript, then verify the authenticated home in a separately authorised test environment. Inspect both languages with long names, all ten companions, artwork loading and fallback, keyboard focus, screen readers, reduced motion and rotation. Test the web component with scrolling to details and returning to the top. Keep the site and native app together when reconciling these paths into the candidate.

At implementation review, mobile tests and both exports passed. TypeScript and lint on changed code passed. Full mobile lint reported existing errors in PopPressable.js and tests/pizza-source-trace.test.cjs. Physical devices, connected browser sessions and production release remain separate checks.

## Beyond Home · responsive learner screens

Apply the review matrix above to **every screen and every graphics update**, including modals, embedded games, loading states and error messages. Home remains the composition reference. Keep the same hierarchy, art, typography, languages and actions across formats. Rearrange related elements when the available space changes. Never enlarge a portrait screenshot to fill a landscape screen.

### Layout contract

- Draw scenery to the window edges. Keep faces, text, navigation, answers and touch targets inside the safe rectangle. Use cover cropping only for backgrounds. Use contain for foreground artwork and keep translated text separate from graphics. Check the crop with the notch on either side.
- In Expo, use `mobile/PageScene.js` and `mobile/pageLayout.cjs`. Home owns its own safe areas. Other pages place the safe area inside the artwork. Use current window dimensions, insets and font scale on each render. Keep the same component mounted when rotating so selected answers, the current buddy and working remain intact.
- At default text size, a short landscape window with at least 560 usable points or a window with at least 800 usable points can pair related panels. Short means less than 500 points of safe height with usable width greater than window height. Stack when font scale exceeds 1.2. The subject overview and sample lesson need at least 680 and 700 usable points respectively for paired panels. Check the actual content width before deciding how many tiles fit.
- Keep primary destinations visible together when they fit. Keep at least 44 points for touch controls. Let longer content scroll within the available area above navigation. My Space starts with buddy selection, followed by account and grade controls. Avoid fixed overlays that hide the final row. Test additional subjects, larger type and the software keyboard.
- A new foreground illustration must retain its aspect ratio and transparent or intentionally rounded edges. For a new asset, document the largest rendered width and height, supply enough source pixels for the target density, and record both portrait and landscape crops against the source sizes above. Never bake instructions, answers or labels into the art.

### Where to make changes

| Area                         | Implementation                                                                                                                                                                                                                                                                                                                                                              |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sample and connected learner | `mobile/App.js`, `LiveLearner.js`, `MobileAccess.js` and `CentreIntro.js`. Reuse the Home illustrations from `mobile/assets/adventure`. Keep preview and unavailable states truthful.                                                                                                                                                                                       |
| Practice and curriculum      | `LearningCentre.js`, `LiveLearningCentre.js`, `PracticeCentreHeading.js`, `PracticeSubjectGrid.js`, `practiceSubjectGrid.cjs`, `AdventureHeader.js` and `SubjectOverview.js`. Place the subject board beside the grid on wide screens.                                                                                                                                      |
| Working and lesson views     | `PracticeDesk.js`, `Workshop.js`, `LessonScreen.js`, `QuestionScreen.js` and `BuddyPicker.js`. Pair the chalkboard with the prompt and numeric editor with its keypad when space permits. These layout choices do not change assessment permissions.                                                                                                                        |
| Pizza Shop                   | `mobile/PizzaShopPreview.js` owns the safe native bar. `scripts/pizza-preview/math-first.css` uses the remaining WebView viewport. From 440 CSS pixels in landscape the order sits beside the equation and controls. Keep vertical overflow available for hints and very short windows. Preserve the audited ZIP and keep generated preview payloads out of source control. |
| Website                      | `src/app/kids/KidsPage.tsx` and its CSS module bound the reading area to 48rem and account for safe insets. In `src/app/kids/home`, update `page.tsx` for the subject grid and `Horizon.tsx` with its CSS module for centre dialogs. Web and Expo have separate renderers. Verify both.                                                                                     |

### Review evidence

[Practice portrait](checks/pages/practice-phone.png) · [Practice landscape](checks/pages/practice-wide.png) · [Practice tablet](checks/pages/practice-tablet.png) · [Homework](checks/pages/homework-wide.png) · [World](checks/pages/world-wide.png) · [Buddy selection](checks/pages/buddy-wide.png) · [Pizza prompt](checks/pages/pizza-wide.png) · [Afrikaans website dialog](checks/pages/web-homework.png)

The sample learner captures use a React Native Web harness with synthetic data and available content dimensions. At 390×766, 568×320, 744×372 and 1024×760 the six-subject sample, Homework and World fit without vertical scrolling. My Space intentionally scrolls to secondary settings. The Pizza capture uses the isolated game HTML at 744×312 in Chromium. At 560×240 the dialog can scroll vertically. The Afrikaans website dialog was resized in a local Next.js fixture from 320×568 through 2560×1080. These checks do not cover signed-in sessions, native WebView behaviour or physical-device acceptance.

Run `node --test mobile/tests/pageLayout.test.cjs mobile/tests/practiceSubjectGrid.test.cjs` from the repository root alongside the existing checks. Before release, rotate during a question, while typing, with a hint expanded and during buddy selection. Verify focus, VoiceOver, TalkBack, reduced motion, all ten companions, EN and AF, large type, and navigation back to Home on real devices. Review every affected web route with keyboard navigation and browser zoom.
