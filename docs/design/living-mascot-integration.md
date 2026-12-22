# A1: Living Mascot integration (Astra's A1.12 library)

Founder brief: 21 December 2026, "A1 Integration — Wraggies Living Mascot Library", with the
clarification that the home screen stays exactly as approved and that D1 is the benchmark.
Status: review player only. Nothing is deployed, migrated or switched on in the app.

## What was integrated

- **Astra's A1.12 handover**, copied unchanged from `wraggies-v3-mobile` at f05e84f into
  `docs/design/intelligent-teaching/A1.12/` (9 files, 67 KB). Every file and the 71 artwork files
  it animates match Astra's own `SHA256SUMS`. Her `verify.cjs` passes: 60 pose mappings, motion
  bounds, mute, mode switches, stale tickets and cancellation. The A1.1-A1.11 films, masters and
  reference videos (about 136 MB) were **not** copied.
- **Her controller and rigs in the app**, `mobile/livingMascot/controller.js` (byte-identical) and
  `mobile/livingMascot/adapters.js` (byte-identical apart from a 2-line header and an export line,
  so the app can load it; a test checks this). Nothing of hers was redrawn or re-timed.
- **One shared component**, `mobile/LivingMascot.js`. It holds the approved still pose (or the
  neutral portrait) and, over it, the living layer. It works for all ten teachers and all six
  poses, and has no subject, grade or language of its own. Every teaching activity uses it the
  same way: the host passes the authored pose and a cue.
  - `livingMascot/cue.cjs`: the only mapping from a screen's authored frame to Astra's cue. Lesson
    "show" and "together" frames and the response frames (right, help, reveal) map to `teaching`.
    "try" maps to `guided-practice`. A guided prediction gets Astra's own rule (still only).
    Independent assessment and any unknown host get **no cue**, so nothing that could move is
    even mounted.
  - `livingMascot/narration.cjs`: the mouth follows the device voice's own start, word-boundary
    and end events for this frame's line. With no voice, no word events or sound off, the mouth
    stays still; continuous speech is never simulated. Smoothing (founder, 21 December 2026):
    each real word opens the mouth for about as long as that word takes to say (from its letters,
    230 to 560 ms), with a small beat per syllable, eased in (35 ms) and out (70 ms). A new word
    no longer snaps the mouth shut, and when the line ends it closes over 160 ms instead of in
    one frame. At 60 frames a second the largest change between frames is about 0.15 of a full
    opening (it was a full open-to-shut snap before).
  - `livingMascot/LiveLayer.web.js`: an 880 × 840 canvas laid exactly over the still pose (the
    400-square source at (20, 12) in Astra's 440 × 420 layer). It loads the chosen teacher's six
    poses once (the 640 px copies the screen already shows, from the browser cache) and binds
    Astra's rig once per teacher. It draws while her controller says the cue is current, then
    hands back to the still.
    - It cancels on a new frame, unmount, a hidden page, leaving the page, reduced motion or a
      failed load.
    - Every load is checked against the current ticket before drawing.
  - `livingMascot/LiveLayer.js`: native iOS and Android show the still poses (see limitations).
- **D1 host**: `review/teaching/G2Scene.js` draws the teacher through `LivingMascot`. `D1Child.js`
  builds the cue from the authored frame and tags the read-aloud line with it.
  - The frozen `TeachingScene.js`, the MTL, the Brain and marking are unchanged.
  - `presentation-events.cjs` keeps its neutral rule for the later questions.
  - Its empty film registry stays unused: A1.12 replaces films with live rigs.

## Behaviour in D1 (checked in the browser)

| Moment                                   | What the teacher does                                             |
| ---------------------------------------- | ----------------------------------------------------------------- |
| A lesson opens                           | **Welcoming**: wave and nod (2.3 s), then rests on the still pose |
| "I show you" / "Together"                | **Pointing** toward the board, or **explaining**                  |
| A lesson question                        | **Thinking**: a slow head tilt, the same whatever the child taps  |
| First wrong answer (marking decides)     | **Encouraging**: two nods                                         |
| Second wrong answer                      | **Explaining**                                                    |
| Right answer, finished build, lesson end | **Celebrating**: a single short cheer, then the still pose        |
| On your own (independent questions)      | Neutral portrait, **no living layer at all**                      |
| Reduced motion                           | Still poses only; the layer is never mounted                      |

Each gesture plays once, for Astra's duration (1.65-2.75 s). It is never looped and never
triggered by a tap. A replay of the bubble's line replays the gesture once.

### Founder review fixes (21 December 2026)

- **Teacher set back.** The teacher is drawn at 90% size, lowered by the same amount, and sits
  behind the desk lip, so the desk no longer looks as if it cuts the animal (`SET_BACK` in
  `review/teaching/G2Scene.js`).
- **Brown line on the board.** The founder saw a thin line across the chalkboard on iPhone. It
  matches Safari's tile seams when a whole scene is scaled with a CSS transform. On the web the
  stage is now scaled with CSS `zoom` instead; native keeps the transform. Chromium shows no
  line either way, so this fix still needs a check on a real iPhone.
- **Centred pictures.** Block pictures (tens, ones, tap-to-count rows) are now centred in their
  board space, including the tap areas, so empty space is even on each side.

### Founder review fixes, second round (21 December 2026)

- **Full screen.** The scene used to keep one fixed phone shape and showed plain bands at the
  sides when the screen was a different shape (for example inside the Claude app). It now grows
  to the screen's shape (`review/teaching/g2-fill.cjs`). The chalkboard, sky, desk and desk lip
  take the extra room. The teacher, bubble and buttons keep their size and their place, and the
  teacher stays behind the desk. Text, pictures and touch targets keep their size. A screen far
  from the design shape grows by at most 35% in each direction; past that it is still banded.
- **Wide boards.** On a wide board with no answer cards (phone landscape, tablet), the buttons
  now sit in a narrow column and the picture gets the rest of the board, so it is centred.
- **Mouth while counting aloud.** The numbers said as the child counts (and a replayed digit,
  and the numbers said while building) are now part of the frame's narration. A teacher whose
  gesture has finished wakes for the mouth only and rests again when the voice stops. The
  body stays still, so a tap never replays a gesture. As before, the mouth moves only with real
  voice word timing, and never in "on your own" questions, where nothing moves.

### Founder decision: still poses only for now (21 December 2026)

The founder saw a glitch in the lion's mouth while speaking. The cause is in Astra's A1.12 rigs,
not in our copies of her pictures (her original PNGs give the same result). For the welcoming,
explaining and pointing poses, the rig replaces the painted mouth with a drawn one whenever the
teacher moves: a smooth cream patch (no fur texture), a plain dark opening and a pasted lower
jaw. It does this even when the teacher is silent (its mouth value never goes below 0.22), so
the mouth changes the moment the gesture starts. All ten teachers do this to some degree.

The founder chose **still poses only** until Astra revises the mouths. `LIVING_LAYER_ON` in
`mobile/LivingMascot.js` is `false`, so the moving layer is never mounted. Everything behind it
(cues, narration timing, waking for counted numbers, cancelling, reduced motion) is unchanged
and still tested, and turning it back on is that one line, with the founder's approval.

#### Mouth brief for Astra

1. Keep the painted mouth exactly as in the still pose whenever the teacher is not speaking
   (mouth value 0 should draw the original mouth, not a drawn one).
2. For speech, use painted mouth shapes from the same artwork (for example a closed, a
   half-open and an open mouth per pose, with fur texture, tongue and shading), blended or
   swapped by the mouth value, instead of a flat filled shape over a smooth gradient.
3. No visible edge between the moving jaw and the face at phone size (390 px wide) and on a
   tablet.
4. Evidence: the founder's iPhone screenshot (lion, explaining), and side-by-side renders of
   the still pose, the rig at rest (mouth 0) and the rig speaking (mouth 0.6) for all ten
   teachers. Claude can regenerate these from the A1.12 files on request.

## Verification

- `scripts/review/a1-living-mascot.test.ts` (23 tests):
  - Astra's checksums and her verify script.
  - The copies are byte-identical.
  - Ten rigs exist, and no films are in the build.
  - The cue rules, including every D1 lesson frame × both languages × all ten teachers accepted by
    her controller, and every independent question giving no cue.
  - The narration and mouth rules, and reduced motion.
  - Cancellation code is present.
  - Native still fallback.
  - Only teaching hosts import the component: the home screen and every other screen do not.
- Browser checks (Playwright, Chromium):
  - Alignment against the still pose for all ten teachers: at most 1.7% of pixels differ, from the
    gesture's last breath. There is no offset or scale error.
  - No frame without a teacher, for all ten teachers (every animation frame sampled).
  - All six poses animated in a full lesson walk. No layer in the independent questions.
  - Reduced motion: no layer.
  - Five formats (phone and tablet portrait and landscape, desktop) in English, and phone in
    Afrikaans, with no errors.
- The existing review tests (135), mobile tests (329) and mobile lint pass.

## Performance

| Measure                          | Result                                                                                                     |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Added code                       | 52 KB raw: Astra's rigs 34 KB, controller 4 KB, the rest is ours. +11 KB gzipped in the bundle             |
| Added images                     | None. The six poses of the chosen teacher are already shown as stills                                      |
| Memory while a teacher is loaded | About 10 MB of decoded poses (6 × 640² RGBA), plus two canvases of 880 × 840 (about 6 MB), for the session |
| Frame rate, desktop CPU          | 60 fps steady (median 16.7 ms)                                                                             |
| Frame rate, CPU slowed 4×        | 30 fps steady (median 33 ms), one 0.2 s hitch at the start                                                 |
| Work when idle                   | None: no timer runs between gestures, and nothing runs while the page is hidden                            |

## Remaining limitations (native, accessibility, physical devices)

1. **Native apps show still poses.** Astra's rigs use the browser Canvas (Path2D clips, an
   offscreen layer). React Native has no Canvas. A native renderer needs a drawing library
   (for example Skia), which would be a new dependency and needs approval. Porting must keep her
   masks and pivots exactly.
2. **Mouth movement depends on the device voice.** Many voices send no word-boundary events (often
   Chrome's online voices). Many devices have no Afrikaans voice. Then the mouth stays still and
   the gesture still plays. Recorded narration with timing marks would make this reliable.
3. **Not yet tested on real phones**: memory on low-end Android, Safari on iPhone (canvas and
   image decode), battery, and VoiceOver/TalkBack. The teacher is hidden from screen readers (the
   bubble carries the words), but this needs a check with real assistive technology.
4. **Pointing direction is fixed in the artwork.** In D1 the board is always to the right of or
   below the teacher, so the pose points the right way. A future layout with the board on the left
   would need Astra's guidance.
5. **The app's poses are Astra's approved artwork as 640 px WebP copies**, not her 1254 px PNGs.
   They are visually the same at phone sizes. On a large tablet or desktop, Astra may want to
   check sharpness.
6. **The board seam fix is unverified on WebKit.** Only Chromium is available here; the founder
   should check the board on the iPhone.
7. **D2** still uses the earlier look (no G2 scene). It gets the same component as soon as D1 is
   approved and D2 moves to the G2 scene; no new code is needed for the mascot.

## A2.1 (Astra's maths interactions, awaiting approval)

Nothing from A2.1 is integrated. The extension point is ready: the board area of the G2 scene is
a render function (`children({ w, h })`) that receives its size. A2.1's interactions can be
placed there as one more picture kind beside the G4 blocks and number line, with the teacher
cue unchanged.

## The "Tamagotchi" concept: obsolete functionality for future review (nothing deleted)

The founder removed pet care, clothing bought with stars and accessory economies. Nothing was
deleted or changed in this milestone. These existing pieces belong to that idea and should be
reviewed separately:

- **XP dress-up** (Stage 8): `src/app/kids/dress-up/` (page and actions) and the learner fields
  `outfitHat` and `outfitBackground` (unlocked with XP, nothing spent), used by
  `src/components/kids/Buddy.tsx`.
  - Removing them needs a schema change, a data-inventory update and export/delete handling.
- **Pizza Shop decorations** unlocked by total stars (`src/games/pizza/game.ts`,
  `GameSession.decoration`; nothing is spent).
  - Stars themselves are part of the approved game and are not obsolete.
- **"Animal buddy comes alive"** moods on the web child screens (`Buddy.tsx`, Stage 8 and 37b).
  - These are not care progression, but they overlap with the living mascot and should be
    reconciled with Astra's library.

## A1.15: founder-approved motion (task 365, 22 December 2026)

Astra's A1.15 package (`wraggies-v3-mobile` at f17472b, founder-approved motion for ten teachers
and six poses) is brought in, code only:

- `docs/design/intelligent-teaching/A1.15/`: her README, SHA256SUMS and the code files (adapters,
  controller, build, landmarks, face, lion, runtime, skeleton, library, verify), all matching her
  checksums. Left on her branch: `Class.mp4` (9 MB), `Review.html` (5 MB) and the 60 pose
  paintings, which are byte-identical to the ones already in `mobile/assets/mascots/poses/`.
- `mobile/livingMascot/adapters.js`: her A1.15 rigs, unchanged apart from the same 2-line header.
  `controller.js` is unchanged (identical in A1.12 and A1.15).
- `mobile/livingMascot/LiveLayer.web.js` now uses her A1.15 `createMotion`, which adds the damped
  jaw: with no real voice for the current cue (silent, muted, another cue, cancelled) the rig
  draws the painted mouth, which is item 1 of the mouth brief above. The canvas (880 × 840) and
  the cue, narration and cancelling rules are unchanged.
- **`LIVING_LAYER_ON` stayed `false`** (now preview only, see below). A1.15 has not been checked on a phone; her README lists the
  device checks still needed (blink edges, glasses, teeth, trunk, beaks, hand joins, desk contact,
  real narration, Safari and Android, context loss, frame pacing). Native apps still show the
  still poses (no native renderer).
- Tests: `scripts/review/a1-living-mascot.test.ts` (her checksums and verify script, byte identity,
  the 60 paintings, the damped jaw keeping the painted mouth when silent, the layer staying off).

## A1.15 device testing and the release switch (22 December 2026)

Founder: "Continue integrating the mascot animation and conduct appropriate device testing."

- **One release switch** (`mobile/livingMascot/switch.cjs`). `LIVING_LAYER_ON` is on in
  development (`__DEV__`) and wherever `EXPO_PUBLIC_LIVING_MASCOT=1` (only the Expo step of
  `.github/workflows/test-environment.yml`). Store builds keep it off until the founder has
  verified it on their own phone; then the release change is the one line `const RELEASED = true;`
  (`docs/mobile/release-checklist.md`). `EXPO_PUBLIC_LIVING_MASCOT=0` turns it off in any build.
- **Reduced motion from the phone itself.** `LivingMascot` reads the operating system's setting
  (`AccessibilityInfo`; `prefers-reduced-motion` on the web) as well as the host's, treats motion
  as reduced until the phone answers, and passes it to Astra's controller as `systemReduced`.
- **Unsupported devices, decided automatically (no device list).** A drawing error (for example a
  lost graphics context) or a phone that cannot keep up (a median under 20 frames a second over
  the first half second of a movement) puts the still pose back for the rest of the session. A
  picture that fails to load cancels that cue. If Skia itself cannot load, the still pose stays.
  There is no cheap memory check in React Native without a new library, so none is made.
- **Phone checklist:** `docs/review/mascot-a115/device-checklist.md`.

## A1.15 on iPhone and Android with React Native Skia (22 December 2026)

Founder: "I approve adding React Native Skia at no additional cost ... integrate Astra's
approved animated mascot teachers ... Do not create a separate animation engine or redesign our
mascots."

- **`@shopify/react-native-skia` 2.14.0**, the version Expo SDK 58 lists (`expo install`), which
  Expo Go for SDK 58 already contains. Free, open source (MIT), no service, nothing stored.
- **Same rigs, thin adapter.** `livingMascot/adaptersNative.cjs` is Astra's `adapters.js` byte for
  byte inside a wrapper (`build-native.cjs`; a test checks it) that hands her rigs a Skia-backed
  `document` (`skiaCanvas.cjs`): her 2D canvas calls become Skia picture recordings, her pixel
  reads use a small CPU surface, and her one WebGL vertex shader is followed line for line (a test
  checks her shader text has not changed) and drawn with Skia's `drawVertices`. Skia (CanvasKit)
  draws 85 sample frames (all ten teachers, all six poses, blinks and open mouths) within 0.61% of
  the pixels of her original browser rig in Chromium (differences over 16 of 255).
- **On the phone** (`livingMascot/LiveLayer.js`): one Skia view over the still pose, frames timed by
  `requestAnimationFrame` only while a gesture plays (Reanimated is not in the app), stopped in the
  background and when the screen closes. The damped jaw stays: the phone app reads nothing aloud,
  so the painted mouth is never moved.
- **Where:** the phone app's teaching screens, through `mobile/TeacherMascot.js`: a lesson's steps
  (`LiveLesson.js`: welcoming, then explaining, a cheer on the last step) and the help after an
  answer in a guided part of a teaching sitting (`LiveSession.js`: a cheer for "That's right!",
  explaining for "Here's how it works"; never in independent questions, memory checks or the check
  after a lesson). With the switch off these show exactly the portraits they showed before. The
  frozen teaching scenes (`mobile/teaching/TeachingScene.js`) and every other screen are unchanged.
- **Download size:** +152 KB app code (+59 KB compressed; only the parts of Skia used) and the 60
  pose paintings (+3.8 MB, 60 files). Skia's native library is in Expo Go already; its size in a
  store build is not measured here (no store build was made).
