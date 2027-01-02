# Wraggies A1.15 · Founder-approved mascot motion

The founder approved the ten A1.14 explaining studies and all 50 remaining A1.15 studies. This approval covers visual motion across ten teachers and six poses. The approved G3 roster includes Fox and Rabbit, superseding the older charter examples of Monkey and Hippo for this artwork. Keep the app's living layer off pending device review and integration approval. No deployment, teaching or data changes accompany this package.

Open Review.html in a browser with WebGL 2. It contains all artwork, with no server or account needed. Select a teacher, select a pose and choose half speed to check a transition. Stop returns to the original painting. System reduced motion shows stills. Class.mp4 shows all 60 combinations in 14.4 seconds. The group reel staggers blinks for legibility. Simulated. Both use synthetic word events and have no audio. The player is the reference for interactive timing.

## Files for Claude

* library.json maps each teacher to six local 640 × 640 WebP paintings in controller order. The 60 paintings are copied unchanged from the A1.14 review. Reuse existing matching artwork at integration. Avoid duplicating the asset tree.
* controller.js preserves the A1.12 authority and timing rules. build.cjs combines landmarks.js, face.js, lion.js, skeleton.js and runtime.js into adapters.js. The controller script must load first for browser use. CommonJS consumers can require adapters.js. This is a browser implementation with DOM canvas dependencies. It has no native React Native renderer.
* landmarks.js records each teacher's opening, pointing, smile, eye and wave coordinates. face.js retains A1.14 expression profiles. lion.js preserves the Lion study. Mouth colours come from the original art. Encouraging opens the smile using the same teacher's welcoming interior. Other speaking gestures articulate the painted lower lip. Thinking keeps its painted mouth and tilts. Celebrating keeps its closed eyes and uses a short double lift.
* skeleton.js drives a textured 80 × 80 mesh with head, wrist, shoulder and desk weights. One shared WebGL 2 surface is copied immediately into each output. Missing WebGL falls back to the original painting for the five new poses. Explaining uses Canvas 2D. Do not treat review performance on Chromium as a mobile performance guarantee.
* Review.html, review.js, film.py, player.html, player.cjs and narration.cjs are review fixtures. Never ship synthetic timing, films or the embedded player in the application.

## Binding

Create a transparent 704 × 672 canvas or the existing 880 × 840 canvas. Logical artwork occupies 400 × 400 at (20, 12) in 440 × 420. Decode the current teacher's six square 640px WebPs in library order. Keep one rig and motion controller per mounted teacher. Release references when changing teachers.

    const draw = adapters[teacher](canvas, images)
    const motion = createMotion(() => draw(null))
    const ticket = motion.begin(authorisedFrame)
    // Only while the host allows the current cue
    const state = motion.sample(ticket, elapsedMs, preferences, audio)
    draw(state)

Use createMotion from adapters.js for the damped jaw. The historical controller alone does not supply the new smoothing. Pass strictly increasing elapsed milliseconds from the current cue. Supply explicit booleans muted, reducedMotion and systemReduced. Audio carries ticket, playing, openness in [0,1] and optional ending during the existing 160 ms voice tail. Only feed real voice events for the current ticket. Missing events, zero outside the tail, mute and cancellation restore the painted mouth. Thinking and celebrating ignore voice. The preview's staggered blink offsets are never needed by a host.

Call motion.cancel() on teardown, hiding, cue changes, load failure and host disallow. Check motion.current(ticket) after every decode and before drawing. A null sample clears the overlay. After celebration ends the host owns the next approved still. Keep independent and unrevealed assessments free of this layer. Only explicitly authorised guided prediction visuals are static. Never derive cues from correctness, taps, elapsed absence or local learner history.

## Reproduce and verify

Run from the extracted directory on Linux with Node, Python 3, Playwright for Python, Chromium at /usr/bin/chromium and FFmpeg. The test harness intercepts the local art.invalid fixture URLs.

    sha256sum -c SHA256SUMS
    node build.cjs
    node verify.cjs
    python3 test.py
    node player.cjs
    python3 player_test.py
    python3 film.py

Code-verified Chromium checks cover 60 exact rest comparisons against the original rendered paintings, movement in 60 poses, 40 speech responses, 20 silent responses, paused and muted states, reduced motion, stale cues and cancellation. The player smoke test covers 390 × 844, 845 × 390, 768 × 1024, 1024 × 768 and 1280 × 720 CSS pixels. These checks cannot establish invisible seams on physical devices.

Before integration inspect blink edges, glasses, Rabbit's teeth, Elephant's trunk, both beaks, hand joins and desk contact with the actual D1 desk. Check real English and Afrikaans device narration, speech pauses, orientation changes, Safari, Android, reduced motion, backgrounding, context loss and frame pacing. No physical-device, native, live voice or educational acceptance is implied.
