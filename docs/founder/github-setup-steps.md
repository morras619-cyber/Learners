# GitHub setup steps for the founder (22 December 2026)

Claude cannot change these GitHub settings from its environment: GitHub refuses protection
changes made through it. Each step takes a few minutes in the GitHub website. None of them starts
a deployment or touches a database.

## 1. Branch protection for `integration` and `main` (approved, FD-0053)

Repeat for each branch, `integration` first:

1. Open the repository on GitHub → **Settings** → **Branches** → **Add classic branch protection rule**.
2. **Branch name pattern:** `integration` (then `main` the second time).
3. Tick **Require a pull request before merging**. Untick **Require approvals**: you are the only
   human reviewer, and GitHub does not let an account approve its own pull request.
4. Tick **Require status checks to pass before merging**. Search for and add exactly
   `required-full-ci`. Leave **Require branches to be up to date** unticked.
   - `required-full-ci` is the last job of the workflow "Required full CI"
     (`.github/workflows/ci-required.yml`). It runs on every pull request into `integration` and
     `main`, always at the full level, and is never skipped.
   - GitHub only offers it in the search after it has run once on a pull request. That first run
     happens when Claude opens the first pull request from the candidate into `integration`.
     Until then, save without it; Claude will tell you when to come back and add it.
   - Do not require any other check name (such as `ci-result` or names starting `full / …`).
     Those also come from push runs or from the workflow it calls, and requiring them could
     block merges.
5. Tick **Do not allow bypassing the above settings**. This is the administrator bypass: Claude
   works through your GitHub account, so GitHub cannot tell Claude and you apart. With this ticked,
   every change, Claude's or yours, goes through a pull request and the full checks.
6. Leave **Allow force pushes** and **Allow deletions** unticked.
7. **Create**.

What this gives:

- Nobody can delete either branch or rewrite its history.
- `integration` changes only by a pull request whose full checks passed. This is the controlled
  integration process: Claude opens the pull request from the candidate and merges it when green.
- `main` changes the same way, but **only you merge into `main`**, and only with an explicit
  release approval. Claude never opens or merges a release pull request without your written
  release decision. GitHub cannot enforce that last rule technically, because Claude uses your
  account, so it is recorded as a working rule (decision register FD-0053).
- No automation is blocked: no workflow pushes to `integration` or `main`.

## 2. Default branch becomes `integration` (approved with conditions, FD-0052)

Do this **only when Claude says `integration` holds the complete verified app**, with the new
homepage and dashboard.

Checked by Claude: no workflow runs on a schedule. One workflow depends on the default branch on
purpose: the project board sync (`project-sync.yml`) runs from the default branch's copy, so it
starts working only after this switch. Manual
"Run workflow" buttons appear for workflows that exist on the default branch, so they will start
appearing for `integration`'s workflows; that is wanted. New pull requests will suggest
`integration` as their destination; that is also wanted.

Confirmed by you on 22 December 2026: Vercel's **Production Branch** is `main` (FD-0062).
Vercel keeps its own setting, so changing GitHub's default branch does not change what Vercel
publishes.

Then: GitHub → **Settings** → **General** → **Default branch** → switch icon → `integration` →
**Update** → confirm.

## 3. The shared project board (one board for everyone)

1. Open your GitHub profile → **Projects** → **New project** → choose **Board**.
2. **Name:** `Wraggies product development`.
3. Open the project's **Settings** (top-right "…" → Settings):
   - **Visibility:** **Private**. The board can be private even though the repository is public.
     Only you and people you invite see it. It is free.
   - **Status** field: rename and order the options exactly:
     `Backlog`, `Ready`, `In progress`, `In review`, `Founder approval`, `Integrated`, `Blocked`.
   - **New field** → single select **Workstream**: `Education and Brain`,
     `Curriculum and questions`, `Teaching journeys`, `Mascots and graphics`, `Phone app`,
     `Website and backend`, `Database and release`, `Commercial`, `Repository and governance`.
   - **New field** → single select **Owner**: `Founder`, `Claude`, `Astra`, `ChatGPT`.
   - **New field** → single select **Priority**: `1 One app and preview`, `2 Same-day teaching`,
     `3 Grades 1–7`, `4 Animated teaching`, `5 Accuracy and assessment`, `6 Homework Helper`,
     `7 Commercial and launch`.
4. **Manage access:** link the repository `morras619-cyber/Learners`.
5. **Workflows** (project menu) → **Auto-add to project** → repository `Learners`, filter
   `is:issue,pr is:open` → turn it on. New issues and pull requests then land on the board
   automatically. **Item closed** → set Status `Integrated`, and turn it on.
6. Views:
   - the default **Board** grouped by Status;
   - a **Table** view named `Waiting for me`, filtered `status:"Founder approval"`;
   - a **Table** view named `By workstream`, grouped by Workstream.
7. Do not put prices, commercial terms or other sensitive commercial information in issues: the
   repository is public, so its issues are too (FD-0060). Keep those in the private board's draft
   items (which only people with access to the board can see) or in private notes outside
   GitHub.
8. Tell Claude the board exists. Claude then creates the parent issues: one per active workstream
   and one per consolidation phase, with owner, scope, acceptance criteria and verification. They
   are added automatically. Claude keeps them current; Astra and ChatGPT work from the same
   issues.

Claude cannot create the board itself, because GitHub Projects can only be created through an
interface this environment does not allow.
