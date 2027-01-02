# G3.11 · Master Mascot Library

The founder approved **60 static poses across ten teachers**. Rhino established the gesture reference. The [five G2 layouts](../README.md) remain the classroom standard.

[![All ten teachers pointing](Teachers.png)](Teachers.png)

## Implementation handover for Claude

1. Read [manifest.json](manifest.json) at build time. Resolve each path relative to this file. Select the current learner’s ID from [the existing roster](../../../../mobile/previewProfile.cjs), then the authorised pose key. For example, `teachers.penguin.poses.explaining` resolves to `penguin/explaining.png`. Preserve the Rhino pointing path outside this folder.
2. Generate literal asset imports for Metro and equivalent web URLs from this mapping. Use optimised copies for the target pixel density. Retain alpha, aspect ratio and transparent padding. Load the selected teacher on demand. Keep the sheets, screenshots and source masters out of the production bundle.
3. Keep the mascot in its own non-interactive layer. Anchor the square to the desk, use contain scaling and keep the same slot across gestures. Each layouts file contains CSS overrides for the [G2 artboards](../source/views.json). Empty values inherit the G2 rules. For intermediate sizes recompute the available bounds after safe areas, text wrapping and controls. On rotation maintain the current frame and learner input. Review every graphical change in both phone and tablet orientations and on desktop.
4. TeachingScene displays only the gesture allowed by the current MTL frame. The Brain owns assessment. Never derive poses from answers, keywords, timers or local correctness. In an unrevealed prediction suppress gestures that could signal the answer. In a visually guided prediction show only authorised cues. During independent work omit teaching gestures and assistance, including spoken or accessibility hints. Preserve required neutral input controls. If a pose fails to load, use the same teacher’s neutral art when allowed or omit the layer. Never retain a previous cue across frames.
5. Keep mascot art decorative for assistive technology. Provide the authorised bilingual instruction and accessible read-aloud control separately. Communicate any essential meaning through authorised content independently of the gesture.

### Motion guidance for review

These are flattened stills. Start with a direct pose swap after decode. Cancel pending swaps on frame, learner or mode changes. For later motion trials use a brief transition with fixed desk contact. Avoid double eyes, sliding paws, stretched torsos and continuous celebration loops. Blinking, breathing and articulated gestures need separately reviewed matching frames or rigs. Respect reduced motion with immediate static changes. Pause offscreen and never gate a learner action on animation completion.

### Reproduce the checks

From the repository root with Node, Python 3, Pillow, Playwright and Chromium available, run

```sh
sha256sum -c docs/design/intelligent-teaching/SHA256SUMS
sha256sum -c docs/design/intelligent-teaching/teachers/SHA256SUMS
python3 -B docs/design/intelligent-teaching/teachers/verify.py
```

The verifier checks roster IDs, six unique PNG paths per teacher, dimensions and transparency. It measures five English Chromium fixtures and checks scaled alpha at 128 or above against the rectangular control and board bounds. Review bubble tails, soft edges and desk contact visually. Before release test English and Afrikaans, enlarged text, screen readers, reduced motion, safe areas and rotation on real phones and tablets, plus touch and mouse on web. Check prediction and exam transitions for stale cues.


[![Six approved rhino poses](rhino/Rhino.png)](rhino/Rhino.png)

## Pose keys and visual intent

Each link opens the original 1254 × 1254 transparent RGBA PNG. The existing G2 pointing file is the single source for both sets. The five other poses were generated using that illustration as the identity reference.

| Pose key | What a child should see | Keep consistent across species |
|---|---|---|
| [welcoming](rhino/welcoming.png) | A friendly wave and eye contact | Open gesture beside the face, other limb at rest |
| [pointing](../source/rhino-pointing.png) | Attention directed to the teaching surface | Gaze follows the gesture. Keep the target visible. |
| [thinking](rhino/thinking.png) | A patient pause to think | Curious gaze, relaxed mouth and a quiet pose with no answer cue |
| [explaining](rhino/explaining.png) | An invitation to look at an idea | Open presenting gesture and a gentle speaking expression |
| [encouraging](rhino/encouraging.png) | Reassurance to keep trying | Small affirmative gesture, soft smile, no judgement |
| [celebrating](rhino/celebrating.png) | A brief shared moment of delight | Lifted limbs and joyful expression within the usual silhouette |

The pose keys describe visual intent. TeachingScene must take its cues from the authorised teaching frame. The mascot never decides correctness, mastery, rewards or progression. Avoid revealing an answer through gaze, expression, gesture, animation or read-aloud during predictions and independent assessments.

## Character continuity

Start with each character’s own [approved neutral model](../../../../mobile/assets/mascots/optimised) and its ID in [the mobile roster](../../../../mobile/previewProfile.cjs). Preserve its species, facial structure, proportions, colours, clothing, accessories and material finish. The rhino’s glasses, horn, hoodie, straps and fingers belong to this character. Match the lighting, depth and warmth across the cast.

| Character IDs | Details to compare across all six poses |
|---|---|
| lion, fox, panda | Mane or ear outline, muzzle, eye markings, cheek width and paw placement |
| elephant, giraffe, zebra | Trunk or muzzle shape, ear span, neck length and individual markings. Keep the desk contact and face clear. |
| owl, penguin | Preserve body width and beak shape. Use wing or flipper gestures instead of adding fingers. |
| rabbit | Preserve both ear tips, inner ear colour and head scale. Allow vertical clearance during celebration. |

For each teacher, align the neutral and pointing views at the desk first. Compare the other poses at equal scale. Check that a smile does not inflate the cheeks or widen the torso. Trace each arm through its shoulder and cuff. Match fabric, seam, knit and lighting across the sleeve. Adapt gestures to the species. Keep hands, wings, ears and hair inside the available space. Never bake scenery, desk, text, counters or effects into the character PNG.

Supply six separate transparent masters, a labelled comparison sheet and classroom previews across the five G2 formats. Check both languages, hand and desk contact, high contrast edges, read-aloud clearance, motion sensitivity and small-screen readability. Present each set for review before treating it as approved. All ten static sets are approved. Animation and production integration remain pending.

## G3.1 · Rhino placement for Claude

[![Approved phone review showing all six poses](rhino/Phone.png)](rhino/Phone.png)

The phone sheet repeats one instruction to isolate pose differences. It is a visual comparison, not an authored sequence. Keep pose changes anchored to the desk. Use a stable slot and uniform scale so the character does not jump when its expression changes.

In a Chromium overlay check, the original portrait offsets put some opaque pixels at the phone edge and the wave near the tablet bubble. The following **proposed integration offsets** cleared the checks without changing the approved captures. Coordinates are CSS pixels relative to the G2 artboard. Adapt them to safe bounds and actual text measurements.

| G2 viewport | Placement tested with all six poses |
|---|---|
| 390 × 844 phone | Character left 0, top 63, square 213. Bubble left 204, top 76, width 176. Tail bottom 42. |
| 768 × 1024 tablet | Character left 55, top 53, square 322. Retain G2 bubble. |
| Both landscape layouts and desktop | Retain the respective G2 placements. |

The check sampled character pixels at alpha 128 or higher against the viewport and the rectangular bounds of the logo, bubble, audio control, exit and board. All 30 combinations passed with the proposed placements. Check the bubble tail, soft edges and moving gestures visually on physical devices before release. The test did not establish animation quality, bilingual fit or device acceptance.

From the repository root run `sha256sum -c docs/design/intelligent-teaching/teachers/SHA256SUMS` to verify all ten sets of masters, comparison sheets and archived layout previews.

## G3.2 · Founder-approved Elephant

[![Six approved Elephant gestures](elephant/Elephant.png)](elephant/Elephant.png)

Use the [six transparent masters](elephant/) by the same pose keys as Rhino. The [neutral elephant](../../../../mobile/assets/mascots/optimised/elephant-neutral.webp) anchors the design. The pointing pose established the curled trunk, wide ears, blue glasses, blue cuffs and hand placement for the other five gestures. Keep the trunk clear of both hands.

Review [all poses at the phone desk](elephant/Phone.png) and the pointing previews for [portrait phone](elephant/phone-portrait.png), [landscape phone](elephant/phone-landscape.png), [portrait tablet](elephant/tablet-portrait.png), [landscape tablet](elephant/tablet-landscape.png) and [desktop](elephant/desktop.png). The [CSS offsets](elephant/layouts.json) apply to the corresponding G2 review fixtures. Use them for visual comparison only. They allow room for the ears while keeping the hands at desk height. All 30 English Chromium combinations passed the same bounds check described above. Physical device, Afrikaans, accessibility and motion reviews remain pending.

## G3.3 · Founder-approved Lion

[![Six approved Lion gestures](lion/Lion.png)](lion/Lion.png)

The [six transparent masters](lion/) follow the Rhino pose keys. Preserve the [original Lion’s](../../../../mobile/assets/mascots/optimised/lion-neutral.webp) copper mane, navy frames, amber eyes, cream muzzle, freckles, blue hoodie and yellow straps. Keep the resting paw on the desk and the presenting paw clear of the read-aloud control. A smile should leave the mane and cheek width stable.

Compare [all six phone poses](lion/Phone.png) and the pointing previews for [portrait phone](lion/phone-portrait.png), [landscape phone](lion/phone-landscape.png), [portrait tablet](lion/tablet-portrait.png), [landscape tablet](lion/tablet-landscape.png) and [desktop](lion/desktop.png). The [G2 CSS offsets](lion/layouts.json) are for visual review only. All 30 English Chromium combinations passed the same bounds check as Rhino. Physical device, Afrikaans, accessibility and motion reviews remain pending.

## G3.4 · Founder-approved Zebra

[![Six approved Zebra gestures](zebra/Zebra.png)](zebra/Zebra.png)

Use the [six transparent masters](zebra/) with the shared pose keys. Check the [original Zebra](../../../../mobile/assets/mascots/optimised/zebra-neutral.webp) when comparing the paired forehead stripes, cheek markings, swept mane and ear tips. Preserve the muzzle width through smiles and keep both cuffs continuous with the blue sleeves.

Compare [all six phone poses](zebra/Phone.png) and the pointing previews for [portrait phone](zebra/phone-portrait.png), [landscape phone](zebra/phone-landscape.png), [portrait tablet](zebra/tablet-portrait.png), [landscape tablet](zebra/tablet-landscape.png) and [desktop](zebra/desktop.png). The [G2 CSS offsets](zebra/layouts.json) are for visual review only. All 30 English Chromium combinations passed the same bounds check as Rhino. Physical device, Afrikaans, accessibility and motion reviews remain pending.

## G3.5 · Founder-approved Panda

[![Six approved Panda gestures](panda/Panda.png)](panda/Panda.png)

Use the [six transparent masters](panda/) with the shared pose keys. Preserve the [original Panda’s](../../../../mobile/assets/mascots/optimised/panda-neutral.webp) charcoal eye patches, ivory tuft, blue frames, teal hoodie and yellow-trimmed blue straps. Compare the cheek width and ear spacing in the smile and celebration at the same scale. Keep the resting paw on the desk.

Compare [all six phone poses](panda/Phone.png) and the pointing previews for [portrait phone](panda/phone-portrait.png), [landscape phone](panda/phone-landscape.png), [portrait tablet](panda/tablet-portrait.png), [landscape tablet](panda/tablet-landscape.png) and [desktop](panda/desktop.png). The [G2 CSS offsets](panda/layouts.json) are for visual review only. All 30 English Chromium combinations passed the same bounds check as Rhino. Physical device, Afrikaans, accessibility and motion reviews remain pending.

## G3.6 · Founder-approved Owl

[![Six approved Owl gestures](owl/Owl.png)](owl/Owl.png)

Use the [six transparent masters](owl/) with the shared pose keys. Preserve the [original Owl’s](../../../../mobile/assets/mascots/optimised/owl-neutral.webp) ear tufts, cream facial markings, indigo frames and golden beak. The long primary feather points, a wing over the heart encourages and raised wings celebrate. Keep the torso width stable as the wings open. See the [side-by-side comparison](owl/Comparison.png).

Compare [all six phone poses](owl/Phone.png) and the pointing previews for [portrait phone](owl/phone-portrait.png), [landscape phone](owl/phone-landscape.png), [portrait tablet](owl/tablet-portrait.png), [landscape tablet](owl/tablet-landscape.png) and [desktop](owl/desktop.png). The [G2 CSS offsets](owl/layouts.json) are for visual review only. All 30 English Chromium combinations passed the same bounds check as Rhino. Physical device, Afrikaans, accessibility and motion reviews remain pending.

## G3.7 · Founder-approved Giraffe

[![Six approved Giraffe gestures](giraffe/Giraffe.png)](giraffe/Giraffe.png)

Use the [six transparent masters](giraffe/) with the shared pose keys. Preserve the [original Giraffe’s](../../../../mobile/assets/mascots/optimised/giraffe-neutral.webp) slender spotted neck, brown-tipped ossicones, forehead spots, blue glasses and yellow straps. Keep the tips clear of the logo and controls while anchoring the resting hand to the desk. See the [side-by-side comparison](giraffe/Comparison.png).

Compare [all six phone poses](giraffe/Phone.png) and the pointing previews for [portrait phone](giraffe/phone-portrait.png), [landscape phone](giraffe/phone-landscape.png), [portrait tablet](giraffe/tablet-portrait.png), [landscape tablet](giraffe/tablet-landscape.png) and [desktop](giraffe/desktop.png). The [G2 CSS offsets](giraffe/layouts.json) are for visual review only. All 30 English Chromium combinations passed the same bounds check as Rhino. Physical device, Afrikaans, accessibility and motion reviews remain pending.

## G3.8 · Founder-approved Fox

[![Six approved Fox gestures](fox/Fox.png)](fox/Fox.png)

Use the [six transparent masters](fox/) with the shared pose keys. Preserve the [original Fox’s](../../../../mobile/assets/mascots/optimised/fox-neutral.webp) dark ear tips, blue eyes, white cheeks, turquoise hoodie and orange straps. See the [side-by-side comparison](fox/Comparison.png).

Compare [all six phone poses](fox/Phone.png) and the pointing previews for [portrait phone](fox/phone-portrait.png), [landscape phone](fox/phone-landscape.png), [portrait tablet](fox/tablet-portrait.png), [landscape tablet](fox/tablet-landscape.png) and [desktop](fox/desktop.png). The [G2 CSS offsets](fox/layouts.json) are for visual review only. At 768 × 1024 the Fox moved 12 CSS pixels right to clear the exit control while retaining desk contact. All 30 English Chromium combinations then passed the same bounds check as Rhino. Physical device, Afrikaans, accessibility and motion reviews remain pending.

## G3.9 · Founder-approved Rabbit

[![Six approved Rabbit gestures](rabbit/Rabbit.png)](rabbit/Rabbit.png)

Use the [six transparent masters](rabbit/) with the shared pose keys. Preserve the [original Rabbit’s](../../../../mobile/assets/mascots/optimised/rabbit-neutral.webp) folded pink-lined ears, blue frames, whiskers and two front teeth. See the [side-by-side comparison](rabbit/Comparison.png).

Compare [all six phone poses](rabbit/Phone.png) and the pointing previews for [portrait phone](rabbit/phone-portrait.png), [landscape phone](rabbit/phone-landscape.png), [portrait tablet](rabbit/tablet-portrait.png), [landscape tablet](rabbit/tablet-landscape.png) and [desktop](rabbit/desktop.png). The [G2 CSS offsets](rabbit/layouts.json) are for visual review only. At 768 × 1024 use a 270 px square at left 65 and top 98 to clear the controls while retaining desk contact. All 30 English Chromium combinations then passed the same bounds check as Rhino. Physical device, Afrikaans, accessibility and motion reviews remain pending.

## G3.10 · Founder-approved Penguin

[![Six approved Penguin poses](penguin/Penguin.png)](penguin/Penguin.png)

Keep the [original Penguin’s](../../../../mobile/assets/mascots/optimised/penguin-neutral.webp) blue headphones, gold earcups, cheek shape and smooth flippers. Use the tapered tip to point, one flipper over the heart to encourage and two raised flippers to celebrate. See the [character comparison](penguin/Comparison.png) and [phone sheet](penguin/Phone.png).

Review [portrait phone](penguin/phone-portrait.png), [landscape phone](penguin/phone-landscape.png), [portrait tablet](penguin/tablet-portrait.png), [landscape tablet](penguin/tablet-landscape.png) and [desktop](penguin/desktop.png) with the [tested offsets](penguin/layouts.json).
