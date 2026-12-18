# Pizza Shop PS3-PS7: the connected game

Founder approval: 18 December 2026 (PS2C decisions 1-8 and the PS3-PS7 completion milestone).
Status: built for the test environment. Not in production; content not yet teacher-reviewed.

## What the child sees

1. Learners World opens the Pizza Shop (phone: Learners World card; website: Home, "Learners
   World"). For maths, the welcome's "let's play a game" opens it too.
2. Nobody picks a grade, term or difficulty. The server takes the grade from the profile and
   the term from the class topic or recent maths practice (the authorised ATP term), and the
   language from the profile. The game's own grade and language buttons are hidden.
3. Each of the 5 orders starts with one maths question from the server (`orders.ts`, built from
   `data/curriculum/pizza-shop-runtime-map.json`). Wrong answers get hint 1, then hint 2, then
   the worked answer with the right choice ringed; the child then taps it. Nothing is taken away.
4. Then the approved kitchen gameplay runs unchanged. Serving the order gives 2 stars, once,
   from the server, within the daily cap of 50. After the cap, play and learning carry on.
5. After 5 orders: a good game (3 or more first-try answers on evidence questions) offers the
   no-hints check, 5 fresh questions from the ordinary question bank and marking. 4 or more
   right, on their own, doubles that game's order stars (once, within the cap). A hard game
   suggests ordinary practice with help instead. Back in the shop, the check result is shown.
6. Stars are the existing XP. Decor styles unlock at 20, 50, 100 and 200 total stars and are
   never spent.

## Safety

- The game page cannot connect anywhere (`connect-src 'none'`); it only passes messages to the
  app around it. The app checks every message (`mobile/pizzaBridge.cjs`, `PizzaFrame.tsx`),
  adds the sign-in itself and calls `src/games/pizza/api.ts`, which checks again with zod.
- The game cannot give stars, name a topic, or see an answer before it is earned.
- Game answers are never mastery evidence. Only the separate check writes ordinary attempts.
- `PIZZA_SHOP=true` turns it on (test environment, local, e2e). Off by default; the app refuses
  to start with it on in production. A hosted preview never offers it (its database has no game
  tables; no hosted migration was run).
- The website frame is sandboxed (`allow-scripts` only). The site's font rule now also allows
  `data:` fonts, so the game keeps its own packed lettering; nothing loads from other sites.

## Messages (phone `POST /api/mobile/v1/pizza`, website server action)

`start`, `view`, `answer {slot, choiceId}`, `help {slot}`, `served {slot}`, `check`,
`skin {skin}`. Every call except `start` names the `gameId`. Replies are the game view (orders
without answers, stars, decor, check state).

## Tests

- `src/games/pizza/orders.test.ts`: 28 cells, answers recomputed, money and Grade 7 limits.
- `src/games/pizza/game.db.test.ts`: server term choice, no leaks, help ladder, stars once under
  repeats, daily cap, family isolation, switch off, production, check and bonus once.
- `mobile/tests/pizza-bridge.test.cjs`, `pizza-preview.test.cjs`, `api-contract.test.cjs`.
- `e2e/pizza-shop.spec.ts`: website, Home to Pizza Shop, server question, help ladder, kitchen.

## Open for teacher review

- Afrikaans wording of the order questions (for example "teller", "afslag").
- XP is still called "XP" on other screens: those words live in frozen files.
