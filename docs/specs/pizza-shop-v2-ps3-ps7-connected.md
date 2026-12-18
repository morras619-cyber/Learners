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

## One story per order (founder feedback, 18 December 2026)

> "Everything should align and actually make sense."

In the first test, the question and the kitchen order were made separately: the question asked
about 9 slices for R18 while the ticket showed a R50 pizza cut into quarters. Now the server makes
each order's kitchen part from the same numbers as its question (`Card.kitchen` in
`src/games/pizza/orders.ts`). The game receives it only once the question is solved (it would
give the answer away before), then builds the ticket, pizza and till from it
(`linkKitchen` in `scripts/pizza-preview/connected.js`). While the question is open the ticket is
hidden.

- Money questions: the till asks for the question's own amounts (the price, the change from the
  question's payment, the discounted price, the cost of the slices or pizzas).
- Fraction questions: the pizza has the question's slices and toppings (for example 3/8
  pepperoni and 4/8 mushrooms on one 8-slice pizza; the ticket writes the fractions as the
  question does).
- Questions without money keep the grade's usual price and need no change.

What this needed (game limits, not CAPS limits):

- The game cuts pizzas straight across, so a pizza has an even number of slices up to 12. Fraction
  questions in the game use only such bottom numbers; thirds, fifths and sevenths stay in normal
  practice. For Grade 2 that means the game uses halves only (thirds and fifths stay in practice).
- Kilogram decimals, a fraction of a fraction and mixed numbers stay in normal practice: the
  kitchen cannot show them honestly.
- Grade 7 "same rate" questions ask about 2 or 3 pizzas (the child makes them).
- Wording changed so the story matches the kitchen (teacher review): "A pizza costs R a. Extra
  cheese costs R b. How much is the pizza with extra cheese?"; "You sell a pizza for R…";
  "The customer wants the bigger part of a pizza with pepperoni: a or b"; "Put a pepperoni and b
  mushrooms on one pizza. How much of the pizza has a topping?"; "A pizza has a pepperoni. Take
  the pepperoni off b of the pizza…"; "… of the pizza has pepperoni" (percentages); equivalent
  fractions use mushrooms rather than cheese (cheese is the base of every pizza).
- The oven box shows the solved answer at a readable size.

Test: `src/games/pizza/kitchen.test.ts` runs every card of all 28 cells (3 levels, 40 seeds)
through the real game's own price and pizza rules from the audited ZIP, with each grade's
profile, and checks the ticket, pizza and till against the question's numbers.
