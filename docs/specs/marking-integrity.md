# Marking integrity: the semantic marking principle (specification for independent review)

**Status:** proposed specification, 24 December 2026, for ChatGPT's independent review (#42). **No
marking rule, lock, importer or schema change is made by this document.** The existing rules in
`docs/deployment-safety.md` (S1 marking lock; section 3, superseding) stay in force unchanged until
this specification is reviewed and its safeguards are separately opened as work.

## 1. The principle (founder decision, 24 December 2026)

> Changes that affect what constitutes a correct answer, the meaning of answer options, accepted
> alternatives, marking rubrics or assessment validity must preserve historical assessment
> integrity through a new question ID or version where previous answers exist.
>
> Cosmetic wording, spelling and punctuation corrections that do not change meaning may follow the
> existing authorised correction process.
>
> Historical answers and marks must never be silently reinterpreted.

ChatGPT's third review (#42) adds that this holds **regardless of the draft label**: once an item
has answers, being a draft does not exempt a meaning change.

## 2. Definitions

- **Semantic change.** Any change that could make a past answer mean something different, or be
  marked differently, if it were judged against the new version. This includes changes to:
  - the correct answer or key;
  - accepted alternatives, including spelling variants and both languages;
  - what any option means, including its text;
  - which misconception a wrong option is taken to show;
  - the marks, the memo points, the rubric or the mark total;
  - the objective, format or construct;
  - for a reading item, the passage text on which the answer depends;
  - a translation where the English and Afrikaans now ask different things.
- **Cosmetic change.** A spelling, punctuation, spacing or capitalisation correction, or a
  rewording, that leaves the meaning of the question, every option and every accepted answer
  exactly as it was. When in doubt, it is semantic.
- **Has answers.** The question id appears in any stored child answer: `Attempt`,
  `PracticeTestAnswer`, help tries, check-ups, journeys or games. The repository cannot see the
  database, so the safeguards treat **every published (locked) id as possibly answered**.

## 3. What already protects history today (verified in code, 24 December 2026)

| Protection                                                                                                         | Where                                             |
| ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| Marking fields of tap questions are fingerprinted per id; a change under the same id fails CI                      | `src/questions/marking-lock.ts`, S1               |
| Written questions: objective, format and marks are fingerprinted                                                   | the same                                          |
| A correction to marking gets a new id plus a `superseded` entry; the old row and its answers stay; audit log entry | `docs/deployment-safety.md` section 3             |
| The importer refuses any change to a reviewed question, and any marking change to a draft                          | `src/questions/import.ts` (around line 209)       |
| Each answer stores what was shown: prompt, choices and the correct answer                                          | `Attempt.shown`, `PracticeTestAnswer.shown`       |
| Each answer stores its own result: `isCorrect`, `misconceptionCode`, `marksAwarded`, `pointsTicked`                | `prisma/schema.prisma`                            |
| Written answers keep the memo they were marked with                                                                | `src/questions/import-written.ts`, header comment |

## 4. Gaps against the principle

| #   | Gap                                                                                                                                                           | Risk                                                                                                                                                                                                                                                                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1  | Option **text** counts as wording: a draft option's meaning can change under the same id and key (deployment-safety section 9).                               | A past tap on "B" would now mean a different answer.                                                                                                                                                                                                                         |
| G2  | Written **accepted answers and memo points** are not locked; the importer may correct them on drafts.                                                         | Stored marks stay, but the item's construct silently changes; old and new answers become incomparable. **Built on a candidate branch, not yet live (#142):** `src/questions/memo-lock.ts` lists every memo; a change fails unless it is listed with its reason and decision. |
| G3  | The draft label exempts a draft from the stricter rule, even when it has answers.                                                                             | Contradicts the principle as clarified by ChatGPT.                                                                                                                                                                                                                           |
| G4  | **Reading passage text** is treated as wording.                                                                                                               | A passage edit can change which option is right without touching the key.                                                                                                                                                                                                    |
| G5  | **English/Afrikaans pairs:** a meaning change in one language passes as "wording".                                                                            | Afrikaans and English answers stop measuring the same thing.                                                                                                                                                                                                                 |
| G6  | **Template questions** compute answers in code; a template change alters future items under the same template id.                                             | Historical attempts are safe (they store `shown`), but evidence aggregated by template mixes versions. Needs checking.                                                                                                                                                       |
| G7  | **No test asserts** that reports, mastery, readiness and exports read the stored result (`isCorrect`, `marksAwarded`) and never re-mark from current content. | A future change could silently reinterpret history.                                                                                                                                                                                                                          |

## 5. Proposed safeguards (to be opened as separate, reviewed work)

- **SM1. Extend the lock to every semantic field.**
  - Written questions: accepted answers in both languages, memo points and their marks, and the
    rubric.
  - Reading items: a fingerprint of the passage text.
  - The lock file only ever grows. Existing entries are re-baselined once, in a single reviewed
    commit that records the old and new fingerprint for every id. Nothing in history is
    rewritten.
- **SM2. A wording-corrections ledger for text under the same id.**
  - Covers prompt, option text, hint, explanation and passage.
  - A change to any of them needs an entry in `data/questions/wording-corrections.json`: id,
    field, language, before-hash, after-hash, classification (`cosmetic`), reason, reviewer
    record and date.
  - CI fails on an option-text or passage change that has no entry.
  - Prompts, hints and explanations are recorded but do not fail CI. They remain covered by the
    existing process.
  - "Cosmetic" needs two blind AI reviews that agree it is meaning-preserving, plus the
    founder's approval. AI review alone never approves.
  - Any doubt means the change is semantic, so the question gets a new id.
- **SM3. No draft exemption once answered.**
  - The importer refuses an in-place change to a draft question that has stored answers when
    the change touches any SM1 field, or option or passage text without an SM2 entry.
  - The existing preflight already reports "has answers", so the hosted import shows these
    cases before anything is written.
  - The refusal tells the author to add a new id and a `superseded` entry.
- **SM4. History is never re-marked.**
  - Tests cover each consumer of past answers:
    - the parent report and check-up results;
    - mastery and evidence;
    - readiness and Help tonight;
    - journeys;
    - the data export.
  - Each test changes the current question content after an answer is stored, and asserts that
    the result, the evidence and what is shown to the parent are unchanged. Every consumer reads
    the stored result and `shown`, not the current key.
- **SM5. Translation parity.** A change to one language's text of a paired question needs an SM2
  entry that also confirms the other language still asks the same thing.
- **SM6. Templates.** Template ids become versioned when their answer logic changes. Evidence is
  never pooled across template versions without a recorded equivalence. A first read-only audit
  establishes whether any template has changed answer logic under the same id.

## 6. Tests that would prove the safeguards (to be written first, and shown failing where a gap exists)

1. Option text changed under the same id with no ledger entry: CI fails (G1).
2. Written accepted answer or memo point changed under the same id: the lock fails (G2).
3. A draft with stored answers and a semantic change: the importer refuses (G3).
4. Passage text changed: the lock fails without a ledger entry (G4).
5. A one-language meaning change: refused without a parity confirmation (G5).
6. After a stored answer, the current content changes: the report, mastery, readiness, journey
   and export results are identical (G7).
7. Superseding: the old id is retired, its answers and marks are unchanged, and the audit row is
   written. An existing test is extended.
8. A cosmetic spelling fix with a ledger entry: allowed, and the marking fingerprint is unchanged.

## 7. Questions for the reviewer and founder

1. Should every locked id be treated as answered? Recommended: yes, because the repository cannot
   see the database.
2. Should prompts, hints and explanations also fail CI without a ledger entry? Recommended: no for
   now. They do not decide marking, but they are recorded.
3. Who confirms "cosmetic" for Afrikaans? Recommended: two AI reviews plus the founder now, with a
   human Afrikaans reviewer kept as a release requirement (LNG-11).
4. RDG-03 Q6: its correct option changes meaning, so its correction is a new id. Q7 and Q8 (hint
   and explanation) may keep their ids under SM2. All three stay held until a reviewed
   correction (A-SAF-3).

## 8. Not authorised by this document

- No change to the lock, the importer, the schema, the questions or any hosted database.
- The two CRA release migrations are untouched.
- No second marking or evidence system: every safeguard extends the existing lock, importer and
  stored-answer model.
