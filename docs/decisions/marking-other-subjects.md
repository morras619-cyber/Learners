# Decision: how answers are marked in subjects other than maths

**Status: decided by the founder (5 December 2026). Plan: `docs/specs/stage-25-questions-for-every-subject.md`.**

## Decided

1. **No AI marking.** Children's answers are never sent to an AI service to be marked. Answers
   are marked by our own code against an answer key a teacher has approved, as maths is today.
2. **Order of work:** finish the Grade 6 fractions learning loop first (done, Stage 24c-24f; the
   teacher review, 24g, is not needed for now). Then questions for every other subject and
   grade; the full learning loop for more maths topics after that.
3. **Children answer by tapping**, plus one typed word for spelling in language subjects. No typed
   sentences.
4. **Claude drafts the non-maths questions** and answer keys from the CAPS/ATP objectives, marked
   draft, with no teacher review for now.
5. **English and Afrikaans together** for every question.

## How (as proposed, now the plan)

- **Tap-based answers for children** in every subject: choose one, "choose all that apply",
  "choose the best explanation" (the wrong options are the known mix-ups), put in order,
  match, label a picture, fill a gap from a word bank, and a single typed word only for
  spelling in language subjects. Children still type no sentences, which keeps the existing
  rule that children have no free-text fields.
- **One shared marking engine**: each question stores its marking plan (answer key, accepted
  alternatives, common mix-ups, feedback), reviewed by a teacher like the rest of the content.
  A result the code cannot be sure of never counts towards a child's label.
- **Essays, paragraphs and creative work** stay in the classroom for now.

## Why

- Comparing a child's sentence with one stored answer marks many correct answers wrong. Tap
  formats avoid that, and work on a phone for a 7-year-old.
- Free text from children can contain personal details or disclosures (privacy law, retention,
  safeguarding): a lawyer question before it could ever be allowed.
- AI marking would send children's data to an outside company, usually outside South Africa,
  cost money per answer, and need teacher-marked answers to prove it is accurate.

## Still needed (cost)

Someone has to write each non-maths question, its answer key and its tempting wrong answers:
teachers, licensed material, or drafts by Claude marked for teacher review. See open question 56.

## Update, 7 December 2026 (Stage 46)

The founder changed point 3 **for practice tests only**: in a practice test, children in Grades
4-7 may type short answers (a word, a short answer, or 1-3 sentences, at most 300 characters).
The app marks a typed answer only when it matches an accepted answer exactly (after tidying
capitals, spaces and a final full stop); everything else goes to the parent with a marking guide
(memo). Longer writing, such as a summary or a paragraph, is done on paper and only the parent's
marks are stored. Everyday practice, missions and Grades 1-3 stay as decided above: tapping and
the single spelled word. See `docs/specs/stage-46-written-answers-in-practice-tests.md`.
