# A-CAL-3: curriculum-source labels against the official document titles

**Status:** preparation only (CAR row CUR-03, issue #20), 24 December 2026. No database or code
change. The database change goes to the founder separately.

**How this was checked:** an AI curriculum-researcher agent, read-only. It compared the labels the
app stores with the title and year printed on page 1-2 of each document (pdftotext; page images
where there is no text layer). This is **AI-checked, not teacher-reviewed**.

## The two labels the app stores

1. **Version name, "2026 ATP", on every row.** It is `ACTIVE_VERSION` in `src/db/seed.ts:155` and
   `curriculum_version` in every topic-map and name-file Source sheet. `src/curriculum/import.ts:54-57`
   writes it to `CurriculumVersion.name`. It is shown on the admin pages
   (`src/app/admin/page.tsx:62` and `src/app/admin/topics/[topicId]/page.tsx:37`).
2. **Document label.** Each topic map's `main_document_title` and `main_document_version` go to
   `SourceDocument` (`import.ts:59-71`). It is shown on `src/app/admin/topics/[topicId]/page.tsx:44`.

## Table

| #   | Family (docs/sources)                                               | Used for                               | Printed title (PDF page 1 or 2)                                                                                                                    | Printed year              | Stored document label | Proposed label     | Verdict                                                   |
| --- | ------------------------------------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | --------------------- | ------------------ | --------------------------------------------------------- |
| A   | English HL Foundation Phase 2021                                    | Gr 1 T1-4; Gr 2 T1, T2, T4; Gr 3 T1-4  | p1 "English Home Language Grade 1 / Revised National Teaching Plan"; p2 "2021 Annual Teaching Plan – Term 1"                                       | 2021                      | 2021 revised ATP      | ATP 2021 (revised) | Document label accurate; version name wrong               |
| B   | English FAL Foundation Phase 2021                                   | Gr 1-3 T1-4                            | p1 "… Revised National Teaching Plan"; p2 "2021 Annual Teaching Plan – Term 1"                                                                     | 2021                      | 2021 revised ATP      | ATP 2021 (revised) | As A                                                      |
| C   | Afrikaans EAT Foundation Phase 2021                                 | Gr 1 T1-3; Gr 2-3 T1-4                 | p1 "… Hersiene Nasionale Onderrigplan"; p2 "2021 Hersiene Nasionale Onderrigplan" (some files: "2021 Onderrigplan", "2021 Jaarlikse Onderrigplan") | 2021                      | 2021 revised ATP      | ATP 2021 (revised) | As A                                                      |
| D   | Afrikaans Huistaal Gr 1-2 2021                                      | Gr 1, Gr 2                             | p1 "2021 Annual Teaching Plan Template … Hersiene Nasionale Onderrigplan"                                                                          | 2021                      | 2021 revised ATP      | ATP 2021 (revised) | As A                                                      |
| E   | Mathematics Gr 1-3 2023/24                                          | Gr 1-3                                 | p1 "2023/24 ANNUAL TEACHING PLANS: MATHEMATICS: GRADE 1"                                                                                           | 2023/24                   | 2023/24 ATP           | ATP 2023/24        | As A                                                      |
| F   | Mathematics Gr 6-7 2023/24                                          | Gr 6, Gr 7                             | p1 "2023/24 ANNUAL TEACHING PLANS: MATHEMATICS: GRADE 6"                                                                                           | 2023/24                   | 2023/24 ATP           | ATP 2023/24        | Document label accurate; 2026 basis unclear (question 3)  |
| G   | Mathematics Gr 4-5 2026                                             | Gr 4, Gr 5                             | p1 "2026 ANNUAL TEACHING PLANS: ENGLISH MATHEMATICS: GRADE 4 (TERM 1)"                                                                             | 2026                      | 2026 ATP              | ATP 2026           | Accurate                                                  |
| H   | Natural Sciences and Technology Gr 4-6, Natural Sciences Gr 7, 2026 | Gr 4-7                                 | p1 "2026 Annual Teaching Plan / Natural Sciences and Technology: Grade 4"                                                                          | 2026                      | 2026 ATP              | ATP 2026           | Accurate                                                  |
| I   | Social Sciences Gr 4-7 2023/24                                      | Geography, History Gr 4-7              | p1 "2023/24 ANNUAL TEACHING PLANS: SOCIAL SCIENCES (GEOGRAPHY): GRADE 4"                                                                           | 2023/24                   | 2023/24 ATP           | ATP 2023/24        | Document label accurate; version name wrong               |
| J   | Life Skills Gr 4-6 2023/24                                          | Gr 4-6                                 | p1 "2023/24 ANNUAL TEACHING PLANS: LIFE SKILLS (PERSONAL AND SOCIAL WELLBEING …): GRADE 4"                                                         | 2023/24                   | 2023/24 ATP           | ATP 2023/24        | As I                                                      |
| K   | English HL and FAL Gr 4-7 2023/24                                   | Gr 4-7                                 | p1 "2023/24 ANNUAL TEACHING PLANS: ENGLISH HOME LANGUAGE: GRADE 4" (Gr 7: "2023-2024 …")                                                           | 2023/24                   | 2023/24 ATP           | ATP 2023/24        | As I                                                      |
| L   | Afrikaans HL and EAT Gr 4-7 2023/24                                 | Gr 4-7                                 | p1 "2023/2024 JAARLIKSE ONDERRIGPLAN: AFRIKAANS HUISTAAL: GRAAD 4"                                                                                 | 2023/24                   | 2023/24 ATP           | ATP 2023/24        | As I                                                      |
| M   | Gr 7 EMS, LO, Technology, Creative Arts 2023/24                     | Gr 7                                   | p1 "2023/24 ANNUAL TEACHING PLANS: ECONOMIC AND MANAGEMENT SCIENCES: GRADE 7"                                                                      | 2023/24                   | 2023/24 ATP           | ATP 2023/24        | As I                                                      |
| N   | CAPS FP Life Skills Gr R-3                                          | Life Skills Gr 1-3                     | p1 "Curriculum and Assessment Policy Statement … LIFE SKILLS … Foundation Phase Grades R-3"                                                        | p3 "© 2011"               | CAPS 2011             | CAPS 2011          | As I                                                      |
| O   | CAPS FP English HL Gr R-3                                           | English HL Gr 2 T3                     | p1 "ENGLISH HOME LANGUAGE Curriculum and Assessment Policy Statement Foundation Phase Grades R-3"                                                  | p3 "© 2011"               | CAPS 2011             | CAPS 2011          | As I                                                      |
| P   | KABV GF Afrikaans EAT Gr 1-3                                        | Afrikaans FAL Gr 1 T4                  | p2 "KURRIKULUM- EN ASSESSERINGSBELEIDSVERKLARING graad 1-3 afrikaans EERSTE ADDISIONELE TAAL"                                                      | p3 "© 2011"               | KABV 2011             | KABV (CAPS) 2011   | As I                                                      |
| Q   | KABV GF Afrikaans Huistaal Gr R-3                                   | Afrikaans HL Gr 3                      | p1 "Kurrikulum- en assesseringsbeleidsverklaring … Afrikaans HUISTaal … Grondslagfase Graad R-3"                                                   | p3 "© 2011"               | KABV 2011             | KABV (CAPS) 2011   | As I                                                      |
| R   | CAPS IP Mathematics Gr 4-6                                          | Gr 4 cross-references                  | p1 "Curriculum and Assessment Policy Statement MATHEMATICS Intermediate Phase Grades 4-6"                                                          | p3 "© 2011"               | CAPS 2011             | CAPS 2011          | Accurate                                                  |
| S   | KABV 2011 books for official Afrikaans subject names                | Afrikaans names, non-language subjects | Only KABV IF Wiskunde Gr 4-6 checked: p3 "© 2011 Departement van Basiese Onderwys"                                                                 | not verified for 16 books | KABV 2011             | KABV (CAPS) 2011   | Insufficient evidence for 16 books (not in this checkout) |
| T   | docs/sources/2027 (Maths Gr 6-7, Social Sciences Gr 4-7)            | Not used by live content               | p1 "2027 ANNUAL TEACHING PLANS: ENGLISH MATHEMATICS: GRADE 6 (TERM 1)"                                                                             | 2027                      | none                  | ATP 2027           | n/a                                                       |

No ATP prints an implementation phrase ("for implementation in …"); the year is in the title only.
DBE Circular S19 of 2025 p1: "RETENTION OF GRADES R-12 2023/2024 ANNUAL TEACHING PLANS … FOR 2026
ACADEMIC YEAR", and p2 "remain applicable for 2026". Circular S19 of 2026 p1: "… FOR 2027 ACADEMIC
YEAR" (read from page images).

## Discrepancies

1. The version name "2026 ATP" is accurate only for families G and H. For the others it names the
   2026 academic year, not the document. Founder decision (open question 321).
2. Register row CUR-02 says `SourceDocument.versionLabel` "still says '2026 ATP' for 2023/24 and 2021
   documents". The Source sheets store "2023/24 ATP" and "2021 revised ATP"; only
   `CurriculumVersion.name` says "2026 ATP". Register note to correct.
3. The stored 2021 titles combine the cover ("Revised National Teaching Plan", no year) with page 2
   ("2021 Annual Teaching Plan"). They are not printed in that form (open question 321).
4. Three cited 2011 books and 16 of the 17 KABV name books are not in this checkout (gitignored
   `docs/sources/CAPS_*.pdf`). Store them, or record their hashes (open question 321).
5. Grade 6-7 Mathematics: Circular S19 of 2025 p2 excludes "Natural Sciences & Mathematics for
   Intermediate and Senior Phases" from the retention, and the app has no 2026 Gr 6-7 Maths plan.
   This stays open question 285.
6. The 2027 plans do not print "Revised"; label them "ATP 2027" (open question 321).
7. Grade 4 Maths: the register says the DBE index labels it "Mathematics (2027)"; the PDF prints 2026. Already DBE letter question 4.
8. Small wording differences (Afrikaans FAL Gr 1 T2 cover "(2021)" where the sister files say
   "(2020)"; the Dance plan adds "NATIONAL"): teacher-review note only.
