# RG2C — Final registry verification and classification freeze

Baseline: `760ea02e0a0f8234330002ce747dcea09f4acff1` (RG2B final consistency addendum included). Freeze version: **RG2C-v1**.

## Executed independent checks

All 38 banks were fetched at the pinned commit. Independent JavaScript SHA-256 was checked against the standard abc test vector. The full original passage and ordered question-object fingerprints were recomputed using the original compact JSON contract. Results:

| Subject | Banks | Passages and passage hashes | Linked questions | Question-set hashes |
| ------- | ----: | --------------------------: | ---------------: | ------------------: |
| enghl   |     9 |                         252 |             1051 |                 252 |
| engfal  |     9 |                         194 |              860 |                 194 |
| afrhl   |     9 |                         261 |             1226 |                 261 |
| afrfal  |    11 |                         140 |              730 |                 140 |
| Total   |    38 |                         847 |             3867 |                 847 |

No errors: exact source identity coverage, source blob SHA, question resolution and linkage, global unique passage IDs and unique question IDs, all records genre-reviewed with runtimeEligible false. All 31 illustration associations match source fingerprints and registry filenames (not visual suitability or image bytes). Ten mixed records have valid ordered label or paragraph-range components. All 37 primary genre counts reconcile with summary.json.

The initial combined fetch exceeded a connector request limit; checks were rerun in smaller batches and all four subjects completed successfully. No source, marking, artwork, registry classifications or live app files modified.

## Freeze policy

RG2C-freeze.json pins the classification digest for every subject. The frozen fields are passage ID, genre, subtype and mixed components. Preserve the existing primary and subtype vocabulary; do not silently rename, reclassify or add genres. Any necessary correction must be documented, approved, reverified and assigned a new freeze version. Existing content flags remain explicitly open, not fixed by the freeze. A change in source/question text or linkage must be separately reviewed and have its fingerprints reconciled through the original verifier; it must not silently change classifications.

## Repository reproducibility

Run `node docs/mobile/reading-genre-audit/rg2/verify-freeze.cjs` from the repository. This invokes the original verify.cjs, then checks the classification digests, totals, component boundaries and runtime eligibility. The independent connector-side checks above are completed; the actual Node command must be confirmed via the repository workflow or a local checkout. A workflow has been prepared for this purpose; the run conclusion is not asserted in this document.

## RG3 gate

RG3 may proceed to visual specification only after the repository verifier is green. RG3 must assess per-question answer leakage, source-faithful layouts, image associations and visual appropriateness. Seven known content/delivery flags in summary.json need separate investigation before affected material can be approved. No blanket visual or runtime approval, no deployment.
