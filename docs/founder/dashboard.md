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

| Workstream                                   | Owner                    | State          |
| -------------------------------------------- | ------------------------ | -------------- |
| Day-one teaching (engine v4.5)               | Claude                   | In development |
| Production feature settings                  | Claude                   | In development |
| Animated mascot teachers (Skia)              | Claude, with Astra's rig | In development |
| Journeys Grades 1-7, answer-in-picture check | Claude                   | In development |
| Life Skills release (seven questions)        | Claude                   | Done, merging  |
| Repository consolidation                     | Claude                   | In development |
| Graphics library                             | Astra                    | Requested      |
| 1024 px store icon                           | Astra                    | Requested      |
| Open-questions split                         | Claude                   | After merges   |
| Deployment and test-environment doc updates  | Claude                   | After merges   |

"Requested": asked of Astra; nothing is in the repository yet. ChatGPT gives independent oversight. The open-questions split and the deployment and
test-environment doc updates are scheduled after the current merges.

## Decisions waiting for you

1. **Branch deletion, later.** Old branches are tagged and archived first; deleting any needs
   your separate approval.
2. **The 18 December freeze list.** Whether priorities 1-7 of 22 December replace it
   (register FD-0022 and FD-0041).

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
- **The private project "Wraggies Product Development"** exists (22 December 2026). All work is
  tracked there as issues; set each item's fields from the
  [project board register](project-board.md).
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
