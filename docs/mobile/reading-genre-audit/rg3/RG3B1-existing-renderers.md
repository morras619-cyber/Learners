# RG3B.1 — Existing renderer review and diary rule correction

Baseline RG3A: d41800b8f9b5dca2c3dbd6b1c5c9be1c559cd64a. Implementation and verification workflow: fff6c8f6bee8ad6aac92d664e53f6eb12b2bb8cf.

## Existing renderer inventory (static code review)

- StoryReading.js: native original text, wooden sign, static artwork mapping, failed image fallback. storyReview.json contains 10 reviewed records and 52 linked question entries; illustration registry has 31 associations (30 narrative banners and one diary portrait), 126 linked question entries. These are existing registries, not new per-question visual approvals. Preserve 2:1 story banners. The story path currently uses a generic short-story label; subtype-aware headings and question-level genre-label safety are still required before expansion.
- DiaryReading.js: all eight reviewed diary records (seven personal, one observation log), original text, notebook and portrait. Existing test covers 31 linked tap question IDs. Fixed rules previously ignored paper padding, block gaps and actual native wrapping.
- DramaReading.js: existing curtain header, speaker colour accents, native dialogue and stage instructions. dramaReview.json contains 14 records and 43 question entries; do not extend to all 31 frozen drama records without subtype review, including radio scripts.

The current exact title/text/prompt/format allowlists are retained; do not automatically enable the frozen registry. Review the question content and visual hints before any expanded routing.

## Diary correction

Replaced page-wide fixed-spacing rules with per-paragraph rules derived from React Native onTextLayout line boxes. Rules are clipped to their paragraph, remain decorative/non-interactive and do not draw within overlapping measured line boxes. Invalid or unordered measurements yield no rules. Notebook remounts on source/geometry/font changes to avoid stale rule measurements. Preserve existing paper, cover, rings, wooden sign, portrait and native wording. No assets, source banks, grading, routing allowlists or classifications changed.

10 direct JavaScript checks of the committed pure geometry helper passed, including irregular spacing, large lines, overlapping/nested boxes, invalid metrics and missing metrics. Added regression tests for geometry and live component wiring. Dedicated GitHub workflow runs the existing freeze verifier and diary presentation/preview tests; run 49538644628 was in progress at reporting time. Native iOS/Android layout screenshots have not yet been inspected. Device-level alignment, portrait layout, narrow and enlarged text must still be checked before visual approval.

## Next gate

RG3B.1 is code-complete, pending repository tests and founder device visual acceptance. RG3B is not complete. Keep the existing story and drama visuals unchanged; establish representative previews for poetry, newspapers and information next, using exact real content and question-level safeguards. General CI's pre-existing formatting failure is not resolved by this work. No production deployment, database changes or runtime expansion.
