# D3 — approved diary graphics staging folder

Approved visual source: portrait Ayanda diary mockup and five approved custom graphics. Optimised WebP derivatives uploaded and verified. English/Afrikaans signs, binding ring and paperclip are wired into the diary component. The reference notebook and optional heart are retained but not rendered. The original frame had a grey centre artefact. Use its isolated pink clip over a native white frame sized to the story illustration, not the original fixed-shape image. Do not crop or distort approved 2:1 story art. The notebook reference is design material, not a fixed-height reading canvas; use repeatable ring graphic and native expandable paper and layered cover. Heart is optional, not universal. Select the corresponding approved English or Afrikaans sign by UI language and provide an accessible native genre label. No baked passage text.

The uploaded ZIP matched the original Git blob; all six extracted files match the independently measured asset Git blob identifiers and SHA-256 manifest. The redundant archive was removed from the runtime folder.

| File                          | Bytes | Dimensions | SHA-256                                                            |
| ----------------------------- | ----: | ---------- | ------------------------------------------------------------------ |
| diary-sign-en.webp            | 60016 | 1000 × 333 | `9ac203cac219223d8ec58981d8d873c422dfbc8aa608defa61e8246b8aa4eff9` |
| diary-sign-af.webp            | 60646 | 1000 × 333 | `2bfe48b0d11d2126c957968fcfed17ca0e9ca6ba49658bd9fd01ae832dd22d21` |
| diary-binding-ring.webp       |  3696 | 128 × 90   | `0407bf54381b4bdee28d78ec971d153351b76e357baab4f399ef8bcc7a682dfc` |
| diary-paperclip.webp          | 13510 | 122 × 170  | `d0382f69749161b5443c171cb757ef786dfd2bd41c0a201f23a071a7adeeadc2` |
| diary-heart.webp              | 11112 | 220 × 141  | `56c7aa197a5c9559a00df0c6aa43680d333dbc5db88cbaa570366d9f96d10911` |
| diary-notebook-reference.webp | 52022 | 900 × 675  | `5a12f376fb6894b72ed72a56618e8182bc08e6d6b5eaf462dde09394b8a9362b` |

D3 integrates the assets into DiaryReading without changing the D1 registry, passage text, question handling or illustration mapping. The illustrated frame disappears if its story image fails to load. Native expandable paper and layered cover remain rather than stretching a fixed page. The two signs have baked genre labels with native accessibility labels. Run mobile CI and verify the portrait preview on device. Ayanda's standalone story illustration still needs separate approval and normal G4-03 import.
