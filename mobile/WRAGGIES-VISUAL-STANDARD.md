# Wraggies mobile visual standard — founder-approved main menu

**Status: APPROVED — 16 December 2026.** The founder confirmed “The main menu is perfect.” The accepted implementation is commit [88780abfdef436ee37fd4efea69885a5b761e30b](https://github.com/morras619-cyber/Learners/tree/88780abfdef436ee37fd4efea69885a5b761e30b/mobile) on `learners-mobile-development`. The companion JSON manifest records the original Git blob IDs for audit/recovery. This is the source of truth, superseding earlier dashboard experiments in WRAGGIES-PREMIUM-UI.md.

## Non-negotiable visual rules

- Brand: Wraggies (no exclamation mark); tagline Nou verstaan ek!; approved full logo and wordmark. Nunito Sans throughout. Gold #FDCB7E, deep green-teal #075353, dark ink #062C29, soft gold #FDE2B6; cream #FFF7E6. Use the approved 3D gold and teal button graphics rather than inventing replacement colours or simulated flat shapes.
- Original 3D artwork: rich wood grain, sculpted bevels, realistic ropes, cream recessed tile frames, and matching lighting and rounded forms. Do not replace approved assets with flat placeholders or new unapproved illustrations.
- Maintain the dashboard's selected animated mascot, grounded feet and head clearance; greeting sign ropes meet the teal header; mission contents fit within the teal interior; pictures fill clipped recesses; labels stay on raised plaques.
- Exactly six dashboard feature tiles with original artwork and navigation. One calendar entry only, centered at 90% of available width, native ratio 1100:390, with the outer tiles painted in front of the overlapping ropes. No retired Upcoming school tests board.
- Keep image assets bundled as ordinary static Metro assets, with explicit bounds and readable fallbacks. Do not let intrinsic image size determine native control dimensions. Keep content in normal layout flow; avoid measurement-dependent child positioning. Preserve bilingual dynamic text, accessibility, larger-text layout and reduced-motion behaviour.
- Do not alter the approved dashboard composition, colour tokens or asset bytes without founder approval. Shared component extensions must preserve existing home behaviour by default.
- Educational pages must be visually coherent with the home but not decorative at the expense of legibility. Preserve approved genre-specific reading templates, question text, answers, marking, safety, curriculum and API behaviour. A landscape background is not compulsory behind learning content.
- Visual approval is a separate gate from automated checks. Preview on a real iPhone, review Afrikaans and English, small screens and enlarged text; verify navigation and resume before accepting each screen. Never use a passing source test as proof of appearance.

## Other screens — staged rollout

1. PC1 Practice Centre subject selector (first implementation in progress; pending device approval): real wooden title, subject-first carousel, preserve real unfinished sessions and draft warning.
2. PC2 Subject overview and term selection, PC3 topic lists and activity selection.
3. PC4 lesson, practice, check-up, feedback and results; preserve all approved reading genre layouts and pedagogical behaviour.
4. Other centres: exam, homework helper, world, study plan, clubhouse and calendar. Style empty/unconnected states honestly; do not imply missing functionality is implemented.
5. Account/access/settings and cross-screen consistency audit. Preserve secure connection and existing account flow.

Approve each page before moving to the next. The approved home remains frozen as the visual reference. This record covers the mobile app; no production deployment or website redesign is implied.
