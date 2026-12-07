# Stage 37: Character artwork and companion reactions

Status: **plan, waiting for the founder's approval**. Nothing is built yet.

## 1. Founder decisions (7 December 2026)

- The character sheet and mockup were made with ChatGPT (open question 72; the lawyer questions
  stay open).
- **Option 3 now, swap in art later:** Claude draws simple versions of the 12 animals in code,
  in the style of the brand sheet. Finished artwork (from ChatGPT or an illustrator) replaces
  them later by adding image files, with no code changes.

## 2. What the child sees today

The buddy is a phone emoji (🦁, 🦒 ...) in a coloured circle, with an emoji hat on top. It bobs
(idle), jumps (right answer) or tilts its head (a mistake). Every phone draws emoji a little
differently, and the emoji cannot change its face.

## 3. What this stage builds

1. **12 animals drawn in code** (lion, giraffe, elephant, zebra, rhino, hippo, leopard, penguin,
   turtle, owl, butterfly, dolphin), in the brand sheet's look: a round, chubby body, big
   eyes with a white shine, pink cheeks, soft outlines, the brand colours. Each animal is a
   small SVG drawing made by our own code: nothing downloaded, the same on every phone, about
   2-4 KB each.
2. **Faces that change with the mood** (the "companion reactions"):
   - **idle:** open eyes, small smile, gentle bob (as today);
   - **happy:** closed happy eyes, big open smile, jump and star burst (right answer, end
     screens);
   - **thinking:** eyes looking up, small "o" mouth, head tilt (after a mistake; never sad,
     never crying);
   - **cheering (new):** arms up, for a finished mission, a level up or a new outfit.
3. **Hats and backgrounds keep working.** The hat sits on the new head; nothing a child has
   unlocked is lost.
4. **Used everywhere the buddy appears:** child home, practice, missions, check-ups, practice
   tests, end screens, dress-up, the "who is learning?" picker, and the animal choice on the
   parent's add-child form.
5. **Ready for real artwork.** If a picture file exists for an animal and mood (for example
   `public/characters/lion-happy.webp`), the app shows it; otherwise it shows the code drawing.
   A test checks each file's size (at most 30 KB) and that it has a see-through background.
6. **"Reduce motion"** phones still see a still picture, and the drawing keeps its own name
   for screen readers in the places that name the animal.

## 4. What does not change

- No new data is stored about the child (the animal is already chosen; no schema change, no
  data inventory change).
- No hearts, lives, loot boxes, chests, diamonds or energy bars from the sheet.
- XP rules and unlocks stay the same.

## 5. Sub-stages

| Sub-stage | What                                                                                                                              |
| --------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 37a       | Drawing kit (body shapes, eyes, mouths per mood, cheeks) and the first 4 animals; a preview page for me to check them             |
| 37b       | The other 8 animals; the "cheering" mood and where it shows                                                                       |
| 37c       | Swap into every screen; the file-swap rule for real artwork with its size check                                                   |
| 37d       | Tests (every animal draws in every mood, accessibility, touch targets), screenshots of all 12 in all moods, docs, full CI, report |

## 6. Flags (I will not decide these)

1. **Look.** My drawings will be simpler than the ChatGPT sheet. You will see all 12 in the
   37a preview and the 37d screenshots; tell me if any animal should change.
2. **The teal mascot from the brand sheet** (round, leaf on top, pencil). **My proposal:**
   use it only on the logo and grown-up screens, not as a 13th animal, so each child's buddy
   stays their own animal.
3. **The crown hat.** The design notes list crowns among things the sheet shows that we do not
   use (as loot), but the crown is already a cosmetic hat unlocked by XP. **My proposal:** keep
   it, because it is earned, not bought or won.
4. **Lawyer questions** about the ChatGPT art (open question 72) still apply when the real
   artwork is swapped in. The code drawings are ours.

## 7. Your approval

Reply "Yes" to build Stage 37 as planned (with my proposals for flags 2 and 3), or tell me what
to change.
