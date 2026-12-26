# PS2C.5 — Educational quality audit: wording, context and representation

Source 8d53556b7e71a1974ea1582ad8124d4e5eb2969e. Offline only. Review of the actual generator/presentation source and prior CI logs. No claim of human learner testing or independent bilingual sign-off. Source-level review, not a manual review of 15,772 individual prompts.

## Findings and changes

- PS2C.4 CI had 16 passing tests and one failed position-variation test. The sequential-seed LCG shuffle placed the correct answer predictably. Replaced with mixed-seed shuffle, preserving deterministic reproduction; tests require all three positions and distribution across 300 seeds.
- Explicit non-overlapping topping parts for addition, named customer comparisons, clear original amount for subtraction, simpler direct instructions for ingredients and change, natural Afrikaans wording for mixed numbers and flour. No change to mathematical operands or correct answers.
- Foundation Phase hints now concrete actions (point and count, distribute mushrooms one at a time, count equal slices). Equivalent diagrams use visual explanation rather than unnecessary advanced terminology. Grade 2 unit fraction distractors restricted to source-mapped unit fractions, including correct answer, rather than unsupported nonunit fractions. No symbolic fraction or multiplication/division notation in Foundation Phase learner-facing prompt, option, hint or solution. Grade 3 nonunit naming retains original partition in labels.
- Mixed-number labels no longer display zero whole part. Comparison solution separation corrected. Change hint refers to money received from customer, not amount spent by the shop.
- All supported forms get a game-context stage. Topping additions explicitly compute required partition; no physical topping eligibility is granted until actual ticket/renderer support is verified. Hundredths, arbitrary denominators, flour mass, mixed orders and financial calculations are contextual challenges, not arbitrary physical pizza cuts. No automatic alteration of game state.

## Grade-level audit dispositions

| Grade | Wording and scenario focus                                                   | Outstanding                                               |
| ----- | ---------------------------------------------------------------------------- | --------------------------------------------------------- |
| 1     | Short concrete counting/sharing, whole rand money, no symbolic fraction      | Count/group renderer, money visuals and learner usability |
| 2     | Equal slices and unit fraction words, no nonunit options                     | Source and visual renderer review                         |
| 3     | Unit fraction of objects, later nonunit naming/equivalence                   | Diagram equivalence selection and terminology check       |
| 4     | Explicit separate topping parts, whole-rand calculation                      | Correct renderer and numerical registry                   |
| 5     | Same-denominator operations and mixed quantities                             | Mixed-number teaching steps and order feasibility         |
| 6     | Related denominators, discount amount vs final price, ingredient costs       | Source registry, actual topping and decimal display       |
| 7     | Unrelated denominators, multiplication, discounts, three-place kg quantities | Dedicated contextual exercise UI; no fractional cents     |

## QA limits and next gates

All 15,772 candidates retain draft status. Tests enumerate them for context routing, notation, options, hints and explanations. Automated checks cannot establish natural wording, real classroom suitability or game usability by themselves. Remaining: full bilingual sample review by template and boundary, visual rendering, actual game order/tender reconciliation, CRA numerical policy, learner testing, founder release approval. No educator sign-off required, as per founder QA policy. No database, production, mobile UI or archive changes.

## Follow-up quality refinements

- Mixed-number worked solutions now start with the original displayed mixed numbers before conversion to improper fractions. Grade 3 equivalence explanations name both equal quantities in words. Visual slice naming preserves the pictured partition in choices rather than silently simplifying it. Foundation sharing explanations tell the child how many mushrooms each pizza receives. Singular/plural pizza wording, named units and direct budget questions corrected.
- Additional regression checks cover mixed examples, concrete sharing and singular pizza wording. These remain source-level and automated checks; classroom/child testing and actual renderer checks are not complete.
