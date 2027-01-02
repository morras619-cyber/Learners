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

- **Integrated** (stricter standard, founder, 23 December 2026) means every applicable acceptance
  requirement in the issue's "done when" is satisfied. For app work that means verified and
  available in the unified app through normal navigation, not merely merged. An issue is closed only
  when it is Integrated. The same status values and rules apply to Claude, Astra and ChatGPT.
- Labels change as work moves, not only at the end of a stage, and each move gets a short comment
  with the evidence.
- The board's Status field, the `status:` labels and the sync workflow use exactly the same names:
  Backlog, Ready, In Progress, In Review, Founder Approval, Blocked, Integrated.
- **Founder Approval** items are decisions only you can make. **Blocked** names what it waits for.
- One parent issue per workstream; sub-issues for real deliverables; no duplicates. Each issue
  states its scope, "done when", verification and dependencies.
- No prices, contracts, quotes or other confidential business information in issues (the
  repository is public). Business details are private draft items on the board, under #37 in name
  only.

## Founder decisions (founder, 26 December 2026, permanent)

These rules hold for Claude, ChatGPT and Astra.

- **One decision, one issue, one card.** The issue is made the moment the decision is found, with
  the labels `status: Founder Approval` and `owner: Founder`. A decision is never left only in a
  comment, a pull request, a document, the open questions or a chat. Look for an existing issue
  first.
- **Each issue says, in plain words:** the type of approval; the decision; the recommendation and
  why; the other choices and what they mean; what it unlocks; whether the founder can try it, with
  the preview link and steps; who else must check; the evidence; how to answer.
- **Types are kept apart:** technical integration, product direction, actual product experience,
  financial, release. Nobody asks the founder to accept an experience that is not on the preview.
- **Teacher, lawyer and first-language checks** are not founder decisions. They stay on #26, #34
  and #29.
- **After an answer:** record it in the decision register, change the issue's status and owner,
  update the open question, and start or change the work. Never ask the same thing twice.
- **#70 is only the index.** It holds no decision itself.
- **Check it:** the sync run must be green. Its log names the issues that the real board shows
  under Founder Approval.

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

## Automatic board sync (founder, 22 December 2026, FD-0065)

The workflow `.github/workflows/project-sync.yml` copies the four label families onto the board's
fields. Labels stay authoritative. The logic is in `scripts/github/project-sync.mjs` and is tested
in `scripts/github/project-sync.test.ts`.

- **When it runs:** when someone adds or removes a `status:`, `owner:`, `workstream:` or
  `priority:` label on an issue, and when you start it by hand. Any other label, a pull request,
  a comment or a push does not start it. Each run takes a few seconds and costs nothing (Actions
  minutes are free on a public repository).
- **What it changes:** only the four board fields of that issue. It adds the issue to the board if
  it is missing. A removed Owner, Workstream or Priority label clears that field; Status keeps its
  value. Two labels of one kind are reported, never guessed.
- **What it proves:** after writing, it reads the cards back. If a card differs from the labels, the
  run fails and names the issue and field. It also lists the issue numbers that the board shows
  under Founder Approval. Started by hand with "Change nothing", it only does this check. Private
  draft cards are never mentioned, because the logs are public.
- **Protection:**
  - The built-in workflow token has no permissions.
  - The project token is an environment secret, usable only by runs from `integration`.
  - Forks and pull requests cannot start it. The checkout keeps no credentials.
  - Issue text is never read and nothing prints the token.
  - Every action is pinned to a full commit.
- **When it starts working:** GitHub runs issue-triggered workflows only from the default branch.
  So it works once the workflow is on `integration` (first pull request, #11) and `integration`
  is the default branch (#14).

### Your steps (about 10 minutes, once)

1. **Create the token.**
   1. GitHub, your picture → **Settings** → **Developer settings** → **Personal access tokens** →
      **Tokens (classic)** → **Generate new token (classic)**.
   2. Note: `Wraggies project sync`. Expiration: **90 days**.
   3. Tick **only `project`**, nothing else.
   4. **Generate token**, then copy it. GitHub shows it once.

   Why classic: GitHub's newer fine-grained tokens do not reach a personal account's project
   boards. The `project` scope reaches project boards only, not code, issues' settings or other
   repositories. If GitHub's fine-grained token page ever offers a **Projects** permission for
   your account, use that instead with Read and write.

2. **Create the protected environment.**
   1. Repository **Settings** → **Environments** → **New environment**, name `project-sync`.
   2. **Deployment branches and tags** → **Selected branches and tags** → add `integration`.
   3. Leave **Required reviewers** off, otherwise every run waits for you.
3. **Save the token there, not as a repository secret.** In the `project-sync` environment →
   **Environment secrets** → **Add secret**, name `PROJECT_SYNC_TOKEN`, paste the token, then
   **Add secret**. Never paste it anywhere else, including chat. Then close the page that showed
   it.
4. **After integration is the default branch** (Claude will tell you):
   1. **Actions** → **Project board sync** → **Run workflow**, tick **Only report what would
      change**, then **Run workflow**. The log lists each issue and what would be set, never the
      token.
   2. Run it again without the tick. This is the initial sync of every issue; after that, label
      changes sync by themselves.
5. **Every 90 days:** generate a new token the same way, replace the secret, and delete the old
   token (Settings → Developer settings → Tokens (classic) → Delete). If a token may have leaked,
   delete it at once; the sync simply stops until a new one is saved.

## Tracking procedure (founder, 24 December 2026; permanent, for Claude, ChatGPT and Astra)

The private board **Wraggies Product Development** is the single authoritative project dashboard.
Every assignment is traceable on it to its authority: LE1–LE9 and the LEC1 handover, the research
programmes (LSR, ERC) and the research-informed priorities, the Brain milestones, the Sketchbook
rollout, outstanding functional requirements, independent reviews, founder approvals, and the
integration and release requirements.

- **One issue per assignment.** Reuse an existing issue; open a bounded new one only where an
  assignment is untracked. Each issue states status, owner, priority, dependencies, the
  authoritative specification reference, outstanding requirements and the next action.
- **Labels follow actual progress**, so the automatic sync stays correct. A feature is never
  marked Integrated or complete because its documentation, visual redesign or preliminary tests
  are finished. Integrated still means every "done when" requirement is met and verified in the
  unified app (rules above).
- **Confidential research stays private.** Research content and private repository links go on
  the private board only (draft items, which the founder adds). Public issues use non-sensitive
  references, such as a document identifier, and never quote it.
- **When:** at each stage checkpoint, and whenever a status, owner, dependency or next action
  changes, with a short evidence comment on the issue. No separate audit is needed to keep it
  current.

## Verification workflow (founder, 24 December 2026; permanent, for Claude, ChatGPT and Astra)

Founder: efficiency never takes precedence over educational effectiveness, accuracy, safety,
security or reliability. No required test, independent review or acceptance criterion is skipped,
weakened or removed to go faster. If thorough verification needs more time, take it.

- **One heavy run at a time on the development machine.** Never two full local suites (`npm run
ci`, the whole db project, or the engine-regression project) at once.
- **Focused tests for corrections.** After a targeted fix, run the tests for what changed (the
  unit file, the affected db or engine-regression files, typecheck, lint, the frozen-file check).
- **Full CI on GitHub at the acceptance checkpoint.** Pushing a branch with code changes runs the
  same checks as `npm run ci` on GitHub, split into parallel jobs with throwaway databases (a new
  branch's first push, integration and main are always full; `docs/integration/wui2-ci-efficiency.md`).
  A green GitHub run on the exact commit counts as the full CI; a local full run is used only when
  GitHub cannot run it. Pull requests into integration still need `required-full-ci`.
- **Engine-regression is not part of CI.** Its gates (known-defect files, the multi-seed standard)
  are run locally and their results reported per seed.
- **Reviews.** Writers never review their own work. Accepted, unchanged work is not reviewed
  again; a re-review checks only the fixes and anything they touch.
- **Blocking only blocks what it affects.** A finding blocks only the work that depends on it;
  unrelated approved work continues.

## One application (founder, 25 December 2026; permanent, FD-0090)

- At each meaningful milestone, the issue shows: status, owner, commits and pull requests,
  verification evidence, dependencies, blockers, next action, and any decision for the founder.
- Safely merged but switched off is **not** Integrated: say "merged, off" in the comment and keep the
  label In Review until every "done when" is met.
- An approved decision never keeps the Founder Approval label.
- Every open branch has a row in `docs/release/branches.md`.
