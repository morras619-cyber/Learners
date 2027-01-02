# MIF1 review passes (20 December 2026)

**What this is.** The adversarial review passes run on the MIF1 work: the Wraggies Pedagogical
Framework (`docs/standards/wraggies-pedagogical-framework.md`), the skill and prerequisite map,
the difficulty registry and the intervention-record rules. **Every pass was run by an AI agent.
This is AI-checked, not teacher review and not approval.** No qualified human teacher has seen
this work yet.

Each reviewer was a separate agent from the writer (the main session), was told to look for
faults rather than confirm, and had read-only tools. After each run `git status` was checked:
no reviewer changed a file (two reported seeing `.prettierignore` and `PROJECT_STATUS.md`
change during their run; those were the main session's own MIF1 edits).

| Pass                          | Reviewer agent (AI)                         | Looked at                                                                        |
| ----------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------- |
| Mathematical accuracy         | subject-specialist                          | WPF arithmetic and CAPS quotes, misprint list, register, registry, test fixture  |
| Pedagogical suitability       | learning-designer (reviewer only)           | WPF principles, teaching design, intervention-record rules (with a probe script) |
| Developmental appropriateness | learning-designer (reviewer only), same run | Grade profiles against standards 1.1 and the CAPS quotes                         |
| Curriculum compliance         | curriculum-researcher                       | Every ATP prior-knowledge link in the skill map                                  |
| English and Afrikaans         | language-accessibility                      | WPF wording, check messages, registry titles (EN and AF)                         |

The learning-designer did not write any of this work, so it could review it. For future
intervention records it writes, it cannot review them (WPF section 7).

---

## Mathematical accuracy (subject-specialist)

Verdict: HUMAN REVIEW REQUIRED. The framework's arithmetic is correct; every CAPS misprint it
lists is real (checked with `pdftotext` at the printed page).

| #   | Finding                                                                                                   | Outcome                                                         |
| --- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 1   | SP p.57 has a second misprint ("if 1 m = 10 cm then 1 m3 = 1 000 000 mm3"); give the correct form of each | Fixed: WPF section 9                                            |
| 2   | 85 484: the units column is printed as 14; IP pp.223-224 give 85 483 correctly                            | Fixed: WPF section 9                                            |
| 3   | "3/4 of 20" example read as the only method                                                               | Fixed: WPF 6.1 says other valid orders are accepted             |
| 4   | Black & Wiliam (1998) journal title incomplete                                                            | Fixed (still unverified)                                        |
| 5   | Hiebert & Lefevre, Rittle-Johnson et al. do not support "before"                                          | Fixed: register wording, principle 2; open question (section 9) |
| 6   | Chi et al. (1989) is correlational, adults                                                                | Fixed: register wording; candidate citations listed, unverified |
| 7   | Rohrer & Taylor (2007) is college students, not transfer                                                  | Fixed: register wording                                         |
| 8   | Several studies are adults or not maths                                                                   | Fixed: population noted in each "Used for"                      |
| 9   | Ng & Lee describe use, not effect; Barnett & Ceci is a taxonomy                                           | Fixed: register wording; teacher-review (citation check)        |
| 10  | FR-003 title hides the key fact; WHOLE_NUMBER_THINKING also fits FR-004 and FR-009                        | Open question (MTL owns titles), WPF section 9                  |
| 11  | FR-005 title names the procedure; the Afrikaans is an instruction to make the error                       | Open question (MTL owns titles); teacher-review (Afrikaans)     |
| 12  | FR-010 holds codes that are not about choosing the operation                                              | Open question (MTL owns titles); teacher-review                 |
| 13  | Mix-up codes can show more than one difficulty; FR-009 holds none                                         | Teacher-review line (below); MIF2 diagnostic mapping            |
| 14  | Fixture transfer question "Which is more: 3/6 or 1/2?" has no right choice                                | Fixed: test fixture names the whole and allows "the same"       |

## Pedagogical suitability and developmental appropriateness (learning-designer, reviewer only)

Verdict: HUMAN REVIEW REQUIRED for the framework and grade profiles; FAIL for the first version
of the intervention-record rules (a probe showed a generic record passing). The rules were
rewritten; `src/teaching/intervention-record.test.ts` now has a failing case for each gap.

| #   | Finding                                                                        | Outcome                                                                                                                                    |
| --- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | The check straight after teaching cannot be independent (`afterTeaching`)      | Fixed: last step is "unprompted practice"; `independentCheck.when` must be "later-sitting"; test                                           |
| 2   | "Different way" compared only pictures, only with the immediate base           | Fixed: `changes`, `whyFirstMayHaveFailed`, strategy compared across the whole chain; tests                                                 |
| 3   | Representation list mixed mode and model; no context                           | Fixed: split into mode, model and context                                                                                                  |
| 4   | A generic 40-character rationale passed                                        | Fixed: rationale fields (thinking, why, mix-up codes, not-for); WPF wording; test                                                          |
| 5   | Check could be the worked example with new numbers                             | Fixed: `differsBy` must include more than numbers; `revealsMixUps`; test                                                                   |
| 6   | Transfer could repeat the check                                                | Fixed: `unfamiliarBecause`; identical text refused; test                                                                                   |
| 7   | Record owned the later-check delay (second copy of a Brain threshold)          | Fixed: delay removed; the Brain's rule decides; test                                                                                       |
| 8   | "Two approaches, then refer" was a new threshold                               | Fixed: WPF 6.2 step 6 cites `RULES.rounds`, early help and referral                                                                        |
| 9   | Wrong file cited for the persistent-difficulty counter                         | Fixed: `src/learning/early-help.ts`                                                                                                        |
| 10  | Fading allowed [full, none]; never-add-back stated as research                 | Fixed: a partial or prompt step required; labelled a design choice; start-at-prompt allowed                                                |
| 11  | Four "shows" forced a procedure onto ideas                                     | Fixed: concept form; open question to confirm                                                                                              |
| 12  | Developmental fit not checked against grades                                   | Fixed: one band; Foundation needs concrete or picture, no fraction symbols; test. Skill-map grade check: deferred to MIF2 (no records yet) |
| 13  | Approval given to the teacher, and the record could say "approved"             | Fixed: founder approves; record status is draft or in_review only; open question                                                           |
| 14  | Teacher reviews unnamed; Afrikaans first-language not recorded                 | Fixed: `role` and `firstLanguageAfrikaans`; tests                                                                                          |
| 15  | A fixed, re-reviewed record could never leave draft; stale reviews counted     | Fixed: latest review of the current `recordVersion`; tests                                                                                 |
| 16  | Writers could review their own work                                            | Fixed: `writtenBy`; self-review refused; WPF review table note; test                                                                       |
| 17  | Registry check skipped by default                                              | Fixed: the registry is a required argument                                                                                                 |
| 18  | Curriculum citation needed only a matching word                                | Fixed: a page is required; test                                                                                                            |
| 19  | Labels could read as "this works"                                              | Fixed: WPF section 2                                                                                                                       |
| 20  | Principle 10 could allow later-grade work                                      | Fixed: challenge within the grade's objectives only                                                                                        |
| 21  | Principle 2 overstated CAPS                                                    | Fixed: "CAPS guidance is consistent with this", with pages                                                                                 |
| 22  | Foundation default treated Grades 1-3 as one; allowed fraction symbols         | Fixed: Grade 3 default, no fraction symbols; teacher-review (Foundation Phase teacher)                                                     |
| 23  | No default for Grade 1 reading or the Grade 4 language change                  | Open question (WPF section 9); teacher-review (Intermediate Phase teacher)                                                                 |
| 24  | Missing principles: refer, patience and anxiety, language, explaining thinking | Open question (WPF section 9)                                                                                                              |
| 25  | Tests proved the rules, not the gaps                                           | Fixed: a failing case for each probe gap                                                                                                   |

## Curriculum compliance (curriculum-researcher)

Verdict: HUMAN REVIEW REQUIRED. All 207 ATP statements match the ATP pages word for word; every
link points to a real, earlier objective; the 346 matches agreed with the map. 28 findings:

| Finding                                                                                                       | Outcome                                                   |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 7 "same" labels on "Use any two techniques" objectives overclaim (the technique is optional)                  | Fixed: relabelled "part"                                  |
| 4 more relabels (two missing "order"; two "related" that are "part")                                          | Fixed                                                     |
| The "why" for G5-T1-02 index 0 said "not the 10 table" (false: only 10 x 10 is missing)                       | Fixed                                                     |
| 5 missed links (G4-T1-05[1], G5-T1-05[2] twice, G4-T1-03[5], G4-T4-03[0])                                     | Fixed: added                                              |
| G6-T3-03[0] linked to sorting by sides, which cannot tell a square from a rectangle                           | Fixed: removed; reason names the CAPS Grade 5 content     |
| G7-T1-04[3] reason incomplete (rounding decimals is CAPS Grade 7 content)                                     | Fixed                                                     |
| The note "Grade 1-3 ATPs print no prerequisite statements" is false (they print PREVIOUS KNOWLEDGE)           | Fixed in the links file, the map and WPF 4; open question |
| G5 p.4 pattern prerequisites in the Geometric column; G5 p.9 length under Capacity; G6 p.4 3-D under Symmetry | Open question (kept where the import put them)            |
| CAPS-versus-ATP gaps (Grade 4 multiplication facts, Grade 5 squares and angles, rounding decimals)            | Open question (WPF section 9)                             |
| Grade 6 statements are 2023/24, matched to 2026 Grade 5 objectives                                            | Open question: insufficient evidence                      |

After the fixes: 192 statements matched, 15 with a reason. All links stay
`ai-proposed-not-teacher-reviewed`.

## English and Afrikaans (language-accessibility)

Applied before the other passes: the "Words used here" box; the generic-hint sentence; the
referral wording; the full refused-when list; the first-language Afrikaans teacher; "listed by an
AI agent from memory"; "3 kwarte"; clearer check messages.

Not applied, because the MTL owns the titles and MIF1 changes no MTL title (teacher-review by a
first-language Afrikaans teacher):

- FR-005 af "Tel die tellers én noemers bymekaar" reads as an instruction to make the error, and
  KABV uses "tellers" for counters in the Intermediate Phase. Suggested: "Tellers en noemers word
  albei bymekaargetel" (en "Adding the numerators and also the denominators"), or the
  subject-specialist's "Breuke optel asof die teller en noemer aparte heelgetalle is".
- FR-009 "breukgroottes" is not a KABV term; suggested "Vergelyk en orden breuke volgens grootte"
  (en "Comparing and ordering fractions by size"; "magnitudes" is jargon).
- FR-004 "ander stukke" → "verskillende breukdele".
- FR-002 → "Ewe groot dele en om die geheel te herken".
- FR-006 and FR-008 are imperatives; "gemene noemer" is not in the KABV Intermediate Phase;
  KABV uses "bepaal". Suggested: "Die gebruik van 'n gemene noemer", "'n Breuk van 'n hoeveelheid
  bepaal".
- FR-007 "hergroepering" is not in the KABV Intermediate Phase.
- FR-010 "woordprobleem" is not in the KABV Intermediate Phase; KABV says "probleme in konteks"
  or "woordsom".
- Title style: should every title be a noun phrase naming the idea? (open question)

Also noted: a minimum length cannot catch generic wording. The rationale now has named fields
and the pedagogy pass judges it; a banned-phrase test is possible later.

---

## Teacher-review lines (for a qualified human teacher)

1. Foundation Phase teacher: the Grade 1-3 defaults in WPF 3.1 (pictures, reading, Grade 3
   move to number sentences, fraction names in words).
2. Intermediate Phase teacher: Grade 4 reading load after the change of language of learning.
3. First-language Afrikaans teacher: the Afrikaans titles of FR-002 to FR-010 (above).
4. Mathematics teacher: for each mix-up code, list the other difficulties it can also show; a
   single code should not route to one lesson without a distinguishing question (MIF2).
5. A person checks each research-register citation against its source and its "Used for" line;
   none is verified.
6. A teacher checks every ATP prior-knowledge link (all are `ai-proposed-not-teacher-reviewed`),
   and supplies Grade 1-3 prerequisites, which the ATPs do not print.
