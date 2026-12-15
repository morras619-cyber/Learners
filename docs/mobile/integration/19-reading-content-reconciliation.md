# Reading content reconciliation — candidate, 15 December 2026

Base integration: 628d0e5303c0ac99350f11caba66222c05f1c0c0
Authoritative corrected mobile source: 5d975439fb430b56259ad658837d60cd752ae466
Common ancestor: db4eaf0826c46f8bd493c1a30fd636a8ae90ca93

Audit: 847 frozen passages across all four language subjects; 129 differing passage texts/titles, 508 differing linked question records, no missing registered passage or question IDs. 33 language question-bank files changed on mobile. 30 have no backend-side edits since the common ancestor. Three overlap; preserve all integration-only changes, including 107 added AFRFAL Grade 7 questions. Apply approved name replacements to eight overlapping text fields without discarding independent backend wording. Ten passages retain independent backend wording, including the radio passage's alternative sentence and approved name Jamie. Their mobile snapshots must be reconciled explicitly before exact matching can pass. No marking-lock edits, unrelated backend code changes, migrations or database writes. No production changes.

Overlapping fields:

- data/questions/afrfal/grade7.json .passages.t3-radio.af.text
- data/questions/afrfal/grade7.json .questions.AFRFAL-G7-T1-02-01-Q2.af.options.d
- data/questions/afrfal/grade7.json .questions.AFRFAL-G7-T1-02-01-Q3.af.options.a
- data/questions/afrfal/grade7.json .questions.AFRFAL-G7-T1-02-01-Q3.af.options.b
- data/questions/afrfal/grade7-written.json .questions.AFRFAL-G7-T1-02-01-W1.af.prompt
- data/questions/afrhl/grade6-written.json .questions.AFRHL-G6-T1-02-02-W2.af.prompt
- data/questions/afrhl/grade6-written.json .questions.AFRHL-G6-T2-02-02-W1.af.prompt
- data/questions/afrhl/grade6-written.json .questions.AFRHL-G6-T3-02-05-W1.af.prompt

Candidate is for review only. Run full marking-lock/CI tests, validate registry and runtime compatibility including the retained radio wording, then obtain approval to merge into integration. Run hosted read-only preflight; only approve the exact verified preview content fingerprint after results and founder approval. Verify actual API payloads and device rendering for each approved genre. Never reset or replace the database. No deployment approval gate bypass.

## Post-candidate verification

The three overlapping banks retain every integration question ID, with no differences in the compared marking fields (objective, format, answer, accepted answers, option/target keys, word language, mix-ups and written marks). All 107 new Grade 7 AFRFAL questions are byte-equivalent as JSON objects. The candidate retains independent backend wording in these passages: AFRFAL Grade 7 t1-roman, t1-verhaal2, t1-artikel, t2-roman, t2-vorm, t3-radio, t3-volksverhaal, t3-toneel, t4-notule; AFRFAL Grade 7 written opsom-houer. Additional linked prompts differ, mostly Waarom/Hoekom. Do not claim universal exact-match compatibility until these are reviewed against the frozen registry and the approved visual templates. The reported Grade 6 AFRFAL t1-novelle is exactly equal to the corrected mobile source, including Emma, not Sarah. Candidate comparison contains only 33 language bank files and this report. Full CI and hosted preflight still required.
