# IPS5 cross-grade naming and illustration consistency audit

Date: 2026-12-14. Audited development commit `47e56bc46c23ac97d0f7c9086d4b7fcc10e9697d`; pre-review comparison commit `01eb4a8834af833cf1c4f0c50becf606cc611dda`. Audit only: no source content, art, approval state, or application code changed.

## Verdict

Core reading data and current illustration fingerprints pass. **The full cross-grade audit is not clean**: 28 written-question records in Grades 6–7 retain previous names; the historical review snapshot differs from the live registry; and the mobile illustration test has a fixed registry count that will fail after another batch is imported. Do not treat this as approval to publish a batch.

## Core banks

Compared all 28 banks against pre-review data using passage-scoped name-token differences and independent reconstruction of linked questions. Verified unchanged keys, question IDs, passage references, format, objective, answer fields, unrelated question content, and no introduced duplicate option text. Zero detected core inconsistencies or dangling passage references. This is structural/name consistency, not a semantic curriculum or marking audit.

| Grade | Passages | Core questions | Linked core questions | Net changed passages | Net changed questions |
| ----- | -------: | -------------: | --------------------: | -------------------: | --------------------: |
| 1     |       85 |           3037 |                   363 |                   13 |                    45 |
| 2     |      128 |           3192 |                   634 |                   19 |                    82 |
| 3     |      109 |           3586 |                   582 |                   26 |                   100 |
| 4     |      128 |           1056 |                   502 |                   19 |                    61 |
| 5     |      116 |           1056 |                   500 |                   11 |                    34 |
| 6     |      116 |           1048 |                   508 |                   15 |                    54 |
| 7     |      144 |           1030 |                   517 |                   15 |                    50 |
| Total |      826 |          14005 |                  3606 |                  118 |                   426 |

Net counts compare final data to pre-review baseline; intermediate renames that were reversed are not counted twice.

## Written question banks — required correction

Ten existing Grade 4–7 written-language banks checked: 21 additional passages, 363 questions, 261 passage-linked questions (240 refer to core passages and 21 to own written-bank passages). No unresolved reference after resolving both banks. Grade 4 and 5 have only AFRFAL written files at the checked conventional paths; no name changes to their separate summary sources. All written files were untouched by the preceding name pass (comparison lists no written-bank changes). That caused stale references in 28 Grade 6–7 written questions, including prompts, model answers and marking points in both languages.

| Grade | AFRHL | ENGHL | ENGFAL | AFRFAL | Total |
| ----- | ----: | ----: | -----: | -----: | ----: |
| 6     |     5 |     0 |      7 |      1 |    13 |
| 7     |     6 |     0 |      3 |      6 |    15 |
| Total |    11 |     0 |     10 |      7 |    28 |

Affected IDs (name-only corrections should use the corresponding passage mapping):

- AFRHL G6: T1-02-02-W1/W2 (Nomsa → Marli); T2-02-02-W1/W2 (Amahle → Anke); T3-02-05-W1 (Tumi → Aaliyah).
- ENGFAL G6: T1-02-02-W1/W2 (Tumi → Emily); T2-02-02-W1/W2 (Sello → Ethan); T3-02-05-W1/W2 (Neo → Jack); T4-02-02-W1 (Lerato → Sophie).
- AFRFAL G6: T1-02-02-W1 (Sarah → Emma).
- AFRHL G7: T1-02-01-W1/W2/W3 (Karabo → Anke); T2-02-03-W1 (Lindi → Marli); T3-02-04-W1/W2 (Jabu → Stefan).
- ENGFAL G7: T2-02-03-W1/W2 (Karabo → Emily, Kgosi → Oliver); T3-02-01-W2 (Thabo → Ethan, Nandi → Chloe).
- AFRFAL G7: T1-02-01-W1/W2/W3 (Kevin → Arjun); T1-02-02-W2 (Nadia → Emma); T3-02-01-W1/W2 (Ruan → Jamie).

## Illustration integrity

- Live registry: 10/10 exact title and text matches; 10/10 recomputed passage SHA-256 matches; 52/52 supported linked question snapshots match; 10/10 fetched WebP bytes independently hashed against registry, exact byte lengths, RIFF/WEBP headers, 150 KiB limit and static require paths verified.
- Legacy storyReview.json: all nine texts match; five question records absent compared with live registry (The bike: 3; Die koek vir Oupa: 1; Die nuwe tekkies: 1); Two Seeds absent entirely. No conflicting prompt/format in overlapping records. Live registry is current; confirm intended purpose of review snapshot before regenerating it or declaring it historical.
- P2-01: 10/10 passage and 10/10 complete linked question-set hashes recomputed using importer serialization; all 53 supported question summaries and linked counts match. Approval template hashes agree for all ten. Template records two visual approvals (Die rooi bal and Zoë se ballon) and eight pending; this does not establish that an approved ZIP or new image files are present. No new art imported or visually approved here. The stored whole-bank blob SHA is historical and differs from the current bank SHA; individual hashes are intact and are the importer's actual guards. Do not overwrite historical provenance just to make it match.
- Next-batch blocker: mobile/tests/storyIllustrations.test.cjs line 20 asserts unique filename count equals 10, while importer adds entries and workflow runs npm test. With a successful nonempty import the test will fail even when all filenames are unique. Replace hard-coded 10 with registry.length (retain minimum baseline coverage separately), then run importer and mobile tests. This is a static code finding; workflow not executed.

## Revised Home Language diversity guidance

Verified the following names occur in actual passage titles/text at the audited commit. Examples, not a demographic classification or exhaustive count. All 14 Home Language banks contain at least two distinct African-language names and an example of a name shared with Coloured communities. Names overlap across communities and cannot establish racial identity. The Afrikaans-language majority target is an editorial objective, not a machine-verifiable race quota; no exact majority percentage certified. Grade 6 AFRHL is particularly thin in ordinary contemporary fiction: Lerato is in a play and Naledi in a legend; Kagiso is in a news report. Consider retaining another African-language protagonist in a contemporary story if desired, without weakening the Afrikaans-language emphasis. Grade 2 AFRHL Ali is in a story and Aisha in a class roster.

| Grade | AFRHL African-language examples | AFRHL shared-community example | ENGHL African-language examples | ENGHL shared-community example |
| ----- | ------------------------------- | ------------------------------ | ------------------------------- | ------------------------------ |
| 1     | Sipho, Lebo, Thandi             | Riyaad, Ayesha                 | Sipho, Thabo, Lerato            | Ayesha                         |
| 2     | Thabo, Lindi, Zola              | Ali, Aisha                     | Zinhle, Lindiwe, Tumi           | Ayesha, Fatima                 |
| 3     | Naledi, Tumelo, Bongani         | Ricardo                        | Nandi, Thabo, Lerato            | Aaliyah                        |
| 4     | Thabo, Naledi, Karabo           | Amira Adams                    | Sipho, Kagiso, Amahle           | Aaliyah                        |
| 5     | Zinhle, Nandi, Kabelo           | Aisha                          | Tumelo, Lesedi, Bongani         | Riyaad                         |
| 6     | Lerato, Naledi, Kagiso          | Aaliyah                        | Lerato, Thabo, Zinhle           | Riaan, Jamie                   |
| 7     | Thabo, Pule, Neo                | Aaliyah                        | Sipho, Ayanda, Thembi           | Aaliyah                        |

## Next steps

1. Correct the 28 written records, validate scoped replacements across prompts/models/marking points, and rerun cross-bank comparisons.
2. Remove the fixed filename-count assertion and run the mobile and importer test suites; keep all approved art and source fingerprints unchanged.
3. Clarify the legacy review snapshot's intended role and sync it if it is intended to be exhaustive.
4. Complete the remaining eight visual approvals according to the stored approval template, check actual approved image bytes and import via the normal fail-closed workflow. No new batch publication until checks pass.

Limitations: remote source/byte checks, not a local checkout or full application/browser/Expo run; no visual inspection of images during this audit. No paid model APIs, no generation, no production deployment.
