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

1. **Vercel database check.** Confirm in Vercel that `DATABASE_URL` is ticked for Preview only,
   not Production. Read-only, from your phone:
   [deployment safety, section 6](../deployment-safety.md).
2. **Default branch.** Whether GitHub should open on `integration` instead of `main`. We will
   first check that the change starts no deployment.
3. **Repository visibility.** Whether to make the repository private (plan, Actions minutes,
   Vercel and agent access, cost). Nothing changes without your explicit approval.
4. **Branch deletion, later.** Old branches are tagged and archived first; deleting any needs
   your separate approval.
5. **The 18 December freeze list.** Whether priorities 1-7 of 22 December replace it
   (register FD-0022 and FD-0041).

More, with detail: [open questions](../open-questions.md) and the
[phone app release checklist](../mobile/release-checklist.md) (store accounts, costs).

## Completed recently

- Founder approval of the existing content (release candidate only).
- D1-D3 teaching journeys in the private release candidate.
- Term 1 journeys for Grades 1-7 (drafts).
- Brand: Wraggies, "Nou verstaan ek!", on every customer-facing screen.
- One permanent app ID on both phones: `za.co.wraggies.app`.
- Commercial basics: password recovery, error pages, backups, legal drafts.
- Phone app: D1-D3 journeys, check-up reasons, icon and splash screen.

## Registers

- [Release readiness](../release/readiness.md): what is ready, held or blocked.
- [Founder decision register](../decisions/register.md): every decision, with its source.
- [Consolidation directive](directives/2026-12-22-business-grade-consolidation.md)
- [Project status](../../PROJECT_STATUS.md)
