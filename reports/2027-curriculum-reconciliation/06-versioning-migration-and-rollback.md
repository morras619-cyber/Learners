# 06 Versioning, migration and rollback (CRA3, design only)

Design only. Nothing here has been applied.

## Versioning

- Curriculum versions stay separate. The 2023/24 topic maps and the 2026 maps keep their current labels. The 2027 changes are a new version, for example `2027 ATP (S19)`, with its own topic map. Existing versions are not overwritten.
- The circular's retained-2023/24 rule means that for 2027 the statutory content for Gr 6 and 7 Maths is the same CAPS content. Only sequencing, scope and calendar differ. The version record must say which of these each change is.
- Each change keeps its tag from `03-topic-reconciliation.csv` (moved_term, scope_reduced, added and so on), so a reviewer can filter by type.

## Migration (proposal)

1. Add the 2027 topic map as a new file set. Do not edit the 2023/24 files.
2. Add objectives that are new (Gr 6 Probability; Gr 7 Algebraic expressions; Gr 7 and Gr 6 Probability). They start as `draft`, per the status lifecycle.
3. Re-tag the three moved topics (Number sentences, Time). Tags only; no question is edited.
4. Mark the scope-reduced objectives (composite shapes, tessellations) as "not in 2027 ATP", not deleted. Keep their question templates.
5. Keep "Use all four operations" linked to its four templates until an educator decides (see founder decision 2).

## Rollback

- Because the 2023/24 files are untouched, rollback is switching the active version back. No data is deleted.
- Any migration that adds columns or tables must have a down step, and must be tested on a throwaway database first. None has been written.

## Constraints

- No production or Neon access. No migration run. No change to environment variables.
- Child progress records refer to objective codes. Any change that retires or re-keys an objective needs a privacy and data-inventory review (see `docs/data-inventory.md`) before it is approved.
