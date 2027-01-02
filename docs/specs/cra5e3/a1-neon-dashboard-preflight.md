# A1: the read-only Neon check, step by step in the Neon website

Approved by the founder on 17 December 2026 (A1). No PowerShell, no terminal, nothing to install.
About 10 minutes.

## What this does, and what it cannot do

You paste one prepared question (a SQL "SELECT") into Neon's own SQL Editor and press Run. Neon
answers with a table of about 30 rows (more if Neon has more logins). Each row says **OK**, **STOP** or **INFO**.

- It **only reads**. A single SELECT cannot change, create or delete anything, whichever login the
  editor uses. It reads the database's own description (tables, columns, rules), the list of
  curriculum versions and the list of migrations already applied. It never reads any parent or
  child data.
- It changes nothing in Neon, Vercel or GitHub. You can run it as often as you like.
- **STOP is not damage.** It only means the database is not exactly as the release plan expects.
  Then nothing goes ahead until Claude has explained the difference.

The question is the file `docs/specs/cra5e3/hosted-preflight-dashboard.sql` on the branch
`learners-cra5a-academic-calendar`. It was rehearsed on local copies of the database (PostgreSQL 16,
17 and 18; the hosted Neon project reports 18): 0 STOP on a copy like today's Neon database, 13 STOP
on a copy where the release candidate had already been applied (`evidence/preflight-dashboard-pg16.txt`,
`-pg17.txt` and `-pg18.txt`).

PostgreSQL 18 note (17 December 2026): PostgreSQL 18 lists every "must not be empty" (NOT NULL) rule
as a separate constraint, which 16 and 17 do not. Without a change, the constraints fingerprint would
have said STOP on Neon although nothing was wrong. The question now leaves those rules out of the
constraints fingerprint; they are still checked in the columns fingerprint. The expected values did
not change, and all three versions now give identical fingerprints.

The question does not count questions, topics or objectives. The figures ChatGPT read from Neon
(23,416 questions, 1,498 topics, 7,276 objectives) are a useful sanity check, but the preflight
judges the database by its structure and migration history, not by row counts.

Neon changes its screens from time to time. If a button below has a slightly different name, look
for the nearest match. Nothing you can click in the SQL Editor while following these steps changes
data, **as long as you paste only this file**.

## Rules while you do this

- Never paste a password, connection string or code from Neon into the chat with Claude. The result
  table holds none of these, so it is safe to send.
- Paste **only** the file below into the SQL Editor, and nothing else. Do not run any other SQL
  that someone sends you for this step.
- Do not click "Reset", "Delete", "Restore" or "Create branch" anywhere in Neon for A1. Those belong
  to later steps that need their own approval (A3).

## Step 1: copy the question from GitHub

1. On a computer (a phone works, but copying long text is awkward), open
   `https://github.com/morras619-cyber/Learners`.
2. Change the branch: click the branch button near the top left (it usually says `main`), type
   `learners-cra5a-academic-calendar` and click it.
3. Open the folders `docs`, then `specs`, then `cra5e3`, then the file
   `hosted-preflight-dashboard.sql`.
4. Click the **Copy raw file** button (two overlapping squares, top right of the file). If you do
   not see it: click **Raw**, then select everything on that page (Ctrl+A, or Cmd+A on a Mac) and
   copy (Ctrl+C or Cmd+C).
5. Check: the copied text starts with `-- CRA5E.3 read-only preflight, Neon dashboard version` and
   ends with `ORDER BY ord, check_name;`. About 190 lines.

## Step 2: open the right database in Neon

1. Go to `https://console.neon.tech` and sign in as usual.
2. Open the Learners project.
3. In the left-hand menu, click **SQL Editor**.
4. Above the editor box there are selectors (sometimes at the top, sometimes in a side panel):
   - **Branch**: choose the branch the website previews use (the one Vercel's integration preview
     connects to; on most projects it is the main/production branch of the Neon project). If you
     are not sure which branch that is, open **Branches** in the left menu: there is usually only
     one or two, and the one marked "primary"/"default" is the one in use. Write down its name.
   - **Database**: choose the Learners database (normally `neondb`).
   - **Role** (if Neon shows it): leave the default. It is normally `neondb_owner`. The check needs
     that login to read the migration list; a single SELECT still cannot change anything.
5. If the editor already holds text from earlier, clear it (click in the box, Ctrl+A, Delete).

## Step 3: run it

1. Click in the editor box and paste (Ctrl+V or Cmd+V).
2. Click **Run** (or press Ctrl+Enter, Cmd+Enter on a Mac).
3. After a few seconds a results table appears under the editor, with four columns:
   `check`, `found`, `expected`, `result`.

If Neon shows an error instead of a table, do not try to fix the text. Copy the error message
(it contains no password) and send it to Claude. Nothing was changed.

## Step 4: read the last row

Scroll to the bottom of the results. The last row is called `SUMMARY: rows marked STOP`.

- `found` **0** and result **OK: ready for the next approval step**: the database is exactly as the
  release plan expects. Tell Claude "A1: 0 STOP" and send the table (step 5).
- Any other number: result **STOP: send this table to Claude**. Do nothing else; send the table.

What the rows mean, in short (full list: `hosted-preflight-expected.md`):

| Rows | Checks                                                                                            |
| ---- | ------------------------------------------------------------------------------------------------- |
| P1   | PostgreSQL version 16, 17 or 18; the login is not a superuser (INFO: which login, which database) |
| P2   | one owner for all tables; 34 `app` and 22 `curriculum` tables                                     |
| P3   | (INFO) the logins that exist, so you can confirm you recognise each one                           |
| P4   | none of the five planned new groups exists yet                                                    |
| P5   | exactly one curriculum version, active, named "2026 ATP"; no active 2027 version                  |
| P6   | none of the three release-candidate parts is there yet                                            |
| P7   | 35 migrations, none failed; the last is `20270513090000_buddies_ten`; history fingerprint matches |
| P8   | six fingerprints of the database's structure match the expected values exactly                    |
| P9   | (INFO) how many connections are open right now                                                    |

## Step 5: send the result

Either:

- Look for an **Export** or **Download** button above or beside the results (CSV is fine) and
  attach the file in the chat; or
- select the whole results table with the mouse, copy, and paste it into the chat; or
- take screenshots of the whole table (it may need two or three).

Also tell Claude the Neon **branch name** and **database name** you chose in step 2. The table
already contains the login and database name (rows P1), never a password.

## Step 6 (only if a separate production database exists)

If Learners has a second Neon branch or project that the live (production) website uses, repeat
steps 2 to 5 for it, and say which result belongs to which. If you are not sure whether one exists,
say so: Claude can tell from the Vercel settings names (not values) you describe.

## After A1

Nothing happens automatically. With a 0-STOP result, the next steps (A2 review and merge, then A3
recovery branch, A4 migration) each still need your separate approval. With any STOP, Claude
explains the difference first.
