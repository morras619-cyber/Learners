# Wraggies Intelligent Teaching — visual standard (G1)

**Founder-approved visual direction: 21 December 2026.** Applies to Grades 1–7, all subjects, English and Afrikaans, phone, tablet and web. This is design approval only; it is not approval of lesson content, diagnosis or production activation.

## Canonical visual reference

The founder supplied the 710 × 1536 portrait WebP showing the rhino in a purple hoodie, blue glasses and yellow backpack behind a wooden desk, the Wraggies logo, a cream speech bubble, teal audio button, and deep-teal teaching board framed in carved wood with golden tens rods and turquoise loose cubes.

Original upload: `66F6D4CF-BE93-4817-9B23-3640B735C355.webp`.
SHA-256: `475b84be5b920d2ec7dcc0b2ee8291b260c04d0cec5d14985774f8aab715e051`.
Canonical repository destination: `docs/standards/assets/intelligent-teaching-portrait-v1.webp` (binary upload pending; verify checksum after upload). Do not substitute a generated approximation for this approved original.

The reference is a visual composition, not a screenshot of a functioning lesson or a source of mathematical content. The D1 example must render exactly four rods of ten and six unit cubes.

## Non-negotiable visual and teaching principles

- Immersive edge-to-edge leafy classroom/treehouse scenery, soft depth of field, warm wood, premium 3D rendering, approved logo and rounded type. No green gutters, stretching or cropping of mathematical objects.
- One clear instruction, one main mathematical idea and one primary action at a time. Do not add decorative panels, counters, labels or menus that compete with the mathematics.
- The learner-selected approved mascot is the personal teacher. Preserve identity, wardrobe, proportions, expression and rendering style. Keep gestures clear of mathematical content.
- Cream speech bubble with a readily accessible teal read-aloud control. Use existing EN/AF content; wrap text dynamically and accommodate longer translations without clipping.
- Large wooden-framed, deep-teal board; clean high-contrast symbols, intentional highlighting, tactile models, consistent scale and lighting. The board is the focus. Keep decorative leaves and frame outside the usable mathematics area.
- Use approved colours and typography, but do not rely on colour alone for meaning. Keep objects visible, controls comfortably tappable, and provide reduced-motion alternatives. Respect safe areas, text scaling and keyboard navigation on web.
- Shared visual identity across all grades and subjects; adapt illustration density, language, abstraction and mascot presentation to developmental needs. Do not force Grade 2 aesthetics or mathematical models onto older learners or non-maths subjects.

## G2 responsive layouts (draft until individually approved)

| Surface          | Composition                                                                                               |
| ---------------- | --------------------------------------------------------------------------------------------------------- |
| Phone portrait   | Mascot and speech bubble above board; reference composition.                                              |
| Phone landscape  | Mascot and bubble on left, board on right; all content fits without overlap.                              |
| Tablet portrait  | Larger board and generous spacing; no stretched art.                                                      |
| Tablet landscape | Spacious side-by-side teacher and teaching board.                                                         |
| Website          | Full-width immersive room, proportionally sized desk and board, bounded readable content on wide screens. |

Layout must respond to available dimensions, not just a named device. Scene background may crop decoratively; functional content must not crop. Verify small phone viewports and both languages. G2 mockups are visual proposals, not functional implementation.

## G3 mascot asset library

Ten existing approved mascots × six core poses = 60 planned poses: welcoming, pointing, thinking, explaining, encouraging and celebrating. Preserve each exact identity. Reuse breathing/blinking/movement animations; avoid distracting idle motion during instruction. Approve a pilot pose set before mass production.

## G4 reusable objects

3D unit cubes, tens rods, hundreds flats; fraction bars and pizza sectors; number lines and animated jumps; counters and trays; clocks, rulers and measurement tools; money and familiar objects. Add subject-specific models later. Each object must be programmable and mathematically accurate, with consistent units, meaningful interactive targets, stable hitboxes and purposeful animations. Do not bake digits, quantities or full lessons into static images. Grouping animations conserve quantity; rods visibly contain ten equal units. Runtime content remains dynamic.

## Ownership and integration

See [MIF3 teaching architecture](mif3-teaching-architecture.md) and [Smart Teaching Board](../specs/wraggies-smart-teaching-board.md). The existing TeachingScene is the reusable presentation layer for native and web. The Master Teaching Library retains authority over lesson sequence, wording, mathematical representations and highlighting intent; the Brain retains marking and evidence authority. MIF2 r2 remains frozen and inactive. A graphical change cannot change educational decisions, marking, or independence classification.

Creative/asset work: visual direction, poses, responsive specifications, visual mathematical accuracy and graphical QA. Implementation work: shared native/web responsive presentation, animations, integration, performance and accessibility.

## Gates

1. G1: document approved standard and archive original reference with checksum.
2. G2: individually approve four additional responsive layouts.
3. G3: approve mascot pose assets.
4. G4: build reusable graphics and animation components.
5. G5: integrate the entire D1 lesson into TeachingScene without changing lesson logic.
6. G6: physical-device review, bilingual and accessibility checks, visual mathematical accuracy and performance; founder approval before wider rollout.

Nothing in this specification authorises deployment, migration, production activation or bypassing educational review.
