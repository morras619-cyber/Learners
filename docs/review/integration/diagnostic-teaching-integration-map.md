# Diagnostic-to-teaching integration map, two open decisions, and the sequence to I3

Prepared 10 December 2026 for the founder's review, after acceptance of I1/I2 (including the
memory checks and episodes). **Nothing in this document is built yet unless it says so.** I3 is
not started; no screen changed; nothing committed, pushed or deployed.

Labels: **[Fact]** is what the code shows today (file named). **[Recommendation]** is my proposal,
for your decision.

## 1. The most important fact first

**[Fact]** No screen calls the teaching engine yet. `src/learning/engine/` and
`src/learning/packs/` are imported only by their own tests and the simulation driver. "Connected
to the production engine" below means: built into the engine or its database store (I1/I2), tested,
and ready for I3 to call. With `TEACHING_ENGINE` on (development and preview only), nothing
changes for a child until I3 wires the screens.

Today every child and parent still gets the Stage 22–24 experience: the check-up, the
Stage 24 loop and the live Learning Brain.

## 2. Status of every approved diagnostic component

Key:

- **Connected**: built into the engine or its store, tested, waits only for I3/I4 screens.
- **Live, before the engine**: works in the app today and stays the engine's entry point.
- **Incorporated**: the idea is built into another component; the original code is not called.
- **Simulation only**: stays in `src/simulation`; never used by the app.
- **Inactive**: in the app's code, switched off, never shown (founder decision).
- **Needs work**: required before or during I3/I4 (section 6 gives the order).

### 2.1 Finding the difficulty (diagnosis)

| Component                                                                              | Where                                                 | Status                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Check-up: 2 questions per skill, no right/wrong shown, "not sure" allowed, once a day  | `src/diagnosis/checkup.ts` `startCheckup`, `submitDx` | **Live, before the engine.** The engine's entry point; the pack sets `entryQuestions: 0`, so the engine asks nothing before teaching.                                                       |
| Follow-up questions (at most 4) after a wrong answer                                   | `checkup.ts` `followUpFor`                            | **Live, before the engine.**                                                                                                                                                                |
| Question generators, code-computed answers, mix-up predictions, marking                | `src/diagnosis/generators.ts` (`markDx`)              | **Live.** **Needs work:** the engine asks for "a question of this kind for this purpose"; nothing yet turns that request into a generated question (I3-0c).                                 |
| "Likely" mix-up rule (2+ sightings, 2+ kinds, 2+ days)                                 | `src/diagnosis/evidence.ts` `misconceptionFindings`   | **Connected.** `startJourney` starts a journey only for a "likely" mix-up seen on that skill (decision B), from answers after the last episode finished (episodes).                         |
| Skill labels and the 80% rule ("Strong", "Still learning"…)                            | `evidence.ts` `skillEvidence`                         | **Live, not used by the engine.** The engine makes its own conclusions from its own answers; the labels stay for the check-up report.                                                       |
| Adaptive follow-up chooser (one question at a time), question-picker fix, don't-reopen | `src/simulation/dx3/system/adaptive.ts`               | **Simulation only.** Provisionally approved inside the simulation; live app changes not approved (p4-patterns.md).                                                                          |
| Several mix-ups at once, kept separate                                                 | `src/simulation/dx3` (p3-several.md)                  | **Incorporated** as decision C: one journey per child, skill and mix-up; one mix-up's answers never decide another's. **Needs work:** which journey owns an answer (decision 2, section 4). |
| Telling look-alike mix-ups apart; saying when it can't                                 | dx3 `rivals.ts`; `quality.ts` clash check             | **Simulation only** for the diagnosis. **Needs work** for teaching: with two open journeys, check questions must separate the two (section 4).                                              |
| The two percentage mix-ups                                                             | `grade6-fractions.ts` `mixUpBlocked`                  | **Connected, blocked.** No journey starts until a reviewed Grade 6 percentage story question exists.                                                                                        |
| Pattern reader (varied wrong answers, guessing, reading, careless)                     | `src/learning/next/patterns.ts`                       | **Inactive.** Not connected; parent display not approved.                                                                                                                                   |
| Comprehension follow-ups, four-outcome diagnostic model                                | `src/simulation/dx`, `dx3`                            | **Simulation only.**                                                                                                                                                                        |

### 2.2 Choosing questions

| Component                                                                  | Where                                                                  | Status                                                                                                                                                                                                                   |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Question-quality check (8 criteria; practice vs diagnostic; locked)        | `src/diagnosis/quality.ts`                                             | **Incorporated, offline.** `scripts/engine/build-check-kinds.ts` used it once to choose each mix-up's check kinds (supporting or strong in half of 24 samples). The app never runs it. Not yet a gate for new questions. |
| Check kinds per mix-up, versioned pool (`g6-pool-2`)                       | `data/engine/grade6-fractions-check-kinds.json`, `grade6-fractions.ts` | **Connected.** Stored with every journey.                                                                                                                                                                                |
| Fresh choice for re-checks, week-later re-check mixed into the check-up    | `checkup.ts` `freshRecheckForms`, `mixInLaterRecheck`                  | **Live.** **Needs work:** while a journey is open on a skill, the engine's memory checks replace this re-check for that skill, or the child is assessed twice (section 5, rule 7).                                       |
| Step-by-step question choice by kind (new numbers, story, same-as-example) | —                                                                      | **Needs work (I3-0c).** Today a session's questions are fixed when it starts.                                                                                                                                            |

### 2.3 Teaching

| Component                                                                                                  | Where                                              | Status                                                                                                                                                                           |
| ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Teaching engine version 4 rules (A, B with the fair-credit rule, fading help, checks alone, copying check) | `src/learning/engine/policy.ts`, `rules.ts` (v4.2) | **Connected.** Version 4 equivalence holds against `FROZEN_V4` (756 runs).                                                                                                       |
| Extra practice (decision D)                                                                                | `policy.ts` `extra()`                              | **Connected.** Never evidence.                                                                                                                                                   |
| Picture lessons, explanation 1 and "learn it another way"                                                  | `lesson/[skillId]`, `grade6_fractions.json`        | **Live content.** **Needs work:** map the engine's A and B to explanation 1 and 2 (I3).                                                                                          |
| Help ladder (hint or "Show me how", twin question, answer)                                                 | `src/practice/help.ts`                             | **Live.** **Needs work:** the engine's help rungs (worked example first, hint on request, hint after a wrong try) must drive it (I3).                                            |
| Independent vs supported answer rule                                                                       | `src/learning/independence.ts`                     | **Live.** **Needs work:** each engine answer's "helped" flag must come from this one rule (I3), so the two can never disagree.                                                   |
| Stage 24 loop (lesson, guided, independent, retest, pause, go back)                                        | `src/diagnosis/progression.ts` `skillLoop`         | **Live.** With the switch on, replaced for Grade 6 fraction skills that have a journey (plan decision 2); stays for every other skill. **Needs work (I3).**                      |
| Teaching record, "why it may be hard", idea checks I1–I8                                                   | `teaching-record.ts`, `why.ts`, `idea-checks.ts`   | **Built, not used, draft.** Not connected. Their rule "improved after teaching needs a baseline and a later day alone" is **incorporated** in the engine's "explanation worked". |
| Question 107: revise before calling in a parent                                                            | `policy.ts`                                        | **Connected.**                                                                                                                                                                   |

### 2.4 Independent assessment, memory and conclusions

| Component                                                                           | Where                                            | Status                                                                                                                                                                                                                            |
| ----------------------------------------------------------------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Confirming "can do it alone" (new numbers, 2+ days, 2+ kinds, a story question)     | `policy.ts` verify                               | **Connected.**                                                                                                                                                                                                                    |
| Memory checks at 7 and 21 days, catch-ups, two statements                           | `policy.ts` `remembers`, `memoryCheck` (v4.2)    | **Connected.** **Needs work:** decision 1 (section 3).                                                                                                                                                                            |
| Improvement tracker: improvement, independent, retention as separate conclusions    | `src/learning/next/outcomes.ts` (locked)         | **Incorporated, not called.** The engine keeps these apart as `explanation-worked`, `independent-confirmed` and `remembered` / `alone-while-practising`. The tracker stays inactive and locked; nothing in the engine imports it. |
| Conclusion record kept with its day and evidence; later changes added, never edited | P4 conclusion record (`dx3`)                     | **Incorporated.** `learning_decisions` rows are never updated (database trigger); finished episodes are never changed.                                                                                                            |
| Saving and resuming; family scoping; data download and delete                       | `src/learning/engine/store.ts`, `child-data.ts`  | **Connected.**                                                                                                                                                                                                                    |
| Shadow comparison (next engine vs live Brain); capability switches                  | `src/learning/next/shadow.ts`, `capabilities.ts` | **Inactive.** Unchanged.                                                                                                                                                                                                          |

### 2.5 Parent reporting

| Component                                                 | Where                                                               | Status                                                                                                                                                                                  |
| --------------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Check-up report with "how sure"                           | `report.ts` `parentDiagnosis`; `account/children/[childId]/checkup` | **Live.**                                                                                                                                                                               |
| "What Learners knows" (Learning Brain levels)             | `brain.ts`, `fractions-brain.ts`; `.../learning`                    | **Live, authoritative.** With the switch on, plan decision 2 has this page read the engine's conclusions for skills with a journey, with the Brain kept in shadow. **Needs work (I4).** |
| Parent view of journeys (episodes, conclusions, evidence) | `store.ts` `parentJourneys`                                         | **Connected** (data only). No page shows it yet.                                                                                                                                        |
| Parent wording for engine conclusions                     | planned `src/learning/engine/parent-words.ts`                       | **Needs work (I4)**, and your approval of every sentence.                                                                                                                               |

## 3. The production data flow

### 3.1 Today (what a child and parent actually get)

```
Child: Maths > Grade 6 fractions (kids/topics/[topicId])
  -> startCheckup  (checkup.ts)            2 questions per skill (no story while a skill read apart is still being learnt or has just slipped: stories.ts); week-later re-check mixed in
  -> each answer: submitDx -> markDx      stored as an Attempt: right/wrong, "not sure", mix-up
                                          shown, kind, hint or example shown
  -> up to 4 follow-ups (followUpFor)
  -> topicDiagnosis (report.ts)           skillEvidence (labels, 80% rule) + misconceptionFindings
                                          (possible / likely) + skillPlans via skillLoop
  -> child's next steps (home, topic):    lesson -> guided (help ladder) -> independent -> retest
                                          -> re-check about a week later
Parent:
  -> check-up report  (parentDiagnosis)   labels with "how sure"
  -> "What Learners knows" (parentFractionsBrain -> brain.ts)
```

### 3.2 With the engine (built parts and parts still to build)

| Step                      | What happens                                                                                                                                                                  | State                             |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| 1. Check-up               | Unchanged: `startCheckup`, `submitDx`, follow-ups.                                                                                                                            | Live                              |
| 2. Diagnosis              | `checkupMixUps` -> a "likely" mix-up on a Grade 6 fraction skill, not blocked.                                                                                                | Connected                         |
| 3. Journey start          | `startJourney`: switch on, pack, blocked, existing open journey or a new episode from fresh evidence; rules and pool versions stored.                                         | Connected                         |
| 4. Engine asks            | `replay` from stored events -> the next request: a visit, a lesson (A or B), a practice session (help level) or a question (kind and purpose: practice, check, memory check). | Connected                         |
| 5. Question selection     | Request -> a generated question of that kind for that mix-up, avoiding look-alike answers when two journeys are open.                                                         | **Needs work (I3-0c, I3-0b)**     |
| 6. Showing and marking    | Existing card and help ladder; `markDx`; Attempt stored, linked to the journey; "helped" from `independence.ts`.                                                              | **Needs work (I3)**               |
| 7. Recording              | `appendEvents`: replays the new events first, refuses anything that does not fit, saves conclusions with evidence; one device at a time.                                      | Connected                         |
| 8. Teaching               | Lessons, extra practice, fading help.                                                                                                                                         | Engine connected; **screens: I3** |
| 9. Independent assessment | Check blocks alone, no right/wrong, story question, "can do it alone" with its evidence.                                                                                      | Engine connected; **screens: I3** |
| 10. Memory checks         | 7 and 21 days after the milestone; catch-ups; two statements; decision 1.                                                                                                     | Connected; **decision 1 open**    |
| 11. Episodes              | A mix-up that comes back starts episode 2 from fresh evidence.                                                                                                                | Connected                         |
| 12. Parent reporting      | `parentJourneys` -> engine-backed "What Learners knows", journey timeline, approved wording.                                                                                  | Data connected; **pages: I4**     |

## 4. Decision 2: whose answer is it, when two mix-ups on one skill are open?

### 4.1 The problem [Fact]

Decision C lets two journeys run at once on one skill (for example "adds tops and bottoms" and
"no common denominator" on adding fractions). The engine judges each journey only from the
answers in that journey's own record. Today nothing stops the same answer being added to both
records, so:

1. **Double counting.** One right answer could confirm "can do it alone" for both mix-ups,
   even when that question could not show one of them.
2. **Ambiguous evidence.** Some numbers make both mix-ups give the same wrong answer. Such an
   answer cannot say which one the child holds.
3. **Teaching in between.** A lesson on mix-up 2 is teaching on the same skill. It falls
   between mix-up 1's "can do it alone" and its memory check, but mix-up 1's record does not
   know about it.
4. **Double assessment.** The check-up and the Stage 24 week-later re-check could also ask about
   the same skill, so the child is assessed twice and the same answers could count both for
   "likely" and for a journey.

### 4.2 Recommendation: one owner per answer; separating questions; one journey per sitting

1. **Every answer has exactly one owner.** Add a nullable `skillJourneyId` to `Attempt` (a schema
   change; your approval needed).
   - A question asked for a journey belongs to that journey alone. The database itself makes a
     second owner impossible (one column).
   - The store refuses an event whose answer belongs to another child, another journey, or is
     already used.
2. **One journey per sitting.** A sitting serves one journey from start to end. When both are
   open, the order is:
   - a memory check that is due comes first, because its date is fixed;
   - otherwise the journey that waited longest.
   - The child never sees questions from two journeys mixed in one sitting.
3. **Separating questions.** While two journeys are open on the same skill, a check question
   for one journey is built only from numbers for which the two mix-ups predict different wrong
   answers. The generators already compute each mix-up's predicted answer, so this is decided
   by code, not judgement.
   - If, for some kind, no numbers separate the pair, that kind is not used while both are open.
   - If no kind is left, the second journey waits until the first reaches "can do it alone".
     The parent is told plainly: "We'll start on the second mix-up once the first is settled."
4. **An answer that matches the other journey's mix-up** is never evidence for the other journey.
   - In its own journey it counts as a wrong answer that does not show this journey's mix-up
     (what the engine does today).
   - It is kept as an "also seen" note on the other journey, shown to the parent only as history.
     It never starts or ends anything.
5. **Ambiguous answers.** If one still appears (for example a hand-written question), it counts
   as wrong for its own journey and as "seen" for neither. It never supports a mix-up
   conclusion.
6. **Teaching on the same skill counts as practice for the other journey.** When one journey
   has a sitting, the store adds a small "practised this skill elsewhere" event (the day only)
   to every other open journey on that skill.
   - The engine counts it in the practice history. So the other journey's memory check correctly
     says "while practising", not "remembered".
   - It is never evidence. This is a rules change, so it becomes version **v4.3**.
7. **No double assessment.**
   - While a journey is open on a skill, the check-up leaves that skill out, and the Stage 24
     week-later re-check is not added for it.
   - Answers given in journey sittings are left out of the check-up's "likely" rule (they are
     judged by the journey).
   - Episode 2 therefore always starts from check-up answers only.

**Alternative (simpler, against decision C):** one mix-up at a time per skill; the second waits
until the first finishes. It needs no rules 3 to 6, but a child with two mix-ups waits weeks
for the second. I recommend the main proposal, falling back to waiting only when no separating
question exists (rule 3).

**Tests I would add:**

- an answer cannot be added to two journeys;
- a check question for journey 1 never gives an answer that both mix-ups predict;
- a sitting never mixes journeys;
- the other journey's memory check reports "while practising" after a sitting on the same skill;
- journey answers never change the check-up's "likely" findings;
- a pair with no separating kind waits, and the parent is told why.

## 5. Decision 1: a child fails a memory check while still practising

### 5.1 What happens today [Fact]

- A failed memory check is recorded as **"forgotten"**, whether or not the child practised
  (v4.2 keeps version 4's word). The practice history is attached.
- The engine then teaches again:
  - first the lesson that worked;
  - then daily practice with the lightest help;
  - then new checks alone, and a new "can do it alone" with new memory-check dates.
- A second failure leads to revision (question 107), then possibly a call to a parent or teacher.

### 5.2 Why "forgotten" is not justified here

"Forgotten" means the child could do it, then lost it with time and no practice. A child who
practised in the 7 days before the check did not have that gap, so time without practice cannot
explain the result. The likely explanations, which one check cannot tell apart, are:

1. **Relying on help.** Extra practice gives a hint after a wrong try. Doing well with a safety
   net is not the same as doing it alone.
2. **The mix-up has come back.** The check answers show this journey's mix-up again.
3. **The first "can do it alone" was too early.** Version 4 made 0 wrong "can do it alone"
   decisions in 184 simulated cases, but real children may differ.
4. **A bad day.** Four questions on one day is little evidence.

### 5.3 Recommendation

1. **A new conclusion, never "forgotten":** `not-shown-while-practising`, with:
   - the practice history (sessions since "can do it alone", days since the last);
   - whether this journey's mix-up showed in the check answers.

   The earlier "can do it alone" stays in the record; it is history, never deleted.

2. **Look again before deciding: a short confirmation check.**
   - Four fresh questions alone, on a later day within 3 days, with no practice in between.
   - A same-day sitting is extra practice, as now.
   - If the child does not come back in time, the record says "not enough recent evidence",
     never "forgotten".
3. **Then:**

   | Confirmation check                 | Conclusion                    | What happens next                                                                                                                                         |
   | ---------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | Passed (version 4's pass rule)     | `shown-again-on-confirmation` | The memory schedule continues from the original milestone (21-day check unchanged). The 1-week check stays recorded as not passed, never as "remembered". |
   | Not passed, and this mix-up showed | `mix-up-returned`             | Teach again from the explanation that worked, as today.                                                                                                   |
   | Not passed, mix-up did not show    | `not-yet-alone`               | No new lesson. Practice with the lightest help, then practice with no help, then the usual checks alone. Help is withdrawn, not added.                    |

4. **Question 107 still applies.** Each "not passed" (a memory check or a confirmation check
   that leads to teaching again) counts towards revise-then-refer, as a failed check does now.
   The rule exists because Learners cannot help enough, whatever the cause.
5. **Children who did not practise** keep version 4's route and the word "forgotten". This
   recommendation changes nothing for them, so the version 4 equivalence and the v4.2 results
   stand for them.
6. **Versioning.** These are new rules: version **v4.3** (together with rule 6 of section 4).
   - They can be tested on the development learners, with practising learners added.
   - Judging them properly needs a **new** independently written hidden set, because all the
     current ones are used.
   - Until then they are labelled "not yet validated".

### 5.4 What the parent would see (draft, for I4 and your approval)

Plain words, no percentages, and never "forgot", "struggling", "mastered" or "failed".

- After the check: "At the one-week check, Thabo couldn't yet do this on his own, even though
  he's been practising. That can happen when practice still has help. We'll check again in a day
  or two, without help, before deciding what to do next. Nothing for you to do yet."
- Passed the confirmation check: "Two days later, Thabo did it on his own again. His next check
  is on 2 April."
- Mix-up returned: "The same mix-up has come back (adding the tops and the bottoms). We're
  teaching it again with the picture that helped before."
- Not yet alone: "Thabo still does this best with a little help. We're practising it with less
  and less help, then checking again on his own."
- Each message shows the practice history: "He practised 4 times since 12 March; last on
  18 March."

## 6. Implementation sequence (for your approval; nothing started)

Each step ends with tests, `npm run ci` (the three known browser failures left as they are), a
report, and a stop where you asked for one.

| Step                                  | What                                                                                                                                                                                                                                                                                             | Visible to children or parents?                    | Needs                                       |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- | ------------------------------------------- |
| **I3-0a** Decision 1 in the engine    | Rules v4.3: `not-shown-while-practising`, confirmation check, three routes; tests; version 4 equivalence unchanged for children who did not practise; development-set comparison; "not yet validated" label.                                                                                     | No                                                 | Your decision on section 5                  |
| **I3-0b** Decision 2 in the store     | `Attempt.skillJourneyId` (schema, inventory, download, delete); single-owner checks; "practised elsewhere" events; journey answers left out of the check-up's "likely" rule; one-journey-per-sitting order (a pure function); a waiting rule when no separating question exists; database tests. | No                                                 | Your decision on section 4, schema approval |
| **I3-0c** Question selection          | A pure function in the pack: engine request -> generated question of that kind for that mix-up, with fresh numbers, a story when asked, and separation from another open mix-up; tested against the locked quality check's predictions.                                                          | No                                                 | —                                           |
| **I3-0d** Independent review          | The assessment-specialist agent reviews I3-0a to I3-0c (read-only; any change it makes is discarded). Findings become fixes, tests or open questions.                                                                                                                                            | No                                                 | —                                           |
| **I3** Child journey                  | The 12 steps of the plan in the existing child screens, English and Afrikaans; the Stage 24 loop and the week-later re-check switched off only for skills with a journey; screenshots.                                                                                                           | Yes (development and preview only; production off) | Your separate approval of I3                |
| **I4** Parent experience              | Engine-backed "What Learners knows", journey timeline, the approved sentences (section 5.4 and the earlier two statements), honesty tests extended.                                                                                                                                              | Yes (development and preview only)                 | Your approval of the wording                |
| **I5** Demo journeys and walk-through | Made-up children at each point, including two open mix-ups and a failed check while practising; browser tests; screenshots.                                                                                                                                                                      | Development only                                   | —                                           |

## 7. Limits

- Every teaching figure comes from made-up learners. No claim is made about real children.
- The ideas, lessons and questions are still drafts, not teacher-reviewed (the banner stays).
- The two percentage mix-ups stay blocked.
- Decisions 1 and 2 add rules that no hidden set has judged. They stay "not yet validated" until
  a new, independently written hidden set is run once.
