# 05 App and assessment impact (CRA3, dry run, partial)

No database writes, migrations, deployments or paid calls were made. All counts come from `scripts/audit2027/count_impact.py` run against the baseline checkout (`169afaf`).

## Question templates touched by a change

| Objective (2023/24 code) | Change | Templates | Objectives without templates | Likely app surfaces |
|---|---|---|---|---|
| G6-T2-02 Number sentences | moved_term 2 to 1 | 6 | 0 of 3 | Practice Centre, daily mission, class-this-week ordering, parent dashboard "next" |
| G6-T4-02 Time | moved_term 4 to 2 | 5 | 2 of 6 | same as above, plus Term-based topic filters |
| G6-T3-04 Symmetry and transformations | scope_reduced | 3 | 2 of 5 | Practice Centre, check-up engine, parent report topic list |
| G6-T4-05 Use all four operations | removed_from_ATP (CAPS not confirmed) | 4 | 0 of 1 | Teaching engine (fraction and whole-number skill map), exams |
| G7-T2-05 Functions and relationships | prerequisite change (algebra added before it) | 6 | 0 of 2 | Teaching engine prerequisites; check-up ordering |
| G7-T4-03 Data handling | added probability in same term | 7 | 6 of 12 | Reports, practice |

Notes:
- The topic-map codes for the new headings (Gr 6 Probability, Gr 7 Algebraic expressions, Gr 7 and Gr 6 Probability) do not exist in the repo. Adding them is a content task, which the audit does not start.
- Changing a term or week tag is a sequencing change. Question records themselves do not need to change, but any screen that shows "this term" will.

## Surfaces to trace in the code (not yet traced)

The following were named in the spec. They are listed, but the code paths have **not** been traced yet:
- parent dashboard, Practice Centre, daily mission, class-this-week picker
- lessons, memory checks, exams, reports, Homework Helper
- teaching engine (fractions engine v4 and PS2 Pizza Shop gates)

These need a dedicated trace before any change is approved. The fractions engine is the most sensitive, because the Gr 6 and Gr 7 fraction objectives are the ones with the most templates.

## Assessment impact

- Social Sciences Programme of Assessment 2027 (Gr 4 to 9): SBA 80%, mid-year and end-year exams, with test and controlled-test weightings. Repo assessment blueprints for SS have not yet been compared against it.
- Gr 6 Maths ATP: formal tasks have changed in hours and weeks (for example Term 1 assignment and test hours). The repo's formal-task blueprint (`data/exams`) has not yet been compared.

## What this does not decide

Whether any question should be retired, kept, or re-tagged depends on the founder's and an educator's decision. No status was changed, per the commission.
