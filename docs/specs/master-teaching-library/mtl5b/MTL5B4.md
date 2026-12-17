# MTL5B.4 — Advanced fraction teaching

Status: isolated authoring drafts only. FR-007, FR-008, FR-009 and FR-011 add 65 bilingual frames (130 localized presentations) and eight independent tasks. All eleven initial fraction difficulty families now have structured drafts: 188 frames, 376 locale-specific presentations, 22 independent tasks. This is not coverage of every mathematical misconception, nor a live teaching release.

## Models and teaching decisions

| Difficulty | Teaching experience |
|---|---|
| FR-007 | Exchange one whole for four quarters, preserving the other whole(s); remove each quarter into a separate tray. One worked and one guided exchange. |
| FR-008 | Keep all twenty token identities, redistribute into four equal groups, select three one at a time; distinguish 20 ÷ 4 from 3 × 5. Guided eighteen into thirds. |
| FR-009 | Fixed 0–1 extent, exact rational point positions, separate interval targets; refine halves into quarters and eighths. One point can carry both 3/4 and 6/8 labels. Compare and order, then thirds/sixths. |
| FR-011 | 100 equal cells, choose a contiguous 5×5 quarter; link 25/100 to 25%, then share four R10 tokens equally and select one. Guided 60 counters in quarters. |

Existing browser scripts are retained; teaching explanations are adapted into explicit physical states, coaching branches and new-example transitions. FR-007 mixed-number independent prompts retain the source's equivalent-fraction acceptance. Other independent tasks preserve source questions and equivalent numeric responses. FR-009 registry differences are punctuation only; no additional task identity is introduced for that wording. All choices here are assisted. None is an unrevealed prediction or independent assessment.

## Provisional authoring additions

`mtl.authoring/0.4` uses occupied slots for whole/quarter inventory; split lineage and explicit movement destination are distinct from private next-frame routing. Groups retain every member identity across redistribution and selection; membership is separate from selected-group IDs. A money token represents R10 explicitly. A number-line point uses integer numerator/denominator, never floating-point equality; labels can change without moving the point. The grid uses stable row-major cell IDs. These primitives need consolidation with the previous 0.1–0.3 drafts and joint wire agreement with Astra; do not implement four competing runtime formats. Stable curriculum keys from CRA are still pending certification.

## Validation and limits

Dedicated tests verify arithmetic keys, source task/choice preservation, geometry and transitions, persistent identities, exact line positions and equivalent labels, total stock, group membership, money values and grid shape. The localized review projections exclude private answer keys and future routes; they are not a live authorization/serialization layer. The authoring source contains private keys: never package it into the learner client. Independent marking and progress stay on the shared backend. Native device, educator, language, accessibility and measured learning-outcome verification remain outstanding.

No application code, database, deployment, integration branch or previous pinned manifest was changed.

Next: MTL5B.5 consolidation audit — harmonize authoring identities, model semantics, actions and response formats; fix any source or authoring drift via new immutable revisions; agree one authoring-to-wire projection and shared skill mapping before live integration.
