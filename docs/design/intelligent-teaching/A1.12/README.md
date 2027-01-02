# Living Mascot Library · A1.12

Ten approved teachers, six poses each. Penguin completes the set. This is an isolated Canvas reference for Claude. No app integration, assessment logic, data collection or deployment is included.

Open **A1.12/Review.html** from the extracted package in a desktop browser. Choose a teacher and gesture. Switch to independent assessment or unrevealed prediction during playback to exercise cancellation. The whole fixture disappears. A live assessment keeps its separate neutral question and input controls. For browsers that restrict local images, serve the extracted root with `python3 -m http.server 8091 --bind 127.0.0.1` and open http://127.0.0.1:8091/A1.12/Review.html.

## Single entry point

- [library.json](library.json) maps stable teacher IDs to approved G3 poses, layout offsets, motion source and reference films. Resolve poses and layouts from teachers/ and films and adapters from A1.12/. Keep the Rhino pointing image at source/rhino-pointing.png.
- [build.cjs](build.cjs) wraps each approved makeRig in its own scope, preserving original masks and pivots. [adapters.js](adapters.js) is generated. Edit the relevant source only after review. Never concatenate the old controllers.
- [controller.js](controller.js) is the single timing and permission controller. Use LivingTeacher.create(library, clear, adapters). Pass only a current authorised display cue to begin. Decode the selected teacher's six images in library.poses order. After each await verify current(ticket). Bind adapters[ticket.teacher](canvas, images) once per selection and render sample(ticket, elapsedMs, preferences, audio) on an 880 × 840 transparent canvas. Drop old references and cancel timers, speech and pending cues on changes or exit. A null sample clears the gesture. Only a fresh authorised cue may follow a cheer.
- The review's manual buttons, English device voice and automatic encouraging hold are synthetic examples. In TeachingScene the host supplies the learner's teacher, locale, narration timing, permissions and target. Never choose feedback from a response in this renderer. The Brain and MTL retain authority.
- Unknown or restricted modes clear immediately. A guided prediction requires an explicitly permitted static pointing, explaining or thinking cue with a target. Host validation must establish that the target is safe and visible. Never mount the review classroom in an independent assessment. Honour both motion preferences and mute. Voice events must carry the current ticket.
- Use the G2 layout and teacher-specific offsets. The 400-square source occupies (20,12) in a 440 × 420 padded layer. Preserve uniform scale and desk contact. The demo shows the desktop fixture only. Validate pointing direction, clipping, voice, memory, reduced motion, assistive technology and all five device formats in both languages before native adoption. The approved films are silent with simulated speech. Their dissolves are for comparison only.

## Reproduce

From the intelligent-teaching directory or extracted package root, run

    node A1.12/build.cjs
    node A1.12/verify.cjs
    python3 A1.12/check.py
    sha256sum -c A1.12/SHA256SUMS

The browser check uses Python Playwright and /usr/bin/chromium. It tests visible motion for every pair, a stale load during a mode change, both restricted modes and reduced motion. The controller check covers all 60 mappings, timing bounds, mute, guided prediction and cancellation. These checks do not establish native or physical-device readiness.
