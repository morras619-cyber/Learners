# How LE1–LE9 are checked: one page (LE9.01)

Every approved requirement has one row in `docs/review/le-trace.md`. This page says which kind of
check may support a row, and which checks belong to which LE. The rules behind it are in
`engine-regression-standard.md` and `educational-standards.md`.

## Kinds of evidence, never mixed (LE9.31)

| Kind                   | What it can show                                       | What it can never show                    |
| ---------------------- | ------------------------------------------------------ | ----------------------------------------- |
| Automatic test         | The software does what the rule says                   | That the rule is good for children        |
| Simulated children     | How the Brain behaves with many invented patterns      | How real children learn                   |
| Review by an AI agent  | Mistakes another reader can find                       | A teacher's or lawyer's judgement         |
| Pictures and walks     | What a screen looks like in a test browser             | A real phone, or whether a child likes it |
| A teacher or reader    | Whether content and wording are right                  | That children learn more                  |
| Real use, with consent | Whether children learn (**none yet; not allowed yet**) | -                                         |

"Not observable" means a check could not see it. It is written down, and never counted as passed.

## Which checks belong to which LE

| LE                         | Main automatic checks                                                                                         | Still needs a person                     |
| -------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| LE1 Daily experience       | `src/learning/planner/`, `e2e/intelligent-home.spec.ts`                                                       | Children: is it welcoming?               |
| LE2 Home                   | `e2e/intelligent-home.spec.ts`, `src/app/kids/home/`                                                          | Children and the founder: the look       |
| LE3 Learning and the Brain | `src/learning/engine/`, simulated children, `scripts/review/dx-freeze.ts`                                     | Teachers: rules and numbers (#26, #51)   |
| LE4 Exam Centre            | `src/exams/`, `e2e/practice-test.spec.ts`                                                                     | Teachers: papers and marks               |
| LE5 Calendar               | `src/lib/calendar*`, `src/learning/planner/terms.db.test.ts`, `e2e/calendar.spec.ts`, `e2e/le-parent.spec.ts` | Afrikaans reader (393)                   |
| LE6 Homework Helper        | `src/homework/`, `src/guards.test.ts`                                                                         | Teachers; a lawyer before any photograph |
| LE7 Games                  | `src/games/`, `src/guards.test.ts`                                                                            | Children: is it fun, and does it teach?  |
| LE8 Parent experience      | `src/dashboard/`, `src/app/account/`, `e2e/le-parent.spec.ts`                                                 | Parents; the founder: the look           |
| LE9 Checking and release   | `e2e/full-journey.spec.ts`, `docs/release/release-stops.md`, all of the above on GitHub                       | The founder: release                     |

## Before a row may say "verified"

1. A named test looks at the requirement itself, not at something near it.
2. The test was run and passed on a commit that is written down.
3. If it works only with a switch on, or only for one grade or subject, the row says so.
4. Someone other than the writer has read the row.
