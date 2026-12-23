# RG3B.2 — Poetry presentation candidate

Baseline: RG2C-v1; RG3A and RG3B.1 on learners-mobile-development. Design candidate only, awaiting founder approval.

## Inventory

82 poetry records, 343 core linked question IDs and 25 companion written question IDs (368 combined); English HL 26, English FAL 17, Afrikaans HL 24, Afrikaans FAL 15. Frozen subtypes: 73 unspecified, 3 song, 2 limerick, 2 typographic_poem, 1 verse_riddle, 1 incomplete_poem. Unspecified is not a new classification. No Grade 1 records in this frozen poetry subset.

## Candidate design

Use the established cream/teal/gold brand, Nunito Sans, a premium wooden poetry sign with quill and ink, an uncluttered warm-white poem sheet and restrained gold ornament. Preserve native text and original title. Left-align source lines, keep original stanza separation and intentional spaces, punctuation, capitalisation, indentation and ellipses. No added line numbers, rhyme colours, syllable splits, rhythm marks, thematic scene art or artificial indentation. Wrap long lines naturally rather than shrinking or clipping; maintain source line boundaries and distinguish soft wrapping where necessary. Preserve original question/reading tabs, help and marking behaviour when eventually implemented. Use a neutral reading header where the genre or subtype is assessed; omit category icon as well when it would supply the answer. No audio or music until separately reviewed. A riddle must never show the solution in imagery, accessibility labels or decoration.

Existing artwork located: mobile/assets/reading/category-poetry.webp and mobile/assets/reading/reading-sign.webp. Existing ReadingComprehension.js uses generic reading for poetry; no approved dedicated poetry renderer found. The standalone browser mockup uses provisional vector quill, CSS wood and fallback typography, not actual native assets; the eventual native preview must reuse approved production artwork and Nunito Sans. Mockup is not an Expo build or a runtime approval.

## Representative real-content examples inspected

| Passage ID                   | Title                                           | Key design check                                                                                                                               |
| ---------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| ENGHL-G4-CORE-T3-POEM-EN     | My Gogo's Garden                                | Two stanzas; no picture or highlighted rhyming words; no inferred mood                                                                         |
| AFRHL-G4-CORE-T2-GEDIG-AF    | Reën op die sinkdak                             | Three stanzas, refrain and original punctuation/diacritics; source has a possible typo `nek lê` which remains untouched pending content review |
| ENGHL-G7-CORE-T1-WIND-EN     | Poem: Wind in the Karoo                         | Preserve literal `s l o w l y` and isolated lines; no metaphor imagery                                                                         |
| ENGHL-G3-CORE-RIDDLE-EN      | What am I?                                      | Neutral treatment; no answer image                                                                                                             |
| ENGFAL-G5-CORE-T2-RAIN-EN    | Rain on the Tin Roof (the last line is missing) | Preserve literal ellipsis and never supply the missing line                                                                                    |
| ENGHL-G4-CORE-T2-LIMERICK-EN | A Limerick                                      | Preserve actual five lines; do not invent short-line indentation                                                                               |
| AFRFAL-G4-CORE-T2-LIED-AF    | Die reën kom                                    | Preserve refrain, original verse lines and language; no music or highlighted repetition                                                        |

Core source question prompts and options were inspected for these seven records. This does not constitute review of all 368 linked questions or companion written answers. Existing City Night and Ma se stem flags remain open. No original source, grading, registry, art, or runtime files modified.

## Approval and implementation gates

1. Founder approves visual candidate, then native preview with actual artwork, bilingual headings and real source text.
2. Validate exact round-trip preservation, typography, narrow width, font scaling, stanza separation, original source line/word spacing and question-level answer leakage. Inspect all 82 passages and 368 linked IDs before expanded routing; written and exam paths remain separate.
3. Integrate approved renderer into actual mobile app using conservative identity and per-question approval, not title inference. Verify registry freeze, regression tests and device screenshots. General repository CI formatting issue remains open. No merge or deployment.

Standalone local HTML design prototype includes the seven samples and read/question tabs; browser smoke checks completed (sample selection, stanza counts, meaningful spaces, incomplete ending, option selection, tab switching and 320px overflow). No marking, account or persistence. Native visual testing not performed.

## Founder correction — shared diary visual standard

The founder rejected the first poetry candidate's inconsistent board and buttons. The approved Ayanda diary is the mandatory baseline for common reading UI across genres, not an optional inspiration. Reuse the shared native ReadingComprehension chrome (teal selected tabs, cream inactive tabs, 40dp tab height, 14dp tab corners, 18dp tab surround; golden CTA with 56dp minimum height, 18dp corners, no added bottom bevel; shared confirmation and reread behavior; original progress and close controls). Retain Nunito Sans and established palette. Genre-specific content surfaces may differ, but common controls must not be redesigned per genre. Use authentic 3D wood-grain artwork with warm orange-brown beveled wood, gold fasteners and the diary's visual proportions, not a CSS imitation. The existing shared reading sign artwork is used in the revised standalone browser preview with a live bilingual label; it is not the identical baked diary sign, which contains a diary-specific label and emblem. A dedicated poetry board, if needed, must match the approved diary material and shape before native visual approval. The revised prototype remains unapproved and non-production; no runtime changes. Browser tests passed for the revised controls, bilingual sample switching, poem whitespace, incomplete ending and 320px width.

## Founder refinement — header attachment and lettering

Founder approved the revised shared diary-standard layout, with two corrections: raise the wooden sign until its suspension ropes meet the teal progress header (no cream gap), and match the diary sign's bold raised cream display lettering with dimensional brown shadow. This applies to future reading genre signs as well. Body and control typography remains Nunito Sans. The refined HTML preview uses a 7px upward shift at 390px width (5px on narrow screens) and a heavy display-font approximation of the baked diary lettering; the exact original font is not established. Preserve the rest of the approved interface. Native integration and exact asset typography remain pending. Browser check at 390px verified header contact visually, original typographic poem spacing and question navigation. No runtime or source changes.

## Final founder visual approval — 2026-12-15

The founder explicitly fully approved the overall revised visual standard after the raised board lettering was softened from bright white to warm muted cream/beige, with restrained highlights and dimensional brown shadow. The final English and Afrikaans mockups are the approved design reference (not a native build). This supersedes the earlier pending visual-design approval statements above. Preserve the diary-standard realistic wooden board, ropes touching the teal progress header, consistent progress/close controls, teal selected tabs, cream inactive tabs, gold navigation button, Nunito Sans for interface/body, and the restrained poem sheet with original stanza structure. The approved board currently shows the existing open-book emblem; do not silently replace it or change the board style. Future genre-specific icon changes must preserve the shared visual system and undergo review. Use neutral chrome where genre disclosure could answer a question. Design approval is not blanket passage/question or production approval. Next: implement the approved poetry renderer and shared chrome in the native app with conservative per-question eligibility, preserve the frozen registry and content, and run automated and device verification before rollout. No native implementation or deployment is claimed by this approval entry.

## Native implementation — initial controlled rollout

Commit 04cdd2a2e0cfa83831156a660a8e5d4be7da18d6 implements PoetryReading.js in the actual normal mobile practice path, using the shared production sign/open-book artwork, warm muted native Nunito Sans display lettering, a 6% header lift, shared diary controls and native original stanza text. This is a native approximation of the approved graphical reference; exact embossed lettering and rope contact need device review. Seven previously reviewed passages and 23 core questions are eligible via exact title/text/prompt/format matching; riddle uses neutral header. The other 75 passages and all written/exam/no-hints/help paths retain existing behavior. Seven no-login fixtures use the actual Question component and contain no marking keys. No source, answer, asset, frozen classification or database changes. Independent routing and text round-trip checks passed 23/23. Registry verifier and all four new poetry tests passed in run 49542223466, which nevertheless failed four unrelated lint-configuration tests because the dependency-free workflow attempted the whole mobile suite without installing @eslint/js. Workflow corrected in 26cdff73c94c192fc7824260465f63cbec9b999d to run targeted reading tests; full mobile validation remains separate with dependency installation. Native device testing and full mobile validation are outstanding; no deployment or blanket rollout.

## Native iPhone acceptance — 2026-12-15

Founder confirmed testing the updated Expo Go preview on iPhone and approved it. Preview run: 49542725386 (request commit 44bc1d05af6321fb0cdd0922a505589a28c4ebb4). Mobile validation run 49542223502 passed lint, mobile tests and both iOS/Android exports. Corrected reading verification run 49542373606 passed the frozen registry and targeted tests. The approved poetry visual standard and native pilot acceptance are complete. The seven pilot passages/23 reviewed core questions remain enabled; the remaining 75 poetry passages require question-level visual eligibility review before expanding routing. This is founder device acceptance, not an independent screenshot audit of every sample, full accessibility test or production release. Preserve shared diary-standard controls, board finish/lettering/position and source-faithful stanza rendering for subsequent genres. No runtime or content changes made by this acceptance entry.

## Full poetry template rollout — RG3B.2 completion

Reviewed the exact frozen 82 poetry records, 343 core question prompts/answer representations and 25 companion written prompts/model answers. The same approved native renderer is now selected by the reviewed title/text/prompt/format allowlist for **all 82 passages** and **338/343 core questions**. No new visual assets, source text, marking rules, or frozen registry changes. All 82 poems are accessible in the no-login preview, with the original seven featured and subject filters. No-hints, help, written and separate exam delivery continue unchanged. No automated activation from the classification registry.

Per-question decision ledger: [poetry-question-visual-audit.json](poetry-question-visual-audit.json) (368 unique IDs). Four genre-sensitive/riddle records and three songs use neutral reading headers for the entire passage, avoiding genre disclosure across linked questions and misleading song labels. All other eligible records use the approved poetry board. Stanzas, line breaks, punctuation and deliberate spacing are rendered as native original text; no new thematic art, highlighting, counting or interpretive cues. Physical line wrapping on narrow/large-text devices still needs screenshot review, especially where line count is assessed.

Five core questions deliberately remain on their old path (all affected poems have other eligible questions):

- ENGHL-G4-T3-02-04-Q4: title-only prediction: full text delivery not independently verified
- ENGHL-G7-T3-02-01-Q8: RG2 existing rhyme scheme notation issue
- AFRHL-G5-T1-02-05-Q8: title-only prediction: full text delivery not independently verified
- AFRHL-G6-T1-02-05-Q5: title-only prediction: full text delivery not independently verified
- AFRHL-G7-T1-02-02-Q1: RG2 existing refrain wording issue

Title-only prediction questions require separate validation of the existing full-text delivery; holding them does not fix that pre-existing issue. The two RG2 content issues are not silently corrected. The known possible `nek lê` typo remains unchanged. Written questions (25) have been inspected but not newly wired to the tap reader. No production deployment. Full CI and native regression status are recorded separately; no independent device testing of all 82 is claimed.
