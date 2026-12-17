# EI2 — verified frozen failure analysis

Workflow 49937245191, analysis commit 156117572c492c3f4a2888bbb312db921ae5900e. Original EI1 SHA-256 f2a480a919a55f978e126b9afff049e9f0f8d070da8458a541e7afd508132ad8. Replayed 1280 sessions and 6198 responses; routes, marks, final findings and teaching selection reconciled. No engine changes. English-only synthetic development data, not independent or real-child validation.

## Missed held beliefs

- belief-not-expressed-as-wrong: 12
- expressed-but-no-matching-code: 15
- fewer-than-two-matched-forms: 59
- insufficient-matched-count: 28
- no-coded-opportunity: 22
- sensitive-correct-veto: 3

Primary categories are a descriptive ordered partition, not causal effects. Overlapping evidence limitations: {"noOpportunity":22,"noObservableWrongBelief":13,"noMatchedHit":49,"fewerThanTwoForms":108,"insufficientHitCount":136,"contradictorySensitiveCorrect":16,"competingWrongCode":8,"budgetReached":92,"stoppedForUncertainty":9,"supportStillSuggested":136}. Support remained suggested in 136/139 missed cases. All five false named findings involved guessed responses; three comparison and two equivalence. Three comparison cases used multiple-choice only; both equivalence cases included typed evidence. A typed answer alone therefore does not rule out guessing.

## Support and teaching

404 skill findings without the narrow academic need; 49 missed academic needs. The latter includes 22 skills classified as understands in the profile but counted as needs because of the memoriser flag. The 208 selected teaching skills without academic need included 19 with another flagged academic need and 189 sessions without any academic need. These measures concern skill selection, not lesson efficacy. Nonacademic difficulty can justify appropriate assistance. Reason tags overlap, and are simulation assumptions, never available to the engine.

## EI3 design priorities

1. Preserve preliminary support immediately; do not issue a named finding on a single error. Separate immediate help from the diagnostic stopping decision, and allow a short targeted follow-up before selecting a specific lesson.
2. Prefer question forms with distinct predicted outcomes for competing hypotheses, including a contrasting question that a mistaken rule would answer correctly or incorrectly in a different way. Audit why generated questions lack unique coded predictions; do not force ambiguous answers into one code.
3. Distinguish uncertainty, slips, notation, reading and guessing from mathematical misconceptions through evidence-seeking probes, not simulated truth labels. Use typed and selected answers with their respective limitations. Keep unresolved causes explicit.
4. Compare alternative policies using the same fixed population and seeds, report precision/recall, support sensitivity/specificity, teaching selection and question burden separately. Preserve EI1 and EI2; no lowering of evidence standards merely to improve recall. A separate fresh blind set and real learners are still required.

Full machine-readable summary and case traces are retained in the workflow artifact. No database, curriculum, app UI or production changes.
