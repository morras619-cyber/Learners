# Pizza Shop V2 — PS1 technical intake and audit

16 December 2026. **Partial PS1: independent source/engine audit passed; import and full browser/device verification outstanding.** Founder supplied Wraggies-V2.zip and Wraggies-Offline.zip. Development only. No production activation or CAPS certification.

## Integrity and reproducibility

- Full original ZIP SHA256: dfdc7fa6da55dcc17bbc1751cc67cf162a4b136bf573df614d00a58b4f733e5c. Offline ZIP SHA256: 659abbf7246a7290638bc76ff6f61df384df570340136ffaca95d0d82503655b.
- Both archives pass ZIP CRC checks. Offline HTML and source ZIP HTML match byte-for-byte; independently running node build.cjs reproduced SHA256 9d251d3d0daf67117f54d32966a1bd3ca9acc7461afdb65736f35c68b545e24c.
- Prepared compact intake archive (55 files, 5,297,202 bytes), SHA256 5609eb673bacd51afbb514575dd26986416de4b5f24eb1785cccb2da766dd958. Removes vendored node_modules and redundant PNG source artwork only; retains runtime WebP, fonts/licences, original code/configs/tests, documentation and exact HTML. Retain full original separately. Intake archive not yet uploaded to GitHub.

## Independent checks

npm test passed: 140,000 base generated orders, 1,120 simulated days, 3,640 settled orders; additional progression suite 28,000 generated tickets, 1,400 served orders across seven grades, four terms each. Checks include deterministic arithmetic, integer cents, fractions, bounded generator constraints, duplicate settlement, adaptive progression and practice recovery. These are simulations, not child or teacher evidence. Browser direct navigation blocked by sandbox policy; in-memory Chromium smoke at 390x844 loaded embedded HTML, switched to Afrikaans and performed first rolling action with zero page errors. In-memory storage shim; not a persistence or full browser/device test. No full browser test claimed.

## Architecture and remaining issues

V2 implements interactive cooking, slicing, packing, whole/slice/multiple orders, cash register, tender/change, discounts, inventory, simplified cash-balance exercises, tutorial and adaptive chef levels. All 28 editable profiles marked UNVERIFIED_DEMO. Grade/term controls and browser-local save keys currently shared by profile, not authenticated child. Ratios rejected by validator; do not claim full Grade 7 EMS or ratio coverage. Price calculations exact cents, no fractional-cent rounding. Local stars (including half-star penalty for worked help after tutorial), decor purchases and level changes are local gameplay only, not approved Wraggies XP/mastery. Need reconcile reward scheme, keep helpful assistance free and separate independent post-game assessments. Event log is capped, sequential local observations, provisional DEMO skill IDs, not trusted evidence. Confirm live visual prompts, ticks, explanations and guided interactions count as assisted when applicable; don't infer misconception from single mistake.

## Integration plan

- Preserve original baseline and source; place compact intake ZIP at mobile/assets/games/pizza-shop/Wraggies-Pizza-Shop-V2-integration.zip for extraction after integrity verification. Existing connector accepts text/base64 strings, not container archive uploads; actual asset import pending.
- PS2: authoritative CAPS/KABV/ATP audit by grade/term/skill, notation, bounds, money, teacher review, unresolved sources flagged. Current profile configs are demonstration only. Use existing topic maps and generators; no automatic grade claims.
- PS3/4: preview-only isolated WebView candidate using self-contained local HTML; current mobile/package.json has no react-native-webview. Verify Expo SDK compatible pinned dependency and lock, offline bundling, OS-specific local assets, restricted navigation/network, background/pause/resume, device tests. No use of temporary Astra site. Preserve dashboard/Practice Centre. Demo explicitly labelled; no production exposure of unverified curriculum.
- PS5: connect trusted profile grade/language/approved term and versioned per-child save isolation; no learner nickname/token/raw private details inside game. Disable arbitrary grade switching for connected learners. Validate bridge schemas and state transitions, reject unexpected messages and avoid granting stars from WebView scores.
- PS6/7/8: separately approved evidence adapter, idempotent server-side reward authority, independent post-game assessment and Living Companion integration; no assisted game completion as mastery, no speed penalties, no automatic XP/stars or schema changes.
- PS9: actual physical iPhone/Android, all grade/term profile tests, accessibility, offline and family isolation, performance, QA and founder approval. No application code or database changed in this audit.

## Repository intake update — 16 December 2026

Founder upload verified at commit `9af7638a54844205fa9f6ba848e8d2f8651a9620`. The uploaded 5,297,202-byte archive has Git blob ID `cfef875b134f919061e994b55126722d53dfc524`, identical to the independently calculated Git blob ID of the audited local archive (SHA-256 above). The archive is now preserved in GitHub. Direct expansion through the GitHub connector failed with a connection error; individual expanded files were not committed. Instead, `scripts/extract-pizza-v2.py` safely extracts the exact verified archive into a new isolated workspace on demand. Locally tested all 55 files (6,435,112 uncompressed bytes), CRC and SHA-256, refusal to overwrite an existing destination, and refusal of the wrong ZIP. Re-ran npm test in the extracted workspace: 140,000 baseline orders plus 28,000 progression orders passed. No native lint changes or mobile routing changes. Use the original archive as immutable baseline and work on separate extracted source. Full browser/device testing, CAPS validation and actual integration remain outstanding.
