# Child-centred teaching (permanent requirements)

**Source:** founder, 21 December 2026 (MIF3.2R). These requirements apply to every teaching
screen Wraggies shows a child, in every grade and subject. They sit beside
`educational-standards.md` (which every agent reads first) and `wraggies-pedagogical-framework.md`.
The Brain, the MIF, the Master Teaching Library, diagnostic reasoning and the evidence safeguards
are unchanged by them: these rules govern what the child sees and does.

## Why

The first D1 preview was rejected as a benchmark: it was designed from an engineering and
pedagogical-framework point of view, not from the point of view of a seven-year-old who is
already struggling. Success is measured by whether the child understands, not by the number of
stages, components or tests.

## The rules

1. **One mathematical idea at a time.** A screen teaches one idea. The next idea waits for the
   next screen.
2. **One clear instruction at a time.** The mascot says one thing. If the child must act, the
   sentence says what to do, nothing else.
3. **Minimal reading,** especially in Grades 1-3: at most six words in a speech bubble (numbers
   do not count) and at most two sentences.
4. **Nothing that competes with the maths:** no unnecessary counters, containers, panels,
   technical labels or extra visual elements. One picture on the board.
5. **Progressive disclosure:** show only what this step needs; add the next thing when it is
   needed.
6. **Mascot-led,** in short, friendly, natural language.
7. **Show why the maths works:** a simple visual demonstration (for example ten blocks sliding
   into one ten), not a rule to remember.
8. **Meaningful interaction only.** An interaction or question must serve a clear purpose. No
   repetitive tapping.
9. **Read-aloud before the Foundation Phase release:** every line can be heard, in a voice that
   suits young children, in English and Afrikaans (open question 214).
10. **The interface never comes first:** the child should never have to work out how the screen
    works before understanding the maths. One arrow to go on, or two or three big picture
    answers to choose from.
11. **"I show you, we do it together, you try."** Every lesson has these three parts in this
    order.
12. **Guided discovery is not leaving a child alone.** A struggling child gets enough
    instruction: Wraggies shows first.
13. **When the child struggles, simplify.** Help is a simpler picture and one sentence, never more
    instructions, visuals or questions. A second wrong answer shows the right answer, kindly, and
    moves on (never a mark).
14. **The same rules for every way of teaching,** including the alternative (for example the
    number line).
15. **Review as the child:** check every screen as a child who has never understood the idea,
    reads poorly and has no adult nearby.

## How the rules are checked

`docs/specs/master-teaching-library/mif3/child-script.cjs` refuses a lesson that breaks the
checkable rules: phases out of order or missing, a line longer than six words or two sentences,
English and Afrikaans naming different numbers, a number outside the grade's range, a question
without exactly one right answer (answers are computed from the pictures, never typed), help
without a simpler picture. The rest (rules 1, 4, 7, 8, 12, 15) need a person: the founder,
Astra for the look, and a Foundation Phase teacher.
