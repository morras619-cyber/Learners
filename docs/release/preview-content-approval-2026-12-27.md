# Existing preview: integration candidate WP01 (#117)

**Status: approved, merged and on the preview since 27 December 2026, 19:25 UTC (#149).** Replaced on 28 December by the
version of FD-0104, once #117 says it is live. The rest of this page is as it was before the merge.

|                          |                                                                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Code                     | `e00076bc96db9b2967b99fd54e9e7230230409bf` (`evidence-classes`). Later commits here: this page, and two lines of one phone test |
| Joins                    | `integration` at `bb4a924afe3e08527d5766bae809d98ceb1e3765`                                                                     |
| Content version live now | `2d31c570d30494d23886d0589d42d179390d5ae561dae2161eaf9f8913e18f4a`                                                              |
| Content version proposed | `f3ab3abdeaf8b7be0f86068eb914b5807421a40a498db17c235af6f581354a8d` (preview)                                                    |
| Where it goes            | The one existing website and its one existing database. Nothing new is made                                                     |

## 1. Does it fit the current integration branch?

- 32 commits ahead and 0 behind: nothing to reconcile, no conflicts.
- Full checks on this exact commit: run 52127614733, 13 of 13 jobs. Unit 8,969, database 2,588, browser 161 passed and
  10 skipped.
- The pull request also runs phone checks that did not run on that commit. They found one unused name in the phone test
  `mobile/tests/parentArea.test.cjs`. It is corrected; what the test checks is the same, and no app code changed.
- No change in `prisma`, `data`, `package.json`, the data inventory, `src/lib/config.ts` or `.env.example`: no database
  structure, question, package, setting or switch changes. The frozen system is intact (51 files).
- The phone: the parent answers of the server were compared before and after on the same made-up families, in English
  and Afrikaans. No field was removed; two were added (`kinds`, `changed`), which an older phone app leaves unused.

## 2. Why the content version changes although no question does

The version number also covers the program files that the import loads. Of the 428
files it covers now (421 before), 3 are new, 3 changed, and 4 existing files are the same but are covered for the first time,
because the new reader loads them: `src/curriculum/approval.ts`, `src/curriculum/held-content.ts`, `src/db/leave-out.ts` and
`src/practice/open-work.ts`. None is a question, a lesson or the database structure.

| File                          | Lines + / − | What it does                                                                      |
| ----------------------------- | ----------- | --------------------------------------------------------------------------------- |
| `src/evidence/child.ts`       | new, 766    | The one reader of what a child's stored answers may show                          |
| `src/evidence/classes.ts`     | new, 187    | Alone, with help, or straight after teaching                                      |
| `src/evidence/corrections.ts` | new, 190    | The list of questions with a known mistake, and what their answers may still show |
| `src/exams/practice-test.ts`  | 13 / 5      | Marks stay; nothing is concluded from a question with a known mistake             |
| `src/exams/ready-evidence.ts` | 16 / 3      | "Ready" and the study plan use the same reader                                    |
| `src/lib/study.ts`            | 4 / 2       | The study plan sees a difficulty where all work was done with help                |

Recalculated on 27 December for both sides with the build's own function: `integration` gives `2d31c570…`, the
candidate gives `f3ab3abd…`. The same two numbers came from clean checkouts
of `bb4a924` (421 files) and `ad47b7f` (428 files); every file with its SHA-256 is in `content-version-f3ab3abd-manifest.txt`. To repeat:
`npm ci`, `npx prisma generate`, then `contentFingerprint(process.cwd(), { isProduction: false })` of
`scripts/db/content-fingerprint.ts`. The unapplied patch `docs/specs/evidence-next-content-version.patch` (`5f1c05c6…`) is **not** part of this.

## 3. The least that must be approved

1. ChatGPT: independent check of this candidate. Given with conditions on 27 December (#149): the count of section 4, green phone
   and full checks on the last commit, and the steps below.
2. Founder: content version `f3ab3abd…`, for the preview and made-up families only. **Approved on 27 December 2026 (#150),
   subject to** ChatGPT's final technical clearance and a successful read-only check of the hosted database.

Not needed: a migration, a change in Neon or Vercel, a switch, a secret, money, or anything for `main` or production.

After both, in this order. Any failure stops it, and the website stays as it is:

0. The count of section 4: done, all 0.
1. The read-only check of the real preview database: **passed for this version** on `910464a` (run 52148527536, 27 December,
   18:04 UTC): 22,347 questions checked, 0 new, 0 changes, no conflicts, 39 migrations. What came after `910464a` is the
   approval, records, that check's own setting and one test; the version number is the same.
2. The approval file and the register; full checks on that commit; the version number calculated once more.
3. The recovery time (UTC) on the pull request; merge into `integration`; the existing website builds itself.
4. The read-only check again; then the founder tries the website and the phone.

## 4. WP03 and WP05: what is not corrected yet, and why it does not mislead here

The fractions check-up report (`src/diagnosis/report.ts`) and the Brain do not use the list of corrections yet. They would
still count old answers to **seven check-up questions**: `FR6-EQUIV/simplify`, `FR6-MIXED/mixed-to-improper`,
`FR6-MIXED/improper-to-mixed`, `FR6-PERCENT/percent-story`, `FR6-PERCENT/percent-missing-whole`,
`FR6-OF/of-missing-whole` and `FR5-OF/of-missing-whole`.

- **No new harm:** neither file is changed. On the same data the check-up reports before and after are identical.
- **There are no such answers in the preview database: counted, 0.** ChatGPT ran `retired-questions-count.sql` on it on
  27 December 2026, 17:27 UTC, in a READ ONLY transaction (#149, comment 8126218223): 137 check-up answers, and 0 in all six
  "must_be_0" columns: by link, by saved name, cannot tell, names disagree, saved rounds and saved help. Claude
  did not see this result directly. The count holds for that moment; these questions are no longer asked, so it should stay 0.
  On the local copy bad cases were planted for the first five columns and each was found; saved help was not planted.
- **They are not asked any more:** new check-ups, practice, re-checks and lessons (`src/diagnosis/checkup.ts`) and teaching
  journeys (the question packs) leave them out, with tests (`held-fractions`, `checkup.db`, `same-day.db`, `grade6-fractions`).
  A round saved before the retirement could still go on with one; the count covers saved rounds.
- **Not solved for any other database.** Before real families or a release, the check-up report and the Brain must follow
  the same rule, together (WP03 #38, WP05 #51). #117 stays open. "All readers corrected" must not be claimed.
- Brain v4.3 stays the default. v4.4, v4.5 and #51 stay off. The order of the test-readiness rules is unchanged and
  waits for the founder. "Has recovered", where an answer's level is not known, stays provisional.

## 5. Accounts, answers and progress

Rehearsed locally: `integration` imported first, with made-up families, 215 practice answers, 30 test answers and one open
teaching journey; then the candidate's import on the same database.

| Compared, before and after | Result                            |
| -------------------------- | --------------------------------- |
| 59 tables, every row       | 0 added, 0 changed, 0 removed     |
| Migrations                 | none waiting                      |
| Questions                  | 22,347 checked, 0 new, 0 changed  |
| Second run                 | seen as unchanged, import skipped |

Only the stored version number changes. On the real preview the build may, as always, add made-up calendar entries for the
demonstration child. Sign-in, the phone link and its address are not touched.

## 6. What will look different

Marks stay the same, but **some "alone" numbers go down**: an answer soon after an explanation no longer counts as alone. In the
rehearsal one demonstration child went from 91 to 80 "alone", and from 1 to 12 "with help or seen before". Where this
happens the parent sees: "Why some numbers are lower now … No mark changed." The other four children had no such change.

The phone's new wording needs the phone app opened again from `integration` through the existing workflow and the same
connection. The website and an already open phone app work without it.

## 7. Going back

No stored data changes, so the version of today can read everything. Vercel _Instant Rollback_, then a pull request that
undoes the merge. The approval file must then name `2d31c570…` again. Neon's existing six-hour history is the last resort.

## 8. Limits

- Made-up children only: this does not show that children learn more, nor that the conclusions are right for real children.
- In the 88 made-up histories, two real difficulties were missed and unclear cases gave more false alarms than the old rule.
- The rehearsal ran on PostgreSQL 16; the preview has PostgreSQL 18. No real phone was used.
