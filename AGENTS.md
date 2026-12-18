<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Verification levels (founder efficiency directive, 18 December 2026)

Three levels by risk: Level 1 (graphics, wording, docs, preview settings: targeted and protected-
boundary checks only), Level 2 (features: the tests the change touches), Level 3 (milestones,
schema, auth, marking, mastery, evidence, curriculum imports, release, promotion: full GitHub CI).
Unsure means the higher level. No duplicate local-then-GitHub full runs, no blocking polling of
Actions, preview links go to the founder as soon as the environment's own checks pass. Details:
CLAUDE.md "Verification levels" and `docs/integration/wui2-ci-efficiency.md` section 7.

## Learners standards charter (founder-approved 15 December 2026)

Before planning, implementing, reviewing or declaring a milestone complete, read the
[approved Learners Product and Educational Standards Charter](https://github.com/morras619-cyber/Learners/blob/learners-product-standards/docs/standards/learners-product-standards.md).
The canonical document lives on the `learners-product-standards` branch; in a Git checkout,
fetch that branch and read `docs/standards/learners-product-standards.md` there. Use the current
founder-approved version, not an unapproved revision. Do not rely on memory or a summary.
The charter supplements existing educational standards, project status and founder decisions.
Flag any conflict. Approval of the charter is not approval of individual features, content,
expenses, experimental activation, merges or deployment. Follow the charter's evidence,
release gates and Definition of Done, and record any outstanding limitations.

## Wraggies universal design standard (founder-approved 17 December 2026, permanent)

Before any graphical or screen work, read `docs/standards/wraggies-universal-design-standard.md`
(GitHub issue #4). Every screen supports phone portrait and landscape, tablet portrait and landscape,
desktop and ultrawide, in English and Afrikaans, with one shared design system, shared artwork and
equivalent learning and functionality on native and web. Do not build portrait-only screens. Changes to
the standard need founder approval.
The approved responsive Home designs and checks are recorded in `docs/design/home/README.md`.

## Wraggies Smart Teaching Board (founder-approved brief, 17 December 2026)

Before work on the practice desk chalkboard, highlighting or step help, read
`docs/specs/wraggies-smart-teaching-board.md`. Steps come only from generator numbers or validated
annotations and must equal the marking answer; never infer an operation from keywords; board help is
recorded through the existing evidence rule; the board is off in tests, checks and diagnostics; keep
Astra's graphics and the MTL isolation guard.
