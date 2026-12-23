# BMR7 — permanent content and presentation synchronisation

Founder directed BMR7 on 15 December 2026. Stage 7.1–7.2 implementation started; do not mark the milestone complete until all gates pass. Canonical standards charter and deployment safety requirements apply. No production release, database write, reset, content status change or whole-branch merge is authorised.

## Authority and ownership (BMR7.1)

- The reviewed integration branch is the authoritative deployable backend, curriculum, question banks, IDs, marking lock, migrations and server learning evidence. Claude may propose changes on its working branch; only separately reviewed and founder-approved changes flow to integration. Published marking changes require replacement IDs and supersession under existing policy. Main is the separately approved release branch.
- The mobile development branch owns native layout, approved art and renderers. Its question banks and RG2C freeze are historical review snapshots, not a competing source for actual learner content. Actual practice always reads server payloads. Do not import the mobile banks to the hosted database. Do not wholesale replace frozen banks, classification digests or independently reviewed backend content.
- Any intentional curriculum update is reviewed against canonical integration, then affected passage/question/illustration associations and approved snapshot variants are reviewed and reconciled explicitly. No general fuzzy matching or guessed genre; no copy of live answer keys into mobile runtime. Stale/unreviewed content falls back to source-faithful rendering. Authoritative content approval fingerprint and hosted read-only preflight remain separate gates.
- Record the backend and mobile commit pair tested. A pass only applies to that pair; recheck before approval if either moves. Report changed IDs, source wording, marking, held items, asset associations and test evidence. Never change published marking just to satisfy parity.

## First audit

Backend baseline deafa91c026452cda92fc3e7401ca303fd82411a; mobile baseline 02df7761e1aa91719ddf3275e3a21fe3dd76c5e1. 74 backend files under data/questions (including marking lock), 73 mobile snapshots; 56 identical; 17 shared files differ (three known language reconciliations, 14 historical non-language differences). Backend-only lock is intentional. Exact historical pairs are recorded in the adjacent ledger as containment, not approval of all older differences. Never copy those 17 mobile snapshots over the backend. Review the 14 other differences with backend owner separately. New/changed/missing file divergences fail; resolved pairs require removal of stale exception after review. A new ledger exception is not automatic approval and must be explicitly justified, independently reviewed and founder-approved.

## Permanent compatibility job (BMR7.2/7.3)

Install the same read-only GitHub Actions workflow on mobile and integration. On relevant pushes and PRs, checkout the event commit and current counterpart, record exact SHA pair, run guard unit tests, compare question-bank blob hashes against the exact-pair ledger, verify RG2C frozen classifications, run all mobile tests and backend marking lock, then replay BMR6 against actual current seeded question content in disposable localhost PostgreSQL. No hosted secrets, no deployment, no real family records. This checks more than Git equality: actual importer/projection and renderer eligibility, exact registered text, representative authenticated API round trips and replay safety. Written/held items retain existing routes. BMR6 pinned historical workflow retained for reproducibility.

The GitHub workflow is an automated detection gate, not yet a mandatory branch protection or Vercel deployment gate. Configure required status and review/approval procedure separately (BMR7.5). No change to branch protection or deploy settings here. A push check cannot retroactively prevent a deployment; integration content changes still need review, exact preview preflight and explicit content approval before merge/deploy. Recheck both current heads before accepting any report.

## Remaining work

- BMR7.4: root mobile branch CI failed at formatting (57 historical warnings plus BMR7 additions). Correct formatting in a separate reviewed change with byte/semantic protections, not by weakening CI or regenerating frozen content. Check whether backend root/mobile CI ownership needs separate scoped checks; do not ignore failures. Mobile validation, reading presentation and BMR6 passed before BMR7.
- BMR7.5: verify workflows on both branches, positive and negative guard tests, intentional-change process and required status controls; record actual device checklist gaps, confirm no hosted data changes, review canonical source governance and exact exceptions with founder/backend owner. Do not claim all synchronisation issues resolved yet. BMR7 does not expand genre scope or change the teaching engine.

## Note, 23 December 2026: cross-branch job retired (FD-0075)

Founder decision FD-0075 retired the cross-branch compatibility job: web and phone app now live in one tree, and the legacy `learners-mobile-development` branch lacks the approved Life Skills safety corrections. `bmr7-content-compatibility.yml` is kept, manual-only, for reproducing historical runs; this plan, the guard, its tests and the divergence ledger are kept unchanged for audit. The BMR6/BMR7 requirements above now run on one pinned commit in `oneapp-content-compatibility.yml`, including an actual web and phone content-consumption test. Coverage map: [One App content compatibility](../oneapp-content-compatibility.md).
