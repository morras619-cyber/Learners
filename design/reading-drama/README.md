# R2.3 — Drama artwork integration

Founder-approved R2.2 production package, 14 December 2026. R2.3 asset integration completed and independently verified. R3 is not started.

The unchanged `Learners-R2.2-drama-assets.zip` was uploaded to this directory on `learners-mobile-development`. The successful temporary import workflow checked the archive SHA-256 and verifies all nine runtime files against the independently recorded size, SHA-256 and Git blob SHA in manifest.json. It also checks the original and extracted master PNGs against the archived manifest. It creates only the nine verified WebPs in mobile/assets/reading-drama/ and refuses to overwrite different files. The archive remains here as the original/master reference outside the app bundle. The workflow pushes a normal fast-forward commit on this branch only; no force push.

We use mobile/assets/reading-drama/ instead of the initially proposed mobile/assets/reading/drama/ because the existing readingAssets.test.cjs requires the original reading folder to have exactly its nine approved entries. Do not weaken that safeguard.

The runtime set totals 363,940 bytes. All images were locally decoded and their dimensions, alpha and SHA-256 checked against the R2.2 manifest. No app source, data, marking, backend, database, existing artwork or preview configuration is changed here. No asset is referenced by the app until R3 is separately authorized. Keep headings as live bilingual text; use neutral artwork only and no answer cues. See the archive README for asset placement guidance and R1 report on learners-r1-reading-inventory for genre review limitations.

Verification: import workflow run 49324863392 succeeded; runtime commit bf3ff36dc37c83f6834cc7c0dbafc283a87838a3. All nine committed Git blob hashes and byte counts independently matched manifest.json. The temporary write-enabled import workflow is removed in this documentation checkpoint. Full repository CI and native visual verification remain separate and are not claimed here.
