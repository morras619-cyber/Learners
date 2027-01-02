# G4.2 Wraggies number lines (design standard, draft)

Status: **draft design standard**, built by Claude (lead developer) on 21 December 2026 under the
founder's G4.2 instruction, then revised after two adversarial reviews (mathematics and screens,
section 12). Nothing in the app imports these files yet. They become part of a lesson only
through G5.1 and only after founder approval. Not teacher-reviewed.

One reusable number line for every grade: counting on 0 to 10, tens and ones on 0 to 100,
hundreds, tenths and hundredths, integers and fractions. **Nothing here belongs to one lesson.**
Every value (range, start, jumps, what is highlighted) comes from the caller; the D1 example
(46 as 4 jumps of ten and 6 jumps of one) is only one of the previews.

| File | What it is |
|---|---|
| `number-line.cjs` | The pure module: exact values, ticks and labels, jumps and their animation, magnified view, highlighting, counting, learner placement, words for screen readers, SVG drawing, and `compose()` for a whole scene with its own checks. |
| `build.cjs` | Writes the review previews into the approved G2 board (`../review.py`), offline. |
| `previews/` | `scales.png`, `jumps.png`, `board-<view>.png` (five G2 views), `placement-tap-desktop.png`, `placement-slide-phone-portrait.png`, `board-measurements.json`. |
| `SHA256SUMS` | Checksums of every preview. |

Rebuild: `node docs/design/intelligent-teaching/number-lines/build.cjs --chromium /path/to/chromium`.
Tests: `scripts/review/g4-number-line.test.ts`.

The previews use the G2 board fonts (Fredoka SemiBold for labels), as the approved G2 board does;
label widths are estimated from them.

## 1. Exactness

- Every value is held as a whole number of **grid steps** (1/den of one). The default den is
  1 000, so whole numbers, tenths and hundredths are exact: 0,1 + 0,2 lands on exactly the same
  point as 0,3. Fractions use their own den (12 covers halves, thirds, quarters and sixths) and
  are passed as `{ n, d }` of whole numbers.
- A value that is not on the grid, or is not a finite number, is **refused, never rounded**
  (`toGrid` throws). A jump of size 0 is refused.
- Screen position is linear in the grid: **equal differences are always equal lengths**. The
  scale is never stretched, squeezed or broken to make something fit; a magnified view is added
  instead (section 5).
- Notation is South African school notation: decimal comma (2,5), the minus sign (−3), a space
  between thousands (1 000), fractions as 1/4 and mixed numbers as 1 1/4. A value with no finite
  decimal (a third) is always written as a fraction, never as 0,333333.

## 2. Ticks and labels

- With a `step` the ticks are exactly that step. Without one, the finest power of ten whose
  marks stay at least **6 px** apart, and never more than 50 intervals (0 to 10 shows ones, not
  tenths; a lesson that wants every one on 0 to 100 asks for step 1).
- Labels go on the finest stride whose text fits. A lesson can set `labelEvery` (for example
  10 in a lesson about tens): the marks stay, and labels are never finer than that. Ends are
  always labelled.
- **Tick heights follow the value**, never the count of steps from the start:
  - whole-number and decimal lines: the tallest marks are the smallest power of ten that is at
    least two steps (tens when counting in ones or fives, hundreds when counting in 25s, ones
    when counting in tenths); the middle marks are halves of those (fives, fifties, halves);
  - fraction lines: whole numbers tallest, halves middle, other fractions short.
- Both ends of the line always have a mark, even when they are not on the step (3 to 47 in tens
  shows 3, 10, 20, 30, 40, 47).
- Labels go on the finest stride whose text **never collides** (at least 10 px between label
  edges; 6 px on a magnified line). Fraction lines try every step, then strides that divide one
  (halves), then wholes, so whole numbers are labelled before odd fractions such as 1 1/4.
  **Both ends are always labelled**; a neighbouring label gives way to an end (0 to 95 shows
  … 80, 95).

## 3. Colours and cues

| Thing | Colour | Also shown by (colour is never the only cue) |
|---|---|---|
| Line, ticks, labels | chalk `#fff9df` | |
| Jump of hundreds | lavender `#b0a6f7` (G4.1 hundreds) | size label "+100" in chalk, thickest stroke |
| Jump of tens | golden yellow `#ffc339` (G4.1 tens) | "+10", thicker stroke |
| Jump of ones | turquoise `#3adad1` (G4.1 ones) | "+1" |
| Jump of a part (tenths, fractions) | pale turquoise `#a4fff4` | "+0,1", "+1/4" |
| Marker dot | glow yellow `#ffe36e` with a dark ring | position on the line; the number is also written large |
| Highlight, counted marks | glow yellow, soft band / thick tick | shape (band, thicker tick), and the spoken count |
| Magnified view | lavender-white `#e9e4ff` | dashed guides, soft band, magnifying glass |

- The material is chosen **by the size of the jump**, never by the lesson: a jump that is a
  whole number of hundreds is lavender, of tens gold, of ones turquoise (so 20 is gold and 15 is
  turquoise). Teacher review: section 11.
- Every finished jump has its size label **in chalk** (readable on the board for every colour)
  with a short underline in the jump's colour, and an **arrowhead at the top of its arc**
  (4 to 10 px) pointing the way it went, clear of the dot. A backward jump is also labelled "−".
- Arc height grows with the jump's width up to a limit, so it helps but is not relied on: on a
  short board a ten and a one can reach the same height; the label and stroke still differ.

## 4. Jumps and animation

- A run of jumps is a start value and a list of sizes (positive on, negative back). Each jump
  knows its exact start and end value; a jump that would leave the line is refused.
- Animation (`jumpAt`): the arc is a quadratic curve; the dot **rides the arc**, its x moves at
  a steady speed, and its value is **exact at the end of every jump** (no floating-point drift
  across a run). One jump at a time; the size label and arrowhead appear when the jump lands.
  Purposeful only: a jump moves because the explanation says so, never as decoration.
- Size labels sit over their jump when they fit; when they fit only with more room, neighbouring
  labels **take turns on two rows** (every other one raised). A jump whose label cannot fit even
  then is shown on the magnified line (section 5), so every finished jump is labelled somewhere.
- Jumps shown on the magnified line are not drawn again on the main line (only the soft band
  marks where they are), so tiny arcs never pile up under the dot.

## 5. Magnified view

- **Rule:** a jump narrower than **14 px**, or too narrow to carry its label even with labels
  taking turns, or a requested tick step closer than 6 px, needs a magnified view. It is added
  automatically (or forced or forbidden by the caller).
- The magnified part is the smallest round block (ten, then five, then two times the smallest
  such jump) that holds every such jump and still gives each of them room to be seen and
  labelled. For 40 → 46 in ones: 40 to 50. For 38 → 42 on a phone: 35 to 45. If even the tightest
  block cannot do it, `compose()` reports a problem rather than drawing something too small.
- It is drawn as a second, larger line at the bottom of the board, joined to a soft band on the
  main line by two dashed guides that run **from below the main labels to above the magnified
  jumps**, so they never cross a label. A magnifying glass sits beside its start.
- Each magnified jump is drawn **from its own start**, never re-chained, so a run that leaves and
  comes back is still drawn where it really is. The dot appears on both lines.
- The zoom factor ("×10") is **not shown by default**: multiplication comes later than the number
  line in the Foundation Phase. `zoomLabel: true` writes it, with a decimal comma.
- Measured on the approved G2 board for 0 to 100 in ones (`previews/board-measurements.json`):
  one is 2,44 px on phone-portrait, 3,03 on phone-landscape, 5,36 on tablet-portrait, 4,32 on
  tablet-landscape and 5,6 on desktop, so every view magnifies 40 to 50 (ten times larger).

## 6. Highlighting and counting

- `segment(a, b)` highlights a stretch (for example "from 40 to 46").
- `countSequence(from, to, step)` gives the marks a count passes, in order, each with its exact
  value, position and text (fractions as fractions); the marks light up one at a time as they are
  said. A count that would not land exactly on its end, or a step that is not positive, is
  refused; counting from a number to itself says nothing.

## 7. Learner interaction (placement)

Same touch rule as G4.1: **48 px** tap areas where there is room, **never below 44 px**, touch
areas never overlap, and they stay inside the board (`compose()` checks this).

- **Tap mode** when neighbouring allowed values are at least 44 px apart: each value owns the
  space half way to its neighbours (half-open edges, so no point belongs to two values and there
  are no holes). Each area runs from above the line **down over its number**, because children
  tap the number. End areas reach at most 22 px past the line.
- **Slide mode** when values are 8 to 44 px apart: one strip along the whole line (at least 48 px
  tall, 22 px past each end) takes the tap or drag and the dot snaps to the nearest allowed value.
  `nudge()` moves it one step for **±1 buttons (48 px) beside the line**, because a fingertip
  covers several marks. While dragging, the dot is drawn above the finger.
- **Magnify mode** below 8 px apart: the child places on the magnified line instead
  (`compose()` moves placement there when it exists, and reports a problem when it does not).
- **Independent checks:** the snapped value is never written as a number before the child
  confirms, so the child cannot solve it by reading digits instead of the line (educational
  standards 1.3). During teaching it may be shown.
- Measured: 0 to 10 on desktop is tap mode (56 px apart); 0 to 20 on phone-portrait is slide
  mode (12,2 px apart).
- Screen readers: the line is described by `describe()` ("Number line from 0 to 100, marks every
  10." / "Getallelyn van 0 tot 100, merke elke 10."), each jump by `jumpWords()` ("jump on 10",
  "spring 5 terug"). In placement it behaves as a slider (role `slider`, value text from
  `format()`, arrow keys = `nudge()`). The drawing itself is decorative.

## 8. Reduced motion and sound

- With reduced motion, `reducedMotionFrames(n)` gives still steps: each step shows one more
  finished jump with its label and arrowhead, and no movement. Next, back and "Watch again" step
  through them (G5.1). Nothing is lost: every value is still shown.
- Read-aloud says the count ("forty-one, forty-two …") as the marks light up and "jump back"
  for a backward jump; it never gives an answer during independent work (G5.1 rule).

## 9. Words (child-facing / formal)

| English | Afrikaans | Notes |
|---|---|---|
| number line | getallelyn | |
| jump / jumps | sprong / spronge | "Spring 4 tiene, dan 6 ene." |
| jump on / jump back | spring vorentoe / spring terug | |
| a jump of ten | 'n sprong van tien | |
| count on / count back | tel aan / tel terug | |
| Look closer | Kyk van naby | for the magnified view; formal: vergrote aansig |
| Put the dot on 7. | Sit die kolletjie op 7. | |

AI-drafted wording: Afrikaans needs a native-speaker teacher's check before any child sees it.

## 10. Rules the tests check

1. Equal differences have equal lengths on every range and width.
2. Exact decimals and fractions; off-grid values, non-numbers and empty jumps are refused;
   South African notation, with no rounded decimals.
3. Ticks never closer than 6 px (unless a step is asked for); tick heights follow the value;
   labels never collide; both ends labelled; wholes before odd fractions.
4. A run of jumps conserves value: the end is start + the sum of the sizes, exactly.
5. Jump animation: steady x, exact ends, the dot on the arc; reduced-motion stills.
6. Magnified view exactly when a jump cannot be seen or labelled; its range maps exactly; every
   magnified jump is visible, labelled and drawn from its own start.
7. Placement: tap areas at least 44 px wide and 48 tall, covering their number, never
   overlapping, at most 22 px past the line, inside the board; snap and nudge stay on allowed
   values; slide strip covers the whole line; too-fine marks move to the magnified line.
8. `compose()` reports no problems (everything in the board; no labels, guides or glass
   colliding) for examples from Grades 1 to 7 in all five G2 views and a 296 × 230 storyboard,
   in every animation frame, and does report a real clash.
9. Words for screen readers in English and Afrikaans.
10. The committed measurements and checksums match what the code produces.

## 11. Open questions and teacher review

1. Is ten times magnification on phone-portrait the right default for ones on 0 to 100, or
   should a phone lesson start on a shorter line (30 to 50)? (Measured: one is 2,44 px wide.)
2. Slide-and-snap with ±1 buttons for marks 8 to 44 px apart: approve, or for Grades 1 and 2
   always place on a magnified or shorter line?
3. Afrikaans words in section 9 need a teacher's check.
4. Teacher review: should backward jumps in Grades 1 to 3 be drawn below the line?
5. Teacher review: four-digit numbers with a space (1 000) on every line, or only from five
   digits in some grades?
6. Teacher review: fractions are written on one line (1 1/4) because the board draws text; the
   visual direction prefers stacked fractions on child screens. Stacked labels and labelling in
   the step's denominator (2/4 rather than 1/2, for equivalence lessons) are not built yet.
7. Teacher review: material colour by divisibility (15 is a jump of ones, 20 of tens).
8. Teacher review: the zoom factor stays hidden in the Foundation Phase; from which grade may
   "×10" be shown?

## 12. Adversarial reviews (21 December 2026)

A subject specialist (mathematics) and a UX reviewer each tried to break the first draft; neither
changed any file. Every finding ended as a fix with a test, or as an item in section 11.

- Mathematics: tick heights counted steps (1 1/4 was taller than 1); fraction labels skipped
  wholes; magnified jumps could still be too small; a split run was re-chained into the wrong
  place; a count from a number to itself never ended; the zoom factor used a decimal point;
  a third was written 0,333333; no thousands space; NaN and fractional numerators were accepted;
  a zero jump was labelled "−0"; end tap areas could reach far outside the line; marks 2,5 px
  apart were offered for sliding; end labels could be dropped.
- Screens: guides ran through labels; hundreds jumps had no size label (colour only); the tenths
  magnifier showed no labels; the phone board did not label the numbers it counted; the slide
  could be solved by reading digits; tap areas missed the numbers; the arrowhead was hidden under
  the dot; the dot crawled along the line instead of riding the arc; low-contrast labels and tiny
  arcs under the band; "×10" before multiplication is taught; no reduced-motion or screen-reader
  functions; README promises without code.
