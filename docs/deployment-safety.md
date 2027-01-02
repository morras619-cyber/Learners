# Deployment and database safety

Founder requirements of 12 December 2026, after two preview deployments were refused by the
question importer (commits 9a2299f and the mobile-branch builds). This page is the permanent
record: what went wrong, which safeguards exist, how to use them, what was tested, and what is
still open. Plain language first; file names for whoever maintains it.

Status: prepared and tested locally, **awaiting founder approval** before any commit, push,
setting change or redeploy (see "Approval list" at the end).

## 1. What happened (facts)

- Every Vercel preview, from **any branch**, uses the same Neon database (docs/deployment.md:
  "connected to the Preview environment only"). So a build from the phone app's branch
  (`learners-mobile-development`) and a build from `integration` import into the same database.
- The phone app's branch still has the **old** build script: when the import is refused on a
  preview, it runs `prisma migrate reset --force` (wipes the database) and imports again
  (`scripts/preview-reset.ts` there). `integration` removed this on 12 December; the phone
  branch never received that change. Its Vercel builds currently all fail, for reasons Vercel's
  logs would show (we cannot read them from here).
- Two content commits changed the marking of questions that the hosted database already held,
  under the same ids:
  - `f7ee310` (Grade 5 NST, four questions): fixed by replacement in 9a2299f;
  - `a3bfe7d` (Grade 6 NST, four questions): only the misconception labels changed (same
    prompt, options and answer). This is what stopped 9a2299f's deployment after ~71 s.
- The importer refused correctly both times. Its weak points were: it stopped at the first
  refused file (so Grade 6 was hidden behind Grade 5), files before the refused one had
  already been written (a partial import), and nothing stopped such a change before deployment.

## 2. Safeguards (what now protects us)

Prepared, not merged (A2, 17 December 2026): with the Vercel setting `BUILD_DATABASE_CHANGES=workflow`
builds stop changing the database and an approved GitHub workflow does it instead. Until that
setting is made, everything below is unchanged. See `docs/specs/cra5e3/a2-database-changes.md`.

| #   | Safeguard                                                                                                                     | Where                                                                                                                                                                                 | Stops                                                                                      |
| --- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| S1  | Marking lock: a published question id keeps its marking for ever                                                              | `data/questions/marking-lock.json`, `src/questions/marking-lock.ts`, test `src/questions/marking-lock.test.ts` (runs in GitHub CI on every push)                                      | a3bfe7d / f7ee310-type changes, before they reach any database                             |
| S2  | Question preflight before any question is written                                                                             | `src/questions/preflight.ts`, called by `scripts/db/seed.ts`                                                                                                                          | partial imports; one-conflict-at-a-time surprises                                          |
| S3  | One import at a time (database lock)                                                                                          | `src/db/import-lock.ts`, used by `scripts/db/seed.ts`                                                                                                                                 | two builds importing together                                                              |
| S4  | Only `integration` and `main` may change the shared database                                                                  | `scripts/build/database-branches.ts`, `scripts/vercel-build.ts`                                                                                                                       | any other branch's preview writing to it                                                   |
| S5  | Only `integration` and `main` are ever deployed (founder, FD-0132; section 12)                                                | `vercel.json` (`git.deploymentEnabled`), `scripts/build/vercel-ignore.mjs`, test `scripts/build/vercel-ignore.test.ts`; the phone branch's own refusing build script                  | side branches using up the day's builds; phone-branch website builds (and their reset)     |
| S6  | Read-only preflight against the hosted database                                                                               | `scripts/db/preflight-questions.ts`, `scripts/db/read-only-role.sql`, `.github/workflows/question-preflight.yml`                                                                      | deploying blind; checking with a login that could write                                    |
| S7  | No build ever resets or wipes a database                                                                                      | `scripts/vercel-build.ts`, test `scripts/vercel-build.test.ts` (existing, 12 December)                                                                                                | data loss                                                                                  |
| S8  | Replacement instead of change (superseded questions)                                                                          | `superseded` list in question files, `src/questions/import.ts` (approved 12 December)                                                                                                 | rewriting what old answers mean                                                            |
| S9  | Approval gate: no database change until the founder approves the exact content version the hosted read-only preflight checked | `deploy/database-approval.json`, `scripts/build/database-approval.ts`, `scripts/vercel-build.ts` (tests in `scripts/build/database-approval.test.ts`, `scripts/vercel-build.test.ts`) | importing into the hosted database before it was checked; importing content nobody checked |

### S1 Marking lock

For every question id the lock stores a short fingerprint of everything that decides how an
answer is marked and what a wrong answer is taken to show:

- tap questions: objective, format, answer, accepted answers, word language, which wrong option
  shows which misconception, the misconception labels used, and the option and target keys
  (exactly the importer's own `markingPlan`);
- written questions: objective, format and marks (what the importer compares). Their memos
  (accepted answers, memo points, model answer, how strictly they are read) have their own lock,
  `src/questions/memo-lock.json` (#142): a memo may be corrected, because every answer keeps the
  memo it was marked with, but only with a listed reason and decision. CI also compares the list with the one on
  `integration` (`npm run questions:lock-grew`), so an old line or fingerprint cannot be rewritten.

If any of these changes under an existing id, or an id disappears without a `superseded` entry,
or a replaced id is reused, the test fails and says which question and what to do. It also
fails when the same id is used twice across the files, or when an id is listed as replaced in
one file but is still a question in another. The fingerprint ignores the order of keys in a
file, so tidying a file never trips it. New
questions are added with `npm run questions:lock`, which only adds ids and marks replaced ids;
it never changes or removes anything else.

**Still allowed (existing rule, unchanged):** wording corrections on draft questions under the
same id: prompt, hint, explanation and **option text**. Note: option text counts as wording
today, so a draft option's text could change meaning without changing its key. This is an open
question (section 9), not changed without a decision.

Replaying history: a lock made from the files before `f7ee310` flags exactly its four Grade 5
questions, and one made before `a3bfe7d` flags exactly its four Grade 6 questions.

### S2 Preflight inside the import

After the topic maps, templates and diagnostics, and **before the first question file is
written**, the import compares every tap and written question file with the database using the
importer's own rules, file by file: the curriculum version is loaded; every objective
(including classroom-only ones) exists in that version and belongs to the file's subject and
grade; no id is used twice; no replaced id is still a question; and no stored question's
objective or marking changes (draft wording may). If anything would be refused, it stops with
the complete list and no question changes.

What this is, and is not:

- It is a **check under a lock**: because S3 holds the import lock from before the check until
  the import ends, no other import can change questions in between.
- It is **not** a single all-or-nothing transaction. Each question file is still imported in
  its own transaction. If the import fails for another reason halfway (a dropped connection, a
  timeout), the files already imported stay imported. Each of them is complete and consistent,
  and running the import again finishes the rest (the import is repeatable), but the database
  is briefly between two content versions. Section 8 describes genuine all-or-nothing options.
- Topic maps, templates and diagnostics are imported before the check. They only add or refuse
  (they refuse wording changes themselves); adding a new topic is harmless.

### S3 One import at a time

The import takes a PostgreSQL advisory lock on a direct (not pooled) connection. A second
import waits up to 10 minutes, then re-checks the content fingerprint (usually finding the work
done) or stops cleanly without writing. If the process dies, the database releases the lock.
Prisma's own migrations already use a lock of their own.

The lock refuses a pooled address (Neon's pooled hosts contain `-pooler`): on Vercel the import
therefore needs `DATABASE_URL_UNPOOLED`, which Neon's Vercel connection normally provides
(to confirm in section 6, step 1). Without it the import stops before writing anything; it does
not fall back to running without the lock. If the lock's own connection drops during an
import, the import reports "lock lost" afterwards, so a possible overlap is never silent.

### S4 Which builds may change the shared database

On Vercel, migrations and the curriculum import run only for `integration` and `main`. Every
other branch's preview is built against the database as it is, and its build log says so. Each
build now logs its Vercel environment, branch and database (host and name only, never the
login or password), which is how section 6 is verified.

Trade-off: a preview of another branch that adds a migration will run against the old tables
until that work reaches `integration`. That is intended: the shared database follows
`integration`.

### S5 No website builds from the phone branch

Three layers:

1. **The phone branch's own `vercel.json`** (commit 3ec8c7d, mobile work, 12 December 2026):
   `git.deploymentEnabled` is off for `learners-mobile-development` and its skip command always
   skips. Verified: Vercel recorded no deployment and no status for 3ec8c7d, whereas every
   earlier phone-branch commit had a (failed) deployment.
2. **The phone branch's build script refuses to run at all** (same commit): it stops with
   "Website deployment is disabled on the mobile development branch", before any database step.
3. `scripts/build/vercel-ignore.mjs` on `integration` refuses the phone branch by name, so the
   rule holds even if files move between the branches.

The Vercel project setting in section 5 is now an optional extra layer, no longer urgent.

### S6 Read-only preflight against the hosted database

`scripts/db/preflight-questions.ts` refuses to read anything unless:

1. `PREFLIGHT_EXPECT_HOST` equals the host in `PREFLIGHT_DATABASE_URL` (no wrong database by
   accident; it never falls back to the app's own `DATABASE_URL`);
2. the login is **genuinely read-only**, checked from the database's own privilege tables: not
   a superuser or `neon_superuser` member, a member of no other role (it could otherwise switch
   to that role's rights), owner of nothing, no right to insert, change, delete, truncate, add
   triggers or references, or maintain in any table or column of any schema, no right to use
   sequences, create schemas or create objects, and read-only by default. The app's normal login is refused (tested), and so is the read-only login once it
   is made a member of a writing role (tested on the local copy);
3. and then it reads inside one READ ONLY transaction.

It prints the host, database, login name, the migration history (a wiped-and-rebuilt database
shows every migration applied in the same minute), every replaced question's state, and every
conflict with its number of stored answers. Exit 0 = the import would pass, 1 = refused, 2 =
not run.

The login is created with `scripts/db/read-only-role.sql`. It can read the curriculum (public
teaching content), **only the question-id column** of the three answer tables (to count
answers: it cannot see which child answered, what, or when), and two columns of the migration
list. Nothing else. It is limited to 2 connections, 60-second statements, and an idle
connection closes after 5 minutes. "Read-only by default" is only a default that a login can
switch off for itself; the real protection is that it has no write rights, which the preflight
checks every time.

## 3. Correcting a question that is already published

1. Do not change its marking under the same id (S1 fails if you do).
2. Give the corrected question a new id (convention: add `v2`), keep it in the same file and
   objective, and add a `superseded` entry `{ id, by, why }` to the file.
3. `npm run questions:lock`, `npm run review:questions`, then the usual checks.
4. On import, the old question is retired (only if it is a draft in the same subject and
   grade; reviewed questions are an admin's decision), its row and every answer stay unchanged,
   and the audit log records `content.question_superseded`.

## 4. Running the read-only preflight

Locally (any database you can reach):

```
PREFLIGHT_EXPECT_HOST=<host> PREFLIGHT_DATABASE_URL=<read-only login address> \
  npx tsx scripts/db/preflight-questions.ts
```

From GitHub (no laptop needed): the job `.github/workflows/question-preflight.yml` runs on every
push to `integration` except documentation-only ones (the content version covers every code
file the import loads, so a narrower list missed version changes). It is silent (skipped) until
the founder adds the two secrets below (done 12 December 2026). Its log is public (the repository is public): GitHub
hides the secret values, so the host appears as `***`. It runs with `--coarse`, so it shows
question ids and only whether a question has answers ("has answers: yes/no"), never how many.
The secret is given only to the one step that reads the database; the actions it uses are
pinned to exact versions, and packages are installed without running their install scripts.

After the migrations line, the report also says what the last complete import left behind
(founder-approved addition, 13 December 2026): the content version stored in the database
(`Imported content version in the database: <fingerprint>`, or `none`), and how many questions
the database holds by kind and status (for example `authored draft 22348, template draft 1093`).
Both are plain read-only counts on the read-only login: they change nothing, are not part of the
content fingerprint, and do not affect the approval gate. They let anyone confirm after a
deployment that the import finished and that no questions were lost.

### The approval gate (S9): how a hosted import is authorised

An `integration` or `main` build changes the database only if `deploy/database-approval.json`
names the exact content version (fingerprint) of the code being built, for that build's mode
(`preview` or `production`). The committed file approves nothing, so until the steps below are
done every `integration` build stops before migrations and before the import, and the
deployment fails (nothing is published; the database is not touched; the current live preview
stays as it is). Pushing alone can therefore never trigger an import.

1. The build log shows `Content version (preview): <64 characters>` and then
   `Stopped before any database change`. If the mode in brackets is `production` on a
   preview build, `APP_ENV` is not set for Vercel previews: stop and check the variables first.
2. The read-only preflight (above) runs against the same database the preview uses, and ends
   with `Checked content version (preview): ...`. Both versions must be identical.
3. Only then, and with the founder's approval, the version is written into
   `approved.preview` (and later `verified.preview` after a successful import) and committed.
   Any later change to questions, curriculum data or seed code produces a new version, which
   again needs the preflight and a new approval.

Changing only `deploy/database-approval.json` does not change the content version, so the
approval commit builds exactly what was checked.

### Setting it up (founder, once; iPhone works)

1. **Create the login in Neon** (Neon website, Safari): open the project, choose the branch the
   preview website uses (section 6 tells you which), open **SQL Editor**, paste the contents of
   `scripts/db/read-only-role.sql`, replace `REPLACE-WITH-A-NEW-LONG-RANDOM-PASSWORD` with a new
   password (iPhone: let the Passwords app suggest a strong one; never reuse one), and run it.
   Create it with SQL as written, not with the Console's "Add role" button: Console-created
   roles may be given extra rights (unverified: Neon's documentation could not be read from
   here). The preflight checks the rights itself and refuses a login that can write, so a
   wrongly created login is caught, never used. Afterwards, delete the query from the SQL
   Editor's history (it contains the password).
2. **Build the address** (Neon, "Connect" / connection details, choose the role
   `learners_preflight`, the **direct**, not pooled, connection). Do not paste it anywhere but
   step 3.
3. **Add it to GitHub only as an environment secret**: github.com, repository **Settings** ->
   **Environments** -> **New environment** named `preflight` -> **Deployment branches and tags**:
   "Selected branches", add `integration` -> **Add environment secret**:
   - `PREFLIGHT_PASSWORD` = the bare password, pasted as it is (preferred: the check builds the
     address itself, so nothing is edited by hand); or `PREFLIGHT_DATABASE_URL` = the whole address
     from step 2;
   - `PREFLIGHT_EXPECT_HOST` = only the host part (between `@` and the next `/` or `:`).
     An environment secret limited to `integration` cannot be read by a workflow on any other
     branch, including the phone branch.
4. Tell me it is done. I then run the job (or it runs on the next approved push) and report.

To revoke: delete the two secrets, then run the commented "remove" lines at the bottom of
`scripts/db/read-only-role.sql` in the Neon SQL Editor.

## 5. Stopping website builds from the phone branch (founder, iPhone; now optional)

Update (12 December 2026, after commit 3ec8c7d): the phone branch now switches its own website
builds off (S5), and Vercel has stopped creating deployments for it (none recorded for
3ec8c7d). The project setting below is therefore an optional extra layer, for example in case
a future phone-branch commit ever loses its `vercel.json`. Nothing is queued or running.

Earlier findings, kept for the record: `integration`'s own skip rule works (commit ea0f89a,
documentation only, shows "Canceled by Ignored Build Step"); before 3ec8c7d every recent
phone-branch commit showed a Vercel deployment attempt (all failed).

Not verified from here: Vercel's exact menu names and whether a project setting or `vercel.json`
wins when both exist (vercel.com cannot be reached from this workspace). The command below is
written so that **either way is safe**:

1. vercel.com in Safari -> project **learners** -> **Settings** -> **Git** (on some versions
   **Build and Deployment**) -> **Ignored Build Step**.
2. Behaviour: **Custom** (or "Run my Bash script"). Command, exactly:

   ```
   [ "$VERCEL_GIT_COMMIT_REF" = "learners-mobile-development" ]
   ```

   This exits "skip" (0) only for the phone branch and "build" (1) for every other branch.
   If `vercel.json` wins on `integration`, its smarter rule keeps working; if this setting wins,
   `integration` simply always builds. Either way the phone branch is skipped.

3. **Save**. Then push nothing; the next phone-branch commit should show "Canceled by Ignored
   Build Step" (I can check this from GitHub).
4. To cancel a queued or running phone deployment (if one appears): project -> **Deployments**
   -> filter **Branch** = `learners-mobile-development` -> tap the deployment -> **...** ->
   **Cancel**. Only "Queued" or "Building" ones can be cancelled; failed ones need nothing.

## 6. Which database each Vercel environment uses (to verify)

What the repository says: Neon is connected to **Preview only** (docs/deployment.md); Production
(`main`) then has no database and skips the database steps. **Not yet verified** against the
live settings. Checklist (founder, iPhone, read-only):

1. Vercel -> project -> **Settings** -> **Environment Variables**: for `DATABASE_URL` and
   `DATABASE_URL_UNPOOLED`, note which environments are ticked (Production / Preview /
   Development). Do not reveal or copy the values.
2. Vercel -> project -> **Storage**: note the Neon database name and which environments it is
   connected to; whether "preview branching" (one database branch per preview) is on.
3. Neon -> project -> **Branches**: note each branch's name and its compute's endpoint id
   (starts with `ep-`), and the plan's branch count (no new branch without approval: it may
   cost).
4. Every build now also prints one line, `Database connections: same database endpoint and name
in DATABASE_URL and DATABASE_URL_UNPOOLED: yes/no; DATABASE_URL_UNPOOLED is a direct
(unpooled) address: yes/no` (or which of the two is missing). It prints no address. A build
   that is allowed to change the database stops before the approval gate, and before any
   change, unless both answers are yes (`scripts/build/database-branches.ts`, `connectionCheck`).
5. After the next approved `integration` build, its log line
   `Build: Vercel environment preview, branch integration, database host ep-..., database ...`
   shows the endpoint it actually used; match it to step 3.

6. Vercel -> project -> **Settings** -> **Git**: confirm **Git Fork Protection** is on (a pull
   request from someone else's copy of the repository then needs your approval before it can
   build with the project's database settings).

If Production turns out to use the same database as Preview, stop and tell me: previews must
never write to a database that will hold real families.

Note: a deployment started from the Vercel command line without Git information has no branch
name, so the build treats it like any other branch and changes no database (S4).

## 7. The reset mechanism on the phone branch

**Done in commit 3ec8c7d** (mobile work, 12 December 2026), checked from here without changing
the branch:

- `scripts/vercel-build.ts` on the phone branch no longer migrates, seeds or resets: it stops
  at once with an error, so no website build from that branch can reach a database.
- `vercel.json` on the phone branch switches its website deployments off (S5).
- `scripts/preview-reset.ts` and its test are still on the phone branch, but nothing calls
  them any more (only an old sentence in its `docs/deployment.md` mentions them). They go away
  automatically at the next synchronisation, because `integration` has already deleted them.

### Next synchronisation between the branches (rules)

A trial merge (in memory only, `integration` ea0f89a with phone 3ec8c7d) has exactly two
conflicts, both on purpose, because each branch needs its own version:

| File                      | Phone branch keeps                     | `integration` keeps                            |
| ------------------------- | -------------------------------------- | ---------------------------------------------- |
| `vercel.json`             | its own (deployments off, always skip) | its own (`vercel-ignore.mjs`, which builds)    |
| `scripts/vercel-build.ts` | its own (refuses to run)               | its own (guarded migrate and import, no reset) |

- **`integration` merged into the phone branch:** resolve both conflicts in favour of the phone
  branch. The merge also deletes the two unused `preview-reset` files: expected and wanted.
- **Phone work brought into `integration`:** never take these two files from the phone branch;
  taking its `vercel.json` would switch off every `integration` build, and taking its build
  script would stop all migrations. Only `mobile/**` and agreed shared files come across.
- After either direction: run `npm run ci`, check
  `git grep -n "migrate reset" -- scripts` returns nothing, and that the marking lock test
  passes (a phone-branch question file must never change a published id's marking).

## 8. Investigations (proposals, not built)

Deferred by the founder (12 December 2026): 8a, 8b, the evidence-integrity proposal
(`docs/proposals/evidence-integrity.md`) and the non-blocking questions in section 9 are kept
here for future consideration. Nothing in them is being built now.

### 8a. Imports separate from website builds

Today every website build on `integration` may run the import. The content fingerprint already
makes an unchanged build skip it (reads one value), so ordinary interface changes no longer
re-import, but the import still runs inside a website build when content changes.

Proposed: a separate, versioned import job.

- The website build only runs migrations and checks that the database's content version (the
  fingerprint) is the one the code expects; it never imports.
- A GitHub job "curriculum import" runs only when content files change on `integration`, with
  the import lock, the marking lock, the read-only preflight first, then the import with a
  separate writing login stored as an `integration`-only environment secret. Its log shows the
  content version imported.
- Cost: GitHub Actions minutes are free for public repositories; no new paid service. One more
  secret to manage. Needs founder approval (it gives GitHub a writing login to the preview
  database).

### 8b. Genuine all-or-nothing import

Options, best first:

1. **One transaction for all question files** (about 22,000 questions): simplest change in
   code. Risk: a long transaction on the 0.25 CU Neon compute; needs a timing test on a copy
   first (the local copy took about a minute for the full import).
2. **Staging then switch**: import into new rows marked with the content version, then flip
   one "active version" value in a short transaction. Truly atomic and fast to switch, but it is
   a schema change (founder approval, data inventory update).
3. Keep the current per-file import with S2 + S3 (what exists now): no known-conflict partial
   imports, but not atomic against crashes.

Recommendation: option 1 after a timing test; option 2 only if 1 is too slow.

## 9. Open questions for the founder

- Option text counts as "wording" for drafts (S1). Should changing a draft option's text be
  treated like a marking change once the question has answers?
- Written questions: accepted answers and memo points are locked since 1 January 2027 (#142).
- The repository is public, so GitHub job logs are public. Today the preflight job prints
  question ids and "has answers: yes/no"; before real families exist, decide (with the lawyer
  question on children's data) whether it should print less or the repository be private.
- Today every Vercel build environment that has `DATABASE_URL` holds a login that can write.
  Better: give only `integration` (and later `main`) a writing login, through branch-specific
  variables or a separate database, so a build from any other branch could not write even if
  S4 were bypassed. Needs a settings change: not done without approval.
- Should every preview get its own database branch (Neon preview branching)? Better isolation,
  but may cost: not done without approval.

## 10. Test record (12 December 2026, local databases only)

- Copy of the hosted database's state (`learners_hosted_sim`: phone-branch import, then
  9a2299f's partial import): the read-only login found exactly the four Grade 6 conflicts, no
  answers on them, Grade 5 replacements applied; database unchanged (md5 of every question
  before and after); writes and reads of child tables refused by the database.
- The app's own login: refused by the preflight (can write 57 tables, create objects, ...).
- Wrong host: stopped before reading. Wrong password: stopped, no address printed.
- Real seed on the copy with the Grade 6 files unfixed: refused with all four conflicts before
  any question was written (md5 unchanged).
- Real seed on a clone with the Grade 6 fix: preflight passed, 4 retired, 4 added, 8 superseded
  audit entries in total, demo data fine; second run skipped (fingerprint), forced run changed
  nothing.
- After the reviews: the read-only login still passes on the copy with the same figures (79
  new, 195 draft wording updates, no conflicts after the Grade 6 fix), and is refused once it
  belongs to a writing role. The preflight also runs from a clean install without package
  install scripts, as the GitHub job does. The regenerated marking lock still flags exactly the
  four Grade 5 and the four Grade 6 questions of the two past incidents.
- Second independent review (12 December 2026) found six more gaps, all fixed with tests:
  a file whose curriculum version is not loaded but holds no questions; a duplicate id hiding
  the first copy's problems; the TRIGGER, REFERENCES and (PostgreSQL 17) MAINTAIN rights and
  ownership of database objects not checked; a damaged lock file being silently rebuilt; and
  more pooled-address patterns (Supabase-style hosts, port 6432). `scripts/db/read-only-role.sql`
  was run exactly as written (under a temporary name, removed afterwards) on the local copy:
  the login passes, and is refused once given TRIGGER on one table.
- New tests: preflight (13), import lock (5), marking lock (11), Grade 6 replacement (2), branch
  rules (6 new across 3 files).
- One existing test (`src/questions/questions.db.test.ts`) built a one-question copy of the
  Grade 6 file that still carried its four new replacement entries; the copy now has no
  replacement entries. What it checks is unchanged.
- Full suite `npm run ci` (12 December 2026): formatting, lint, types, 3,924 unit and database
  tests in 130 files, website build, and 67 browser tests: all passed. The browser tests'
  own import ran the new preflight ("Question preflight passed: 22347 questions").
  Frozen-system check: 51 files match 2026-12-12.

- Approval gate (S9), simulated as a Vercel `integration` preview build against a made-up
  host: with the committed (empty) approval file the build stopped before migrations with
  "Stopped before any database change", exit 1; with a temporary approval of the exact version
  it went on to the migration step (which then failed, as expected, on the made-up host). The
  file was restored to approve nothing.

## 11. The preview test family (founder, 12 December 2026)

One made-up parent and one made-up Grade 6 child on the shared preview database, so the founder
can use Learners as a customer would, with the real curriculum. Code: `src/db/test-family.ts`
(logic) and `scripts/db/test-family.ts` (build step), tests in `src/db/test-family.db.test.ts`.

- **Same code as a real family.** The parent is created through the real sign-up endpoint
  (Terms and Privacy Notice consent recorded, password hashed by the auth library), the email is
  confirmed through the real confirmation link (kept in memory: previews have no email service),
  and the child is added with `createChild` (child-data consent, PIN hash, audit log).
- **Behind every database safeguard.** It runs in the build only after the approval gate has
  passed, on a branch that may change the database, and only in preview mode.
- **Production refuses**, twice: the step stops if the build is a production build, and
  `MAIL_TRANSPORT=memory` (which it needs) is itself refused in production.
- **Repeat builds change nothing.** If the parent exists, nothing about them changes (password,
  consent, PIN, learning progress); a child is added only if the parent has none.
- **No consent in someone else's name.** If a parent with that email already exists and has no
  child, a child is added only after a real sign-in with the configured password succeeds.
- **Marked as made by the build.** Besides the normal sign-up, consent and child entries, the
  audit log gets one `test_family.created` entry with actor `system`.
- **Made-up only.** The email must use example.com, example.org, example.net or a `.test`
  domain. The log says only what happened ("parent and child created", "already present:
  nothing changed"), never the email, password or PIN.

**Founder steps (Vercel, iPhone Safari):**

1. Vercel -> project `learners` -> **Settings** -> **Environment Variables** -> **Add New**.
2. Add each of these with **Environments: Preview only** (untick Production and Development),
   marked **Sensitive**:
   - `TEST_FAMILY_PARENT_EMAIL`: a made-up address such as `parent@learners-test.example.com`
   - `TEST_FAMILY_PARENT_PASSWORD`: at least 10 characters, from the Passwords app
   - `TEST_FAMILY_CHILD_PIN`: 4 digits
   - `TEST_FAMILY_CHILD_NICKNAME` (optional): letters only; default "Tester"
3. The next integration build creates the family; its log shows `Test family: parent and child
created.`
4. **Then delete all four variables** in Vercel. Later builds print `Test family: no settings,
step skipped.` The family and its progress stay; nothing removes them.

If the build stops with `Test family settings are incomplete or invalid: <names>`, only the named
settings need fixing (values are never shown). Nothing was changed.

If the build stops with "exists but never confirmed it" (a run was interrupted between sign-up and
confirmation, or two builds ran at once), **delete the four variables to unblock builds**. The
unconfirmed test parent can stay or be removed by hand; then choose a new made-up email and add
the variables again.

Accepted exception (reviewed 12 December 2026): these build-only `TEST_FAMILY_*` values are read
by the build step itself, not through `getConfig()`, like the database addresses the build already
reads. The app never sees them.

### 11a. The founder's private test parent (#113, 31 December 2026)

The preview refuses the published demo logins, and the founder's own test learners lived under one.
`src/db/private-parent.ts` gives that same account the address `wraggies.founder@example.com` and a
password only the founder knows. Learners, answers, marks and reports are not touched.

1. Vercel -> Settings -> Environment Variables: add `PRIVATE_PARENT_PASSWORD`, **Preview only**,
   marked **Sensitive** (10 to 128 characters, not used anywhere else).
2. The next `integration` build prints `Private test parent: demo family handed over`.
3. Delete the setting. To choose another password later (previews send no email), add it again with
   the new password and redeploy.

A problem stops the build before the new version goes live, and the change is all or nothing.
Undoing it: Neon's six-hour history, to the time written on #113 before the merge.

Open question (before any real family data): delete the test family with the parent's own
delete-account flow, or start the live database fresh. Listed in `docs/open-questions.md`.

## 12. Which branches are deployed (founder, 1 January 2027, permanent, FD-0132)

| Branch                   | Vercel                                                                                   |
| ------------------------ | ---------------------------------------------------------------------------------------- |
| `integration`            | Deployed automatically: the one shared preview, always at the same address               |
| `main`                   | Production, only after the founder's explicit release approval                           |
| Every other branch       | No deployment at all. GitHub checks run as always                                        |
| A special testing branch | Only when genuinely necessary and explicitly approved by the founder, for a limited time |

**Why.** The free plan allows 100 deployments a day. On 1 January 2027 pushes to side branches used
them up, just as an approved update had to go out.

**How.** `git.deploymentEnabled` in `vercel.json`: `*` and `**` (every branch name, with or without
a `/`) are `false`, `integration` and `main` are `true`. Vercel deploys a branch that matches any
`true`, and deploys a branch no rule names, so both patterns are needed. The skip script
(`vercel-ignore.mjs`) is only the second layer: a build that it skips still counts as a
deployment. A test in GitHub's checks fails if any other branch is switched on, or if these
branches stop being the same ones that may change a database.

**Limits of this.** Vercel reads the `vercel.json` of the pushed commit. A new branch starts from
`integration` and so has the rules. An old branch without them would still be deployed when
somebody pushes to it: before the first push, merge `integration` into it, or copy `vercel.json`.
The same goes for any branch that has no `vercel.json`.

**Before an approved update is merged** into `integration`:

1. Look at the newest Vercel status on GitHub. "Deployment rate limited" means no place is free.
2. Push nothing else that would be deployed until the update is live.
3. Recovery point, read-only preflight, merge, then the checks afterwards, as in section 4.

**If the deployment is refused or fails,** the last good preview stays at its address. A refused
deployment never starts, so the database is not touched either. Try again when places come free
(the count looks back 24 hours): with "Redeploy" in Vercel (founder), or with the next approved
merge. One thing to know: a build imports content before it builds the website. If the website
step fails after the import, the old website runs on the new content until the next good build.
Replaced questions stay stored, and migrations need their own approval, but check the preview at
once in that case.

**A special testing branch.** The founder's approval names the branch, the reason and the end date,
and goes into the decision register. Then its name is added as `true` in `vercel.json`, in
`BUILD_BRANCHES` and in the test, on that branch only, and never to `DATABASE_WRITE_BRANCHES`.

**Money.** No upgrade, paid service or subscription to get past a limit. If one is truly needed: the
problem, the alternatives and the expected cost go to the founder first.

## Approval list

1. Done (approved 12 December 2026): commit and push the safeguards, the approval gate, the
   Grade 6 replacement and these documents to `integration`.
2. Optional: founder adds the Vercel Ignored Build Step as an extra layer (section 5).
3. Done (approved 12 December 2026): `integration`'s own `vercel.json` also switches off
   deployments for the phone branch (S5).
4. Founder checks the Vercel and Neon variable mapping, including `DATABASE_URL_UNPOOLED`
   (section 6), creates the read-only login and the GitHub environment secret (section 4).
5. Run the hosted preflight; only if it confirms the inventory and the content version, the
   founder approves the approval-file commit (S9), and `integration` may import.
6. Done: the mobile work removed the reset in 3ec8c7d (section 7). Follow the synchronisation
   rules in section 7 at the next merge between the branches.
7. Deferred: 8a, 8b, the evidence-integrity proposal and the open questions in section 9.
8. **Standing approval (founder, 22 December 2026): one permanent preview.** Founder's words: "Yes.
   As I said, I want everything under one roof now." Approved: (a) merge `wraggies-unified-candidate`
   into `integration` whenever the full checks pass and the independent reviews are cleared, so the
   `integration` preview address is the one Wraggies the founder uses every day (website and phone app,
   same backend); (b) for the **preview database only**, Claude records the S9 approval
   (`approved.preview`) once the read-only hosted preflight passes for that exact content version and no
   answered question's marking changes. Still the founder's call each time: any marking change to a
   question that has answers, anything on `main` or a production database, deleting or resetting data,
   Vercel or Neon settings, and anything that costs money. The test family and its progress are kept
   (no reset rule, section "No automatic database reset" in `docs/deployment.md`).
