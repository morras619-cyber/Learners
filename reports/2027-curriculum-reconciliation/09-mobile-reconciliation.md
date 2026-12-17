# 09 Reconciliation with the mobile development branch (read-only)

Method: `scripts/audit2027/mobile_reconcile.py` compares question files on `origin/integration` (169afaf, audit baseline) with `origin/learners-mobile-development` (6f45555) by git object, with no checkout and no writes. Output: `diffs/mobile_vs_integration_questions.txt`.

## Ancestry

- `origin/integration` is NOT an ancestor of `origin/learners-mobile-development`. The branches share only `db4eaf0`.
- Mobile holds 18+ commits not on integration (Pizza Shop PS2A to PS3B, Practice Centre artwork). Integration holds the approved reconciliation, marking-lock, deployment-safety and depth top-up work.

## What differs in data/questions

| File                             | Integration | Mobile      | Reading                                                                                                                 |
| -------------------------------- | ----------- | ----------- | ----------------------------------------------------------------------------------------------------------------------- |
| data/questions/marking-lock.json | present     | absent      | Approved safeguard (DS-4). Must be kept.                                                                                |
| afrfal/grade7.json               | 280 records | 173         | 107 integration-only records (Gr 7 Afrikaans FAL term 1 and others, depth top-up). Keep.                                |
| ns/grade7.json                   | 1032        | 929         | 103 integration-only. Keep.                                                                                             |
| nst/grade6.json                  | 624         | 554         | 74 integration-only; 4 mobile-only IDs are superseded by `...Q2v2` etc. on integration (same prompt). Keep integration. |
| nst/grade5.json                  | 592         | 592         | 4 mobile IDs superseded by `v2` IDs on integration. Keep integration.                                                   |
| ssh/grade6.json                  | 224         | 220         | 4 integration-only (depth top-up); 16 same-ID records differ. Keep integration.                                         |
| ls/grade1.json, grade3, grade4   | 448/360/312 | 437/358/310 | 15 integration-only records (LS depth). Keep.                                                                           |
| tech/grade7.json                 | 255         | 254         | 1 integration-only, 2 changed. Keep.                                                                                    |
| 11 other files                   |             |             | same-ID content differences (wording and fixes) on integration.                                                         |

## Decision (recommended, awaiting founder)

1. Do not merge or rebase the mobile branch into the audit branch. It would delete approved integration records.
2. Treat integration 169afaf as the curriculum and question baseline, as instructed provisionally.
3. Before any future merge from mobile, run `mobile_reconcile.py` again and require zero `only_integration` IDs and zero `changed_same_id` unless each is reviewed.
4. The mobile branch's Pizza Shop and Practice Centre work is outside this audit and is not evaluated here.

## Preservation

No curriculum file, question record or template was changed by this audit. All comparisons are read-only.
