# Animated mascot teachers (A1.15): checking them on your own phone

_Founder, 22 December 2026: "I want to experience the improved day-one intelligent teaching
journey with an animated mascot on my phone." This is the short list to follow on your iPhone
(and an Android phone, if you have one). Nothing here costs money or goes public. Made-up
learners only._

## Where the teacher moves

The phone app now draws Astra's approved teachers with React Native Skia (approved, free). Expo
Go already contains it, so the private test environment works as it always has
(`docs/test-environment.md`).

The child's chosen animal is the teacher. It moves once at each new moment, for about 2 seconds,
then stands still:

| Screen in the app                                                  | What the teacher does                                       |
| ------------------------------------------------------------------ | ----------------------------------------------------------- |
| A lesson, first step                                               | Waves and nods (welcoming)                                  |
| A lesson, the steps in between                                     | Explains (a small head movement and breath)                 |
| A lesson, last step                                                | A short cheer                                               |
| After an answer, while practising with help: "That's right!"       | A short cheer                                               |
| After an answer, while practising with help: "Here's how it works" | Explains                                                    |
| On your own, memory checks, the check after a lesson               | **Stands still** (nothing may move while a child is tested) |
| Home, menus, the chalkboard teaching scenes, everything else       | As before                                                   |

The mouth stays exactly as painted: the app does not read aloud, so the teacher never "talks".

In the shop version the teacher stays still until you approve it after this check; then it is
switched on with one line (`docs/mobile/release-checklist.md`, "After founder verification").

## The check (about 20 minutes)

Start the test environment and link the phone as usual. Pick a learner, tap **Today's mission**,
and go through a lesson (tap **Next** through the steps) and a few questions with help.

1. **Smooth?** Smooth like a cartoon, or jerky? Does the teacher flash, disappear or jump at the
   start or end of a movement?
2. **Looks right.** The same teacher as the approved artwork: no pale patches, no edges round the
   head, eyes, glasses, beak, trunk or paws, and the mouth exactly as painted.
3. **No delay.** Lessons and the next question open as quickly as before. The first lesson of a
   session may take a moment longer while the six pictures load; say if you notice it.
4. **Nothing covered.** Words and buttons are never covered, and every button works with one tap
   while the teacher moves.
5. **Turn the phone sideways** and back. The teacher keeps its place and size.
6. **Reduce Motion.** Turn it on and open a lesson: the teacher must **stand still** the whole time.
   - iPhone: Settings, Accessibility, Motion, **Reduce Motion**.
   - Android: Settings, Accessibility, **Remove animations** (the name varies by phone).
   - Turn it off again afterwards.
7. **Leave and come back.** Switch to another app in the middle of a movement and come back.
   No stuck or half-drawn teacher.
8. **Ten minutes** (battery and heat). Note the battery percentage, then use lessons for 10 minutes.
   A few percent is normal for 10 minutes with the screen on. Does the phone get warm, or the app
   slower over time?
9. **Same teacher, two looks.** Lesson steps and guided help now show Astra's full pose paintings,
   while the end-of-session and other screens still show the earlier round portrait. Say whether
   the change between them looks right to you, or should match.
10. **Other teachers.** Try a learner with a different animal (the fox, the owl or the penguin).
11. **Tablet** (if you have one): the same checks once.

If the phone is too slow to draw smoothly, the app puts the still teacher back by itself for the
rest of that session. If you see the teacher move once and then never again, say so: that is
this safety net, and it tells us the phone found it too heavy.

## How to report back

One line per item, for example:

> iPhone 13, iOS 18, lion. 1 smooth. 2 OK. 3 first lesson half a second slower. 4 OK. 5 OK.
> 6 still with Reduce Motion. 7 OK. 8 battery 81 to 78, not warm. 9 fox OK, owl blink looks dark.

- Say which phone and which teacher.
- A **screenshot** or short screen recording of anything odd helps most.
- Plain words are perfect: "jerky", "flash", "dark edge round the eye".

## What was already checked on the computer (22 December 2026)

- **Same drawing as Astra's.** Skia (its CanvasKit build, the same engine as on the phone) drew 85
  sample frames (all ten teachers, all six poses, blinks and open mouths) and matched Astra's
  original browser version in Chromium within 0.61% of the pixels (differences over 16 of 255).
  The movement itself changes about a third of the picture.
- **Mouth:** with no voice the mouth value stays at zero through every gesture of every pose.
- **The app builds** for Android and iPhone with Skia (offline export).
- **Download size:** +152 KB app code (+59 KB compressed) and the 60 pose paintings (+3.8 MB).
- **Drawing time (computer, not a phone):** 2 to 9 ms to prepare a frame. Phones run this code more
  slowly; the frame-rate safety net covers a phone that cannot keep up.
- The browser review page (the same rigs on a web canvas, earlier today): no covering of words or
  buttons at seven phone and tablet sizes, no layout shift, steady memory, Reduce Motion still.

Only a real phone can show: smoothness and drawing time on a real phone, the first-load delay,
battery, heat, memory over time, edges at full phone sharpness, iPhone and Android differences,
and VoiceOver or TalkBack (the teacher is hidden from them; the words carry the lesson).

**Found, not changed:** on the browser review page the close and speaker buttons of the D1 scene
are drawn smaller than the 48 px minimum (with or without the animation).
