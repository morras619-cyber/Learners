# 05 App and assessment impact (CRA3, read-only trace)

No database writes, migrations, deployments or paid calls. Counts come from `scripts/audit2027/count_impact.py` (template counts) and `scripts/audit2027/count_questions.py` (individual question records, `04b-question-records.json`), run on the baseline 169afaf.

## 1. Individual question records and templates affected

| Stream / objective | Change tag | Individual records | Objectives | Templates (generators) |
|---|---|---|---|---|
| Gr 6 Maths number sentences (G6-T2-02) | moved_term | not enumerated (generator) | 3 | 6 |
| Gr 6 Maths time (G6-T4-02) | moved_term | not enumerated | 6 | 5 |
| Gr 6 Maths symmetry and transformations (G6-T3-04) | scope_reduced | not enumerated | 5 | 3 (2 objectives with none) |
| Gr 6 Maths use all four operations (G6-T4-05) | removed_from_ATP (CAPS not removed) | not enumerated | 1 | 4 |
| Gr 6 Maths probability | reinstated_caps + scope_expanded | none in repo | 0 | 0 |
| Gr 7 Maths functions and relationships (G7-T2-05) | prerequisite change (algebra before it) | not enumerated | 2 | 6 |
| Gr 7 Maths algebraic expressions | added (reinstated) | none in repo | 0 | 0 |
| Gr 7 Maths data handling (G7-T4-03) | probability added in same term | not enumerated | 12 (6 with no templates) | 7 |
| Gr 5 SS History Term 4 heritage (SSH-G5-T4) | scope_reduced (skill line) | 48 | 6 | n/a |
| Gr 5 SS Geography Term 4 (SSG-G5-T4) | assessment_only | 56 | 7 | n/a |
| Gr 7 SS History Term 3 Cape colonisation (SSH-G7-T3) | scope_reduced (detail) | 68 | 8 | n/a |
| Gr 6 SS History (all terms) (SSH-G6) | calendar_only, assessment_only | 260 | 28 | n/a |
| Gr 6 SS Geography (all terms) (SSG-G6) | calendar_only, assessment_only | 250 | 27 | n/a |

Maths note: `data/questions` contains no Maths records. Gr 6 and 7 Maths questions are generated from `grade{6,7}_maths_question_templates.json` (102 and 72 templates). One template yields many instances, so an exact instance count needs the generator run. That is not done here; the instance count is therefore NOT ENUMERATED.

Also excluded: `marking-lock.json` (safeguard file, not a question list).

## 2. Downstream dependency trace (code, read-only)

| Surface | Code location | Depends on | 2027 effect |
|---|---|---|---|
| Daily mission term | `src/missions/mission.ts` line 136 `termOf()` and line 286 (`term: {number: termOf(today)}`) | Calendar month (quarters), not school dates | **Wrong term at boundaries in 2027.** Example: 1-12 Jan (holiday) is term 1; 1-5 Apr (holiday) counted as term 2; 23-30 Sep (holiday) counted as term 3. Comment in code says this is an approximation until school term dates are in the app. Needs gazette term dates. |
| Practice Centre topics and ordering | `src/curriculum/browse.ts` (orders by `term.number`, `sortOrder`) | Topic `term` from the topic map | Moved topics (Gr 6 number sentences to T1; time to T2) change the list order. No code change needed if the map is re-imported. |
| Class-this-week picker | `src/app/account/children/[childId]/class/*` and `src/curriculum/topic-map.ts` | Topic term | Same as above. |
| Topic-map import | `src/curriculum/topic-map.ts` (term field 1-4), `src/curriculum/import.ts` | Spreadsheet term | A 2027 topic map must be a new version. Existing 2023/24 map must stay. |
| Grade profiles | `src/curriculum/grade-profile.ts` (term 1-4) | Profile term | As above. |
| Coverage tracking | `src/questions/coverage.ts` (fixed term prefixes e.g. `NST-G6-T1-`) | Objective-code prefix including term | Re-tagging a term changes coverage counts. Keep codes stable; do not renumber. |
| Exam readiness and blueprints | `src/exams/readiness.ts`, `src/exams/blueprints.ts` | Formal-task blueprint | SS mid-term and end-of-term rules (one- and two-teacher) and Gr 6 Maths task hours need review. |
| Calendar and study plan | `src/lib/calendar.ts`, `src/lib/study-plan.ts` (tests use 2027 dates) | Family calendar events | Test fixtures already use 2027 dates; no hard-coded 2026 term dates found in these files. |
| Check-up engine and evidence | `src/diagnosis/checkup.ts`, `evidence.ts` | Objective codes | Objective removal or re-tagging affects check-up coverage, not individual evidence records. |
| Learning engine (fractions v4 and teaching engine) | `src/learning/engine/policy.ts`, `rules.ts`, `sitting.ts`; `src/simulation/teach/engine-v4.ts` | Objective and skill codes | Gr 6 and 7 fraction objectives are not changed by 2027 ATPs. No direct effect found. |
| Pizza Shop gates (PS2) | Mobile branch only (`6f45555`), not on integration | Pizza curriculum profiles | Outside this audit; the mobile branch needs its own check before any merge. |
| Homework Helper, lessons, memory checks, reports | not traced to a line of code in this pass | | NOT TRACED: listed as open, see 08. |

Hard-coded 2027 dates in tests: `src/lib/study-plan.test.ts` uses Monday 1 March 2027. Those are fixtures and do not drive production term dates.

## 3. Assessment impact
- Social Sciences 2027 rules (one- and two-teacher, common assessment, mid-term and end-of-term weeks) are not represented in the repo's assessment data. Not yet compared.
- Gr 7 Maths Term 4 examination becomes a test. The repo's Gr 7 formal-task blueprint has not been compared.
- Gr 6 Maths formal tasks: hours and weeks differ from 2023/24 (for example Term 1 assignment and test hours). The blueprints in `data/exams` have not been compared line by line.

## 4. What this does not decide
Whether any question is retired, kept, or re-tagged is a founder and educator decision. No question record, template or status was changed.
