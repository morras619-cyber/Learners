# RG2B — Foundation-phase semantic review checkpoint

Source: `23803a67657b99c15a8d0aa03eb6bbea4610a9a4`. Scope: all core language passages for Grades 1–3, four subjects. Afrikaans FAL Grade 1 has no passage records. Full stored passages and all linked prompts and answer representations inspected. For multiple-select, order and match formats, raw answer keys rather than every option/target were inspected; this is a genre review, not exhaustive marking validation. Existing IDs, source fingerprints, question links and all runtime code remain unchanged.

| Grade | Reviewed passages | Linked questions | Newly reviewed |
| ----- | ----------------: | ---------------: | -------------: |
| 1     |                85 |              363 |             85 |
| 2     |               128 |              634 |            124 |
| 3     |               109 |              582 |            107 |

New this checkpoint: 316 passages and 1539 linked questions. Cumulative including RG2A: 335/847 and 1623/3867. Remaining: 512 passages and 2244 questions, in Grades 4–7. RG2B is not complete.

## Primary genre changes

| ID                             | Title                       | From         | To            | Rationale                                                                                                       |
| ------------------------------ | --------------------------- | ------------ | ------------- | --------------------------------------------------------------------------------------------------------------- |
| ENGHL-G3-CORE-FLOAT-EN         | Will it float?              | instructions | mixed         | Experiment includes materials, action and observed results; questions ask about results and the result heading. |
| AFRHL-G1-CORE-MAX-AF           | Max                         | story        | description   | Describes Lisa's cat, without a developed sequence of events; align with English Max.                           |
| AFRHL-G1-CORE-VIS-AF           | Ben se vis                  | story        | description   | Describes Ben's fish and habitual feeding; questions ask about routine and characteristics.                     |
| AFRHL-G2-CORE-MAATS-AF         | Goeie maats                 | story        | description   | Habitual behaviours and conditional examples describe good friendship, not a single event sequence.             |
| AFRHL-G2-CORE-SEETOE-AF        | Ons gaan see toe            | story        | recount       | First-person sequence of a beach outing with closing reaction.                                                  |
| AFRHL-G3-CORE-KRAP-AF          | By die see                  | story        | dialogue      | Entire piece is spoken dialogue with prose attributions, not a staged script. Preserve quotation punctuation.   |
| AFRHL-G3-CORE-BIBLIOTEEK-AF    | Kom lees by die biblioteek! | notice       | advertisement | Questions explicitly call it an advertisement and ask what it wants children to do.                             |
| AFRFAL-G2-CORE-G2T3-KLEIPOT-AF | Ouma se kleipot             | story        | information   | Two paragraphs convey pottery process and celebration customs; questions ask both, not a plot resolution.       |

## Subtype refinements

- ENGHL-G1-CORE-MAX-EN: unset → character_profile. Static character description; parallel Afrikaans text uses same structure.
- ENGHL-G2-CORE-LION-MOUSE-EN: short_narrative → fable. Talking animals and explicit moral; questions assess the lesson and sequence.
- ENGHL-G2-CORE-GET-WELL-EN: unset → greeting_card. Get-well card with salutation and sender.
- ENGHL-G2-CORE-POSTCARD-EN: unset → postcard. Explicit postcard; preserve sender/recipient and original message.
- ENGHL-G2-CORE-DISH-SONG-EN: unset → song. Rhyming song with a question about ordering song lines.
- ENGHL-G2-CORE-THANK-CARD-EN: unset → greeting_card. Thank-you card, not a formal letter.
- ENGHL-G3-CORE-HELP-EN: short_narrative → moral_tale. Narrative with repeated refusals and an explicit moral; preserve original dialogue.
- ENGHL-G3-CORE-BRIDGE-EN: short_narrative → fable. Talking goat and moral transformation after kindness.
- ENGHL-G3-CORE-MAP-EN: unset → spatial_description. Map described through route and relative positions; questions assess spatial relationships.
- ENGHL-G3-CORE-TUCK-EN: unset → price_list. Price list rather than quantitative survey; preserve currency and comparison.
- ENGHL-G3-CORE-RIDDLE-EN: unset → verse_riddle. Rhyming riddle; never illustrate the solution before answer.
- ENGFAL-G1-CORE-BEACH-EN: unset → present_tense_experience. First-person beach visit with sensory description and finding a shell.
- AFRHL-G1-CORE-PLAKKAAT-AF: unset → factual_poster. Questions explicitly identify a poster; the purpose is to convey facts, not advertise.
- AFRHL-G1-CORE-GOUELOKKIES-AF: short_narrative → fairy_tale. Retelling of Goldilocks, not a generic original short story.
- AFRHL-G1-CORE-PLANTE-GEE-AF: unset → factual_list. Four items in an informative list; question asks number of items.
- AFRHL-G1-CORE-SOORTE-HUISE-AF: unset → factual_poster. Question explicitly refers to a poster; preserve three house/material pairs.
- AFRHL-G2-CORE-WATER-AF: unset → advice_list. Water-saving tips are independent imperatives rather than ordered steps.
- AFRHL-G2-CORE-HENNETJIE-AF: short_narrative → folktale. Traditional Little Red Hen retelling.
- AFRHL-G2-CORE-WENKE-AF: unset → advice_list. Numbered independent water-saving tips; not a sequence to execute.
- AFRHL-G2-CORE-GRONDSOORTE-AF: unset → comparison_table. Question refers to a table; three soil types and properties must remain distinct.
- AFRHL-G3-CORE-KAMEELPERD-AF: short_narrative → fable. Personified animals and an explicit moral about cooperation.
- AFRHL-G3-CORE-TUMI-AF: unset → editing_sample. Past first-person account used to assess deliberate spelling, capitals and punctuation errors. Never auto-correct.
- AFRFAL-G2-CORE-G2T4-VERLEDE-AF: short_narrative → framed_historical_narrative. Oupa's story about barter is framed by conversation; questions identify the story and its historical setting, without independent factual verification.
- AFRFAL-G2-CORE-G2T4-KAARTJIE-AF: unset → greeting_card. Get-well card with salutation, message and sign-off.
- AFRFAL-G3-CORE-G3T4-VAKANSIE-AF: short_narrative → prospective_narrative. Third-person preparation and anticipation of a trip; not a completed recount.

## Question-content flags (not changed)

- AFRHL Grade 2, Spaar water!: a prompt about collecting rainwater resolves to blikkie while the original text says emmer; confirm the full option set and marking before any correction.
- ENGHL Grade 3, Who will help?: the prompt about a question asked twice may not align with exact source phrasing. Confirm independently.

## Visual gate

No new runtime eligibility. In particular, genre-identification questions must not be answered by a decorative genre heading, riddle answers must not be pictured, and questions asking for colours, objects, actions, settings, sequence or other facts must not be answered by supplementary illustrations. Preserve spelling/punctuation in editing tasks. Artwork-specific and question-by-question safety review remains pending; existing approvals are not revoked. Do not use the number of records without art as a mandatory commission count.

## Next checkpoint

Continue Grade 4, then Grades 5–7. Review all remaining full passages and question prompts/answer representations, then separately validate visual answer leakage, mixed section markers and exact fingerprint reproducibility. Existing Node verification helper remains unexecuted; no CI result claimed.
