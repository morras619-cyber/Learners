# Wraggies base-ten manipulatives · G4.1 standard (draft for founder review)

**Status: draft standard for review. Not used by the app.** This folder defines three reusable
mathematical objects for the Wraggies Intelligent Teaching system: the **unit cube** (one), the
**tens rod** (ten) and the **hundreds flat** (hundred). It builds on the founder-approved G2 board
and cube ([../README.md](../README.md)) and the G3 mascot library. It does not redesign either one.

Nothing here changes production code, educational logic, the Brain, database content or release
settings. The generator and builder are design tools, like [../review.py](../review.py).

| Comparison at one scale | Inside the approved board (phone portrait) |
|---|---|
| [![Comparison](previews/comparison.png)](previews/comparison.png) | [![Board, phone portrait](previews/board-phone-portrait.png)](previews/board-phone-portrait.png) |

| 10 ones = 1 ten | 10 tens = 1 hundred |
|---|---|
| [![Ten ones become one ten](previews/units-to-ten.png)](previews/units-to-ten.png) | [![Ten tens become one hundred](previews/tens-to-hundred.png)](previews/tens-to-hundred.png) |

Tablet landscape: [previews/board-tablet-landscape.png](previews/board-tablet-landscape.png).

## Files

| File | What it is |
|---|---|
| [base-ten.cjs](base-ten.cjs) | The single source of the drawings: cube, objects, states, anchors, storyboards and the `inspect()` checker. |
| [build.cjs](build.cjs) | Writes the masters and previews below, and `SHA256SUMS`. |
| `masters/<kind>-<state>.svg` | Transparent masters: unit, rod and flat × neutral, highlighted, selected, dimmed. No shadow (the renderer adds it). |
| `masters/<kind>-<state>@3x.png` | The same at 3×, transparent, with the G2 shadow baked in, for quick use outside SVG. |
| `masters/flat-neutral-gold-option.svg` | The alternative flat colour, for the founder decision below. |
| `previews/` | The four review previews and `board-measurements.json`, which holds the on-screen sizes measured in the browser. |

To rebuild (needs Python 3 for `../review.py` and Playwright's Chromium):

```sh
node docs/design/intelligent-teaching/manipulatives/build.cjs
# in a container whose Playwright build is absent:
node docs/design/intelligent-teaching/manipulatives/build.cjs --chromium /opt/pw-browsers/chromium
```

`scripts/review/g4-base-ten.test.ts` checks that the committed SVG masters are exactly what the
generator writes. It also checks the maths rules below on every master and every storyboard frame.

## 1. Dimensions

All sizes are **logical units (lu) at scene scale 1**, the G2 phone-portrait reference. A renderer
multiplies every number by one scene scale. Nothing is stretched on one axis only.

| Quantity | Value | Source |
|---|---:|---|
| Cube edge `U` (front face) | 26 | G2 cube |
| Depth offset (top and side faces) | 7 right, 6.6 up | G2 cube |
| Front-face corner radius | 4.2 | G2 cube |
| Front-face outline | 0.8, in the material's edge colour | G2 cube |
| Highlight stroke | white 72 %, 1.6, round caps | G2 cube |
| **Unit** box | 33 × 33 (front face 26 × 26) | 1 × 1 cubes |
| **Rod** box | 33 × 267 (front face 26 × 260) | 1 column × 10 rows |
| **Flat** box | 267 × 267 (front face 260 × 260) | 10 columns × 10 rows |

General rule: an object of `c` columns and `r` rows has a box of `26c + 7` by `26r + 7`.

## 2. Proportions

- A rod is exactly as tall as 10 stacked unit cubes, and a flat is exactly as wide as 10 rods side by side.
- A rod's height equals a flat's side (267). In the comparison sheet, the stack of 10 ones, the rod and the flat share one base line and one top line.
- Every cube face in every object is the same 26 × 26. Rods and flats are not drawn as stretched boxes with painted lines; each is built from real cubes.
- The 3D depth is the same for all three objects. A flat therefore looks like a thin slab of 100 cubes, not a deep block.

## 3. Spacing

- **Inside an object:** cubes sit on a 26 lu pitch with no gap. Each cube's front face covers the depth faces of the cube below it and to its left. This gives the visible seams.
- **Between objects of the same kind:** at least 13 lu (half a cube) between rods, and at least 20 lu between loose ones. Objects never touch unless they are being grouped.
- **Between place-value groups:** at least 26 lu (one cube), with the group labels ("Hundreds / Honderde", "Tens / Tiene", "Ones / Ene") centred above each group.
- **Never compress** a pitch or spacing to fit. Lower the scene scale for the whole board instead. On the phone-portrait board, 1 hundred + 3 tens + 4 ones (134) fits at scale 0.56 (cube edge 14.5 px). On tablet landscape it fits at 0.93 (24.2 px). See `previews/board-measurements.json`.
- Loose ones in a board group are laid in rows of 2 (up to 5 rows, like a ten-frame), so 10 loose ones look like a rod's worth.

## 4. Materials

Five stops per material, in the G2 order: highlight, middle, low, edge, top face. The front-face
gradient runs from top-left to bottom-right (`x2=".28" y2="1"`).

| Object | Material | Stops | Status |
|---|---|---|---|
| Unit (one) | Turquoise | `#a4fff4 #3adad1 #0bb2ad #006d70 #d6fff6` | Approved (G2) |
| Rod (ten) | Golden yellow | `#ffed94 #ffc339 #ee8d0c #aa5003 #fff3ae` | Approved (G2) |
| Flat (hundred) | Lavender | `#e9e4ff #b0a6f7 #8b80e8 #463b9e #f3f0ff` | **Proposed: founder decision** |

**Founder decision: the flat colour.**
- **Lavender (proposed)** is the existing Wraggies accent (`#8B80E8`, [visual-direction.md](../../visual-direction.md)). Hundreds, tens and ones then differ by colour **and** shape, which helps a child who is sorting a mixed board.
- **Gold (alternative)** keeps the message "a flat is made of tens". However, a gold flat beside gold rods can be told apart by shape only.
- Coral is avoided either way, because it means "try again".

Colour is never the only cue. Shape and size always tell the three objects apart, and the labels name them.

## 5. States

| State | Look | Meaning | Who sets it |
|---|---|---|---|
| Neutral | Plain object, G2 shadow | Available | Default |
| Highlighted | G2 "next" treatment: 2 lu cream ring `#fffbd7`, soft gold glow, faint cream fill | "Look here" / "this one next" | Wraggies (teaching step) |
| Selected | Lifted 4 lu, 3.5 lu cream ring | The child has picked it up or tapped it | The child's own action |
| Dimmed | G2 "past" filter: brightness 0.77, saturation 0.77 | Already counted or not in play | Wraggies (teaching step) |

- Each state differs by shape or brightness as well as colour: a ring, a lift or darkening.
- Highlighted and selected rings sit 5 lu outside the object box with radius 12, so they never cover a cube.
- In an independent check, every object is **neutral**. The highlighted and dimmed states, and the spoken description of them, are teaching cues and must not appear there.

## 6. Anchor points

`anchors(kind)` in [base-ten.cjs](base-ten.cjs) returns these, in the object's own lu. The origin
is the top-left of the bounding box.

| Anchor | Unit | Rod | Flat | Use |
|---|---|---|---|---|
| `box` | 0,0 33×33 | 0,0 33×267 | 0,0 267×267 | Layout, hit area base |
| `face` | 0,6.6 26×26 | 0,6.6 26×260 | 0,6.6 260×260 | Snapping and alignment (front faces line up) |
| `centre` | 13,19.6 | 13,136.6 | 130,136.6 | Mascot pointing, spoken focus, labels |
| `base` | 13,32.6 | 13,266.6 | 130,266.6 | Contact line on the board; shadow |
| `top` | 13,0 | 13,0 | 130,0 | Group labels and value tags above |
| `cube(col,row)` | centre of the front face of the cube at column `col`, row `row`: (26 col + 13, 6.6 + 26 row + 13) | | | Sequential counting, per-cube highlighting |

- Objects snap by their **front face**: two touching rods have faces exactly 26 lu apart.
- The SVG marks every object (`data-kind`, `data-value`, `data-state`) and every cube (`data-unit`, `data-col`, `data-row`). These marks are for counting and testing; they carry no answer.

## 7. Interaction boundaries

- **One object, one tap target.** The hit area is the object box padded to at least **48 × 48 logical px on screen** (the app's child minimum; never under the 44 px G2 floor). On the phone board a unit's face is 14.5 px, so its hit area extends well beyond the drawing. A rod's hit area is its box plus padding to 48 px wide.
- Hit areas never overlap. Where two padded areas would overlap, the spacing between objects grows; nothing shrinks.
- **Per-cube tapping** inside a rod or flat is allowed only where one rendered cube is at least 44 px (for example tablet landscape at scale ≥ 1.7, or a zoomed view). Otherwise Wraggies counts the cubes for the child with sequential highlighting, and the child taps the whole object.
- Dragging uses the same hit areas. A drop counts only when the object's front face lands within half a cube (13 lu) of a snap position; otherwise it slides back.
- Keyboard and switch access: each object is focusable in reading order (hundreds, tens, ones; top to bottom; left to right). Enter or Space is a tap. The spoken label is the object's name ("1 ten", "1 tien"), never the total or the answer.

## 8. TeachingScene support (how Claude should eventually build it)

This section is guidance for later work and is **not** built here. Each behaviour is a renderer
capability that the authorised MTL frame turns on. The renderer never decides teaching steps or
correctness.

| Behaviour | Renderer | Frame supplies | Evidence |
|---|---|---|---|
| **Arranging** | Place objects in groups by anchors and the spacing rules; drag with snap | Objects with ids, kinds, groups | A child's arrangement goes to the existing handlers |
| **Counting** | Sequential highlight, one object (or cube) at a time, with a count tag | Order and pace | Shown by Wraggies: never evidence |
| **Group 10 units → 1 rod** | Storyboard `unitsToRod`; swap 10 unit ids for one rod id at the end | Which 10 units | If the child grouped them, the existing handler records it; if Wraggies did, it is a demonstration |
| **Regroup 1 rod → 10 units** | Same film backwards (colour first, then slide apart) | Which rod | As above |
| **Group 10 rods → 1 flat** | Storyboard `rodsToFlat`; swap 10 rod ids for one flat id | Which 10 rods | As above |
| **Regroup 1 flat → 10 rods** | Backwards: flat → 10 touching rods → spread | Which flat | As above |
| **Sequential highlighting** | Highlighted → (counted) dimmed, one at a time | Targets, order | Never evidence |
| **Child tapping and grouping** | Selected state on tap; group action enabled only when the frame allows it | Enabled actions | Forwarded through existing handlers only |

Rules that carry over from G2 and the D1 refinements:

- **Actions shown by Wraggies never count as evidence.** Nothing auto-completes for the child.
- The Brain keeps all assessment authority. There is no second marking or evidence system.
- No answer keys or future frames are bundled into the learner app.
- An independent check shows only neutral objects, with no highlight, count tag or spoken total.
- Object ids survive regrouping logically: grouped units are retired and one rod id is created, and regrouping does the reverse. The scene's total value stays the same throughout.
- The G3 mascot stays a separate layer. Wraggies may point at an object's `centre` anchor using the pointing pose. Objects and counters are never baked into a character image, and the mascot never decides correctness.

## 9. Animation guidance

- **Grouping (10 ones → 1 ten):** the cubes slide into one column and settle onto the bottom cube (ease-out, about 600 ms in total, with 40 ms stagger from the bottom up). When they touch, the colour cross-fades from turquoise to gold (about 250 ms). Then the rod takes the highlighted state briefly.
- **Grouping (10 tens → 1 hundred):** the rods close their gaps (ease-out, about 700 ms, 40 ms stagger from the left). When they touch, the colour cross-fades from gold to the flat material.
- **Regrouping** is the same film backwards: the colour changes first, then the objects separate. A flat always splits into 10 rods first, never straight into 100 ones.
- The value is conserved in **every frame**: the storyboards are tested frame by frame (10 cubes, 100 cubes). No cube may pass in front of another and hide it mid-move. The ones storyboard keeps neighbours at least one cube apart vertically.
- Selection lift: 4 lu, about 120 ms. The highlight ring fades in over about 150 ms; no flashing, pulsing faster than 1 Hz, or shaking.
- **Reduced motion:** jump to the final arrangement with a short cross-fade (≤ 150 ms), keeping the same words and the same count tags. Nothing is learnt only from motion.
- Every animated step can be replayed with the discreet back/replay control (D1 refinement).

## 10. Mathematical verification rules

Each rule is checked by code, never by eye alone (`inspect()` in [base-ten.cjs](base-ten.cjs), run by
`scripts/review/g4-base-ten.test.ts` and by `build.cjs` before it writes a preview).

1. A unit has exactly **1** cube face, a rod exactly **10** (1 column × 10 rows), and a flat exactly **100** (10 columns × 10 rows).
2. Every cube face in every object is 26 × 26 lu: one size for all.
3. Every cube sits on the 26 lu pitch at (26 col, 26 row) inside its object, and every cube number is unique.
4. An object's `data-value` equals its number of cube faces (1, 10, 100).
5. A rod's box height equals a flat's box side (267 lu), and a flat's width equals 10 rods side by side.
6. Every storyboard frame shows exactly 10 cubes worth 10 (ones → ten) or 100 cubes worth 100 (tens → hundred).
7. In the ones storyboard, no two cubes overlap in any frame.
8. A board scene's shown total equals the sum of its objects (the 134 preview: 100 + 30 + 4 cubes).
9. The committed SVG masters are byte-for-byte the generator's output.

## 11. Open questions for the founder

1. **Flat colour:** lavender (proposed) or gold (alternative)? See section 4.
2. **Afrikaans names** for the objects in labels and speech: "ene / tiene / honderde" for groups. Do we also need object names such as "blokkie", "staaf" and "plat" for the pieces, as teachers say them? This needs teacher review.
3. **Per-cube tapping threshold** (44 px rendered cube): keep it, or always count for the child below tablet size?
4. **Thousands cube** (10 flats): out of scope for G4.1. Should it follow the same rules later?
