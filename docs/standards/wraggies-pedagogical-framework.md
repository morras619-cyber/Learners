# Wraggies Pedagogical Framework (WPF)

Permanent standard, set by the founder on 20 December 2026 together with MIF1 of the Mathematics
Intelligence Framework. It sits beside `docs/learners-philosophy.md` (why we teach) and
`docs/standards/educational-standards.md` (shared rules and evidence labels). It says **how**
Wraggies teaches maths in Grades 1-7 and what every piece of teaching must prove before a teacher
is asked to review it.

**Status of this document.** The rules are founder-set and in force. The grade teaching profiles,
the research register and every link in the skill map are **AI-checked drafts**: they were
written and reviewed by AI agents, not by a qualified teacher. Nothing in this framework is
teacher-approved, and nothing here activates teaching in the app.

**Who owns what.** This framework does not move authority:

| Authority                                                 | Owns                                                                                    |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Official CAPS and ATP documents (`docs/sources/`)         | What is taught, in which grade and term                                                 |
| Master Teaching Library (MTL)                             | The teaching itself: lessons, steps, pictures, alternative lessons                      |
| The educational brain (`src/learning/brain.ts`, evidence) | Evidence and decisions: what counts as independent, mastery levels, when to teach again |
| This framework (WPF)                                      | The rules teaching must meet, and the record that proves it meets them                  |
| A qualified human teacher                                 | Review (teacher-reviewed). AI review never counts as teacher review                     |
| The founder                                               | Approval, in the admin screen (`educational-standards.md` 0.5 and 3)                    |

**Words used here.**

- **Intervention:** one way of teaching one difficulty: a lesson, an alternative lesson, a worked
  example or a guided step.
- **Difficulty:** one underlying misunderstanding of an idea, with a permanent ID such as FR-004.
- **Mix-up code:** a pattern in a wrong answer (for example ADDS_TOPS_AND_BOTTOMS). It is evidence
  for a difficulty, never the difficulty itself.
- **The Brain:** the app's evidence rules (`src/learning/brain.ts`, `BRAIN_RULES`).
- **MTL (Master Teaching Library):** the teaching authority: every lesson, its steps and its alternatives (all draft today); **TeachingScene** is
  the screen that plays an MTL lesson step by step.
- **Representation:** how the idea is shown, in three separate parts. The **mode**: real
  objects, pictures, symbols or words. The **model**: an area model (a shape cut into parts), a
  set model (a group of objects), a length model or number line, a bar model or a table. The
  **context**: none, or an everyday setting such as money, food or measuring.
- **Fading:** withdrawing help step by step. **Transfer:** using the idea in an unfamiliar
  context. **Retention:** still knowing it days later.
- **MIF1, MIF2...:** the stages of the Mathematics Intelligence Framework (section 4 is MIF1; MIF2
  is common difficulties and diagnostic mappings). **CRA6 pilot:** the proposed permanent
  learning-skill keys for fractions (`data/curriculum/learning-skills/fractions-pilot.json`).
- **KABV:** the Afrikaans CAPS (Kurrikulum- en Assesseringsbeleidsverklaring). **FAT:** a Formal
  Assessment Task in the ATP.

---

## 1. The ten principles

Each principle says what it means, where it lives in the system, and how it is checked.

| #   | Principle                                                     | What it means for Wraggies                                                                                                                                                                                                                                                                                                                                                                         | Where it lives / how it is checked                                                                                                      |
| --- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Developmentally appropriate teaching for every grade          | Every intervention names the grades it is for and why its reading load, representations and steps fit them. The grade profiles in section 3 are the reference.                                                                                                                                                                                                                                     | Section 3; `developmentalFit` in the intervention record; the developmental review pass                                                 |
| 2   | Understanding before procedure                                | A rule or method is never taught without the reason it works. CAPS guidance is consistent with this (IP pp.13, 71, 91, 176; SP p.40). No keyword tricks, no "just cross-multiply". (Whether "before" or "alongside": open question, section 9.)                                                                                                                                                    | `shows` requires the why and the relationship; the pedagogy review pass                                                                 |
| 3   | Curriculum-aligned skills and prerequisites                   | Teaching belongs to ATP objectives. When a learner struggles, we look back along the prerequisite links the ATP itself names before inventing a cause.                                                                                                                                                                                                                                             | `data/curriculum/skill-map/maths-skill-map.json` (section 4); `src/curriculum/maths-skill-map.test.ts`                                  |
| 4   | Stable difficulty IDs                                         | Every underlying difficulty has one permanent ID (FR-004). Mix-up codes are evidence for a difficulty, never the difficulty itself.                                                                                                                                                                                                                                                                | `data/curriculum/difficulties/maths-difficulty-registry.json` (section 5)                                                               |
| 5   | Evidence-based strategy for each difficulty                   | Each intervention states its basis: research-supported, curriculum-guided or experimental (section 2), with citations.                                                                                                                                                                                                                                                                             | `evidence` in the intervention record; citations stay "unverified" until a person checks them                                           |
| 6   | Visual explanations that show why the operation works         | The picture is the argument, not decoration. Teaching shows **which numbers** to use, **which operation**, **why** that operation fits, and **which relationship** the learner must understand. An idea with no operation (what a denominator means) shows what to notice, the relationship and why it matters.                                                                                    | `shows` (operation or concept form); the MTL TeachingScene                                                                              |
| 7   | A genuinely different way when the first one did not work     | The teaching method itself must change, not only the picture (`learners-philosophy.md` section 4). An alternative says what it changes (model, mode, strategy, context, step size, or a step back to a prerequisite) and why the first way may not have reached the child. Adding words or symbols to the same picture is not a new way.                                                           | `interventionProblems` compares an alternative with every earlier one in its chain; the pedagogy pass judges whether the change is real |
| 8   | Gradual withdrawal of help                                    | Help goes from full, to partial, to a prompt, to unprompted practice, with at least one partial or prompt step. Within one planned intervention it never goes back up (a design choice, section 6.3).                                                                                                                                                                                              | `fading` steps; `interventionProblems` checks the order                                                                                 |
| 9   | Independent understanding, transfer and retention             | The proof levels of `educational-standards.md` 1.3 and `BRAIN_RULES`: independent first try, a new question in a different form, a later check, and transfer to an unfamiliar context. Guided success is "Getting it" at most.                                                                                                                                                                     | `independentCheck` (always a later sitting), `transfer`, `retention`; the Brain decides, never the intervention                         |
| 10  | Adaptation from demonstrated learning, not age or assumptions | A grade profile is a starting point. What the child shows (independent answers over more than one sitting) decides the next step: a Grade 6 child may need Grade 4 ideas; a Grade 4 child may be ready for more challenge within the Grade 4 objectives (larger number ranges allowed for the term, unfamiliar contexts, transfer), never later-grade objectives (`educational-standards.md` 0.1). | The Brain's evidence rules; prerequisite links let teaching step back to the ATP's earlier objectives                                   |

**Every intervention has a documented educational rationale.** No generic hints are written to
fill the library. A hint like "Try again carefully" or "Read the question" has no rationale tied
to a difficulty. The record must say what the child is probably thinking, how this teaching meets
that thinking, which registered mix-up codes it teaches against, and which other causes (a slip, a
guess, misreading, language, not yet taught) it does not address. The record's checks refuse an
empty or very short rationale and a mix-up code from another difficulty; whether a rationale is
specific and true is judged in the pedagogical-suitability pass.

---

## 2. Evidence labels for teaching approaches

Every intervention says which of these it rests on. These labels add to the evidence labels in
`educational-standards.md` section 2; they do not replace them.

| Basis                  | Meaning                                                                                                        | Needs                                                                                                            |
| ---------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Research-supported** | The approach is supported by published research on how children learn this kind of maths                       | At least one citation. Until a person has checked the claim against the source, it is "unverified"               |
| **Curriculum-guided**  | CAPS or the ATP asks for this approach (for example concrete apparatus before symbols in the Foundation Phase) | A CAPS, ATP or DBE citation with page                                                                            |
| **Experimental**       | Our own idea, not (yet) supported by research or the curriculum                                                | An experiment plan: what learner evidence would show it works or not. An experimental approach is never approved |

These labels describe what an approach rests on. **They never say an intervention works**: that
needs real-child evidence (`educational-standards.md` section 2). "Research-supported" is never
shown to parents as proof.

A citation is **unverified** until a person has read the source and confirmed it supports the
claim. AI agents may propose citations; they may not mark them verified. An intervention with an
unverified citation cannot be approved.

---

## 3. Grade teaching profiles (Grades 1-7)

What the official documents say about **how** maths is taught in each grade, with the printed
page. Quotes were collected by AI curriculum researchers from the PDFs in `docs/sources/` and
re-checked against the page text (AI-checked, not teacher-reviewed). CAPS marks many of these as
guidelines rather than requirements ("Teachers may choose to sequence and pace the contents
differently", CAPS SP p.37). The "Wraggies default" lines are our design choices, labelled as
such; they are not CAPS requirements.

The bands and "what usually helps" table in `educational-standards.md` 1.1 stay authoritative;
these profiles give each band its sources.

### 3.1 Foundation Phase: Grades 1, 2 and 3

Source: CAPS Mathematics Foundation Phase Grades 1-3 (DBE 2011), printed page = PDF page - 5;
2023/24 ATPs for Grades 1-3.

**Concrete, then pictures, then symbols, at the child's pace.**

- "Learners move from using concrete apparatus to working abstractly with number symbols and
  number sentences." (CAPS FP p.108)
- The order of recording: "using concrete apparatus; drawing pictures; using pictures and
  symbols; using numbers and arrows; or using number sentences." (p.108)
- Grade 1: "Adding and subtracting in Grade 1 focuses on getting learners to think about numbers
  as composed of other numbers. Most of the time learners are engaged in part-part-whole
  activities." (p.110)
- Grade 1: "Not all learners who can count orally and say the number names in sequence will
  attach meaning to their counts." (p.94)
- Grade 2: "Learners in Grade 2 will continue to use concrete apparatus and other images to help
  establish number sense and to calculate. The use of these images will become more and more
  abstract over time." (p.260)
- Grade 3: learners "work far less with concrete apparatus to represent addition and
  subtraction. By the end of the year learners should be able to add and subtract using pencil
  and paper methods." (p.340; the source prints "the Grade
  learners" with the grade number missing)
- The ATP techniques show the same withdrawal: Grade 1 "Use concrete counters, draw pictures,
  number lines with concrete beads" (ATP G1 p.2); Grade 2 "number lines supported with
  apparatus" (ATP G2 p.2); Grade 3 lists no apparatus (ATP G3 p.2).

**Talk, explain, record.** Children need "many opportunities 'to do, talk and record' their
mathematical thinking" (p.10); word problems ask learners to "explain own solution" (p.21);
number lines "give learners a way to record their thinking and to keep track of it" (p.102).

**Language and reading.** "Assessment tasks in Mathematics need to include activities and
exercises that are not language based, and not reading dependent" (p.486). "In this phase,
learners are not expected to read or write fraction symbols" (p.9; Grades 2-3 write "1 half",
p.23). Grade 2 fractions: "Initially let learners describe in their own words the 'part' ...
Once learners can share fairly well, fraction names can be given to the parts." (p.256)

**Mental maths without pressure.** "The teacher should never force learners to do mental
calculations that they cannot handle — writing materials and/or counters should always be
available" (p.13).

**Support and pace.** "Practical examples using concrete objects together with practical
activities should be used for a longer time than with other learners, as moving to abstract work
too soon may lead to frustration and regression." (p.12) "Learners develop at different rates.
Some learners have a slow start, but at a later stage they may progress quickly" (p.486). The
ATPs: "REMEDIATION – Supporting learning gaps – Reteaching using another strategy for improved
learning." (ATP G1 p.3, and in every grade)

**Wraggies default (design choice).** Grades 1-2: pictures that stand for objects the child can
count; one idea per step; six-word child instructions; picture answer options; no reading needed
to answer. Grade 3: the picture next to the number sentence, moving towards number sentences
alone during the year (p.340). A new symbol appears only after the picture of the same idea.
**No fraction symbols in Grades 1-3**: fraction names in words ("1 half"; pp.9, 23). These
defaults go to a Foundation Phase teacher for review.

**CAPS is silent on:** screens and apps, how much practice is enough, mastery thresholds,
feedback wording, misconceptions beyond counting without meaning.

### 3.2 Intermediate Phase: Grades 4, 5 and 6

Source: CAPS Mathematics Intermediate Phase Grades 4-6 (DBE 2011), printed page = PDF page - 5;
2026 ATPs for Grades 4 and 5; 2023/24 ATP for Grade 6.

**Many models, not one.** "Different diagrams or apparatus develop different ways of thinking
about fractions" (CAPS IP p.71: region or area, length such as "fraction strips, Cuisenaire rods,
number lines", and sets). "Learners should not only work with one kind of model, because this can
limit their understanding of fractions." (p.72; the same for Grade 5, p.160, and Grade 6, p.227.)
The phase "has a particular focus on the use of different, yet equivalent, representations to
describe problems or relationships by means of flow diagrams, tables, number sentences or
verbally." (p.10) Apparatus stays useful: "it is often useful to do mental Mathematics with
apparatus" (p.36), and learners "should do practical work with concrete apparatus, but they
should also do written exercises" (p.61).

**Concept before equivalence and calculation.** "The concept of a fraction should first be
developed before learners focus on equivalence and calculating." (p.71) Grade 5: "Once learners
have consolidated this they can move on to working with equivalence, then comparing and then
calculating with fractions." (p.161) "Learners are not expected to be able to give equivalent
fractions in symbolic (number) form without having diagrams which they can refer or without a
problem context in which to make sense of the equivalence." (p.91) Fractions of whole numbers
"can be done without learning a rule or method. Learners can simply draw 24 objects and then make
4 equal groups" (p.176). "It is not expected that learners know rules for simplifying fractions or
for converting between mixed numbers and fraction forms." (p.176, p.227)

**Methods grow from understanding.** Calculation techniques "should only be introduced and
encouraged once learners have an adequate sense of place value and understanding of the
properties of numbers and operations." (p.13) Grade 4 breaks numbers up ("Most calculation
techniques that learners use in Grade 4 involve breaking down numbers", p.44); column addition
and subtraction come in Grade 5 because "many learners tend to lose the parts of the number that
they break up" (p.157); column multiplication and long division come in Grade 6 (pp.241, 251).
Learners "only need to know how to use this property to make their calculations easier", not
its name (p.41). Every ATP calculation topic adds: "Ensure that the strategies used do not
compromise conceptual understanding" (ATP G4 pp.1, 3; G5 pp.1-3; G6 p.1).

**Words that keep the idea whole.** "Terminology like “3 over 4” should be avoided as it tends to
encourage learners to think about each fraction as two different numbers"; "3 quarters" is better
(p.72; Grade 5 p.161). After similar examples, learners "can be asked to explain what they notice
in their own words" (p.40).

**Problems and checking.** "Learners should solve problems in contexts and do context free
calculations." (p.43) Division has two kinds of problem, sharing and grouping: "It is important
that learners experience both of these" (p.55). Checking builds independence: learners become
"more independent at Mathematics, if they have techniques to: check their solutions themselves;
judge the reasonableness of their solutions" (p.43).

**Pacing and revisiting.** "Rather than do all the addition and subtraction in one block, it is
recommended that learners revisit calculations regularly." (p.43) Mental maths is "10 minutes
daily" (p.34) and "should be developed systematically over the year" (p.35). "Keep the number
range lower in Term 1 and increase it during the year." (p.35)

**Assessment.** Formative assessment means "constant feedback to learners, particularly with
regard to learners’ learning processes" (p.293). Diagnostic assessment looks at "content-related
challenges" and "psycho-social factors such as negative attitudes, mathematics anxiety, poor study
habits" (p.293). "Fraction strips or fraction walls are provided when learners are formally
assessed on equivalence" (p.91): even assessment keeps the picture.

**A documented error.** "Learners often lose track of the place value and instead of writing 12
hundredths as 0,12 they write it as 0,012" (p.252, Grade 6 decimals).

**Wraggies default (design choice).** Name the whole first; at least two different models for
every fraction idea (area and number line, for example); the method only after the child has seen
why it works; "3 quarters" (Afrikaans "3 kwarte", KABV) in words
before "3/4" alone; an estimate before an exact answer.

**Note on our own wording.** `educational-standards.md` 1.1 calls "concrete to picture to symbol"
"the CAPS sequence". The CAPS IP document does not state that sequence in those words; it is
consistent with CAPS guidance (pp.36-37, 71-72, 91). "Equal parts" is also our phrase (CAPS says
"equal groups" and "fraction parts"). Neither is wrong, but neither should be quoted as CAPS
wording. (Open question below.)

**CAPS is silent on:** the change to English or Afrikaans as the language of learning in Grade 4
for many children, reading load, how many correct answers show a learner "has it", spacing of
review, maths-specific support or enrichment, and screens or apps.

### 3.3 Senior Phase: Grade 7

Source: CAPS Mathematics Senior Phase Grades 7-9 (DBE 2011), printed page = PDF page - 4;
2023/24 ATP Grade 7 (which has no method notes; it is a content, pacing and prerequisite table).

**Consolidate, then generalise.** "In Grade 7 learners consolidate number knowledge and
calculation techniques for whole numbers, developed in the Intermediate Phase." (CAPS SP p.39;
pp.49 and 51 say the same for common and decimal fractions.) "The properties of numbers should
provide the motivation for why and how operations with numbers work." (p.40)

**Representations, connected.** Mathematics moves from "memorized facts and separate topics to
seeing Mathematics as interrelated concepts and ideas represented in a variety of equivalent
forms (e.g. a number pattern, an equation and a graph representing the same relationship)"
(p.21). "Geometric patterns are number patterns represented diagrammatically. The diagrammatic
representation reveals the structure of the number pattern." (p.60)

**Procedures in their place.** "Adding, subtracting and multiplying in columns, and long
division, should only be used to practice number facts and calculation techniques, and hence
should be done with familiar and smaller number ranges." (p.41) "Learners should estimate their
answers before calculating, especially with multiplication by decimal fractions." (p.52)

**Fractions.** "It is not expected that learners know rules for simplifying fractions or for
converting between mixed numbers and fraction forms. Learners should know from working with
equivalence, when a fraction is equal to or greater than 1." (p.49) "Emphasize that when
simplifying, the fractions must remain equivalent." (p.49)

**New ideas start small.** "Integers are new numbers introduced in Grade 7." "Start calculations
using integers in small number ranges." (p.67) Early algebra: "Rather than use formal algebraic
processes, learners solve number sentences by inspection or determine the numerical value of
expressions by substitution." (p.64)

**Reasons and independence.** "Learners should give reasons for their solutions." (p.47)
"Learners should become more confident in and more independent at mathematics, if they have
techniques -- to check their solutions themselves, e.g. using inverse operations" (p.41).

**Marking.** For input and output rules, "more than one rule might be possible ... The rules are
acceptable if they match the given input values to the corresponding output values" (pp.54-55):
a different correct rule must never be marked wrong.

**Assessment and feeling.** Diagnostic assessment "is not intended for promotion purposes but to
inform the teacher about the learner's Mathematics problem areas" and names "psycho-social
factors such as negative attitudes, Mathematics anxiety" (p.154). One aim is "confidence and
competence to deal with any mathematical situation without being hindered by a fear of
Mathematics" (p.8).

**Wraggies default (design choice).** Formal terms with their meaning; the why before the
method; an estimate before an exact answer; links back to the Grade 6 idea a method builds on.

**CAPS is silent on:** concrete apparatus in Grade 7; a model for adding and subtracting
integers (the number line is named only for counting and ordering, p.67); second-language
learners; how to reteach; practice amounts and spacing.

### 3.4 What the curriculum does not tell us (all grades)

The documents never say how much practice shows mastery, how far apart later checks should be,
how to word feedback to a child, or how to teach in a second language. Where Wraggies must decide
these, the rule comes from the Brain's existing evidence rules (`BRAIN_RULES`) or is labelled
experimental and tested. We say "we don't know yet" rather than present a design choice as a
CAPS requirement.

---

## 4. The skill and prerequisite map (MIF1)

`data/curriculum/skill-map/maths-skill-map.json`, built by
`npm run curriculum:build-maths-skill-map` from data that already existed. Never edit it by
hand: a test fails if the file differs from what the builder makes.

It joins, for all 1,037 ATP maths objectives of Grades 1-7:

- the objective word for word, with its grade, term, topic and ATP page (from the topic maps the
  database imports);
- how the app practises it today: question templates, an at-home activity, or "later" (a
  question kind still to build);
- the fraction diagnostic skills and the difficulty IDs that touch it (the CRA6 pilot's proposed
  learning-skill keys are deliberately left out while the pilot stays inactive, WUI4);
- the ATP's own "Prerequisite skill or pre-knowledge" statements, word for word with pages.

**Kinds of link, never mixed up:**

| Link kind                | Source                                                                                    | Verification label                    |
| ------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------------- |
| `atp-prior-knowledge`    | An ATP prior-knowledge statement matched to the earlier objective(s) that teach it        | `ai-proposed-not-teacher-reviewed`    |
| `diagnostic-earlier`     | The fraction diagnostic file's "earlier" skills (for example FR6-ADDSUB needs FR5-ADDSUB) | `existing-draft-not-teacher-reviewed` |
| `diagnostic-learn-after` | The diagnostic file's "learn after" order inside a grade                                  | `existing-draft-not-teacher-reviewed` |

Each `atp-prior-knowledge` link says how well the objective matches the statement: `same`,
`part` (a smaller number range, or one of several skills named) or `related`. A statement with no
match keeps the reason (for example "same-grade content of this topic itself").

**Checks (in `src/curriculum/maths-skill-map.test.ts`):** every objective once, with a page;
every link points to a real objective or skill; a required objective is always earlier (an
earlier grade, or an earlier topic of the same grade); no cycles; every prior-knowledge
statement is either matched or has a reason; no link claims approval.

**Known gap.** The Grade 1-3 ATPs print a "PREVIOUS KNOWLEDGE" row each term (for example
ATP G1 p.2: "Count objects, sort, match according to attributes"; ATP G3 p.11), in a different
form from the Grade 4-7 prerequisite rows. These rows are not imported yet, so Grade 1-3
objectives have no prerequisite links. Whether to import them is an open question (section 9);
MIF1 does not guess.

---

## 5. Stable difficulty IDs

`data/curriculum/difficulties/maths-difficulty-registry.json` is the one register. MIF1 seeds it
only with what exists: the eleven MTL fraction difficulties FR-001 to FR-011 and the eighteen
mix-up codes of the Grade 6 fractions diagnostic file, each mapped to its difficulty. **No new
difficulty is added in MIF1.**

Rules (also in the file and enforced by tests):

1. An ID is `PREFIX-NNN` (FR-004). A prefix is registered before its first ID.
2. An ID names one underlying difficulty (a misunderstanding of an idea), not a question, a
   wrong answer or a lesson.
3. IDs are never renumbered, reused or renamed. A wrong or merged difficulty is retired with a
   successor and stays in the file.
4. A new ID enters with its source (published research, a DBE diagnostic report, or observed
   learner evidence) and status draft, before anything uses it.
5. A mix-up code is evidence for a difficulty. **One wrong answer never establishes a
   difficulty**: the Brain's evidence rules decide, over more than one question and sitting.
6. Only a qualified teacher approves a difficulty.

---

## 6. How teaching is designed

### 6.1 What every explanation must show

The founder's rule: teaching explicitly demonstrates

1. **which numbers to use** (and which to leave alone: in 3/4 of 20, the 20 is the whole);
2. **what operation to perform** (divide 20 into 4 equal groups, then take 3 of them; other valid
   orders, such as 3 × 20 = 60 then 60 ÷ 4 = 15, are accepted: the teaching shows one, the
   marking accepts all);
3. **why that operation is appropriate** (the denominator tells how many equal parts the whole is
   shared into: here, 4 equal groups of the 20);
4. **what mathematical relationship to understand** (a fraction of an amount is a part of that
   whole, so it is smaller than the whole when the fraction is less than 1).

The intervention record check refuses a record that leaves out any of the four. For an idea that
has no operation (what the numerator and denominator mean, equal parts, size), the record uses
the concept form instead: what to notice, the relationship, and why it matters. This keeps
principle 2: an idea is not turned into a procedure.

### 6.2 The teaching sequence

1. **Find the idea, not the answer.** Before teaching, the Brain asks for more evidence when one
   answer could come from several misunderstandings (`docs/learners-philosophy.md` section 3).
2. **Teach the idea with a representation that shows it** (section 3 for the grade).
3. **Worked example, then fading** (section 6.3).
4. **Independent check, in a later sitting**: first try, no help, a new question that differs by
   more than its numbers. An answer in the same session as the teaching is supported
   (`src/learning/independence.ts`), so the end of fading is never the independent check.
5. **If it did not work, a genuinely different way**: the teaching method changes, not only the
   picture: another model, another strategy, another context, smaller steps, or a step back to a
   prerequisite. Repeating the same explanation, or adding words to the same picture, is not
   adapting.
6. **Know the limit.** The existing rules decide when to call in a parent or teacher:
   `RULES.rounds` (another way, go back a step, pause and tell the parent;
   `src/diagnosis/progression.ts`), the early-help parent note (`src/learning/early-help.ts`) and
   the engine's formal referral. When Wraggies refers, it says what it has tried. This framework
   adds no new threshold.
7. **Later check and transfer**: the same idea after days with no teaching in between, and in an
   unfamiliar context.

### 6.3 Gradual withdrawal of help

Full help (the child watches the worked example) → partial help (the child completes a step of
it) → a prompt (a reminder of the idea, no working) → unprompted practice. There is always at
least one partial or prompt step: never straight from watching to working alone. **The last
fading step is still supported** (it comes right after teaching); it is never the independent
check.

A child who already has some of the skill may start at a prompt rather than full help, with that
choice stated (expertise reversal, Kalyuga et al. 2003). Writers do not default every child to
full help.

**Design choice, not a research finding:** within one planned intervention, help only decreases.
Scaffolding research (Wood, Bruner & Ross 1976) describes help that adapts to each answer, more
after failure and less after success. In Wraggies, if a child fails at a lighter step, more help
comes from the Brain choosing to teach again, not from the plan, and that is recorded as
supported, not independent.

Assisted answers never count as independent evidence (`src/learning/independence.ts`) and never
reset the persistent-difficulty counter as though understanding had been shown (the counter is in
`src/learning/early-help.ts`, `EARLY_HELP`; founder decision 20 December 2026).

### 6.4 Evidence discipline

- **One wrong answer never establishes a difficulty.** A pattern needs repeated, independent evidence
  across questions built to tell difficulties apart.
- **Guided practice is not independent understanding.** Success with a hint, an example or right
  after teaching is "Getting it" at most.
- **Do not overfit to synthetic learners.** Simulated learners test our logic, never prove that
  teaching works. A rule tuned until synthetic learners pass is checked against a separate set of
  made-up learners it was not tuned on (a "hidden set"), and its real test is a consented pilot with teachers.
- **"We don't know yet" is a valid answer**, to parents too.

---

## 7. Validation requirements for every intervention

Before any new teaching is written (MIF2 onwards), each intervention carries a record checked by
`src/teaching/intervention-record.ts` (tests: `intervention-record.test.ts`). MIF1 creates the
rules and no records.

**The record holds:** its id, version and writer; the difficulty ID and MTL lesson; grades;
role (first teaching, alternative, worked example, guided step); the approach (mode, model,
context, strategy, and for an alternative what it changes and why); what it shows (operation
form or concept form); the rationale (what the child is thinking, how this meets it, the mix-up
codes, what it does not address); the evidence basis and citations (with pages for CAPS, ATP or
DBE); the fading steps; the independent check (always a later sitting, how it differs, which
mix-ups a wrong answer would reveal); the transfer task and why it is unfamiliar; what the later
check asks (when is the Brain's rule, `BRAIN_RULES.remembers`, never the record's); the
developmental fit and band; the reviews; the status (draft or in_review only).

**The record is refused when:** the difficulty is not in the registry, or a mix-up code belongs
to another difficulty; the id does not start with its difficulty ID; an alternative names no
intervention it replaces, replaces one for another difficulty, does not say what it changes or
why, repeats the strategy of any earlier intervention in its chain, returns to a model or context
already used in the chain, or claims a mode change that only adds words or symbols; a
non-alternative names one; research-supported has no citation; curriculum-guided has no CAPS,
ATP or DBE citation with a page; experimental has no experiment plan; fading starts with no help,
has no partial or prompt step, adds help back, or does not end with unprompted practice; the
independent check differs only by its numbers, or is not in a later sitting; the transfer task
repeats the check; a grade is outside the record's band; Foundation teaching has no concrete or
picture work, or uses fraction symbols; a reviewer reviews their own writing; a teacher review
has no role; a human Afrikaans review is not by a first-language Afrikaans teacher; or the
record does not have the shape of the schema. These checks cannot judge whether teaching is
good; the review passes do that.

**Review passes (separate agents, adversarial).** Each intervention goes through six passes, each
by a reviewer other than the writer, each looking for faults rather than confirming:

| Pass                          | Reviewer agent (AI)                         | Asks                                                                                  |
| ----------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------- |
| Mathematical accuracy         | subject-specialist (+ code recompute)       | Is every number, step and statement true? Are all valid answers accepted?             |
| Pedagogical suitability       | learning-designer as reviewer\*             | Does it teach the idea behind the difficulty? Is the alternative genuinely different? |
| Curriculum compliance         | curriculum-researcher                       | Right grade and term? Terms and methods as CAPS/ATP use them? Page cited?             |
| English language              | language-accessibility                      | Clear, short, grade-level reading, SA English                                         |
| Afrikaans language            | language-accessibility                      | Correct Afrikaans, KABV terms, not translated word for word                           |
| Developmental appropriateness | assessment-specialist + learning-designer\* | Fits the grade profile? Reading load? Independent check fair and really independent?  |

\* The learning-designer writes teaching. When it wrote the intervention, the pedagogy pass goes
to subject-specialist and the developmental pass to assessment-specialist alone (the record's
`writtenBy` lets the check refuse self-review).

**AI review is never teacher approval.** A record moves to `in_review` only after all six AI
passes of its current version. A record file can never say `approved`: only the founder
approves, in the admin screen. `approvalProblems` lists what must be true before the founder is
asked: a named human teacher, with a role, has passed all six passes of the current version, and
every citation is verified. The human Afrikaans pass must be by a first-language Afrikaans
teacher (the record says so; code cannot check it is true). Each pass is judged by its latest
review of the current version, so a fixed record can be re-reviewed without deleting history,
and an edit (a new version) needs new reviews. An experimental intervention is never approved
before real-child evidence; it is tested.

---

## 8. Research register

Published research the framework draws on. **None of these citations has yet been verified by a
person against the source**; they were listed by an AI agent from memory, not checked against the
sources, so a reviewer can check them. Each row says what we use it for. A citation enters an intervention record as `verified:
false` until checked.

| Reference (to verify)                                                                                                                                                                                                         | Used for                                                                                                 |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Kilpatrick, J., Swafford, J. & Findell, B. (Eds.) (2001). _Adding It Up: Helping Children Learn Mathematics._ National Research Council, National Academy Press.                                                              | Five strands of proficiency: understanding and fluency developed together                                |
| Hiebert, J. & Lefevre, P. (1986). Conceptual and procedural knowledge in mathematics: an introductory analysis. In J. Hiebert (Ed.), _Conceptual and Procedural Knowledge: The Case of Mathematics._ Erlbaum.                 | How the two kinds of knowledge relate (sets no order; see section 9)                                     |
| Rittle-Johnson, B., Siegler, R. S. & Alibali, M. W. (2001). Developing conceptual understanding and procedural skill in mathematics: an iterative process. _Journal of Educational Psychology_, 93(2), 346-362.               | Understanding and procedure develop together, each supporting the other                                  |
| Bruner, J. S. (1966). _Toward a Theory of Instruction._ Harvard University Press.                                                                                                                                             | Enactive, iconic, symbolic: concrete to pictures to symbols                                              |
| Witzel, B. S., Mercer, C. D. & Miller, M. D. (2003). Teaching algebra to students with learning difficulties: an investigation of an explicit instruction model. _Learning Disabilities Research & Practice_, 18(2), 121-131. | CRA sequence (Grade 6-7 learners with learning difficulties, algebra; not evidence for Foundation Phase) |
| Siegler, R. et al. (2010). _Developing Effective Fractions Instruction for Kindergarten Through 8th Grade_ (NCEE 2010-4039). Institute of Education Sciences, US Department of Education.                                     | Fractions: number lines, equal sharing, why procedures work                                              |
| Siegler, R. S., Thompson, C. A. & Schneider, M. (2011). An integrated theory of whole number and fractions development. _Cognitive Psychology_, 62(4), 273-296.                                                               | Fractions as magnitudes; the number line                                                                 |
| Ni, Y. & Zhou, Y.-D. (2005). Teaching and learning fraction and rational numbers: the origins and implications of whole number bias. _Educational Psychologist_, 40(1), 27-52.                                                | Whole-number thinking about fractions (FR-003, FR-005)                                                   |
| Sweller, J. & Cooper, G. A. (1985). The use of worked examples as a substitute for problem solving in learning algebra. _Cognition and Instruction_, 2(1), 59-89.                                                             | Worked examples (high-school algebra)                                                                    |
| Renkl, A. & Atkinson, R. K. (2003). Structuring the transition from example study to problem solving in cognitive skill acquisition: a cognitive load perspective. _Educational Psychologist_, 38(1), 15-22.                  | Fading worked-example steps (principle 8)                                                                |
| Kalyuga, S., Ayres, P., Chandler, P. & Sweller, J. (2003). The expertise reversal effect. _Educational Psychologist_, 38(1), 23-31.                                                                                           | Withdrawing help as the learner gains skill                                                              |
| Wood, D., Bruner, J. S. & Ross, G. (1976). The role of tutoring in problem solving. _Journal of Child Psychology and Psychiatry_, 17(2), 89-100.                                                                              | Scaffolding (3-5-year-olds building with blocks; help adapts to each answer)                             |
| Chi, M. T. H., Bassok, M., Lewis, M. W., Reimann, P. & Glaser, R. (1989). Self-explanations: how students study and use examples in learning to solve problems. _Cognitive Science_, 13(2), 145-182.                          | Good learners explain examples to themselves (correlational, university physics)                         |
| Roediger, H. L. & Karpicke, J. D. (2006). Test-enhanced learning: taking memory tests improves long-term retention. _Psychological Science_, 17(3), 249-255.                                                                  | Later checks as learning, not only measurement (college students, prose)                                 |
| Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T. & Rohrer, D. (2006). Distributed practice in verbal recall tasks: a review and quantitative synthesis. _Psychological Bulletin_, 132(3), 354-380.                          | Spacing (verbal recall, mostly adults)                                                                   |
| Rohrer, D. & Taylor, K. (2007). The shuffling of mathematics problems improves learning. _Instructional Science_, 35(6), 481-498.                                                                                             | Mixed (interleaved) practice improves later performance (college students)                               |
| Barnett, S. M. & Ceci, S. J. (2002). When and where do we apply what we learn? A taxonomy for far transfer. _Psychological Bulletin_, 128(4), 612-637.                                                                        | A way to describe how far a transfer task is from what was taught                                        |
| Black, P. & Wiliam, D. (1998). Assessment and classroom learning. _Assessment in Education: Principles, Policy & Practice_, 5(1), 7-74.                                                                                       | Formative assessment                                                                                     |
| Ng, S. F. & Lee, K. (2009). The model method: Singapore children's tool for representing and solving algebraic word problems. _Journal for Research in Mathematics Education_, 40(3), 282-313.                                | How Singapore children use bar models for word problems (describes use, not effect) (FR-010)             |
| Department of Basic Education (2018). _Mathematics Teaching and Learning Framework for South Africa: Teaching Mathematics for Understanding._ Pretoria: DBE.                                                                  | South African framing of teaching for understanding (not yet in `docs/sources/`)                         |

Candidate additions, also unverified (details uncertain): Chi, de Leeuw, Chiu & LaVancher (1994),
_Cognitive Science_ 18(3), 439-477 (prompting self-explanation); Rittle-Johnson (2006), _Child
Development_ 77(1), 1-15 (self-explanation, children's maths); Taylor & Rohrer (2010), _Applied
Cognitive Psychology_ 24(6), 837-848 (interleaving, Grade 4). The year of the DBE framework (2018)
is also uncertain.

The DBE _Guidelines for Inclusive Teaching and Learning_ (2010), which CAPS (p.5 in every phase)
points to for differentiation, are not in `docs/sources/`. Until they are, Wraggies makes no
claim about what they say.

---

## 9. Open questions for the founder (CAPS/ATP differences, misprints, our wording)

Found while building the grade profiles; recorded, not decided (CLAUDE.md: flag, don't decide).

- **Grade 7 term placement.** Common fractions and decimals: CAPS Term 2, ATP Term 1. Integers:
  CAPS Term 4, ATP Term 2. Exponents: CAPS Term 1, ATP Term 2. Construction and 2-D geometry:
  CAPS Term 1, ATP Term 3. Area, perimeter, surface area and volume: CAPS Term 2, ATP Term 4.
- **Grade 7 topics in CAPS but not in the 2023/24 ATP**: algebraic expressions, algebraic
  equations, graphs, geometry of 3-D objects, probability. Should Wraggies teach them?
- **Grade 7 calculators.** CAPS p.41: "For big and unwieldy calculations, learners should be
  encouraged to use a calculator." ATP p.1: "Calculator is only used to check the correctness of
  the answer".
- **Grade 7 integer properties.** CAPS p.67 names addition and multiplication; ATP p.2 names
  addition only.
- **Foundation Phase formal tasks per term.** CAPS p.486 asks for more tasks per term than the
  ATP's "ONE FAT PER TERM".
- **Foundation Phase daily structure and the first weeks of term** differ between CAPS (p.36,
  p.11) and the ATPs.
- **CAPS misprints** never to copy into content: SP p.40 "(a + b) + c = a + (b + a)"; SP p.55
  "50 x b = 20" (200 is meant); SP p.57 "if 1 cm = 10 cm" (10 mm is meant), and on the next line
  "if 1 m = 10 cm then 1 m3 = 1 000 000 mm3" (1 m = 100 cm; 1 m³ = 1 000 000 000 mm³ =
  1 000 000 cm³); SP p.41 "If 20 x 5 = 110, then 110 ÷ 20 = 5 and 110 ÷ 5 = 20" (100 is meant
  throughout). For SP p.40, a + (b + c) is meant.

- **Grades 4-6.** Grade 6 calculators: the ATP says "Calculator must only be used to check the
  correctness of the solution" (ATP G6 p.1); CAPS IP uses calculators to explore patterns and
  with very large numbers (pp.224, 251). Term placement differs for Grade 4 (fractions, Time,
  Length) and Grade 6 (4-digit by 3-digit multiplication and division, common fractions). The
  investigation is in Term 4 in CAPS (p.294) and Term 2 in all three ATPs. The ATPs ask for "any
  two techniques" where CAPS says "a range of techniques" (p.14). The ATPs never mention the
  10-minute daily mental maths programme (CAPS p.34); we assume it still applies.
- **Our own wording.** Should `educational-standards.md` 1.1 say "consistent with CAPS guidance"
  rather than "the CAPS sequence"?
- **Prerequisite map.** Some Grade 6 prerequisites are printed under the wrong topic column in the
  ATP PDF (3-D objects under Symmetry, p.4; number sentences under Capacity and volume, p.5): the
  map keeps them where the ATP prints them. Some prerequisites (prime numbers, percentages,
  integers) are taught only earlier in the same term: should same-term objectives count? The
  2026 Grade 5 ATP has no angles, though CAPS IP (Grade 5) focuses on right angles.
- **More CAPS arithmetic errors** never to copy: IP pp.157-158 and 182 give 56 423 + 7 581 +
  21 479 as 85 484 (the units 3 + 1 + 9 are printed as 14, not 13; the sum is 85 483, as IP
  pp.223-224 correctly give); IP p.41 prints "29 + 19 = 19 + 26" (19 + 29 is meant).
- **Principle 2: "before" or "alongside"?** Research (Rittle-Johnson et al. 2001; _Adding It
  Up_) describes understanding and procedure developing together. Should principle 2 read
  "understanding is built alongside procedure, and a method is never taught as a rule with no
  reason"? The current wording already says the second half; the first half needs a decision.
- **The four "shows" for ideas with no operation.** The record now allows a concept form. Please
  confirm the founder's four-part rule was meant for calculation difficulties.
- **Principles 11-14?** The review found four things the ten principles do not name: know the
  limits and refer; patience without embarrassment (maths anxiety, CAPS IP p.293, SP pp.8, 154);
  language as a possible cause, in both languages; the child explaining their thinking (through
  choices, never free text). Add them as principles, or fold them into 3, 9 and 10?
- **Grade 1 reading and Grade 4 language.** Until recordings exist, should Grade 1 Term 1
  teaching use no written instructions at all? Should Grade 4 Term 1 keep Foundation reading
  limits?
- **Where intervention status lives.** Record files hold draft or in_review only; approval would
  live in the database and admin screen. A schema decision for later (not MIF1).
- **Prerequisite map, from the curriculum review.** Should the Grade 1-3 "PREVIOUS KNOWLEDGE"
  rows be imported as prerequisite statements? ATP pages that may be misprinted: G5 p.9 puts
  length statements under Capacity/Volume; G6 p.4 puts 3-D object statements under Symmetry; G5
  p.4 prints the pattern prerequisites in the Geometric column (filed under Numeric patterns,
  perhaps a merged cell). CAPS content with no earlier ATP objective: Grade 4 multiplication facts
  of units by multiples of 10 and 100 (CAPS IP p.13); Grade 5 squares versus rectangles, side
  lengths and angle types (CAPS IP p.21); rounding decimal fractions, first in Grade 7 (CAPS SP
  p.23). Grade 6 statements come from the 2023/24 ATP but are matched to 2026 Grade 5 objectives;
  no 2023/24 Grade 5 ATP is in the project (insufficient evidence).
- **Difficulty titles** (MTL owns them; rule 3 forbids renaming an ID, not fixing a title before
  first use): FR-003 hides the key fact (with the same numerator a bigger denominator always
  means a smaller fraction); FR-005 names the wrong procedure, and its Afrikaans is an
  instruction to make the error; FR-010 holds two codes that are not about choosing the
  operation. Several mix-up codes can also show other difficulties (for example
  NO_COMMON_DENOMINATOR and FR-001), and FR-009 holds no code. Details:
  `docs/review/mif1-review-passes.md`.
