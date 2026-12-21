# A1.2 · Approved living mascot framework

Use this directory alongside the sibling teachers and A1.1 folders from the same checkout. The standalone pack command embeds Rhino for offline review.

[Approved motion reference](../A1.1/Motion.md) · [Artwork index](../teachers/manifest.json) · [Review controls](Review.html)

This isolated prototype maps a teaching gesture to the selected teacher. Only Rhino has a motion adapter. The other nine teachers use their approved static G3 artwork. The review controls and the still desktop classroom are for testing. Keep them outside learner builds.

## Run from this folder

- Run `node verify.cjs` to check the controller against the mobile roster and manifest.
- Run `node pack.cjs /tmp/Rhino-review.html` and open that file locally. It embeds the six approved Rhino poses, renderer and reference backdrop. No server or account is needed.
- With Python Playwright and Chromium installed, run `python3 browser_test.py /tmp/Rhino-review.html` after packing. It uses local files for the fixture.
- To exercise all ten identities, serve the parent directory with `python3 -m http.server 8091 --bind 127.0.0.1 --directory ..` and visit [the local review](http://127.0.0.1:8091/A1.2/Review.html).
- Select a gesture, then interrupt it with another. Switch to Independent assessment or Unrevealed prediction during a gesture. The entire teaching fixture clears immediately. These modes demonstrate suppression only. A real exam keeps its separate question and neutral entry controls.
- Mute starts on. Clear it and press Read instruction to request the device’s English voice. Word boundaries drive a short illustrative jaw opening when supported. Browsers without word timing hold a quiet mouth. No voice is bundled. Device voices may use online services. This fixture contains only the fixed sample instruction.
- Choose Reduced motion or enable the operating system preference. The approved still is displayed without an animation loop. Celebration ends after 1.65 seconds. The review host explicitly requests the encouraging pose to match A1.1.

## Boundary for Claude

`controller.js` is a dependency-free reference. Use the host's existing authorised frame and selected profile. The sample field names are local adapter inputs and do not change the MTL contract. Keep the original G3.11 manifest paths relative to its directory. Resolve to literal native imports at build time.

```js
const driver = LivingTeacher.create(manifest, clearPresentation)
const ticket = driver.begin({
  id: frameId, teacher: selectedId, pose: allowedPose,
  mode: 'teaching', authorised: true, narration: true
})
if (ticket) {
  const image = await loadLocal(ticket.path)
  if (driver.current(ticket)) draw(image, driver.sample(ticket, 0, preferences))
}
```

The host must derive authorisation from the shared backend. Never accept the review page’s literal demo permissions, timers, answer strings or learner performance as permission to give a cue. Do not infer or mark answers. Call begin once per authorised replacement, including changes in mode, teacher, language or target. Every begin invalidates prior tickets even for the same ID. Pass the ticket by identity. A null ticket or null sample means clear. Invalidate with cancel on unmount, app background, asset failure or interruption. The clear callback must synchronously hide prior layers, cancel scheduled draws, stop owned speech and remove pending hints or haptics. Guard every asynchronous callback with current(ticket).

- Only teaching and guided-practice accept general authorised cues. Unknown modes, independent assessments and unrevealed predictions are blocked. Guided-prediction also requires visualCue true and a non-empty semantic target ID. The host must validate it against the authorised attention list and suppress the pose if its direction would mislead. Only static thinking, pointing or explaining are eligible there. Never infer targets from text or digits.
- Pass elapsed monotonic milliseconds to sample. Wave and tilt use radians. Breath uses local artwork units. Nod, blink, cheer and mouth use normalised amplitudes. Stop requesting frames when settled unless authorised audio continues. A completed celebration returns null. Only a new explicit cue may follow. Do not recycle or replay cues on rotation.
- Set reducedMotion and systemReduced explicitly. Either preference or missing motion settings gives static artwork. Muted or missing audio permissions suppress speech movement. An audio sample needs the same ticket, playing true and a finite openness value. Use the current narration playhead for reviewed EN and AF mouth timings. Never send classroom data to an unapproved voice service. No independent sound, vibration or celebration is dispatched by this driver.
- The review uses immediate interruption cuts. Preserve the approved A1.1 short transition only between compatible, authorised beats of the same frame. Never blend a stale pose across a permission boundary. Keep overlays noninteractive and decorative. Expose instructions once in the live accessible speech bubble.

## Artwork work still required

Use [the pose and placement references](../teachers/README.md) and test each motion envelope against all five layouts. For each new teacher calibrate its own head and desk pivots, open and closed lids, sleeve overlaps, speaking shapes, gaze and gesture reach. Do not borrow Rhino coordinates. Keep Elephant’s trunk separate, Lion’s mane and Fox’s cheeks stable, Zebra’s stripes and Panda’s eye patches aligned, Giraffe’s neck and Rabbit’s ears uncropped. Use Owl wings and Penguin flippers with beak articulation. Preserve the selected teacher during load failures.

This desktop study uses the approved masked Rhino artwork. Production-quality arm transitions, full lip sync, native performance, device voices, bilingual accessibility and physical-device testing are pending. The controller never selects lesson content or records evidence.
