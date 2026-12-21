# G4.1 · Founder-approved base-ten visual reference

See Comparison.png, States.png, Grouping.mp4 and the five G2 renders. The two transformations run side by side as separate examples and reverse. Present one at a time in a real lesson. The 46 preview retains the existing instruction, labels and quantities. The flat is gold like its component rods.

## Geometry and compositing

The renderer is `base.js`. Run `node make.cjs` in this directory to reproduce manifest.json, nine transparent SVGs and numeric checks. Pass a unique alphanumeric prefix starting with a letter to each inline svg call. Masters are templates. Namespace cell IDs by instance at creation and retain those same learner-object IDs through regrouping. data-unit is the URL-encoded ID. No answer key or educational logic is present.

One unit edge U is 104 vector units on the front face. Logical width × height × depth is 1 × 1 × 1, 1 × 10 × 1 or 10 × 10 × 1. Anchor at upper left of front face, x right, y down. The depth axis projects by (+7/26, −7/26) U using the G2 oblique view. A front corner at column c and row r has position (cU,rU). Index is 10c+r within a flat. Render bottom to top and left to right. The front pitch is exactly U. Bevels sit within that pitch. Project depth once at the outer edges. Model dimensions exclude projection, shadows and highlight padding.

Use a single U for every concurrent object. The SVG viewBox includes .42U padding on each side. The front anchor in the padded viewport is (.42, .42+7/26) U. A w by h template therefore occupies (w+7/26+.84) U by (h+7/26+.84) U. Do not fit all files into equal boxes. Use a single uniform fit to the whole occupied board extent. Keep objects clear of the labels and frame. Check portrait and landscape phones, both tablet formats and the desktop with English and Afrikaans. Equal display scale is per scene.

## Interaction and motion

Use a transparent hit layer in front coordinates. Give a standalone object a 44 pt or 48 dp minimum target, split whitespace at nearest midpoints and never overlap neighbouring hit regions. A packed flat defaults to one target. For individual picking on small screens use a magnified focus view or accessible row and column navigation. Keep the same ID and offer tap and keyboard alternatives to drag. Never make a child target a tiny seam.

Neutral is unmarked. Highlight is a solid cream outline, selection is broken. Both use the same box with a .16U offset. Keep outlines off the faces. In a dense group use an inset high-contrast edge on the authorised cell. For coincident cues retain the teaching ring outside and selection dashes inside. Do not change scale. A pressed loose cube can rise .06U over 90 ms, settling in 130 ms with a softer shadow. Count using one 200 ms edge pulse per authorised ID. Retain a quiet edge mark on counted cells. No flashing.

The review fixture uses .58U clear front gap and fixed unit size. For a rod, slide the ten centres along y toward their common centre. Preserve order. For a flat, translate ten intact columns along x. In both cases pitch is U × (1 + .58 × (1 − progress)). Use eased progress with no overshoot. The slowed film takes 1.75 seconds each way. Try 450–650 ms for live grouping. Only after alignment and authorised grouping change turquoise to gold. On separation release the group, restore loose colours and reverse the same paths. The flat stays gold on both paths. Never draw replacement pieces over originals.

Keep an ID-to-position map and a separate parent link. Ten loose IDs become children of one rod. Ten rods retain their children under one flat. Emit no new quantity for a parent. Carry a learner drag offset in presentation state, preview snap only for authorised positions, and commit on confirmation from the host. On cancel restore the prior coordinates. Reduced motion goes directly to the confirmed state. No sound, colour or motion indicates correctness in independent work. Claude owns interaction logic and the MTL frame owns teaching cues.

The generator checks 1, 10 and 100 cells, unique IDs, endpoint grids and non-overlapping front cells for 241 forward/reverse samples per example. Physical-device and assistive-technology checks remain pending.
