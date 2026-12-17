# Keeping a stable preview under Vercel's deployment retention

Status: **review only (17 December 2026).** Nothing here has been changed in Vercel, GitHub or
Neon. Every option below that needs a change is yours to approve and carry out.

## What happened

On 17 December 2026 Vercel deleted the working integration preview deployment under its
retention policy. You restored it without touching Neon, and the app works again.

Two things are worth separating:

- **The deployment** is the built website: code plus settings, frozen at one moment. Vercel keeps
  it for a limited time. On your plan the longest preview retention is 30 days.
- **The backend** is the Neon database and the settings that point at it. Retention never touches
  them. The questions, curriculum and made-up preview family stay in Neon whatever Vercel deletes.

So "a stable preview backend" is really a stable preview **deployment**. The backend is already
stable. The goal is that a working build of integration always exists, at the same address.

## How Vercel's retention decides (as documented)

From Vercel's documentation and changelog, read 17 December 2026. vercel.com could not be opened
from this session, so these come from search results quoting those pages. Check them against your
dashboard before relying on them.

- The **current production deployment** is never deleted by retention. Vercel also keeps the most
  recent production and aliased deployments.
- For previews, Vercel keeps **the latest preview deployment of every branch that has an open
  (unmerged) pull request**, however old it is. Other previews are deleted once they are older
  than the retention period.
- Deleted deployments can be restored for a short recovery period. You did this today.

Sources:

- https://vercel.com/docs/deployment-retention
- https://vercel.com/changelog/deployment-retention-policies-now-preserve-active-branch-deployments
- https://vercel.com/changelog/updated-defaults-for-deployment-retention
- https://vercel.com/academy/optimize-your-vercel-account/retention-policies

What I checked in GitHub (read-only): there are **no open pull requests** in the repository today,
so nothing protected the integration preview. Once it was more than 30 days old it could be
deleted.

## Options, best first

### 1. Keep a draft pull request open from `integration` to `main` (recommended)

- **What:** you open a pull request from `integration` into `main` and leave it as a draft. Give it
  a clear title such as "Integration preview anchor: do not merge".
- **Why it works:** Vercel then keeps the latest integration preview for as long as the pull request
  stays open, even past 30 days.
- **Cost:** free. No Vercel setting changes.
- **Risks and limits:**
  - Someone could merge it by mistake. Keep it a draft; drafts cannot be merged until marked
    ready.
  - Branch rules on `main` (recommended in `docs/deployment-safety.md`) are a second protection.
  - It protects only the latest deployment. Each new push to integration replaces it, which is what
    we want.
  - Deleting or closing the pull request removes the protection.
- **Who does it:** you, in GitHub. I can create it only if you ask me to.

### 2. Always use the branch address, never a single deployment's address

- **What:** Vercel gives each branch a fixed address that always points at that branch's latest
  successful deployment. It looks like `…-git-integration-….vercel.app`.
- **Why:** a deployment-specific address (with a random part) dies when that deployment is deleted.
  The branch address moves to the next deployment.
- **Who should use it:** the iPhone app's preview settings, testers and ChatGPT should all use the
  branch address.
- **Limit:** if the only deployment behind the branch address is deleted and nothing replaces it,
  the address shows an error. That is why this goes with option 1 or 3.
- **Cost:** free. No change.

### 3. A regular rebuild of integration

- **What:** a Vercel "deploy hook" (a private address that starts a build) is called on a schedule.
  For example, a small GitHub workflow could call it once a week.
- **Why it works:** the latest integration deployment is then never older than a week, far inside
  30 days.
- **Is it safe for the database?**
  - Today (build mode): a rebuild with unchanged content re-imports nothing. The approval file and
    fingerprint gate still apply.
  - After the A2 switch (workflow mode): the build changes nothing in the database at all.
  - Either way, a scheduled rebuild cannot change learner records.
- **Cost:** free on GitHub Actions within the free minutes. It uses one Vercel build per week.
- **Who does it:** you create the deploy hook in Vercel. That is a Vercel settings change, so it
  needs your approval. The hook's address is a secret and goes into a GitHub secret, never into the
  repository.
- **Limit:** more moving parts than option 1. Use it only if option 1 is not wanted.

### 4. A separate Vercel project whose production branch is `integration`

- **What:** a second Vercel project builds only `integration` and treats it as that project's
  "production".
- **Why it works:** the current production deployment is never deleted by retention.
- **Why not now:**
  - It needs its own copy of every preview setting, including the database password. That runs
    against A6, which reduces where that password lives.
  - It must set `APP_ENV=preview` explicitly. Otherwise our app would treat it as real production
    (the config reads Vercel's "production" label).
  - In build mode the made-up test family step refuses to run in a Vercel production environment.
  - It doubles the places to keep settings in step.
- **Cost:** free on Hobby, but more to maintain. Not recommended unless options 1 to 3 fail.

### Not recommended

- **Turning retention off or raising it, where a plan allows it.** On your plan 30 days is the
  maximum. A paid plan for this alone is a cost decision, and options 1 and 2 solve it for free.
- **Pointing previews at a different database to "protect" it.** Retention never touches the
  database, so this would add risk without solving the problem.

## Recommendation

1. Open a **draft pull request from `integration` to `main`** and leave it open (option 1).
2. Make sure everyone uses the **branch address** (option 2).
3. Consider the weekly rebuild (option 3) only if you would rather not keep a pull request open.

None of this needs a database change. Only option 3 needs a Vercel settings change.

## What I did not do

I changed no Vercel setting, opened no pull request, created no deploy hook and touched no
database.
