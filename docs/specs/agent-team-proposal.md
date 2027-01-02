# Specialist agents and product audit: proposal (for the founder's review)

Status: **proposal only, nothing built.** No agent files, settings or application code have been
created or changed. Written 9 December 2026 on branch `claude/hopeful-planck-40qwru`, after
reading the repository at commit `10939b8`. Stage 49b-3 revision 2 is still waiting for your
review, and 49b-4 is still not authorised. This proposal does not change either of those.

How to read the statuses in this document:

- **Confirmed**: I read the code and a test covers it, and the last full CI run passed (commit
  `a6aa51f`: 2,936 unit and database tests, 65 browser tests).
- **Partial**: some of it exists.
- **Missing**: I searched and found nothing.
- **Not checked**: I could not check it from the repository (for example the hosted database).

I did not run the app for this audit. Code existing is not proof that it works, so I only call
something Confirmed when a test covers it.

---

## Part 1. My main recommendation, and where I disagree with the brief

**Do not create 16 agents.** You were right to worry that they would produce reports instead of
improvements. In Claude Code, an agent is a text file of instructions that runs only when I
call it. It checks nothing on its own, and it cannot remember what it found last time unless
that is written into the repository.

What actually protects the product, every single time, is an **automated check that runs in CI**
(`npm run ci`). The project already has about 2,900 such checks, for example "every question
file marks its key right and a wrong answer wrong".

So the proposal has three parts:

1. **8 agents, not 16.** Several of the 16 roles are the same job with different names. Some are
   jobs the main Claude session already does on every stage (architect, QA, coordinator). One
   (Homework Helper) has no product to work on yet.
2. **A rule that every agent finding must end up as one of three things:** a fix in a commit, a
   new automated test, or a named item in the teacher-review list. A finding that becomes none of
   these is dropped. This is the rule that stops "reports that improve nothing".
3. **Each agent is tested before it is trusted.** We plant known mistakes (a wrong answer key, a
   wrong CAPS page, an ambiguous question, a wrong picture) and count how many the agent catches.
   That number is the agent's measurable quality. An agent that misses planted mistakes is not
   used until its instructions are fixed.

**Other places where I disagree with the brief, or where it conflicts with decisions you have
already made.** Each one needs your decision.

| #   | Brief says                                                                               | Conflict or problem                                                                                                                                                                                                                                                                                                                                    | My recommendation                                                                                                                                                                                         |
| --- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A   | Homework Helper with photographs, OCR and handwriting recognition                        | Your Stage 49 decision is "No AI marking". Children's homework photos can show names, school names and handwriting, which conflicts with the CLAUDE.md child-data rule (nickname, grade, avatar and PIN only). Reading handwritten maths reliably without paid AI services is not realistic today. This needs a lawyer (POPIA) and a decision on cost. | No agent and no build now. Later, one short decision paper: typed-in questions first (no photos), using the existing question checkers. Photos only after a lawyer review and your approval of the costs. |
| B   | Six content statuses (DRAFT, AUTOMATED_CHECKED, REVIEW_REQUIRED, EDUCATOR_REVIEWED, ...) | The database already has four: `draft`, `in_review`, `approved`, `retired`. Changing them is a migration that touches 8,000+ questions and every screen that filters by status.                                                                                                                                                                        | Keep the four statuses. Record the automated and agent checks in a separate **verification log** (Part 4). Only a human, in the admin screen, can set `approved`. This is already how it works.           |
| C   | An "Educational Director" agent that coordinates the others                              | It would duplicate what the main session already does under CLAUDE.md (plan, delegate, run CI, report, stop). Coordinators that call coordinators cost more and make it harder to see who decided what.                                                                                                                                                | The main session stays the coordinator. Its rules go into CLAUDE.md (Part 2, file 10).                                                                                                                    |
| D   | An independent auditor that "must not reuse the generator's assumptions"                 | An agent is the same AI model with different instructions. Its agreement is weak evidence, and the brief itself says AI consensus is not proof.                                                                                                                                                                                                        | Independence comes from (1) **code that recomputes the answer**, (2) the reviewer being unable to edit the work, and (3) teachers. The auditor agent is the third line of checking, not the first.        |
| E   | Generate large amounts of new content                                                    | 8,134 hand-written questions and the maths templates already exist. **None** are teacher-approved. More content adds risk, not value.                                                                                                                                                                                                                  | Check before creating. The first content work is auditing what exists, starting with Grade 6.                                                                                                             |
| F   | Pilot Grade 6 English comprehension second                                               | Agreed, but only after the fractions pilot shows the method works with a teacher.                                                                                                                                                                                                                                                                      | Keep your order (Part 5).                                                                                                                                                                                 |

---

## Part 2. The exact configuration (what I propose to create, nothing yet created)

**What exists today:** no project `.claude/` folder, so no project agents, skills, hooks or
settings. The rules live in `CLAUDE.md` (with `AGENTS.md`, which `next dev` writes) and
`docs/learners-philosophy.md`. There is nothing to overwrite or duplicate.

**How agents work here** (from the current Claude Code documentation):

- Each agent is a file `.claude/agents/<name>.md`. It has a name, a description saying when to
  use it, an allowed-tools list, and instructions.
- Agents run only when I call them by name, or when a task matches the description.
- The files are committed, so every future session uses the same agents.

### Files to create or change

| #   | File                                           | Kind         | Purpose                                                                                                                                                     |
| --- | ---------------------------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `.claude/agents/curriculum-checker.md`         | Reviewer     | Roles 2 and 3: is the CAPS/ATP reference real, quoted and on the right page; coverage gaps                                                                  |
| 2   | `.claude/agents/question-writer.md`            | Writer       | Role 6: drafts questions into the existing JSON formats; never sets a status                                                                                |
| 3   | `.claude/agents/teaching-designer.md`          | Writer       | Roles 4 and 16 (and the reading-load part of 9): explanations A and B, picture scenes, speech bubbles, in the existing teaching-content and picture formats |
| 4   | `.claude/agents/content-auditor.md`            | Reviewer     | Roles 5 and 7: answer, explanation, picture and ambiguity check; returns PASS / FAIL / HUMAN REVIEW REQUIRED / INSUFFICIENT EVIDENCE                        |
| 5   | `.claude/agents/diagnosis-reviewer.md`         | Reviewer     | Role 8: checks changes to the evidence rules and wrong-answer predictions against the approved 49b-2 rules                                                  |
| 6   | `.claude/agents/language-reviewer.md`          | Reviewer     | Role 9: English and Afrikaans wording, KABV terms, reading level, child-facing word counts                                                                  |
| 7   | `.claude/agents/experience-reviewer.md`        | Reviewer     | Roles 11 and 14: child and parent screens, using browser screenshots on a phone-sized screen; parent wording against the evidence                           |
| 8   | `.claude/agents/privacy-reviewer.md`           | Reviewer     | Role 15: every schema change, new field, upload, log or outside service, checked against CLAUDE.md, POPIA rules and `docs/data-inventory.md`                |
| 9   | `docs/standards/educational-standards.md`      | Shared rules | The Educational Standards Manual (outline in Part 6). Every agent file points to it, so the rules live in one place                                         |
| 10  | `CLAUDE.md` (add one short section)            | Shared rules | "Using agents": which agent for which task, writers never review their own work, the three-outcomes rule, at most 3 agents per task                         |
| 11  | `docs/review/agent-canaries/`                  | Test data    | The planted-mistake sets used to measure each reviewer (Part 3)                                                                                             |
| 12  | `docs/review/verification-log.json` and a test | Record       | Which item was checked, by what method (code, agent, teacher), with what verdict and when (Part 4). A test keeps it valid                                   |

Roles that get **no agent file**, and why:

- **1 Director, 12 Architect, 13 QA:** the main session already does these on every stage, under
  CLAUDE.md. The built-in `/code-review` and `/security-review` skills cover the review side.
- **10 Homework Helper:** there is no feature to work on, and decision A is needed first.

### Permissions (how independence is enforced, not just promised)

- **Reviewers** (files 1 and 4 to 8) may read, search and run checks. They are **not** given the
  file-editing tools.
  - Caveat from the documentation: an agent that can run commands could still change files
    through them.
  - So after every reviewer run I check that the working tree is unchanged (`git status`). If it
    changed, the run is thrown away.
  - Reviewers get no tool for calling other agents.
- **Writers** (files 2 and 3) may edit only draft content files (`data/questions`,
  `data/diagnostics`). Their instructions forbid status changes, schema changes and changes to the
  evidence rules. Every writer change goes through `npm run ci`, a reviewer agent, and your
  review of the diff.
- **No agent** may approve content, merge, deploy, open pull requests, add paid services or
  touch `.env`.

### What each agent must produce (its measurable output)

| Agent               | Done means                                                                                                                                                | Measured by                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| curriculum-checker  | Every flagged reference is fixed in the data, or added to `docs/open-questions.md` as a CAPS/ATP disagreement for you                                     | Planted wrong page references caught; objectives with a verified page reference |
| question-writer     | Draft questions that pass every existing import and format test, each with an accepted-answers list and the mix-up each wrong option represents           | CI passes; content-auditor FAIL rate on its output                              |
| teaching-designer   | Teaching content and pictures in the existing formats (`idea-content.ts`, `idea-pictures.ts`), passing the content tests; pictures rendered and looked at | CI passes; auditor FAIL rate; later, child results after teaching (pilot)       |
| content-auditor     | One verdict per item, each with the method used; every FAIL becomes a fix or a test; every HUMAN REVIEW becomes a line in the teacher review pack         | Planted-error catch rate; real defects found per 100 items                      |
| diagnosis-reviewer  | Every claim the rules make ("this wrong answer suggests X") has a test showing the claim and what else could cause it                                     | Validation cases 14 to 24 pass as automated tests                               |
| language-reviewer   | Wording fixes as commits; Afrikaans items marked "needs a first-language reviewer" (AI review is never treated as approval)                               | Planted language errors caught; child-screen word-count checks                  |
| experience-reviewer | Each finding is a screenshot plus a specific fix, or a new browser test                                                                                   | Fixed findings; browser tests added                                             |
| privacy-reviewer    | No schema change merges without updating the data inventory; every finding is fixed or put to the lawyer list                                             | Data-inventory test stays green; open lawyer questions listed                   |

---

## Part 3. How agent outputs are verified

1. **Canary sets** (`docs/review/agent-canaries/`) are small files of items with planted mistakes.
   The answers are kept in a separate file that the agent is not shown. Examples:
   - a wrong answer key;
   - a correct answer with a wrong explanation;
   - a question with two defensible answers;
   - a wrong CAPS page;
   - a fraction picture with the wrong number of parts;
   - an Afrikaans word that is not the KABV term;
   - a parent sentence that claims more than the evidence.

   Before an agent is used on real content, we record how many planted mistakes it catches. These
   cover validation cases 11, 12, 13, 22 and 23 in your brief. I will report the real number,
   whatever it is, and propose no target until we have it.

2. **Code checks come first.** An answer is "verified" only by code that works it out again
   (maths templates and idea checks already do this), or by a teacher. The auditor's PASS
   alone is recorded as "AI-checked", never as "verified" or "approved".
3. **You see every change as a diff.** Nothing reaches children without a human setting
   `approved` in the admin screen.

---

## Part 4. How the new work fits what is already built

### 4.1 The Learning Brain (reuse, do not replace)

| Piece                                                        | Where                                   | Status                                                                                                                                         |
| ------------------------------------------------------------ | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Activity, evidence and understanding kept apart              | `src/learning/brain.ts` (523 lines)     | Confirmed. Works for any subject; every rule number is dated in `BRAIN_RULES`                                                                  |
| Four levels                                                  | `brain.ts`                              | Confirmed. Already the brief's four stages: getting it, can do it alone, remembers it, can use it. "Can use it" needs transfer questions (49f) |
| Independent vs helped answers                                | `src/learning/independence.ts`          | Confirmed                                                                                                                                      |
| Help, then try again (every subject)                         | `src/practice/help.ts`, Stage 49a       | Confirmed, approved                                                                                                                            |
| Fractions check-up and mix-up detection                      | `src/diagnosis/` (Stage 22)             | Confirmed. Earlier flagged issues are still open (simplest-form-only marking, "Struggles" wording)                                             |
| Why it may be hard (cases A to D, "Not enough evidence yet") | `src/learning/why.ts`, `why-wording.ts` | Confirmed, rules approved (49b-2); wording waiting for review                                                                                  |
| Idea checks with code-computed answers                       | `src/learning/idea-checks.ts`           | Confirmed (sweep: 200/200 per idea)                                                                                                            |
| Teaching record                                              | `src/learning/teaching-record.ts`       | Confirmed (rules); not yet connected to child screens (49b-4)                                                                                  |
| Retention check                                              | `brain.ts` and `diagnosis/evidence.ts`  | Partial: the rule exists; the weekly rhythm that schedules it is 49g                                                                           |

The brief's "required decision process" (sections 7.1 to 7.12) is the 49b-4 to 49h plan you
have already approved in outline. **Nothing needs replacing.** The agents help _fill_ it:
teaching-designer writes content, diagnosis-reviewer checks the rules, content-auditor checks
both.

### 4.2 Visual teaching (extend the existing picture system, do not add a second engine)

What exists:

- **The tutor** (`src/practice/tutor.ts` and `Tutor.tsx`) teaches step by step with pictures,
  with code-computed numbers. Each step is one of these scenes:
  - lines of coloured numbers;
  - number-line jumps;
  - ruler;
  - dots;
  - groups;
  - place-value chart;
  - area model;
  - bar;
  - question pictures;
  - one moving animation.
  - Controls: big next and back buttons and "Watch again". It is not spoken. Confirmed.
- **The 49b idea pictures** (`src/learning/idea-pictures.ts`), checked by Zod: strips, number
  line, pizzas, groups, marbles, bar, hundred grid, frame. Confirmed. They are drawn as images
  for the teacher review, and children do not see them yet.
- **Moving animations:** there is only one, equivalent fractions (`EquivalentAnim.tsx`).
- **Reduced motion** is respected through the CSS media rule (`globals.css`). Partial: there is no
  test for it.
- **Audio:** "Read to me" exists but stays hidden until recordings are made. There are no
  recordings yet.

Gaps against the brief:

1. **Two picture vocabularies.** The tutor scenes and the idea pictures overlap (bar, groups,
   number line). If they are not joined, every new picture will be built twice.
2. **Only one moving animation.** The brief's actions (split, highlight, combine, move, reveal,
   label) do not exist as reusable steps.
3. **No picture-truth test.** No test checks that a picture's labels and parts match the
   mathematics in the explanation (validation case 22).

Proposal:

- Add the brief's actions as **step changes on the existing scene kinds**, for example
  "highlight part 2" or "split each part into 3". Code works out every number.
- Write one picture-truth test that recomputes the numbers from each picture's data.
- Join the two vocabularies only when 49b-4 needs a picture on a child's screen, and as part of
  that stage.
- No paid animation services, and no AI-generated animations.

### 4.3 Question verification (what exists, what is missing)

| Check                                                                                         | Status                                                                                                         |
| --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Maths answers computed by code from templates                                                 | Confirmed                                                                                                      |
| Every hand-written question marks its key right and a wrong answer wrong                      | Confirmed (`src/questions/formats.test.ts`)                                                                    |
| Duplicate ids, unexplained mix-ups, unknown fields refused at import                          | Confirmed                                                                                                      |
| Life Skills and Life Orientation never ask about the child                                    | Confirmed (a test checks every file)                                                                           |
| Equivalent answers accepted (for example unsimplified fractions)                              | Partial: yes in the 49b idea checks; no in the live Stage 22 check-up (flagged to you earlier)                 |
| An **independent** re-check that the key is actually correct (not just internally consistent) | **Missing** for hand-written questions. The tests prove the marking matches the key, not that the key is right |
| Teacher approval through the admin screen, recording who approved and when                    | Confirmed (`reviewedById`, `reviewedAt`)                                                                       |
| Items teacher-approved                                                                        | **None** in the data files. I cannot see the hosted database                                                   |
| Verification history (which method checked what)                                              | **Missing** (Part 2, file 12)                                                                                  |
| Review sheets and Word packs for teachers                                                     | Confirmed (`npm run review:*`)                                                                                 |

The missing independent re-check is where the content-auditor agent earns its place. Its target
is hand-written questions, where no code can recompute the answer.

---

## Part 5. Implementation sequence

### What to do first (in order; each is a stage with a report and a stop)

0. **You review two things:** 49b-3 revision 2 (already waiting) and this proposal.
1. **Agent setup** (small, no application code):
   - files 1 to 12 in Part 2;
   - the canary sets;
   - one run of each reviewer on its canaries, reporting the real catch rates.

   You decide which agents are good enough to use.

2. **The fractions validation cases as automated tests:** brief cases 14 to 21 and 24, and
   case 16 (a parent report from too little evidence).
   - Many are already covered by `why.test.ts`, `brain.test.ts` and `diagnosis/acceptance.test.ts`.
   - I will list which cases are covered, then add the missing ones.

   This turns "the Learning Brain works" into something CI checks.

3. **49b-4, if you authorise it.** It would use teaching-designer, then content-auditor,
   diagnosis-reviewer and language-reviewer, and you. It includes the phone test of the number
   lines already recorded as an acceptance criterion.
4. **Audit the existing Grade 6 content with content-auditor**, batch by batch, Mathematics first.
   - Measured: items checked, real defects found and fixed, items queued for a teacher.
   - This gives the first honest baseline for question quality.
5. **Coverage baseline:** extend the existing `src/questions/coverage.ts` into a generated matrix
   per grade and subject, using the brief's statuses where the data supports them.
6. **Grade 6 English comprehension pilot** (your second pilot).
7. **Then 49e to 49h** as already planned:
   - tricky ones;
   - transfer and "Can use it";
   - weekly rhythm and the parent weekly report;
   - pilot.
8. **Homework Helper decision paper**, after decision A.

### What can be reused as it is

- The Learning Brain, evidence rules and four levels.
- The help ladder.
- Code-computed maths templates and the tutor.
- The idea checks and separation sweep.
- The question formats and marking plans.
- The review-sheet and Word generators.
- The admin approval screen.
- Missions, study plans and readiness.
- The parent dashboard and the "What Learners knows" page.
- The data export and delete, consent and audit log.
- The family-scope security tests.

### What should not be touched (without a separate decision from you)

- Login, sessions, consent, export and delete, and family scoping of every query.
- The approved 49b-2 evidence rules and the approved Stage 48a and 49a work.
- The four content statuses and the rule that only a human approves.
- Curriculum imports and ATP page numbers (wording is never changed by an import).
- XP, stickers and rewards (cosmetic only).
- The live Stage 22 check-up. Its open issues wait for your decision.
- The database schema. No migrations in the agent setup.

---

## Part 6. The 20 audit items: status and evidence (short form)

| #   | Item                         | Status                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Architecture                 | Next.js App Router, TypeScript, PostgreSQL through Prisma (54 tables), Zod, Vitest (70 test files), Playwright (28 browser test files), GitHub Actions CI. Code is in `src/`: `learning`, `diagnosis`, `practice`, `questions`, `curriculum`, `dashboard`, `missions`, `exams`, `notifications`. Confirmed                                                                                                                                                                                   |
| 2   | Features                     | Built stages 0 to 49b are listed in README "Build stages". Confirmed by tests. The world map (Stage 42) is waiting for approval                                                                                                                                                                                                                                                                                                                                                              |
| 3   | Grades and subjects          | Grades 1 to 7, every subject on the DBE plans. 8,134 hand-written questions (Afrikaans 2,912, English 2,077, Life Skills 771, Natural Sciences and Technology 1,117, Social Sciences 805, others) plus maths templates for every maths objective. **All drafts.** Afrikaans throughout is not approved by a first-language speaker                                                                                                                                                           |
| 4   | CAPS and ATP sources         | 90 DBE documents in `docs/sources/` (CAPS 2011, KABV 2011, ATPs 2021, 2023/24 and 2026). There is no 2026 Grade 6 Mathematics ATP in the project. Confirmed                                                                                                                                                                                                                                                                                                                                  |
| 5   | Learning Brain               | Part 4.1. Strong foundations; teaching connected to the child is not built yet                                                                                                                                                                                                                                                                                                                                                                                                               |
| 6   | Question bank                | Large, all drafts, none teacher-approved                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 7   | Question verification        | Part 4.3. Marking consistency is checked; whether the key itself is correct is not checked independently                                                                                                                                                                                                                                                                                                                                                                                     |
| 8   | Teaching and explanations    | The tutor (maths); "why" lines on tap questions; the Stage 24 fractions lessons with "learn it another way"; 49b teaching content (draft, hidden). Educational quality is **not checked** by any teacher                                                                                                                                                                                                                                                                                     |
| 9   | Assessment and mastery       | Four levels, independent evidence, "never from one session", retention rule: Confirmed. Transfer ("Can use it"): Missing (49f)                                                                                                                                                                                                                                                                                                                                                               |
| 10  | Visual teaching              | Part 4.2. Good base, one animation, no picture-truth test, no audio yet                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 11  | Parent dashboard             | Confirmed: per-child overview, gentle labels (no percentages), check-up report over time, "What Learners knows", missions, tests, readiness, notifications, export and delete. Missing: the weekly report (49g). **Partial:** a single page that answers "what is Learners doing next and do I need to do anything" (spread across pages today)                                                                                                                                              |
| 12  | Homework Helper              | **Missing entirely.** No camera, upload or OCR code. Blocked by decision A                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 13  | Child interface and UX       | Confirmed: large buttons, one-tap formats, picture options for Grades 1 to 3, animal buddy, missions, accessibility browser tests. Not checked: real children using it                                                                                                                                                                                                                                                                                                                       |
| 14  | Privacy and child safety     | Confirmed: data inventory, consent records, audit log, export and delete, family-scope tests, no trackers or outside fonts. Open with the lawyer: typed answers kept (question 82), the 27 sensitive objectives waiting for you. Not checked: hosting in South Africa (no real families yet)                                                                                                                                                                                                 |
| 15  | Testing                      | Confirmed: about 2,900 unit and database tests and 65 browser tests passing. A gap: tests prove the software behaves as designed, not that children learn                                                                                                                                                                                                                                                                                                                                    |
| 16  | Agent configuration          | Part 2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 17  | Educational Standards Manual | To write in step 1, mostly by gathering rules that already exist in CLAUDE.md, the 49 and 49b specs, the philosophy and the diagnosis method. Sections: curriculum traceability; content statuses and who approves; marking by subject (maths: code-computed and equivalent answers; languages: accepted-answer lists and the parent marking guide; factual subjects: source-backed); evidence and diagnosis rules; parent wording; visual teaching rules (below); risk-based teacher review |
| 18  | Approval workflow            | Draft, then CI checks, then the reviewer agents (logged as "AI-checked"), then the teacher review pack, then a human sets `approved` in admin. Teacher review is aimed at new question types, diagnostic claims, open answers, Afrikaans, anything an agent marks HUMAN REVIEW, and a sample from each grade and subject                                                                                                                                                                     |
| 19  | Visual teaching standards    | Code computes every number shown. Each picture states what the child should notice. One idea per step. Short speech bubbles (word limit per grade band). Next, back and "Watch again" on every sequence. A still version when reduced motion is on. Watching is never evidence: a check always follows. The picture-truth test is required                                                                                                                                                   |
| 20  | Roadmap                      | Part 5                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

---

## Part 7. Decisions for you

1. Approve **8 agents instead of 16**, with the mapping in Part 2? Or tell me which roles you
   want as separate agents anyway.
2. **Homework Helper:** park it until a decision paper (typed questions first, photos only after
   a lawyer review and a cost decision)?
3. **Statuses:** keep the four database statuses and add a verification log, instead of six new
   statuses?
4. **Order:** agent setup, then the fractions validation tests, then 49b-4 (if you authorise it)?
   Or 49b-4 first?
