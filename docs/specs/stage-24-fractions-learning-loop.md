# Stage 24 specification: the Grade 6 fractions learning loop

**Status: approved by the founder. Parts 24a (skill map and rules), 24b (lessons, mix-up feedback, hints), 24c (re-check question forms, fresh choice, the re-check a week later) 24d (the full cycle on the child's screens, the extra records) 24e (the parent report over time, demo history) and 24f (the acceptance tests) are built; 24g to follow.**

**24f as built.** The acceptance tests of section 10 are in `src/diagnosis/acceptance.db.test.ts`
(1-10, each named by its number) and `src/diagnosis/acceptance.test.ts` (11-12), with one browser
test of a round's screens in `e2e/checkup.spec.ts` (days cannot pass in a browser test; the later
days are in the database test). Question forms are now tried 200 times each. "Steps open in
order" is now one server function (`startPlannedStep`) that the child's button uses. The tests
found three things for the founder and the teacher (open question 60): 11 missing practice forms,
mostly for the Grades 4-5 skills; one lesson sentence saying "something went wrong"; and that two
re-checks close together may share re-check forms (the spec only rules out practice forms).

**24e as built.** The parent page shows each skill's word (Not checked yet ... Learnt), what it is
based on, the change after practice (numbers only past the §6.5 thresholds), an overall word and
"how sure are we" (both first guesses, open question 58), one "what to work on next" with
"try this together" (a likely mix-up's own text when there is one; otherwise the skill's new
`workOnNext`/`tryTogether` texts, draft, in the review sheet section 6), "over time" (the days a
skill's word changed, worked out again from the answers, nothing stored), and the "taking longer
than usual" note. Demo child Thabo has a made-up four-week history through the real code
(`src/db/demo-checkup.ts`); an older demo history is replaced once, outside production only.

**24d as built.** Where a skill is in the loop is **worked out each time** from its finished
sessions (`skillLoop` in `src/diagnosis/progression.ts`), never stored: 4-5 of 5 is learnt for
now; 3 of 5 gives a short round (practise on my own, then show again); 2 or fewer gives a new
round that starts with the second explanation ("Learn it another way"); after 2 such rounds, if
the earlier-grade skill looks like the reason, the earlier skill comes first ("First, a step
back") and the skill returns, the other way, once that is learnt; after 3 rounds the skill rests
for 14 days. A slip on the re-check a week later gives a short round. Rounds count only since the
skill was last learnt; a "nearly" round does not count. The child sees a short kind note above
the steps and a message after "show what you learnt" (never a score or a label). New records:
`attempts.hintShown` (practice with hints only) and, for a lesson, which explanation was read
(`practice_sessions.plan`); which step an answer came from was already `practice_sessions.kind`.

**24c as built.** Every skill (also the earlier-grade ones) has 3 re-check question forms of its
own (30 in all, 18 new kinds of question), marked `"use": "recheck"` in the content file; the
import refuses a skill with fewer than 3, or a re-check form that is also one of its practice
forms. Check-ups and practice never use them. "Show what you learnt" uses only them, avoiding
any form practised in the last 3 days (if none were left, the oldest is used and the session
records `reusedForms`). The re-check a week later: from 6 days after a passed "show what you
learnt", 3 questions on that skill are mixed into the next check-up or "practise on my own"
(never first; one skill at a time; not twice while some wait in an unfinished session); the
answers are stored with `attempts.laterRecheck`. When it is due and its result are **worked out
from the stored sessions and answers** each time (`laterRecheckStatus`), not stored separately,
so §8's "when the later re-check is due" needs no new field. Samples: section 5 of
`docs/review/fractions-loop-content.md`.

The aim of this stage is one complete, honest, testable learning cycle for one topic:

> **Check → Find the gap → Teach → Practise with help → Practise alone → Check again later → Report**

The topic is Grade 6 Term 2 "Common fractions". The engine is built so other topics and
subjects can be added later as **content** (data files), without rewriting it. Fractions only
proves it.

Contents: 1. What exists already · 2. Principles · 3. Skills and the order to learn them · 4. What the child sees · 5. What the parent sees · 6. Rules · 7. Content needed · 8. Data
recorded · 9. Other subjects later · 10. Acceptance tests · 11. Work packages · 12. Not in this
stage · 13. Decisions needed

---

## 1. What exists already (audit of Stage 22, work package A)

Stage 22 already built much of the cycle. This stage **extends** it; it does not start again.

| Part of the cycle   | Stage 22 today                                                                                                                    | Gap this stage closes                                                                                                                                  |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Skill map           | 6 Grade 6 skills and 4 earlier-grade skills, each linked to ATP objectives                                                        | Objective G6-T2-05-05 (problems with grouping and sharing) is only covered as "word problem" questions, not named. Teacher to confirm the split (§13). |
| Check-up            | About 12 questions, no marks, "I'm not sure yet", extra questions to dig into a mix-up or an earlier-grade gap, at most one a day | Kept as it is.                                                                                                                                         |
| Finding mix-ups     | 18 named mix-ups; code works out which wrong answer points to which                                                               | Kept. Each mix-up also needs a short "why this is wrong" for the child (§7).                                                                           |
| Evidence rules      | Labels only with 5+ answers on 2+ days of 2+ kinds; "Not enough evidence yet" otherwise; all numbers in one place (`RULES`)       | Add rules for "secure", for the later re-check, and for when to go back a step (§6).                                                                   |
| Lessons             | **1 of 10 skills** (equivalent fractions), English and Afrikaans                                                                  | Lessons for **all 10 skills**, and a second, different explanation for a child who still struggles (§7).                                               |
| Practise with hints | 6 questions, one general hint per question type, worked answer after each, not counted as evidence                                | Feedback that answers **the child's own mistake** (the mix-up it points to), not only a general hint.                                                  |
| Practise alone      | 6 questions, worked answer after each, counted                                                                                    | Kept; drawn from a separate set of question forms (§7).                                                                                                |
| Check again         | 5-question retest from the next day                                                                                               | Questions in **forms the child has not just practised**, and a **second re-check about a week later** to see what stuck.                               |
| Parent report       | Label per skill, number of answers and days, likely mix-ups with something to try together, "before: x of y; after: x of y"       | Progress **over time** per skill, one clear "what to work on next", and an honest note on how sure we are.                                             |
| Records             | Every answer stored with skill, question kind, possible mix-up and "not sure"                                                     | Record which step of the cycle an answer came from and whether a hint was shown (§8).                                                                  |

---

## 2. Principles (these decide the details)

1. **Honest about evidence.** If we do not know, we say "Not enough evidence yet". One
   session never gives a label. This is already a project rule and stays.
2. **Words before numbers.** Parents see words ("Improved", "Still developing") with how much
   evidence they rest on ("based on 14 answers over 4 days"). A number such as "9 of 12" is shown
   only once there is enough evidence (§6.5). No percentages.
3. **"After practice", never "because of Learners".** We cannot prove the cause of an
   improvement (school, a tutor and growing up all help). The report says what changed, not why.
4. **Help is not evidence.** Answers given with a hint never count towards a label.
5. **What stuck, not what was just practised.** Re-checks happen on a later day, with
   question forms the child did not just practise.
6. **Encouraging, never shaming.** The child never sees "needs help", "weak" or a score in
   the loop. They see what they are learning and what they have learnt.
7. **Content is data, rules are code, and both can be reviewed separately.** A teacher can
   review lessons and questions without reading code; the rules sit in one file with tests.
8. **Draft until approved.** Everything shows the prototype banner until a teacher approves it.

---

## 3. Skills and the order to learn them

The current skills, with the earlier skill each builds on (arrows mean "learn this first"):

```
FR5-COMPARE  Naming and comparing fractions (Gr 4-5)  ──►  FR6-COMPARE  Comparing and ordering
FR5-EQUIV    Simple equivalent fractions (Gr 4-5)     ──►  FR6-EQUIV     Equivalent fractions
                                                     └─►  FR6-PERCENT   Fractions and percentages
FR5-ADDSUB   Adding/subtracting, same bottom (Gr 4-5) ──►  FR6-ADDSUB    Adding and subtracting
FR6-EQUIV                                             ──►  FR6-ADDSUB
FR6-ADDSUB                                            ──►  FR6-MIXED     Mixed numbers
FR5-OF       Simple fractions of whole numbers (Gr 5) ──►  FR6-OF        Fractions of whole numbers
```

**Proposed changes for the teacher to confirm (§13):**

- FR6-ADDSUB depends on FR6-EQUIV (you need equal bottom numbers to add), so when both need
  work, equivalent fractions come first. (Correction: the data only linked it to the Grade 4-5 skills; 24a adds this link.)
- FR6-MIXED should also depend on FR6-ADDSUB (added in 24a).
- Word problems stay a **kind of question in every skill**, not a separate skill. This covers
  objective G6-T2-05-05. The report already flags "the sums are fine but the stories are not".

**Choosing what to learn next** (at most 2 skills at a time, as today):

1. A skill whose earlier skill seems to be the real gap → the earlier skill first.
2. Otherwise the skill that "needs help", earliest in the order above.
3. Otherwise a skill with "Not enough evidence yet" → more check-up questions, not a lesson.
4. "Strong" or "secure" skills are left alone, apart from the later re-check (§6.4).

---

## 4. What the child sees, step by step

All child screens follow the existing rules: big buttons (48px or more), little reading,
English or Afrikaans, the prototype banner, nothing to type except numbers.

**Step 1: Check-up** (as today). About 12 questions, no marks. "I'm not sure yet" is always
there. At the end: "Thanks! That helps us choose what to practise." No score.

**Step 2: "My next steps"** (as today, on the topic screen and the home screen). One or two
skill cards, each named for a child ("Fractions that look different but are the same"). Each card
shows its steps; only the next one can be opened:

```
📘 Learn it  →  ✏️ Practise with help  →  ⭐ Practise on my own  →  ✅ Show what you learnt (tomorrow)
```

**Step 3: Learn it.** A short picture lesson (5 to 7 screens, one idea per screen):

- why the idea works (pictures of fraction bars, pieces of bread or pizza, a number line),
- one worked example, step by step,
- the common mistake, shown kindly ("Some people add the bottom numbers too. Look what happens…"),
- a one-question "try it" at the end with the answer shown afterwards (not counted).

The lesson can be opened again any time. If a re-check shows the skill still needs work, the
next round offers **"Learn it another way"**: a second lesson with a different picture or
method.

**Step 4: Practise with help.** 6 questions. Before answering, the child can tap **"Give me a
hint"**. After a wrong answer the feedback speaks to **that mistake**: if 1/2 + 1/3 = 2/5 points
to "adds tops and bottoms", the child sees the bar picture showing why the pieces must be the
same size first. Then the worked answer. Not counted as evidence.

**Step 5: Practise on my own.** 6 new questions, no hints. After each answer: right or not, and
the worked answer. Counted as evidence.

**Step 6: Show what you learnt.** Opens **from the next day**. 5 questions, no marks during it,
in question forms the child did not use in steps 4 and 5. At the end, a kind message whatever
happened:

- went well → "You've got it! ⭐" and the skill moves to "learnt";
- not yet → "Let's try it another way" and a new round starts with "Learn it another way";
- the earlier skill looks like the gap → "Let's go back one step" and the earlier skill's card
  appears.

**Step 7: The later re-check.** About 7 days after a skill is "learnt", 3 questions on it are
mixed into the child's next check-up or practice. The child sees nothing special; the parent
report uses the result (§6.4).

**XP:** the usual rules (10 XP per finished session, within the daily cap; +5 for improving a
weak topic). No new rewards in this stage.

---

## 5. What the parent sees

The existing "See what the check-ups show" page becomes a fractions progress report. **The
example below is a design mock-up with made-up numbers, not a child's results.** On the real
page every line comes from the child's stored answers.

```
Fractions (Grade 6, Term 2)                                   Draft: not yet teacher-reviewed

Overall: Improving
Lindi has made progress with equivalent fractions. Comparing fractions still needs practice.
How sure are we? Fairly sure: 46 answers over 6 days.

Skill                           Now                       Based on              Change
Equivalent fractions            Learnt (checked again     14 answers, 4 days    Improved after practice
                                a week later)                                   before 4 of 10 → after 9 of 11
Comparing fractions             Still developing          9 answers, 3 days     No clear change yet
Adding and subtracting          Not enough evidence yet   3 answers, 1 day      –
Mixed numbers                   Not checked yet           –                     –
...

What to work on next
Comparing fractions with different bottom numbers. Lindi often thinks 1/8 is bigger than 1/4
because 8 is bigger than 4.

Try this together (10 minutes)
Cut two slices of bread the same size: one into 4 pieces and one into 8. Which single piece is
bigger? Ask Lindi to explain why.

Over time
Equivalent fractions:  Needs help (12 Mar) → Still developing (15 Mar) → Learnt (18 Mar) → still learnt a week later (25 Mar)

How this works · This is a guide for parents, not a diagnosis of a learning difficulty.
```

**Rules for the parent page:**

- Each skill shows one of: **Not checked yet**, **Not enough evidence yet**, **Needs help**,
  **Still developing**, **Strong**, **Learnt** (strong, and still right at the later re-check).
- "Based on" (answers and days) is always shown next to a word.
- "Change" appears only when there are enough answers both before and after practice (§6.5).
  It says "Improved after practice", "No clear change yet" or "Went back a little", never a
  percentage.
- "What to work on next" is **one** thing, in plain words, with the mix-up explained if there is
  a likely one. "Try this together" is something with ordinary household things.
- "Over time" shows the dates a skill's word changed.
- The page explains in two sentences what "Not enough evidence yet" means.
- Also in Afrikaans for Afrikaans-learning children's **child** screens. The parent page stays
  English, as all parent screens are today (open question 23).

---

## 6. Rules

All numbers below go in one rules file (extending `RULES` in `src/diagnosis/evidence.ts`), so
a teacher's review can change them without touching anything else. They are **first guesses**
until checked against real children's results.

### 6.1 Evidence (as today)

Enough evidence: at least 5 counted answers on a skill, on at least 2 days, of at least 2 kinds
(idea, calculation, word problem, mix-up check). Counted answers are check-ups, "practise on my
own", re-checks and later re-checks. Answers with a hint are never counted.

### 6.2 Words for a skill (as today, plus "Learnt")

Using the most recent 12 counted answers, once there is enough evidence: **Strong** at 80% or
more right, **Still developing** at 50% or more, **Needs help** below 50%. "I'm not sure yet"
counts as not right. **Learnt** = Strong, and at least 2 of 3 right at the later re-check
(§6.4).

### 6.3 Moving through the steps

- Steps open in order; the server checks it (as today).
- Re-check ("show what you learnt"): at least 4 of 5 right → the skill counts as learnt for
  now and the later re-check is scheduled. 3 of 5 → one more "practise on my own" then
  another re-check. 2 or fewer → a new round with "Learn it another way".
- **Go back a step** when, after two rounds, the skill still needs help **and** the earlier
  skill is below 50% (3+ answers). The earlier skill's card appears first.
- **Stop and tell the parent** after three rounds without progress: the report says "This is
  taking longer than usual. A teacher could help find out why." No more rounds are offered for
  that skill for 2 weeks (the child can still practise freely).

### 6.4 The later re-check

About 7 days (at least 6) after a skill is first counted as learnt, 3 questions on it are mixed
into the next check-up or practice. 2 or 3 right → **Learnt**. 0 or 1 right → back to "Still
developing" and a short round (practise on my own + re-check) is offered.

### 6.5 Showing numbers to parents

"Before x of y → after x of y" is shown only when there are at least 6 counted answers before
practice and at least 6 after, from at least 2 different days after. Otherwise only words.

### 6.6 Mix-ups (as today)

A mix-up is "likely" only after it shows up 2 times, on 2 days, in 2 different questions (3
times if it only ever came from tapping a choice). After 3 right answers on questions that
could show it, it "seems to have grown out of it".

### 6.7 "Fresh" questions

A re-check never uses a question form that appeared in that child's "practise with help" or
"practise on my own" for the skill in the last 3 days. Numbers are always new (code makes them).
If no unused form is left, the oldest one is used and the record says so.

---

## 7. Content needed (work packages B, C and D)

Everything is draft, English and Afrikaans, and goes in `data/diagnostics/grade6_fractions.json`
(or files next to it) for teacher review.

| Content                        | Amount                                                                                                      | Notes                                                                                                    |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Skill map changes              | 2 small changes (§3)                                                                                        | For the teacher to confirm.                                                                              |
| Lessons                        | 10 skills × 2 explanations × 2 languages = 40 short picture lessons (1 exists)                              | 5-7 screens; explain why, one worked example, the common mistake shown kindly, a "try it".               |
| Mistake feedback for the child | 18 mix-ups × 2 languages                                                                                    | 1-2 sentences and a picture: why that answer cannot be right.                                            |
| Hints                          | At least 1 per question form, 2 languages                                                                   | A nudge, not the answer.                                                                                 |
| Question forms: practice       | At least 4 forms per skill (idea, calculation, word problem, mix-up check)                                  | Most exist as Stage 22 items; numbers made by code.                                                      |
| Question forms: re-check       | At least 3 further forms per skill, different from the practice forms                                       | E.g. "which picture shows 3/4?" instead of "what fraction is shaded?". New code generators where needed. |
| Parent wording                 | "What to work on next" per skill and per mix-up; "Try this together" per skill; the "how sure are we" texts | Plain English, no teaching jargon.                                                                       |

About **70 question forms** in total (about 30 exist). Every form is tested by code as the
Stage 23 templates are: right answer, no broken text, wrong answers point to the right mix-up.

---

## 8. Data recorded

The project rule is to store as little as possible about children. This stage adds:

| New field                                      | Where                  | Purpose                                                                  |
| ---------------------------------------------- | ---------------------- | ------------------------------------------------------------------------ |
| Which step an answer came from                 | each answer            | So hinted practice is never counted, and before/after can be worked out. |
| A hint was shown (yes/no)                      | each answer            | Same reason.                                                             |
| Which explanation was used (first or another)  | the child's skill plan | So "Learn it another way" is offered the second time.                    |
| When the later re-check is due, and its result | the child's skill plan | §6.4.                                                                    |
| Round number for the skill                     | the child's skill plan | §6.3: go back a step / tell the parent after 3 rounds.                   |

No free text, no names in answers, nothing new about the child as a person. Labels are still
worked out each time from the answers, not stored. Every field goes into `docs/data-inventory.md`,
is included in the parent's data download, and is deleted with the child. **For the lawyer:**
the report now shows a child's learning history over time; is the current notice wording
enough? (open question).

---

## 9. Other subjects later

**Built so it can be reused:** the cycle (steps, order, rules), skills and their earlier skills,
evidence counting, mix-ups, lessons, the parent report. None of these will mention fractions in
the code; fractions only appear in the content files.

**Honest limits for later subjects** (not solved in this stage):

- In maths, code works out the right answer. In English, Natural Sciences or Social Sciences it
  cannot, and children cannot type free text. Those subjects need **question banks written and
  approved by teachers**, mostly multiple choice, matching and putting in order.
- "Mix-ups" in other subjects (for example in reading comprehension) are harder to detect from a
  tap than in arithmetic. Early versions there may report skills only, without mix-ups.
- Creative Arts and parts of Life Skills (movement, making, performing) do not suit marked
  check-ups. They are better served by "try this at home" activities.

---

## 10. Acceptance tests (how we prove the cycle works)

Automated tests, run with `npm run ci`, using made-up children only:

1. **Whole cycle, success path:** a made-up child does a check-up on 2 days → gets "needs help"
   on equivalent fractions → lesson → practise with help → practise alone → re-check the next
   day (4/5) → later re-check 7 days later (2/3) → the parent sees "Learnt" with dates. (Database
   test with a controlled clock, plus one end-to-end test of the screens.)
2. **Struggle path:** re-check 2/5 → "Learn it another way" is offered and shows the second
   lesson.
3. **Go back a step:** two rounds without progress and a weak earlier skill → the earlier
   skill's card comes first.
4. **Stop after 3 rounds:** the parent sees the "taking longer than usual" message.
5. **Not enough evidence:** one check-up only → every skill "Not enough evidence yet" or "Not
   checked yet"; no numbers shown.
6. **Hints never count:** answers from "practise with help" do not change any word or number.
7. **Fresh re-checks:** re-check questions never repeat a form practised in the last 3 days.
8. **Later re-check fails:** a "learnt" skill falls back to "Still developing" and a short
   round is offered.
9. **Steps in order:** the server refuses a step that is not next (for example a re-check on
   the same day).
10. **Privacy:** another family cannot see the report or any step (authorization test); the
    data download includes the new fields; deleting the child deletes them.
11. **Content checks:** every skill has 2 lessons in both languages; every mix-up has child
    feedback; every question form makes correct questions 200 times in both languages; every
    wrong answer that should point to a mix-up does.
12. **Wording checks:** no child screen in the loop contains "needs help", "weak", "wrong" or a
    percentage; the parent page never shows a percentage.

---

## 11. Work packages (built in parts, with a check and a stop after each)

| Part           | Work                                                                                                 | What you can check afterwards                                                   |
| -------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **24a** (done) | B: skill map changes; the rules (§6) in the rules file with their own tests                          | The rules file in plain words, and a table of example children and their labels |
| **24b**        | C: lessons (2 per skill), mistake feedback, hints, in English and Afrikaans                          | Screenshots of every lesson; a review sheet for the teacher                     |
| **24c**        | D: re-check question forms; "fresh" question choice; the later re-check                              | Sample questions per skill and form                                             |
| **24d**        | The child screens for the full cycle; the extra records (§8) with the data inventory                 | Try it on the demo as a made-up child                                           |
| **24e**        | E: the parent report (§5) with "over time"; demo child Thabo updated to show a full made-up history  | The demo report                                                                 |
| **24f**        | F: the acceptance tests (§10); full CI                                                               | Test results                                                                    |
| **24g**        | G: the teacher review pack: everything a Grade 6 maths teacher needs to review content **and** rules | The pack, ready to send                                                         |

---

## 12. Not in this stage

Activity cards (old Stage 24), other topics, grades and subjects, new mascots or rewards,
payments, South African hosting, testing with real families, and any AI chat. Each is a separate
decision. South African hosting and a lawyer-checked consent process remain conditions for
testing with real families, and a teacher's review should happen **before** that testing.

---

## 13. Decisions needed

**From you, before building:**

1. Approve this specification (or tell me what to change).
2. The step thresholds (§6.3: 4 of 5 to pass a re-check; 3 rounds before telling the parent)
   and the later re-check after about 7 days: fine as first guesses for the teacher to review?
3. Is it acceptable that the parent page stays English for now?

**For the Grade 6 maths teacher (added to the teacher checklist):**

4. Is the skill map right, including the two proposed changes and treating word problems as a
   question kind in every skill?
5. Are the lessons correct, and is each the way you would teach it? Is the second explanation
   genuinely different?
6. Do the rules make defensible conclusions? In particular: "Learnt" after a re-check a week
   later; "go back a step"; "taking longer than usual" after 3 rounds.
7. Is the parent wording clear and not alarming?

**For the lawyer:**

8. The report now shows a child's learning history over time. Is the privacy notice wording
   enough, and how long should this history be kept?

**Cost to plan for:** a Grade 6 maths teacher's review of this one topic (content and rules),
ideally also a fluent Afrikaans maths teacher for the Afrikaans lessons. A much smaller job than
reviewing all maths.
