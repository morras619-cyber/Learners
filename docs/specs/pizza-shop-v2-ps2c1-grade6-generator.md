# PS2C.1 — Isolated Grade 6 maths generator

> Policy update (16 December 2026): mandatory external educator approval is superseded by [Curriculum and educational quality assurance](curriculum-educational-quality-policy.md). Historical audit findings remain valid; unresolved source and quality issues remain blocked. No release or activation is granted.
> Status: implemented candidate only, not active. Source commit cbb01419e9c486dd221cebcc1748c9625ffc84e7.
> Purpose: exercise question construction from the existing Grade 6 Term 2 source snapshot while CRA5C develops the shared numerical registry. Not a second approved curriculum. Explicit source-set, grade, term, offline purpose and selected objective codes are required. Unknown selection fails closed. Candidate objective and diagnostic codes are traceable; no DB UUIDs or mastery claims.

## Inventory

- compare: 393 distinct candidate forms
- relatedAdd: 26 distinct candidate forms
- fractionSubtract: 52 distinct candidate forms
- mixed: 2320 distinct candidate forms
- portion: 270 distinct candidate forms
- percent: 77 distinct candidate forms
- equivalent: 387 distinct candidate forms
- conversion: 99 distinct candidate forms
- decimal: 93 distinct candidate forms
  Total 3717 enumerated candidates, nine activity types. Both English and Afrikaans prompts use the same exact mathematical operands. The correct answer is held in the offline test record; this is not a client/server assessment contract.

## Rules

- Addition/subtraction: different displayed denominators from the existing related template and one denominator a multiple of the other; both operands reduced, result positive and at most one whole. Same-denominator practice is a separate future form. No unrelated denominators. Mixed numbers use same denominator, matching existing FR6-MIXED description; exact improper rational answer may be rendered as a mixed number later.
- Comparison: same/related denominator or unit fractions; no physical 100-slice pizza. Equivalent fractions: missing numerator; source factor bound, design target denominator <=100. Portion: exact integer result, source denominator and total bound. Percent: percentage of a whole number, never final discounted price. Conversion: fraction to exact whole percent only; not yet the reverse or decimal equivalence. Decimal: integer cents, two decimal places, bounded operands/results; Afrikaans decimal comma, English dot. Prompt wording distinguishes amount and remainder. Decimal prompts now use ingredient costs and budget subtraction rather than treating arbitrary cents as cash tender. Actual cash-payment validity remains a separate integration gate. Percentage prompts ask the discount amount, not the final price.
- All narrower limits are generator design choices, not CAPS maxima. No automatic calendar unlock; selected objectives are offline test scope, not evidence of taught status. No 2027 activation, no claim of educator review.
- Deterministic seeded sessions use balanced round-robin sampling without replacement by candidate ID. Does not implement adaptive mastery, repeat avoidance between sessions, difficulty tiers, distractors, hints, gameplay actions, or post-game assessment. Those are subsequent milestones. Mathematical equality is checked exactly by integer arithmetic, equivalent fractional answers accepted.

## Verification

During construction the exact generator functions were exercised in the tool runtime: 3717 candidate answers independently cross-multiplied or recalculated; 50 sessions of 36 questions (1800 selections) checked for balance and no repeated IDs. Node regression tests added; CI must verify the committed module. No claim that all mobile tests have passed.

## Next

PS2C.2: grade-specific generators and capability boundaries, plus educational review; integrate shared CRA5C numerical registry before runtime enablement. Add explicit difficulty tiers and activity suitability for actual pizza orders. Preserve PS2B source gates. No changes to game archive, approved visuals, mobile preview, rewards, production, database or Claude branch.
