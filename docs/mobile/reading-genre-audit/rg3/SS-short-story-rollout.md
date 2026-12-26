# SS1–SS6: short story rollout and illustration production standard

Founder approved the rollout on 2026-12-15. The frozen RG2 registry remains authoritative; no source content, question or answer data, marking, or existing image binaries changed.

## Scope

290 story passages (ENGHL 74, ENGFAL 77, AFRHL 90, AFRFAL 49); all seven grades. 1,538 linked questions, including separately registered written questions. Exact title, text, question ID, prompt and format reconciled from source banks. 1,458 eligible supported questions enter the existing assisted reading route; 80 retained on existing delivery (79 written/unsupported, one genre-identification safeguard). Existing independent/no-hints and help gates are unchanged. Existing question-level illustration mapping stays authoritative; the separately registered Ayanda diary portrait is untouched.

## Locked illustration specification

- Production asset width **1440 px**, height **720 px**, exact **2:1 landscape**, WebP.
- All 30 existing registered short-story banners inspected for dimensions and byte length; all match. CI also checks SHA-256 hashes.
- Existing file names are retained. For new artwork use lowercase stable passage ID with version suffix (e.g. `enghl-g1-core-red-ball-en-v01.webp`), map to that exact passage ID in the artwork registry, and record file SHA-256, bytes and exact passage hash before activation.
- Target file size no more than 153600 bytes (150 KiB), matching the existing asset validation.
- Maintain the approved polished 3D story illustration style, character continuity and source-faithful setting. No baked-in text, labels, titles, borders or app chrome. Avoid revealing answers or inventing story details; review the linked questions before activation.
- Full image contain; no stretching or cropping. The responsive native width is min(480 dp, floor(frame width − twice gutter − 26 dp)); height is exactly width/2.
- Missing art uses the same 2:1 frame, a neutral image icon and “Coming soon” / “Binnekort”. 260 missing banners; 30 existing banners preserved. No fake artwork.
- Reuse existing approved illustrated reading chrome, neutral Read and look / Lees en kyk heading, original title, Nunito Sans, reading/question tabs, and gold CTA. No new visual redesign; any shared wooden-board redesign is a separate change.

## Validation and preview

The no-login development catalogue includes all 290 stories, filterable by subject and grade. It renders the same ReadingComprehension and StoryPassage components as live reading. Questions in this catalogue are source prompts for visual inspection, with confirmation disabled and no saved results. Existing connected learner practice uses its unchanged answer input and marking route. Full automated validation and founder device approval remain required.

## Final device acceptance — 2026-12-15

The initial preview passed 174/175 tests; its sole failure was an outdated diary progress-header string assertion. Updated it without altering the diary or short-story visual design, and the corrected preview completed npm test and both export checks (run 49577860646). Founder explicitly approved the resulting short-story template on device. SS1–SS6 close for collection presentation; outstanding 260 artwork assets and 80 assessment exceptions are unchanged.
