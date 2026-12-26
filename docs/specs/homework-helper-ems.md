# Homework Helper: the first other subject (design only)

Status: **design, not built.** Open question 426. Nothing here is active.

## Which subject, and why

**Grade 7 Economic and Management Sciences (EMS), money questions.** The app already has five EMS
question kinds whose answers code works out exactly (`src/practice/maths/ems.ts`), each linked to an
objective of the 2023-24 ATP (`data/curriculum/grade7_ems_question_templates.json`). So the helper
would add no new curriculum. Questions in words (Life Skills, languages, Social Sciences) have no one
exact answer that code can check, and the app may not guess or use an AI service, so they wait.

| Question the child brings                      | Existing kind        | Objective                                         |
| ---------------------------------------------- | -------------------- | ------------------------------------------------- |
| Did the business make a profit or a loss?      | `ems.profit-loss`    | EMS-G7-T2-02-01, EMS-G7-T2-02-02, EMS-G7-T2-03-02 |
| What is this person's net worth?               | `ems.net-worth`      | EMS-G7-T2-03-01                                   |
| How much is left in the budget?                | `ems.budget`         | EMS-G7-T2-04-01                                   |
| How much profit was made by buying and selling | `ems.trading-profit` | EMS-G7-T3-01-03                                   |
| What does it cost to make these items?         | `ems.total-cost`     | EMS-G7-T3-02-06                                   |

The amounts in those question kinds are the app's own choice, not from the ATP. The helper would use
the same limits until a teacher sets others.

## What the child does

The same as a word sum today; the child never types a story.

1. Picks "Money (EMS)", then what the question is about (one of the five).
2. Fills in the amounts next to their names: income and expenses; what is owned and what is owed; and
   so on. An amount is in rand, with an optional comma and two cents.
3. Picks what must be found. Only the question that fits is accepted, as for word sums.
4. Says "yes, that is my question", sees an example with other amounts, picks which sum to do, and
   works out the amount. For profit or loss the child also picks "profit" or "loss".

## How it fits the code

- New entries in `src/homework/families.ts` (`fromGrade: 7`, `taughtBy` the kinds above). A family
  gets a `subject`, so the topic offered comes from EMS and not from Maths: `practiceTopic` and
  `lessonFor` in `src/homework/child.ts` have "MATH" written into them today.
- One new kind in `kinds.ts`, `{ kind: "money", about, amounts }`, in cents, so nothing is rounded.
- A form in `forms.ts`, read strictly in `read-form.ts`. The phone gets it through `forms`.
- The example's words come from the existing templates.

## Rules that stay

Never the child's own answer; nothing stored; never evidence for the Learning Brain; not while a check
is open; not for a question waiting in open practice; honest words for anything else.

## Who must decide

- **EMS teacher:** are these the homework questions children bring, and are the words right? Should the
  child write a loss as a word or with a minus sign? (Recommendation: a word.)
- **First-language Afrikaans reader:** the EMS terms (bates, laste, netto waarde).
- **Founder:** may it be built as a draft?
