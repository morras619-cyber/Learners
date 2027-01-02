# PS2C.3 — Offline adaptive difficulty

Source commit 03d488ac2766874db2f8a34f42ec23e56abe0fe2. Candidate selection layer only, no playable-game integration. Prior PS2C.2 isolated CI passed.

## Behaviour

- Explicitly supplied, pre-scoped candidate pool only. Grade/term is checked; no eligibility expansion or approval. Production must use a verified shared CRA policy provider, not trust arbitrary client pools.
- Separate state per objective and activity; no automatic transfer of skill evidence. Up to three difficulty tiers based on distinct form-specific complexity scores (denominator relationships, regrouping, quantity, decimal operations etc.). Relative heuristics are design choices, not validated pedagogical thresholds or official CAPS limits.
- Start at lowest available tier. Three consecutive independent first-attempt successes at the current tier raise it one step. Two independent first-attempt mistakes on distinct questions lower one step. Lower tier is not a punishment and carries no reward loss. Assistance breaks the promotion streak; no wrong evidence after help; repeated errors on one question count once. Skip never raises difficulty. No time or order-completion input. No mastery or reward output.
- Least-served activity, then least-served objective within activity. Avoid identical or reversed commutative operands across mapped objectives within a session; no repeats at lower tier merely to fill space. If target tier depleted, use eligible lower tier or stop; never escalate on exhaustion. Cross-session history/persistence not implemented.
- Public question view strips answer, diagnostic candidate and direct answerLabel metadata; visual operands can naturally reveal quantities. Offline-only grading closure is not a security boundary or an assessment API. Malformed answers rejected; retries without exposing solution, help request signal only. Actual hint design, correct-answer display, visual renderer and UI integration remain open.

## Verification

100 synthetic sessions executed during construction, exercising promotion, assistance, retries and lowering. Node tests additionally exercise actual generated pools over 25 supported grade/term snapshots (24 other-grade profiles plus Grade 6 Term 2), five seeds each. Grade 6 other terms have not been implemented; do not claim 28 live profiles. CI pending.

## Remaining

PS2C.4: contextual question presentation, distractors, hints and exact display/answer validation; shared CRA numerical policy integration, bilingual educational QA, connected learner eligibility, no repetition across sessions, post-game independent assessment. No DB, reward, production, original game archive or mobile gameplay changes.
