# IPS4.3 — revised founder decision, 14 December 2026

**Supersedes the exposure-tracking proposal and IPS4.3a policy contract.** The founder approved normal illustrated reading, with normal marking and progress. No exposure-tracking database, permanent restriction, child exposure records, new API or learning-engine changes. The proposed IPS4.3b–d exposure milestones are cancelled. No migration had been created or applied. The obsolete unconnected policy contract, equivalence prototype and policy tests have been removed; previous audit remains available in commit d665c88ce8f4e6d1d4628147475e98597f23787f.

The ten approved illustrations are bundled and wired to 52 existing supported mobile tap questions using exact title, text, prompt and format. Five written questions remain in their existing separate renderer. Normal reading includes images without marking them as help. Existing no-hints challenges and formal assessment flows remain unchanged until an assessment-specific design is approved. Original illustrations, text, answer logic and XP are unchanged; no deployment.

Mobile development commit: 47762650194085753eb60db5af0b80c00be124f7. This branch carries the same implementation. The historic IPS4.2 upload manifest and IPS3 records are retained as provenance (their old runtime approval flags describe the retired policy and are not consulted by the app). The corrected individual assets, not the original archive, are the source of truth. The revised mobile tests cover exact source mapping, image hashes, 52 question associations, fallback, rendering order and no-hints gating. Device acceptance and CI remain separate.

## Historical audit (superseded, for traceability)

# IPS4.3a — backend evidence safeguard contract (development only)

Source snapshot: c2751d04f984a289753ea3e1b2220ce5cbc2338d. IPS4.2 pilot integrity passed; general CI was still running when checked.

## Findings from actual code

- mobile/LivePractice.js:400–435 tracks hints client-side and allows story presentation using noHints/help. This is not server authorization. src/lib/mobile-api.ts resolves a learner bearer token; the pinned tree does not contain the mobile practice answer/view route handlers, so the mobile API integration needs reconciliation with its actual source branch.
- src/practice/session.ts:89–127 stores questionId/authoredKey and variant data in a server plan. At 342–376 it supplies passage title/text from stored content. At 773–925 submitAnswer checks ownSession and index and computes independence using hint/example flags. The shown payload does not persist a canonical passage ID or art exposure. At 143–146 masteryAnswers counts **all** topic-practice attempts; the independence check only governs difficulty advancement. A new support reason alone will not protect parent mastery or readiness. src/exams/ready.ts:37–55 consumes cached mastery and :62 onward consumes test marks.
- src/learning/independence.ts centralizes support classification. src/learning/brain.ts:110–130 recognizes familiar question keys, not equivalent passages; src/learning/fractions-brain.ts reads hint/example columns. src/diagnosis/checkup.ts creates attempts and has separate evidence/history paths; review them before rollout even if current pilot language content does not enter fraction journeys.
- src/exams/practice-test.ts:530 onward marks tap and written tests separately from mastery. Exposed passage families must be excluded at test selection and rechecked at answer time, and readiness must distinguish supported from independent marks. Existing sessions must be considered.
- prisma/schema.prisma LearnerProfile and Attempt have no illustration exposure ledger. src/lib/child-data.ts owns scoped export and deletion; account deletion cascades for sole-guardian children via src/lib/account-deletion.ts. Add new records to export and cascade; do not collect names, raw text or device identifiers.
- IPS1 sharing-candidates S02 identifies The party / Die partytjie as near translations. The latter has four questions; 57 pilot + 4 equivalent = 61 question IDs. No artwork reuse is approved. This is not an exhaustive semantic equivalence review. Unknown reading IDs remain ineligible in the candidate policy rather than claimed fresh.

## Implemented now

Executable policy contract in reading-policy.cjs, real pilot registry/alias builder and node:test cases. The policy denies all current assets because runtimeApproved is false. Test-only fixtures exercise hypothetical enabled assets. Context is trusted-server-only, exact passage/question/text/asset fingerprints required, commit-before-display interface, failure closed, no exposure expiry, child-scoped history, no retroactive erasure. Existing app code is not importing this module. It is not a real database adapter or endpoint.

## Required implementation before enabling artwork

1. Reconcile server route branch and seed/import identity. Add canonical source path/key/language, authored question IDs and exact content/question-set hashes to server-owned plan items including written questions; fail closed for old/missing identities. Review all known equivalent/adapted passages and exact text duplicates across full bank, not only pilot catalogue. Stable family IDs across content versions; do not expose when mapping incomplete.
2. Introduce child-scoped durable exposure row (learnerProfileId FK cascade, stable family, firstExposedAt, policy version, source and asset/question-set fingerprints); unique child/family, immutable first timestamp and idempotent insert. Use a real transaction and server-assigned timestamp; authorize only current owned supported-reading session. No client flag or public image path grants authorization. Race between exposure and answer must be serialized per child/family; recheck eligibility inside answer transaction, not before it. Retain immutable answer-level support provenance; no rewriting old evidence. Include export and deletion tests.
3. Add explicit illustration support to central independence rule and answer records; exclude affected answers from independent topic mastery, diagnosis, retention, transfer, readiness and practice-test evidence, with fresh passages or insufficient evidence. Preserve normal marking, explanation, XP and help. Do not change existing hint semantics or silently alter historical mastery. Audit parent report consumers. Unknown identity/history must never imply independent reading evidence in a session governed by this policy.
4. DB integration tests: cross-family/child/device isolation, exposure persists across sessions and language, concurrent answer/exposure, retry/rollback, stale asset or question, failed database, export/delete, no retroactive downgrade, ordinary feedback/XP, independent selection and old session guard. Full app CI and actual device review.
5. Only after those pass, separately authorize UI binding and runtime-approved assets; no child-facing changes now.

Decision: keep this commit limited to the first executable safety contract, rather than ship a partial database migration or change live mastery without consumer coverage. No new APIs, costs, schema or runtime imports. Automated policy tests are added to the existing IPS4 workflow; CI results are separate from implementation.

