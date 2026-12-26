# Wraggies World (WW)

## Educational gameplay, exploration, personal world and sustainable return

**Date:** 16 December 2026  
**Status:** Founder-endorsed strategic direction; proposed development specification. No live rollout or new implementation authorized by saving.  
**Related:** [Continuous Learning Cycle](wraggies-continuous-learning-cycle.md), [WLI](wraggies-learning-intelligence.md), [WHIE](wraggies-homework-intelligence-engine.md), [WVLL](wraggies-virtual-learning-laboratory.md), [existing World strategy](../product-strategy/09-learners-world.md), [Stage 42 world map](stage-42-learning-world-map.md) and [Clubhouse strategy](../product-strategy/10-clubhouse-and-rewards.md).

## 1. Product role and current position

The Practice Centre is deliberate curriculum practice; Wraggies World is a place children voluntarily explore, play, build, experiment and apply learning. Make it a major pillar of the Continuous Learning Cycle, not a collection of reskinned quizzes or an arcade reward after worksheets. The educational concept must be necessary to the gameplay itself.

At commit dab23d80cb80db2689ad33dfd141aa51ed67c7a9, the existing strategy already proposes a Grade 6 fractions Pizza Shop and additional activities; Stage 42 proposes an effort/learning-based personal map. `mobile/LiveLearner.js` routes connected non-learning centres to a not-connected message. Do not describe World as connected or fully playable for real mobile learners. Audit existing prototype and web features before implementing; reuse valid work. Preserve approved Adventure Home, Practice Centre, mascot identity and visual standards.

## 2. A personal world that grows with the child

Proposed map: friendly South African-inspired town/landscape with paths, forest, garden, river/coast, mountain and little businesses. Clubhouse near the centre; age-adapted environments, richer but calm presentation for Grades 6–7. Premium polished 3D artwork, deep teal/cream/gold brand palette, existing approved display typography and Nunito Sans for content, current mascot assets, clear touch targets and bilingual dynamic text. Map concept only, not an approved final visual layout. Follow the mockup → asset approval → integration → device validation workflow; no unnecessary changes to main menu.

Reconcile the older subject-region map (Stage 42) with the town/game proposal in WW1: both may coexist if useful; don't duplicate navigation or replace fast direct subject access. Educational regions may show progress, and decorative scenes can expand as children participate. No curriculum or core gameplay gated by achievement, streak, XP or purchase. Nothing earned disappears on absence. No decay, time pressure, forced streak, child comparison, public profiles, child-to-child messaging or random rewards.

## 3. Candidate educational environments

| Environment                         | Potential learning mechanics                                                                       |
| ----------------------------------- | -------------------------------------------------------------------------------------------------- |
| Pizza Shop                          | Count and share portions; compare/equate/add fractions, ratios/percentages when grade-appropriate. |
| Supermarket                         | Money, change, units, measurement and budgets.                                                     |
| My Little Business                  | Income, expenses, profit, appropriate EMS concepts.                                                |
| Science Lab                         | Simulated experiments, observations, predictions, classification; reviewed science.                |
| Story Forest                        | Original genre-based reading, vocabulary, comprehension and main-idea adventures.                  |
| Detective Agency                    | Infer from evidence, language and logical reasoning.                                               |
| Construction Company/Bridge Builder | Measurement, shape, geometry, structures and Technology.                                           |
| Treasure Island                     | Maps, directions and coordinates.                                                                  |
| My Farm/Grow Your Garden            | Plants, ecosystems, quantities and measurement.                                                    |
| Time Travellers                     | Reviewed historical chronology, cause and effect, source interpretation.                           |
| Creative Studio                     | Patterns and visual/creative activities; distinguish creative practice from assessment.            |
| Train Station                       | Time, duration and timetables.                                                                     |

Earlier candidates Power the Town and Story Builder are retained for later consideration. These are candidate concepts, not guaranteed launch scope or CAPS grade mappings. Do not build all environments at once. Every mechanic must be mapped to reviewed actual curriculum objectives, permitted assessment formats and appropriate grade/language scope.

## 4. First vertical slice: Pizza Shop

Begin with Grade 6 common fractions because existing diagnostic/teaching infrastructure gives a bounded starting point. Use equal-sized wholes, exact fraction arithmetic, realistic orders and manipulable portions. Proposed loop:

1. A customer places an understandable bilingual order.
2. Child selects, cuts or combines equal portions, using direct interaction rather than an unrelated quiz.
3. Verify the order mathematically; provide helpful specific feedback and fade assistance.
4. New orders vary numbers/representations, difficulty and context within validated curriculum scope.
5. If a skill is identified as likely needing practice through eligible evidence, recommend a suitable game action; child can choose another activity.
6. Record gameplay assistance and learning evidence separately; present a new independent assessment outside the assisted interaction when appropriate.

Example: same-sized cheese and mushroom pizzas, 3/4 of one and 2/5 of the other. To teach addition, explicitly ask total pizza-equivalent quantity, find common denominator, and verify 23/20 = 1 3/20; merely preparing each order portion is not evidence that the learner understands addition. Preserve exact solutions, unit meaning, accessibility alternatives and independent marking. Never make a child fail to access play due to academic difficulty. No claim that game mastery equals curriculum mastery.

Potential reuse (illustrations, not confirmed scope): Grade 1 count toppings; Grade 2 equal sharing; Grade 3 simple fractions within approved notation limits; Grade 4 compare; Grade 5 equivalents; Grade 6 unlike denominators; Grade 7 ratios/discount/profit if applicable. Verify CAPS term placement and limits before implementation, particularly earlier grades. Avoid using a single visual mechanic as the only evidence of transfer.

## 5. Connect World to the Learning Brain and Content Engine

Use the same curriculum skill IDs, validated question templates, item/representation identity, evidence provenance and reviewed assistance rules as CLC. WLI may later rank suitable game activities; it cannot alter marks, academic truth, mastery criteria or required checks. Gameplay can be practice, exploration or an assessment only if it genuinely satisfies the approved independent evidence contract. Correct answers with visual hints, examples, game assistance or familiar tasks must not be treated as independent understanding. Observe possible mistakes without automatic diagnosis. Link due learning and review to Today's Adventure with optional alternatives.

Generated challenge variety comes from verified order/scenario rules, not an AI call per interaction. Test valid variation, edge cases, difficulty, clear instructions, actual learning action and coverage. Version mechanics/content and use deterministic seeds for reproduction. Avoid repetitive reskins. Respect depleted pools and familiar-question status. Fresh seasonal or weekly challenges may use approved reusable mechanics; publishing frequency depends on review and production capacity.

## 6. Clubhouse, cosmetics and recurring experiences

Personal space for the chosen mascot: clothing, furniture, decorations, garden, displayed achievements and optional virtual pets. Earn permanent cosmetic rewards for participation and effort, not speed, academic superiority or repeated grinding. Retain existing small daily XP cap and idempotency rules; change only by separate approval. No cosmetic purchase, real-money currency, gambling, loot boxes, competitive leaderboards, punitive streaks, limited-time pressure or locking core learning behind rewards. Seasonal collections (e.g. winter furniture, spring garden, explorer outfits) should be optional and available without distress-inducing scarcity. Do not imply a pet suffers if a child misses a day. Any new persistent state needs approved data contract, export/delete, family isolation and privacy review.

Proposed cadence: always-available activities and clubhouse, personalised recommendations on study days, occasional reviewed new orders/scenarios and story adventures, optional monthly cosmetic collections, seasonal exploration. The child may stop and resume; do not require time spent or daily attendance. Parents see meaningful evidence and educational value, not pressure metrics. Track enjoyment, voluntary useful return, accessibility, learning and subscription renewal separately.

## 7. Technical and artistic architecture

WW1 must compare an Expo React Native implementation using declarative UI and accessible SVG/native interactions with alternatives (web-based Canvas/Phaser for web if justified, or native rendering library only if benefits and compatibility warrant). Existing strategy's React/SVG/CSS/Canvas/TypeScript-first proposal was web oriented; do not assume web technology can be dropped into Expo Go unchanged. Prototype pure TypeScript mechanics/solvers independently; separate visual presentation, deterministic game state, educational rules and evidence adapter. Use reusable asset components and optimised WebP; explicit layout sizes; test memory, frame stability, touch targets, loading, safe area, low-cost Android/iPhone, web where supported, reduced motion, screen reader alternatives and both languages. No mandatory cloud gameplay, paid services or unnecessary image downloads; assess offline/save/resume feasibility. No new dependencies, native builds or costs without approval. Protect family data and don't create unrestricted chat or social gameplay.

## 8. WW1–WW10 proposed roadmap

| Phase | Deliverable                                                                                                                                       |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| WW1   | Read-only audit, world/navigation architecture, grade-appropriate game mechanics and MVP scope, technical options, costs and acceptance criteria. |
| WW2   | Approved premium 3D interactive world map, accessible navigation and low-device performance validation.                                           |
| WW3   | Fully playable bounded Pizza Shop pilot, verified mathematics, help and accessibility.                                                            |
| WW4   | Learning Brain/CLC integration, safe evidence provenance, independent transfer check and resume.                                                  |
| WW5   | Reusable validated challenge/difficulty generators and variety/depletion tests.                                                                   |
| WW6   | Personal clubhouse and permanent cosmetic reward system under approved XP rules.                                                                  |
| WW7   | Supermarket, then additional educational businesses only as justified.                                                                            |
| WW8   | Story Forest and language adventures with original reviewed text.                                                                                 |
| WW9   | Personalised/seasonal world challenges and sustainable content operations.                                                                        |
| WW10  | Educational effectiveness, voluntary return, accessibility, device performance and subscription value evaluation.                                 |

Each stage needs founder approval, tests, report and stop. WW1 must identify risks, dependencies and scope before any implementation. Coordinate with CLC1–10, WHIE and WVLL/WLI; World must not crowd out core teaching, homework support or reviewed content. Keep the Pizza Shop bounded until it proves enjoyable and educational; only then scale environments. Real-child learning gains require consented evaluation and teacher review, not simulated success alone.

## 9. Claude handover

Read this and CLC alongside the three intelligence documents and current standards charter. Preserve the founder's intention: a truly enjoyable, meaningful educational world, personalised when evidence supports it, designed for sustainable reuse rather than dozens of shallow games. Recommend a practical first vertical slice with concrete quality/effort gates, not a commitment to a giant game platform. Start WW1 only on explicit request; do not change live code, database, curriculum, approvals or deployment from this proposal alone.
