# Intelligent homepage (A-PLN-2, issue #38)

Status: **built behind an off switch, not yet independently verified or approved.**
Switch: `INTELLIGENT_HOME` (read through `getConfig().intelligentHome`). It is off by default
everywhere, and the server refuses to start in production with it on. With it off, the child's
home is unchanged.

Scope (founder, 24 December 2026, following ChatGPT on #38, comment 8035585317): a functional
homepage first, from the approved LE2 specification and the existing approved assets: the
wooden board (`mission.webp`), the home scene and the mascots. Astra's final graphics, layout
and animation come later. There are no new illustrations, games or edits to protected files.

## What the child sees (switch on)

1. **One invitation on the wooden board.** The Unified Recommendation Planner
   (`src/learning/planner`, A-PLN-1) chooses it, safety first, for the `home` surface. The
   board shows only `childView(plan)`: kind, purpose, subject, topic and whether it continues
   open work. No situation code, rank, hold or reason reaches the child (tested in
   `home.test.ts`). The words depend on the purpose, in English and Afrikaans
   (`src/i18n/home-en.ts`, `home-af.ts`), with no time estimates and no "test" except for test
   preparation.
2. **"Something else" is just as clear.** It goes straight to the six destinations. The
   invitation is optional (LE2.22), and open work is _offered_ as "carry on", never forced
   (founder decision on A-PLN-1).
3. **The invitation opens the topic's own page** (`/kids/topics/<id>`), which checks again on
   the server what the child may do. The home itself never starts an activity.
4. **When there is nothing to suggest** (first visit, all done, a rest, a holiday, or the
   planner is unavailable), the board says so plainly and offers the six destinations. It never
   shows a pretend action.
5. **Direct choices stay.** The subject list, the class-topic hero list, the calendar strip and
   the study-plan card are all still on the page.
6. **No XP line and no clubhouse tile** (legacy retirement, founder roadmap approval on #60,
   24 December 2026). The clubhouse page itself still exists and nothing was deleted.

If the planner fails, the board falls back to "unavailable" and logs the error on the server.
The rest of the page is still built.

## Six destinations: reconciliation with existing features (LE2.03, LE1.03/04, CAR1 Q3-Q9)

| LE2 destination  | EN / AF label                    | Route today                                                                                       | State                                                                           | CAR1 / LEC1       |
| ---------------- | -------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------- |
| Learn & Practise | Learn & Practise / Leer en oefen | `#subjects` (the subject list on the home page), then `/kids/subjects/...` and `/kids/topics/...` | Working                                                                         | LE3, Q3/Q4        |
| Exam Centre      | Exam Centre / Eksamensentrum     | No child list page. Practice tests open per test from the calendar (`/kids/tests/<id>`)           | **Not ready**: says "This part isn't ready yet."                                | LE4.01, Q6        |
| Homework Helper  | Homework Helper / Huiswerkhulp   | None (#36 is a feasibility study, typed questions first)                                          | **Not ready**                                                                   | LE6.01, Q8        |
| Wraggies World   | Wraggies World / Wraggies-wêreld | `/kids/world/pizza` when `PIZZA_SHOP` is on                                                       | Working when the switch is on, otherwise not ready                              | LE7.01, Q9        |
| My Calendar      | My Calendar / My kalender        | `/kids/calendar`                                                                                  | Working. The study plan stays reachable through its own card                    | LE5.01/02, LE2.04 |
| My Progress      | My Progress / My vordering       | None: there is no child progress page yet                                                         | **Not ready**. Its icon is a placeholder (`club.webp`) until Astra supplies one | LE2.05            |

An unready destination is a button with an honest notice, never a dead link (CAR1). Nothing that
works today was removed:

- **Clubhouse** (`/kids/dress-up`): the page is kept and reachable. The new home simply has no
  tile for it (retirement item; My Progress replaces it once My Progress really works).
- **Today's adventure** (the old daily mission): when the parent has it switched on, a small
  card on the new home still links to `/kids/mission`, so the parent's choice is respected. The
  old mission and its separate recommendation logic are retired only after the planner has been
  verified as its successor (retirement item; it is not retired here).
- **Study plan**: its card shows on the new home whatever the mission setting is.

## Phone

The phone app (Expo) is **not wired** to the planner. Its home still uses `tutorNextStep` and
the pinned phone files are untouched. **Web and phone are not at parity.** That needs a separate
assignment, and authorisation for the pinned files.

## Measured cost

For a made-up Grade 7 child with three recorded tests, the board makes **71 database calls**
(`home.db.test.ts`, measured, not a limit). Most of them are the per-topic Brain reads in
`plannerFacts`. This is recorded for review, not optimised here (no new thresholds).

## Tests

- `src/learning/planner/home.test.ts` checks every purpose and situation in EN and AF; that the
  targets are only a topic page or `#destinations`; that no internal values or difficulty words
  appear; that EN and AF have the same keys; and the six approved names.
- `src/learning/planner/home.db.test.ts` checks a real board; that another family's phone never
  reads the child (plain board); that an unknown phone gets the plain board; that the board
  writes nothing; and the query count.
- `src/lib/config.test.ts` checks that the switch is off by default and refused in production.
- `e2e/intelligent-home.spec.ts`, against a third test server with the switch on (port 3102),
  checks the six destinations, that there is no XP and no clubhouse, the unready notice,
  "Something else" and the invitation, and My Calendar. Against the default server it checks
  that the home is unchanged.

## Open items (not decided here)

- **Wording.** The language-accessibility agent reviewed the EN and AF wording (read-only;
  git status was the same before and after). Its must-fix item (the Afrikaans "-toets" compound)
  and its should-fix items are applied:
  - the topic goes last, after a colon;
  - no "quick" time promise;
  - "I'll try" for on-your-own checks;
  - no repeated words on one board;
  - a fuller accessible name for "Something else";
  - the arrow is hidden from screen readers.
    This is AI-checked only. **All of the Afrikaans needs a first-language reviewer, and the
    Foundation Phase reading load needs a teacher.**
- **For the founder:** the "Wraggies World" apostrophe ("Wraggies' World"?). Whether Grades 1-3
  should see an "Exam Centre" tile.
- **An Afrikaans child can see an English topic name** when no Afrikaans name exists (the
  existing `browse.ts` fallback). Open question: what should the board show then?
- **The board has no "Read to me" yet** for weak readers (Foundation Phase).
- **The My Calendar tile duplicates the calendar strip** (NAV-02). Astra will settle the layout.
- **In a short landscape window the board hides its second line.** Astra will settle the layout.
- **A My Progress page and icon** are needed (LE2.05).
- **An Exam Centre list page** is needed (LE4).
- **Phone parity** (see above).
