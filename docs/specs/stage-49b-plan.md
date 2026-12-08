# Stage 49b: understanding WHY a child gets fractions wrong, and teaching the idea

Status: **detailed implementation plan, waiting for the founder's review. Nothing in this plan
is built.** (Already built and passing: the 49b foundations, section 1.)

Scope: **Grade 6 fractions only** (founder, 8 December 2026). No other grades or subjects. Other
subjects keep today's help.

> **The founder's position:** Learners must become good at understanding why a child is
> getting something wrong, not just recording that the answer was wrong. That is the
> capability worth proving before we expand the product.

**The standard for this example (founder):** the child gets clear, understandable teaching;
Learners captures useful evidence about the child's reasoning; it tells supported progress
apart from independent understanding; its diagnosis is cautious and explainable; it knows when
there is not enough evidence; and it can show whether the child improves later. Teacher review
comes before any real-world educational claim or a pilot with children.

---

## 1. Where we start (already built)

- **The one rule** for independent or supported answers (`src/learning/independence.ts`).
- **The Learning Brain foundations** (`src/learning/brain.ts`): per skill, what the child
  **did**, what the answers **show** (independent apart from supported; questions the child
  has seen before don't count), and what we can **say** (provisional level, what is missing,
  how sure, slips apart from a pattern, a later check, the next step). Parent page "What
  Learners knows". The "Never gave up" sticker.
- **Fractions content:** 6 Grade 6 skills plus 4 earlier-grade skills with "needs first"
  links; 18 named mix-ups, each with a parent explanation; 60 question kinds in four groups
  (idea, calculation, word problem, mix-up check); 40 picture lessons (10 skills, two
  explanations each, English and Afrikaans) using fraction strips, hundred grids and dot
  pictures.
- **Today's help (49a)** after a wrong answer: a hint (the mix-up sentence, or the question's
  own hint), the same question again, then the worked answer and a similar question. **The
  founder tested this and it did not teach the idea.** It is replaced for fractions by
  sections 5 and 6.

## 2. What must change, in one picture

Today: _wrong answer -> a sentence about the method -> try again._

Planned: _wrong answer -> (sometimes) "How did you work that out?" -> a short question that
tests the likely missing idea -> if the idea is missing, teach the idea with pictures -> check
the idea -> back to the original question -> check again on another day with a new question._

If the first explanation does not work, the second one is **different** (another picture, other
words), never the same sentence again.

## 3. The learning-evidence model (updated)

### 3.1 Four things the Learning Brain knows about a child, per skill

| Layer                          | What it holds                                                                        | Counts towards levels? |
| ------------------------------ | ------------------------------------------------------------------------------------ | ---------------------- |
| **What the child does**        | answers, tries, help asked for, explanations seen, lessons and sessions (activity)   | no                     |
| **How the child thinks** (new) | the reasons the child chose, idea-check results, repeated answer patterns            | no (clues only)        |
| **What the child understands** | independent evidence, and the conclusions from it: level, and **why it may be hard** | yes (independent only) |
| **What the child needs next**  | the next explanation, check or practice, with the reason                             | no                     |

Evidence and conclusions stay apart: every conclusion shows the evidence it came from.

### 3.2 "Ideas": the understanding behind the method

Teaching is organised by **idea**, not by mix-up. Each of the 18 mix-ups points to one idea, so
one good explanation serves several mistakes. Draft list (for the teacher to check):

| Idea                                                                 | Mix-ups it explains                                                        |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **I1 What the top and bottom numbers mean** (equal parts of a whole) | adds tops and bottoms; bigger bottom number = bigger fraction; upside down |
| **I2 Same amount, different pieces** (equivalent fractions)          | adds the same number to top and bottom; changes only one number            |
| **I3 Only same-size pieces can be added or taken away**              | no common bottom number                                                    |
| **I4 A mixed number is wholes and parts**                            | drops the whole; converting wrongly; takes away backwards                  |
| **I5 A fraction of an amount** (share equally, then take some)       | only divides; multiplies by the bottom; swaps the numbers                  |
| **I6 Per cent means out of 100**                                     | per cent from the digits; per cent as a plain number                       |
| **I7 A part of the whole, not part to part**                         | part to part                                                               |
| **I8 What the story asks** (word problems)                           | stops after the first step; answers a different question; wrong operation  |

### 3.3 Why it may be hard: the four cases the founder asked for

Worked out per skill from **independent** evidence (plus idea checks), never from one answer
or one day. Each is a **possibility** with "how sure", the evidence in one sentence, and what
Learners does next. If none applies: "Not enough evidence yet to say why."

| Case                                                   | Rule (first guesses, to calibrate)                                                                                                                   | Next                                                     |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| **A. Understands the idea, made a calculation slip**   | wrong answers that match no mix-up, while the idea checks for that skill are right (2+ right on 2 days)                                              | worked step and practise; no reteaching                  |
| **B. The meaning of the numbers is not there yet**     | a mix-up of idea I1 or I7 is "likely" (existing rule: 2+ times, 2+ kinds of question, 2+ days), **or** 2 idea checks for I1 wrong on 2 days          | teach I1 with pictures; earlier skill if that also fails |
| **C. Can do the steps, doesn't yet see why they work** | independent calculation answers mostly right (4+, 3 in 4 right) **and** idea or idea-check answers mostly wrong (3+, under half right), over 2+ days | teach the idea behind the step; check the idea later     |
| **D. Guessing or unsure**                              | in recent independent answers, 3+ "not sure yet" or "I guessed" over 2 days, **or** wrong taps spread over 3+ different mix-ups with none repeating  | start simpler (the earlier skill), with pictures         |

A reason the child gives can **start** a case being checked; it can never **confirm** one.

### 3.4 Independent, supported and delayed evidence (the rules)

| What happened                                                        | Kind                     | Counts for levels / cases?                                         |
| -------------------------------------------------------------------- | ------------------------ | ------------------------------------------------------------------ |
| First try, no help, new question ("practise on my own", re-checks)   | independent              | yes                                                                |
| The child's reason ("I added the tops and bottoms")                  | **said** (a clue)        | **never**; only decides which check to give                        |
| Idea check **before** any teaching, in "practise on my own"          | independent              | yes (counts as an idea answer)                                     |
| Idea check in "practise with hints", or **after** teaching           | supported                | no (shows learning)                                                |
| Retry of the original question after teaching                        | supported                | no                                                                 |
| A later idea check or question on **another day**, no teaching since | independent, **delayed** | yes; needed for "remembers it" and for a case to be "grown out of" |

- The one rule in `independence.ts` stays the single place; "said" is added as a new kind that
  is never independent.
- **Delayed verification:** after teaching an idea, the next "practise on my own" (from the
  next day) and the next "show what you learnt" each include **one idea check** for that idea,
  on a question the child has not seen. "Remembers it" still needs the 6-day check (built).
- **Improvement is only claimed** when delayed independent answers show it (the built rule).

## 4. Reasoning Capture

### 4.1 What the child sees

> **How did you work that out?**
> It's fine if it wasn't right. It helps me explain it better.
>
> - I added the top numbers and the bottom numbers.
> - I thought the bottom number had to stay the same.
> - I counted the pieces I could see.
> - I guessed.
> - I worked it out another way.
>
> [Skip]

- **Tap choices only.** 3-5 choices, written for the question kind: one per mix-up that kind
  of question can show, plus "I guessed" and "I worked it out another way". Large buttons
  (48px+), "Read to me" available, English and Afrikaans.
- **Skip is always there.** A skip is recorded (so the question is not asked again soon) and
  never costs anything.
- **No right/wrong judgement in the wording**, no "wrong" in red on this screen, no score.
- No typing, no voice recording, no chatbot (CLAUDE.md: no free text from children; voice
  would need the lawyer).

### 4.2 When it is asked (selective)

Only in **"practise with hints" and "practise on my own"**, after a wrong first try, when **one**
of these holds:

1. the answer fits **two different mix-ups** (Learners cannot tell which);
2. it fits **no known mix-up** (unexpected);
3. the **same mix-up the second time** on this skill;
4. it **looks like a guess** (much faster than the child's usual time on this kind of question);
5. a mix-up **not asked about** on this skill in the last 14 days.

**Never:** more than **2 times per session**, twice in a row, after "I'm not sure yet", in
check-ups or "show what you learnt" (they find out without teaching, and asking only after
wrong answers would reveal the mark), or about the same idea twice in 3 days.

### 4.3 What the reason does

It chooses **which idea to check** (section 5). If the reason and the answer point to different
ideas, the **answer's** idea is checked first (it is the stronger evidence). "Another way":
Learners gives a similar question to see whether the same answer comes back. "I guessed":
the simpler starting question (section 5, route D).

## 5. The diagnostic flow (after a wrong first try in practice)

```
wrong first try
  ├─ ask "How did you work that out?"  (only if section 4.2 allows; can be skipped)
  ├─ pick the likely idea: the answer's mix-up(s) + the reason + this child's history
  └─ ONE idea check: a short question (usually with a picture), no help before it,
     designed so that the suspected mix-up gives its OWN wrong answer
        ├─ right  -> the idea seems fine: likely a slip (case A). Show the worked step
        │            for the original question, then retry it.
        └─ wrong  -> the idea may be missing: TEACH THE IDEA (section 6)
```

- **Guessing or unsure** (route D): instead of an idea check, a **simpler starting question**
  from the earlier skill, with a picture. Right: step back up to the original with a picture
  explanation. Wrong: note it; the earlier skill is checked properly in the next session
  (the existing "needs first" rule decides, never one answer).
- **No known idea** (an unexpected answer, reason "another way"): a similar question; if the
  same answer comes back, the worked step and a note "not sure why yet". Nothing is told to
  the parent.
- **Limits so it never becomes exhausting:** at most **2 idea checks** and **1 full "teach the
  idea"** per session; after that, wrong answers get the short help (the worked step and a
  similar question), and the idea is picked up next time. The child can always tap "Show me
  the answer" to finish a question.

## 6. Teaching the idea (replaces today's fractions help)

1. **Explain the idea** in 3-5 short screens: one sentence each, with a picture (fraction
   strips, number line, hundred grid, dots, money). Example for I3 with 1/2 + 1/4:
   "1/2 and 1/4 are different-sized pieces." -> "Cut each half into 2 equal pieces: now they're
   quarters, and 1/2 = 2/4. We didn't change how much we had." -> "Now the pieces are the
   same size: 2 quarters + 1 quarter = 3 quarters." -> "So 1/2 + 1/4 = 3/4."
2. **Check the idea** with a new idea-check question (not the sum). Shown right or wrong.
3. Right: **apply it**: back to the original question. Wrong: **a different explanation**
   (explanation B: another picture and other words), then another idea check.
4. Still wrong after B: a kind stop ("This one is tricky. Let's come back to it tomorrow."),
   the answer shown, and the idea is marked for the next session: the earlier skill is
   checked there (the "needs first" check).
5. **Later, on another day:** a delayed idea check and new questions on their own (section
   3.4). Only this can show the idea has stuck.

**Word problems (idea I8)** get story steps instead of "Read the story again": "What happens
in the story?" (things are put together / taken away / shared / a part of something) -> "What
does the question ask for?" -> then the sum, with a picture.

## 7. Content to write (fractions only), all as DRAFT for teacher review

| Content                                                           | Amount (about)                | Exists?                                       |
| ----------------------------------------------------------------- | ----------------------------- | --------------------------------------------- |
| The 8 ideas, one or two child-friendly sentences each             | 8 x 2 languages               | new                                           |
| Explanation A and B per idea, 3-5 picture screens each            | 16 x 2 languages              | partly (the 40 lessons; reuse their pictures) |
| Idea-check question kinds (code makes the numbers and the answer) | 2-3 per idea, about 20        | 6 mix-up checks exist; most new               |
| Reasons in child language, one per mix-up, for each question kind | 18 + 2 general, x 2 languages | new                                           |
| Simpler starting questions (earlier-grade skills)                 | use the 4 earlier skills      | exist                                         |
| Story steps for word problems                                     | per word-problem kind (15)    | new                                           |

- Arithmetic answers are always **computed by code** from templates, never typed in by hand.
- Each idea check is tested by code: the suspected mix-up must give a **different** answer from
  the right one and from other mix-ups (the clash sweep built in 49a, extended).
- **A review sheet** (Word document) of every idea, explanation, check and reason, for the
  teacher. Until it is reviewed, the prototype banner shows and nothing is claimed.
- The Afrikaans needs a first-language check.

## 8. Parent-facing changes ("What Learners knows")

Per skill, two additions to the three boxes:

- **"How [child] seems to think"**: the reasons the child chose and idea-check results, as
  counts ("Said 'I added the top and bottom numbers' twice; the picture checks agreed once").
  Clues, never labels.
- **"Why it may be hard"**: one of the four cases (3.3) **only when its rule is met**, with how
  sure, the evidence, and what Learners is doing about it, e.g.

  > "We think Thabo can follow the steps for adding fractions but doesn't yet see why they
  > work: he got 5 of 6 sums right but 1 of 4 picture questions. We're teaching the idea with
  > pictures and will check it again on another day. (How sure: fairly sure.)"

  Otherwise: "Not enough evidence yet to say why."

- **After teaching:** "Taught the idea with pictures on 3 Mar; checked again on 5 Mar: right on
  his own" or "not yet".
- Wording rules (tested): never "struggling", "mastered", "proven", "diagnosed" or "we have
  identified"; no percentages; "we think", "often", "so far". No comparison with other
  children. A guide for parents, not a diagnosis.
- The child never sees a case or a label: only kind words and the sticker.

## 9. Privacy and security

- **New stored data** (all in `docs/data-inventory.md`, the data download, and deleted with
  the child):
  - the reason chosen (a fixed code from the list, or "skipped"), when, for which answer;
  - idea checks and the teaching steps shown (which idea, explanation A or B, check result),
    stored like other answers and tries after help;
  - **no free text, no voice, no new personal details**; nothing sent outside our server; no AI
    service.
- **Profiling (lawyer, open question 84, made more pressing):** "how the child thinks" is a
  closer profile of a child's learning than before. It is used only to teach, parents can see,
  download and delete it, and nothing automatic with any effect outside the app is decided
  from it. The privacy notice wording and consent for a pilot need the lawyer.
- **Server checks for every new step:** the session belongs to this child; a reason, idea
  check or teaching step is accepted only when that step is open for that question (stored on
  the server, as the 49a help is); one reason per answer (enforced in the database); the right
  answers are never sent to the phone before the child has answered.
- **Family tests:** another family's child can neither see nor answer a reasoning question,
  idea check or teaching step, and the parent page shows only their own child.
- Known limit stays: "hint opened" is reported by the phone (49a note).

## 10. Tests and acceptance criteria

### 10.1 Made-up children (rules and real-records tests)

| Child  | What they do                                                                  | Learners must conclude                                                          |
| ------ | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Lindi  | Right on idea checks; wrong sums with arithmetic slips                        | case A (slips), no reteaching, nothing told as a weakness                       |
| Sipho  | 1/2 + 1/4 = 2/6 on 2 days, 2 kinds; fails the I1 picture check                | case B, "fairly sure"; teaches I1; parent sentence as section 8                 |
| Ayanda | Sums right, picture/idea questions wrong, over 3 days                         | case C; teaches the idea behind the step                                        |
| Musa   | Many "not sure" and "I guessed", scattered wrong taps                         | case D; starts with the earlier skill                                           |
| Thandi | Says "I added the tops and bottoms" once, but passes the I1 check             | **no** case B (a reason alone never confirms)                                   |
| Kea    | Taught I3, gets the idea check right after teaching, wrong 2 days later alone | supported success does not count; not "grown out of"; idea checked again        |
| Palesa | Taught I3 with explanation A, wrong; then B, right; right alone 2 days later  | B recorded as the explanation that came before independent success              |
| Bongi  | Skips every reasoning question                                                | never penalised; asked at most 2 times per session; diagnosis from answers only |
| Zola   | One wrong answer in one session                                               | no case, "not enough evidence to say why"                                       |

### 10.2 Acceptance criteria (each is an automated test unless marked)

1. A reason never counts as independent evidence and never confirms a case on its own.
2. Reasoning questions follow section 4.2 exactly (never more than 2 a session, never twice in
   a row, never in check-ups or re-checks, skip always possible and costs nothing).
3. Every idea check makes the suspected mix-up give a distinct answer (sweep, every kind,
   200 sets of numbers).
4. A wrong answer whose idea check is right never leads to reteaching the idea.
5. A failed idea check leads to the idea explained with pictures, then a different idea check,
   then the original question.
6. A second explanation is never the same as the first.
7. Supported answers after teaching never raise a level or close a case; only delayed
   independent answers do.
8. Each of the four cases appears only when its rule is met, with how sure and its evidence;
   otherwise "not enough evidence yet to say why".
9. Parent wording: no banned words, no percentages (test over every sentence the page can show).
10. Rewards unchanged: XP and the sticker never depend on reasons, idea checks or teaching.
11. Family tests and the data download/delete cover every new record.
12. Browser test: a child goes wrong, answers "How did you work that out?", fails the picture
    check, sees the idea taught, passes a new check, retries the original; screenshots.
13. **By hand (founder):** the founder (and later the teacher) works through each idea's
    teaching and judges whether it actually explains the idea. Building cannot pass this for
    them.

### 10.3 Not claimed

No claim that this improves learning until the pilot (with South African hosting, the lawyer
and a teacher, section 9 of the main plan).

## 11. Built in parts, with a report and a stop after each

| Part      | What                                                                                                                |
| --------- | ------------------------------------------------------------------------------------------------------------------- |
| **49b-2** | The evidence model: ideas, "said" evidence, idea checks as evidence, the four cases, delayed checks (rules + tests) |
| **49b-3** | Content drafts: the 8 ideas, explanations A/B, idea-check kinds, reasons, story steps; review sheet for the teacher |
| **49b-4** | Reasoning Capture and the diagnostic flow on the child's screens (EN/AF), records, inventory, family tests          |
| **49b-5** | Teaching the idea: replaces today's fractions help; delayed idea checks in later sessions                           |
| **49b-6** | Parent page changes; acceptance tests (section 10); browser test and screenshots; full checks                       |

The previous 49c-49h order (main plan section 19.7) moves after this. The prerequisite check
("needs first") is used here only as described; its full version stays a later part.

## 12. Decisions for the founder

1. **Teaching by idea (8 ideas, section 3.2)** rather than one explanation per mix-up: approve?
2. **Reasoning in practice only** for now (not in check-ups or re-checks): approve?
3. **Limits per session:** at most 2 "How did you work that out?", 2 idea checks and 1 full
   "teach the idea": approve, or change the numbers?
4. **The teacher:** who reviews the drafts (section 7), and when? Children should not see the
   new teaching until then, except in testing with made-up data.
5. Still open from before: "Getting it" does not require a lesson first (main plan section 18).
