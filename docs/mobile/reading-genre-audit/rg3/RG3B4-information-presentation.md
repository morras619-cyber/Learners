# RG3B.4 — Information text visual standard

Status: founder visual approval, 2026-12-15. Native implementation not yet started.

## Authoritative references

The founder supplied the illustrated Water Cycle screen (IMG_3749.jpeg) and explicitly approved the generated Baobab Tree mockup (conversation image a_vibrant_polished_3d_illustrated_educational_rea.png). The latter establishes the illustrated information-text visual standard. These are visual references, not executable UI or approved changes to curriculum copy. Reference images remain in the conversation, not in this repository.

## Locked design direction

- Reuse the approved diary/poetry/newspaper shared wooden board treatment, warm muted raised cream lettering, teal progress header, foliage, existing close button, reading/question tabs and gold navigation CTA. Change the genre icon to a dimensional purple information symbol and the bilingual label to INFORMATION/INLIGTING.
- Warm cream reading surface, large dark-teal Nunito Sans title, premium rounded framed 3D educational illustration.
- Original subheadings styled as dark-teal bold text on soft lavender accents, with restrained decorative icons where pedagogically safe. Preserve original text, heading order and punctuation.
- Golden Key facts panel with pushpin motif and polished spacing. It must not introduce facts or summarize answers to comprehension questions. Use only source-provided fact blocks when appropriate; otherwise omit the panel during assessed reading or reserve it for separately approved teaching/review use.
- Illustrations should faithfully depict source-described content. Avoid adding animals, diagrams, labels or other clues that answer the linked questions. No generated text baked into live illustrations unless source-faithful and separately reviewed.
- Adapt layout to phone width and accessibility text size: use side-by-side only where readable, reflow below as needed; no clipping, excessively narrow columns, or tiny body text.
- Three supported design families proposed: illustrated information, educational diagrams/processes, research and fact sheets. The approved Baobab mockup establishes the shared aesthetic, not an instruction to force every source into the same content structure. Other families require representative review.

## First source: The Baobab Tree

ENGHL-G5-CORE-T1-BAOBAB-EN; data/questions/enghl/grade5.json; passage t1-baobab. Preserve the original picture description and four headings: Where does it grow?; A thirsty giant; Food and shelter; Upside-down tree.

The mockup added an introductory paragraph and fact about longevity not present in the stored passage; neither is authorized for live use. The illustrated elephants and grouped animal facts also risk answering linked questions. Native implementation must use the exact original source and question-level safe visuals, with any summary panel withheld where it would supply an answer. The question that explicitly asks for prediction from title/headings/picture requires separate delivery review. Visual approval does not waive these safeguards.

## Next gate

Implement the approved visual system in the actual mobile app for a reviewed pilot, with the existing shared controls and exact original source. Establish the image asset specifications and approved artwork before wider activation; then add the pilot to the no-login preview and obtain native iPhone approval. Full information registry inventory and question-level audit are still outstanding. No curriculum, marking, frozen registry, production or runtime changes in this approval entry.

## Native pilot implementation

Native InformationReading uses the approved shared sign, purple native dimensional information badge, original four lavender heading bands, cream paper, exact source picture description and responsive 5:4 framed picture. Whole-section measured flow chooses the closest boundary to the media height; narrower/large-text screens stack. No added intro or longevity statement. The golden Key facts panel is available in the separate non-assessed design-review preview, using only exact source sentences, and never appears in the actual question reader for this pilot. Two reviewed questions (Q5/Q6) are allowed when the illustration is present. Q4 (prediction) and Q7 (animal grouping) retain existing delivery. No source or marking changes. The no-login preview is enabled with a placeholder pending artwork upload. The approved mockup illustration was cropped locally to 600 × 480 WebP; exact asset filename, bytes and hash recorded in the information asset README. The image includes elephants as in the approved mockup; Q7 is excluded to avoid the cue. The GitHub binary transfer is not completed; founder upload and verification required before activating the live pilot. Native device acceptance and remaining information collection audit are outstanding. No production deployment.

## Founder artwork upload and pilot activation

Verified the founder-uploaded information-baobab.webp against the recorded Git blob e52e90d01795f647273eb8ef6fdfbcd906d01251 and size 99464 bytes. Activated the static asset require and replaced the placeholder-only asset test with an exact dimensions/bytes/hash test. The assessed pilot remains limited to Q5/Q6 in eligible assisted practice, with Q4/Q7 held and the Key facts visual review isolated from marking. Both preview entries use the uploaded artwork. Prior native implementation passed mobile validation 49566602077 and reading presentation verification 49566602099; separate repository CI 49566602259 failed. New preview requested; final activation validation and device approval pending. No other genre, source or marking changes.

## Founder device feedback and refinement

The founder rejected the flat purple i badge, asked for sentence-case picture captions and a neat continuous text flow, and explicitly removed the Key facts panel. This supersedes the prior visual reference's badge and facts panel. Native information now uses the existing shared wood sign and original baked book artwork without the purple overlay; no shared diary, poetry or newspaper style changes. The facts panel and its separate preview are removed. Caption capitalization is display-only, retaining the original source text. The body now measures native heading/line positions and fills the space beside the picture to a word boundary before continuing below, keeping a heading with at least one line of its text. Reduced vertical gaps, unchanged font size and image geometry. Source, question allowlist, artwork and marking unchanged. Device visual acceptance remains pending.

## Continuous paragraph refinement

Founder approved the board/book artwork and caption capitalisation; requested correction of the remaining blank space inside A thirsty giant. The shared native Information renderer now permits the final narrow text line to start alongside the illustration and finish below its bottom, then continues the same paragraph at full width without an extra inter-section gap. Preserve heading spacing, typography, artwork, caption, source and assessment rules. The existing pilot scope is unchanged. Native device visual approval remains pending.

## Founder final device approval and collection rollout — 2026-12-15

The founder approved the corrected continuous-flow template and explicitly requested every frozen Information passage use it, with a Coming soon / Binnekort image placeholder where art is absent. Final approved design supersedes earlier proposed purple badge and facts panel. Standard image assets are 600 × 480 pixels (5:4 landscape), WebP, full-image contain; the app supplies the frame and source caption. Existing wooden book sign, lavender original headings, Nunito Sans, cream surface and corrected wrapping are retained. No invented captions or headings. Diagram/table sources use the same template with full-width text to retain structure.

Frozen collection: 79 passages (ENGHL 13, ENGFAL 14, AFRHL 42, AFRFAL 10); 318 linked questions including separately registered written responses. Exact source/title/text and prompt/format matching. All 79 are reachable in no-login visual preview; the Baobab retains its approved artwork, 78 use placeholders. Eligible supported tap questions use the shared template in existing assisted reading conditions; 21 held questions retain existing delivery (written/unsupported, genre cue safeguards, existing Baobab holds). Existing registry, curriculum, answers and marking unchanged. New artwork requires question-level review before use. This rollout is not a teacher-content approval; device review of diverse layouts and CI remain required.
