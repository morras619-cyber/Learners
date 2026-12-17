# M3.2 initial API boundary

Preview/development only; production returns 404. GET /api/mobile/v1/profile accepts an existing valid learner session as a bearer credential, delegates expiry and revocation to findLearnerSession, and returns only selected profile fields. No new session issuance, parent login, mobile credential storage, or database changes are included. Never manually copy real child session tokens into Expo or logs.

Next: review device-link flow and token format, implement secure native credential acquisition and storage, test cross-family isolation and revocation against a dedicated preview database, then add curriculum and practice contracts with answer-key redaction. Reconcile Claude's latest branch before shared backend deployment. No production enablement without explicit approval.
