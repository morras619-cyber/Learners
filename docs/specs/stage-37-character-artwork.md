# Stage 37: Character artwork and companion reactions

Status: **built and approved** (founder, 7 December 2026; plan approved the same day with proposals for flags 2 and 3).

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

## 8. As built

- **Our own drawings.** The 12 animals are drawn in code (`src/components/kids/animals/`):
  a shared kit (round body, eyes, cheeks, mouth or beak, arms, feet) and one short "look" per
  animal (colours, ears, mane, spots, stripes, shell, wings, fin). Each drawing is under 6,000
  characters, fetches nothing, and is hidden from screen readers (the screen names the animal in
  words). All 12 in all 4 moods: `docs/screenshots/stage37-all-animals.png`.
- **Four moods with four faces:** idle (smile), happy (closed happy eyes, open mouth), thinking
  (eyes look up, small "o" mouth, never a sad face), cheering (happy face, arms up).
- **Where cheering shows:** the end of a mission, a level up during practice, and straight after
  a new hat or background is chosen in dress-up. The cheer jumps twice and stops; phones set to
  "reduce motion" show it standing still.
- **Where the drawings replaced the emoji:** the buddy everywhere, "Who is learning?", the PIN
  screen, and the parent's animal choice when adding or editing a child. Parent account lists and
  the activity lines still show the small emoji (grown-up screens; can change later).
- **Swapping in real artwork later.** Put a file named `<animal>-<mood>.webp` (or `.png`) in
  `public/characters/` **and** add its name to the list in `src/lib/character-art.json`. One
  line in a data file, no code. A test fails with a clear message if the list and the folder
  differ, if a file is over 30 KB, badly named, or has no see-through background. A missing
  "cheering" picture uses the "happy" one. Any animal or mood without a file keeps the drawing.
- **The teal mascot** stays on the logo and grown-up screens only (flag 2). **The crown hat**
  stays (flag 3).
- **No database change**, so no data inventory change. XP rules and unlocks are unchanged.
- **Tests:** `src/components/kids/animals/animals.test.ts` (every animal in every mood, four
  different faces, cheering arms, the art-file rules); `e2e/stage37.spec.ts` (drawings on the
  add-child form, picker, PIN screen and home; the face changes after an answer; dress-up cheers;
  accessibility checks). Screenshots: `docs/screenshots/stage37-*.png`.
- **Sheet script:** `npx tsx scripts/design/character-sheet.tsx` redraws the all-animals
  picture (set `PW_CHROMIUM_PATH` to the browser if Playwright's own is missing).
