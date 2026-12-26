# 11 Semantic reconciliation: Maths Gr 6-7 and Social Sciences (History and Geography) Gr 4-7

Evidence: normalised item diffs in `diffs/` (regenerate with `scripts/audit2027/run_all.sh`), page checks, and the repo topic maps. Tags follow the spec's vocabulary. "Item diff" means items present in only one document after normalising case, punctuation and line breaks. Layout differences inflate these diffs, so every flagged item was checked by reading the text or looking at the page.

## Maths Grade 6 (2023/24 ATP vs 2027 ATP)

| Topic                                                                              | Tag                                                                            | Evidence                                                                                                                                                                                                               |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Number sentences: Term 2 to Term 1                                                 | moved_term                                                                     | Circular 6.1 (sequencing). Repo G6-T2-02: 3 objectives, 6 templates                                                                                                                                                    |
| Time: Term 4 to Term 2                                                             | moved_term                                                                     | Repo G6-T4-02: 6 objectives, 5 templates                                                                                                                                                                               |
| Geometric before numeric patterns (Term 2 order)                                   | moved_week                                                                     | Term 2 order changed                                                                                                                                                                                                   |
| Composite shapes and tessellations removed from Term 3 transformations             | scope_reduced (ATP)                                                            | Confirmed on page image. CAPS IP 2011 section 3.4 lists "Build composite shapes" and "Tessellations" (grade column to confirm on page image). Repo G6-T3-04: 5 objectives, 3 templates; 2 objectives have no templates |
| "Use all four basic operations to solve problems in context" removed from Term 4   | removed_from_ATP                                                               | Not in 2027 text. Not found in CAPS IP 2011 by that wording. Repo G6-T4-05: 1 objective, 4 templates. Removal from ATP is not removal from CAPS                                                                        |
| Probability added to Term 4                                                        | reinstated_caps (see 10 section 4) + scope_expanded (up to 50 trials, CAPS 20) | No Gr 6 objectives in repo                                                                                                                                                                                             |
| Hours and week counts                                                              | calendar_only                                                                  | Hours differ in several terms (Term 1: 9, 6, 10, 10, 3, 10, 8; not reconciled to the 2023/24 hours line by line)                                                                                                       |
| Length, 2D and 3D shapes, symmetry, area and volume, mass, capacity, data handling | unchanged                                                                      | Headings in both                                                                                                                                                                                                       |

## Maths Grade 7 (2023/24 ATP vs 2027 ATP): completed

| Topic                                                                                                                                                                   | Tag                                 | Evidence                                                                                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Algebraic expressions (algebraic language, variables and constants, rules in symbolic form) added in Term 2                                                             | added (reinstated per circular 6.1) | 'algebra' 0 in 2023/24, present in 2027. Repo has no algebra objectives: content gap, not a repo change                          |
| Probability added to Term 4 (equally likely experiments, definition of probability)                                                                                     | added (CAPS basis unverified)       | 'probability' heading absent in 2023/24; present in 2027. CAPS SP 2011 needed                                                    |
| Test replaces Term 4 examination (Test: Terms 1-4)                                                                                                                      | assessment_only                     | 2027 text "TEST: Term 1-4" in place of examination paper 1 and 2                                                                 |
| Ratio, rate, percentages and financial contexts, integers, patterns, transformations, constructions, volume, measurement, data                                          | unchanged                           | Keyword counts identical: ratio 16/16, rate 4/4, percentage 9/9, profit 1/1, simple interest 1/1, histogram 2/2, enlargement 2/2 |
| Term 4 "shapes" heading renamed "Area and perimeter of 2D shapes"                                                                                                       | wording_only                        | Heading reworded                                                                                                                 |
| Repo effect: Gr 7 `G7-T2-05` (6 templates) sits next to the new algebra block; `G7-T4-03` (7 templates, 6 objectives with none) sits next to the new probability block. |

## Social Sciences Grade 4 (2023/24 vs 2027)

- 2027 is one combined table, not separate History and Geography plans. Week dates pass `calendar_check.py`.
- Gr 4 Term 1 Geography topic "Places where people live" and Term 3 "Food and farming" carry over in wording.
- Item diff: wording and resource changes (e.g., "cellphones", "movies", "poems", "songs" appear only in 2027; "encyclopaedia" and "illustrate" only in 2023/24). Tag: wording_only and resources. Topic mapping of the combined table to the repo's two Gr 4 maps is NOT yet complete.
- Assessment: mid-term and end-of-term administration; one-teacher and two-teacher rules (see 10 section 5).

## Social Sciences Grade 5 (2023/24 vs 2027): verified

- Topic sequence identical in all four terms: T1 map skills and hunter-gatherers; T2 physical features and first farmers; T3 weather, climate and vegetation and Egypt; T4 minerals and mining and a heritage trail.
- **History Term 4 (heritage):** the skill "explain how and why people and events are publicly remembered ... commemorated in ceremonies" and the resource "Celebrations, museums and monuments" are absent in 2027. Tag: scope_reduced (skill and resource wording). Repo SSH-G5-T4: 6 objectives, 48 records. Educator decision needed (not verified against CAPS SS Gr 4-6 2011, which is not in repo).
- Heritage content options are restated with more explicit "teachers choose" wording. Tag: wording_only.
- Geography Term 4 text is unchanged apart from assessment wording (SSG-G5-T4: 7 objectives, 56 records).
- Week dates pass `calendar_check.py`.

## Social Sciences Grade 6 (2023/24 vs 2027): verified

- Topic sequence identical. History and Geography content wording nearly identical (checked by word sets and item diffs).
- Added in 2027: calendar dates and assessment administration rules (end-of-term and mid-term rules, common assessment, two-teacher rule). Tag: calendar_only and assessment_only.
- Wording: "Fair trade" to "Fairtrade" (Term 2 trade); "globalisation" to "globalization".
- Repo effect: SSH-G6 (28 objectives, 260 records) and SSG-G6 (27 objectives, 250 records) need only assessment-timing review.

## Social Sciences Grade 7 (2023/24 vs 2027): verified

- Topic sequence identical: T1 map skills and Mali/Timbuktu; T2 volcanoes and the Transatlantic slave trade; T3 population growth and Cape colonisation; T4 natural resources and Cape frontiers.
- **History Term 3, Cape farming:** the rationale "to the east of the Cape because of the climatic constraints of sorghum and millet; summer rainfall areas receiving about 500 mm" is absent in 2027; the heading "Where African farmers were settled" remains. Tag: scope_reduced (explanatory detail). Repo SSH-G7-T3: 8 objectives, 68 records. Educator decision.
- Spelling only: "diarrhoea" to "diarrhea"; "murdering" to "murder" in a case-study line.
- Date defects: Week 1 (11-15 Jan) and Week 3 ("25-29 Feb", invalid). See 10 section 6.

## Gaps still open

- Gr 4-7 History and Geography: topic-level mapping of Gr 4 (combined table) to the repo's two maps is not complete. Gr 5-7 are verified at sequence and wording level, with the flagged items above.
- CAPS SS Gr 4-6 (2011) and CAPS Maths Gr 7-9 (2011) are not in the repository. Every "CAPS basis" conclusion above is therefore flagged as unverified where those documents are needed.
