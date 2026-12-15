# RG3A — Visual presentation specification (draft for founder review)

Baseline: RG2C-v1, commit `6b54a0f3daa1af2fecd7a4b6c3a4c75176dfed92`. Registry workflow run 49535444374 completed successfully. General CI run 49535444285 failed at Prettier format:check (20 files); later CI stages did not run. PostgreSQL also logged missing database messages; not the demonstrated exit cause. No runtime release authorized.

## Scope and approval boundaries

All 847 passage-language records, 3867 linked questions and 37 frozen primary genres. This is a specification, not an approval of each renderer, passage or asset. The existing reviewed story, diary and drama treatments are the starting point; retain the founder-approved appearance, not a redesigned generic template. Other proposed treatments and variants need representative real-content previews and approval. RG2C classifications, source wording, question IDs, fingerprints, marking and assets remain untouched. No production deployment or runtimeEligible changes.

## Genre presentation matrix

| Frozen genre | Passages | Presentation | Required constraints |
| --- | ---: | --- | --- |
| story | 290 | Narrative reader | Approved 2:1 landscape artwork where individually cleared; distinguish fable, myth, legend, novel extract and other frozen subtypes. No plot resolution or moral in art. |
| poetry | 82 | Poem sheet | Quill/ink treatment, preserve stanzas, line breaks, indentation, typographic spacing; no solution imagery for riddles. |
| information | 79 | Fact/article sheet | Subtype-aware posters, research notes, factual lists and opinion articles; no invented publication or highlighted answers. |
| instructions | 40 | Procedure sheet | Preserve order, materials and warnings; no numbering of originally unordered advice, no inferred missing steps. |
| advertisement | 37 | Advert/poster | Preserve claims, prices, disclaimers and original hierarchy; no active purchase, real branding or fabricated persuasive features. |
| data | 35 | Data reader | Tables, price lists, charts or graph descriptions according to subtype. No calculated answers, invented scales or extra labels; keep original descriptions. |
| newspaper | 35 | News page | Editorial columns only when readable; exact original headline, dates/bylines if present; no invented masthead or purported news photos. |
| drama | 31 | Theatre/script | Retain approved theatre framing for stage scripts; preserve speakers and directions; radio scripts use a neutral audio-script variant, not invented stage action. |
| notice | 24 | Notice/flyer | Source-faithful event, meeting, advocacy and other notices; no invented times, contact details or active registration. |
| weather | 24 | Weather panel | Preserve dates, place, symbols, values and units only where provided; no live forecast or inferred weather. |
| recipe | 20 | Recipe card | Separate existing ingredients and method; preserve quantities and steps; no inferred measurements or recipe outcomes. |
| comic | 13 | Comic reader | Only reconstruct panels, balloons and visual evidence explicitly provided after review; retain original text descriptions and sequence. |
| dialogue | 11 | Conversation sheet | Preserve original quotation marks, prose attribution and speaker order; do not turn dialogue into drama. |
| mixed | 10 | Ordered component reader | Render frozen components in original order using matching genre treatments; preserve all source text and linked question access. |
| directions | 9 | Directions sheet | Preserve spatial wording and route steps; no invented map geometry, arrows or solved route. |
| email | 9 | Static email | Source headers, subject, body and sign-off only; no live email actions or invented sender. |
| reference | 9 | Reference page | Dictionary, glossary or other source subtype; preserve ordering and entries, no extra definitions. |
| diary | 8 | Notebook | Retain approved wooden bilingual sign, purple notebook, cream paper, binding and clipped 4:5 portrait where appropriate. Observation log uses its distinct treatment. Fix ruled-line alignment with actual wrapped text geometry. |
| report | 8 | Report sheet | Preserve source headings, evidence and findings; no invented conclusions or statistics. |
| description | 7 | Description sheet | Clear native text; portraits or objects only if they cannot supply assessed attributes. |
| map | 7 | Map reader | Use only source-defined compass, key, labels and relationships; retain descriptions, and block ambiguous or answer-revealing reconstructions. |
| review | 7 | Review card | Preserve attributed opinions, ratings and contrasts; no fabricated stars or recommendations. |
| schedule | 7 | Timetable | Preserve rows, dates, time units and exact cells; no derived durations or added entries. |
| letter | 6 | Stationery | Letters, greeting cards and postcards use their authentic subtype; no invented addresses, signature, dates or illustrations. |
| recount | 6 | Recount sheet | Preserve first-person sequence and source tense; optional non-answer-revealing art, no fabricated chronology. |
| form | 5 | Static form facsimile | Read-only fields and options exactly as source; no real child information, input, submission or prefilled answers. |
| minutes | 5 | Meeting minutes | Preserve agenda, attendance, resolutions and actions where present; no inferred outcomes. |
| message | 4 | Static message card | Preserve actual sender, wording and metadata; no invented timestamps or live messaging. |
| social_media | 4 | Static post reader | Original handles, sequence, timestamps and replies only; no real social links or active reactions; preserve embedded components. |
| cartoon | 3 | Cartoon reader | Source-defined single or multi-panel composition; no added symbolism, expressions or punchlines that answer questions. |
| mindmap | 3 | Mind map | Source-defined centre, branches and labels only; retain source notes; no inferred connections or solved blank branches. |
| infographic | 2 | Infographic reader | Source-derived labelled blocks with exact values; no additional data, computed answers or inferred graphics. |
| rules | 2 | Rules sheet | Preserve original order, wording and prohibitions; no additional rules or solved examples. |
| speech | 2 | Speech sheet | Preserve salutation, arguments and closing; no inserted audience reactions or emphasis that signals answers. |
| broadcast | 1 | Broadcast script | Preserve presenter/reporter roles, on-screen descriptions and ticker as written; no fabricated footage. |
| magazine | 1 | Magazine article | Editorial feature styling only when medium is explicit; source byline and headings only. |
| rubric | 1 | Rubric grid | Preserve criteria, descriptors and scores; no grading or calculated result. |
| **Total** | **847** | | |

## Shared design and source fidelity

- Nunito Sans; existing approved deep teal, cream, golden yellow, lavender and coral palette; premium 3D wooden signs where appropriate, but authentic document structure takes priority. No invented text on decorative art. Native accessible text, not flattened AI-generated body text.
- Bilingual headings based on frozen genre/subtype and language; do not imply a novel extract is an original short story. Do not introduce a genre label where the linked question asks the child to identify the genre. Likewise withhold revealing headings, emphasis, illustrations, labels and accessibility descriptions when they would solve a question.
- Preserve exact source characters, punctuation, meaningful whitespace, paragraphs, line order, data, and components. Distinguish source headings from UI labels. Reflow for narrow screens and larger accessibility fonts without clipping; no horizontal scrolling for ordinary prose, allow intentional structured-data navigation with accessible linear reading.
- Illustrations are optional and subordinate to assessment integrity. Verify all 31 registered associations and inspect actual image bytes/appearance, source details, question prompts and correct/incorrect options independently. Never substitute unrelated artwork; use a neutral text-first fallback if missing or unsafe. No blanket image generation or approval. Story inventory: 290, with 30 registered narrative banners reported at RG1; diary inventory: 8, one registered portrait. Reconcile current per-genre asset ownership before commissioning.
- Per-question visual decisions must include prompt, answer representation, distractors, hints, written rubrics and cross-passage dependencies. Original source clues remain intact; added visual cues must not supply a tested answer. Structured graphics that are themselves assessed source material require an independently reviewed equivalent, not an automatic conversion. If uncertain, preserve current source-faithful text delivery and block new treatment.
- Existing diary code positions rules at fixed intervals independently of wrapped paragraphs and gaps; correct using actual measured line/row geometry (or preserve a safe unruled region) before approving rollout. Test large text, wrapping, dates, portrait stacking, observation log and missing art; retain approved notebook aesthetics. No fix is claimed here.

## Open content/delivery blockers (separate remediation)

The seven RG2 flags below remain open; block visual rollout of affected items until separately resolved/reviewed. No silent edits or marking changes.

- `AFRHL-G2-CORE-WATER-AF`: The source says reënwater is collected in an emmer, but one linked question resolves to blikkie. Verify actual question ID and marking separately.
- `ENGHL-G3-CORE-HELP-EN`: The question 'Which question does Aaliyah ask twice?' resolves to 'Who will...?', but the source questions are 'Who will help me?' and 'Who wants tea?'. Review separately; no marking change.
- `ENGFAL-G6-CORE-T4-INSTR-SPEKBOOM-EN`: ENGFAL-G6-T4-02-02-Q7: prompt compares the spekboom instructions to Lerato's party directions, but the actual Grade 6 ENGFAL party directions are titled Directions to Sophie's party. Review name consistency separately; no source or marking change.
- `ENGHL-G7-CORE-T3-POEM-EN`: ENGHL-G7-T3-02-01-Q8: City Night has six lines with three rhyming pairs (aabbcc); keyed answer says each pair rhymes (aabb). The prose description is correct but the notation omits the final pair. Review separately; no marking change.
- `AFRHL-G7-CORE-T1-GEDIG-AF`: AFRHL-G7-T1-02-02-Q1: asks which line repeats in every stanza, but the final stanza changes 'die son is op' to 'die son kom op'. Written companion W2 correctly says '(amper) herhaal'. Review wording separately; no source or marking change.
- `AFRHL-G7-CORE-T4-GRAFIEK-AF`: AFRHL-G7-T4-02-04-W1 calls 14/32 the majority (largest category, not a majority); Q3 and W1 imply daily reading frequency, but the survey asks what learners read most at home. Review separately.
- `AFRHL-G7-CORE-T4-KENNISGEWING-AF`: AFRHL-G7-T4-02-02-Q8 compares this notice with the separate Ekoklub minutes. Verify both passages are available at question time; no source or marking change.

## Execution and acceptance gates

1. RG3A: founder reviews presentation matrix and priorities. Coverage check: exact frozen vocabulary, 37 rows, total 847. No new runtime routing.
2. RG3B: inventory actual renderers/assets and approved references; preview real source examples for each genre and meaningful subtype, including narrow and large-text English/Afrikaans cases. Start with diary line alignment and existing short story/drama regressions, then poetry, newspaper and information (largest remaining high-impact groups). Every proposed design needs explicit visual approval, not just a passing test.
3. RG3C: record per-passage/linked-question visual eligibility, source and question fingerprints, renderer version, asset identity/hash, review result, reasons for withholding enhancements, and unresolved flags. Coverage must reconcile 847 passages and 3867 question IDs. Inspect 31 registered art assets; explicitly decide what additional artwork is necessary, not all missing art by default. Written and exam delivery must be reviewed separately before activation.
4. RG3D: implement approved templates in the actual mobile app in controlled batches. Exact identity matching, conservative fallback, lossless source reconstruction, no marking changes, no answer leakage, stable navigation, accessibility and device screenshots. Verify freeze, targeted tests, full CI, and founder preview before rollout. Do not merge/deploy or enable unapproved records.

## Status

RG2C repository verification: passed. RG3A draft matrix: 37/37 genres, 847/847 records by aggregate count. Individual visual approvals, per-question checks, actual asset inspection and runtime implementation: not complete. General CI formatting failure remains open; address separately without modifying frozen semantic content and rerun all checks.
