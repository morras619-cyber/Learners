# CRA6 compatibility pilot: permanent learning skills for the existing fraction skills

Status: **prepared, proposed only (17 December 2026).** The founder approved preparing this pilot:
"Prepare CRA6 mappings for the existing fraction skills as the first compatibility pilot."

- Nothing is written to any database.
- Nothing is approved or active.
- No curriculum version changes.
- No question, template, diagnostic code or MTL ID is renamed or removed.

## What it is, in plain words

Today the fraction check-up and the teaching engine name each skill by a **diagnostic code** such
as `FR6-ADDSUB`. Those codes belong to one curriculum version ("2026 ATP"). If the 2027 version
renames or splits a skill, anything keyed only by the code could silently lose its link.

The approved fix is a **permanent learning-skill key**, such as
`maths.fractions.add_subtract_related_denominators`, that never changes between versions. Each
version's diagnostic skills and objectives then point at the permanent key. MTL's own difficulty
IDs (`FR-001` to `FR-011`) stay exactly as they are; they reach a learning skill through the
diagnostic codes they already list.

This pilot proposes those keys and links for the ten fraction skills that exist today.

## Files

| File                                                   | What it is                                                            |
| ------------------------------------------------------ | --------------------------------------------------------------------- |
| `data/curriculum/learning-skills/fractions-pilot.json` | the proposed skills, links, and a read-only copy of MTL's skill lists |
| `src/curriculum/learning-skills-pilot.ts`              | reads and checks the file (Zod), `learningSkillFor(code)`             |
| `src/curriculum/learning-skills-pilot.test.ts`         | 7 tests (below)                                                       |

## The proposed keys

| Diagnostic code (2026 ATP) | Permanent learning-skill key                        | Objectives linked (from the diagnostics file) |
| -------------------------- | --------------------------------------------------- | --------------------------------------------- |
| FR5-COMPARE                | `maths.fractions.name_and_compare`                  | G4-T3-02-01, G4-T3-02-02, G5-T2-03-02         |
| FR6-COMPARE                | `maths.fractions.compare_and_order`                 | G6-T2-05-01                                   |
| FR5-EQUIV                  | `maths.fractions.equivalent_simple`                 | G4-T3-02-06, G5-T2-03-08                      |
| FR6-EQUIV                  | `maths.fractions.equivalent_related_denominators`   | G6-T2-05-07                                   |
| FR5-ADDSUB                 | `maths.fractions.add_subtract_same_denominator`     | G4-T3-02-04, G5-T2-03-03                      |
| FR6-ADDSUB                 | `maths.fractions.add_subtract_related_denominators` | G6-T2-05-02                                   |
| FR6-MIXED                  | `maths.fractions.add_subtract_mixed_numbers`        | G6-T2-05-03                                   |
| FR5-OF                     | `maths.fractions.unit_fraction_of_whole_number`     | G5-T2-03-05                                   |
| FR6-OF                     | `maths.fractions.fraction_of_whole_number`          | G6-T2-05-04                                   |
| FR6-PERCENT                | `maths.fractions.fractions_and_percentages`         | G6-T2-05-06, G6-T2-05-08                      |

Rules the keys follow:

- They name **the skill, not a grade or a version**. The database rule allows lower-case words
  and dots only, no digits, so `maths.fractions.grade6` is impossible.
- Each FR5 skill keeps its own key. It is a different (earlier) skill, not a weaker version of
  the FR6 one.

Links, 25 in total, all `proposed`:

- **10 diagnostic-skill links**, `same_skill`: each learning skill is defined from that
  diagnostic skill.
- **15 objective links**, `overlaps`: taken unchanged from each diagnostic skill's own objective
  list in `data/diagnostics/grade6_fractions.json`. `overlaps` is the weakest claim the database
  allows; it never lets mastery pass from one to the other. A reviewer confirms or strengthens
  each link (to `same_skill`, `narrower` or `broader`) against the ATP wording and page, as CRA5E
  requires. I did not decide that.

## How MTL's IDs resolve

MTL's difficulties (branch `wraggies-first-day-diagnostic`, commit `a344870`, version
`MTL1-fractions-draft-1`, read only) list the diagnostic codes they apply to:

| MTL ID | Diagnostic codes                           | Learning skills                                                                              |
| ------ | ------------------------------------------ | -------------------------------------------------------------------------------------------- |
| FR-001 | FR5-COMPARE, FR6-COMPARE, FR5-OF, FR6-OF   | name_and_compare, compare_and_order, unit_fraction_of_whole_number, fraction_of_whole_number |
| FR-002 | FR5-COMPARE, FR6-COMPARE, FR5-OF, FR6-OF   | same four                                                                                    |
| FR-003 | FR5-COMPARE, FR6-COMPARE                   | name_and_compare, compare_and_order                                                          |
| FR-004 | FR5-EQUIV, FR6-EQUIV, FR6-ADDSUB           | equivalent_simple, equivalent_related_denominators, add_subtract_related_denominators        |
| FR-005 | FR5-ADDSUB, FR6-ADDSUB                     | add_subtract_same_denominator, add_subtract_related_denominators                             |
| FR-006 | FR5-ADDSUB, FR6-ADDSUB                     | same two                                                                                     |
| FR-007 | FR6-MIXED                                  | add_subtract_mixed_numbers                                                                   |
| FR-008 | FR5-OF, FR6-OF                             | unit_fraction_of_whole_number, fraction_of_whole_number                                      |
| FR-009 | FR5-COMPARE, FR6-COMPARE                   | name_and_compare, compare_and_order                                                          |
| FR-010 | FR6-ADDSUB, FR6-MIXED, FR6-OF, FR6-PERCENT | four FR6 skills                                                                              |
| FR-011 | FR6-PERCENT                                | fractions_and_percentages                                                                    |

The pilot file keeps a copy of these lists so the test can check them without reading the MTL
branch. When MTL5B changes its file, the copy is refreshed by hand. It is never edited to make a
test pass.

## What the tests check

1. The file is consistent: no duplicate keys or links, every link names a known skill, and
   everything is still `proposed`.
2. Every one of the ten diagnostic skills has exactly one learning skill.
3. The objective links are exactly the diagnostics file's objective lists, no more and no fewer.
4. Every linked objective exists as a Mathematics objective in the 2026 topic maps.
5. Every skill the teaching engine's fraction pack covers resolves to a learning skill.
6. All 11 MTL IDs are present, and every diagnostic code they name resolves.
7. Keys that break the database rule (digits, capitals, no dot) are refused.

Database check: the rows were also inserted into a throwaway local PostgreSQL 18 database that had
the release-candidate rules. None was refused. Approving them was not tried. Evidence:
`docs/specs/cra5e3/evidence/cra6-pilot-insert-pg18.txt`.

## What happens next (each step needs your approval)

1. **Review.** A reviewer (the `cra6-reviewer` role or you) reads each key, title and description,
   and each objective link against the ATP page, and confirms or changes the relation.
2. **Write the rows.** A one-off import adds the skills and links as `proposed` to the shared
   database. This needs A2's workflow and your approval of that run. Nothing becomes active.
3. **Approve.** Approved skills are frozen by the database. Links become `verified` only for
   approved skills.
4. **Use.** At the integration milestone, MTL looks up a child's difficulty through
   `learningSkillFor(code)`, against the database, not this file.

## Open questions for the reviewer

- **FR5 / FR6 split.** Should FR5-COMPARE and FR6-COMPARE stay separate permanent skills, as
  proposed? The alternative is one skill with grade-specific objectives. Separate keys are safer,
  because merging later is possible but splitting an approved skill is not.
- **Grade 4 links.** FR5 skills link to Grade 4 objectives, because the diagnostics file lists
  them. The reviewer should confirm the Grade 4 wording.
- **Percentages.** `fractions_and_percentages` links two objectives. One may be `broader`
  (percentages beyond fractions).
