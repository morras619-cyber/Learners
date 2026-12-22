# Project board register (22 December 2026)

GitHub is the central project management system (founder, 22 December 2026). All work is one issue
in this repository, on the private project
[**Wraggies Product Development**](https://github.com/users/morras619-cyber/projects/1/views/1).

## How fields are kept

GitHub refuses project changes from Claude's environment, so Claude cannot set the board's own
fields. The four fields are mirrored as **repository labels**, which Claude keeps current:
`status: …`, `owner: …`, `workstream: …`, `priority: …`, with exactly your field values. Each
issue carries one label of each kind. The labels are the source of truth until the fields are
synchronised (below). On the board, add the **Labels** column to any view to see them. Nobody fills in the board's own
fields by hand.

Rules:

- **Integrated** means verified and available in the unified app through normal navigation, not
  merely merged. Claude closes an issue only when it is Integrated.
- **Founder Approval** items are decisions only you can make. **Blocked** names what it waits for.
- One parent issue per workstream; sub-issues for real deliverables; no duplicates. Each issue
  states its scope, "done when", verification and dependencies.
- No prices, contracts, quotes or other confidential business information in issues (the
  repository is public). Business details are private draft items on the board, under #37 in name
  only.

## Workstream parents

| Workstream                                                   | Parent |
| ------------------------------------------------------------ | ------ |
| Application Development (one unified app, permanent preview) | #2     |
| Design and Graphics                                          | #4     |
| Repository and Governance                                    | #5     |
| Educational Intelligence                                     | #6     |
| Curriculum and Content                                       | #7     |
| Infrastructure and Security (release before real families)   | #8     |
| Business and Commercial                                      | #37    |

## Register

The labels are authoritative (founder, 22 December 2026, FD-0063); this file deliberately does not
copy them. Live views:

- [All open work, by label](https://github.com/morras619-cyber/Learners/issues?q=is%3Aopen+label%3A%22status%3A+In+Progress%22%2C%22status%3A+Ready%22%2C%22status%3A+Blocked%22%2C%22status%3A+Founder+Approval%22%2C%22status%3A+Backlog%22%2C%22status%3A+In+Review%22)
- [Waiting for the founder](https://github.com/morras619-cyber/Learners/issues?q=is%3Aopen+label%3A%22status%3A+Founder+Approval%22)
- [Blocked](https://github.com/morras619-cyber/Learners/issues?q=is%3Aopen+label%3A%22status%3A+Blocked%22)
- [Astra](https://github.com/morras619-cyber/Learners/issues?q=is%3Aopen+label%3A%22owner%3A+Astra%22)

Each issue names its parent and dependencies in its description.

## Synchronising board fields with labels (investigated 22 December 2026)

- **GitHub's built-in board automations cannot do it.** They add items and set Status on add,
  close or merge; none reads labels.
- **A small GitHub Actions workflow can, at no cost.** Actions minutes are free on a public
  repository. When an issue's labels change, it would set the matching board field. A run takes
  seconds and fires only on label changes. No new service or infrastructure is needed.
- **What it needs from you:** the workflow's built-in token cannot reach a personal account's
  project. You would create one GitHub token with access to projects (and nothing else) and save
  it as a repository secret. That is a credential decision, so it is yours. The token never
  appears in code or logs.
- **After going private:** it would use a few minutes a month of the free allowance.
- **Decision (FD-0063):** no token for now. If synchronisation becomes necessary, Claude prepares
  a written least-privilege proposal first: a fine-grained token limited to projects, read and
  write, on this one project only where GitHub allows, with an expiry date; used by one
  workflow that runs only on issue label changes, never on pull requests from forks; no other
  permissions; revocable at any time.
