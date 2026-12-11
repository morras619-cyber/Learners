# Buddy pictures (founder, 11 December 2026)

Ten finished buddy characters supplied by the founder: owl, lion, elephant, zebra, fox, rabbit,
giraffe, penguin, panda, rhino. Each child's chosen buddy will show on their screens.

- `<animal>-original.webp`: the founder's picture, trimmed to the character, lossless (no quality lost).
- `web/<animal>-idle.webp`: the copy for the app, 384 px tall, see-through background, at most 30 KB
  (the real-art rule in `src/lib/character-art.ts`).

Not switched on yet: the web copies are stored here, not in `public/characters`, until the founder's
mock-ups show how they fit on each screen. To switch one on, copy it to `public/characters` and list it
in `src/lib/character-art.json`.

To settle (open question 133):

- **Buddy list.** Fox, rabbit and panda are new buddies. Hippo, leopard, turtle, butterfly and dolphin
  have no picture yet.
- **Picture rights.** The founder owns the lion outright. Confirm the same for these ten.
- **Shape.** The pictures are taller than they are wide, but buddy spots in the app are square, so the
  app must fit them without stretching.
