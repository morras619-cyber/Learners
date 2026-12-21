# Wraggies Intelligent Teaching · approved visual standard v1

**Founder-approved for visual design across all five formats.** The learner has already built 46 and is about to count. The same teacher, instruction and objects appear in every composition. These are the original approval captures. Select any image for full resolution.

| Phone portrait · 780 × 1688 | Tablet portrait · 2304 × 3072 |
|---|---|
| [![Phone portrait](approved/phone-portrait.png)](approved/phone-portrait.png) | [![Tablet portrait](approved/tablet-portrait.png)](approved/tablet-portrait.png) |

### G2.1 · Phone landscape · 2535 × 1170

[![Phone landscape](approved/phone-landscape.png)](approved/phone-landscape.png)

### G2.3 · Tablet landscape · 3072 × 2304

[![Tablet landscape](approved/tablet-landscape.png)](approved/tablet-landscape.png)

### G2.4 · Desktop website · 3840 × 2160

[![Desktop website](approved/desktop.png)](approved/desktop.png)

## Composition and implementation

Use the PNGs for visual comparisons. Build the live scene from separate layers. The fixed reference sizes below describe captures, not device breakpoints. Coordinates in [views.json](source/views.json) are logical units at the reference viewport. The positions array gives first rod x, rod spacing, first cube x, cube column spacing, rod y, first cube y and cube row spacing, relative to the board.

| Reference | Viewport | Export | Composition |
|---|---:|---:|---|
| Original phone portrait | 390 × 844 | 2× | Teacher and bubble share the top. The board fills the width below the desk edge. |
| G2.1 | 845 × 390 | 3× | Compact teacher and bubble on the left. Protect the notch and home indicator. |
| G2.2 | 768 × 1024 | 3× | Wider two-line instruction above a generous board. |
| G2.3 | 1024 × 768 | 3× | Bubble above the teacher on the left. Board occupies about 59% of the width. |
| G2.4 | 1280 × 720 | 3× | Full-width treehouse, teacher beside the board, room for mouse and touch. |

1. Extend the softly lit treehouse to the edges using cover cropping. Preserve the background aspect ratio and place the wooden desktop and front edge independently. Anchor the hands to the wood. Give the board a contact shadow.
2. Keep the original wordmark and “Nou verstaan ek!” together. Preserve the selected mascot’s proportions, clothing, glasses and silhouette. The [transparent rhino](source/rhino-pointing.png) is the approved D1 pointing illustration derived from the existing Wraggies rhino. It demonstrates the pose for this review. Production must respect the learner’s selection.
3. Render one live instruction in a cream bubble with a circular teal read-aloud control. Use Fredoka SemiBold for labels and Patrick Hand for the chalk number. Keep the close control quiet. Leave the workspace free of extra counters and menus.
4. Size the wooden frame independently from its teal workspace. See the border slices in [base.css](source/base.css). Protect corners and leaves. Pass the inner bounds to the relevant model renderer so a number line, fraction, diagram or language exercise can use the same space.
5. Keep each maths object and its highlight independently addressable. The D1 reference has **four gold rods of ten and six turquoise units**. All 46 unit faces have the same dimensions. Each rod is one tap target. The cream outline marks the next group without relying on colour alone. The screen says “Tap the tens, then the loose blocks.” Keep “Groups of ten” and “Loose blocks” aligned with their objects.
6. Reflow using actual safe width, height and text scale. Allow the instruction to wrap and expand. Avoid stretching the teacher, shrinking controls below 44 logical units, hiding answers behind the keyboard or showing side gutters. Preserve object identities and the current step across rotation. Honour reduced motion and offer keyboard focus and spoken labels.

## TeachingScene boundary for Claude

The reference moment is the **count** frame of **LESSON-PV-001-A**, Grade 2 Term 2, D1 review revision 2. Grouping precedes this frame. The number line belongs to a separate route. These five approvals cover the visual treatment of the counting frame only.

Use the shared TeachingScene contract and current authorised MTL frame for text, locale, objects, semantic attention targets, enabled actions and progression. Keep the Brain responsible for assessment. Forward learner actions through existing handlers. Keep teaching cues out of independent assessments, including spoken descriptions. Do not infer teaching steps from these images, import review scripts into the app, expose future frames or keys, or create new learner storage. This archive contains synthetic presentation data only. No integration, content release or deployment is authorised by design approval.

## Reproduce the references

From the repository root, use Python 3 to build five offline HTML studies in a separate directory. Open each file at its listed viewport. The preview scales a fixed composition for inspection. The live layout must reflow. The local tap sequence illustrates the visual response only. Browser speech depends on installed voices.

```sh
python3 docs/design/intelligent-teaching/review.py /tmp/wraggies-g2
sha256sum -c docs/design/intelligent-teaching/SHA256SUMS
```

The optional verification uses Playwright, Pillow and Chromium. The original comparison environment used Linux Chromium 156.0.8078.79, Python Playwright 1.62.0 and Pillow 13.0.0. Use an isolated environment for those tools. Omit the Chromium flag to use Playwright's installed browser.

```sh
python3 docs/design/intelligent-teaching/review.py /tmp/wraggies-g2 --verify --chromium /usr/bin/chromium
```

The check compares every RGB pixel, verifies the instruction, labels, unique units, equal sizes, minimum target sizes and screen bounds, then taps through 10, 20, 30, 40 and 41 to 46. Different font rasterisation or browsers may change pixels. Investigate differences before updating a baseline. [Asset paths](source/assets.json) resolve inside this checkout. Fredoka and Patrick Hand have accompanying [Fredoka](../../../src/app/kids/home/fonts/LICENSE_FONT) and [Patrick Hand](../../../mobile/assets/practice-desk/PatrickHand-OFL.txt) licences.

## Future reviews

For each graphics change, present all five formats together against this set and the [cross-format device matrix](../home/README.md). Preserve the original captures in Git. Document intentional differences and seek founder approval for replacements. Recheck EN and AF, larger text, both rotation directions, split windows, reduced motion, contrast, keyboard, mouse, VoiceOver and TalkBack. Physical-device testing and teacher review remain open. The captures establish visual approval only.

## G3.11 · Master Mascot Library

All ten teachers and 60 static poses have founder approval. See the [implementation handover](teachers/README.md) and [asset index](teachers/manifest.json). Production integration remains separate work.

## A1.1 · Rhino motion benchmark

[Watch the classroom preview](A1.1/Rhino.mp4) · [Close-up](A1.1/Rhino.gif) · [Motion handover](A1.1/Motion.md)

The founder approved the silent visual benchmark. Open [Player.html](A1.1/Player.html) locally from a checkout to play, pause or scrub. It reuses the original G3 Rhino files. The other nine teachers remain static. The timeline is for visual review only.

## G4.1 · Base-ten manipulatives

[Compare the pieces](G4.1/Comparison.png) · [Inspect the three states](G4.1/States.png) · [Watch grouping and regrouping](G4.1/Grouping.mp4) · [Implementation specification](G4.1/Specification.md) · [Manifest](G4.1/manifest.json)

The founder approved the base-ten visual reference. Review the classroom at [portrait phone](G4.1/phone-portrait.png), [landscape phone](G4.1/phone-landscape.png), [portrait tablet](G4.1/tablet-portrait.png), [landscape tablet](G4.1/tablet-landscape.png) and [desktop](G4.1/desktop.png) sizes. The host owns gestures, accessibility and learner state. The review renderer supplies geometry and stable cell IDs.

Run these checks from this directory in a clean checkout. The generator rewrites the SVG templates and manifest.

```sh
(cd G4.1 && node make.cjs)
sha256sum -c A1.1/SHA256SUMS
sha256sum -c G4.1/SHA256SUMS
```

[Approved A1.2 living mascot framework and review checks](A1.2/README.md)

[Approved A1.3 Elephant motion study](A1.3/README.md)

[Approved A1.4 Lion motion study](A1.4/README.md)

[Approved A1.5 Zebra motion study](A1.5/README.md)

[Approved A1.6 Panda motion study](A1.6/README.md)

[Approved A1.7 Owl motion study](A1.7/README.md)

[Approved A1.8 Giraffe motion study](A1.8/README.md)

[Approved A1.9 Fox motion study](A1.9/README.md)

[Approved A1.10 Rabbit motion study](A1.10/README.md)

[Approved A1.11 Penguin](A1.11/README.md) · [Consolidated Living Mascot Library for Claude](A1.12/README.md)

[Founder-approved A1.15 motion for all 60 poses and handover for Claude](A1.15/README.md) · [Watch all six poses](A1.15/Class.mp4)
