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

## 1. The fourteen principles

Each principle says what it means, where it lives in the system, and how it is checked.

| #   | Principle                                                     | What it means for Wraggies                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Where it lives / how it is checked                                                                                                      |
| --- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Developmentally appropriate teaching for every grade          | Every intervention names the grades it is for and why its reading load, representations and steps fit them. The grade profiles in section 3 are the reference.                                                                                                                                                                                                                                                                                                                                                                                           | Section 3; `developmentalFit` in the intervention record; the developmental review pass                                                 |
| 2   | Understanding and procedure develop together                  | Conceptual understanding and procedural skill are built alongside one another, each supporting the other (founder decision, 20 December 2026). A method is never taught as a rule with no reason: the child sees why it works when it is taught, and uses the method to deepen the idea. CAPS guidance is consistent with this (IP pp.13, 71, 91, 176; SP p.40). No keyword tricks, no "just cross-multiply".                                                                                                                                            | `shows` requires the why and the relationship; the pedagogy review pass                                                                 |
| 3   | Curriculum-aligned skills and prerequisites                   | Teaching belongs to ATP objectives. When a learner's independent answers show a pattern, we look back along the prerequisite links the ATP itself names before inventing a cause.                                                                                                                                                                                                                                                                                                                                                                        | `data/curriculum/skill-map/maths-skill-map.json` (section 4); `src/curriculum/maths-skill-map.test.ts`                                  |
| 4   | Stable difficulty IDs                                         | Every underlying difficulty has one permanent ID (FR-004). Mix-up codes are evidence for a difficulty, never the difficulty itself.                                                                                                                                                                                                                                                                                                                                                                                                                      | `data/curriculum/difficulties/maths-difficulty-registry.json` (section 5)                                                               |
| 5   | Evidence-based strategy for each difficulty                   | Each intervention states its basis: research-supported, curriculum-guided or experimental (section 2), with citations.                                                                                                                                                                                                                                                                                                                                                                                                                                   | `evidence` in the intervention record; citations stay "unverified" until a person checks them                                           |
| 6   | Visual explanations that show why the operation works         | The picture is the argument, not decoration. Teaching shows **which numbers** to use, **which operation**, **why** that operation fits, and **which relationship** the learner must understand. An idea with no operation (what a denominator means) shows what to notice, the relationship and why it matters.                                                                                                                                                                                                                                          | `shows` (operation or concept form); the MTL TeachingScene                                                                              |
| 7   | A genuinely different way when the first one did not work     | The teaching method itself must change, not only the picture (`learners-philosophy.md` section 4). An alternative says what it changes (model, mode, strategy, context, step size, or a step back to a prerequisite) and why the first way may not have reached the child. Adding words or symbols to the same picture is not a new way.                                                                                                                                                                                                                 | `interventionProblems` compares an alternative with every earlier one in its chain; the pedagogy pass judges whether the change is real |
| 8   | Gradual withdrawal of help                                    | Help goes from full, to partial, to a prompt, to unprompted practice, with at least one partial or prompt step. Within one planned intervention it never goes back up (a design choice, section 6.3).                                                                                                                                                                                                                                                                                                                                                    | `fading` steps; `interventionProblems` checks the order                                                                                 |
| 9   | Independent understanding, transfer and retention             | Five kinds of evidence are kept apart: guided practice (help during the steps), an immediate check (alone, straight after teaching), a later independent check (another sitting), retention (a later check, by the Brain's timing) and transfer (an unfamiliar context). An immediate check is allowed and useful, but it is "Getting it" at most: it never awards "Can do it alone" or mastery. The Brain marks first tries after teaching of the skill that day (help: that session) as "after teaching", in whatever session or device (section 6.5). | `CHECK_EVIDENCE`, `immediateCheck`, `laterIndependentCheck`, `transfer`, `retention`; the Brain decides, never the intervention         |
| 10  | Adaptation from demonstrated learning, not age or assumptions | A grade profile is a starting point. What the child shows (independent answers over more than one sitting) decides the next step: a Grade 6 child may need Grade 4 ideas; a Grade 4 child may be ready for more challenge within the Grade 4 objectives (larger number ranges allowed for the term, unfamiliar contexts, transfer), never later-grade objectives (`educational-standards.md` 0.1).                                                                                                                                                       | The Brain's evidence rules; prerequisite links let teaching step back to the ATP's earlier objectives                                   |
| 11  | Appropriate adult involvement                                 | Wraggies knows its limits. When the existing rules say teaching has not helped enough, it brings in a parent or teacher, says plainly what it has tried, and never presents itself as a substitute for the teacher.                                                                                                                                                                                                                                                                                                                                      | The existing rules only: `RULES.rounds`, the early-help parent note, the formal referral (section 6.2 step 6). No new threshold         |
| 12  | Emotional sensitivity                                         | A wrong answer is information, never a judgement. No shaming, no streaks to lose, no "wrong!" in red; patience without time pressure; what the child tried (a step, a strategy chosen) is named. CAPS names mathematics anxiety (IP p.293; SP p.154) and fear of mathematics (SP p.8). Wraggies does not infer feelings, conditions or diagnoses from behaviour.                                                                                                                                                                                         | `feedbackTone` in the presentation profiles; the language review pass checks feedback wording                                           |
| 13  | Language awareness                                            | A wrong answer may come from the words, not the maths: the language of learning, reading load, or a maths word in English or Afrikaans. Language is always a competing explanation to rule out before a maths difficulty is concluded, and teaching keeps both languages correct (KABV terms).                                                                                                                                                                                                                                                           | `rationale.notFor` (language); the presentation profiles; the MIF2 difficulty registry lists language as a competing explanation        |
| 14  | Learner reasoning                                             | The child is asked how they worked it out, through choices or actions (never free text for children), and the reasoning is used to understand them. What a child says is a clue, never evidence of mastery (`said` in `src/learning/independence.ts`). CAPS asks for this ("do, talk and record", FP p.10; reasons, SP p.47).                                                                                                                                                                                                                            | The intervention record and MTL steps; `said` is never independent evidence                                                             |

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
**No fraction symbols in Grades 1-3** on anything a learner sees or hears: fraction names in
words ("1 half"; pp.9, 23) with a picture; checked against every Grade 1-3 objective (section
9.3). Symbols start in the first fractions term of the Grade 4 ATP. These defaults go to a
Foundation Phase teacher for review.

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

### 3.5 Presentation profiles (Grades 1-7)

`src/teaching/presentation-profiles.ts` holds one presentation profile per grade: how much
reading a step starts with, whether Read to me is offered first, whether the instruction is also
shown as a picture, the modes and models a first explanation starts with, ideas per step, answer
formats, vocabulary and feedback tone, each with its CAPS source or labelled a Wraggies default.

**Defaults, not limits (founder decision, 20 December 2026).** A profile says where a lesson
starts for a child of that grade before Wraggies knows the child. The reading lengths are
starting points (about 6 words in Grades 1-3, the existing standard, rising to about 18 in Grade 7), never caps. One idea per step in every grade (standards section 6). The
presentation moves only on the child's own choices (choosing Read to me, choosing longer text) or
the Brain's existing rules, never from one session, and never from wrong answers or time taken
alone: reading and maths are not mixed up (standards section 5). It is never shown to a parent as
a judgement of reading. A Grade 2 child who chooses longer text is not held to six words, and a
Grade 6 child who keeps choosing Read to me is not given Grade 6 text because of the grade. Nothing in a profile sets an
evidence threshold; the Brain's rules stay authoritative. Grade 4 starts close to Grade 3 for
reading because many children change their language of learning that year. In Grade 1, until
recordings exist, every instruction is also shown as a picture or icon.

The profiles are tested (`presentation-profiles.test.ts`): one per grade, flexible, Foundation
starting with concrete or picture work, and every CAPS quote word for word as in section 3.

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
4. **Checks, kept apart.** An optional **immediate check** in the same sitting (alone, a new
   question; new numbers alone are allowed here) shows whether the child manages right now. It is
   asked inside the teaching session (`recordedIn: "teaching-session"`). Since MIF1.2 the Brain
   also marks first tries after teaching of the skill that South African day as "after teaching",
   even in a separate session or on another device (section 6.5). Counted this way it
   is "Getting it" at most and never awards mastery. The **later independent check**, in another sitting, is the one that can count
   towards "Can do it alone" when the Brain's rule is met. Getting it right after help is not
   evidence of understanding.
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
choice stated (expertise reversal, Kalyuga et al. 2003; the paper itself is not yet read, see section 8). Writers do not default every child to
full help.

**Design choice, not a research finding:** within one planned intervention, help only decreases.
Scaffolding research (Wood, Bruner & Ross 1976; not yet read in the original, see section 8) is usually described as help that adapts to each answer, more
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

### 6.5 Teaching and evidence across sessions (MIF1.2, founder approval 20 December 2026)

**The problem MIF1.1 found.** The Brain read each answer on its own. A child could read a lesson,
close it, open a practice session a minute later and answer four new questions right; on three
days that was "Can do it alone", although every answer came straight after teaching.

**The rule now** (`afterTeachingFlags` in `src/learning/brain.ts`, BRAIN_RULES.changes
2026-12-20). A first try is **after teaching** (immediate recall) when it falls inside the
**teaching window** of earlier teaching of the same skill. The window is
`BRAIN_RULES.afterTeaching`: the rest of that South African day, **and** anything within 6 hours
(so a lesson at 23:50 still covers an answer at 00:05). Teaching is:

- a lesson the child opened on the skill (finished or not: the app records the lesson when it is
  opened, `openLesson` in `src/diagnosis/checkup.ts`), hints practice on it, or a guided
  teaching sitting (journey) that taught it (a lesson, scene, worked example or help level; a
  sitting that only checked, such as a memory check, is not teaching). The window runs from the
  session's start, its finish, and each hints-practice answer, so a session resumed on a later
  day teaches that day too. This holds in any session and on any device;
- help after a wrong answer, in the **same session** and within the window (help is about one
  question and follows a wrong answer; a session resumed days later is the child's own work
  again). With no session ids, the window alone.

A check-up, retest or "show what you learnt" session is not teaching. A hint or worked example
before a first try makes that one answer supported, as before; it is not teaching for later
questions (open question below). The shared independence rule (`src/learning/independence.ts`)
already had the "after teaching" support; the Brain now passes it on, and so do the shadow
comparison (`src/learning/next/shadow.ts`) and `whyHard` (`src/learning/why.ts`, when given the
flags). `src/learning/next/outcomes.ts` is behaviour-locked and still reads the old rule; it has
no app caller (open question). No new assessment engine, no new level, no change to the levels'
thresholds. Teaching of one skill never touches another: each skill's history holds only its own
sessions.

**What each kind of answer can establish.**

- A **supported** answer (hint, worked example, hints practice, after help) shows learning in
  progress. It counts towards "Getting it" only.
- An **immediately subsequent** answer (inside the teaching window) shows the child could follow
  the teaching just now. It counts towards "Getting it" and is read for **patterns**: a right
  answer argues against a general weakness, so help followed by right answers never invents one.
  For **mix-ups** only its wrong answers count: a mix-up that survives teaching is still a
  mix-up, but a right answer straight after teaching **never** counts towards growing out of a
  mix-up. Supported success does not resolve an underlying difficulty.
- An **independent** answer (the child's own first try at a new question, outside the window) is
  the only evidence for "Can do it alone", for growing out of a mix-up and, 6+ days on with no
  teaching in between, for "Remembers it".

| Kind of evidence          | What it is                                                               | Counts towards                                                        |
| ------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| Guided performance        | Hints practice, a try after help, a hint or worked example first         | Getting it                                                            |
| Immediate recall          | A first try whose only support is "after teaching" (rule above)          | Getting it; patterns (never clears one); mix-ups (wrong answers only) |
| Independent understanding | The child's own first try at a new question, not straight after teaching | Can do it alone; growing out of a mix-up (BRAIN_RULES)                |
| Retention                 | The later check, 6+ days on with no teaching in between                  | Remembers it (BRAIN_RULES.remembers, unchanged)                       |
| Transfer                  | The idea in an unfamiliar context                                        | Can use it: not given yet (part 49f)                                  |

`src/learning/evidence-kinds.ts` reads these five out of the Brain's own result. It decides
nothing. Repeated questions stay "familiar" as before.

**Recording teaching reliably.** Opening a lesson is recorded once per explanation within the
teaching window: opening again the same day and within 6 hours, a retry or two requests at the
same moment leave one record (duplicates are removed), while an opening late at night after a
morning one is its own record, so practice just after midnight is still read as straight after
teaching (review pass 3, F1), and "I've read it" finishes that same record. Reading "another way" is a separate
record, so the first explanation's opening is kept. The phone records the opening when it fetches
the lesson (`GET lessons/{skillId}`; the contract says never to prefetch it). A skill a teaching
journey is teaching gets its lessons from the journey, on the phone and on the web.

**One classification for every reader.** The parent check-up report (`src/diagnosis/report.ts`)
reads each answer through the Brain's own classification (`classifyAnswers`, loaded by
`answerUses` in `src/learning/fractions-brain.ts`): skill strength and before/after change read
the child's own answers only; mix-ups also read wrong answers straight after teaching, never right
ones. There is no second assessment authority (founder, 20 December 2026). So the loop's "on my
own" step, which comes straight after its lesson, shows immediate recall; the child's own work
comes from the next day's re-check and practice on a day without a lesson.

**Why a window, and why this one.** Research separates performance during or straight after
learning from lasting learning: Soderstrom & Bjork (2015) review studies across motor- and
verbal-learning domains and conclude that performance during acquisition is an unreliable guide
to long-term learning (abstract read via Crossref; full paper not read). Cepeda et al. (2008)
show that the best gap between study sessions depends on how long after them the test comes
(abstract read). Neither gives a cut-off for "straight after teaching" and neither studied
primary-school mathematics: applying them to an answer given the same day is **our extension**.
The window is therefore a **configurable Wraggies policy, not a scientifically established
requirement** (`BRAIN_RULES.afterTeaching`; changed only with founder approval and a re-recorded
freeze). Why these values: the Brain already counts evidence in days (2+ days for Getting it, 3+
for Can do it alone), so "the rest of the day" adds no new waiting period; the 6 hours stop
midnight from splitting one evening of work into two days, while a night's sleep and a new day
make the next answers the child's own work. Elapsed time alone (without the day) was considered
and not chosen: a lesson at 07:00 and practice at 18:00 the same day would then count as
independent although they are one day's teaching and practice. The retention rule is unchanged.

**What this does to the planned order.** Lesson, hints practice and practice on day 1, then
practice on later days, can still reach "Can do it alone": day 1's practice is recall, the later
days are the child's own work (tested). A child who opens a lesson every day before practising
never shows "Can do it alone" from that practice; the Brain then asks for practice on its own.

**Known limits** (tested in `src/learning/brain-after-teaching.test.ts` and
`src/learning/fractions-brain-after-teaching.db.test.ts`): the window's values are a policy
(teacher review); the guided journey (`src/learning/engine/sitting.ts`) applies "after teaching"
within its own sitting, and its answers are not Brain evidence (I3). The frozen simulation (DX
v2.2) gives the same results as v2.1, because its calendar never puts teaching and the child's
own work on the same day: the unit and db tests, not the simulation, test this rule.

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
DBE); the fading steps; an optional immediate check (straight after teaching, alone: it shows the
child can do it now, and counts towards "getting it" at most, never mastery); the later
independent check (always a later sitting, different from the immediate check, how it differs,
which mix-ups a wrong answer would reveal); the transfer task and why it is unfamiliar; the retention
check: what it asks (when it happens is set by the Brain's rule `BRAIN_RULES.remembers`, never by
the record); the
developmental fit and band; the reviews; the status (draft or in_review only).

**The record is refused when:** the difficulty is not in the registry, or a mix-up code belongs
to another difficulty; the id does not start with its difficulty ID; an alternative names no
intervention it replaces, replaces one for another difficulty, does not say what it changes or
why, repeats the strategy of any earlier intervention in its chain, returns to a model or context
already used in the chain, or claims a mode change that only adds words or symbols; a
non-alternative names one; research-supported has no citation; curriculum-guided has no CAPS,
ATP or DBE citation with a page; experimental has no experiment plan; fading starts with no help,
has no partial or prompt step, adds help back, or does not end with unprompted practice; the
immediate or later independent check differs only by its numbers, the later check is not in a
later sitting or repeats the immediate check, or the transfer task repeats the later check; a grade is outside the record's band; Foundation teaching has no concrete or
picture work, or uses fraction symbols (section 9.3); a reviewer reviews their own writing; a teacher review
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

**AI review is never teacher approval.** A person may move a record to `in_review` only after
all six AI passes of its current version (no agent changes a status). A record file can never say `approved`: only the founder
approves, in the admin screen. `approvalProblems` lists what must be true before the founder is
asked: a named teacher, with their role, has recorded PASS on each of the six passes of the current
version, and
every citation is verified. The human Afrikaans pass must be by a first-language Afrikaans
teacher (the record says so; code cannot check it is true). Each pass is judged by its latest
review of the current version, so a fixed record can be re-reviewed without deleting history,
and an edit (a new version) needs new reviews. An experimental intervention is never approved
before real-child evidence; it is tested.

---

## 8. Research register

Published research the framework draws on. On 20 December 2026 (MIF1.1) AI agents checked every
citation against the publisher's record and read the abstract or full text where a site allowed
it; the full record, with participants, subject matter, findings, limitations and applicability, is
in `docs/research/reference-check.md`. **This is AI checking, not verification by a
person.** "Checked" says how much of the source was actually read; a line based only on
publication details says nothing about the study it has not seen. A citation still enters an
intervention record as `verified: false` until a person checks it.

Most of these studies are with older learners or adults, or are not about mathematics. They
inform design choices; they are not evidence that a Wraggies lesson works. That comes only from
Wraggies' own evidence of independent, lasting learning.

| #   | Reference                                                                                                                                                                                                                                                                                                                                                                       | Checked                       | Used for (corrected)                                                                                                                                                                                                                                            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Kilpatrick, J., Swafford, J. & Findell, B. (Eds.) (2001). Adding It Up: Helping Children Learn Mathematics. Mathematics Learning Study Committee, National Research Council. Washington, DC: National Academy Press. https://doi.org/10.17226/9822                                                                                                                              | Publication details only (AI) | Keep provisionally: 'Five strands of proficiency: understanding and fluency developed together' - marked 'not yet verified against the report text'. Needs the chapter 4 passage on intertwined strands plus a page number.                                     |
| 2   | Hiebert, J. & Lefevre, P. (1986). Conceptual and procedural knowledge in mathematics: an introductory analysis. In J. Hiebert (Ed.), Conceptual and Procedural Knowledge: The Case of Mathematics (pp. [unconfirmed]). Hillsdale, NJ: Lawrence Erlbaum. Reissued 2013 by Routledge, https://doi.org/10.4324/9780203063538                                                       | Publication details only (AI) | Keep provisionally: 'How the two kinds of knowledge relate (sets no order; see section 9)' - marked 'not yet verified against the chapter'. The 'sets no order' claim needs a page reference from the chapter.                                                  |
| 3   | Rittle-Johnson, B., Siegler, R. S. & Alibali, M. W. (2001). Developing conceptual understanding and procedural skill in mathematics: an iterative process. Journal of Educational Psychology, 93(2), 346-362. https://doi.org/10.1037/0022-0663.93.2.346                                                                                                                        | Publication details only (AI) | Understanding and procedure developing in turn (decimals) [content not yet read; what the study found is known only from a secondary source, IES 2010 practice guide]                                                                                           |
| 4   | Bruner, J. S. (1966). Toward a Theory of Instruction. Cambridge, MA: Belknap Press of Harvard University Press. [imprint and place corroborated only by 1966 book-review records]                                                                                                                                                                                               | Not reached                   | Enactive, iconic and symbolic modes of representation [book not reached; content not yet read]                                                                                                                                                                  |
| 5   | Witzel, B. S., Mercer, C. D. & Miller, M. D. (2003). Teaching algebra to students with learning difficulties: an investigation of an explicit instruction model. Learning Disabilities Research & Practice, 18(2), 121-131. https://doi.org/10.1111/1540-5826.00068                                                                                                             | Abstract read (AI)            | CRA sequence for algebraic equations with Grade 6-7 learners labelled with, or at risk of, learning difficulties (matched-pairs study); not evidence for Foundation Phase.                                                                                      |
| 6   | Siegler, R., Carpenter, T., Fennell, F., Geary, D., Lewis, J., Okamoto, Y., Thompson, L. & Wray, J. (2010). Developing effective fractions instruction for kindergarten through 8th grade: A practice guide (NCEE #2010-4039). Washington, DC: National Center for Education Evaluation and Regional Assistance, Institute of Education Sciences, U.S. Department of Education. | Full text read (AI)           | Fractions: equal sharing as a starting point (minimal evidence), number lines (moderate evidence, mostly from whole-number and decimal studies), and understanding why procedures work (moderate evidence).                                                     |
| 7   | Siegler, R. S., Thompson, C. A. & Schneider, M. (2011). An integrated theory of whole number and fractions development. Cognitive Psychology, 62(4), 273-296. https://doi.org/10.1016/j.cogpsych.2011.03.001                                                                                                                                                                    | Abstract read (AI)            | Fractions as magnitudes (integrated theory); fraction-magnitude knowledge correlates with fraction arithmetic and achievement in 11- and 13-year-olds. Correlational, not intervention evidence. Use the IES guide (row 6) for number-line teaching.            |
| 8   | Ni, Y. & Zhou, Y.-D. (2005). Teaching and learning fraction and rational numbers: the origins and implications of whole number bias. Educational Psychologist, 40(1), 27-52. https://doi.org/10.1207/s15326985ep4001_3                                                                                                                                                          | Publication details only (AI) | Whole-number thinking about fractions (FR-003, FR-005) [content not yet read; the record confirms only the title and topic]                                                                                                                                     |
| 9   | Sweller, J. & Cooper, G. A. (1985). The use of worked examples as a substitute for problem solving in learning algebra. Cognition and Instruction, 2(1), 59-89. https://doi.org/10.1207/s1532690xci0201_3                                                                                                                                                                       | Publication details only (AI) | Worked examples (algebra; participant level not yet verified from the paper)                                                                                                                                                                                    |
| 10  | Renkl, A. & Atkinson, R. K. (2003). Structuring the transition from example study to problem solving in cognitive skill acquisition: a cognitive load perspective. Educational Psychologist, 38(1), 15-22. https://doi.org/10.1207/S15326985EP3801_3                                                                                                                            | Publication details only (AI) | Fading worked-example steps (principle 8) [content not yet read]                                                                                                                                                                                                |
| 11  | Kalyuga, S., Ayres, P., Chandler, P. & Sweller, J. (2003). The expertise reversal effect. Educational Psychologist, 38(1), 23-31. https://doi.org/10.1207/S15326985EP3801_4                                                                                                                                                                                                     | Publication details only (AI) | Withdrawing help as the learner gains skill [content and the ages of the studies reviewed not yet read]                                                                                                                                                         |
| 12  | Wood, D., Bruner, J. S. & Ross, G. (1976). The role of tutoring in problem solving. Journal of Child Psychology and Psychiatry, 17(2), 89-100. https://doi.org/10.1111/j.1469-7610.1976.tb00381.x                                                                                                                                                                               | Publication details only (AI) | Scaffolding: tutor help adjusted to the child's responses [participant ages and task not yet verified from the paper]                                                                                                                                           |
| 13  | Chi, M. T. H., Bassok, M., Lewis, M. W., Reimann, P. & Glaser, R. (1989). Self-explanations: how students study and use examples in learning to solve problems. Cognitive Science, 13(2), 145-182. https://doi.org/10.1207/s15516709cog1302_1                                                                                                                                   | Publication details only (AI) | Self-explanation of worked examples [design, participants and findings not yet read]                                                                                                                                                                            |
| 14  | Roediger, H. L. & Karpicke, J. D. (2006). Test-enhanced learning: taking memory tests improves long-term retention. Psychological Science, 17(3), 249-255. https://doi.org/10.1111/j.1467-9280.2006.01693.x                                                                                                                                                                     | Abstract read (AI)            | Delayed retrieval checks strengthen long-term retention, not only measure it (two experiments, students recalling prose passages; the benefit appeared at 2-day and 1-week delays, while restudy was better at 5 minutes; no feedback; not maths, not children) |
| 15  | Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T. & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. Psychological Bulletin, 132(3), 354-380. https://doi.org/10.1037/0033-2909.132.3.354                                                                                                                                  | Publication details only (AI) | Spacing effects in verbal recall (review and meta-analysis; participant ages and findings not yet confirmed from the paper)                                                                                                                                     |
| 16  | Rohrer, D. & Taylor, K. (2007). The shuffling of mathematics problems improves learning. Instructional Science, 35(6), 481-498. https://doi.org/10.1007/s11251-007-9015-8                                                                                                                                                                                                       | Publication details only (AI) | Interleaved (mixed) mathematics practice [participants and findings not yet read]                                                                                                                                                                               |
| 17  | Barnett, S. M. & Ceci, S. J. (2002). When and where do we apply what we learn? A taxonomy for far transfer. Psychological Bulletin, 128(4), 612-637. https://doi.org/10.1037/0033-2909.128.4.612                                                                                                                                                                                | Publication details only (AI) | A way to describe how far a transfer task is from what was taught (taxonomy; content not yet read)                                                                                                                                                              |
| 18  | Black, P. & Wiliam, D. (1998). Assessment and classroom learning. Assessment in Education: Principles, Policy & Practice, 5(1), 7-74. https://doi.org/10.1080/0969595980050102                                                                                                                                                                                                  | Publication details only (AI) | Formative assessment (review article; scope and findings not yet read)                                                                                                                                                                                          |
| 19  | Ng, S. F. & Lee, K. (2009). The model method: Singapore children's tool for representing and solving algebraic word problems. Journal for Research in Mathematics Education, 40(3), 282-313. https://doi.org/10.5951/jresematheduc.40.3.0282                                                                                                                                    | Abstract read (AI)            | How Singapore Primary 5 children use the model (bar) method for word problems, and what partly correct models reveal (describes use, not a controlled effect) (FR-010)                                                                                          |
| 20  | Department of Basic Education (n.d.; production files dated September 2018, landing page states implementation during 2019). Mathematics Teaching and Learning Framework for South Africa: Teaching Mathematics for Understanding. Pretoria: Department of Basic Education. ISBN 978-1-4315-3268-1.                                                                             | Full text read (AI)           | South African (DBE) policy guidance on teaching mathematics for understanding: four dimensions (conceptual understanding, procedural fluency, strategic competence, reasoning); guidance, not CAPS and not effectiveness evidence (not yet in docs/sources/)    |

Candidate additions (also AI-checked): row 21: Chi, M. T. H., de Leeuw, N., Chiu, M.-H. & LaVancher, C. (1994). Eliciting self-explanations improves understanding. Cognitive Science, 18(3), 439-477. https://doi.org/10.1207/s15516709cog1803_3 (abstract read (ai); Prompting Grade 8 students to self-explain each line of a science text improved understanding in one small study (14 prompted vs 10 controls); not maths, older than Wraggies learners); row 22: Rittle-Johnson, B. (2006). Promoting transfer: Effects of self-explanation and direct instruction. Child Development, 77(1), 1-15. https://doi.org/10.1111/j.1467-8624.2006.00852.x (abstract read (ai); Self-explanation helped Grade 3-5 children (ages 8-11) learn and transfer a mathematical-equivalence procedure; it did not improve conceptual knowledge); row 23: Taylor, K. & Rohrer, D. (2010). The effects of interleaved practice. Applied Cognitive Psychology, 24(6), 837-848. https://doi.org/10.1002/acp.1598 (abstract read (ai); Interleaving four kinds of maths problems (spacing held fixed) lowered practice scores but doubled scores on a test one day later, in children (grade not yet confirmed; reported as Grade 4 elsewhere)).

The DBE _Guidelines for Inclusive Teaching and Learning_ (2010), which CAPS (p.5 in every phase)
points to for differentiation, are not in `docs/sources/`. Until they are, Wraggies makes no
claim about what they say.

---

## 9. CAPS and ATP differences, and open questions

### 9.1 How Wraggies reads the documents (MIF1.1, 20 December 2026)

What the DBE says each document governs (quotes and pages in
`data/curriculum/caps-atp-discrepancies.json`, "governance"):

- **Content:** CAPS is policy: the NCS "represents a policy statement for learning and teaching"
  (CAPS IP p.3; FP and SP p.3).
- **Pacing:** CAPS pacing is a recommendation: "Teachers may choose to sequence and pace the
  contents differently" (IP p.32, SP p.37); FP p.36 says "sequence (or order) and pace the content
  differently". Wraggies follows the ATP term for when a
  topic opens, and CAPS for depth and teaching notes.
- **Assessment:** the ATPs came with revised School-Based Assessment requirements (Circular
  S19/2025 p.1). Wraggies follows the ATP.
- **Content the ATP leaves out:** the ATPs reduce content (Covid); the circulars restore some of
  it. **No DBE document in `docs/sources/` (read 20 December 2026; Circulars S33/2022 and S15/2024
  not available) says the ATP overrides CAPS.** Not teaching CAPS-only content as grade work
  is a Wraggies default, not a DBE rule.

### 9.2 The differences, one by one

Each row has a proposed resolution with its sources, AI-checked, not teacher-reviewed. The founder
decides; a teacher reviews every "wraggies-default" row (our own conservative choice).

| ID   | Difference                                                                                                                                                                                                        | Resolution                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Basis            | Confidence                                                                                 |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------ |
| D-01 | Grade 7 common and decimal fractions: term placement (CAPS SP printed p.38 (PDF 42); ATP p.1)                                                                                                                     | Use the ATP Term 1 placement to decide when the topic opens and what counts as 'on track'. Use CAPS clarification notes (SP printed pp.49-53) for how deep to go and how to teach.                                                                                                                                                                                                                                                                                                                        | wraggies-default | high that the difference is real; low for which plan governs in 2026 (D-22)                |
| D-02 | Grade 7 integers: term placement (CAPS SP printed p.38 (PDF 42); clarification 'GRADE 7 – TERM 4 ... 1.3 Integers' printed p.67 (PDF 71); ATP p.2)                                                                | Use the ATP placement (Term 2), as in D-01.                                                                                                                                                                                                                                                                                                                                                                                                                                                               | wraggies-default | high that the difference is real; medium for which plan governs                            |
| D-03 | Grade 7 exponents: term placement (CAPS SP printed p.38 (PDF 42); ATP p.2)                                                                                                                                        | Use the ATP placement (Term 2).                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | wraggies-default | high that the difference is real; medium for which plan governs                            |
| D-04 | Grade 7 construction, 2-D geometry and straight lines: term placement (CAPS SP printed p.38 (PDF 42); ATP p.3)                                                                                                    | Use the ATP placement (Term 3). Note: the framework lists construction and 2-D geometry; 'Geometry of straight lines' also moves (CAPS Term 1, ATP Term 3).                                                                                                                                                                                                                                                                                                                                               | wraggies-default | high that the difference is real; medium for which plan governs                            |
| D-05 | Grade 7 area, perimeter, surface area and volume: term placement (CAPS SP printed p.38 (PDF 42); ATP p.4)                                                                                                         | Use the ATP placement (Term 4).                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | wraggies-default | high that the difference is real; medium for which plan governs                            |
| D-06 | Grade 7 patterns and functions: term placement (not in framework section 9) (CAPS SP printed p.38 (PDF 42); ATP p.2)                                                                                              | Use the ATP placement (Term 2). Add to framework section 9 so the list is complete.                                                                                                                                                                                                                                                                                                                                                                                                                       | wraggies-default | high                                                                                       |
| D-07 | Grade 7 topics in CAPS but not in the 2023/24 ATP (CAPS SP printed p.38 (PDF 42); clarifications printed pp.58-74; ATP pp.1-5)                                                                                    | 2026: do not teach or test these as Grade 7 grade-level content. Leave them in the curriculum record as 'CAPS, not in current ATP', not as active objectives. 2027 (only if the founder adopts the 2027 ATP): add Algebraic expressions (algebraic language only) in Term 2 and Probability in Term 4. Keep algebraic equations, interpreting graphs and geometry of 3-D objects out until an ATP includes them. Any enrichment use needs a founder decision and a clear 'beyond your school plan' label. | wraggies-default | medium                                                                                     |
| D-08 | Grade 7 calculators (CAPS SP printed p.41 (PDF 45); ATP p.1)                                                                                                                                                      | Follow the stricter ATP note. Wraggies offers no calculator. Question numbers stay in ranges a child can work by hand. Never teach 'use a calculator' as the method. Checking with a calculator at home can be mentioned to parents only as a check.                                                                                                                                                                                                                                                      | wraggies-default | medium                                                                                     |
| D-09 | Grade 7 integer properties (CAPS SP printed p.67 (PDF 71). The same page lists only 'Add and subtract with integers' under calculations.; ATP p.2)                                                                | Teach and test the properties of addition for integers only. No integer multiplication in Grade 7. This matches the CAPS Grade 7 calculation list, which has addition and subtraction only.                                                                                                                                                                                                                                                                                                               | wraggies-default | medium                                                                                     |
| D-10 | Foundation Phase number of formal assessment tasks per term (CAPS FP printed p.486 (PDF 491), 4.4 Programme of formal assessment; ATP p.3)                                                                        | The ATP count (one formal task per term) is the school requirement. Wraggies does not run or copy school formal assessment tasks, so there is no product change. Parent wording must never say a Wraggies check is a school FAT.                                                                                                                                                                                                                                                                          | follows-DBE      | medium (Circular S33 of 2022, which holds the revised requirements, is not in the project) |
| D-11 | Foundation Phase daily lesson structure and first weeks of term (CAPS FP printed p.36 (PDF 41) and p.11 (PDF 16); ATP p.1)                                                                                        | Classroom organisation does not apply to an app. For term pacing, use the ATP week columns: weeks 1-2 hold the ATP's readiness/baseline objectives, and new term content opens as the ATP weeks place it. A short revision of the previous term at the start of each term is fine. It is not a DBE requirement for Wraggies.                                                                                                                                                                              | follows-DBE      | medium; low product impact                                                                 |
| D-12 | Grade 6 calculators (CAPS IP printed p.224 (PDF 229) and p.251 (PDF 256); ATP p.1)                                                                                                                                | As D-08. No calculator in Wraggies. Exploring patterns with a calculator can be suggested only as an at-home activity for parents, never as a taught method.                                                                                                                                                                                                                                                                                                                                              | wraggies-default | medium                                                                                     |
| D-13 | Grade 4 term placement: common fractions, Time, Length (CAPS IP printed p.34 (PDF 39), 'Time allocation per topic: Grade 4'; ATP p.5 and p.7)                                                                     | Use the 2026 ATP placement: fractions open in Term 3; Time and Length in Term 4. Do not show Grade 4 fraction-symbol work in Terms 1-2 (see fractionSymbols). Layout note: the table header on ATP p.5 reads 'TERM 1' although the page title says 'GRADE 4 (TERM 3)'. Trust the title.                                                                                                                                                                                                                   | follows-DBE      | medium                                                                                     |
| D-14 | Grade 6 term placement: 4-digit by 3-digit multiplication and division; common fractions (plus Time and number sentences) (CAPS IP printed p.212 (PDF 217), 'Time Allocation per Topic: Grade 6'; ATP pp.1, 2, 5) | Use the ATP placement. Time and number sentences were not in framework section 9; add them.                                                                                                                                                                                                                                                                                                                                                                                                               | wraggies-default | high that the difference is real; medium for which plan governs in 2026 (D-22)             |
| D-15 | Term of the investigation task (Grades 4-6) (CAPS IP printed p.294 (PDF 299); ATP p.3 / p.3 / p.2)                                                                                                                | The ATP term (Term 2) is the school requirement. No Wraggies product change: Wraggies does not set school assessment tasks.                                                                                                                                                                                                                                                                                                                                                                               | follows-DBE      | medium                                                                                     |
| D-16 | 'Any two techniques' (ATP) versus 'a range of techniques' (CAPS) (CAPS IP printed p.14 (PDF 19); ATP p.1)                                                                                                         | Both can be met at once: 'any two' is a minimum taken from the CAPS range. Wraggies teaches at least two techniques per objective and never marks a valid technique from the CAPS list as wrong.                                                                                                                                                                                                                                                                                                          | wraggies-default | high                                                                                       |
| D-17 | 10-minute daily mental maths (Grades 4-6) (CAPS IP printed p.34 (PDF 39) for Grade 4; same row on printed p.212 (PDF 217) for Grade 6; ATP all pages)                                                             | Silence is not removal: CAPS still applies. Wraggies may offer short optional mental-maths warm-ups within the learner's current ATP number range. They are never treated as a term objective or used as diagnostic evidence on their own.                                                                                                                                                                                                                                                                | wraggies-default | medium                                                                                     |
| D-18 | ATP prerequisite statements printed under the wrong topic column (CAPS n/a; ATP Grade 6 p.4, p.5; Grade 5 p.9, p.4)                                                                                               | Keep each statement word for word, with the page and column where it is printed. Add a separate link to the topic the content belongs to, marked 'layout-inferred, not printed', so the map never claims the ATP printed it there.                                                                                                                                                                                                                                                                        | wraggies-default | medium (column positions read from text layout, not page images)                           |
| D-19 | Prerequisites taught only earlier in the same term (CAPS n/a; ATP G6 p.1, p.2; G7 p.2)                                                                                                                            | Not a CAPS-ATP disagreement; this is a map-design question. Proposal: when the ATP lists a prerequisite that is taught in earlier weeks of the same term, link it with a separate kind ('atp-prior-knowledge-same-term'). Do not drop it, and do not pretend it comes from an earlier term.                                                                                                                                                                                                               | wraggies-default | medium                                                                                     |
| D-20 | Grade 5 angles: in CAPS, missing from the 2026 Grade 5 ATP, assumed by the Grade 6 ATP (CAPS IP printed p.21 (PDF 26); ATP all pages; G6 p.4)                                                                     | Do not assume Grade 6 learners know right, smaller and greater angles. Treat it as a prerequisite to check (diagnostic), and teach it briefly inside the Grade 6 2-D shapes topic. Do not add an angles objective to Grade 5.                                                                                                                                                                                                                                                                             | wraggies-default | medium                                                                                     |
| D-21 | CAPS content with no earlier ATP objective (CAPS IP printed p.13 (PDF 18), p.21 (PDF 26); SP printed p.19 (PDF 23); ATP G7 p.1; G6 p.1)                                                                           | Treat these as possible gaps. Check them diagnostically before relying on them, and teach them explicitly where they are first needed (rounding decimals: Grade 7 Term 1). Never show a child a 'you should know this from last year' message.                                                                                                                                                                                                                                                            | wraggies-default | medium                                                                                     |
| D-22 | Version mix: 2023/24 ATPs (Grades 1-3, 6, 7), 2026 ATPs (Grades 4, 5), 2027 ATPs (Grades 6, 7) (CAPS n/a; ATP C25 p.2; C26 p.2)                                                                                   | Label every grade with the ATP version it actually uses. Mark Grade 6 and 7 '2023/24 ATP: best available for 2026, status unconfirmed (Circular S19 of 2025 excludes it from retention)'. Do not activate the 2027 Grade 6/7 ATPs without founder approval. Do not call the skill map '2026 ATP' as a whole. Grade 6 prerequisite matches to 2026 Grade 5 objectives stay 'INSUFFICIENT EVIDENCE' until a teacher checks them.                                                                            | wraggies-default | low                                                                                        |
| D-23 | CAPS arithmetic and notation misprints (CAPS SP printed pp.40, 41, 55, 57 (PDF 44, 45, 59, 61); IP printed p.41 (PDF 46), p.182 (PDF 187); ATP n/a)                                                               | Never copy CAPS worked examples into content. Answers are computed by code. Add a test that none of these strings appears in content files.                                                                                                                                                                                                                                                                                                                                                               | wraggies-default | high (IP pp.157-158 were not rechecked)                                                    |
| D-24 | Grade 1-3 fraction symbols: the Grade 3 ATP prints them, CAPS says learners do not read or write them (CAPS FP printed p.9 (PDF 14); ATP p.2, p.5, p.8, p.11)                                                     | Probably not a real conflict: CAPS itself prints symbols in teacher-facing requirement columns (FP printed p.255, p.350), and the same ATP line tells learners to 'write as 1 half'. Keep learner-facing Grade 1-3 content in words and pictures. See fractionSymbols.                                                                                                                                                                                                                                    | wraggies-default | medium                                                                                     |
| D-25 | CAPS Grade 4 contradicts itself on when fractions start (CAPS IP printed p.91 (PDF 96), p.34 (PDF 39), p.71 (PDF 76); ATP p.5)                                                                                    | Use the ATP (Term 3). Read the CAPS 'Term 1' as a slip for 'the first fractions term'.                                                                                                                                                                                                                                                                                                                                                                                                                    | wraggies-default | medium                                                                                     |
| D-26 | Grade 2 fractions in Terms 3-4: in CAPS (FP p.294, p.328), only in workbook and previous-knowledge rows of the ATP (ATP G2 pp.7-8, 10-11)                                                                         | Open: not treated as on-track grade work until a teacher decides whether workbook-only content counts as taught                                                                                                                                                                                                                                                                                                                                                                                           | wraggies-default | medium                                                                                     |

### 9.3 Fraction symbols in Grades 1-3 (MIF1.1 item 6)

AI-checked against every Grade 1-3 objective that mentions fractions (38 objectives): none explicitly asks
learners to write a fraction symbol; whether Grade 3 learners read printed symbols is open. CAPS says learners do not (FP pp.9, 257, 268, 294,
350, 386, 419, 453; exemplar tasks pp.500-510 use "1 half"). The Grade 3 ATP prints symbols
beside "write as 1 half" (pp.2, 5) and with "note that 2/4 = 1/2" (pp.8, 11); reading them as
teacher shorthand is our interpretation. Against the rule: its suggested DBE workbook activities
print symbols in learner titles (ATP G3 p.9, workbook pp.130-133; p.12), and CAPS FP p.256 says
"2 ½" "can be formally written". So the rule stays a blanket rule,
worded precisely:

> Grades 1-3, learner-facing (questions, choices, answers, worked steps, pictures, board, audio):
> fraction names in words ("1 half", "2 thirds"; "one half" also accepted) with a picture; no
> fraction symbols to read or write. Objective text quoted word for word from the ATP may keep its
> symbols on parent, teacher and admin screens. Symbols start with the first common-fractions
> term of the learner's Grade 4 ATP (2026: Term 3).

"Not expected" is not a DBE ban: this is a conservative Wraggies default consistent with CAPS.
For a teacher: whether "use" in the Grade 3 ATP means children also read printed symbols (check DBE
Workbook pp.130-133); the CAPS Grade 2 problem "1/3 of the oranges" (p.61); "1 half" versus
"one half"; whether "numerator" and "denominator" belong on the Grade 3 board (CAPS FP never uses
them).

### 9.4 Still open for the founder

- **D-22, which Grade 6-7 ATP applies in 2026.** Circular S19/2025 does not retain the 2023/24
  Grade 6-7 Mathematics ATPs and names no replacement. Ask the DBE or a province. The skill map
  is labelled with its documents per grade, not "2026 ATP" for all.
- **Missing documents:** Circular S33 of 2022, Circular S15 of 2024, the 2023/24 Grade 5 ATP and
  the DBE _Guidelines for Inclusive Teaching and Learning_ (2010). Can they be added to
  `docs/sources/`?
- **2027 ATP.** Adopting it adds Grade 7 algebraic language (Term 2) and probability (Term 4), and
  moves Grade 6 number sentences and Time. A curriculum-version decision (not now).
- **The four "shows" for ideas with no operation.** The record allows a concept form. Please
  confirm the founder's four-part rule was meant for calculation difficulties.
- **Where intervention status lives.** Record files hold draft or in_review only; approval would
  live in the database and admin screen. A schema decision for later.
- **Our own wording.** Should `educational-standards.md` 1.1 say "consistent with CAPS guidance"
  rather than "the CAPS sequence"? (Bruner's order is not a fixed sequence either; section 8.)
- **Grade 1-3 previous knowledge, from the import (section 4):** CAPS FP p.111 says the sign is
  not introduced in Grade 1 Term 1, but ATP G1 p.2 objectives use "(+, -, =, □)"; ordinal
  numbers are in the ATP Term 1 but CAPS Term 4 (p.186); the Grade 3 Term 3 row nearly repeats
  the Grade 2 Term 3 row (ATP G3 p.8); "Interpret bar graphs" is listed as previous knowledge
  for Grade 3 Term 1 though CAPS p.378 introduces bar graphs then; probable misprints on ATP G3
  p.11; "halves and quarters" as Grade 2 knowledge with no earlier quarters objective.
- **Which evidence path MIF2 interventions feed** (the Brain or the journey sitting). The Brain
  question itself was decided on 20 December 2026 (section 6.5).
- **The teaching window** (section 6.5): the rest of the South African day and 6 hours. A teacher
  reviews whether these values suit Grades 1-7 (for example a lesson at 21:30 and an answer at
  06:30 the next morning count as the child's own work).
- **`src/learning/next/outcomes.ts`** (behaviour-locked, no app caller) still reads answers
  straight after teaching as the child's own work. Updating it changes its locked output, so it
  needs a founder decision before it is used anywhere.
- **Worked examples and hints.** A hint or worked example makes only the answer it came with
  supported; later questions in the same session can still be independent. Founder question:
  should a worked example count as teaching for the rest of the session, like help does?
- **Daily lessons.** A child who opens a lesson every day before practising never shows "Can do
  it alone" from that practice (section 6.5). A teacher reviews whether the app should then
  suggest practising first and reading the lesson afterwards.
- **Is new wording alone enough for the later independent check?** Standards 1.3 counts wording
  as a different form, so the record allows it. A teacher reviews: "Does the later independent
  check differ from the worked example in more than its numbers and wording?"
- **Difficulty titles** (FR-002, FR-003, FR-005 to FR-008 and the Afrikaans titles): proposed in
  `docs/review/mtl-change-requests/MTL-CR-001-terminology.md`, awaiting the founder as MTL
  decision-maker.

Resolved by the founder on 20 December 2026 and no longer open: principle 2 (understanding and
procedure develop together); principles 11-14; Grade 1 reading and Grade 4 language (presentation
profiles, section 3.5: defaults, not limits); importing the Grade 1-3 PREVIOUS KNOWLEDGE rows
(section 4).

## 10. Understanding where understanding breaks down (MIF2, inactive)

Status: simulation only. The difficulty reader is not connected to any child screen, parent page
or teaching decision. All results below are AI-checked on simulated, AI-written cases. None of it
is teacher-reviewed or evidence from real learners.

### 10.1 What the reader does

For each difficulty in the draft taxonomy (`data/curriculum/difficulties/`), the reader looks at
the child's first, independent answers to the taxonomy's diagnostic questions ("probes"). For
each difficulty it says one of:

- **no conclusion**;
- **possible** (a working hypothesis);
- **likely**;
- **persistent**;
- **resolved**;
- **not supported**.

It also says which rival explanations are not yet ruled out and which question would separate
them next. It never confirms a cause (`confirmed: false` always). It never infers a medical or
psychological condition.

The 10 difficulties and 35 diagnostic questions (34 in use, 1 quarantined) are the **initial implementation**, not
Grades 1-7 coverage (founder, 20 December 2026).

### 10.2 Evidence policy (proposed Wraggies policy, for founder and teacher review)

Proposed after the blinded adjudication (10.4). These are general rules, not fixes for individual
cases. The numbers in them (2 answers, 2 days, 3 days, "at least half", 3 right answers, the tap
weight 2/3) were chosen during development. They are proposals for the founder to approve or
change, not established rules (open question 191).

- Only a first, independent answer counts. A wrong fitting answer straight after teaching still
  counts as evidence for the difficulty. A right one never counts against it and never resolves it
  (MIF1.2).
- One fitting answer is "no conclusion". Fitting answers that weigh 2 (taps count 2/3), on
  different questions, make "possible", even in one sitting.
- "Likely" also needs every rival explanation to be separated; while answers conflict between
  rivals, the stage stays at "possible".
- "Likely" needs fitting answers on 2 different days. One sitting never makes a pattern.
- "Persistent" needs 3 different days.
- A wrong answer that a dependent difficulty predicts equally well is evidence for neither. For
  example, a subtraction swap is not place-value evidence.
- A difficulty that rests on another is a consequence of it, not a rival.
- One fitting answer that never became a working hypothesis is set aside ("not supported") only
  by the bar a pattern needs: right answers to targeted questions on 2 different days, one
  constructed, weighing more than what fitted. Right straight after teaching never counts
  (adjudication 3).
- With no fitting answer at all, 2 right answers to targeted questions, one constructed, give "not
  supported" even in one sitting. This is a lower bar than the one above and is an open question
  (191).
- An established pattern is "resolved" only when the evidence since its last fitting answer is
  good enough in four ways: independence (own first answers only, never straight after
  teaching), quantity and quality (3 right answers to targeted questions, one constructed),
  persistence (more than one day) and diversity (at least 2 different questions, not one
  question with new numbers). Adjudicator 3 would accept 2 answers; we keep 3 because a premature
  "resolved" is the worse error, and the threshold is never lowered to improve a score (founder,
  MIF2 review). Open question for teacher review.
- Contradictory evidence weakens without deleting. A wrong answer on one of the difficulty's own
  questions where it predicts a right answer is something it does not explain (for example the
  wording). While such answers weigh at least half as much as the fitting ones, the stage is
  capped at "possible"; the fitting answers stay counted and visible. Another difficulty's
  questions never contradict it, so two difficulties at once do not cancel each other.
- Answers to questions above the child's grade are not difficulty evidence: they show what has
  not been taught yet. They are counted separately and kept out of the stage.
- A question with an incomplete key, picture or numbers is quarantined: never read, never
  proposed.
- Taps count for 2/3 of a constructed answer.
- Questions above the child's grade are never proposed. Where the taxonomy marks a pattern as
  normal development for the grade, teaching stays provisional.

Open question: do two consecutive days count as "over time"?

### 10.3 Held-out results, recorded permanently

- **Held-out set 1** (23 expected outcomes, written by a separate agent against an earlier
  contract). First and only clean run: **14/23 agree**. This result stands and is not replaced
  by later numbers. After the post-run changes the same set gives 16/23. That is a development
  number, because the set had then informed the design.
- **Held-out set 2** (20 cases, 29 expected outcomes, written blind against the literal
  contract). First and only clean run, before the 10.2 policy:
  - stage 24/29;
  - stillDeveloping 29/29;
  - leads 15/20;
  - whole cases 11/20.

  The author flagged 15 of the 20 cases as places where the literal contract itself may be wrong.

- **Held-out set 3**: see 10.5.
- **Held-out set 4** (the frozen reader): see 10.9.

### 10.4 Blinded adjudication of the disagreements

The adjudicator was a separate maths subject-specialist agent. It saw two conclusions in random
order, X and Y, and did not know which came from the reader. The key was held apart. Set 1 used
the first-run outputs.

|                         | Engine wrong                                    | Expected wrong    | Ambiguous    | Missing capability |
| ----------------------- | ----------------------------------------------- | ----------------- | ------------ | ------------------ |
| Set 1 (9 disagreements) | 4 (H08, H09, H12, H15)                          | 3 (H01, H02, H10) | 1 (H17)      | 1 (H13)            |
| Set 2 (5 rows)          | 3 (K12, K14, K19)                               | 1 (K01 PV)        | 1 (K01 SUB)  | 0                  |
| Set 3 (7 rows)          | 5 (S03 PV, S05 DEC, S06 WP, S07 LANG, S18 MEAS) | 1 (S11 SUB)       | 1 (S06 LANG) | see below          |

Limits of the blinding:

- Question ids differed between the sets ("h", "k").
- The reader's conclusions sometimes listed open rivals.

The adjudicator noticed both and said it did not use them.

Set 3 was adjudicated by a second separate agent (a subject specialist, not the set's author),
blinded the same way. Its five "reader wrong" rows come from three general weaknesses:

1. A lone early fitting answer was never set aside by later targeted right answers (S03, S05).
   Fixed as a general rule (10.2).
2. Resolution needs 3 right answers, S18 had 2. Kept as policy, not tuned to the case (10.2).
3. Language barriers: the taxonomy gives the language difficulty no specific wrong answer, so
   the reader can never collect evidence for it (S06, S07); S06 WP-001 depends on the same
   contrast. This is a **missing capability**: contrast reasoning (wrong on the wordy version,
   right on the low-reading or read-aloud version of the same mathematics). The adjudicator
   itself was unsure (S06 LANG: a read-aloud cannot separate decoding from understanding the
   language of learning and teaching). It is not built yet: a careless rule could wrongly blame
   language, and in South Africa that must never become a judgement of ability. It needs a
   teacher-reviewed design.

S11 also showed a missing capability: "consistent pattern, probably caused by an unresolved
prerequisite" cannot be said in the current stages; the reader says "possible" with the
prerequisite open.

Set 1's adjudicator named five general weaknesses. Four became the 10.2 rules. The fifth, capping a
conclusion where part of the definition was never measured (for example speed), is a missing
capability.

### 10.5 Measures

Metrics follow the founder's list. Positive means "likely" or "persistent", a conclusion that
starts targeted teaching.

- precision and recall of positives;
- false positives;
- appropriate uncertainty: an expected "no conclusion" or "possible" read as open;
- resolution accuracy, and premature "resolved";
- developmental suitability: stillDeveloping, and no question above the grade;
- diagnostic efficiency: answers per case, and open readings that come with a separating question.

Efficiency in questions-to-conclusion needs an adaptive simulation; it is not measured yet.

**Held-out set 3** (24 cases, 34 expected readings, written blind by a separate agent after the
10.2 policy, covering all 10 difficulties, Grades 1-7 and the founder's scenario list). First and
only run, 20 December 2026, recorded permanently:

| Measure                                             | Result                                     |
| --------------------------------------------------- | ------------------------------------------ |
| Exact stage agreement                               | 27/34 (79%)                                |
| Precision of positives                              | 11/12 (92%)                                |
| Recall of positives                                 | 11/12 (92%)                                |
| False positives                                     | 1 ("likely" where "resolved" was expected) |
| Appropriate uncertainty                             | 14/14                                      |
| Resolution accuracy                                 | 1/2, no premature "resolved"               |
| stillDeveloping matches                             | 34/34; no question above the child's grade |
| Answers per case                                    | 4.7                                        |
| "Possible" readings with a separating next question | 1/7 (14%)                                  |

By scenario: two difficulties at once 5/5; contradictory evidence 1/3; language barriers 1/4;
isolated mistakes 4/4; prerequisite weakness 3/4; supported success 2/2; recurring after
teaching 4/4; resolution 2/3; Foundation Phase suitability 5/5.

Weak areas: the reader seldom reaches a conclusion on language barriers, it says "no conclusion"
where clearly correct targeted answers should give "not supported", and it rarely proposes the
question that would separate open rivals. Set 3 is now development data: any later reader
change is scored on it only as a development number.

Development numbers (not held-out results; every later score on a set already examined is a
development result and is labelled so in `data/simulation/difficulty/development/`):

- after the adjudication-3 rule: set 3 29/34; set 2 15/29 (the stored set 1 run there was scored
  with the wrong scorer and is not a result);
- after the set 2 investigation (10.6): set 1 16/23; set 2 14/29; set 3 29/34.

### 10.6 Why set 2 stayed near 15/29 while set 3 rose (investigation)

The gap is mostly not about the reader. Set 2's expected answers were written against the old
literal contract. Its author flagged 15 of its 20 cases as places where that contract itself
may be educationally wrong. Reading the author's own educational notes, the reader seemed to agree
with them in most of those disagreements. That is our reading, not an adjudicated or stored result.
Set 3 was written after the 10.2 policy, so its labels and the reader share the same rules.

Four general weaknesses were real. They were handled as weaknesses, not by tuning to the cases:

1. **Contradictory answers were ignored** (set 2 K06). A wrong answer on a difficulty's own
   control question now weakens it without deleting anything (the contradiction cap, 10.2).
2. **Above-grade answers were counted** (K18). They are now set aside (10.2).
3. **Prerequisite versus dependent attribution** (K02, set 3 S11). This is a missing
   capability (10.10).
4. **Variant versus rival** (K13): `EQ_ADDS_ALL` is modelled as a rival explanation where a
   teacher sees a variant of the same difficulty. This is a taxonomy structure question for
   teacher review.

Set 2 fell from 15 to 14 because `dec-order-built` is Grade 7. K05's Grade 6 child now gets
"no conclusion". This is the correct consequence of the developmental rule, not a regression.

### 10.7 Controlled language comparisons (built, inactive, not validated)

`src/teaching/difficulty/contrast.ts` reads one comparison set: the same mathematics, with the
same numbers and the same operation, shown in several representations:

- numbers only;
- a picture;
- an everyday context;
- written words;
- written words read aloud.

From the pattern of right and wrong first, own answers it suggests which explanation fits:

| Explanation             | What the pattern looks like                                                                        |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| reading comprehension   | numbers right, written words wrong, the same words read aloud right                                |
| mathematical vocabulary | numbers right, written and read-aloud wrong, everyday words right                                  |
| operation selection     | numbers right, a wrong-operation answer in the written form and in the everyday or read-aloud form |
| the mathematics itself  | wrong in the numbers-only form                                                                     |
| no language difference  | numbers and written words both right                                                               |

The picture form is defined but **not yet read** by the code (review finding, 10.12).

Safeguards:

- One set gives at most "possible". "Likely" needs two sets on different days.
- A read-aloud cannot separate decoding from understanding the language of learning and
  teaching. Every reading explanation says so. No conclusion is ever confirmed.
- It never judges ability.
- The code does not check that a set's forms really share the mathematics, or that a picture
  does not give away its answer. Those are requirements on whoever writes a set, under the
  validation standard (10.8). Each set must pass it before use.

It is **not wired into the reader**. No validated comparison sets exist yet, and LANG-001 still has
no probes of its own. Its 8 unit tests check the rules only. They say nothing about accuracy.

### 10.8 Diagnostic question validation standard

`docs/standards/diagnostic-question-validation.md` is the permanent standard every diagnostic
question must pass before it is used. It has five checks:

1. mathematical accuracy;
2. curriculum suitability;
3. developmental appropriateness;
4. bilingual equivalence;
5. diagnostic discrimination.

A question that fails any check, or lacks a required picture or number, is **quarantined**. The
reader never reads it and never proposes it. Corrections this cycle:

- `pv-blocks`: key corrected to "4 rods (and 6 cubes)". The review showed that it still cannot
  show face value, so its right answers wrongly count against PV-001. Quarantining it changes the
  frozen taxonomy, so it is proposed for freeze r2;
- `meas-paper-clips`: quarantined, because the key is not an answer and the question has no
  numbers or picture.

The standard lists the remaining known defects. No question has yet passed all five checks (none
has an Afrikaans version or a curriculum page reference), so the 34 in use are provisional and fit
only for the inactive simulation.

### 10.9 Held-out set 4: the frozen reader (permanent record)

Before set 4 the reader, taxonomy and scoring script were frozen (freeze r1,
`data/simulation/difficulty/freeze-r1.sha256`; checksums verified just before the run).

Set 4 was written by a fresh agent that saw only a policy brief and the taxonomy. It never saw
the reader code, earlier sets or results. It has 24 cases and 34 readings. It was run once, on
20 December 2026, and the result is never replaced.

| Measure                                         | vs literal policy   | vs the author's teacher judgement | Provisional target     |
| ----------------------------------------------- | ------------------- | --------------------------------- | ---------------------- |
| Exact stage                                     | 27/34 (79%)         | 20/34 (59%)                       |                        |
| Precision (likely/persistent)                   | 15/16 (94%)         | 12/16 (75%)                       | at least 95%           |
| Recall                                          | 15/18 (83%)         | 12/16 (75%)                       | at least 85%           |
| False-positive rate                             | 1/16 (6%)           | 4/18 (22%)                        | at most 5%             |
| Appropriate uncertainty                         | 11/14 (79%)         | 7/9 (78%)                         | at least 95%           |
| Coverage: expected definite conclusions reached | 17/20 (85%)         | 18/25 (72%)                       | reported with accuracy |
| Resolution                                      | 1/1, none premature | 1/3, none premature               |                        |
| stillDeveloping; above-grade proposals          | 34/34; 0            | 34/34; 0                          |                        |

**No provisional target is met.** The targets are aspirational internal engineering targets, not
claims of scientifically validated effectiveness (founder, 20 December 2026). Coverage is
reported beside accuracy so the reader cannot look precise by withholding every conclusion.

The literal policy agrees with the author's teacher judgement on only 19 of 34 readings, so the
policy wording is a major limiting factor. It is not the only one. The independent review (10.12)
found that the policy brief the author worked from left out rules the frozen reader applies:

- the tap weight inside "2 answers";
- separating every rival before "likely";
- the conflict cap;
- the no-fitting-answer route to "not supported".

At least 2 of the 7 literal disagreements (T03, T06) come from those unstated rules. The others fall
on the "not supported" route and the subtraction/place-value dependence rule. None is adjudicated
yet. The review also found logic defects in the frozen reader, so set 4 measured a reader with known
bugs. The author's 15 policy ambiguities and 12 taxonomy problems are in
the set file and in open questions 191 and 193.

### 10.10 Implementation complete, diagnosis not validated

**Implemented** (simulation only, inactive):

- the reader and its stages;
- the 10.2 rules;
- the contrast module;
- quarantine;
- the validation standard;
- scorer metrics including coverage and the provisional targets.

**Not validated:**

- no result here comes from a real child or a teacher;
- every case is AI-written;
- agreement with an AI case author is not diagnostic accuracy.

Remaining limitations:

- The evidence policy has unresolved ambiguities. The literal policy and teacher judgement
  disagree on 15 of 34 set 4 readings. Teacher review must settle the policy before further
  reader work can mean anything.
- **Missing capabilities:**
  - prerequisite-caused patterns ("consistent pattern, probably caused by an unresolved
    prerequisite");
  - capping a conclusion where part of a definition, such as speed, was never measured;
  - a route from "possible" to "not supported" when targeted evidence goes against it.
- Language difficulties cannot yet be read at all:
  - there are no validated comparison sets;
  - LANG-001 has no probes;
  - there are no checked Afrikaans versions of the probes;
  - no language field is recorded on an answer.
- Taxonomy gaps:
  - under the literal policy wording SUB-001 could never gather evidence (the reader itself does
    gather it, by treating place value as a rival; the policy must say which is meant);
  - EQ-001 and PV-001 have no Grade 1 questions;
  - OP-001 has no Grade 6 targeted questions;
  - probes are single items, not item families.
- The reader rarely proposes the question that would separate open rivals (set 3: 1/7). Set 4
  showed 5/6, but not on a comparable set.
- The independent review found logic defects in the frozen reader and contrast module (10.12).
  They are recorded, not fixed: fixing them changes the frozen reader, which needs founder
  approval, a new freeze and a fresh set.
- 10 difficulties and 35 questions are an initial implementation, not Grades 1-7 coverage.

The cycle stops here: no further tuning against synthetic cases. The next useful steps, each
needing founder approval: fix the review's logic defects (10.12) as freeze r2; teacher review of
the 10.2 policy and the taxonomy (open questions 191 to 194); then a fresh, independently built
set, written from a brief that states every rule the reader applies.

### 10.12 Independent review of this cycle

A separate assessment-specialist agent reviewed the reader, the contrast module, these documents
and the results (read-only; no files changed). It re-ran set 4 and reproduced every number in
10.9. Its findings and what happened to each are in `docs/review/mif2-review-passes.md`. The
documentation findings were fixed here. The logic defects are recorded there with the exact inputs
that show them, for a founder-approved freeze r2.

### 10.13 Revision r2 and held-out set 5 (founder approval, 20 December 2026)

r2 is a separate, frozen reader (`src/teaching/difficulty/r2/`); r1 and all its records are
unchanged. Its rules are written in full in `docs/standards/difficulty-scoring-policy-r2.md`.

- **Logic faults fixed** at their cause, each with a test (`docs/review/mif2-r2-review-passes.md`).
- **Prerequisite reasoning.** Using the MIF1 skill map, the reader asks whether a difficulty
  comes from the current concept, from a prerequisite, from both, or is undetermined. A
  prerequisite counts as "in place" only after two right answers on two of its own questions
  (one built), all after its last gap answer, and only if it is not itself likely. Two difficulties
  appearing together is never read as one causing the other; "cause established" is always false.
  When the origin is undetermined, the reader proposes the prerequisite question that best
  separates the possibilities.
- **Hierarchy.** Underlying difficulty, manifestation (topic and grade), error pattern (the code
  in an answer), diagnostic question and teaching intervention are separate records. A difficulty
  ID is not repeated per topic or grade. Several difficulties can be read at once.
- **Question integrity.** Live use needs all five validation checks passed by a person; none has,
  so live mode reads nothing. Quarantined, failed and above-grade questions are never read.
  Language contrast sets are checked for mathematical equivalence by code
  (`docs/standards/diagnostic-question-validation.md`).
- **Evaluation.** The set 4 score discrepancy is reconciled (`results/set4-reconciliation.md`);
  the false-positive rate and the false discovery proportion are reported separately. Freeze r2
  came first. Then a fresh agent wrote set 5 from the policy alone, and it was run once:
  47/47 readings matched the written policy. This shows the code follows the policy. It does
  not show the policy is right for children. The efficiency test was invalid by design.
- **Assessment and recommendation:** `docs/review/mif2-r2-architectural-assessment.md`. Synthetic
  optimisation of MIF2 stops here.

### 10.14 Diagnostic knowledge before diagnostic code (founder, 21 December 2026)

MIF2 continues as educational content and validation, not engine work. r2 stays frozen and
inactive; no r3 is built and the diagnostic decision logic is not changed. The founder's
principles, binding on all MIF2 work:

1. **The evidence decides the catalogue.** Each major concept in Grades 1-7 gets its own
   researched and reviewed difficulty catalogue. There is no target number: a concept may have
   three well-established difficulties or fifteen.
2. **Thresholds are provisional safeguards.** "Two fitting answers over two days" is a sensible
   starting rule, not a proven one. It needs evidence that it produces reliable conclusions.
3. **Compliance is not accuracy.** A result such as r2's 47/47 shows the code follows its written
   rules. It does not show the rules diagnose real children well. Reports always say which of the
   two a result shows.
4. **Universal or local.** Each difficulty says whether it is universal or comes from the South
   African curriculum, language or educational context.
5. **English and Afrikaans separately.** Where language may influence reasoning, the two are
   investigated separately. A language difference is never assumed to cause a difficulty.
6. **Complete teaching for every registered difficulty:** a targeted intervention, a genuinely
   different alternative, an independent understanding check, a retention check and a transfer
   check, each with its validation status.
7. **Questions separate explanations.** A diagnostic question must distinguish competing
   explanations, not only confirm the preferred one. One wrong answer never establishes a
   difficulty, and no response is forced into an existing category.
8. **Teachers can disagree.** Review packs let teachers interpret learner work before they see
   our conclusions. A disagreement is evidence and is never resolved automatically in favour of
   the existing rules.
9. **Uncertainty is recorded.** Limitations are written down. AI-reviewed material is never
   represented as teacher-validated.
10. **Knowledge, not complexity.** The next breakthrough comes from knowing more about how children
    learn, not from more complicated code. No new engine version or architectural framework.

Work: teacher review packs (`docs/review/teacher-packs/`), the D1 and D2 catalogues
(`data/curriculum/difficulties/catalogues/`), independent AI review, then D3 and a proposed
consented pilot (inactive). All draft and inactive until validated.

### 10.11 Future requirement (MIF3 and MIF4): does the teaching work for this child?

This is a requirement for later, **not implemented now** (founder, 20 December 2026).

Learners shall evaluate teaching effectiveness per learner and per mathematical skill. For each
intervention it shall record:

- the explanation;
- the representation;
- the prerequisite step;
- the outcome: immediate success, later independent understanding, retention and transfer.

Where an intervention repeatedly produces immediate success but no later independent
understanding, the teaching system shall investigate other causes, as competing explanations:

- another explanation;
- another representation;
- a prerequisite intervention.

It does not simply repeat the same intervention.

It shall never classify children by fixed learning styles. It adapts to:

- observed outcomes;
- the mathematical context;
- developmental suitability.

The MIF1.2 evidence classification already supplies what this needs: immediate recall versus
the child's own later work.
