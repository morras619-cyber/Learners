# Founder directive: one application, continuous integration, proportionate approval (25 December 2026)

Status: **approved founder directive, permanent, in force** until a later founder decision replaces
it. Decision record: FD-0090. The words below are the founder's own.

## What it changes in earlier instructions

| Earlier instruction                                          | Now                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Stop for approval" after every stage                        | Routine work inside approved scope continues. The founder is asked only for the matters in section 5 of the directive, in one consolidated request.                                                                                                                               |
| Overnight instructions "prepare pull requests, do not merge" | Verified work may merge into `integration` under the standing approval of 22 December 2026 (`docs/deployment-safety.md`, approval list item 8) and branch protection. A merge that needs a hosted database update waits for the founder's approval of that exact content version. |
| Work collected on long-lived branches                        | One candidate, one route into `integration`, soon after it is verified.                                                                                                                                                                                                           |
| A switch that is off as a reason to wait                     | Verified code may be integrated switched off, if its off state is shown to be safe.                                                                                                                                                                                               |

Not changed: every educational, technical, privacy, legal, spending, database and release
safeguard; teacher and legal review stay separate from founder approval; `main` and commercial
release need the founder's explicit word; issue #20 covers local rehearsal only.

## The directive

> Permanent Founder Directive — Unified Application, Continuous Integration and Proportionate Approval
>
> Effective 25 December 2026.
>
> This is a permanent operating instruction for all current and future Wraggies development, unless explicitly superseded by a later founder decision.
>
> 1. One authoritative application
>
> Wraggies must operate as one unified application, not a collection of disconnected development projects.
>
> The authoritative branch structure is:
>
> - integration — the unified development application and permanent founder preview.
> - main — the production application, subject to explicit founder release authorisation.
> - Temporary development branches — permitted for active, clearly defined assignments.
>
> Temporary branches must not become permanent alternative versions of Wraggies.
>
> Every completed feature must have a clear and timely route into integration.
>
> 2. Continuous integration is mandatory
>
> Do not accumulate large amounts of completed functionality across separate branches while leaving the authoritative application outdated.
>
> At every meaningful functional milestone:
>
> 1. Reconcile the implementation with the latest integration branch.
> 2. Complete applicable automated tests.
> 3. Conduct proportionate independent verification.
> 4. Resolve material defects.
> 5. Confirm that existing functionality remains protected.
> 6. Integrate the verified changes through the approved pull-request and branch-protection process.
> 7. Verify the permanent preview.
> 8. Update the project dashboard and relevant issue records.
>
> Do not unnecessarily wait for an entire development programme to finish before integrating independently completed and verified functionality.
>
> 3. Separate integration, activation and commercial release
>
> These are three distinct milestones.
>
> Integration
>
> Functionality safely exists within our authoritative application.
>
> Verified infrastructure and implementations may be integrated with feature switches disabled where appropriate, provided their inactive state is genuinely safe and existing functionality remains unaffected.
>
> Activation for controlled testing
>
> Functionality becomes available to the founder and authorised development testers in an appropriately isolated preview environment using synthetic learner records.
>
> The founder must increasingly be able to experience completed functionality through the permanent preview without waiting for commercial release readiness.
>
> Commercial release
>
> Functionality becomes available to real customers only after all applicable educational, technical, curriculum, privacy, legal, security, commercial and device-verification requirements have been satisfied.
>
> Commercial release remains subject to explicit founder authorisation.
>
> Do not confuse these three milestones.
>
> 4. Proportionate founder approval
>
> The founder must not become a bottleneck for routine development.
>
> The following activities may proceed within existing approved scope and standing authorisations without repeatedly requesting founder approval:
>
> - Routine software development.
> - Bug fixes.
> - Automated testing.
> - Educational implementation corrections consistent with approved requirements.
> - Code refactoring that preserves approved behaviour.
> - Performance improvements.
> - Documentation maintenance.
> - Branch reconciliation.
> - Local database rehearsals within approved scope.
> - Implementation of previously approved functionality.
> - Independent verification and corrective work arising from reviews.
> - Preparation of integration pull requests.
>
> Routine integration should proceed under existing applicable standing merge authorisations and branch protections. Where a specific founder merge approval is still required, present one consolidated, evidence-backed approval request rather than repeatedly requesting approval for individual engineering steps.
>
> Do not invent additional founder approval requirements without a legitimate reason.
>
> 5. Decisions that still require founder involvement
>
> Obtain explicit founder approval where applicable for:
>
> - Significant new product or educational policy decisions.
> - Material changes to previously approved educational requirements.
> - New expenditure or paid external services.
> - Changes to hosted databases requiring database approval.
> - Activation outside the approved controlled testing scope.
> - Collection or use of real children’s data.
> - Material changes to privacy or consent policies.
> - Commercial pricing and subscription decisions.
> - Production deployments and commercial release.
> - Destructive or irreversible repository or infrastructure changes.
>
> Qualified teacher and legal verification must remain distinct from founder approval.
>
> Neither the founder nor an AI reviewer should be treated as a substitute for required professional verification.
>
> 6. Feature-switch management
>
> Feature switches are tools for safe development and controlled testing, not reasons to indefinitely postpone integration.
>
> Maintain a documented register of all feature switches containing:
>
> - Purpose.
> - Responsible owner.
> - Default state.
> - Applicable environments.
> - Dependencies.
> - Verification requirements.
> - Activation conditions.
> - Outstanding blockers.
> - Eventual removal or consolidation plan.
>
> Verify both enabled and disabled behaviour.
>
> A disabled feature must not interfere with existing functionality, introduce unsafe database dependencies, expose unfinished functionality through direct routes or compromise educational evidence.
>
> Do not assume that switching a feature off automatically makes it safe to merge.
>
> 7. Educational Brain integration
>
> The Educational Brain is central to Wraggies and must remain subject to rigorous verification.
>
> However, outstanding verification of a particular Brain capability must not unnecessarily prevent unrelated completed features from being integrated.
>
> Where technically safe:
>
> - Integrate verified supporting infrastructure.
> - Preserve the current approved default Brain.
> - Keep unapproved educational mechanisms disabled.
> - Make suitable completed functionality available for controlled synthetic testing.
> - Continue independent educational verification.
> - Resolve educational defects before broader activation.
>
> Do not maintain multiple competing educational intelligence systems indefinitely.
>
> Version consolidation must follow documented compatibility, evidence-preservation and recovery requirements.
>
> 8. One consistent learner experience
>
> The website and native application must operate as two interfaces to the same authoritative educational system.
>
> Ensure consistency across:
>
> - Educational Brain decisions.
> - Learning and practice.
> - Intelligent Teaching.
> - Homework Helper.
> - Exam Centre.
> - Calendar and study planning.
> - Wraggies World.
> - Learner progress.
> - Parent reporting.
> - Curriculum eligibility.
> - Educational safeguards.
> - Historical learning evidence.
>
> Platform-specific presentation is acceptable where appropriate. Contradictory educational behaviour is not.
>
> Actual device compatibility must be verified rather than inferred from successful browser or automated tests.
>
> 9. Independent verification
>
> Maintain the established division of responsibilities:
>
> - Founder: product direction and significant approvals.
> - Claude: engineering, implementation, testing and integration.
> - ChatGPT: independent educational, technical, product and commercial oversight.
> - Astra: graphics, illustrations, visual standards and design development.
>
> Independent reviews must be proportionate to the risk of the implementation.
>
> Do not repeatedly review unchanged functionality without a material reason.
>
> Do not treat Claude’s own implementation report, successful general CI or the presence of an asset as sufficient independent verification.
>
> Where a review identifies a defect, correct it, verify the correction and continue. Do not automatically restart the entire development programme.
>
> 10. Prevent unnecessary development loops
>
> We must avoid spending excessive time repeatedly refining one narrow educational mechanism while other important areas remain incomplete.
>
> Prioritise:
>
> - Material educational improvements.
> - Genuine learner value.
> - Accurate assessment and diagnosis.
> - Effective teaching.
> - Independent understanding.
> - Retention and transfer.
> - Curriculum coverage.
> - Application usability.
> - Parent value.
> - Commercial readiness.
>
> Do not introduce speculative architecture, unnecessary redesigns, duplicate systems or documentation that has no clear implementation purpose.
>
> The objective is a functioning educational product, not an indefinitely expanding development project.
>
> 11. Permanent preview
>
> The permanent founder preview must become an increasingly complete representation of Wraggies.
>
> The founder should not need to:
>
> - Request a new preview link for every feature.
> - Identify which branch contains the latest functionality.
> - Manually coordinate Claude, ChatGPT and Astra.
> - Repeatedly request previously approved implementations.
> - Wait for unrelated development assignments before experiencing completed functionality.
>
> Maintain stable preview access, existing synthetic test accounts and consistent website and native application connectivity.
>
> Any functionality unavailable in the permanent preview must have a documented reason and an integration or activation requirement.
>
> 12. Project dashboard
>
> The Wraggies Product Development dashboard is the central management interface for the founder.
>
> Keep the project synchronised with actual development.
>
> At each meaningful milestone, update:
>
> - Assignment status.
> - Responsible owner.
> - Relevant commits and pull requests.
> - Verification evidence.
> - Outstanding dependencies.
> - Material blockers.
> - Next actions.
> - Decisions requiring founder approval.
>
> Do not leave completed assignments marked as pending, active assignments marked as backlog, or previously approved decisions awaiting founder approval.
>
> Reuse existing issues wherever possible. Create new issues only for genuinely distinct assignments or decisions.
>
> Distinguish safely merged but inactive functionality from fully accepted and integrated assignments. Preserve the existing acceptance standard for the Integrated project status.
>
> 13. Branch lifecycle
>
> Every active development branch must have:
>
> - A defined purpose.
> - A responsible writer.
> - An authoritative starting point.
> - A tracked assignment.
> - An intended integration destination.
> - Clear acceptance requirements.
>
> Once its work is integrated and verified, reconcile and archive the branch in accordance with our repository governance process.
>
> Do not delete historical branches or evidence without applicable approval.
>
> 14. Immediate consolidation priority
>
> Apply this directive immediately to the current Wraggies development state.
>
> In particular:
>
> - night-2-candidate
> - wraggies-unified-candidate
> - Educational Brain branches.
> - Knowledge-transfer branches.
> - LE1–LE9 and LEC1 branches.
> - Homework Helper branches.
> - Planner and Sketchbook branches.
> - Outstanding Astra design branches.
> - Existing open integration pull requests.
>
> Identify which implementations are:
>
> 1. Completed and verified.
> 2. Safe to integrate with feature switches disabled.
> 3. Ready for controlled preview testing.
> 4. Awaiting specific corrections.
> 5. Awaiting independent verification.
> 6. Awaiting founder approval.
> 7. Genuinely blocked by external dependencies.
>
> Reconcile overlapping pull requests and avoid duplicate implementation.
>
> Do not blindly merge all branches. Preserve branch protections, existing evidence, database safeguards and applicable approvals.
>
> Complete eligible integration work before opening another major development programme.
>
> 15. Database protection
>
> The founder’s approval of issue #20 permits preparation, reconciliation and local verification of the curriculum migrations.
>
> It does not authorise hosted Neon database changes.
>
> Keep unapproved migrations, backfills, seed changes and activation operations outside any deployment path that could execute them against shared databases.
>
> Use the dedicated approved migration process and obtain separate hosted database authorisation when ready.
>
> Database-related holds must not unnecessarily block unrelated, safely separable application improvements.
>
> 16. Permanent recording and enforcement
>
> Record this directive in:
>
> - The permanent founder decision register.
> - The repository’s persistent agent instructions, including CLAUDE.md where appropriate.
> - Repository governance and integration documentation.
> - The project management and dashboard operating instructions.
>
> Reconcile it with previous instructions and identify any superseded procedural restrictions.
>
> Do not weaken existing educational, technical, privacy or release safeguards.
>
> Ensure future development sessions inherit this directive automatically without the founder needing to repeat it.
>
> 17. Success standard
>
> The success of development must increasingly be measured by:
>
> - What exists in our authoritative application.
> - What has been appropriately verified.
> - What the founder can experience.
> - What children can genuinely learn.
> - What measurable value parents receive.
> - How close Wraggies is to a safe and commercially viable release.
>
> A completed branch, a passing test suite or a comprehensive document is not, by itself, a completed product.
>
> Our permanent objective is:
>
> One Wraggies application. One authoritative integration branch. One permanent preview. One coordinated development roadmap. One central project dashboard.
>
> Proceed with the current approved development programme under this permanent directive.

## The founder's follow-up on consolidation, the same day

> I agree with your revised consolidation approach.
>
> Since night-2-candidate already contains the work from PR #65, proceed towards one consolidated integration pull request rather than unnecessarily merging and deploying two separate candidates.
>
> 1. Complete the current work
>
> Finish the outstanding corrections, record the permanent founder directive and incorporate today’s approved founder decisions.
>
> Continue all eligible development without unnecessary interruptions or repeat approval requests.
>
> 2. Prepare one authoritative integration candidate
>
> Reconcile the latest combined candidate with integration.
>
> Confirm that it contains all applicable completed work from:
>
> - PR #65.
> - Educational Brain improvements.
> - LE1–LE9 and LEC1.
> - Knowledge transfer.
> - Planner and Sketchbook.
> - Calendar and Exam Centre.
> - Homework Helper.
> - Bilingual parent experience.
> - Other applicable approved development assignments.
>
> Identify any outstanding approved work that is not yet included. Do not silently abandon functionality or duplicate implementations.
>
> 3. Prepare the database approval request
>
> Before requesting approval to update the hosted preview database, provide:
>
> - The currently approved content version and proposed new content version.
> - Exactly which questions, teaching content, curriculum records or other data will be added, modified, retired or removed.
> - The reason for each material change.
> - Confirmation that historical answers, marks, learner progress and existing test accounts will be preserved.
> - Confirmation that previously answered questions cannot be silently reinterpreted or remarked.
> - Successful read-only preflight results against the actual hosted preview database.
> - Confirmation that no unapproved database migrations, schema changes, backfills or curriculum activation operations will execute.
> - A suitable backup and recovery procedure.
> - Any remaining risks or limitations.
>
> Keep the curriculum migrations under issue #20 separate. Approval for local rehearsal does not authorise their execution against hosted Neon.
>
> Do not change deploy/database-approval.json or bypass the database safety gate before I explicitly approve the exact proposed content version.
>
> 4. Verification and integration
>
> Complete all applicable automated checks, independent reviews and feature-switch safety checks.
>
> Distinguish clearly between:
>
> - Safe to integrate.
> - Safe to activate for controlled synthetic testing.
> - Ready for commercial release.
>
> Do not unnecessarily block safe integration because an inactive feature still requires educational or professional verification.
>
> Once the applicable requirements are satisfied and the specific hosted database update has been approved, proceed under our existing standing integration authorisations and branch protections.
>
> 5. Verify the permanent preview
>
> After integration, verify:
>
> - Successful deployment.
> - Correct hosted database content version.
> - Existing test family and learner records.
> - Parent and learner sign-in.
> - Website and native application connectivity.
> - Normal navigation to available functionality.
> - Preservation of existing educational safeguards.
> - Correct enabled and disabled feature behaviour.
>
> 6. Consolidate the repository and dashboard
>
> Reconcile superseded branches and pull requests without deleting historical evidence.
>
> Update the Wraggies Product Development dashboard, relevant issues and permanent decision register.
>
> Provide one consolidated handover showing what is integrated, what I can experience through the permanent preview, what remains disabled, and what genuinely requires further work or approval.
>
> Our immediate priority is to bring verified functionality into one authoritative application.
>
> Do not open another major development programme before completing the eligible consolidation work.
>
> Preserve all existing safety, privacy, educational, database and production-release safeguards. No additional expenditure or production release is authorised.
