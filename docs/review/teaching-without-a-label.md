# Teaching a demonstrated gap without a definitive label

Founder question, 21 December 2026: can the existing Master Teaching Library (MTL) and Brain
teach a skill gap the child has shown, try another explanation, and check later independent
understanding, all without first naming the exact misconception?

This is a read-only investigation by the software-architect agent. No file was changed, and I
checked the main references against the code. It describes code-verified rules and simulated
behaviour only; there is no evidence from real children. No new engine is proposed.

## Answer

**Yes, for Grade 6 fractions, through the Stage 24 skill loop. Not yet for D1, D2 or D3.**

The live teaching journeys still require a "likely" mix-up before they start. The older skill
loop does not, and it already does the three things asked.

## What already works without a label

| Step                | How                                                                                                                                                                                                                                                           | Where                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Find the gap        | The skill loop chooses skills by evidence state alone (needs help, still learning). The Brain reads a skill that stays below threshold across days and kinds of question as a pattern, and that leads to "look underneath" or "teach".                        | `src/diagnosis/progression.ts:52-70`; `src/learning/brain.ts:436-446, 638-652`                                           |
| Teach               | Planned steps for skills that no journey teaches.                                                                                                                                                                                                             | `src/diagnosis/report.ts:430`; `src/learning/tutor.ts:178-192`                                                           |
| Try another way     | After a failed re-check: "another way" (explanation 2). After 2 rounds without progress: go back a step, if the earlier skill is shown to be the gap. After 3: pause and tell the parent.                                                                     | `src/diagnosis/progression.ts:103-118`; `src/diagnosis/evidence.ts:69-70`                                                |
| General scenes      | MTL scenes that target no single mix-up exist, and "another way" prefers them.                                                                                                                                                                                | `src/teaching/scenes.ts:13-15, 84-104`                                                                                   |
| Check independently | One frozen independence rule. The engine accepts `code = null` and then judges explanation A, then B, on right answers given alone, with memory checks at days 7 and 21. The MIF3 reteach rule needs 2 or more independent answers, right on 2 or more forms. | `src/learning/independence.ts`; `src/learning/engine/policy.ts:103-105, 247-275`; `src/teaching/mif3/reteach.ts:101-114` |

## Where a label is still required

- **Live journeys** start only for a mix-up rated "likely" (`src/learning/engine/store.ts:320-332`),
  and the `mixUp` column cannot be empty (`prisma/schema.prisma:1314`).
- **The first scene of a journey** is chosen by mix-up (`src/teaching/scenes.ts:72-77`).
- **MIF3 records:** strategies, intervention records and the D1/D2 teaching plans are all keyed by
  a difficulty and its mix-up codes (`src/teaching/mif3/strategies.ts:122-124`,
  `src/teaching/intervention-record.ts:225, 250`, `d1-journeys.ts`, `d2-journeys.ts`).

## Gaps and the smallest changes (none is made yet)

| #   | Gap                                                                                                                                                                   | Smallest change in existing modules                                                                                                                                                   | Ends as              |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| 1   | MIF3 strategy and intervention records cannot describe general teaching                                                                                               | An optional "general" form that targets a skill, with its mix-up list allowed to be empty and a required `notFor`; validator tests                                                    | fix + test           |
| 2   | The D1/D2 simulated plans assume a label                                                                                                                              | A "gap only" simulated plan in `d1-journeys.ts` and `d2-journeys.ts`: general methods first, specific ones after, reusing `nextStep` unchanged; a test where no answer shows a mix-up | fix + test           |
| 3   | "Another way" falls back to explanation 1 when explanation 2 is missing (`src/diagnosis/checkup.ts:728-729`), so it can show the same lesson again                    | Extend the existing "two genuinely different explanations" content test to every new topic before its content is imported                                                             | test                 |
| 4   | Live journeys need a label                                                                                                                                            | Do not change the schema now: label-free gaps use the existing skill loop. A null mix-up in journeys would need a migration and a data-inventory update                               | open question        |
| 5   | Three default rule sets disagree: engine v4.3 (A, A, B), the MIF3 default, and Stage 24 rounds (`src/teaching/mif3/reteach.ts:9-13` notes this)                       | Founder decides which governs D1 to D3 before anything is wired in                                                                                                                    | open question        |
| 6   | Transfer ("can use it") is not implemented in the Brain (`src/learning/brain.ts:365`), and its outcome is inactive and locked (`src/learning/next/outcomes.ts:16-29`) | A simulated transfer check in the reteach journeys first; Brain levels unchanged until approved                                                                                       | test + open question |

Frozen or locked code is not touched by any of these: `src/learning/independence.ts`, the
diagnosis and next locks, MIF2 r1 and r2, engine v4.3 rules, and the RULES thresholds.

## Risks

- **A general method can hide a real misconception.** Keep `notFor`, and keep the Brain's rule
  that a "likely" mix-up blocks "can do it alone".
- **A wrong answer with no label may be a slip, a misreading or a language issue.** Keep the rule
  that 2 or more independent answers are needed.
- **The general methods' "how this explanation differs" wording needs teacher review.**

## Recommendation

Use gaps 1 to 3 as the pattern for D3 and the D2 integration: teach the demonstrated gap with
general methods, try a genuinely different explanation, and check independently later. Use the
specific mix-up teaching only when the evidence supports it. This needs no new engine. Gaps 4
to 6 are open questions 268 to 270.
