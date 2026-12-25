# Brain versions: consolidation assessment (25 December 2026)

**An assessment only. No version is removed, changed or switched on.** Founder request, 25 December
2026, section 13.

## Short answer

Aim for **one** Brain: `v4.3-b51` (the corrected Brain), after it is accepted. Do not finish v4.4
and v4.5 as separate Brains. Move their two useful abilities (the transfer check and general
skill-gap teaching with same-day practice) into the corrected Brain, one at a time, each verified on
its own. Remove the old versions only later, when no saved journey still needs them.

## What exists today

| Version    | Used by whom                        | What it adds                                                                                                           | Newer checks passed (seed 20270301)  | Switch                                |
| ---------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------- |
| `v4.3`     | The default                         | Mix-up teaching, checks alone, memory checks                                                                           | It has the known #51 blockers        | `TEACHING_ENGINE`                     |
| `v4.4`     | Nobody (off; production refuses it) | One round per explanation, step back to an earlier skill, **transfer check**, general skill-gap journeys               | 40 of 90 slice and route checks      | `RETEACH_V44`                         |
| `v4.5`     | Nobody (off; needs v4.4)            | v4.4 plus **same-day teaching**: practice straight after a lesson, another explanation the same day, daily limits      | 38 of 90                             | `TEACHING_V45`                        |
| `v4.3-b51` | Nobody (off; production refuses it) | v4.3 plus: failed ways never repeated, reviews instead of deadlines, the child's stop, truthful parent page, #51 fixes | See `a-b51-4-independent-reviews.md` | `B51_SLICE1` (cannot be on with v4.4) |
| `v4`       | Tests only                          | The frozen simulation Brain                                                                                            | Not applicable                       | None                                  |

All versions share one decision file (`policy.ts`), one store, one marking path and one evidence
rule. So there are not four Brains in code, but one with four sets of rules. A journey always
replays with the rules it started with. That is why old rules must stay while old journeys exist.

## What must move, and what must not

| Ability                                  | From | Move it?               | Why                                                                                                                                                                           |
| ---------------------------------------- | ---- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Transfer check                           | v4.4 | **Yes, first**         | An outstanding requirement (question 357). It is written already: three unfamiliar questions alone, recorded on its own. A teacher must confirm the questions (question 274). |
| Skill-gap journeys (no mix-up named)     | v4.4 | **Yes, second**        | Without them a child who struggles with no clear mix-up gets no teaching journey (question 297).                                                                              |
| Practice straight after a lesson         | v4.5 | Partly there           | The corrected Brain now does this for a lesson taught again. v4.5's lengths and daily limits are first guesses for a teacher (question 287).                                  |
| Another explanation on the same day      | v4.5 | Teacher decision first | It changes how fast a child meets a new way. Question 287.                                                                                                                    |
| Step back to an earlier skill            | v4.4 | **No**                 | The corrected Brain does this with stronger evidence (5 answers alone on 2 days, not 3 in one sitting: question 273) and through the earlier skill's own lesson.              |
| Pause after A and B, without guided help | v4.4 | **No**                 | Guided help and fair practice after B are an approved part of the corrected Brain (question 276).                                                                             |

## Suggested order

1. Independent verification of `v4.3-b51`, then your separate activation decision (A-B51-5).
2. Transfer check in the corrected Brain, behind its own switch.
3. Skill-gap journeys in the corrected Brain, behind its own switch.
4. Same-day teaching after a teacher has looked at question 287.
5. Stop offering v4.4 and v4.5 for new journeys anywhere, tests included. Keep their rules readable.
6. When no unfinished journey uses them (today: test data only), remove their rules, switches,
   tests and branches in one separate change, with a check that finished journeys and parent pages
   still read the same.

## Risks

- **Removing too early** breaks the replay of saved journeys. Step 6 needs a count from the
  database first.
- **Running versions side by side for long** doubles the work: each correction must be checked
  against every version. This is the main cost today.
- **Moving everything at once** would hide which change caused a fault. One ability at a time.

## Decision for you

Do you agree that the corrected Brain (`v4.3-b51`) becomes the only future line, and that v4.4 and
v4.5 are not completed separately? **Recommendation: yes.** Nothing else has to wait for this answer
tonight. If you say no, v4.4 and v4.5 need the same #51 corrections and verification as v4.3 did.
