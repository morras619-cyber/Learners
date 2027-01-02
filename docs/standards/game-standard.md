# Game standard

Short rules for every game in Wraggies World. They gather what the founder already approved for the
Pizza Shop (`docs/specs/pizza-shop-v2-ps3-ps7-connected.md`) and the rules in `CLAUDE.md`. Only the
numbers marked "proposed" are new (open question 395).

## Learning

- A game practises real school work: questions come from the server, from approved topics, and code
  works out the answers. The child's grade and term choose the work; nobody picks a difficulty.
- **Playing is never evidence.** A game answer never changes what Wraggies says a child can do. Only
  a separate check, without hints, may count.
- That check respects the Learning Brain: a resting topic or skill is not tested.
- A wrong answer gives a hint, then another, then the worked answer. Nothing is taken away.
- A parent may read that a game was finished. Never that the child therefore learnt something.

## Never

- Streaks, leaderboards or comparing children.
- Chance, loot boxes, buying, lives, or losing something earned.
- Countdown pressure, "last chance" or "you missed a day".
- Chat, or anything a child types that another child can read.
- Advertisements, trackers or calls to other servers.

## Rewards

- Existing XP only, inside the same small daily cap. Decorations only, never spent.
- After the cap, playing and learning simply carry on.

## Size and speed

| What                                                         | Limit                | Checked by                                                |
| ------------------------------------------------------------ | -------------------- | --------------------------------------------------------- |
| The packed game file                                         | 2 MB (proposed)      | `src/guards.test.ts`, on a machine that has the real file |
| Making the questions on the server, 200 games                | under 2 s (proposed) | `src/guards.test.ts`                                      |
| Loaded only when the game's page is opened                   | always               | Review: read in `src/app/kids/world/pizza/page.tsx`       |
| Opening on a cheap phone, ready to play, on slow mobile data | 5 s (proposed)       | By hand on a real phone. **Not measured yet**             |

## Every game also

- Works in English and Afrikaans, with touch targets of at least 48 px and no meaning by colour alone.
- Runs in a locked frame without a network of its own; the server checks every message again.
- Has a switch that turns it off.
- Is shown with the prototype banner until a teacher has reviewed its questions.
