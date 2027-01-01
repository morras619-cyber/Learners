# UEI1: what Wraggies can find out, teach and check, objective by objective

The one authoritative coverage register for Universal Educational Intelligence (#6, FD-0123), for independent review.
Read from `integration` at `71b1937fb65ef412e6d3d2c96686146e361378e8`, content version
`5425d6abe9292d611281937da2011861b69e930d2aba34ef59d05531b7b2718f`. Nothing in the app, its questions, its rules or any
database was changed. Six separate audits were made; Claude joined them, settled where they disagreed and checked the
claims named below in the code.

| File                                                                                                                                                 | What it holds                                                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [register.csv](register.csv)                                                                                                                         | One row for each of the 7,276 objectives                                         |
| [UEI2 and UEI3 specification](../../specs/uei2-uei3-specification.md)                                                                                | What to build next, the pilot, the tests                                         |
| [content-findings.md](content-findings.md)                                                                                                           | Questions and sources a teacher or language reader should look at                |
| [audits/architecture.md](audits/architecture.md)                                                                                                     | Guards, callers, versions, frozen files, dependencies                            |
| [audits/evidence-teaching.md](audits/evidence-teaching.md)                                                                                           | What counts as evidence, teaching coverage, time to help, baseline               |
| `audits/` [maths](audits/mathematics.md), [Afrikaans](audits/afrikaans.md), [English](audits/english.md), [other subjects](audits/other-subjects.md) | The subject audits as written. Where they differ from this page, this page holds |

## 1. In short

- **Corrected after ChatGPT's review (1 January 2027).** The levels used to follow links in the data. Now made-up children play the app's
  own functions, and a level is given only for what they reached. That lowered 9 objectives and showed two defects (section 6, points 10 and 11).
- **7,276 objectives**, each in the register once. The app can ask about **3,587** of them (49%). The other 3,689 are mostly
  listening, speaking, making, moving and other classroom work that a screen should not pretend to test.
- For **3,540** the app offers ordinary practice. It can notice that a child finds the topic hard, but not why.
- For **40** maths objectives a check-up showed a gap in one named skill.
- For **7** objectives (Grade 6 fractions) it named a likely mix-up, taught it, checked it alone and checked it again later.
- **No objective** has transfer to a new kind of task, a teacher's review or evidence from real children. Every objective has
  the status draft in a freshly filled database.

These are numbers about software and drafts. They do not say that children learn.

## 2. The levels, one rule for every subject

The audits used different rules: one called narrow language objectives C2, another gave C4 to maths skills whose reason can
never be named. The register uses one rule, worked out by the script, not by opinion.

| Level | The register gives it when                                                                                                                                                  | Objectives |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------: |
| C0    | No ordinary round can ask it                                                                                                                                                |      3,689 |
| C1    | An ordinary round can ask it. The general "finds this hard" signal exists, in every subject alike                                                                           |      3,540 |
| C2    | Also: in play, a check-up asked **this objective's own question** and named a gap in its skill, in English and in Afrikaans. The reason is not known                        |         40 |
| C3    | Likely reasons are told apart, but not yet taught and checked                                                                                                               |          0 |
| C4    | Also: wrong answers to **this objective's own questions** led to a likely reason, the lesson was shown in the child's language, and "show what you learnt" was passed alone |          7 |
| C5    | Also used later, in a new kind of task, and reported as one story                                                                                                           |          0 |

**Reached, held or not known.** The `reach...` columns keep these apart for every row, with the languages in which each step was seen:

| Column                         | Words used                                                                                                                                                |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `reach`                        | `reachable` 3,587; `classroom only` 3,496; `held (sensitive topic)` 50; `no question` 138; `questions exist, never offered` 5                             |
| `reachGap`, `reachReason`      | the languages, the mix-ups really named, or `not seen`                                                                                                    |
| `reachLesson1`, `reachLesson2` | the languages in which that explanation was shown, `held` (two skills' second explanation), or `not seen`                                                 |
| `reachAlone`, `reachLater`     | "show what you learnt" passed; the later check counted, or `asked, but not counted`                                                                       |
| `journey`                      | `unknown (not played here)` for fractions; `refused under v4.3` for the other 14 drafts                                                                   |
| structural only                | `checkupSkills`, `checkupItems`, `packs`, `mixUpCodes`, `lessonKinds`, `questionsWith...`: what stands in the data. They never raise a level on their own |

- **How it was played** (`scripts/review/uei1-reach.ts`): every topic, in both languages, with the founder's hold list on, drafts allowed and a fixed
  clock. For every target skill one child who keeps getting it wrong, fails the first explanation and then learns; and one child for each mix-up its
  questions can show. It is software behaviour. It does not show that a child learns.
- **Not played:** screens, the phone, the parent's pages, the step-by-step journey, and a child who answers at random. With drafts off, as in
  production today, nothing at all is reachable, because every objective is a draft in a freshly filled database.
- 35 objectives at C1 are also asked as an earlier step of a check-up, usually one from a later grade.
- The subject audits proposed 374 language objectives as C2 because they name one sound or rule. That is a useful list of where a
  language skill could begin, and it is kept in the audits. It is a judgement, so it is not a level.
- The 7 at C4 are not complete: two second lessons are held, and eight mix-ups have too few questions to start a journey.

## 3. Totals

| Subject                             |       All |        C0 |        C1 |     C2 |    C4 |
| ----------------------------------- | --------: | --------: | --------: | -----: | ----: |
| Mathematics                         |     1,037 |       138 |       852 |     40 |     7 |
| Afrikaans Home Language             |     1,139 |       679 |       460 |      0 |     0 |
| Afrikaans First Additional Language |     1,297 |       840 |       457 |      0 |     0 |
| English Home Language               |       833 |       493 |       340 |      0 |     0 |
| English First Additional Language   |     1,290 |       794 |       496 |      0 |     0 |
| Natural Sciences and Technology 4–6 |       213 |         1 |       212 |      0 |     0 |
| Natural Sciences 7                  |       140 |        11 |       129 |      0 |     0 |
| Technology 7                        |        37 |         7 |        30 |      0 |     0 |
| Geography 4–7                       |       126 |        12 |       114 |      0 |     0 |
| History 4–7                         |       117 |        15 |       102 |      0 |     0 |
| Economic and Management Sciences 7  |        35 |         3 |        32 |      0 |     0 |
| Life Skills 1–6                     |       844 |       587 |       257 |      0 |     0 |
| Life Orientation 7                  |        34 |        26 |         8 |      0 |     0 |
| Dance 7                             |        25 |        13 |        12 |      0 |     0 |
| Drama 7                             |        34 |        18 |        16 |      0 |     0 |
| Music 7                             |        31 |        20 |        11 |      0 |     0 |
| Visual Arts 7                       |        44 |        32 |        12 |      0 |     0 |
| **All**                             | **7,276** | **3,689** | **3,540** | **40** | **7** |

The script prints the same table by grade (`--totals`).

**How much of an objective a screen can ask:** full 1,290, part 2,302, none 3,634, held 50 (sensitive topics, waiting for the
founder, a teacher and a lawyer). "Full" is an upper limit: it means every part named in the wording has a question, not that
range and difficulty were judged. No language objective is "full".

**Questions in use:** 21,631 to tap, 93 typed words, 623 written, and 1,054 maths patterns that make new questions. Written ones
count only in practice tests and wait for the marking work (#130).

**Baseline and target are separate.** The baseline denominator for any claim is the 3,587 objectives an ordinary round can ask. The target is not
"all at C5": for the 3,634 "none" objectives the right answer stays "a teacher or parent sees this". No target number is proposed.

## 4. What holds true for every row

To keep the register readable, these are said once:

| Field of the contract          | Value for every row                                                                                                                               |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Curriculum version in the app  | Labelled "2026 ATP" throughout. The real document is in `sourceDocument` and is often older (question 321)                                        |
| Teacher and language review    | None. An AI check is not a teacher's review                                                                                                       |
| Evidence from real children    | None                                                                                                                                              |
| Marking                        | The app marks tap, typed and maths answers by rule or stored answer. Written answers: #130                                                        |
| Rules version                  | v4.3 by default. Recorded preview: `v4.3-b51-joined`, which only changes Grade 6 fractions                                                        |
| Routes                         | Practice, help, memory challenge and tests on website and phone. Check-ups for the 15 maths topics on both. Parent Brain page: website, fractions |
| Shown only with drafts allowed | Every lesson. In production settings there is no lesson at all today                                                                              |
| Exam scope                     | What the parent ticks (LE5.08). The register adds no exam claim                                                                                   |
| Mix-up codes on questions      | 2,299 different codes, written with the questions. None is validated; 1,225 occur on one objective only                                           |

`questionsWithLesson` counts real lessons, never a clue made from the question itself. For maths patterns see
[evidence-teaching.md](audits/evidence-teaching.md), section 3C.

## 5. Real sources (the "2026 ATP" label is not one document)

| Real source        | Objectives | Where                                                                                          |
| ------------------ | ---------: | ---------------------------------------------------------------------------------------------- |
| 2021 revised plan  |      3,130 | English and Afrikaans, Grades 1 to 3, except below                                             |
| 2023/24 plan       |      2,737 | Languages 4 to 7; maths 1 to 3, 6 and 7; Social Sciences; Life Skills 4 to 6; most of Grade 7  |
| CAPS 2011, English |        653 | Life Skills 1 to 3 (596); English Home Language Grade 2 Term 3 (57)                            |
| 2026 plan          |        507 | Maths 4 and 5; Natural Sciences (and Technology) 4 to 7                                        |
| KABV 2011          |        249 | Afrikaans Home Language Grade 3 (215); Afrikaans First Additional Language Grade 1 Term 4 (34) |

Whether the 2023/24 maths plans still hold for Grades 6 and 7 in 2027 is open (`caps-atp-discrepancies.json`, D-22).

## 6. The gaps that matter most to a child

1. **A parent could be told that a child holds a hurtful belief, from two taps on a story.** Life Skills and Life Orientation
   label wrong options with codes such as "thinks one culture's way is the only proper one". The parent page shows a code that
   came back twice, in any subject (`src/dashboard/parent-parts.ts:110-121`), and so does the evening help note
   (`src/exams/help-tonight.ts:161-184`). Checked in the code; no screen was seen doing it. First safeguard in the specification.
2. **The same second explanation is given again.** In the check-up loop round 2 and round 3 both open explanation 2, and so does
   the round after the 14-day rest (`src/diagnosis/progression.ts:304,341`). Two earlier skills have only one explanation.
3. **Most wrong answers outside maths have no lesson behind them:** 57% of 29,150 question views (English and Afrikaans counted
   apart) give only the hint and the explained answer.
4. **Ordinary practice never leads to a reason.** In maths patterns the wrong options carry none; elsewhere the codes are
   stored but have not been validated.
5. **14 of the 15 drafted journeys cannot start** under v4.3 (question 297, accepted until #51). The check-up loop does work there.
6. **One language objective in Grades 4 to 7 often covers many points,** so a low score cannot show which one is hard.
7. **Eight questions per objective is one look and one repeat.** It is not enough for teaching, a check alone and a later check.
8. **The 14 skills outside fractions have no check in a new kind of task;** forms are drafted for some and switched off.
9. **No prerequisite is verified.** Maths has AI-checked proposals; no other subject has any.
10. **One check-up skill can never show a gap** (found in play): Grade 5, multiplying a 3-digit by a 2-digit number. Its check-up asks one kind of
    question and the rule needs two kinds, so a child who is always wrong stays "not enough answers". Three objectives went from C2 to C1. It needs a
    second kind of question (content, draft, a maths teacher), not a lower rule.
11. **The later check can be asked and never count** (reproduced in play): Grade 1, adding and taking away to 5. There are so few sums that a question
    comes back as one the child has seen. The report leaves it out, the scheduler counts it, and the child waits for ever. This is S3 in the specification.
12. **Five objectives have questions no round opens:** two revision topics in Technology 7 and one assessment topic each in Drama, Music and Visual Arts 7.
    Their 8 questions each are written but the app lists only ordinary topics.

## 7. Where the audits disagreed, and what was decided

| Matter                         | The difference                                                             | Decision                                                                                                                                           |
| ------------------------------ | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Levels                         | Three different rules for C2 and C4                                        | One rule (section 2)                                                                                                                               |
| First maths area               | Decimals (two audits); Grade 4 division (one)                              | Grade 6 comparing decimals. It is the only candidate whose existing questions tell two opposite, researched reasons apart. Division is the reserve |
| First language area            | Afrikaans plurals; English time of the verb; one English Grade 4 objective | Afrikaans plural spelling, Grade 3. All 40 questions were read by Claude; two methods exist; the rule is in the plan. English is next              |
| Questions with a lesson        | The older inventory gives lower numbers                                    | Counted again by the script; the inventory is older than the code                                                                                  |
| Typed words counted as taps    | Found by three audits in Claude's first list                               | Corrected: 93 typed                                                                                                                                |
| "The draft journeys can start" | `feature-switches.md` and two code comments say so                         | The code refuses them. The switch register is corrected; the comments follow (specification, S0)                                                   |
| Two reported-speech questions  | Called unfair                                                              | Less certain; see content-findings                                                                                                                 |

## 8. Checked again by Claude, and not established

**Checked in the code or files:** every guard named in the specification; both parent mix-up readers; the repeated explanation;
the two different "earlier gap" rules (`report.ts:208-233`, `:327-334`); the later check that can get stuck (`checkup.ts:472,499`
against `report.ts:394-402`, now reproduced in play); the 40 plural questions; 23 of the doubted questions; that every objective
is in exactly one audit; that the content version is unchanged.

**Not established:** whether any mix-up code matches what real children think; whether teaching works; the quality of the Afrikaans;
the live preview's switches and data (its record was read, not the server); how often the contradictions in section 7 and in the
evidence audit meet a real child; whether each "full" objective is covered clause by clause.

## 9. Keeping it true

```
npx tsx --tsconfig tsconfig.json scripts/review/uei1-register.ts            # local database filled from this commit
npx tsx --tsconfig tsconfig.json scripts/review/uei1-register.ts --check
```

The script reads the computed columns again and keeps the judged ones (`assessable` to `auditBasis`). It stops if an objective has
no audit. `auditBasis` says how a judgement was made: 7,083 by a stated rule, 93 by rule with one question read, 100 read by hand.
