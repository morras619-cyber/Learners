# MTL5B.3 — Fraction foundations

Status: isolated bilingual authoring drafts; not a live application or a frozen wire schema. 56 additional frames across FR-001 (12), FR-002 (15), FR-003 (16) and FR-004 (13). Seven of eleven difficulty families now have structured drafts (123 frames / 246 locale-specific presentations). Eight new independent tasks, plus two historical FR-003 task records. Worked/guided scenario IDs are not canonical independent question IDs.

## Teaching design

| ID | Lesson | New model and action |
|---|---|---|
| FR-001 | Numerator and denominator | One intact chocolate bar; split all into four, select three, count total and selected separately. |
| FR-002 | Equal parts and the whole | Unequal lengths 1:3, repartition 2:2, select a share; count all eight counters, then select three red circles. Distinguish shape as well as colour. |
| FR-003 | Comparing sizes | Same-sized wholes, partition into halves and eighths, select one of each, subdivide the half into eighths to compare. Same-numerator example and different-numerator counterexample. |
| FR-004 | Equivalence | Split every physical part, including unselected parts, with explicit lineage. Retain selected length. Compare 1/2 with 2/3 and 2/4; guided thirds to sixths. |

The model deliberately separates an existing physical part from selection: `partition.slots` contains every real piece, `selectedIndices` is a subset; selecting does not create or remove chocolate or paper. This differs from the occupied-inventory semantics of the 0.2 pizza and ribbon models. `unequalPartition` uses explicit positive integer widths summing to the same whole. `counters` uses stable IDs, shapes and colours; selected IDs are a subset. `splitAll` supplies lineage for every part (including unselected parts); `selectionAfter` is an explicit subsequent selection in the same scripted action, not loss of stock. `repartition` models moving a boundary in a whole, not physically reassembling unequal cut pieces. `newExample` explicitly closes one model and starts another. No renderer inference from numeric values or translated text.

Existing MTL4A teaching scripts and choices are preserved where compatible, with explicit coaching routes and setup actions. Choices in these four foundations are scaffolded, not unrevealed predictions. Neither correct nor incorrect guided responses count as independent evidence. Math subexpression targets are separately addressable. A distinct neutral independent question surface must support fractions, integers and yes/no input, without assistance or prior answer keys. The selected grade-6 skill codes are provisional mappings from the registry, not certified stable CRA learning-skill mappings.

## FR-003 question reconciliation

Both independent questions differ between MTL1 and the interactive prototype. Preserve the prototype pair (2/3 vs 2/9; 1/4 vs 3/8) for this draft. Retain the MTL1 pair (2/5 vs 2/10; 1/4 vs 1/8) as historical tasks with separate IDs, not independent tasks in this revision. No frozen registry or previous prototype is edited. The second new question additionally tests differing numerators, unlike the second historical item. FR-002 guided example preserves the prototype's red/blue shapes rather than registry green/yellow; colour alone does not determine the mathematical demand. Historical task identity is not proof of fresh evidence.

## Integration notes

The 0.3 authoring structure requires review with Astra before contract freeze. It is not a wire format or native component. Preserve the existing 0.1 and 0.2 pinned drafts. The example test-only localized projection omits private answers and transitions; it is not a secure production serializer. All authoring JSON includes private teaching routes or keys and must never be bundled in the learner app. A full shared adapter and authoritative server authorization/marking are still needed. Human educational, Afrikaans, accessibility and physical-device reviews remain outstanding. No hosted database, deployment, application, integration branch or learner record changes.

Next: FR-007, FR-008, FR-009, FR-011. Joint review should cover the differing inventory/selection models before freezing the shared interface.

Run the dedicated authoring workflow or `node --test docs/specs/master-teaching-library/mtl5b/*.test.cjs` locally. Tests check source task preservation, independent mathematical keys, route reachability, localized target integrity, exact split/selection/repartition transitions and negative cases. Source choice agreement is not independent educator verification.
