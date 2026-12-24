# The January grade question (A-CAL-2)

**Status:** built on the candidate branch, 24 December 2026. CAR row CAL-10, issue #20, LE5.16,
LE5.17 and LE5-AC06. Founder decision, 24 December 2026: introduce a parent-confirmed January
grade-progression prompt, and never change a grade automatically.

## What the parent sees

In January, February and March (South African time), the parent's account page shows a
**New school year** card for each child who was added before 1 January. The card asks: "Which
grade is [nickname] in now?" The parent can tap:

- **Grade N+1**, the usual next grade (not offered for Grade 7);
- **Still Grade N**;
- **Another grade**, choosing any grade from 1 to 7 (for a grade skipped or repeated);
- **Finished primary school** (Grade 7 only);
- **Ask me later**, which hides the card for 7 days.

Nothing changes until the parent taps an answer. After an answer, the card does not come back
until next January.

## Rules (all tested in `src/lib/grade-year.db.test.ts`)

1. A grade never changes by itself. Showing the card, waiting, and a new year change nothing.
2. Only the parent's own children are shown or changed. Another family's child is "not found",
   and nothing is written.
3. One answer per child per school year. A repeated answer, a double tap, or two answers at the
   same moment change the grade once. The server takes a lock for that child (a PostgreSQL advisory lock) while it applies an answer.
4. An answer applies only to the grade it asked about. If the grade changed in the meantime (for
   example on the edit page), the answer changes nothing.
5. Answers are refused outside January to March, and for any year but the current one.
6. **Grade 7** is the last grade Wraggies covers. A Grade 7 child is never moved on, and never
   deleted automatically. "Finished primary school" only records the answer. The card links to the
   existing download and delete pages, and the parent decides.
7. **Past work stays as it is.** Answers belong to objectives, and objectives to their own grade.
   Grade 5 practice stays Grade 5 practice after the child moves to Grade 6.
8. The Grade 7 Creative Arts choices are cleared when a child leaves Grade 7, as on the edit page.
   On reaching Grade 7, the parent picks them on the edit page, as today.

## What is stored

There is no new table and no schema change. Each answer is one `audit_log` row
(`learner.grade_year_answered`) holding the school year only. The grades and the choice are not
kept (privacy review, 24 December 2026: whether a child repeats a grade is sensitive school
information, and audit rows outlive a deleted child). "Ask me later" is one row
(`learner.grade_year_later`) holding the year and the date and time to ask again; repeated taps
write nothing more. A child added this school year cannot be answered for. The audit log is append-only. `docs/data-inventory.md` lists both.

## Founder decisions (open question 322, 24 December 2026)

The founder approved ChatGPT's recommendations (#20 comment 8032006001):

1. **The window.** January to March, with "ask me later" for 7 days: approved.
2. **Withdrawn consent.** A child whose consent was withdrawn is left out. Built: the card does
   not show them, and the server refuses an answer or an "ask me later" for them
   (`grade-year.ts`, the same consent rule as child log-in; tests in `grade-year.db.test.ts`).
3. **Notification.** There is no phone notification for now.
4. **Unchanged:** a grade never advances by itself. The parent's choice, the Grade 7 boundary
   and past learning evidence are kept as described above. No hosted change or production
   release is authorised by this decision.

Still open: **Afrikaans.** Parent screens are in English today, so the card is English only. If
parent screens get Afrikaans, this card needs an Afrikaans version and a language review.
