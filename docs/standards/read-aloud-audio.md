# Read-aloud teaching audio: architecture (draft, inactive)

Founder decision (21 December 2026): read-aloud is **mandatory for Foundation Phase teaching
before release** and should be available across Grades 1-7. Teaching audio is **prerecorded and
reusable**, in English and Afrikaans, and each clip belongs to the **exact approved teaching line
and its version**. Voice quality, storage and cost are investigated separately
(`read-aloud-voice-investigation.md`). Nothing has been bought, recorded or generated.

## 1. The idea in one paragraph

Every line a child can hear is listed in a **manifest**, built by code from the lesson script.
Each line gets a fingerprint of its exact words (a SHA-256 hash). A recording is stored under a
**clip id** made from the language and the exact words, so the same sentence ("Well done! You
worked hard.") is recorded once and reused everywhere it appears. A clip may play only when its
fingerprint matches the line's current words **and** a person has approved that recording for
those words. If anyone changes one word, the fingerprint changes and the old clip can never play
for the new wording: it must be recorded and approved again.

## 2. What the manifest holds (one entry per line and language)

| Field        | Meaning                                                                     |
| ------------ | --------------------------------------------------------------------------- |
| `key`        | Lesson, scene or question, and which line (e.g. `.../scene:the-4/say`)      |
| `locale`     | `en` or `af`                                                                |
| `text`       | The exact words, as approved                                                |
| `textHash`   | SHA-256 of the words                                                        |
| `revision`   | The lesson script revision (e.g. `d1-child-2`), for review traceability     |
| `clip`       | The recording this line needs (language + words), shared by identical lines |
| `numbers`    | Numerals in the line, so a reviewer checks each is spoken correctly         |
| `estSeconds` | A planning estimate of length (slow teaching pace), not a measurement       |

Builder: `review/teaching/audio-manifest.cjs` (maintainer-only, like `d1-build.cjs`). Tests in
`scripts/review/mif3-d1.test.ts` check that every line is listed in both languages, that the
manifest is stable, that identical lines share one clip, and that a changed or unapproved clip
never plays.

**Counts (corrected 24 December 2026, from the builder; the earlier figures of 182 lines and
144 clips were out of date):** D1 has 254 lines (127 in each language) and 166 distinct clips (83
per language), about 426 seconds of distinct audio. D2 has 194 lines and 178 clips (89 per
language), about 512 seconds. D3 is not in the builder yet. These are teaching lines only. The
Stage 35-40 question clips are counted separately (`docs/review/read-aloud-clips.md`).

**One key scheme (24 December 2026, #63):** question clips now use this manifest's clip id, which
is built from the language and the exact words (`src/questions/read-aloud-ids.ts`). The old
question ids were simple slugs that dropped accents and punctuation and were cut at 60
characters. Under them, 36 English and 77 Afrikaans ids were shared by different texts (for
example "Môre"/"more" and "I ran. I fell."/"I ran I fell."), and 58 texts with no words got an
empty id. Under the new scheme, texts with no words get no clip at all.

## 3. Rules

1. **Numbers are read as words** in the child's language: "40" is spoken "forty" or "veertig",
   "46" as "forty-six" or "ses-en-veertig". The speaker reads the line as written; the reviewer
   checks every number in `numbers`.
2. **English and Afrikaans are recorded separately**, by speakers of each language, never
   translated by a voice tool. The meaning and the maths must match (the script checker already
   refuses lines that name different numbers).
3. **Approval is per clip and per wording:** a teacher or the founder listens and approves. The
   approval is stored with the clip's `textHash`. A content edit therefore always needs a new
   recording and a new approval before audio returns.
4. **Missing audio never blocks learning:** in the review preview a missing clip falls back to
   the device's own voice (marked as a stand-in). In a release build the words are shown and the
   speaker button is hidden for that line. Foundation Phase teaching is not released while any of
   its lines lacks an approved clip (founder rule).
5. **Light on data:** clips are small compressed speech files, downloaded with the lesson and
   kept on the phone, so a child does not download the same sentence twice.
6. **Player words** ("Thank you!", the help offer, the back arrow's label) are part of the same
   manifest when the player moves into the approved renderer at G5.
7. **No child data:** audio is teaching content only. Nothing a child says or does is recorded.

8. **In the web app (#109, FD-0100):** the button is `src/components/kids/ReadToMe.tsx`, the one
   player `read-player.ts` beside it. It is used in Grades 1 to 3 lessons, mascot lines and help, and
   for the instruction of a practice question. Not in tests or check-ups, and never for an option, a
   hint, an explanation or a passage. The recording is fetched on the first tap, not with the page.
   Without an approved recording there is no button. No device voice is ever used there.

The first small set to record is `docs/review/read-aloud-teaching-clips.md`, made by
`scripts/review/read-aloud-teaching.ts` from the app's own words.

## 4. Not yet decided (founder)

- Who records (voice artist, teacher, or a licensed synthetic voice), at what cost, and where the
  files are hosted (South Africa first; open question 214).
- File format and bitrate (to be chosen from tests on real phones).
- Whether the parent can switch read-aloud off or slow it down.
