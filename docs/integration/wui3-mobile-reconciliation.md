# WUI3: mobile reconciliation on `wraggies-unified-candidate`

Founder approval: 17 December 2026 ("proceed immediately with repository consolidation …
continue using integration as the authoritative question-bank source"). Progress is recorded in
GitHub issue #2.

## Step 1: merge `learners-mobile-development`

Merged with `--no-ff`. The mobile branch itself is unchanged.

| Area                                                | Result                                                                                                                                                                                                                                                                                                              |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data/questions`                                    | Identical to `integration` (conflicts in `afrfal/grade7.json`, `afrfal/grade7-written.json` and `afrhl/grade6-written.json` resolved to integration's records, per the ChatGPT decision on AFRFAL-G7-T1-02-01 Q2 and Q3).                                                                                           |
| `docs/product-strategy/11-development-roadmap.md`   | Both sides kept: the Learning Theatre section and the 16 December strategic priorities.                                                                                                                                                                                                                             |
| `.github/workflows/bmr7-content-compatibility.yml`  | Mobile side kept (exact mobile dependency install). No secrets.                                                                                                                                                                                                                                                     |
| `CLAUDE.md`                                         | Mobile's founder-priority sections (16 December) merged automatically.                                                                                                                                                                                                                                              |
| `data/curriculum/pizza-shop-*.json`                 | Kept. Marked `DRAFT_TRACEABILITY_ONLY`, `releaseAllowed: false`. The seed does not read them (it reads only `data/questions/*/gradeN.json` and the listed topic maps); only `mobile/tests/pizza-*.test.cjs` use them. They do change the content fingerprint, which only means the next local seed re-imports once. |
| Mobile app, `review/mtl5a`, `scripts/pizza-preview` | Byte-exact copies of the mobile branch. Added to `.prettierignore` (and `review/**` to the root ESLint ignore, as `mobile/**` already was), because mobile tests freeze source text and file hashes.                                                                                                                |

### New workflows from the mobile branch

`bmr6-connected-reading`, `diary-d4-format`, `illustration-import`, `mobile-reading-presentation`,
`pizza-curriculum-validation` and `reading-genre-registry` run only on pushes to
`learners-mobile-development` (some also by hand). None uses secrets or a hosted database.
`workflow-safety.test.ts` passes with them. On the candidate only `CI` runs.

### Mobile tests (`node --test mobile/tests/*.test.cjs`)

243 of 247 pass on the mobile branch as it is in this container. The 4 failures are the ESLint
configuration tests, which need `mobile/node_modules` (not installed here). On the candidate,
240 pass. The 3 extra failures come from one cause:

The mobile app carries reviewed snapshots of reading passages and only uses its new drama,
story and newspaper layouts when the bank's text matches the snapshot exactly. Otherwise
the item "stays in the old renderer". Integration corrected 7 Afrikaans FAL Grade 7 passages
after the snapshots were taken:

- drama: `AFRFAL-G7-CORE-T3-RADIO-AF`, `AFRFAL-G7-CORE-T3-TONEEL-AF`
- story: `AFRFAL-G7-CORE-T1-ROMAN-AF`, `AFRFAL-G7-CORE-T1-VERHAAL2-AF`,
  `AFRFAL-G7-CORE-T2-ROMAN-AF`, `AFRFAL-G7-CORE-T3-VOLKSVERHAAL-AF`
- newspaper: `AFRFAL-G7-WRITTEN-OPSOM-HOUER-AF`

Children see integration's corrected text, in the plain reading layout. No outdated text is
shown. Refreshing the snapshots and frozen registries for these 7 items changes reviewed mobile
artefacts, so it is left to the mobile owner (Astra). Until then those 3 mobile tests stay red.
They are not part of the root `CI` workflow.

## Step 2: merge `wraggies-v3-mobile`

Clean merge (Cape Home dashboard, animated sunbird, compact Practice Centre, Maths practice desk
with private chalkboard). It changes only `mobile/`, `docs/mobile/integration/25-maths-practice-desk.md`
and `.github/workflows/mobile-preview.yml`, whose push trigger is now `wraggies-v3-mobile` only (it
uses the Expo token, so it never runs on the candidate). `data/questions` is still identical to
integration. Mobile tests: 259 of 266 pass. The 7 failures are the same as after step 1 (4 need
`mobile/node_modules`, 3 are the snapshot refresh above). No new failures.

## Assets (WUI1 audit section 4)

Compared with integration, the candidate adds 175 files under `mobile/assets` and `design/` and
removes none. 10 files keep their names but have new content:
`mobile/assets/mascots/optimised/{elephant,fox,giraffe,lion,owl,panda,penguin,rabbit,rhino,zebra}-neutral.webp`.
V3 replaced them on purpose (commit 54f4d99, "full-resolution forward-facing companions with
blinking and breathing on Home"). Integration's versions stay in git history. The new files are
about 3 times larger (lion: 157 KB to 516 KB; about 3.4 MB more in the app bundle for all 10).
That is a one-off app download, not data used on every screen. It is flagged for the mobile-data
concern, not changed. The web mascot (`Buddy.tsx`) is untouched. Rewards stay XP-only and
cosmetic.

## BMR7 content compatibility on the candidate

The BMR7 checks compare integration's question bank with the mobile branch's copy. On the
candidate there is only one copy, so they were run with the candidate as both sides:

- `check-content.test.cjs` (drift guard): 6 of 6 pass.
- `check-content.cjs` (divergence ledger): every listed exception is reported as "resolved
  historical pair; remove stale exception after review". This is the intended result of
  unification: the mobile and backend copies are now the same file. Retiring the ledger is a
  mobile-owner step.
- `rg2/verify-freeze.cjs` and the mobile `npm test`: fail only on the Afrikaans FAL Grade 7
  passages listed under step 1 (snapshot refresh).

The BMR7 workflow itself runs only on `integration` and `learners-mobile-development`, so it
does not run on the candidate. Before the candidate goes to integration (WUI6), the mobile
owner refreshes the 7 snapshots and the RG2 freeze for integration's text, and retires the
ledger. Until then this is an open item, not a pass.
