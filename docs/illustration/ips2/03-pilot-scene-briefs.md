# IPS2.3 — Ten pilot illustration briefs

Date: 14 December 2026
Status: proposed briefs awaiting IPS2.4 founder review; no artwork created or approved.

The exact ten assignments in IPS1.10 are preserved in order. Each source passage and its linked question payloads were reviewed, including options, answer keys, hints, explanations, written models, marking points and accepted short answers where present. All 57 linked question references reconcile with the frozen production plan, including five written-bank items (four written, one type_short). The JSON brief file retains the complete source text and sorted question evidence, not just prompts. A validator compares its source and question hashes against the generated IPS1 catalogue and checks that every approval field is empty.

| Priority | Passage           | Questions | Proposed decision            | Concept                                                                                       |
| -------: | ----------------- | --------: | ---------------------------- | --------------------------------------------------------------------------------------------- |
|        1 | Die nuwe tekkies  |        11 | conditional-pre-answer-motif | A quietly lit, tightly cropped sneaker motif; not a shopping or earning scene.                |
|        2 | The party         |         6 | defer-pre-answer             | No distinctive pre-answer party scene established.                                            |
|        3 | The bike          |         4 | conditional-pre-answer-motif | A close-up of a stationary bicycle wheel and partial frame as a title motif.                  |
|        4 | Kobus se hond     |         5 | conditional-pre-answer-motif | Neutral portrait of an ordinary story dog, distinct from Learners mascots.                    |
|        5 | The surprise      |         6 | defer-pre-answer             | Preserve the surprise rather than illustrate its setup or reveal.                             |
|        6 | Die koek vir Oupa |         8 | defer-pre-answer             | No pre-answer baking scene; protect setting, cause and resolution.                            |
|        7 | The Phone         |         4 | conditional-pre-answer-scene | Neutral bus-stop establishing detail without the phone or a decision.                         |
|        8 | The Old Bicycle   |         4 | conditional-pre-answer-motif | Isolated old rusty bicycle detail from the opening object, no emotional or narrative outcome. |
|        9 | The Solo          |         5 | conditional-pre-answer-scene | Neutral performance-hall architectural detail, not an event.                                  |
|       10 | Two Seeds         |         4 | conditional-pre-answer-motif | Two dry bean seeds as a non-narrative title motif, no growth or setting.                      |

Seven conditional concepts: five close-up title motifs and two environmental details. Three deferred pre-answer banners: The party, The surprise and Die koek vir Oupa. These are not approvals. The motif approach is a deliberate compromise: a full narrative scene would convey answers in many short passages. A conditional motif may be too generic or may still cue an answer when rendered; reject it if that occurs. The deferred stories have later-only concepts but no authorized display timing. Any post-answer or teaching-only treatment requires a separate reviewed policy accounting for future questions, repeated attempts and independent evidence. Do not show an illustration simply because the current question does not test its contents.

## Common production requirements

Use IPS2.1 2:1 composition, 1920 x 960 minimum master, 1440 x 720 opaque sRGB WebP delivery, no baked text, 150 KiB target/250 KiB ceiling, consistent Learners 3D storybook rendering. Use IPS2.2 component references only when permitted by the brief; no companion mascot substituted as a narrative character. No assumed ethnicity, age, setting, clothing or event presented as a source fact. Motifs are explicitly non-narrative details, not claims that objects were arranged or events happened in a particular way. Scene-specific exclusions, camera, lighting and composition are stored in pilot-scene-briefs.json. All candidate assets, even those with neutral motifs, require inspection of the actual image against the union of linked questions and exact fingerprints before display.

## Handoff to IPS2.4

Founder must review the seven conditional concepts and three deferrals, including whether title motifs satisfy the intended immersive experience. If the founder prefers full narrative scenes for the deferred or conditional cases, develop a separate non-assessment viewing policy first; never silently relax the safeguards. Do not create final images before brief approval. No runtime allowlist expansion; no question edits, artwork, UI, backend or database changes. This step makes proposed creative decisions about focal subjects, camera and lighting; original approved visual style remains unchanged.

Commits: briefs a53ce1cccad034a41df402994c4d3a3284ccf9d9, validator 94193ab9336d2223fb15057df3194b14bc0aa49f, workflow 7dafeb286fa34fddba6465cc529cea162c0c9838. Workflow verification is separate.
