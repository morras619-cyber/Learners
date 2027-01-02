# PS2B — Practice Centre traceability baseline (partial)

> Policy update (16 December 2026): mandatory external educator approval is superseded by [Curriculum and educational quality assurance](curriculum-educational-quality-policy.md). Historical audit findings remain valid; unresolved source and quality issues remain blocked. No release or activation is granted.
> Date: 2026-12-16. Source mobile commit f8b2e499dbaecdf27ba8ef23ce57563306c9499d. PS2B is not a release gate approval.

## Delivered

- `data/curriculum/pizza-shop-objective-map.json`: 70 exact objective/template links across all seven grades, 25 activity types, 28 grade/term profiles (700 decisions). Source parameters and basis copied verbatim from the pinned repository files, including NOT FROM ATP notes.
- Source templates inspected: 1054. Exact objective+template matches validated during generation. Test: `node --test mobile/tests/pizza-curriculum-map.test.cjs`. No claim that deployed question records or DB IDs were verified.
- Same-grade current-term and prior-term candidates are separated. No earlier-grade or future-term implicit permission. Prior term is only a revision candidate after confirmed teaching. Every profile blocked for release, every candidate requires taught-topic confirmation. 2027 blocked pending CRA; no fabricated version/skill IDs.

## Important curriculum/implementation distinctions

- G1 count and practical sharing only; money currently maps from T2, do not use written symbolic fractions. G2 T2 unit fractions in words/diagrams; G2 source also mentions 2 thirds but prior PS2A conservative unit-only rule remains until educator review. Counting highlighted pieces is not necessarily naming a fraction.
- G3 non-unit fraction naming and half/quarter equivalence explicitly mapped T3; earlier fraction-of word problems do not authorise general non-unit notation. G4 T3 formal same-denominator addition and comparisons; G5 T2 same-denominator addition/subtraction, mixed numbers and fraction-of.
- G6 T2 related denominators [2,3,4,6,8,10,12] in existing arithmetic templates; current pizza profiles 4/8/10 only, even slice validator and early guided orders restrict variety. Related does not mean arbitrary denominators; preserve same-denominator forms as appropriate and check actual displayed operands. Comparisons include hundredths; do not model 100 physical slices. Percentage-of is not percentage decrease. Decimal-calc parameters and source notes are template limits, not official maxima.
- G7 T1 unrelated-denominator arithmetic and percentage change mapped; current game cannot generate arbitrary sums or standalone multiplication. Candidate for percentage in a fraction-to-percent scenario is not permission for arbitrary percent-of. Financial calculations need realistic prices and exact cents.
- Like-denominator addition for G6 and related/same additions for G7 remain separate explicit future mapping questions; do not silently infer permissions from broad objectives. G5/G6/G7 unit/non-unit naming not automatically mapped from prior grades. Count/stock and balance remain deliberately blocked when no precise same-grade mapping exists. Financial balance is income minus expenses, not profit; inventory purchase clicks are play. Ratio is not implemented and remains blocked. Multipizza order fulfillment does not itself demonstrate mixed-number calculation.
- Existing topping, cut, pack, price, change, ledger and rush actions have no curriculum evidence authority. Guided orders, hint content, mixed reviews, specials, fraction display, price and tender all require runtime capability enforcement in PS2C–PS2F. No rush or reward penalty for assistance, no mastery from game completion.

## Remaining PS2B gates

1. Check official applicable ATP/KABV source pages and week-level sequencing per linked objective, especially the older transcriptions labelled 2026; verify 2027 against CRA and bilingual educator review. PS2A source register remains the starting point; no new official validation claimed.
2. Resolve source topic codes to actual versioned topic and stable skill IDs; no database query or mutation done. Review question template ranges and gaps in actual Practice Centre delivery. Explicitly distinguish future activities from currently implemented mechanics.
3. Review candidate map with founder/educator. PS2C can use this for development design only, not activate any candidate. PS2D–PS2F must enforce typed permissions and validate every generated/displayed question in both languages, including tutorials.

## Preservation

Only mapping, test and document are added. No original ZIP, mobile UI, approved timing, gameplay, production, database, rewards or CRA changes. No preview rebuild required.
