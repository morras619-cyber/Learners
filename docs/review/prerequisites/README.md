# What does a child need first? (assignment #39)

Every check here was made by AI. **No teacher has approved any link, so the app uses none of them.**

| Set                               | All | Needed | Order only | Uncertain |
| --------------------------------- | --- | ------ | ---------- | --------- |
| L: links of the maths skill map   | 715 | 318    | 139        | 258       |
| P: links the first check proposed | 28  | 26     | 0          | 2         |
| X: remarks of the second check    | 4   | 0      | 0          | 4         |

- `dispositions.json`: one decision for each row, with both checks, the exact goals, the step that
  needs the earlier skill, the condition, another right way, and why a decision changed. Built by
  `npx tsx scripts/curriculum/build-prerequisite-review.ts`; do not edit it by hand.
- `teacher-sheet.md` (30 questions) and `teacher-sheet-2.md` (61 questions): for a maths teacher.
- L709 and L710 have no curriculum page behind them: they rest on mathematics only.
- `links-ai-checked.json` and `originals/`: what the checkers handed in, never changed.

## How the last 229 links were decided (31 December 2026)

One AI check wrote a decision for each. A second one judged the same links without seeing it. A link
is "needed" (66) or "order only" (61) only where both agree; the other 102 are "uncertain" and keep
both answers. That is why "uncertain" is large: it is not a failure, it is what we do not know yet.

## The rules that keep a link out

`src/curriculum/prerequisite-review.ts` holds them. A link may be used only when nothing is missing:
both checks say it is needed; the graph is sound; a **teacher** said yes to that exact link, for this
version; its condition is known to be true of the child's own work; both goals are still taught and
fit the child's grade; an approved lesson and a fresh approved check exist in the child's language
and are not held; and the founder has switched the use of links on. Anything unknown refuses.
There is no such switch in the app today, and nothing in the app reads these files.

## Still open

- All 91 teacher questions.
- 12 of the last 229 rows have no single later goal that fits (for example L244, L327, L632). They
  stay "order only" or "uncertain".
- The plan's page lists informal length measuring under capacity (L189, L190): a mistake in the source.
- How a condition ("only when the child divides by taking groups away") can be known from a child's
  answers has not been designed. Until then those 62 routes cannot be used, even after a teacher's yes.
- Where approvals would be stored needs a database change. That is the founder's decision, later.
