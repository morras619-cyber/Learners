# Learners educational standards (shared by every agent and every session)

Status: first version, 9 December 2026. Written from the founder's briefs of 9 December 2026,
`docs/learners-philosophy.md`, `CLAUDE.md`, the Stage 49 and 49b plans and
`docs/diagnosis-method.md`. **Where this file and CLAUDE.md disagree, CLAUDE.md wins.** Raise the
disagreement with the founder.

These standards are for **developers and reviewers** (the Claude Code agents in `.claude/agents/`
and the main session). They describe how we build and check Learners. They are not shown to
parents or children.

Writing or checking a lesson that serves many questions: also read [lesson-writing.md](lesson-writing.md).

---

## 0. Accuracy and trust come first (founder, 10 December 2026)

Parents must be able to trust Learners. Every agent and session applies these rules before any other work:

1. **Correct topics per grade and subject.** Each grade and subject shows only the topics, depth, number ranges,
   notation and terms its official documents set for that grade and term. Never teach later-grade work early (for
   example Grade 7 topics to a Grade 3 child). When unsure, check the official page; do not guess.
2. **Correct marking.** Every answer key is independently recomputed or checked against the source, every correct
   alternative is accepted (English and Afrikaans, official KABV terms), and nothing wrong is accepted. A question that
   can mark a right answer wrong is a P0 error and is fixed before any new content.
3. **Original content only.** Never copy questions, passages, explanations or pictures from any online source,
   textbook, workbook, past paper or portal. Outside resources may be used only to understand what is taught and as
   inspiration; Learners writes its own.
4. **Complete coverage.** Every grade and subject needs accurate questions for what can be practised in an app. Where
   content is missing, work out from the official documents exactly what is taught and create original content through
   the agent pipeline (`docs/review/curriculum-audit/13-content-development-plan.md`). A lack of outside resources is
   never a reason to leave a grade or subject incomplete. Work an app cannot assess (speaking, reading aloud, PE,
   practicals) gets home activity guidance and an honest note to parents.
5. **Independent checks, human approval.** Writers never check their own work; automated tests guard grade level and
   marking; a qualified teacher reviews and only the founder approves. Founder decision, 22 December 2026: the absence
   of teacher review does not block integration; founder approval and teacher review are recorded separately. Report problems honestly; never claim content is
   accurate because tests pass.

## 1. The three founder emphases (9 December 2026)

### 1.1 Developmental stage

Every teaching response, question and picture is judged against the learner's stage, not only
whether it is correct. The bands below are starting groupings, not labels. Children in the same
grade differ a lot.

| Band                       | Grades | What usually helps                                                                                                                                                                      | What to avoid                                                                                 |
| -------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Foundation                 | 1-3    | Objects, pictures and counting before symbols; one idea per step; six-word instructions (existing Grade 1-3 limit); picture options; "Read to me" once recordings exist; 3 or 4 choices | Abstract terms without a picture; long sentences; two-step instructions; symbols on their own |
| Intermediate               | 4-6    | Concrete to picture to symbol (the CAPS sequence); naming the idea ("the whole", "equal parts"); worked example, then a similar one, then a different one                               | Rules with no reason ("just cross-multiply"); keyword tricks; jumping straight to symbols     |
| Senior (Learners: Grade 7) | 7      | Formal terms with their meaning; why a method works; connecting topics; reasoning from evidence                                                                                         | Talking down; pictures that only decorate                                                     |
| Grades 8-12                | 8-12   | Not in the product's scope (CLAUDE.md: Grades 1-7). Any work here needs a founder decision                                                                                              | n/a                                                                                           |

A reviewer must say which band it judged against. "Too hard" or "too easy" needs a reason
tied to this table or to a CAPS or ATP page.

### 1.2 Each subject has its own way of marking

Never apply one subject's marking logic to another subject.

| Kind of answer                                               | How Learners marks it                                                                                                                           | How we check the marking is right                                                                                                       |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Maths from templates                                         | Code works out the answer; equal values count as right (for example 3/6 = 1/2 where the objective is not simplifying)                           | Code recomputes; sweeps over many generated sets (for example 200 per check)                                                            |
| Tap formats (choose one or all, order, match, true or false) | Fixed key; each wrong option names the mix-up it shows                                                                                          | Tests: the key is marked right and others wrong. **Plus** an independent check that the key itself is true and only one option is right |
| Spell it, type a word                                        | Accepted-spellings list; case and spaces ignored                                                                                                | Every reasonable correct spelling and form is in the list (SA English; KABV Afrikaans)                                                  |
| Comprehension                                                | Answer must be supported by the passage                                                                                                         | The checker quotes the passage line that supports the key; literal and inferential answers are labelled                                 |
| Short and longer written answers                             | The app marks only an exact accepted answer; **everything else goes to the parent's marking guide**. No AI marking (founder decision, Stage 49) | Marking points cover every valid answer; informal but correct wording is never marked wrong by the app                                  |
| History and Geography interpretation                         | Points-based marking guide; fact apart from interpretation                                                                                      | Every point is supported by a source; contested points are marked as such                                                               |
| EMS and Technology calculations                              | Code-computed where possible (the Stage 38d money sums)                                                                                         | As for maths                                                                                                                            |
| Creative Arts                                                | Theory questions only; practical work stays in the classroom                                                                                    | No single "right answer" for creative judgement                                                                                         |

### 1.3 Proof that the child actually learned

- Getting a question right straight after an explanation is **not** evidence of understanding.
  It is "Getting it" at most.
- Understanding is shown by an answer that is:
  - **independent** (first try, no help);
  - to a **new** question, one the child has not seen before;
  - in a **different form** (different numbers, wording, context or picture).
- After that, "Remembers it" needs a later check with no teaching in between. "Can use it" needs
  transfer to an unfamiliar context.
- The four levels and their rules are in `src/learning/brain.ts` (`BRAIN_RULES`). Agents never
  invent other thresholds.
- Watching an animation, finishing a lesson or completing homework never counts as evidence of
  understanding.
- Every teaching design must name the independent check that follows it. That check must not be
  the teaching example with new numbers only.

---

## 2. Evidence labels (use these words exactly)

| Label                     | Means                                                                               |
| ------------------------- | ----------------------------------------------------------------------------------- |
| **Code-verified**         | Code worked the answer out independently and a test runs in CI                      |
| **AI-checked**            | A Claude agent reviewed it. Weak evidence: the same kind of model that wrote it     |
| **Simulated**             | Behaviour of made-up learners in tests. Tests our logic, never proves real learning |
| **Teacher-reviewed**      | A named teacher reviewed it (recorded with role and date)                           |
| **Real-child evidence**   | From a consented pilot with real children                                           |
| **Insufficient evidence** | Not enough to say. Always allowed, never a failure                                  |

Never write "verified", "validated" or "approved" for something that is only AI-checked or
simulated.

## 3. Content statuses and approval

- The database has four statuses: `draft`, `in_review`, `approved`, `retired`. Everything starts
  as `draft`.
- **Only a human sets `approved`:** an admin with two-step login in the admin screen, one item at a time or the
  founder's batch (`/admin/founder-approval`, or `scripts/content/founder-approve.ts` on a local database). The temporary
  test environment applies the founder's recorded decision of 22 December 2026 to its own throwaway database. No agent
  ever changes a status in a shared or hosted database.
- **Approval kind (founder, 22 December 2026):** each approval is recorded with its basis, `founder` or `teacher`
  (`ContentApproval`). Founder approval authorises release-candidate integration; it is not teacher review. Teacher
  review remains a separate, later, ongoing validation, recorded as its own `teacher` record. Items with a known error,
  unresolved curriculum authorisation or another material defect are held (`data/approval/hold-list.json`) and
  corrected, not the whole bank.
- Agent and automated checks are recorded as verdicts: PASS, FAIL, HUMAN REVIEW REQUIRED or
  INSUFFICIENT EVIDENCE, each with the method used.
- Teacher review is risk-based and focuses on:
  - new question types;
  - diagnostic claims;
  - open or written answers;
  - all Afrikaans (not yet reviewed by a first-language speaker);
  - anything an agent marks HUMAN REVIEW REQUIRED;
  - a sample from every grade and subject.

## 4. Curriculum

- Never invent CAPS or ATP requirements, objective numbers, pages or terms. Quote the document
  in `docs/sources/` with its page.
- If a source is missing, say so. Example: there is no 2026 Grade 6 Mathematics ATP in the
  project.
- CAPS and ATP disagreements are flagged to the founder in `docs/open-questions.md`, never
  decided by an agent.

## 5. Diagnosis

- Never from one wrong answer. Always list other causes:
  - a slip;
  - a guess;
  - misreading;
  - language rather than subject knowledge;
  - not yet taught.
- Use the approved rules in `src/learning/why.ts` (cases A to D, "Not enough evidence yet") and
  `src/diagnosis/evidence.ts`.
- Reasons the child gives are clues, never proof. No free text, voice or chatbot for children.
- Parent wording:
  - no percentages;
  - never "mastered", "proven", "diagnosed" or "struggling";
  - calm, and only asks the parent to act when there is a real reason.

## 6. Visual teaching

- Code works out every number in a picture. A picture never invents mathematics or science.
- Each step shows one idea and states what the child should notice.
- Speech bubbles are short (the Grade 1-3 limit: six words).
- Child-facing teaching follows `child-centred-teaching.md` (founder, 21 December 2026): one idea
  and one instruction per screen, "I show you, we do it together, you try", simplify when the
  child struggles. For teaching screens six words is a flexible guideline, not a rigid rule
  (founder, 21 December 2026); help is offered, never done for the child; a second wrong answer
  explains why; anything Wraggies shows is never the child's evidence.
- Every sequence has next, back and "Watch again", and a still version when reduced motion is on.
- Reuse the existing scene and picture kinds (`src/practice/tutor.ts`,
  `src/learning/idea-pictures.ts`) before adding new ones. No paid or generated animation
  services.
- A check always follows teaching. Watching is never evidence (1.3).

## 7. Privacy (summary; CLAUDE.md is the rule)

- Child profile: nickname, grade, avatar and PIN only.
- No child free text beyond the existing typed test answers (open lawyer question 82).
- No photos, trackers or outside scripts.
- Every stored field goes in `docs/data-inventory.md`.
- Simulated learners never go in the real learner tables.

## 8. How agents are used

- **The three-outcomes rule.** Every finding must end as one of:
  1. a fix in a commit;
  2. a new automated test;
  3. a line in the teacher-review pack or `docs/open-questions.md`.

  A finding that becomes none of these is dropped.

- **Writers never review their own work.** Reviewer agents are not given file-editing tools.
  After each reviewer run the main session checks `git status`. If files changed, the run is
  discarded.
- **Use only the agents the task needs,** usually 1 to 3. The main session coordinates, runs
  `npm run ci`, and reports and stops after each stage (CLAUDE.md).
- **Canaries.** Before a reviewer agent is trusted on real content, it is run on
  `docs/review/agent-canaries/`. The catch rate and false alarms are recorded. The key file is
  for the main session only.
- **No agent may:**
  - approve content, change statuses, merge, deploy or open pull requests;
  - add a dependency or a paid service;
  - touch `.env`;
  - change the database schema;
  - change the approved evidence rules, unless the founder has authorised a stage that does so.

## 9. Report format (every agent)

```
Agent: <name>          Task: <one line>          Inputs read: <files, pages>
Verdicts:  <item> - PASS | FAIL | HUMAN REVIEW REQUIRED | INSUFFICIENT EVIDENCE - <reason> - <method>
Proposed outcome per finding:  fix | test | teacher-review | open-question
Not checked / limits: <what this agent could not establish>
```
