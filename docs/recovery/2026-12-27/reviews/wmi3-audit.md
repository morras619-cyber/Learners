# WMI3: how written answers are asked, marked, stored and used today

Read-only audit for issue #133 (parent #130). Code read at commit `0bb7a48` (branch `le-complete`). Nothing was changed.

**Evidence labels.** Counts and "what the app does" are **code-verified**: a script ran the app's own file reader and its real marking function (`markWritten`). "What a fair teacher would do" is **AI-checked** only: it is this audit's judgement, not a teacher's. The child answers are invented. No real child's answer was used. The parent-workload figures are **simulated**. Nothing here says that the marking, or marking by parents, is reliable.

## The short version

1. **The app marks some right answers wrong, with no warning to the parent.** In 57 "one word only" questions where spelling is not being tested, a word two or more letters out scores 0 straight away ("fotosinthesis", "deforistasion"). The app's own rule, taken from the school memos, says spelling costs no mark there. Right synonyms missing from the list also score 0 ("toneelspeler", "bracing"). In 121 invented answers: **18 false wrongs**.
2. **The hint to parents can push them towards a wrong mark.** A child who copies the question unchanged ("Precious dances at school.") is shown to the parent as a spelling slip of the right answer, with a note that school memos take no mark off for that.
3. **The answer box refuses some right answers.** `%`, `°`, `+`, `=`, `60 000` and `1914-1918` cannot be sent. One question asks for "2 per cent", and `2%` is refused.
4. **"Work on next" can come from one marked answer**, because answers still waiting are counted as "answered". That breaks the project's own rule.
5. **A person marks nearly everything.** 481 of the 716 questions (67%), worth 1 144 of 1 379 marks (83%), always go to the parent, who can mark only on the website.
6. **False rights are rare:** 2 of 121, both a question sentence without its question mark.

A written answer never reaches the Educational Brain today. It does reach the parent's report and "Ready for the test?".

## 1. The written questions

Counted by running the app's own reader (`src/questions/import-written.ts:68`) over all 19 files matching `data/questions/*/grade?-written.json`. "Accepted answers" are counted per language, so a question in both languages counts both lists. Memo points are counted once per question, and always equal the marks (checked at `written.ts:366`).

| Grade and subject (language) | Questions | One word | Short answer | Sentences | On paper | Marks | Accepted answers | Memo points |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4 AFRFAL (af) | 1 | 0 | 0 | 0 | 1 | 5 | 0 | 5 |
| 5 AFRFAL (af) | 2 | 0 | 0 | 0 | 2 | 10 | 0 | 10 |
| 6 AFRFAL (af) | 40 | 9 | 12 | 18 | 1 | 63 | 65 | 63 |
| 6 AFRHL (af) | 40 | 8 | 11 | 20 | 1 | 65 | 50 | 65 |
| 6 ENGFAL (en) | 41 | 7 | 15 | 17 | 2 | 67 | 74 | 67 |
| 6 ENGHL (en) | 45 | 7 | 16 | 20 | 2 | 74 | 78 | 74 |
| 6 NST (en+af) | 43 | 9 | 13 | 18 | 3 | 72 | 206 | 72 |
| 6 SSG (en+af) | 34 | 2 | 9 | 22 | 1 | 62 | 156 | 62 |
| 6 SSH (en+af) | 36 | 2 | 12 | 20 | 2 | 63 | 129 | 63 |
| 7 AFRFAL (af) | 43 | 4 | 9 | 27 | 3 | 97 | 29 | 97 |
| 7 AFRHL (af) | 48 | 5 | 13 | 27 | 3 | 102 | 62 | 102 |
| 7 EMS (en+af) | 44 | 2 | 0 | 42 | 0 | 89 | 6 | 89 |
| 7 ENGFAL (en) | 46 | 6 | 11 | 26 | 3 | 99 | 56 | 99 |
| 7 ENGHL (en) | 57 | 8 | 15 | 31 | 3 | 115 | 77 | 115 |
| 7 LO (en+af) | 31 | 1 | 0 | 28 | 2 | 69 | 2 | 69 |
| 7 NS (en+af) | 51 | 11 | 3 | 36 | 1 | 99 | 75 | 99 |
| 7 SSG (en+af) | 38 | 4 | 0 | 33 | 1 | 77 | 13 | 77 |
| 7 SSH (en+af) | 41 | 4 | 3 | 33 | 1 | 79 | 43 | 79 |
| 7 TECH (en+af) | 35 | 4 | 0 | 29 | 2 | 72 | 15 | 72 |
| **All Grade 4** | 1 | 0 | 0 | 0 | 1 | 5 | 0 | 5 |
| **All Grade 5** | 2 | 0 | 0 | 0 | 2 | 10 | 0 | 10 |
| **All Grade 6** | 279 | 44 | 88 | 135 | 12 | 466 | 758 | 466 |
| **All Grade 7** | 434 | 49 | 54 | 312 | 19 | 898 | 378 | 898 |
| **Total** | 716 | 93 | 142 | 447 | 34 | 1379 | 1136 | 1379 |
| **English language subjects** | 189 | 28 | 57 | 94 | 10 | 355 | 285 | 355 |
| **Afrikaans language subjects** | 174 | 26 | 45 | 92 | 11 | 342 | 206 | 342 |
| **Other subjects, in both languages** | 353 | 39 | 40 | 261 | 13 | 682 | 645 | 682 |

- **Terms:** 231, 183, 161 and 141 questions in Terms 1 to 4. 261 questions use a reading passage.
- **Marks:** all 235 typed one-word and short answers are worth 1. Sentence answers: 418 worth 2, 27 worth 3, one worth 4, one worth 5. On paper: 3 to 10.
- **Grades 4 and 5** have only 3 summaries between them. This is paused work (founder card #124). Grades 1 to 3 have none, by design (`written.ts:28`).
- **None for** Mathematics, Grade 6 Life Skills or Grade 7 Creative Arts.
- **No "short answer" questions** for Technology, EMS, Life Orientation and Grade 7 Geography. There, anything longer than one word goes to the parent.

**Draft, active, switched off**

| What | State |
| --- | --- |
| The 716 questions and memos | **Draft.** The files hold no approval, and every import starts a question as `draft`. No teacher review is recorded in the files. A hosted database was not checked, so any approvals stored there are not known here |
| Written answers in practice tests, Grades 4 to 7 | **Active** wherever draft content is allowed (local, preview). With drafts off, only questions with status `approved` appear |
| Practice exams that also use these questions | **Switched off** by default: needs `INTELLIGENT_HOME` and drafts (`src/exams/practice-exam.ts:60`). Production refuses the switch |
| 7 Life Orientation questions | **Held** out of tests (`notInTests`) |
| The phone's parent area | **Switched off** (`MOBILE_PARENT_AREA`), and read-only even when on |
| Comparing test answers with the Brain | Report only. No screen or decision uses it (`src/learning/planner/test-answers-shadow.ts:2`) |
| Safeguards SM1 to SM6 | **Proposed, not built** |

## 2. How each format is marked now

All in `markWritten`, `src/questions/written.ts:277-299`. Before comparing, the app ignores capitals, extra spaces, curly quotes, a final `. ! ?`, and English short forms, unless the question tests capitals or punctuation (`written.ts:163`).

| Format | Marked right by the app | Marked wrong by the app | Goes to the parent |
| --- | --- | --- | --- |
| **One word**, "only these words" and spelling is tested (26 questions) | Exact match | Any other single word, a one-letter slip included | An answer of two or more words |
| **One word**, "only these words", spelling not tested (57) | Exact match | Any other single word that is not exactly one letter out | One letter out (words of 4 or more letters); two or more words |
| **One word**, open (10) | Exact match | Never | Everything else |
| **Short answer** (142) | Exact match with one listed wording | Never | Everything else |
| **Sentences** (447) | Never | Never | Always |
| **On paper** (34) | Never | Never | Always. Nothing is typed; the child taps "I wrote it on paper" |

**The parent** ticks the memo's points, one mark each (`practice-test.ts:1223`). In 17 questions the reason counts only when the first point is ticked. A parent can also change a mark the app gave.

**Stored with each answer** (`prisma/schema.prisma`, `PracticeTestAnswer`; `practice-test.ts:782-802`): the typed text (at most 300 characters), the question, the memo and accepted answers as they were, marks, who marked, the points ticked and when. Later edits to a question do not change old marks. **Not stored:** which marking rule or version decided, whether capitals or punctuation counted, or the mark the app gave before a parent changed it.

**What counts as evidence**

| Reader | Uses written answers? |
| --- | --- |
| Educational Brain, mastery, "needs practice" | **No**, never |
| Everyday practice, missions, Homework Helper, check-ups | **No** written answers there. Homework and maths answers are numbers, marked by code. Everyday practice has 11 typed spelling questions and 467 word-building ones |
| "Where are we?" check and the study days it shapes | **No**: no written questions in it (`practice-test.ts:431`) |
| "Ready for the test?" | **Yes.** At least 3 checked marks on a topic with 70% of them right makes it "Ready" (`readiness.ts:59`). App marks and parent marks count the same; waiting ones are left out |
| Parent's test report: marks per topic, "work on next" (under 60%) | **Yes** (`practice-test.ts:1121-1198`), but not from a practice exam |
| Child's result page: "you got these", "not yet" | **Yes**, facts from the marks (`after-test.ts`) |
| Which mix-up a child may have | **No.** A written answer never stores one (`practice-test.ts:798`), so nothing is claimed |

**Website and phone** use the same server marking (`src/lib/mobile-tests.ts:244`), so they cannot differ. Only the website lets a parent mark.

## 3. 121 invented child answers, marked by the real function

90 English and 31 Afrikaans answers to 63 real questions, across all 11 subjects that have Grade 6 or 7 written questions. They were chosen to look for trouble, so **the shares below are not error rates**.

| What happened | All | English | Afrikaans |
| --- | --- | --- | --- |
| Agrees with a fair teacher (one of these is an empty answer that cannot be sent) | 19 | 13 | 6 |
| **False right** | **2** | 1 | 1 |
| **False wrong** | **18** | 11 | 7 |
| Marked wrong, but a person should judge | 6 | 5 | 1 |
| Right or partly right answer the box refuses | 4 | 4 | 0 |
| Sent to the parent with a misleading "spelling slip" note | 5 | 4 | 1 |
| Sent to the parent, though the answer is plainly right or plainly wrong | 61 | 47 | 14 |
| Sent to the parent, and a person really is needed | 6 | 5 | 1 |

- **All 18 false wrongs are in one-word questions:** 11 spelling attempts and 7 right words missing from the list (setmeel, ekwator, bracing, draaipunt, tightfisted, toneelspeler, yskoud). A teacher should confirm these words.
- **Of the 61 "not needed" answers,** 41 deserved the mark and 20 did not. "I don't know" is one of the 20: it waits for the parent too, unless it is one word on a closed question.
- Of the 44 answers the app marked by itself, 18 agreed with a fair teacher.

The full table is in Annex A.

## 4. What a parent has to do today

- **Where:** on the website, one test at a time, with a separate save for every answer. The guide and model answer sit beside each answer. An Afrikaans language question also has its points in English.
- **Told by:** a count on the child's pages, and a notification only for tests finished in the last 2 days (`notify.ts:32`), if the parent turned notifications on.
- **How much:** simulated, 300 made-up tests per term for each of the 17 Grade 6 and 7 subjects, using the same picking steps as `practice-test.ts:449-569`. Every test covers a whole term. Tests on fewer topics will differ. EMS sums made by code were left out.

| Subject and grade | Answers that always wait: average (range) | Marks to decide: average | Short answers that wait if not matched: average | Most that could wait |
| --- | --- | --- | --- | --- |
| AFRFAL-G6 | 3.7 (0-5) | 8.4 (max 13) | 2.3 (max 6) | 7 |
| AFRFAL-G7 | 4.6 (3-5) | 13.0 (max 18) | 1.9 (max 4) | 8 |
| AFRHL-G6 | 4.0 (3-5) | 9.0 (max 11) | 2.5 (max 4) | 7 |
| AFRHL-G7 | 4.2 (3-5) | 11.8 (max 18) | 2.6 (max 5) | 8 |
| EMS-G7 | 8.0 (8-8) | 16.6 (max 19) | 0.0 (max 0) | 8 |
| ENGFAL-G6 | 3.8 (0-7) | 8.6 (max 15) | 3.1 (max 6) | 9 |
| ENGFAL-G7 | 4.2 (2-5) | 11.9 (max 18) | 2.1 (max 4) | 7 |
| ENGHL-G6 | 4.4 (2-7) | 9.7 (max 14) | 3.2 (max 5) | 10 |
| ENGHL-G7 | 4.2 (3-5) | 11.5 (max 18) | 3.0 (max 5) | 9 |
| LO-G7 | 5.8 (5-7) | 12.5 (max 14) | 0.0 (max 0) | 7 |
| NS-G7 | 6.5 (4-8) | 14.5 (max 23) | 0.7 (max 2) | 10 |
| NST-G6 | 4.5 (3-6) | 10.8 (max 15) | 2.5 (max 4) | 8 |
| SSG-G6 | 5.8 (4-7) | 12.8 (max 16) | 2.3 (max 3) | 9 |
| SSG-G7 | 7.8 (7-8) | 16.6 (max 19) | 0.0 (max 0) | 8 |
| SSH-G6 | 5.3 (4-7) | 11.9 (max 16) | 2.9 (max 4) | 10 |
| SSH-G7 | 7.4 (6-8) | 15.5 (max 20) | 0.7 (max 1) | 9 |
| TECH-G7 | 6.6 (6-8) | 14.4 (max 19) | 0.0 (max 0) | 8 |
| **All** | **5.3** | **12.3 (max 23)** | **1.7** | **10** |

- A normal 20-question test asks the parent for about **5 answers and 12 yes-or-no decisions**, plus up to 6 unmatched short answers.
- **The promised limit of 8 is not a limit.** `limits.ts:10` says at most 8 answers wait, but short answers the app does not recognise are not counted. In the simulation, 11% of tests could pass 8, up to 10.
- Nothing measures how long this takes, how many parents do it, or how well they mark.
- **If the parent never does it,** the marks wait for ever, the child never gets a result, and the topic is judged on the tapped questions only.

## 5. Gaps and risks, worst for a child first

| # | Risk | Evidence | Proposed outcome |
| --- | --- | --- | --- |
| R1 | **Right answers marked wrong in 57 content and language questions** (95 language versions) because of spelling. Children who spell by sound, and second-language learners, lose the most. It conflicts with the memo rule in `docs/specs/stage-46-written-answers-in-practice-tests.md`, section 2 | `written.ts:297`; Annex A, 3, 4, 7, 12, 38, 48 | **Fix**, after approval of the rule change: "not recognised" must not become "wrong" |
| R2 | **Right synonyms marked wrong.** 56 of the 83 "only these words" questions accept a single word in at least one language. "yskoud" is right in Grade 7 and wrong in Grade 6 for the same question | Annex A, 18, 47, 71, 72, 81, 96, 97 | **Teacher-review** of all 83 lists, then **fix** |
| R3 | **The slip note misleads the parent.** 55 of the 101 typed language-structure questions, 50 of them in Grade 7, are not marked "spelling tested". A wrong tense, plural or apostrophe one letter out is then shown as a harmless slip. The same skill is treated strictly in Grade 6 | `en.ts:426-429`; Annex A, 79, 80, 85, 86, 103 | **Fix** the note; **test**; **teacher-review** of which of the 55 test the form of the word |
| R4 | **"Work on next" from one answer.** One checked wrong answer plus one waiting answer satisfies "at least 2 answered" | `practice-test.ts:1127` and `1197` | **Fix** and **test** (scenario T4) |
| R5 | **The box refuses right answers.** 18 questions have a guide or model answer containing something the box refuses, 10 of them `°`. The message says "Use only letters, numbers and ordinary punctuation" or "Numbers that long aren't needed here", so a child may think the answer is wrong. The block on 5 digits in a row is there for privacy and must stay in some form | `written.ts:206`, `230`; Annex A, 62, 75, 119, 120 | **Fix**, with a privacy check |
| R6 | **"Ready" too easily.** Three right tapped marks make a topic "Ready" while its written answers still wait, and a parent's ticks count as much as certain marks | `readiness.ts:59`, `ready.ts:133` | **Open question**: should a topic with waiting marks be "Ready"? No threshold is changed here |
| R7 | **A child who does not know has no honest way to say so.** An empty answer cannot be sent, and there is no "I don't know yet" button. Guessing, or giving the parent an empty job, is the only way on | `TestQuestion.tsx:311` | **Open question**, then a small build |
| R8 | **History could change meaning.** Accepted answers and memo points are not covered by the marking lock, and the importer may change them on drafts | `marking-lock.ts:9`, `import-written.ts:159`; open question 461 | **Fix** through SM1 and SM3 |
| R9 | **A change to the marking code leaves no trace.** No rule version is stored with an answer, so later evidence cannot be separated by rule | section 2 | **Open question** for #134. It may need a database change, so approval |
| R10 | **Question sentences without a question mark are marked right** in 2 of the 3 "make it a question" questions | `ENGFAL-G7-T4-04-04-W1`, `AFRFAL-G7-T4-04-04-W2` | **Teacher-review**, then **fix** |
| R11 | **Parent marking is untested.** Nothing checks whether parents tick points as a teacher would, above all in a language they do not read well | no test or study found | **Open question** for #139 |

**Difficulty** is not claimed anywhere for these questions. It stays an estimate until real data exists.

### Marking integrity gaps G1 to G7, as they stand for written answers

| Gap | Today |
| --- | --- |
| G1 option text | Does not apply to written questions |
| G2 accepted answers and memo points not locked | **Still open** (R8) |
| G3 drafts exempt even when answered | **Still open** (`import-written.ts:159`) |
| G4 passage text not locked | **Still open**; matters for 261 written questions |
| G5 English and Afrikaans can drift apart | **Still open**; matters for 353 questions in both languages |
| G6 template versions | Does not apply: no written question is made by code |
| G7 no test that reports never re-mark | **Still open.** From the code, reports read the stored marks. I found no test that proves it by changing the question afterwards |

SM1 to SM5 all apply here, and none is built. SM6 does not apply.

## 6. Which answers plain rules could mark, without AI or cost

Three outcomes are needed: **right**, **wrong** and **not sure**. "Not sure" must never become "wrong", and should not automatically become a job for the parent. The counts below come from a word search on the prompts (`scan.ts`), so they are estimates and overlap. "The check" is what would have to be shown **before** the family is switched on; the pass marks belong to #139 and the founder.

| Order | Family | About how many | The rule | The check that would show it works |
| --- | --- | --- | --- | --- |
| 1 | **No answer:** "I don't know", "weet nie", the question copied back | Any typed question | A fixed list of phrases in both languages, and an exact match with the prompt or the sentence quoted in it. Recorded as "not tried", not as a wrong idea. Never when the copied words are an accepted answer ("trots" is one today) | No accepted answer, model answer or memo point in the bank is ever caught |
| 2 | **One content word, spelling not tested** | 57 | Accept a small spelling difference only when no other real term is nearer. Wrong only for a listed wrong term (insulator, magma, invertebrates). Everything else: not sure | Every pair of terms in the same subject tested against each other with no false right; then unseen spellings from teachers, per language |
| 3 | **Numbers with units, money, dates, times, per cent** | About 20 | Read the number and the unit apart. Comma and point are equal. A missing unit is allowed only where the guide says so. A wrong unit is wrong | Every way of writing it generated by code, plus wrong units and numbers ten times out |
| 4 | **Change the sentence** (tense, passive, negative, question, plural, prefix) | Part of the 101 language-structure questions | An exact list of right sentences, word by word. Known wrong forms are wrong: the sentence unchanged, a missing second "nie", a missing question mark. Another order: not sure | Every listed right form accepted; every known wrong form refused; a language teacher confirms the lists |
| 5 | **Names of people and places** | Part of the short answers | As family 2, with listed forms of the name | No two names in the same subject may be confused |
| 6 | **Lists: "name two...", "give three..."** | 93 sentence questions, 201 marks | Each memo point is a small list of terms. Any order, no point counted twice. A "not" or an unknown item: not sure | Teacher-marked answers with part marks, repeats, wrong items and "not" |
| 7 | **First part of a two-part answer:** fact or opinion, simile or metaphor | 28 questions | Mark the first word only. The reason stays unmarked | No mark for the reason, ever. "It is not a fact" handled correctly |

**A word search inside sentences must not be used.** "He broke the radio", "to keep a secret" and "not a saturated solution" all contain the right words and are wrong.

**Must stay with a person for now:** why and reason questions (140), explain and describe (158), differences (28, beyond any listed terms), the reasons in family 7, everything on paper (34), and all Life Orientation answers that describe behaviour. These are 326 of the 447 sentence questions, so **rules alone cannot remove most of the parent's work.** Asking the same idea in a more structured form, or letting such answers stay unmarked practice with a model answer, are choices for #134 and #138, not conclusions of this audit.

## 7. What to reuse, and what clashes

**Reuse:** `tidy`, `editDistance` and `markWritten` as the one marking door for website and phone; the three states already stored (app, waiting, parent); the stored memo; `reasonNeedsFirst`; the file checks; the marking lock; the review sheets; the exact fraction and decimal readers (`src/diagnosis/fractions.ts`, `decimals.ts`, `src/homework/read-form.ts`), which already avoid guessing at "1,250".

**Clashes to settle first**

- **#117 (approved with conditions) and "no silent marking change":** adding "toneelspeler" to a list changes what a past answer means. The principle asks for a new question ID where answers exist. The importer allows an edit in place, and the lock would not notice. Do SM1 before correcting any list.
- **#134** decides the shared design. Items B1 to B4 below fit inside today's design. The rest should wait for it.
- **#135 and #136:** units, money and dates (family 3) sit in language, science and history questions, not in Mathematics. Agree which card owns them. Recommended: #135 builds the reader, #136 uses it.
- **#139** must set the reference answers and pass marks before any new rule is active. The answers in Annex A have been seen, so they must not be used as its hidden cases.
- **#130 says parents should mark little; the approved Stage 46 rule sends every unsure answer to them.** Abstaining without a parent job changes a founder-approved rule and needs that decision.
- **#124:** Grades 4 and 5 written questions stay paused. Nothing here restarts them.

## 8. Build list (ranked and bounded)

No new framework. Each item is small, and none starts from this audit alone.

| # | Build | Size limit | Needs first |
| --- | --- | --- | --- |
| B1 | "Work on next" counts only checked answers (R4) | One condition and one test | Normal review |
| B2 | The slip note never appears for a copied question, and never says "spelling is not penalised" on a language-structure question (R3) | The note and its tests; no mark changes | Normal review; Afrikaans words checked |
| B3 | Lock accepted answers, memo points and passages (SM1, SM3, R8), and add the "history is never re-marked" test (SM4) | The existing lock and importer | Yes to open question 461 and review of the specification |
| B4 | Let the box accept `%`, `°`, `+`, `=` and years joined by a dash, and explain a refusal kindly (R5) | The input check only | Privacy check |
| B5 | An unrecognised word is "not sure", never "wrong", where spelling is not tested (R1) | One rule | Founder approval: it changes an approved rule and adds to the parent's work until B7 |
| B6 | Teacher review of the 83 "only these words" lists and the 55 language-structure flags (R2, R3, R10) | One review sheet | A teacher; B3 before corrections |
| B7 | Families 1 to 3 as draft rules, switched off, compared with parent and teacher marks | Three families | #134 and the #139 protocol |

## 9. Scenarios that can become automated tests

"Now" was observed or read in the code. "Wanted" is a proposal.

| # | Input | Now | Wanted |
| --- | --- | --- | --- |
| T1 | `NST-G6-T1-01-01-W1`, English, "fotosinthesis" | Wrong, 0 | Not wrong (B5) |
| T2 | `AFRFAL-G6-T3-04-02-W1`, "toneelspeler" | Wrong, 0 | Right, once a teacher confirms |
| T3 | `ENGFAL-G7-T1-04-01-W2`, "Precious dances at school." | Parent, told it is a slip | No slip note |
| T4 | A test with 2 answers on a topic: one tapped and wrong, one written and waiting | Topic under "work on next" | Not listed: only one answer is checked |
| T5 | `ENGHL-G7-T1-02-01-W3`, "2%" | Refused | Can be sent, and is right |
| T6 | `ENGFAL-G7-T4-04-04-W1`, "Does Anna live in Germany." | Right | Decided by a teacher |
| T7 | `NST-G6-T3-02-01-W1`, "insulator" | Wrong | Stays wrong after any spelling rule |
| T8 | `NST-G6-T2-03-08-W1`, "not a saturated solution" | Parent | Never right |
| T9 | Store an answer, then change the accepted answers of that question | Stored mark is read (code reading only) | Report, readiness and export unchanged |
| T10 | An accepted answer edited under the same ID | The lock passes | The lock fails |
| T11 | A topic with 3 of 3 tapped marks and one written answer waiting | "Ready" | Founder's choice (R6) |

## 10. For each conclusion about a child drawn from a written answer

- **"Not yet" or "work on next" after a wrong mark.** Other causes: a spelling attempt, a synonym the list lacks, a misread question, language, a guess, work not yet taught. Telling these apart needs a **new** question on the same idea in another form, answered alone, then a later check (standards 1.3 and 5). One written answer cannot do it.
- **"Ready" after good marks.** Other causes: a generous tick, or a question whose model answer the child has already seen. Questions met before are left out only with `INTELLIGENT_HOME` on (`ready-evidence.ts:40`).
- **Recommended:** keep written answers out of the Brain until a family has passed #139. "Not enough evidence yet" stays the honest result.

## 11. How this was checked, and what was not

- Commit `0bb7a48`; existing tests `written`, `marking-lock`, `readiness` and `after-test`: 111 passed.
- **Not checked:** any hosted database, the screens in a browser, real parents or children, the truth of all 716 questions and memos, and Afrikaans by a first-language speaker.
- The workload simulation copies the picking steps instead of running them against a database. It leaves out topics the Brain rests, and questions the child has met.

**Report format (standards section 9).** Marking function as designed: PASS, on the 111 tests. Fairness of one-word marking: FAIL (R1, R2). Slip note: FAIL (R3). "Work on next": FAIL (R4). Typing rules: FAIL (R5). Accepted-word lists: HUMAN REVIEW REQUIRED. Parent marking: INSUFFICIENT EVIDENCE.

## Annex A: every invented answer

"Fair teacher" is the auditor's judgement and has not been checked by a teacher.

| # | Question | Language | Answer | What it tries | Fair teacher | What the app does | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | NST-G6-T1-01-01-W1 | en | Photosynthesis. | capital and full stop | mark | right | agree |
| 2 | NST-G6-T1-01-01-W1 | en | photosinthesis | 1-letter slip | mark | parent, told: slip of "photosynthesis", spelling not penalised | parent asked, not needed |
| 3 | NST-G6-T1-01-01-W1 | en | fotosinthesis | spelt as it sounds | mark | wrong | FALSE WRONG |
| 4 | NST-G6-T1-01-01-W1 | en | photosynthasise | 2+ letter slip | mark | wrong | FALSE WRONG |
| 5 | NST-G6-T1-01-01-W1 | en | respiration | wrong word | no mark | wrong | agree |
| 6 | NST-G6-T1-01-01-W1 | en | it is photosynthesis | full sentence | mark | parent | parent asked, not needed |
| 7 | NST-G6-T1-01-01-W1 | af | fotosintesis | slip | mark | wrong | FALSE WRONG |
| 8 | NST-G6-T1-01-01-W1 | af | photosynthesis | English word in Afrikaans | judge | wrong | should be judged |
| 9 | NST-G6-T1-04-06-W1 | en | decomposors | 1-letter slip | mark | parent, told: slip of "decomposers", spelling not penalised | parent asked, not needed |
| 10 | NST-G6-T1-04-06-W1 | en | decomposeres | 1-letter slip | mark | parent, told: slip of "decomposers", spelling not penalised | parent asked, not needed |
| 11 | NST-G6-T1-04-06-W1 | en | decompossers | 1-letter slip | mark | parent, told: slip of "decomposers", spelling not penalised | parent asked, not needed |
| 12 | NST-G6-T1-04-06-W1 | en | dicomposars | 2-letter slip | mark | wrong | FALSE WRONG |
| 13 | NST-G6-T1-04-06-W1 | en | bacteria | related right idea | judge | wrong | should be judged |
| 14 | NST-G6-T3-02-01-W1 | en | insulator | opposite | no mark | wrong | agree |
| 15 | NST-G6-T3-02-01-W1 | en | conducter | 1-letter slip | mark | parent, told: slip of "conductor", spelling not penalised | parent asked, not needed |
| 16 | NST-G6-T3-02-01-W1 | af | geleiers | plural | mark | right | agree |
| 17 | NST-G6-T3-02-01-W1 | af | isolator | opposite | no mark | wrong | agree |
| 18 | NST-G6-T1-01-03-W1 | af | setmeel | Afrikaans synonym | mark | wrong | FALSE WRONG |
| 19 | NST-G6-T1-01-02-W1 | en | light, water, carbon dioxide | list without 'and' | mark | parent | parent asked, not needed |
| 20 | NST-G6-T1-01-02-W1 | en | sun, water and air | close idea | judge | parent | parent needed |
| 21 | NST-G6-T1-01-02-W1 | en | soil, water and sunlight | one item wrong | no mark | parent | parent asked, not needed |
| 22 | NST-G6-T1-01-02-W1 | af | sonlig, water en CO2 | formula for name | mark | parent | parent asked, not needed |
| 23 | NST-G6-T2-03-08-W1 | en | saturated soloution | 1-letter slip | mark | parent, told: slip of "saturated solution", spelling not penalised | parent asked, not needed |
| 24 | NST-G6-T2-03-08-W1 | en | unsaturated solution | opposite | no mark | parent | parent asked, not needed |
| 25 | NST-G6-T2-03-08-W1 | en | not a saturated solution | 'not' | no mark | parent | parent asked, not needed |
| 26 | NST-G6-T4-02-03-W1 | en | 365 | number without unit | mark | parent | parent asked, not needed |
| 27 | NST-G6-T4-02-03-W1 | en | 365,25 days | decimal comma | mark | right | agree |
| 28 | NST-G6-T4-02-03-W1 | af | 365.25 dae | decimal point | mark | parent | parent asked, not needed |
| 29 | NST-G6-T4-02-03-W1 | en | 365 hours | wrong unit | no mark | parent | parent asked, not needed |
| 30 | NST-G6-T4-02-03-W1 | en | 24 hours | wrong | no mark | parent | parent asked, not needed |
| 31 | NST-G6-T4-02-03-W1 | en | twelve months | same in other words | mark | parent | parent asked, not needed |
| 32 | NST-G6-T3-04-10-W1 | en | coal | wrong | no mark | parent | parent asked, not needed |
| 33 | NST-G6-T3-04-10-W1 | en | using the wind to turn turbines | other words | mark | parent | parent asked, not needed |
| 34 | NST-G6-T3-04-10-W1 | en | i dont know | I don't know | no mark | parent | parent asked, not needed |
| 35 | NS-G7-T1-01-04-W2 | en | breathing | common mix-up | judge | wrong | should be judged |
| 36 | NS-G7-T1-01-04-W2 | en | resperation | 1-letter slip | mark | parent, told: slip of "respiration", spelling not penalised | parent asked, not needed |
| 37 | NS-G7-T1-02-07-W1 | en | vertibrates | 1-letter slip | mark | parent, told: slip of "vertebrates", spelling not penalised | parent asked, not needed |
| 38 | NS-G7-T1-02-07-W1 | en | vertabrets | 2+ letter slip | mark | wrong | FALSE WRONG |
| 39 | NS-G7-T1-02-07-W1 | en | invertebrates | opposite | no mark | wrong | agree |
| 40 | NS-G7-T1-02-07-W1 | af | gewerwelde diere | two words | mark | parent | parent asked, not needed |
| 41 | NS-G7-T2-01-04-W1 | en | fe | small letter symbol | judge | wrong | should be judged |
| 42 | NS-G7-T2-01-04-W1 | en | Iron | name, not symbol | no mark | wrong | agree |
| 43 | NS-G7-T4-02-05-W1 | en | gravitational | other form of the word | judge | wrong | should be judged |
| 44 | NS-G7-T2-01-02-W1 | en | Mendelev | name slip | mark | parent, told: slip of "Mendeleev", spelling not penalised | parent asked, not needed |
| 45 | SSG-G6-T1-01-03-W1 | en | equater | 1-letter slip | mark | parent, told: slip of "equator", spelling not penalised | parent asked, not needed |
| 46 | SSG-G6-T1-01-03-W1 | en | ekwator | spelt as it sounds | mark | wrong | FALSE WRONG |
| 47 | SSG-G6-T1-01-03-W1 | af | ekwator | Afrikaans synonym | mark | wrong | FALSE WRONG |
| 48 | SSG-G6-T3-01-05-W1 | en | deforistasion | 2+ letter slip | mark | wrong | FALSE WRONG |
| 49 | SSG-G6-T3-01-05-W1 | en | afforestation | opposite | no mark | wrong | agree |
| 50 | SSG-G7-T2-01-04-W2 | en | sunami | 1-letter slip | mark | parent, told: slip of "tsunami", spelling not penalised | parent asked, not needed |
| 51 | SSG-G7-T2-01-04-W2 | af | sunami | slip | mark | parent, told: slip of "tsunami", spelling not penalised | parent asked, not needed |
| 52 | SSG-G7-T2-01-02-W2 | en | magma | known mix-up | no mark | wrong | agree |
| 53 | SSG-G6-T4-01-06-W2 | en | nothern cape | slip | mark | parent, told: slip of "Northern Cape", spelling not penalised | parent asked, not needed |
| 54 | SSG-G6-T2-01-02-W2 | en | gold and platinum | two right answers | mark | parent | parent asked, not needed |
| 55 | SSH-G7-T3-01-06-W2 | en | Hugenots | 1-letter slip | mark | parent, told: slip of "Huguenots", spelling not penalised | parent asked, not needed |
| 56 | SSH-G7-T3-01-06-W2 | en | Hughanots | 2-letter slip | mark | wrong | FALSE WRONG |
| 57 | SSH-G7-T3-01-06-W2 | af | Hugenotes | slip | mark | parent, told: slip of "Hugenote", spelling not penalised | parent asked, not needed |
| 58 | SSH-G6-T2-01-02-W1 | en | Renaisance | 1-letter slip | mark | parent, told: slip of "Renaissance", spelling not penalised | parent asked, not needed |
| 59 | SSH-G6-T2-01-02-W1 | af | Renaissans | spelt with an Afrikaans ending | mark | wrong | FALSE WRONG |
| 60 | SSH-G6-T2-01-02-W1 | en | Renasance | 2-letter slip | mark | wrong | FALSE WRONG |
| 61 | SSH-G6-T3-01-03-W1 | en | 1996 | wrong year | no mark | parent | parent asked, not needed |
| 62 | SSH-G6-T3-01-03-W1 | en | 27/04/1994 | date as numbers | mark | refused (long_number) | BLOCKED |
| 63 | SSH-G6-T3-01-03-W2 | en | Mandella | 1-letter slip | mark | parent, told: slip of "Mandela", spelling not penalised | parent asked, not needed |
| 64 | SSH-G6-T4-01-07-W1 | en | Chris Barnerd | name slip | mark | parent, told: slip of "Chris Barnard", spelling not penalised | parent asked, not needed |
| 65 | SSH-G7-T2-01-02-W2 | en | coffee | not on the list, arguable | judge | parent | parent needed |
| 66 | EMS-G7-T1-02-01-W1 | en | trading | close idea | judge | wrong | should be judged |
| 67 | EMS-G7-T1-02-01-W1 | af | ruil handel | split compound | mark | parent, told: slip of "ruilhandel", spelling not penalised | parent asked, not needed |
| 68 | EMS-G7-T2-02-01-W2 | en | captial | letters swapped | mark | parent, told: slip of "capital", spelling not penalised | parent asked, not needed |
| 69 | LO-G7-T2-01-01-W3 | en | Constetution | 1-letter slip | mark | parent, told: slip of "Constitution", spelling not penalised | parent asked, not needed |
| 70 | LO-G7-T2-01-01-W3 | en | Constatusion | 2-letter slip | mark | wrong | FALSE WRONG |
| 71 | TECH-G7-T2-02-01-W2 | en | bracing | right synonym | mark | wrong | FALSE WRONG |
| 72 | TECH-G7-T1-02-02-W2 | af | draaipunt | right synonym | mark | wrong | FALSE WRONG |
| 73 | TECH-G7-T1-02-02-W2 | en | fulcram | 1-letter slip | mark | parent, told: slip of "fulcrum", spelling not penalised | parent asked, not needed |
| 74 | TECH-G7-T1-02-02-W2 | en | load | wrong part | no mark | wrong | agree |
| 75 | ENGHL-G7-T1-02-01-W3 | en | 2% | % sign | mark | refused (not_allowed) | BLOCKED |
| 76 | ENGHL-G7-T1-02-01-W3 | en | 2 out of 100 | same in other words | judge | parent | parent needed |
| 77 | ENGHL-G7-T3-02-05-W2 | en | 80l | no space before unit | mark | parent | parent asked, not needed |
| 78 | ENGHL-G7-T4-02-02-W2 | en | half an hour | close, wrong | no mark | parent | parent asked, not needed |
| 79 | ENGHL-G7-T2-04-02-W2 | en | the drummers' sticks | wrong apostrophe | no mark | parent, told: slip of "the drummer's sticks", spelling not penalised | parent MISLED |
| 80 | ENGHL-G7-T3-04-01-W1 | en | Naledi said "You took it to your room." | comma missing | no mark | parent, told: slip of "Naledi said, "You took it to your room."", spelling not penalised | parent MISLED |
| 81 | ENGHL-G7-T1-04-03-W1 | en | tightfisted | synonym | mark | wrong | FALSE WRONG |
| 82 | ENGHL-G7-T1-04-03-W1 | en | kind | wrong meaning | no mark | wrong | agree |
| 83 | ENGHL-G6-T1-04-03-W2 | en | to tell a secret by accident | same in other words | mark | parent | parent asked, not needed |
| 84 | ENGHL-G6-T1-04-03-W2 | en | to keep a secret | right word, wrong meaning | no mark | parent | parent asked, not needed |
| 85 | ENGHL-G7-T1-04-01-W1 | en | worse | wrong form | no mark | parent, told: slip of "worst", spelling not penalised | parent MISLED |
| 86 | ENGFAL-G7-T1-04-01-W2 | en | Precious dances at school. | copied question | no mark | parent, told: slip of "Precious danced at school.", spelling not penalised | parent MISLED |
| 87 | ENGFAL-G7-T4-04-04-W1 | en | does Anna live in Germany. | no question mark | no mark | right | FALSE RIGHT |
| 88 | ENGFAL-G7-T4-04-04-W1 | en | Is Anna living in Germany? | other right form | mark | parent | parent asked, not needed |
| 89 | ENGFAL-G7-T2-04-02-W1 | en | Karabo was hugged from Kgosi. | wrong word | no mark | parent | parent asked, not needed |
| 90 | ENGFAL-G6-T2-02-02-W2 | en | he fixd the radio | 1-letter slip | mark | parent, told: slip of "he fixed the radio", spelling not penalised | parent asked, not needed |
| 91 | ENGFAL-G6-T2-02-02-W2 | en | he broke the radio | right words, wrong meaning | no mark | parent | parent asked, not needed |
| 92 | ENGFAL-G6-T2-02-02-W2 | en | Because Ethan can repair things like a radio | right idea, other words | mark | parent | parent asked, not needed |
| 93 | ENGFAL-G6-T2-02-02-W2 | en | Why did Granny call Ethan the engineer | copied question | no mark | parent | parent asked, not needed |
| 94 | ENGFAL-G6-T3-04-01-W2 | en | Neo isn't late. | short form | mark | right | agree |
| 95 | ENGFAL-G6-T1-04-01-W1 | en | childrens | wrong plural (spelling tested) | no mark | wrong | agree |
| 96 | AFRFAL-G6-T3-04-02-W1 | af | toneelspeler | the usual Afrikaans word | mark | wrong | FALSE WRONG |
| 97 | AFRFAL-G6-T1-04-04-W1 | af | yskoud | accepted in Grade 7, not Grade 6 | mark | wrong | FALSE WRONG |
| 98 | AFRFAL-G6-T2-02-02-W3 | af | R20 | money | mark | right | agree |
| 99 | AFRFAL-G6-T2-02-02-W3 | af | R20.00 | decimal point | mark | right | agree |
| 100 | AFRFAL-G6-T2-02-02-W3 | af | R200 | ten times too much | no mark | parent | parent asked, not needed |
| 101 | AFRFAL-G6-T2-02-02-W3 | af | sy het R20 oor | full sentence | mark | parent | parent asked, not needed |
| 102 | AFRFAL-G6-T1-04-01-W1 | af | kinder | wrong plural (spelling tested) | no mark | wrong | agree |
| 103 | AFRFAL-G7-T1-04-01-W1 | af | kindere | wrong plural (spelling not marked as tested) | no mark | parent, told: slip of "kinders", spelling not penalised | parent MISLED |
| 104 | AFRFAL-G7-T4-04-04-W1 | af | Ruan is nie bang. | second 'nie' missing | no mark | parent | parent asked, not needed |
| 105 | AFRFAL-G7-T4-04-04-W2 | af | Neem Anele die flitslig. | no question mark | no mark | right | FALSE RIGHT |
| 106 | AFRHL-G6-T2-04-02-W1 | af | Oupa het gesit op sy bankie. | word order | judge | parent | parent needed |
| 107 | AFRHL-G7-T3-02-05-W2 | af | 17:00 | time | mark | right | agree |
| 108 | AFRHL-G7-T1-04-02-W1 | af | iemand fnuik | wrong word | no mark | parent | parent asked, not needed |
| 109 | AFRHL-G7-T1-04-02-W1 | af | om iemand te mislei | synonym | mark | parent | parent asked, not needed |
| 110 | AFRHL-G7-T1-04-02-W1 | af | ek weet nie | I don't know | no mark | parent | parent asked, not needed |
| 111 | AFRHL-G7-T2-04-04-W1 | af | weet nie | I don't know | no mark | parent | parent asked, not needed |
| 112 | NS-G7-T2-01-04-W1 | en | (empty) | empty | no mark | refused (empty) | agree (cannot send) |
| 113 | NS-G7-T3-03-03-W1 | en | conduction, convection, radiation | full list, 3 marks | mark | parent | parent asked, not needed |
| 114 | NS-G7-T3-03-03-W1 | en | conduction and radiation | 2 of 3 | part marks | parent | parent needed |
| 115 | SSG-G6-T1-01-04-W1 | en | Southern because it is below the equator and eastern because it is right of the prime meridian | full answer | mark | parent | parent asked, not needed |
| 116 | TECH-G7-T4-04-01-W1 | en | it must burn easily and be strong | one point opposite | part marks | parent | parent needed |
| 117 | SSG-G6-T4-01-03-W1 | en | idk | I don't know | no mark | parent | parent asked, not needed |
| 118 | ENGHL-G7-T1-02-04-W1 | en | It is a fact because she said it | wrong | no mark | parent | parent asked, not needed |
| 119 | EMS-G7-T4-02-03-W1 | en | A savings club. Each month R10 000 goes to one member | number with 5 digits | mark | refused (long_number) | BLOCKED |
| 120 | SSH-G6-T1-01-05-W2 | en | the king lived on the hill + the poor people lived below | plus sign | mark | refused (not_allowed) | BLOCKED |
| 121 | AFRFAL-G6-T1-02-05-W1 | af | metafoor want die son is rond en geel soos 'n goue bal | full answer | mark | parent | parent asked, not needed |
