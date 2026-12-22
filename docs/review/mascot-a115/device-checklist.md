# Living mascot (A1.15): checking it on your own phone

_Founder, 22 December 2026: "Continue integrating the mascot animation and conduct appropriate
device testing." This is the short list to follow on your iPhone (and an Android phone, if you
have one). Nothing here costs money or goes public. Made-up learners only._

## First, one thing to know

Astra's moving teacher is drawn with the phone's **web browser** engine. The phone app itself
(Expo Go and any future store app) has no way to draw it yet, so **in Expo Go the teacher always
stands still**. That is expected, not a fault. Making it move inside the app needs a drawing
library (for example Skia) and your approval first.

So the moving teacher is checked in two places:

| Where                                                               | What you will see                                                            |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| **The teaching review page** in Safari (iPhone) or Chrome (Android) | The moving teacher, in the D1 tens-and-ones lessons. This is the real check. |
| **The test environment** in Expo Go (`docs/test-environment.md`)    | Still poses only, as today. Check that nothing else changed.                 |

The review page is the same one you looked at on 21 December. Ask Claude for a fresh private link
when you are ready; it is never shared publicly.

The moving teacher is **switched on only in previews** (the review page and the private test
environment). A store build keeps it off until you say otherwise.

## The check (about 20 minutes)

Open the review page, tap **D1**, choose a teacher, then **Try it** on a lesson. Do this with the
**lion** first, then two others (for example the fox and the elephant).

1. **Smooth?** When a lesson opens the teacher waves and nods (about 2 seconds), then stands still.
   - Smooth like a cartoon, or jerky?
   - Does the teacher ever disappear, flash, or jump at the start or the end of a movement?
2. **Mouth and eyes.** Look closely at the face while it moves.
   - With the sound **off**, the mouth should stay exactly as painted. No flat or smooth patch.
   - With the sound **on** (tap the speaker), the mouth should move only while the voice speaks,
     and close when it stops. (Some phones have no Afrikaans voice: then it stays closed.)
   - Blinks: no dark edges or lines round the eyes. Glasses stay on the face.
   - Look at the edges between the moving head and the body, and at the paws or hands.
3. **Nothing covered.** The teacher never covers the words in the speech bubble, the chalkboard,
   the close button or the speaker button. Every button still works with one tap while the teacher
   moves.
4. **Turn the phone sideways**, and back. The teacher stays in place and keeps the right size.
5. **Reduce motion.** Turn it on, reopen the lesson: the teacher must **stand still** the whole
   time.
   - iPhone: Settings, Accessibility, Motion, **Reduce Motion**.
   - Android: Settings, Accessibility, **Remove animations** (the name varies by phone).
   - Turn it off again afterwards.
6. **Leave and come back.** Switch to another app for a moment, then come back. No stuck or
   half-drawn teacher.
7. **Ten minutes of use** (battery and heat). Note the battery percentage, then go through lessons
   (tap the speaker button now and then to replay a movement) for 10 minutes.
   - How much battery did it use? A few percent is normal for 10 minutes of screen-on use.
   - Does the phone get warm, or the page slow down over time?
8. **Expo Go (test environment).** Open the app as usual: home, a practice round and the Smart
   Teaching Board look and behave as before. The teacher is still.

## How to report back

Send a short message, one line per item, for example:

> iPhone 13, iOS 18, Safari. 1 smooth. 2 mouth OK silent; with sound the lion's mouth has a pale
> edge (screenshot). 3 OK. 4 OK. 5 still with Reduce Motion. 6 OK. 7 battery 81 to 78, slightly
> warm. 8 Expo Go unchanged.

- Say which phone and which teacher.
- A **screenshot** (or a short screen recording) of anything odd helps most.
- "Jerky", "flash", "pale edge round the mouth" are perfect descriptions. You do not need
  technical words.

If anything looks wrong on a phone, the teacher can be put back to still poses everywhere with one
setting, without losing any work.

## What was already checked on the computer (22 December 2026)

Chromium (the engine behind Chrome and Android browsers) on the review page, set to the size of an
iPhone SE (375 × 667), iPhone 15 (393 × 852), a small Android (360 × 740), an iPad (820 × 1180) and
the SE, iPhone 15 and iPad sideways. Screenshots in this folder (one pixel per screen point).

| Check                                        | Result                                                                                                                                     |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Teacher covers words or buttons              | Never: no painted pixel of the moving layer over the bubble, board or any button at any size; taps reach every button                      |
| Layout shift                                 | None (layout-shift score 0; every button and the bubble in the same place with the layer on, off and during a movement)                    |
| Touch targets                                | Unchanged by the layer. The close (35 to 44 px) and speaker (38 to 42 px) buttons on phones are under 48 px with or without it (see below) |
| Smoothness (this computer, no graphics card) | 30 to 60 frames a second during a movement; **no drawing at all** once the movement ends                                                   |
| Memory                                       | Steady: 20 replays added about 0.8 MB with the layer and 0.7 MB without it (the review page itself), levelling off                         |
| Download size                                | About 9 KB more (compressed) for the web page; no new pictures. The phone app adds nothing (no drawing code in it)                         |
| Reduce motion                                | Still teacher, nothing drawn                                                                                                               |
| Slow phone (computer slowed 4 times)         | The layer noticed fewer than 20 frames a second and put the still teacher back for the rest of the session                                 |
| Picture fails to load, drawing error         | Still teacher, no error on screen                                                                                                          |

Only a real phone can show: smoothness with a real graphics chip, the mouth with a real voice,
seams and edges at full phone sharpness, Safari's own drawing (this computer has only Chromium),
battery, heat, and VoiceOver or TalkBack (the teacher is hidden from them; the bubble carries the
words).

**Found, not changed (not part of the mascot):** on phones the close and speaker buttons of the
teaching scene are drawn smaller than the 48 px minimum for children's screens. Founder to decide
whether to enlarge them in the D1 scene.
