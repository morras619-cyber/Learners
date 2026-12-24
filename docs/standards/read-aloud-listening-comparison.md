# Teaching audio: blind listening comparison and technical plan (for review, #63)

**Status:** proposed protocol and technical plan, 24 December 2026, for ChatGPT's independent
review. **No expenditure is authorised, and nothing is to be bought, subscribed to or
generated.** No production library will be generated until this protocol and plan have been
reviewed and the founder decides. Background research: `read-aloud-voice-investigation.md` and
the #63 feasibility comment.

## 1. Scope (founder, 24 December 2026)

- **Phase 1** is Foundation Phase Intelligent Teaching:
  - every approved teaching explanation;
  - mascot instructions;
  - guided interactions;
  - essential navigation and learning instructions;
  - reusable encouragement and feedback.

  Every released Foundation Phase teaching experience must be understandable without the child
  reading its explanations alone. The 215 clips per language counted so far are a starting
  inventory, not a limit.

- **Phase 2** gradually adds question instructions, hints and explanations, only where audio
  cannot reveal an answer or invalidate independent evidence. The question-bank library is not
  generated now.
- **Planning assumption:** one consistent voice per language.

## 2. Blind listening comparison (no cost)

**Candidates.** Only voices that can be heard at no cost and without creating a billing account:

- open voices run locally (Piper `af_ZA`; Piper's English voices, which are not South African);
- free public demo pages of commercial services, heard in the browser. Nothing is generated on
  an account, and no text other than the fixed test set is entered;
- one human reading of the test set by a volunteer founder contact, only if freely offered. This
  is never a recruitment.

Each candidate's licence is recorded before listening:

- commercial use;
- redistribution of generated files inside the app;
- ShareAlike or attribution duties;
- child-directed-service clauses.

Anything unclear is marked "needs a lawyer". A recommendation is never conditional on legal advice
that has not been given.

**Test set.** 20 lines per language from the Phase 1 inventory, fixed before listening:

- 4 teaching explanations;
- 3 mascot instructions;
- 3 number-heavy lines (for example "46", "ses-en-veertig", "0,25");
- 3 maths-term lines (tens, ones, bundle, number line; tiene, ene, bondel, getallelyn);
- 3 encouragement lines;
- 2 navigation lines;
- 2 hard words. In Afrikaans these have "ê", "ë", "ô" or "g". In English they are South African
  names and places.

**Blinding.** Each clip gets a random code. The order is shuffled per listener, and loudness is
matched. The listener does not know which voice is which. The key is sealed as in the AI pilot.

**Listeners.** The founder, plus any willing adult in the household. No child takes part:
listening by children counts as real-child participation, which is not authorised.

**Scores.** Each clip is scored 1 to 5 for:

- natural South African pronunciation (English or Afrikaans);
- warmth for a 6 to 9 year old;
- pace and clarity;
- correct maths terms and numbers;
- Afrikaans vowels and difficult words.

Any mispronounced number or term is noted. One wrong number disqualifies a voice for teaching
until it is fixed.

**AI's part.** Before listening, AI checks the script, the number words and the spelling of the
spoken text. It may transcribe clips automatically to flag likely mispronunciations. AI never
scores warmth or naturalness, and it never approves a voice or a clip. That is the founder's
decision, or a human reviewer's (FD-0026).

**Result.** For each language, a table of scores, notes and licence status, plus a
recommendation and its uncertainty. The table goes to #63 for ChatGPT's review, and then to the
founder.

## 3. Costs to report (estimates only; nothing is bought)

- **Generation:** per character or per clip for each candidate, and the Phase 1 total (about
  1,400 words per language).
- **Storage:** a Phase 1 library is a few MB per language. The full library is estimated at
  2.2 to 5.9 GB.
- **Data cost to families:** megabytes per lesson. Clips are downloaded once and kept.
- **Maintenance:** every wording change needs a new clip and a new approval.

## 4. Technical plan

1. **One key scheme (done in this change).** Question clips and teaching clips use the same id,
   built from the language and the exact words: `<language>-<16 hex of SHA-256>`
   (`src/questions/read-aloud-ids.ts`, `review/teaching/audio-manifest.cjs`).
   - Different words never share a recording.
   - The same words share one recording, across lessons and questions.
   - Texts with no words get no clip.
2. **Playback rules (done; tested in `src/questions/read-aloud.test.ts`).**
   - A clip plays only for its exact words, in its own language, when it is approved.
   - Only the instruction is read aloud.
   - Options, hints, explanations and passages are never read until Phase 2 reviews them by
     item type.
   - An outdated, unapproved or mislabelled clip never plays.
3. **Recorded list.** The browser looks up `RECORDED` by exact text. CI checks that each entry's
   id and fingerprint match its words.
4. **Version fingerprints and pronunciation context (next, for review).**
   - Each manifest entry already records the script revision.
   - A `spoken` field is added where the speaker needs help: "46" spoken as "forty-six", or a
     stress mark for a homograph. It is part of the fingerprint, so a change in how a line is
     spoken also needs a new recording.
5. **Approvals.** Approval is recorded per clip and fingerprint: who approved it, when, and what
   kind of approval it was (founder, or human reviewer). An AI check is recorded separately and
   never counts as approval.
6. **Release gate.** A Foundation Phase teaching lesson is not released while any of its lines
   lacks an approved clip. This is the existing standard, rule 4, and it stays as it is.
7. **Still to decide:** the file format (`.mp3` or another compressed format) and the serving
   path. Both stay open in the standard (section 4).

## 5. Not authorised

- No accounts, subscriptions, purchases or generation of the production library.
- No children listening.
- No production changes.
- No change to FD-0026 or to any release requirement.
