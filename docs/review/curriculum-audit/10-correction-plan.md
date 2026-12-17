# 10 Correction plan (proposal only)

Deliverable 10, CA-5, 10 December 2026. **Nothing here is approved. The founder approves each batch before any change is
made; every content change stays `draft` and goes to an independent reviewer and, for release, a teacher.** Evidence
label for all findings: AI-checked unless marked "confirmed by direct file check" (main session read the file).
Size: S = under an hour, M = a day or less, L = several days or needs a teacher.

## In plain language

Fix in this order: (P0) questions that mark a right answer wrong or a wrong answer right; (P1) labels and links that say
something belongs to the wrong grade, term or document; (P2) compulsory topics nobody practises; (P3) depth and quality;
(P4) wording and terms. Before most P1-P3 work, the founder must take about 20 decisions (section 6), because several
"errors" are really conflicts between official documents (09).

## P0 Wrong answers and wrong marking (fix first; each fix gets a test)

| #   | Item (file)                                                              | Problem                                                                                                      | Fix                                      | Size | Owner                      | Evidence                       |
| --- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------- | ---- | -------------------------- | ------------------------------ |
| 1   | LS-G3-T4-01-02-Q3 (ls/grade3.json ~3206)                                 | key "brick"/"baksteen" but explanation says clay                                                             | align key and question                   | S    | content writer + reviewer  | confirmed by direct file check |
| 2   | AFRHL-G7-T2-04-04-Q1; AFRFAL G4 match item (afrfal/grade4.json ~2050)    | accept only "kudde skape"/"trop beeste"; AFRHL G4 teaches "'n trop skape"; AFRHL G7 written accepts both     | accept both                              | S    | writer + Afrikaans teacher | confirmed by direct file check |
| 3   | fraction-decimal-percent template (src/practice/maths/fractions.ts ~455) | distractor `${n}/${hundredths}` not filtered by notEqual: "20%" can offer 4/20 beside key 1/5 (both correct) | filter equivalent fractions; seeded test | S    | developer + reviewer       | confirmed by direct file check |
| 4   | TECH-G7-T2-02-01-W2                                                      | accept list lacks "triangulering" (used 4 times in tech/grade7.json)                                         | add                                      | S    | writer                     | confirmed by direct file check |
| 5   | CAMUSIC-G7-T3-01-03-Q3 (camusic/grade7.json:588)                         | "Lae ritme" (wrong meaning)                                                                                  | reword option                            | S    | writer + Afrikaans teacher | confirmed by direct file check |
| 6   | NS-G7-T1-02-07-W1                                                        | rejects KABV "werweldiere"                                                                                   | accept both                              | S    | writer                     | AI-checked                     |
| 7   | SSG-G7-T4-01-07-W2                                                       | accepts "watershed" where it is wrong                                                                        | remove from accept                       | S    | writer + SS teacher        | AI-checked                     |
| 8   | SSH-G6-T3-01-04-W1                                                       | rejects "legislature" (correct)                                                                              | accept                                   | S    | writer                     | AI-checked                     |
| 9   | LS-G1-T1-03-05-Q1                                                        | "tooth" key issue (see 07)                                                                                   | fix key/stem                             | S    | writer + FP teacher        | AI-checked                     |

Also P0-adjacent: marking guides that give marks for wrong content (07 Tier 2) - size M, owner writer + subject teacher.
ENGHL-G7-T4-02-02-Q1 is **not** a wrong key (downgraded): AWAITING-SUBJECT-REVIEW, minor.

## P1 Labels, traceability, wrong grade or term, beyond grade

| #   | Item                                                                                           | Fix                                                               | Size | Owner                        | Depends on |
| --- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ---- | ---------------------------- | ---------- |
| 1   | Version label "2026 ATP" on 2023/24 and 2021 documents (CA1-xx; 74/80 maps)                    | label each document by its real year; never call older ATP "2026" | M    | developer                    | D1         |
| 2   | Objectives on CONFLICT documents (3,559 objectives: Maths G6-7, 2021 FP language plans, FP LS) | add source-status note; show "source under query" internally      | M    | developer                    | D2-D4      |
| 3   | G7 scientific-notation template linked to G7-T2-02-03 (not in objective wording)               | relink or remove link                                             | S    | developer + SP Maths teacher | -          |
| 4   | COVID-19 question (ssg/grade7.json ~1690); ATP says not examinable                             | retire or mark enrichment                                         | S    | writer                       | D11        |
| 5   | FP fraction symbols (CAPS FP: "not expected to read or write fraction symbols")                | words/pictures for FP                                             | M    | writer + FP teacher          | D7         |
| 6   | Wrong links and data contradictions (06 section E)                                             | relink each                                                       | M    | developer + reviewer         | -          |
| 7   | Later-grade content inside earlier grades (06 section D)                                       | move or mark                                                      | M    | writer                       | D6         |
| 8   | Wrong page citations in names files (04 section 1)                                             | correct pages                                                     | S    | developer                    | -          |
| 9   | Traceability: propose fields per 11-traceability-proposal.md                                   | design only                                                       | M    | founder decides              | D1         |

## P2 Compulsory content not practised

**Missing content will be CREATED as original, curriculum-aligned content under Deliverable 13
(13-content-development-plan.md, written separately), using the gap ids GAP-01..GAP-48 in 06 section G. A lack of outside
resources is never a reason to leave a grade or subject incomplete.** Official CAPS/ATP/KABV pages are the source of what to
teach; the wording, examples and items are written by Learners. Nothing is generated in this stage.

| #   | Item                                                                                    | Fix                                                                                           | Size | Owner                         | Depends on |
| --- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ---- | ----------------------------- | ---------- |
| 1   | Missing grades/terms (GAP-01..GAP-05)                                                   | create original content per Deliverable 13 from CAPS/KABV pages; settle U-05 first for GAP-01 | M-L  | main session + founder        | D5, U-05   |
| 2   | Required objectives not practised (GAP-07..GAP-24); depth replacements (GAP-41..GAP-46) | create items/lessons (draft) per Deliverable 13                                               | L    | writers + reviewers           | D6         |
| 3   | Classroom-only skills (GAP-47, GAP-48)                                                  | tell parents what the app does not assess; Deliverable 13 may plan practice prompts           | S    | founder wording               | D17        |
| 4   | Empty Afrikaans objective names (CA4b-43)                                               | fill word for word from KABV with page                                                        | L    | developer + Afrikaans teacher | D19        |

## P3 Depth and quality

Passage lengths below ATP (D10, U-16); summaries and prompt lengths; True/False balance; repetition of the same item
across grades (05); "key is the longest option" pattern (115 flags, CA-4b); plural/article lint test (3a-N18, CA3b-22,
CA4b-14). Size M each; owner writers + reviewers; teacher for passage lengths.

## P4 Wording and terminology

All of 08 sections 1-3; KABV word-list test extended to *-written.json and a new maths list (CA4b-26). Size S-M each;
owner developer (tests) + writer; **every Afrikaans change needs a first-language Afrikaans teacher**.

## 6. Founder decisions needed

| D   | Decision                                                                                                  | Why                                    |
| --- | --------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| D1  | How to label document versions (real year per document)                                                   | current "2026" label is wrong for most |
| D2  | Maths Gr 6-7: keep 2023/24 and query DBE?                                                                 | U-01                                   |
| D3  | FP language plans: keep 2021 plans and query DBE?                                                         | U-02                                   |
| D4  | FP Life Skills: which document is the source?                                                             | U-03                                   |
| D5  | Missing grades/terms (GAP-01..GAP-05): order and timing of creating them (not whether)                    | 06 A, G1                               |
| D6  | Rule for CAPS-only topics dropped by the ATP (GAP-25..GAP-40: build as labelled optional content, or not) | U-17, U-19                             |
| D7  | FP notation (fraction symbols, etc.)                                                                      | U-10                                   |
| D8  | FAL Gr 1 letters and phonics order                                                                        | U-13                                   |
| D9  | Assessment model shown to parents (S33/2022 weightings)                                                   | U-04                                   |
| D10 | Passage lengths (follow ATP, cap for screens?)                                                            | U-16                                   |
| D11 | Sensitive or non-examinable topics (COVID-19, etc.)                                                       | U-20                                   |
| D12 | Coding and Robotics                                                                                       | U-06                                   |
| D13 | 2027 watch: who checks the DBE site and when                                                              | U-07                                   |
| D14 | Draft History curriculum: ignore until adopted?                                                           | U-08                                   |
| D15 | Licences of supporting resources: lawyer review (NC licences)                                             | U-23                                   |
| D16 | Creative Arts / subject naming                                                                            | U-09                                   |
| D17 | Telling parents which skills the app does not assess                                                      | 06 F                                   |
| D18 | How to show verbatim ATP errors (source note vs correction)                                               | U-20                                   |
| D19 | Afrikaans teacher reviewer (cost)                                                                         | 08                                     |
| D20 | FP audio for non-readers (cost, data use)                                                                 | 05                                     |

## 7. Teacher review list (none done yet)

FP Maths (U-10, P0 #9), IP Maths (U-11, CA3b-17/18/20), SP Maths and EMS (U-12, U-18, P1 #3), English HL/FAL (U-14..U-16,
ENGHL-G7-T4-02-02-Q1), Afrikaans HL/FAL and all Afrikaans terms (08), NST/NS/Tech (U-17, U-25), SS (U-19, U-20, P0 #7-8),
LS/LO/CA (U-21). Teacher review is the only route to "teacher-reviewed"; nothing in this audit is that.
