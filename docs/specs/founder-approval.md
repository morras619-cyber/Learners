# Founder approval of the existing content (founder decision, 22 December 2026)

> "I approve the existing curriculum content and question bank for integration into Wraggies and
> preparation for release across Grades 1-7. ... Do not falsely label content as teacher-reviewed.
> Founder approval, AI review and teacher review remain distinct. Where a specific item has a known
> mathematical error, unresolved curriculum authorisation or another material educational defect,
> isolate and correct that item rather than withholding the entire question bank."

## How the founder approves (the simplest way)

1. Sign in with the admin account (two-step login set up: `/admin/two-step`).
2. Open **Admin**, then **Founder approval** (`/admin/founder-approval`).
3. Check the counts by grade and subject and the **Held back** list.
4. Type `I APPROVE AS FOUNDER` in the box and tap **Approve as founder**.

Everything draft or in review in the active curriculum version becomes approved, through the
usual steps (draft, in review, approved), except the held items and everything under them. Each
item gets a `founder` approval record and its own audit-log row, plus one summary row. Running it
again approves only what is new (for example a corrected question that replaced a held one).

On a local database the same is `npx tsx scripts/content/founder-approve.ts` (dry run) and
`... --apply --admin <email> --confirm "I APPROVE AS FOUNDER"`. The script refuses production
settings, Vercel builds and any database not on this machine. A hosted database is changed only
through its approved route (`docs/deployment-safety.md`) and the admin page there; the migration
`20270525090000_content_approval` must first reach that database through that route.

## What it means and what it does not

- Learners see approved content with `ALLOW_DRAFT_CONTENT=false`; it shows no prototype banner.
- Founder approval is not teacher review. A teacher's review is recorded later as a separate
  `teacher` record (`recordTeacherApproval` in `src/curriculum/approval.ts`); both can exist.
- Held items (`data/approval/hold-list.json`) stay draft until corrected and re-checked. Each
  names its reason and source. Fix candidates are approved but listed for a small correction.
- After approval, an import never changes an approved question: a correction gets a new id and the
  old question is retired by an admin first (the import refuses to retire a reviewed question).
