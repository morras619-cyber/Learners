# Founder dashboard

Your one page. Last updated 22 December 2026. Details sit behind the links.

## What Wraggies is right now

- One application: the website and the phone app, sharing one backend (the website's server).
- It runs with **made-up families only**. No real family has an account.
- The newest complete version is the branch `wraggies-unified-candidate`. It is being merged into
  `integration`, which becomes the one permanent development and preview branch (your standing
  approval of 22 December 2026).
- Nothing is public: nothing goes to `main` or the stores without your release decision.

## How to open it

- **Permanent preview:** being set up on the `integration` branch. The address will be added here
  once its database checks pass. Until then, use the test environment.
- **Test environment (now):** a private, made-up-data copy you start from your phone and open in
  Expo Go. Steps: [test environment](../test-environment.md).
- **Phone app:** [mobile/README.md](../../mobile/README.md) and the
  [phone app release checklist](../mobile/release-checklist.md).

## Who is working on what

**Central board:** [Wraggies Product Development](https://github.com/users/morras619-cyber/projects/1/views/1).

The live status, owner and priority of every task are the labels on its GitHub issue (founder,
22 December 2026). This page does not repeat them. Workstreams:

- [One unified app and the permanent preview (#2)](https://github.com/morras619-cyber/Learners/issues/2) · Claude
- [Day-one intelligent teaching (#6)](https://github.com/morras619-cyber/Learners/issues/6) · Claude
- [Curriculum and content (#7)](https://github.com/morras619-cyber/Learners/issues/7) · Claude
- [Design, graphics and the mascot (#4)](https://github.com/morras619-cyber/Learners/issues/4) · Astra and Claude
- [Repository consolidation (#5)](https://github.com/morras619-cyber/Learners/issues/5) · Claude
- [Release before real families (#8)](https://github.com/morras619-cyber/Learners/issues/8) · Founder
- [Business (#37)](https://github.com/morras619-cyber/Learners/issues/37) · Founder; details private on the board only

[Everything waiting for you](https://github.com/morras619-cyber/Learners/issues?q=is%3Aopen+label%3A%22status%3A+Founder+Approval%22) ·
[Your open tasks](https://github.com/morras619-cyber/Learners/issues?q=is%3Aopen+label%3A%22owner%3A+Founder%22) ·
[Critical](https://github.com/morras619-cyber/Learners/issues?q=is%3Aopen+label%3A%22priority%3A+P1+%E2%80%94+Critical%22)

ChatGPT gives independent oversight.

## Decisions waiting for you

1. **Branch deletion, later.** Old branches are tagged and archived first; deleting any needs
   your separate approval.
2. **The first big integration.** One pull request with everything finished since 24 December, and
   the exact content version of the preview database
   ([request](../release/preview-content-approval-2026-12-25.md), FD-0091).

More, with detail: [open questions](../open-questions.md) and the
[phone app release checklist](../mobile/release-checklist.md) (store accounts, costs).

## Decided, being prepared

- **Vercel and database.** You verified on 22 December: Production branch `main`;
  `DATABASE_URL` and `DATABASE_URL_UNPOOLED` set for Preview only; no active production
  deployment. That does not prove which database the preview uses, so Claude checks the actual
  database identity with the read-only preflight before any authorised change (FD-0055).
- **Default branch → `integration`** once it holds the complete verified app. Claude will tell
  you when; you switch it (FD-0052).
- **Branch protection.** You set it up by hand, following
  [GitHub setup steps](github-setup-steps.md) (FD-0053).
- **Repository stays public for now**, pending the cost review (FD-0054,
  [CI usage](../release/ci-usage-and-repository-visibility.md)).

## Completed recently

- Founder approval of the existing content (release candidate only).
- D1-D3 teaching journeys in the private release candidate.
- Term 1 journeys for Grades 1-7 (drafts).
- Brand: Wraggies, "Nou verstaan ek!", on every customer-facing screen.
- One permanent app ID on both phones: `za.co.wraggies.app`.
- Commercial basics: password recovery, error pages, backups, legal drafts.
- Phone app: D1-D3 journeys, check-up reasons, icon and splash screen.

## Words used here

Preflight: a read-only check of the database before any change. Neon: the hosting service of the
test database. S9 approval gate: the recorded approval a database needs before a build may change
it. `rc/` branches: work waiting to be merged into the candidate. FD and OQ numbers: entries in
the decision register and the open questions.

## Registers

- [Release readiness](../release/readiness.md): what is ready, held or blocked.
- [Founder decision register](../decisions/register.md): every decision, with its source.
- [Consolidation directive](directives/2026-12-22-business-grade-consolidation.md)
- [Project status](../../PROJECT_STATUS.md)
