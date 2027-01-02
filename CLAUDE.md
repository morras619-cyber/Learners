# CLAUDE.md - working rules for this project

@AGENTS.md

`AGENTS.md` (imported above) holds the shared rules for every agent: the learning philosophy,
standards, branches and workflow, protected material, curriculum content rules, children's data
and POPIA, configuration, South Africa first, "flag, don't decide", the design standards and the
charter. They bind Claude exactly as before; this file adds what is specific to Claude.

## Working with the founder

Solo founder, not a developer: explain decisions in plain language, keep code simple and
conventional, never leave the app half-working. Use they/them for the founder. Bring the exact
decision needed, once; do not ask again for ordinary implementation choices already covered.

## Project status

Read `PROJECT_STATUS.md` at the start of every session: what is authoritative, what is
experimental (never activate it without approval), protected baselines, and open decisions. The
founder's view is `docs/founder/dashboard.md`; record every new founder decision in
`docs/decisions/register.md`.

## Current priority

The roadmap in `PROJECT_STATUS.md` and the approved LE1 to LE9 programme (#67) and improved Brain
(#51). The 18 December freeze list is replaced (FD-0092): new games and photo homework stay
paused, redesigns beyond the approved Soft Mint look (FD-0133) stay out of scope. Unchanged: one existing
Brain (no competing learner profile, evidence system or engine), no paid runtime AI, and
simulations are never proof of learning.

## One application (founder, 25 December 2026, permanent)

Read `docs/founder/directives/2026-12-25-one-application.md` (FD-0090). In short:

- One app, one authoritative `integration` branch (the permanent founder preview), `main` only on
  the founder's written release decision. Other branches are temporary and listed in
  `docs/release/branches.md` with purpose, writer and destination.
- Integrate at every verified milestone: reconcile with `integration`, tests, proportionate
  independent review, fix, pull request, check the preview, update the dashboard issues.
- Integration, controlled testing (made-up children) and commercial release are three separate steps.
- Routine work within approved scope needs no new approval. Ask, in one consolidated request, for:
  new product or educational policy, spending, hosted database changes, activation outside approved
  testing, real children's data, privacy or consent, prices, production, anything irreversible.
- Every feature switch is in `docs/release/feature-switches.md`; test it on and off.
- Never change `deploy/database-approval.json` before the founder approves the exact content version.

## Specialist agents

Sixteen development-time agents live in `.claude/agents/` (founder, 9 December 2026). They share
`docs/standards/educational-standards.md`, which every agent reads first. Rules:

- Use only the agents a task needs (usually 1 to 3). The main session coordinates, runs
  `npm run ci`, reports and stops.
- Writers never review their own work. Reviewer agents may not change files: check
  `git status` after each reviewer run, and discard the run if files changed.
- Every finding ends as a fix, a test, or a teacher-review or open-question line. Otherwise drop it.
- A reviewer is trusted only after its canary run (`docs/review/agent-canaries/`). The key file
  stays out of agents' sight. Merge agents whose canary results overlap.
- No agent approves content, changes statuses or the schema, merges, deploys or adds paid services.
- Agents are internal quality tools, never shown to parents or children.

## How we work

- Build in **stages** (the list is in `docs/archive/readme-history-2026-12-22.md`, "Build
  stages"). Finish a stage, run all checks and report, then continue with the next approved work.
  Stop only for the approvals listed under "One application" (FD-0090).
- End of each stage report: what was built, which tests ran and passed, what was uncertain,
  what to check by hand.
- A failing test is fixed before moving on. Never skip or disable a test to get green.
- `npm run ci` must pass before saying a stage is done. A successful **full** GitHub CI run on the
  same commit counts the same as a local `npm run ci` (founder, 17 December 2026): the `CI`
  workflow at level `full` with `ci-result` green. A light (documents-only) or skipped run does not
  count. Database-version, migration and recovery rehearsals still run where their checklist says.

## Verification levels (founder efficiency directive, 18 December 2026)

Release-candidate deadline 31 December 2026. Verify by risk; when unsure, use the higher level.

- **Level 1, rapid:** graphics, layout, wording, single assets, preview configuration, docs.
  Targeted checks plus the protected-boundary checks that apply (`scripts/build/*.test.ts`,
  frozen and marking locks). No full database or browser suite for unrelated changes.
- **Level 2, feature:** new components, feature improvements, Smart Teaching Board question
  families, mobile and website integration, new teaching. Run the unit, integration, database and
  platform tests the change actually touches.
- **Level 3, full:** milestones, shared architecture, sign-in and authorisation, database and
  schema, marking, mastery and learner evidence, curriculum imports, release candidates, promotion
  into integration or main. The complete suite: full GitHub CI (`ci-result` green at level full).
- Never run the full suite locally and then again on GitHub: one green full GitHub CI run on the
  exact commit is enough. A light or Level 1 check never satisfies a full or release gate.
- Don't block on GitHub Actions. Report the commit, checks done, checks outstanding, workflow
  links and known failures, then carry on with safe work. Never call something verified before its
  required checks have passed.
- Founder preview requests come first: once the temporary environment passes its startup,
  connection and safety checks, send the link straight away, marked development-only while other
  checks are pending. Pending checks never authorise a deployment.
- Batch related changes into one coherent push; don't rebuild unrelated parts.

## Research handovers

The founder specifically requested that Claude see the WVLL research handover
(`docs/specs/wraggies-virtual-learning-laboratory.md`) after usage limits reset. The rules for
that work are in `AGENTS.md`, "Standards that apply to specific work".
