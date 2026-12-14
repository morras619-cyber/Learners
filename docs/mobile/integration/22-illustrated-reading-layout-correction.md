# Illustrated reading layout correction

Founder device feedback: oversized whitespace above and below the banner, progress/header and fixed footer offscreen, cream rather than inset white reading card. Reference: founder's third screenshot, with compact header, teal active tab, inset white article, left-aligned title, tightly spaced full-width banner and paragraphs, full-width gold footer. No genre badge. Actual images and text unchanged.

Fix: measure LiveLearner's outer ScrollView viewport and bound the live reading screen to it without remounting the learning centre. Keep the existing non-reading practice and checkup scroll behaviour; use the inner reading and question ScrollViews. Numeric banner width/height calculated from measured frame, gutters, card padding and border (390dp frame -> 332 x 166dp). Compact 16/23 Nunito Sans body, 23/29 title, 10dp spacing, white card and compact text header; all ten illustrated stories use the same style. Other genre visuals retained. No new API or marking/XP changes. First screenshot shows artwork mapping correct; layout fix requires fresh device acceptance, not claimed from code alone.

Preview requested using existing development workflow. Automated tests cover geometry and viewport wiring; actual iPhone acceptance remains necessary.

## Founder-approved layout baseline — 14 December 2026

The founder tested the corrected Expo Go preview of `50a254233f3b166aa08b2bd8474f82c5d9223cf6` on iPhone and confirmed: “Yes. This is exactly what I was looking for!” Preserve this shared reading layout for future illustrated stories. Do not redesign the screen for each upload or add a genre badge. The approved reference is the compact, inset white reading card with left-aligned title, tightly spaced full-width 2:1 banner and text, teal selected tab, and fixed full-width gold action. Use the existing viewport sizing helper, StoryReading and ReadingComprehension components; retain the full original passage and existing question, marking and XP behaviour.

## Repeatable future illustration uploads

1. Approve the illustration against the exact source passage and intended scene.
2. Export a static opaque 1440 × 720 WebP (maximum 153600 bytes); preserve the approved original.
3. Upload the approved WebP to `mobile/assets/story-illustrations/` using a unique versioned filename. Record the exact source path, passage key, language, title, text, reviewed question IDs/prompts/formats, file bytes and hashes in `mobile/storyIllustrationRegistry.json`; add the static asset require to `mobile/StoryReading.js`. Do not change shared layout styles for a new asset.
4. Update the illustration test's expected registry/question counts when expanding the collection. Verify source identities, image integrity, fallback, question coverage, and banner geometry with the mobile test suite; run mobile validation and check a fresh device preview. Never substitute an unreviewed image for a passage. Existing no-hints and written-assessment flows remain unchanged.

The current pilot includes ten images and 52 interactive question associations. Adding images alone does not register them automatically; the registry and static asset mapping still need the small integration step above. No upload automation or new database is introduced by this approval record.
