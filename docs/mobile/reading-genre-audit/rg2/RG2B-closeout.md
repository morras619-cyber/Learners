# RG2B — Semantic classification review closeout

Final review batch based on `8e3b109fe3041f4a76ddcb86cae4cc9108b3589a`: Grade 7 Afrikaans FAL, 21 passages and 121 linked questions.

- AFRFAL-G7-CORE-T1-ARTIKEL-AF: unset → opinion_article. Explicit magazine byline and reasoned personal viewpoint; retain magazine primary genre.
- AFRFAL-G7-CORE-T2-PLAKKAAT-AF: unset → advertising_poster. Product promotion with explicit visual layout, persuasive claims and small-print disclaimer.
- AFRFAL-G7-CORE-T2-VORM-AF: unset → membership_application. Structured choir membership application with fields, options and parental consent; reading only.
- AFRFAL-G7-CORE-T3-VOLKSVERHAAL-AF: folktale → fable. Talking animals and a concluding moral; linked revision question expressly identifies fable.
- AFRFAL-G7-CORE-T3-INFOGRAFIKA-AF: unset → infographic_with_social_post. Explicit graphic, column chart, icons and separate tweet.
- AFRFAL-G7-CORE-T4-KAART-AF: unset → map_description_with_rules. Spatial map description combined with explicit camp rules; preserve both.
- AFRFAL-G7-CORE-T4-EPOS-AF: unset → formal_request_email. Formal request with sender, recipient, subject and attachment label.
- AFRFAL-G7-WRITTEN-OPSOM-AANSLUITVORM-AF: unset → form_completion_instructions. Instructional guidance, not an actual form.
- AFRFAL-G7-WRITTEN-OPSOM-NOTULE-AF: unset → minutes_writing_instructions. Explains how to write minutes rather than presenting minutes themselves.

## Cumulative status

847/847 passages and 3867/3867 associated question rows reviewed (including RG2A). RG2B reviewed 828 passages and 3783 questions; 11 primary corrections and 170 subtype refinements. Remaining semantic review: zero.

| Grade | Passages | Linked questions |
| ----- | -------: | ---------------: |
| 1     |       85 |              363 |
| 2     |      128 |              634 |
| 3     |      109 |              582 |
| 4     |      129 |              503 |
| 5     |      118 |              502 |
| 6     |      122 |              622 |
| 7     |      156 |              661 |

## Content flags (not fixed here)

- AFRHL-G2-CORE-WATER-AF: The source says reënwater is collected in an emmer, but one linked question resolves to blikkie. Verify actual question ID and marking separately.
- ENGHL-G3-CORE-HELP-EN: The question 'Which question does Aaliyah ask twice?' resolves to 'Who will...?', but the source questions are 'Who will help me?' and 'Who wants tea?'. Review separately; no marking change.
- ENGFAL-G6-CORE-T4-INSTR-SPEKBOOM-EN: ENGFAL-G6-T4-02-02-Q7: prompt compares the spekboom instructions to Lerato's party directions, but the actual Grade 6 ENGFAL party directions are titled Directions to Sophie's party. Review name consistency separately; no source or marking change.
- ENGHL-G7-CORE-T3-POEM-EN: ENGHL-G7-T3-02-01-Q8: City Night has six lines with three rhyming pairs (aabbcc); keyed answer says each pair rhymes (aabb). The prose description is correct but the notation omits the final pair. Review separately; no marking change.
- AFRHL-G7-CORE-T1-GEDIG-AF: AFRHL-G7-T1-02-02-Q1: asks which line repeats in every stanza, but the final stanza changes 'die son is op' to 'die son kom op'. Written companion W2 correctly says '(amper) herhaal'. Review wording separately; no source or marking change.

## Registry consistency check

All four registries checked together: 847 unique passage IDs, 3867 unique source/question pairs, 847 targeted_genre_reviewed records, global genre counts agree, zero pending and zero runtime-eligible records. For the final batch, original passage titles and question references were checked directly against core/written banks. No source texts, answer keys, illustration fingerprints or runtime files modified.

## Gate before RG3

Semantic classification review complete. Repository-side verify.cjs has not been executed; do not treat the connector-side consistency check as a substitute. Run the repository verifier and resolve any errors before RG3. Question-content flags require separate review; per-question visual safety/answer leakage and template eligibility remain unapproved. Preserve original visual cues, data values, poetry typography, dialogue and sound cues. Forms, emails and attachments are static reading examples; never solicit real child personal data or create live contact actions. No runtime or deployment approval.
