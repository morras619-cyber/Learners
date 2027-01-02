# 04 · Curriculum and content packs

Status: Current state [CONFIRMED]; packs [PROPOSED].

## Rules that do not change

- Curriculum lives in the database, imported from `data/` files with source references. **Nothing about CAPS is written into the mobile app.**
- Imports never reword objectives and keep ATP page numbers.
- Status lifecycle: draft → in_review → approved → retired.
- Every screen with non-approved content shows the prototype banner. On the phone, too, whenever `showsDraft` is true.
- Questions with arithmetic come from templates where code computes the answer **on the server**.
- No CAPS content, question text or answer exists in the app bundle. The bundle holds only screen wording (button labels), art and drawing code.

## How content reaches the phone

There are two routes, used for different things.

### Route 1: live API (default, milestone 1)

The phone asks the server for one question at a time (document 02). This is what the web does.

- New questions and fixes appear immediately, with **no Play Store release**.
- Answers never leave the server.
- Cost per 10-question session: about 30–60 KB compressed. [PROPOSED target, based on measured question sizes]

### Route 2: content packs (later, for offline and data saving)

A **content pack** is a compressed, versioned file of the _practice_ material for one grade, one subject or one term, built on the server from the database.

| Field               | Meaning                                                                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packId`            | e.g. `g6-maths-t3`                                                                                                                                             |
| `contentVersion`    | A fingerprint of the content inside. A change means "download again"                                                                                           |
| `formatVersion`     | Pack layout version; the app refuses packs it cannot read                                                                                                      |
| `visualSpec`        | Picture format version (document 02)                                                                                                                           |
| `curriculumVersion` | e.g. "2026 ATP"                                                                                                                                                |
| `status`            | Lowest status inside (draft / approved); drives the banner                                                                                                     |
| `items`             | Questions **without answers**: prompt, options, pictures (as data), hints                                                                                      |
| `marking`           | The versioned marking rules and answer data for **ordinary practice items only**, with a `markingVersion` (see below). Never present for protected assessments |
| `help`              | Hints, explanations, worked examples and "Show me how" steps for each item                                                                                     |

**Measured sizes** (gzip, all subjects, whole grade, everything included) [CONFIRMED]:

| Grade   | Size   |
| ------- | ------ |
| Grade 1 | 233 KB |
| Grade 4 | 445 KB |
| Grade 6 | 571 KB |
| Grade 7 | 938 KB |

Natural Sciences Grade 7 alone is 209 KB. A term pack for one subject would usually be 20–80 KB.

**Update without a store release.** On opening, the app sends its pack versions in one small request (`GET packs?have=...`). The server answers with only the packs that changed. Downloads happen on Wi-Fi by default; a parent setting allows mobile data.

**Template questions** (most Maths) are generated on the server from code. A pack can carry a **pre-generated batch**, for example 30 variants per objective, made on the server. The phone never runs the template code, so there is no second question engine.

## Answers and offline marking: founder decision (12 December 2026)

**Decided:** one authoritative marking system, on the server. Ordinary downloaded practice gives the child **immediate provisional marking, hints, explanations and worked examples** offline. The server validates and re-marks every answer when the phone reconnects, and the server's result wins.

How this is done without a second educational engine:

1. **Shared deterministic rules, not a rewrite.** The marking functions for each question format (choose one, build a word, word bank, order, match, true/false, numeric, spelling…) are pure functions on the server today. They are packaged from the **same source** into a small, versioned rule set (`markingVersion`) that the app runs. Nobody writes a second marker by hand.
2. **Template questions** (most Maths) arrive as pre-generated variants with their computed answers. The phone never runs the template code.
3. **Explanations, hints and worked examples** ship in the pack, in English and Afrikaans, written once on the server.
4. **Re-marking on sync.** The server marks every synced answer with its own marker. If it disagrees with the phone, the server wins, the child sees the correction, and the disagreement is logged as a defect.
5. **Equivalence test.** Every question in every pack is marked by both paths with correct, wrong and edge-case answers; any difference fails CI (document 08).

**What never goes into a download:** answers for check-ups, re-checks, practice tests and exams, teaching-engine checks, readiness checks and any other protected assessment. Those stay online-only, so their answers never leave the server before the child has answered.

**Honest limits:**

- Answer data in a practice pack can be extracted by a determined person. That is accepted **for ordinary practice only**, because offline practice never counts as independent evidence (document 05).
- Offline practice never establishes independent mastery, diagnostic confirmation or retention, however it is marked.

## Media

- Question pictures are emoji from a word list. They have no files and cost nothing.
- Buddy art (30 WebP, 18–31 KB each) and lion art ship with the app.
- Read-aloud audio is not recorded yet; the list of recordings is empty. When it exists, audio files should be separate optional downloads per language and grade, never inside a question response.
- **Rights.** The new adventure art on the mobile branch has no stated source or licence. It needs confirming before release (document 10).

## Curriculum versions

- A content pack records its `curriculumVersion`.
- When a new ATP version is imported, the server marks old packs as replaced.
- Learner history stays linked to objective IDs, as it does today. Mapping old to new objectives is a curriculum decision for you and teachers, not a mobile one.
