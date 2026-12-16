# 07 Validation and educator review (CRA4, partial)

## Checks actually run

| Check | Result | Evidence |
|---|---|---|
| SHA-256 of each downloaded DBE PDF | done | `02-source-register.csv`, `docs/sources/2027/` |
| Page counts (pdfinfo) | done | 3, 10, 7, 5, 5, 6 pages |
| OCR of the scanned circular (tesseract, 300 dpi) plus page-image check | done | circular title, date and signatory confirmed |
| Word-set comparison, 2027 vs 2023/24, for Gr 4 and Gr 6 Social Sciences | done | results in `03-topic-reconciliation.csv` |
| Visual check of Gr 6 Maths Term 3 page | done | composite shapes and tessellations absent |
| `scripts/audit2027/count_impact.py` (read-only) | done | `04-question-impact.json` |
| `npm run ci` | NOT RUN. No code changed; the audit worktree holds only documents and one script | n/a |
| Existing unit and e2e tests | NOT RUN for this audit | n/a |

## Checks not yet possible
- Gr 5 and Gr 7 Social Sciences: the 2027 ATPs were not found.
- 2027 school calendar: not found. Week dates are only taken from the printed SS ATP.
- Gr 7 Maths: term-level wording comparison is incomplete.

## Items for educator review (teacher-review line)
1. Gr 6 Maths "Use all four basic operations to solve problems in context" is missing from the 2027 Term 4 text. Does it remain part of CAPS practice? Four templates depend on it.
2. Gr 6 composite shapes and tessellations are missing from the 2027 Term 3 text. Keep these templates as enrichment or retire them?
3. Gr 7 algebraic expressions are added in Term 2. The Gr 7 map has no algebra objectives, so there is nothing to test against yet. A new content plan is needed, which is out of scope here.
4. Gr 6 "Number sentences" moved to Term 1. The mapping of the circular's wording ("Number Sense") to this heading is an inference. An educator should confirm it.
5. Gr 4 Maths file: DBE labels it 2027 but the title says 2026. Confirm with DBE.

## Open questions (not decided here)
- Does the 2027 Programme of Assessment change the formal-task blueprint in the repo?
- Do any other subjects change for 2027? The circular does not say so in its list.
