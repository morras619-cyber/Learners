# Wraggies mobile visual standard — founder-approved main menu

**Status: APPROVED — 16 December 2026.** The founder confirmed “The main menu is perfect.” The accepted implementation is commit [88780abfdef436ee37fd4efea69885a5b761e30b](https://github.com/morras619-cyber/Learners/tree/88780abfdef436ee37fd4efea69885a5b761e30b/mobile) on `learners-mobile-development`. The companion JSON manifest records the original Git blob IDs for audit/recovery. This is the source of truth, superseding earlier dashboard experiments in WRAGGIES-PREMIUM-UI.md.

## Non-negotiable visual rules

- Brand: Wraggies (no exclamation mark); tagline Nou verstaan ek!; approved full logo and wordmark. Fredoka Bold (700) for display headings and Fredoka SemiBold (600) for controls, grade plaques and navigation labels; Nunito Sans for educational content, reading passages, questions, answers and explanations. Gold #FDCB7E, deep green-teal #075353, dark ink #062C29, soft gold #FDE2B6; cream #FFF7E6. Use the approved 3D gold and teal button graphics rather than inventing replacement colours or simulated flat shapes.
- Original 3D artwork: rich wood grain, sculpted bevels, realistic ropes, cream recessed tile frames, and matching lighting and rounded forms. Do not replace approved assets with flat placeholders or new unapproved illustrations.
- Maintain the dashboard's selected animated mascot, grounded feet and head clearance; greeting sign ropes meet the teal header; mission contents fit within the teal interior; pictures fill clipped recesses; labels stay on raised plaques.
- Exactly six dashboard feature tiles with original artwork and navigation. One calendar entry only, centered at 90% of available width, native ratio 1100:390, with the outer tiles painted in front of the overlapping ropes. No retired Upcoming school tests board.
- Keep image assets bundled as ordinary static Metro assets, with explicit bounds and readable fallbacks. Do not let intrinsic image size determine native control dimensions. Keep content in normal layout flow; avoid measurement-dependent child positioning. Preserve bilingual dynamic text, accessibility, larger-text layout and reduced-motion behaviour.
- Do not alter the approved dashboard composition, colour tokens or asset bytes without founder approval. Shared component extensions must preserve existing home behaviour by default.
- Educational pages must be visually coherent with the home but not decorative at the expense of legibility. Preserve approved genre-specific reading templates, question text, answers, marking, safety, curriculum and API behaviour. A landscape background is not compulsory behind learning content.
- Visual approval is a separate gate from automated checks. Preview on a real iPhone, review Afrikaans and English, small screens and enlarged text; verify navigation and resume before accepting each screen. Never use a passing source test as proof of appearance.

## Other screens — staged rollout

1. PC1 Practice Centre subject selector (first implementation in progress; pending device approval): premium wooden title, subject-first illustrated tiles, unfinished sessions below with real progress bars; see PC1 approval record. Preserve the draft warning.
2. PC2 Subject overview and term selection, PC3 topic lists and activity selection.
3. PC4 lesson, practice, check-up, feedback and results; preserve all approved reading genre layouts and pedagogical behaviour.
4. Other centres: exam, homework helper, world, study plan, My Progress and calendar. Style empty/unconnected states honestly; do not imply missing functionality is implemented.
5. Account/access/settings and cross-screen consistency audit. Preserve secure connection and existing account flow.

Approve each page before moving to the next. The approved home remains frozen as the visual reference. This record covers the mobile app; no production deployment or website redesign is implied.

## PC1 visual direction approved — 16 December 2026

Founder approved the illustrated Practice Centre mockup: “Choose your subject above, continue your learning below with a progress bar on each.” This supersedes the interim carousel-first implementation at 1e977d3. The mockup is a visual design target, not a source of real curriculum or learner data.

- Header: selected learner companion, sculpted wooden Practice Centre board, separate grade plaque, existing brand/home/sign-out controls.
- Subject section: cream beveled enclosure and compact illustrated subject tiles with cream captions. Use the actual grade/profile-specific subjects and exact server codes; do not infer subject grouping from the example artwork. No invented subjects or missing language options.
- Continue your learning: real unfinished sessions, correct subject art, bilingual text, question count and progress track for each; resume the original session ID. Progress means questions completed, never mastery. Retain content review disclosure.
- Asset-first sequence: PC1-A wooden title backdrop (blank transparent artwork); PC1-B cream panel and section plaque; PC1-C subject tile artwork using existing approved assets where suitable; PC1-D resume-card graphics and gold arrow; PC1-E integration, tests and real-device visual review. Approve each new graphic before integration. Keep dynamic text out of graphic files. Preserve existing connected learning behaviour and the approved home.
- No implementation changes in this approval-record commit. The previously committed interim PC1 preview is not the approved mockup implementation.

## Typeface approval — 16 December 2026

The founder approved the Fredoka trial: “Save this font. I like it.” Fredoka Bold (700) and SemiBold (600) are now the official display typography for all mobile build configurations. Nunito Sans remains the educational content font. The shared displayTypography.js tokens are the canonical source for future UI work. Preserve the exact approved preview appearance; no new artwork, layout, content, data or navigation changes. The historical dashboard fingerprint remains enforced after reversing the approved typography-only substitutions. The approved trial commit is 77b922f084222b9bc781d69281910fe1d12c2705. PC1 artwork may resume using this typography standard. No production deployment is implied.

## Tap feedback trial — pending founder review

Try a subtle, responsive visual pop in the mobile preview: shrink to 96% on touch-down in 65ms, then spring back on release. Preserve the same hit targets, existing pressed styles, accessibility, navigation and layout. Use the existing reduced-motion and app-state policy. No artificial navigation delay, audio, vibration, extra packages or educational feedback changes. Initial coverage: home tiles and calendar, shared gold/teal buttons, account and app navigation, subject carousel, subject/term/topic controls and resume cards. Existing learning answer animations remain unchanged. Review on-device before enabling the new effect in production or extending it across remaining controls.

## PC1-A artwork approved — 16 December 2026

Founder approved the clean-edged, text-free three-plank wooden board with leaves, metallic studs, blank cream grade plaque, books and pencil cup. Use the exact approved design (no baked-in titles or grade numbers); mobile asset is trimmed and converted to transparent WebP, 1100 × 608. Keep Fredoka title and grade labels dynamic in both languages. The first integration changes only PracticeCentreHeading, not the existing subject carousel, unfinished sessions, dashboard, learning content, or navigation. The founder uploaded the approved 1100 × 608 transparent WebP at mobile/assets/practice-centre/practice-heading.webp (blob 81635a09ed848b12c39bdd4563648800797c5116). The native fallback remains available for image errors and enlarged text. PC1-B and subsequent graphics remain unapproved/pending; no production deployment. Real-device visual sign-off is required after artwork upload.

### PC1-A iPhone rendering correction

The founder's first live screenshot showed the heading artwork overflowing at intrinsic image dimensions, with text detached from its intended slots. Use explicit numeric width and height on both the image and its clipped container, maintaining the 1100:608 aspect ratio. Align the title with the clear upper wooden plank and the grade with the cream plaque, using the actual trimmed image as reference. Do not substitute absolute-fill-only styles on React Native Image components. Asset bytes and all other screens remain unchanged. Automated checks enforce these constraints; on-device verification is still required.

## PC1-B/C artwork approved — 16 December 2026

Founder approved cream subject board and all 12 blank-caption subject graphics, including the corrected numbered calculator and separate Afrikaans/English, Technology, EMS, Geography and History. Asset filenames are board, languages, math, science, social, creative, life, english, afrikaans, geography, ems, technology, history.webp under mobile/assets/practice-centre/subject-art. Board 960×565; tiles 480×480, transparent, aspect preserved. PracticeSubjectGrid replaces the oversized carousel when the complete artwork set is uploaded. Until then, 1-pixel bootstrap assets intentionally retain the existing working carousel. Keep two languages separate, preserve HL/FAL labels and original curriculum IDs, group Social Sciences (History and Geography) and Creative Arts (only assigned disciplines), preserve draft warnings and resume cards below. No new subjects, no change to main menu or learning APIs. PC1-D resume-card design and landscape/mascot composition remain separate work. Verify on iPhone after upload.

### PC1-B/C asset upload complete

The founder-uploaded ZIP was extracted directly from GitHub; all 13 WebP files passed archive CRC, alpha and dimension checks. The original ZIP is retained for provenance. The subject grid is now enabled by the bundled artwork; device visual approval remains pending.

## PC1-D — Practice Centre polish, 16 December 2026

Founder approved the separate alpine valley landscape and dynamic 3D progress bar assets. The connected Practice Centre root uses the new background only when the actual landscape asset is present, preserving all other screens and the approved dashboard. Carry on uses the original round.topic.subject.code for subject artwork, not the text or language of the title; unknown subjects use a neutral icon. Use actual round.index/round.total with clamped green fill and an empty track at zero; this is session completion, not mastery. The original resume action is unchanged. Keep readable native fallbacks until the approved WebP archive is uploaded/extracted; no production deployment. Prepared folder mobile/assets/practice-centre/polish contains 15 temporary placeholders until upload; on-device review required.

### PC1-D asset installation complete

All 15 approved polish assets extracted from founder-uploaded ZIP; archive CRC, WebP dimensions, and transparency of all 14 overlay assets verified. Original archive retained. Practice Centre landscape and session progress artwork now installed; device visual approval pending.

## Universal design standard — 17 December 2026

The permanent cross-platform standard (issue #4) is `docs/standards/wraggies-universal-design-standard.md`. Every screen, including this approved home and all staged screens above, must support phone, tablet and web in portrait and landscape. Read it before any graphical work.
The approved responsive Home revision (`../docs/design/home/README.md`) supersedes the framed Cape layout. All graphics reviews cover mobile, tablet and website together.
