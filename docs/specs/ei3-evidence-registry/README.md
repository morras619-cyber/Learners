# EI3.3.3B — Educational review and evidence registry

Frozen predecessor: e56681832fac4d879c0283dbc03aefe4f2c72f37. All 120 exact items receive a structured technical desk review: mathematical opportunity, alternative strategies, language risks, case-specific notes and proposed evidence dimensions. This is not independent educator review. No approval is present.

## Technical blockers
24 visual items: actual screen rendering and accessible alternatives have not been validated.
24 constructed-response items: no draft marker for equivalent fractions or comparison symbols.
24 contextual pairs: symbolic vs verbal representations differ, so the current evidence architecture cannot accept them as a wording-only contrast.
48 other pairs: visual/constructed dependency, plus a future explicit adapter required. No pair is approved.
No transfer approval is currently permitted; familiar contexts do not establish novel transfer. No automatic misconception mappings.
All numeric variants within the same existing reasoning-family remain grouped. Desk-review dimension proposals are conservative ceilings for this draft, not validated truths.

## Offline registry design
Source-controlled trust manifest is empty. Signed records bind version, item ID, exact fingerprint, language, decision, proposed dimensions and review references/notes using domain-separated canonical JSON and Ed25519 verification. Authorisation manifest lists vetted educator identities, language scope, public key and authorisation reference; unknown identities, invalid signatures, duplicated keys/decisions, mismatches, stale fingerprints, out-of-scope dimensions and technical blockers fail closed. Reject decisions do not emit evidence. The stored registry returns no evidence. The only positive-path tests use ephemeral fixture keys and are not real approvals.

The trust file itself must be protected by founder-approved changes and independent identity/key vetting before any real use. The offline validator authenticates possession of a trusted private key, not the truth of professional credentials, file existence, independent judgement or the accuracy of the review. Evidence references are format-checked only; human verification of referenced evidence and curriculum scope is required. Key revocation, review supersession, verified evidence-file existence, immutable audit history, deployment role enforcement and secure approval administration are future prerequisites. No private key belongs in GitHub. No live route, client, database, application or deployment consumes this registry. The function accepting explicit fixture trust is strictly offline; never accept trust or approvals from a request.

## Review packet
Workflow exports exact question fingerprints, draft items, technical desk reviews, 72 proposed pairs and educator-review CSV. Educators must independently adjudicate each question and alternative solution, verify language and CAPS scope, assess visual and constructed dependencies, and record decision and evidence. A worksheet is not a signature or approval. Approvals remain empty until qualified educators are identified, vetted and securely enrolled. EI3.3.4 can be prototyped only with labelled fixtures; actual teaching selection remains blocked. No independent learner validation or accuracy improvement claimed.
