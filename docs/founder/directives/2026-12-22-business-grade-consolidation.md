# Founder directive: business-grade repository consolidation (22 December 2026)

Status: **approved founder directive, in force.** Priority: critical. Product: Wraggies, "Nou verstaan ek!".
Repository: morras619-cyber/Learners. This record holds the founder's own words for the binding
parts; other sections are summarised faithfully and marked "summary".

## 1. Founder instruction (verbatim)

> Wraggies is a commercial educational product under development. We must operate as a
> professional business, not as an experimental playground.
>
> Our repository, documentation, graphical assets, educational systems, development branches,
> testing environments and project management have become unnecessarily fragmented. I want this
> corrected comprehensively.
>
> ChatGPT has conducted an independent, read-only audit of our GitHub repository. I agree with its
> findings and recommendations, subject to the revised decision that integration will become our
> permanent unified development and preview branch.
>
> This is not an instruction to redesign the application, rebuild functioning systems or create
> unnecessary infrastructure. It is an instruction to organise, consolidate, reconcile, preserve and
> professionally manage everything we have already built.
>
> Continue existing educational, graphical and commercial development in parallel wherever safely
> possible.

## 2. Target state (verbatim list)

1. One authoritative integrated application.
2. One permanent private preview address.
3. One shared backend for website and mobile.
4. One canonical Educational Brain.
5. One canonical curriculum and question bank.
6. One authoritative teaching architecture.
7. One approved graphical asset library.
8. One authoritative set of product and educational standards.
9. One founder decision register.
10. One shared project management system.
11. One clear release-readiness checklist.
12. One controlled production release process.

> A completed feature must be integrated into our authoritative application, appropriately
> verified and accessible through normal application navigation.

## 3. Audit baseline (summary)

ChatGPT's read-only audit of `wraggies-unified-candidate` at
`40ac96cbdd723d4acf5e978436b355de9c16fa87`:

- 14 branches; 3,487 tracked files, about 687 MiB;
- 60 groups of identical files;
- `main` holds 7 files;
- the repository is public and no branch is protected;
- documentation, standards, assets and workflows are fragmented.

Figures are to be recalculated before acting.

## 4. Branch architecture (verbatim essentials)

- **integration**: "the authoritative integrated development and private preview branch … This is
  the branch from which our permanent founder preview will operate." The standing integration
  approval "applies to completed work that has passed its applicable verification, independent
  review where required, and existing safety and approval requirements. It does not authorise
  unrelated production deployments, new expenditure or bypassing educational and database
  safeguards."
- **main**: "our authorised public production application … Nothing may be promoted to main or
  publicly deployed without the appropriate founder release authorisation. Do not promote the
  candidate into main simply to improve the appearance of GitHub."
- **wraggies-unified-candidate**: "a temporary consolidation branch … Once its relevant work has been
  safely reconciled into integration … prepare it for archival."
- **Future branches** start from the latest `integration`. They are short-lived and descriptive
  (`feature/…`, `fix/…`, `docs/…`), each with an issue and an integration destination. "Do not
  create another permanent Claude branch, Astra branch or independent version of Wraggies."

## 5–22. Work required (summary; full wording held by the founder)

- **Section 5: branch reconciliation register.** Every branch is recorded with:
  - latest commit and purpose;
  - unique commits and contents;
  - what is already integrated or superseded;
  - its workflow references;
  - one disposition (Active, Reconcile, Historical archive, Superseded or Awaiting founder decision).

  Specific instructions per branch:
  - `wraggies-v3-mobile`: coordinate with Astra and do not blindly merge.
  - `learners-mobile-development`: never restore the preview-reset scripts.
  - `learners-product-standards`: produce one canonical charter, keeping the history.
  - `learners-cra5a-academic-calendar`: investigate the curriculum-verification and
    activation-guard migrations and tests, and do not blindly copy migrations.
  - `wraggies-first-day-diagnostic`: preserve the research, and never activate MIF2 r2 or EI
    engines.
  - Reading branches: confirm IDs, genres, illustrations, approvals, names, fingerprints and
    integrity checks.

  Archival means a tag, a manifest and no dependants. **Deletion needs separate founder approval.
  No history rewriting or force-push.**

- **Section 6: GitHub homepage.** A concise README that serves as a navigation centre, branded
  "Wraggies, Nou verstaan ek!". No fake links, with outstanding items marked. Assess making
  `integration` the default branch without triggering any deployment.
- **Sections 7–8: documentation.**
  - Concise README and PROJECT_STATUS, with their history preserved.
  - CLAUDE.md made Claude-specific; AGENTS.md as the shared starting point.
  - mobile/README.md made current.
  - open-questions split into unresolved and resolved.
  - deployment and test-environment docs updated.
  - Target structure: `docs/founder, standards, decisions, education, design, engineering,
release, review, sources, archive`. "Do not relocate machine-consumed files … until their
    dependencies have been verified."
- **Section 9: one founder decision register.** Each entry has an ID, date, subject, exact
  wording, scope, source, status, files, limitations and the decisions it supersedes. Approval
  categories (product, implementation, content, expenditure, database, public release, rejected,
  deferred) are distinct: "An approval in one category does not automatically authorise another."
- **Sections 10–11: one GitHub Issues and Project board.**
  - Statuses: Backlog, Ready, In progress, In review, Founder approval, Integrated, Blocked.
  - Roles:
    - founder: direction, approvals, testing, release;
    - Claude: lead technical and educational implementation, consolidation, coordination;
    - Astra: graphics, mascots, animation, visual experience;
    - ChatGPT: independent oversight.
  - Workflow: Define → Develop → Verify → Correct → Review → Integrate → Experience → Close.
- **Section 12: one permanent preview on `integration`.**
  - Existing Vercel and Neon; do not invent an address.
  - Keep the deployment exclusions.
  - Verify the database: environment assignment, identity, synthetic data only, rehearsal,
    recovery, preflight and content version.
  - Never reset.
  - Website and mobile share one backend.
  - The preview matches production except for genuine test-only differences.
- **Sections 13–14: one Educational Brain** ("Identify early. Teach immediately. Verify carefully.")
  and one curriculum and question bank.
  - Founder approval, independent review and teacher review stay distinct.
  - Retired questions are never reintroduced.
  - Marking contracts are preserved.
- **Sections 15–17: one graphical asset registry, with Astra.**
  - Each asset has a stable ID, a status and a fingerprint.
  - Approved artwork is preserved.
  - Platform derivatives are mapped.
  - Illustration ZIPs and historical media are classified, not deleted.
  - Duplicates are reconciled by ownership, not by counting files.
- **Section 18: workflow inventory**, in groups: code, educational, connected web and mobile,
  database and content safety, permanent preview, public release. Same-commit compatibility
  checks replace the outdated cross-branch BMR7 check.
- **Section 19: disk and housekeeping.** Check disk space before large runs, use isolated test
  databases, and never delete another builder's files or uncommitted work.
- **Section 20: security.**
  - Assess making the repository private: plan, Actions allowance, Vercel, agent access, cost.
  - "Do not change visibility without my explicit approval."
  - Prepare protection for `integration` and `main` within the actual plan, with no expenditure.
- **Section 21: one release-readiness register.** Statuses: Not started, In development,
  Implemented, Verified, Integrated, Founder-tested, Ready for release, Held, Blocked. No
  percentages.
- **Section 22: protected material.** Move nothing without a dependency check:
  - migrations and marking locks;
  - superseded records and sources;
  - curriculum versions, approvals and hold lists;
  - frozen DX, frozen baselines and sealed sets;
  - evidence and integrity tests;
  - asset fingerprints and original art;
  - security, recovery and decision history.

## 23. Phases (summary)

- ORG1: order and authority.
- ORG2: governance.
- ORG3: permanent preview (high priority, in parallel).
- ORG4: branch reconciliation.
- ORG5: graphical organisation.
- ORG6: workflows and housekeeping.
- ORG7: controlled historical cleanup.
- ORG8: final integrated verification and a ChatGPT audit handover (17 listed items).

## 27. Authorisation boundaries (verbatim)

This directive authorises:

- repository organisation;
- documentation consolidation;
- safe development changes;
- shared project management preparation;
- non-destructive branch reconciliation;
- asset classification;
- workflow consolidation preparation;
- appropriate testing;
- integration of approved and verified functionality under the existing standing integration
  approval.

It does not independently authorise:

- public deployment;
- promotion to main;
- real-family onboarding;
- unauthorised hosted database modifications;
- destructive branch deletion;
- irrecoverable file deletion;
- repository history rewriting;
- repository visibility changes;
- additional expenditure;
- paid external services;
- activation of unvalidated research;
- removal of educational, security or privacy safeguards.

> If a required action falls outside existing authorisation, bring me the exact decision needed.
> Do not request approval repeatedly for ordinary implementation decisions already covered by this
> directive.

## 29. Final instruction (verbatim)

> There must be one application, one source of truth, one shared development direction and one
> clear path to commercial release. Begin implementing this directive. Continue existing
> development in parallel. Reuse what works. Correct what is outdated. Preserve what is valuable.
> Remove unnecessary complexity. Do not create another extensive planning framework instead of
> delivering the required organisational improvements. Establish order and make it permanent.
