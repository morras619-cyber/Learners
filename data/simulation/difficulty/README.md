# MIF2 difficulty reader: simulated evaluation records

Everything here is simulated and AI-written. Nothing is teacher-reviewed or real learner data.
The reader is inactive: nothing in the app calls it.

## Permanent records (never replaced)

| Set                      | Written by                                                     | Cases / readings | First and only clean run                                                |
| ------------------------ | -------------------------------------------------------------- | ---------------- | ----------------------------------------------------------------------- |
| 1 `heldout-cases-1.json` | separate agent, earlier contract                               | 23 readings      | **14/23** (`results/set1-run1.txt`)                                     |
| 2 `heldout-cases-2.json` | separate agent, literal contract                               | 20 / 29          | stage 24/29 (`results/set2-run1.txt`)                                   |
| 3 `heldout-cases-3.json` | separate agent, after adjudication 1                           | 24 / 34          | **27/34** (`results/set3-run1-README.md`)                               |
| 4 `heldout-cases-4.json` | fresh agent, brief and taxonomy only                           | 24 / 34          | **27/34 literal, 20/34 teacher** (`results/set4-run1-README.md`)        |
| 5 `heldout-cases-5.json` | fresh agent, r2 brief, policy, taxonomy and contrast sets only | 30 / 47          | **47/47** against the written r2 policy (`results/set5-run1-README.md`) |

Set 4 is the only test of the FROZEN r1 reader. Freeze r1, `freeze-r1.sha256`, was checked just
before the run. In that manifest, `scripts/score-heldout*.ts` are now
`scripts/review/difficulty-heldout-score.ts`.

The blinded adjudications are in `adjudication/`: the packets, the unblinding keys (published
only after the verdicts), the verdicts and the results. Adjudication 1 covered sets 1 and 2;
adjudication 3 covered set 3.

Set 5 is the only test of the FROZEN r2 reader. Freeze r2, `freeze-r2.sha256`, was checked just
before the run. Set 5 asked only for literal policy readings, so it cannot measure agreement with
teacher judgement. The reconciliation of set 4's reported scores is in
`results/set4-reconciliation.md`.

## Development results (not evidence of accuracy)

Every score in `development/` is a later reader run on a set that had already been examined.
These are development results and never stand in for a held-out result. r2 development runs on
sets 2-4 and the contrast simulation are in `development/r2/`.

## Guards

`src/teaching/difficulty/freeze.test.ts` fails if a frozen reader file changes (`freeze-r1.sha256`)
or if any permanent record changes (`records.sha256`: the four case sets, the first-run results
and the adjudication records). These files are excluded from Prettier, so they stay byte-exact.
`src/teaching/difficulty/r2/freeze-r2.test.ts` does the same for freeze r2 and the set 5 records
(`records-r2.sha256`). Changing the reader needs founder approval, a new freeze and a fresh, independently written set.

## Path notes

Some permanent records were written in the scratch workspace, before they were moved here, and are
kept byte-exact. Their old paths read as follows:

- `heldout-run1-results/run1.txt` is `results/set1-run1.txt`;
- `cases.sha256` and `../freeze-r1` are `records.sha256` and `freeze-r1.sha256`;
- `scripts/score-heldout4.ts` is now `scripts/review/difficulty-heldout-score.ts`. Its logic is
  unchanged; only typing, formatting and a command-line argument in place of an environment
  variable changed. Its current checksum is in `records.sha256`, and it reproduces the set 4
  results byte for byte.
- set 1 is scored by `scripts/review/difficulty-heldout-set1.ts` (its older label format), and sets
  2-4 by `scripts/review/difficulty-heldout-score.ts`.
