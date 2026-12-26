# Stage 35: Grades 1-3 English Home Language questions (plan)

Status: **built** (approved by the founder on 7 December 2026, with the proposals for flags 1
and 2). What was built is in section 9.

## 1. Founder decisions (7 December 2026)

- **Grades 1-3 languages come next**, before Life Skills Grades 4-6 (the old Stage 35). The
  rest of the order in `learning-experience-plan.md` moves up one place.
- **Read-aloud: recordings later.** We start now with no sound. Questions are built with
  pictures, big letters and very few words. A "Read to me" button is ready in the code, but it
  stays hidden until real voice recordings exist. This stage produces the list of short clips
  to record. The recording itself is a once-off cost, to be decided later. This closes open
  question 46.
- **English Home Language first**, then English FAL, Afrikaans HL and Afrikaans FAL. Each one
  is a later stage with its own plan.

## 2. What is in scope

English Home Language Grades 1-3 has **500 objectives** in the app:

| Grade | Objectives | ATP terms in the app                                        |
| ----- | ---------- | ----------------------------------------------------------- |
| 1     | 187        | Terms 1-4                                                   |
| 2     | 135        | Terms 1, 2 and 4 (the Term 3 ATP is not in `docs/sources/`) |
| 3     | 178        | Terms 1-4                                                   |

Each term has five topics: Listening and Speaking, Phonics, Reading, Writing and Handwriting.

## 3. What the app can practise, and what stays classroom only

This uses the same rule as Stages 25-33. An objective gets questions when **at least one of its
parts** can be practised and marked for certain on a screen. Otherwise it is listed as
classroom only, with the reason.

| Topic                      | Plan                                                                                                                                                                                                                                                                                                                                                                            |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Phonics**                | Practise every objective: first and last letter of a picture word, rhymes, word families (-at, -am, -it), building 3-letter words, blends (bl, fl, sl), digraphs (sh, ch, th), later vowel spellings (ow/ou, ie/igh/y), ph and gh, and homophones in Grade 3. Each only as the ATP names it, in the term it names it.                                                           |
| **Reading**                | Practise the parts that can be marked: telling pictures from print, reading left to right, sight words, phonic words in sentences, short stories with "who / what / what happened first" questions (from Grade 1 Term 3), and sequencing. Objectives that are only "reads big books with the teacher", "reads aloud in a group" or "reads for pleasure" are **classroom only**. |
| **Writing**                | Mostly **classroom only** (drawing, copying news from the board, shared writing). The parts that can be practised are capital letters, full stops, spelling taught words (Grades 2-3, "spell it" with letter tiles) and putting the words of a sentence in order.                                                                                                               |
| **Handwriting**            | **Classroom only** (forming letters needs a pencil).                                                                                                                                                                                                                                                                                                                            |
| **Listening and Speaking** | **Classroom only** (without sound the app can't play a story or hear the child speak). This can be looked at again once recordings exist.                                                                                                                                                                                                                                       |

**Estimate:** about **half** of the 500 objectives get questions (roughly 230-270). Each one
gets about 3 questions, as in Grades 4-7, so about **700-800 questions** in total. The exact
lists, with a reason for each classroom-only objective, go in the data files and in section 7
of this document when it is built.

## 4. How a question looks for a child who can't read yet

- **Pictures first.** Each picture is an emoji from the phone's own font, as the animals
  already are. Nothing is downloaded, and nothing costs data apart from the page itself. There
  is a fixed list of about 150 picture-words (cat, sun, fish, ...). Each one is checked to
  have one clear name, and its first sound must be the letter's usual sound: no "knife" for
  k, no "phone" for p.
- **Very few words.** Each kind of question has **one fixed instruction of at most six words**,
  e.g. "Which one starts with **b**?", "Which ones rhyme?", "Make the word." The child sees
  the same few instructions again and again, so they learn them quickly. It also keeps the
  list of clips to record short (about 20 instructions, plus the picture-words).
- **Few choices.** Grade 1 has at most 3 options, Grades 2-3 at most 4. Options are 48px or
  bigger, as on every child screen.
- **Short stories.** Stories are written for this app, never copied, with South African names
  and places. Grade 1: at most 3 short sentences. Grade 2: at most 6. Grade 3: at most about
  120 words. They follow the Stage 28 passage rules.
- **English only.** These questions are in English only, as for every language subject
  (Stage 27c). There is no Afrikaans translation.
- As always: draft status, the prototype banner, marking by fixed answer keys, and no typing
  apart from tapping letter tiles.

## 5. What gets built (code)

| Part    | What                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **35a** | Question format additions: **picture options** (an emoji plus its word; the word can be hidden, e.g. for "which starts with b?"); a new **"make the word"** format (tap letter tiles in order: c-a-t), marked exactly; the hidden **"Read to me"** slot, which plays only our own files from our own server once they exist. Checks that refuse a picture not on the list or an instruction longer than six words. Tests for all of it. |
| **35b** | Grade 1 questions, Terms 1-4                                                                                                                                                                                                                                                                                                                                                                                                            |
| **35c** | Grade 2 questions, Terms 1, 2 and 4                                                                                                                                                                                                                                                                                                                                                                                                     |
| **35d** | Grade 3 questions, Terms 1-4                                                                                                                                                                                                                                                                                                                                                                                                            |
| **35e** | Review sheet for teachers, the list of clips to record, e2e (a Grade 1 child answers picture and letter-tile questions; accessibility and touch-target checks), screenshots, coverage re-measured, full CI, report                                                                                                                                                                                                                      |

**No new information about children is stored.** Answers are saved in the same way as every
other question. `docs/data-inventory.md` only gains a line saying that tile answers are stored
as letter keys.

## 6. Flags (I will not decide these)

1. **Which letters in which week (Grade 1 Term 1).** The ATP only says "some single letters"
   and "2 vowels and at least 6 consonants". It does not say which ones. **My proposal:** Term 1
   letter questions use any letter that has a clear picture-word, and a teacher says later
   whether to narrow it down. I will not use a commercial phonics order (e.g. s-a-t-p-i-n),
   because that is not CAPS.
2. **High-frequency (sight) words.** The ATP mentions "high-frequency word lists" but gives no
   list. Unless we find a list in a DBE document I can cite, sight-word questions only use
   words that appear in the ATP text itself or in our own Grade 1-3 stories. They do not use a
   foreign list such as Dolch.
3. **English HL Grade 2 Term 3** has no ATP in the app. Grade 2 Term 3 gets no questions until
   that document is found.
4. **Recordings** (cost, who reads, English South African voice): later, your decision. The
   button stays hidden until then.

## 7. Teacher checks (for the review sheet)

- Is each picture clear to a South African six-year-old, and is the first sound right?
- Are the stories at the right level for the grade and term?
- Are the classroom-only choices right?
- Is the letter and digraph placement per term right?

## 8. Your approval

Reply "Yes" to build Stage 35 as above, with my proposals for flags 1 and 2. You can also
change any part of the plan.

## 9. As built

| Part | What was built                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 35a  | `src/questions/pictures.ts`: 120 picture-words, each an emoji from the phone's own font. Words left out because the name is not clear to a South African child (e.g. van/taxi, shoe/takkie, corn/mealie). Question options can carry pictures, with the words hidden (`showWords: false`) or shown. New format `build_word` ("Make the word."): letter tiles of 1-3 letters (`sh`, `ee`), marked exactly on the server. Checks refuse a picture not on the list, a Grade 1-3 instruction over six words (word-gap sentences: twelve), more than 3 choices in Grade 1 or 4 in Grades 2-3, and stories over 30 / 60 / 120 words. "Read to me" (`src/questions/read-aloud.ts`, `ReadToMe.tsx`) is in place but shows nothing until a recording exists. |
| 35b  | Grade 1: 183 questions on 61 objectives (Terms 1-4), 8 short stories; 126 objectives classroom only.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 35c  | Grade 2: 150 questions on 50 objectives (Terms 1, 2 and 4), 11 texts (stories, a poem, an advert, a recipe, a survey); 85 classroom only.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 35d  | Grade 3: 213 questions on 72 objectives (Terms 1-4), 16 texts (stories, poems, adverts, charts, a contents page, a map, a letter, a diary, a news report, an experiment, a dialogue); 106 classroom only.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 35e  | Review sheets for teachers (`docs/review/questions/enghl-grade1.md` to `grade3.md`); the clip list (`docs/review/read-aloud-clips.md`); browser test `e2e/young-readers.spec.ts` (a Grade 1 child answers picture and letter-tile questions, with accessibility and 48px checks); screenshots `docs/screenshots/stage35-*.png`.                                                                                                                                                                                                                                                                                                                                                                                                                     |

**Coverage, measured.** 546 questions on 183 of 500 objectives (37%). The plan estimated about
half (230-270 objectives, 700-800 questions). The gap is honest: most Listening and Speaking,
Handwriting, shared and guided reading and whole-text writing objectives cannot be marked on a
screen without sound, so they are classroom only, each with its reason in the data file.

**Different from the plan.**

- The plan said "about 20 fixed instructions". Phonics questions do use a few fixed ones
  ("Make the word.", "Which one starts with b?"), but reading and grammar questions need their
  own short question, so there are 409 different instructions over three grades (128 in
  Grade 1). The clip list is longer than planned.
- Letter tiles are used only with a picture-word, so the child knows which word to make.

**For the teacher review (in addition to section 7).**

- Pictures that may be read two ways: 🐀 rat or mouse, 🧦 socks, 🐇 rabbit or bunny.
- Grade 1 Term 1 letters: any letter with a clear picture-word (flag 1).
- Sight words come only from the ATP text and our stories (flag 2); the ATP gives no list.
- The Grade 3 Term 2 ATP example for words that sound the same ("I saw a bird on a read")
  seems to mean "reed". The questions use read and reed. **A teacher should confirm.**
- The questions say "Mom" (Grades 1 and 3). Many South African children say "Mum" or
  "Mommy". Which one to use is for the teacher.
