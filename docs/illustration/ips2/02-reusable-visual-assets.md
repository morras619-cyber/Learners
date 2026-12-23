# IPS2.2 — Reusable visual asset system v1

Date: 14 December 2026
Status: design specification and discovery index; ready for founder review. No artwork generated, no runtime changes or scene approvals. Builds on IPS2.1 and IPS1.10. All dimensions and safety rules in IPS2.1 remain in force.

## 1. What reuse means

Reuse art direction, material palettes, character construction references, environmental modules and prop designs, not entire story banners by default. An asset is a reusable ingredient; a composed banner is a unique narrative illustration with its own review and checksum. A matching title, name, grade or setting does not establish identity. The three conditional IPS1.9 sharing pairs remain unapproved; the four blocked pairs remain blocked. The production plan remains 297 assignments, not a commitment to 297 approved images. No savings in generation credits, time, or runtime bytes are assumed: the actual production method and measured reuse benefit will be established in the pilot.

The system is a reference library for the illustration workflow, not a mandatory 3D modeling pipeline or runtime scene builder. Generated reference sheets are raster references, not editable meshes, rigs or guaranteed deterministic assets. If editable components are made later, retain their source separately. Runtime receives only the final flattened, independently approved 2:1 WebP banner (1440 x 720, opaque), as specified in IPS2.1. Do not bundle the entire reference library, add a paid API or add runtime generation.

## 2. Human design system

Define a common 3D storybook visual grammar: soft rounded but anatomically plausible forms, cohesive facial rendering, natural skin and hair materials, subtle subsurface softness, cloth texture, warm balanced light, expressive eyes without exaggerated mascot heads. Preserve scale between children, adults, objects and doors; avoid identical faces with recoloured clothing. Use age-appropriate, non-sexualised clothing and poses. Avoid caricature, racial or cultural stereotypes and inference of appearance, ethnicity, religion, socioeconomic status or ability from a name. Depict diversity thoughtfully across the catalogue; no single look stands for an entire South African community. If a source explicitly states a feature, it takes precedence subject to assessment safety; unspecified features are design decisions, not textual facts. Do not label a specific real child or use real child reference photos.

Reference families (not individual characters):

- H01 younger child (approximately 6–8 only where age appropriate): softly rounded face, shorter proportions, smaller hands, believable movement.
- H02 middle childhood (approximately 9–11): gradually longer proportions, less exaggerated face, active everyday poses.
- H03 early teen (approximately 12–14): more mature but still child-appropriate anatomy and wardrobe.
- H04 adults: varied body shapes, hair, facial features and practical clothing, including caregivers and teachers.
- H05 older adults: natural age features, varied mobility and clothing, no obligatory grey hair, glasses or frailty.
- H06 background groups: individually varied silhouettes, non-distracting poses, no counted groups where count is assessed.

Age ranges are design scaffolding, not source facts; grade is the reader's grade, not necessarily a character's age. A younger story can feature an older adult; a Grade 7 story can include a younger sibling. Do not put invented age markers on screen. Roles (teacher, shopkeeper, coach, parent, grandparent) are wardrobe and context options, not rigid physical types.

For any recurring character established by actual source equivalence, assign a stable internal character ID scoped to the work or passage family. Maintain a character card: source links, stated traits, unspecified choices, age evidence, face shape, skin/hair palette, hairstyle, body proportions, clothes and footwear, scale, neutral expression, full-body front/three-quarter/side views where useful, neutral pose and permitted expressions. These are reference deliverables, not required for every minor character. Reuse construction and wardrobe modules for unrelated characters but vary identity-defining features; do not treat every Ayanda or Sipho as the same person. Same work/chapter family may share character design (e.g. chapters of a named work) only after text review; distinct works with similar names do not share identity automatically. Never bake labels or reference-sheet grids into banners.

## 3. Story animals and mythical figures

Keep the approved Learners animal buddy system entirely separate. The child's lion, owl, rhino or other companion does not become a story character simply because the species matches. The companion remains the chosen UI mascot with existing outfit and identity. Narrative animals use species-appropriate silhouettes, fur, feathers, scales and anatomy in the same 3D rendering language. Use natural animal behavior in realistic stories; anthropomorphism or personification only where the source supports it and the assessment does not test that distinction. Avoid human clothing, glasses, logos and gestures by default. A fable animal can have personality without an invented costume. Preserve real species distinctions (weaver vs sparrow vs mousebird, honeyguide vs sunbird, tortoise vs sea turtle). Never show a distinctive species, count, colour, animal action, mythical transformation or reveal when it answers a question. Mythical Moon/Sun/Rain Bird depictions must be supported by that exact version; no universal mythology template.

Animal reference families: A01 domestic and farm animals; A02 birds; A03 wild mammals; A04 reptiles and aquatic life; A05 small invertebrates. These group shared rendering methods, not interchangeable species. Reference card records species evidence, markings where explicitly stated, size, natural vs personified mode, permitted actions, forbidden assessed features and source identity. For real or culturally specific fauna, verify visual references during the brief when necessary; no unverified species artwork approved here.

## 4. Environment system

The reusable-asset-index.json file links all 297 exact production IDs and text fingerprints to reviewed cast and setting metadata. Non-exclusive lexical tags suggest 13 environment/atmosphere families and five animal families. They are intentionally coarse discovery hints: a school playground may tag school interiors, a recalled shop may tag retail, and a named location may not tag any family. 259 assignments have at least one environment hint; 38 require manual setting discovery; 88 have at least one animal hint. Counts are not distinct stories per family, approved scenes or exact numbers of assets. An unspecified, assessed or recalled setting is not authorization to depict it. Confirm exact text and all questions in IPS2.3 or later batches.

| ID  | Family                     | Modular reference candidates                                 | Metadata hint count |
| --- | -------------------------- | ------------------------------------------------------------ | ------------------: |
| E01 | Home interiors             | Walls, floors, doors, windows, generic furniture             |                  78 |
| E02 | Residential outdoors       | Yard, facade, fence, gate, paving                            |                  79 |
| E03 | School/classroom interiors | Desks, chairs, wall materials, shelving                      |                  55 |
| E04 | Playground and sports      | Field surfaces, playground components, seating               |                  29 |
| E05 | Shops, markets, services   | Shelves, counters, stalls, building shells                   |                  21 |
| E06 | Road and transport         | Road surfaces, shelter, vehicle interior components          |                  43 |
| E07 | Gardens and agriculture    | Soil, garden beds, plant modules, farm structures            |                  34 |
| E08 | Veld and woodland          | Terrain, vegetation, rock, tree forms                        |                  75 |
| E09 | Water and coast            | Water materials, riverbanks, sand, shore                     |                  32 |
| E10 | Public/performance venues  | Stage and seating, venue shell                               |                   9 |
| E11 | Workshop/storage/mystery   | Storage, timber/stone, tools                                 |                  14 |
| E12 | Mythical/historical        | Scene-specific sky, period-appropriate terrain and materials |                  16 |
| E13 | Weather/atmosphere         | Lighting and weather variants                                |                  23 |

Build interior and exterior references with consistent scale, perspective, horizon, light direction and material response. Vary layout, camera, furnishings, time of day and scene arrangement when source and questions permit. Do not turn a generic modular home into every family's home or impose a single socioeconomic setting. Avoid generic safari scenery in urban or coastal stories. Specific places and historical/cultural details require source support and appropriate verification; where unspecified, prefer neutral environments or omission. Never add a landmark, classroom board, house feature or weather condition that answers a question or introduces a false fact. Existing canopy, sign, foliage and mascot chrome are independent UI assets; do not merge them into the environment library or change their bytes.

Environment reference record: family ID, specific design ID/version, setting scope, source-supported features, neutral choices, prohibited clues, component list, scale reference, camera/light reference, palette/material tokens, review state and exact reference hash. No required universal 3D scene geometry or number of modules.

## 5. Prop system

Use small reusable reference families instead of creating every object from scratch. Initial families (not produced assets): P01 domestic furniture; P02 kitchen and food; P03 school/reading supplies; P04 toys, games and sports; P05 clothing and footwear; P06 travel and vehicles; P07 tools/repair and storage; P08 plants/garden/farm; P09 personal objects and electronics; P10 music/performance; P11 architecture and everyday fixtures. For each object, retain silhouette, scale relative to hand/body, material, neutral colour options and permitted detail variations. Reference sheet may include isolated views with transparency for editing; final banner remains opaque. Keep no baked labels, brand names, readable screens, prices, scores, numbers or logos. Never import a reference object's default colour, count, condition or type when source contradicts it or the question assesses it. Different bicycle conditions, kite colours, food portions and shoe details are different variants, not automatic reuse. If an object is a central answer clue, omit it from pre-answer composition even if a matching reference exists.

## 6. Pilot-first reference backlog (not scene briefs or approvals)

Preserve IPS1.10 pilot order. Read the exact original texts and all questions in IPS2.3. The following are planning investigations based on source metadata and the earlier question review; they are not directions to render any specific item on screen.

| Pilot             | Reusable design investigations                                                              | Key constraints for later brief                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Die nuwe tekkies  | Human child/adult, residential and retail material library, footwear and washing references | Earnings, washing, amounts, shoe details and outcome must not supply answers                                |
| The party         | Younger children and generic decor material references                                      | S02 blocked; literal party, cake, age and sequence are assessed; do not render without separate safe policy |
| The bike          | Child and adult proportions, hill terrain, bicycle construction                             | Rider, speed, location, fall and sequence assessed; no literal answer scene                                 |
| Kobus se hond     | Child and domestic dog construction                                                         | Hunger/thirst, feeding, water, tail movement and care are assessed; no literal answer scene                 |
| The surprise      | Family character references, home interiors                                                 | No surprise reveal, cake/friends or emotional clue that answers the questions                               |
| Die koek vir Oupa | Family and kitchen materials, baking prop construction                                      | Setting, burning, black cake, icing, recipient and event sequence assessed                                  |
| The Phone         | Older children, transport waiting environment, phone reference                              | No solution, helping/reward refusal, motive or character-trait answer clue                                  |
| The Old Bicycle   | Older child and adult, bicycle condition variants, neutral repair materials                 | Do not show assessed emotional transformation or theme through repair/outcome cues                          |
| The Solo          | Early teen/adult reference, school hall and music space                                     | Do not show assessed conflict, support gesture, fear, applause/outcome or event sequence                    |
| Two Seeds         | Child/adult, garden/plant containers and classroom materials                                | Setting, growth stage, shoot meaning and sequence assessed; no visual answer                                |

First design priorities: common human construction references across age bands, home and school environment materials, neutral landscape materials, domestic dog construction, bicycle and everyday prop construction. Create only reference elements justified by approved pilot briefs; avoid generating an entire library up front. A reference can exist for internal art production even if it cannot appear in the final pre-answer composition. The listed pilot constraints are preliminary and do not replace question-by-question review. Where no safe distinctive composition exists, defer, not a substitute image. Post-answer treatment requires its own approved timing policy accounting for repeated exposures and future questions.

## 7. Versioning, reuse workflow and QC

Proposed design IDs: H/A/E/P family prefix + descriptive slug + version (e.g. E01-interior-materials-v01); specific characters have separate work-scoped IDs, not family IDs. Do not use a person's actual name as global identity. Maintain reference manifest fields: id, family, version, role, source evidence, explicit vs unspecified decisions, permitted use, restrictions, input reference IDs/hashes, output hash, source/editor/rights notes, date, reviewer and status. Track generated artwork provenance and only use approved/licensed reference assets. Do not imply third-party studio affiliation or copy copyrighted characters. Review reference images at their intended scale; check unwanted artifacts (extra limbs, broken anatomy, inconsistent shadows, floating items, text artifacts, inaccurate species or cultural details), cutout edges and scale. Reference approval covers style/design only, not assessment-safe display. A revised reference may not silently alter a previously approved banner; generate a new version and re-review final output.

Workflow: exact IPS1 assignment -> IPS2.3 source and complete question review -> select allowed components and record exclusions -> IPS2.4 approve brief -> create/reuse reference designs as needed -> compose/render -> visual and educational review on actual output -> optimise to IPS2.1 -> bind approved asset fingerprint, question-set fingerprint and display policy -> later integration and regression tests. Component reuse never bypasses final artwork review. Any changed question, source, crop, asset or relevant policy invalidates dependent approval until reviewed. Keep the 9-passage/43-tap-question runtime gate unchanged; no new written renderer in this step. If a reference produces inconsistent identities during generation, regenerate or use controlled editing and inspect, rather than accepting approximate sameness.

## 8. Acceptance and handoff

IPS2.2 deliverables: this specification and discovery index, 297 unique entries aligned to IPS1.10, 13 environment/atmosphere families, five animal families, six human construction families and eleven proposed prop families. All reference and asset approvals are empty. No image files, actual character designs, meshes, assets, app code, curriculum or database changed. Counts from lexical metadata are a planning aid, not exhaustive semantic classification. No device tests or generation experiments were run because this step defines the production system. Human age bands, family boundaries, props, reference format and pilot backlog are proposed design decisions rather than explicit founder requirements. IPS2.3 next: prepare full question-safe scene briefs for all ten pilot assignments, including decisions to defer unsafe banners. IPS2.4: review briefs with founder before producing art. Actual asset creation and integration remain later milestones.
