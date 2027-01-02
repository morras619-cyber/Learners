# Wraggies base-ten manipulatives · G4.1 standard

**Status: visual direction and colour standard approved by the founder (21 December 2026). The grouping and regrouping animations are approved in principle. Not yet used by the app.** This folder defines three reusable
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

All five G2 formats with 134: [phone portrait](previews/board-phone-portrait.png),
[phone landscape](previews/board-phone-landscape.png), [tablet portrait](previews/board-tablet-portrait.png),
[tablet landscape](previews/board-tablet-landscape.png), [desktop](previews/board-desktop.png). Tap areas
for 46 on a phone (dashed): [targets-phone-portrait.png](previews/targets-phone-portrait.png).

## Files

| File | What it is |
|---|---|
| [base-ten.cjs](base-ten.cjs) | The single source of the drawings: cube, objects, states, anchors, storyboards and the `inspect()` checker. |
| [build.cjs](build.cjs) | Writes the masters and previews below, and `SHA256SUMS`. |
| `masters/<kind>-<state>.svg` | Transparent masters: unit, rod and flat × neutral, highlighted, selected, dimmed. No shadow (the renderer adds it). |
| `masters/<kind>-<state>@3x.png` | The same at 3×, transparent, with the G2 shadow baked in, for quick use outside SVG. |
| `previews/` | The review previews and `board-measurements.json`: the board area, scene scale, cube size and target size measured in each G2 format. |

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
- **Between objects of the same kind:** at least 12 lu, the room the highlight ring needs on each side (6 lu each). On a board the gap is whatever the tap areas leave (section 7), and it only grows. Objects never touch unless they are being grouped.
- **Between place-value groups:** 16 px, or 12 or 8 px on a narrow board before the blocks get smaller, with the group labels ("Hundreds / Honderde", "Tens / Tiene", "Ones / Ene") centred above each group.
- **Never compress** a pitch inside an object to fit. Lower the scene scale for the whole board instead. On the phone-portrait board, 134 fits at scale 0.47 (cube edge 12.2 px); on tablet landscape at 0.91, and full size on tablet portrait and desktop. See `previews/board-measurements.json`.
- Loose ones follow one ten-frame rule: a column of up to 5, filled top to bottom, then a second column beside it for 6 to 9. On a board too short for 5, the columns hold as many as fit (4 in phone landscape). Ten loose ones would fill two full columns, a rod's worth.

## 4. Materials

Five stops per material, in the G2 order: highlight, middle, low, edge, top face. The front-face
gradient runs from top-left to bottom-right (`x2=".28" y2="1"`).

| Object | Material | Stops | Status |
|---|---|---|---|
| Unit (one) | Turquoise | `#a4fff4 #3adad1 #0bb2ad #006d70 #d6fff6` | Approved (G2) |
| Rod (ten) | Golden yellow | `#ffed94 #ffc339 #ee8d0c #aa5003 #fff3ae` | Approved (G2) |
| Flat (hundred) | Lavender | `#e9e4ff #b0a6f7 #8b80e8 #463b9e #f3f0ff` | **Approved (founder, 21 December 2026)** |

**Permanent colour standard:** ones turquoise, tens golden yellow, hundreds lavender (the Wraggies
accent `#8B80E8`, [visual-direction.md](../../visual-direction.md)). Coral is never used for blocks,
because it means "try again".

Colour reinforces the maths and is never the only cue. Shape, size and the visible cubes always show how many, and the labels name each group.

## 4a. Words: English and Afrikaans

Formal terms are for labels, teacher notes and parent text. Child-facing words are what Wraggies
says and writes on the board for a seven-year-old. Afrikaans follows natural classroom usage
(founder, 21 December 2026); a teacher still reviews it.

| Object or idea | English formal | English, to the child | Afrikaans formal | Afrikaans, to the child |
|---|---|---|---|---|
| Unit cube | unit cube, one | a loose block, one | eenheidsblokkie, een | 'n los blokkie, een |
| Tens rod | tens rod, ten | a group of ten, ten | tienstaaf, tien | 'n groep van tien, tien |
| Hundreds flat | hundreds flat, hundred | a hundred | honderdplaat, honderd | 'n honderd |
| Place groups (labels) | Hundreds, Tens, Ones | Hundreds, Tens, Ones | Honderde, Tiene, Ene | Honderde, Tiene, Ene |
| Regrouping: ones to a ten | regroup 10 ones as 1 ten | Make a group of ten. | hergroepeer 10 ene tot 1 tien | Maak 'n groep van tien. |
| Regrouping: a ten to ones | decompose 1 ten into 10 ones | Break the ten into ones. | ontbind 1 tien in 10 ene | Breek die tien op in ene. |
| Teaching cue (highlight) | — | Look here. / This one next. | — | Kyk hier. / Nou hierdie een. |

Spoken labels name the object only ("a group of ten" / "'n groep van tien"), never a total or answer.
Counts use the singular after one: "1 tien, 2 tiene", "1 een, 2 ene" (never "'n ene" or "1 tiene").

Every Afrikaans word here is AI-checked only. The formal terms (eenheidsblokkie, tienstaaf,
honderdplaat, hergroepeer, ontbind) need a teacher, and the Grade 2 Afrikaans Mathematics ATP is
not yet in `docs/sources/` to check them against. "Ontbind" also means "factorise" in later grades
(open question 227).

## 5. States

| State | Look | Meaning | Who sets it |
|---|---|---|---|
| Neutral | Plain object, G2 shadow | Available | Default |
| Highlighted | G2 "next" treatment: 2 lu cream ring `#fffbd7`, soft gold glow, faint cream fill | "Look here" / "this one next" | Wraggies (teaching step) |
| Selected | Lifted 4 lu, 3.5 lu cream ring | The child has picked it up or tapped it | The child's own action |
| Dimmed | G2 "past" filter: brightness 0.77, saturation 0.77 | Already counted or not in play | Wraggies (teaching step) |

- Each state differs by shape or brightness as well as colour: a ring, a lift or darkening.
- Highlighted and selected rings sit 5 lu outside the object box with radius 12, so they never cover a cube. With the stroke they reach 6 lu out; every tap area contains that reach and the 4 lu lift (checked by `checkLayout()`).
- **Selected must not rely on ring thickness alone:** at small scales the 2 lu and 3.5 lu rings are about 1 and 2 px wide. The player therefore draws the rings at no less than 2 px (highlighted) and 3 px (selected) on screen, keeps the lift, and the screen reader announces the change (section 7). Whether selected also needs a tick badge is open question 228.
- Dimmed is checked on the teal board in `comparison.png`; its contrast needs a teacher and accessibility check before use with counted ones.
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

`arrange(counts, area)` in [base-ten.cjs](base-ten.cjs) lays a number out on the board and returns,
for every object, its drawing rectangle and its **tap area** in screen pixels. `checkLayout()`
enforces the rules below, and the review test runs it for every number from 0 to 999 in all five
G2 formats.

- **One object, one tap area.** The tap area is at least **48 × 48 px** (the app's child minimum)
  when the number fits at 80 % of full size or more; otherwise at least **44 × 44 px** (the G2 and
  Apple floor), and the blocks get smaller instead. Before shrinking, the gap between place groups
  narrows from 16 to 12 to 8 px.
- **Tap areas never overlap and leave no holes.** Neighbours share an edge exactly (edges are
  rounded to 1/100 px), and an area is half-open: it owns its left and top edges, not its right and
  bottom ones (`hitTest()`). A tap therefore selects exactly one block. There is no dead gap between
  neighbours, so a tap between two blocks still selects the nearer side's block; the selected
  state appears at once, so a wrong pick is easy to see and undo.
- The drawing, its highlight ring and its selected lift always sit inside its own tap area, and
  every tap area sits inside the board.
- **Labels never run together.** A group is never narrower than its own label (the player passes
  the measured label widths to `arrange()`); objects are centred under a wider label.
- **Empty places keep a slot.** Every place from the highest digit down to the ones has a labelled
  group. A zero place shows an empty slot with a dashed outline and nothing to tap (305: Hundreds,
  an empty Tens slot, Ones), as on a place-value chart. See `previews/zero-place-tablet-portrait.png`.
- **Layout:** hundreds, tens and ones from left to right, with a group label above each. Ones follow
  the ten-frame rule (section 3). Tens and hundreds stand in a row and wrap to further rows when
  needed. One band is used unless it would be smaller than 80 % of a two-band layout; then the ones
  (or the tens and ones) move to a second band below, with their own label. A lower band never
  starts left of the group it follows, so ones sit under or right of the tens, never under the
  hundreds. The scene scale is the largest that fits, up to 1.
- **Measured** (`previews/board-measurements.json`): 46 is full size (cube 26 px) with 48 px tap
  areas in phone portrait, tablet and desktop. In phone landscape the board is too short for a
  full-size rod, so 46 is drawn at about 0.7 of full size. A three-digit number such as 134 drops to
  about 12 to 13.5 px cubes on phones and stays at 0.91 or more on tablet and desktop.
- **Smallest drawing: 6 px cubes.** Below that a rod reads as a stripe, so `arrange()` returns
  `null` and the player must show one place at a time (or ask the child to hold the phone upright).
  Every two-digit number is shown whole in every format except 99 in phone landscape; the smallest
  two-digit drawing is 98 in phone landscape (about 8.6 px cubes,
  `previews/smallest-phone-landscape.png`). Tablets and desktop show every number 0 to 999 whole.
  On phones many large three-digit numbers fall back (about 315 of 900 in portrait and 600 in
  landscape), which matters only from Grade 3 (open question 228).
- **Per-cube tapping** inside a rod or flat is allowed only where one rendered cube is at least 44 px
  (a zoomed view). Otherwise Wraggies counts the cubes with sequential highlighting, and the child
  taps the whole object.
- Dragging uses the same tap areas. A drop counts only when the object's front face lands within
  half a cube of a snap position; otherwise it slides back.
- Keyboard and switch access: each object is focusable in reading order (hundreds, tens, ones; top
  to bottom; left to right). Enter or Space is a tap. The spoken label names the object only.
- Screen readers: each tappable object is a button (`role="button"`) with `aria-pressed` for the
  selected state, and the change is announced ("selected" / "gekies"). Highlighted and dimmed are
  teaching cues and stay silent in an independent check. Empty slots are not focusable; their label
  is read with the group ("Tens: none" / "Tiene: geen").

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
- **Reduced motion:** three still steps instead of the film: loose, touching but still in the old colour, and the new object, each shown with a short cross-fade (≤ 150 ms) and the same words and count tags. The middle step is kept because it shows that the quantity did not change. The selection lift and the highlight ring still appear, without movement or fading. Nothing is learnt only from motion.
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
10. For every number from 0 to 999 in each of the five measured G2 board areas, whenever `arrange()` shows the number it shows exactly that number with the right count of each kind, keeps every tap area at least 44 px and inside the board, keeps every ring and lift inside its tap area, never overlaps two tap areas, keeps hundreds, tens and ones in reading order, gives every place a labelled group, and keeps cubes of at least 6 px. Only phones may fall back to one place at a time; every two-digit number is shown whole except 99 in phone landscape. 46 is full size with 48 px tap areas wherever a rod fits at full size.
11. A tap on any point of a tap area, including its shared top-left edge, selects exactly that object (`hitTest()`).
12. Ones follow the ten-frame rule for 1 to 9; a zero place keeps an empty slot (305, 300, 40, 0).
13. The tens storyboard keeps rods at least one cube apart in every frame (sampled every 0.01), and both storyboards treat a missing time as the start.

## 11. Open questions

1. **Afrikaans terms** in section 4a need a teacher's review (open question 227).
2. **Three-digit numbers on phones** get small cubes (about 12 px for 134 in phone portrait), and many large ones fall back to one place at a time (section 7). Grade 2 (D1) stays at two digits. For Grade 3 hundreds, should phones show one place at a time, use a zoomed view, or ask the child to hold the phone upright? Should rods ever lie down in landscape (not part of the approved G2 look, so not done)? Is 6 px the right smallest cube?
3. **Thousands cube** (10 flats): out of scope for G4.1. It should follow the same rules later.
4. **Two bands on phones.** When the ones move to a second band, they sit under the tens, but the blocks no longer read in one line like the digits. Keep, or prefer one place at a time?
5. **Empty place slot** (305 shows an empty Tens slot): a teacher should confirm this is how Grade 2-3 classrooms show a zero place.
6. **Colour change at the moment of grouping.** Ten touching ones and a rod look alike except for colour; should Wraggies also say "now it is one ten" as the colour changes?
7. **Selected state badge.** Is the lift plus a thicker ring enough without colour, or should selected also show a small tick badge?
