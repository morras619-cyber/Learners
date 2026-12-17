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
