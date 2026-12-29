# Unified Recommendation Planner (A-PLN-1, #38): shadow foundation

> **26 December 2026:** out of date. The planner now drives the home, subject pages and session ends when `INTELLIGENT_HOME` is on. The status below describes the first version.

Status: **shadow only, not active.** No screen, route or phone call uses it. Today's tutor,
welcome and Today's Mission stay authoritative until a separately approved switch.

Sources: FD-0064 and #38; LE2 sections 5-6 and LE2-AC01 to AC03 and AC05; LE3-AC01 to AC03
and AC06; LE5-AC03, AC07 and section 8; LE4-AC08. These come from the LE specifications at snapshot
`c121c3e` (PR #61, not merged) and ChatGPT's handover (#38 comment 8034378281).

## One Brain, any version

The planner contains no educational intelligence. It does not read evidence, mastery, scores or
thresholds. It reads only `BrainAdvice` (`src/learning/planner/types.ts`): for each topic, the
Brain says what to do (an activity and its purpose), that it holds the topic (resting,
stopped, unavailable), that the topic is done, or that it does not lead the topic.

- `brain-v43.ts` translates the current v4.3 tutor (`tutorStepInTopic`, same rules as
  `tutorNextStep`) into that contract. It is the only planner file that knows v4.3's shape.
- A later, approved, research-informed Brain (adaptive diagnosis, intervention and
  strategy choice, independent, retention and transfer checks) plugs in the same way. It can
  provide its own translation or produce `BrainAdvice` directly. Its decisions then reach every
  surface through this one planner, with no second engine. The purposes `transfer_check` and a
  named `strategy` are already in the contract and passed through untouched. v4.3 does not
  produce them, and they carry no rule.
- A test (`brain-contract.test.ts`) fails if the planner core imports any Brain, engine,
  evidence or database module.

## What the planner does

1. **Safety and eligibility first**, before any ranking. Each removal records its reason.
   Reasons are applied in this order:
   - the child does not take the subject (grade, HL/FAL, art forms);
   - draft content where drafts are off;
   - a Brain hold (nothing on a held topic is offered, including test preparation);
   - it would restart open work;
   - it duplicates another candidate.
2. **Approved FD-0064 rules only.**
   - Open work is the invitation, never forced.
   - Otherwise the class topic leads, from any term.
   - Retention checks and difficulties are kept as choices, and several overdue checks never
     block classroom learning.
   - With no class topic, the Brain's own order stands.
   - No ahead or behind labels.
3. **One answer for every surface** (home, welcome, Today's Mission). A subject choice is
   answered inside that subject. The same facts always give the same plan, so web and phone
   agree.

## Recorded, not decided (`pending`)

| Pending                         | Why                                                                                                                                                                                                                                                                                          |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `holiday_calendar_inactive`     | The holiday rule (no required invitation) is built and unit-tested, but the school calendar stays inactive on the candidate (`cra-inactive.test.ts`), so the adapter gives "unknown".                                                                                                        |
| `assessment_vs_other_order`     | No approved order between a recorded test and any other learning. A class topic or open work still leads (FD-0064). Otherwise the Brain's order stands, and the test stays a direct choice.                                                                                                  |
| `between_class_topics_order`    | No approved order between class topics of different subjects. The Brain's existing order is kept.                                                                                                                                                                                            |
| `b51_policy`                    | What happens while and after the Brain rests a skill is #51 revision 6.3, not yet approved. Meanwhile the approved rest holds (a skill rests 14 days, whatever the journey type), and calendar practice for a test is withheld on any held topic or skill.                                   |
| `next_topic_after_completion`   | Only when the next topic in the sequence is in a term after both the calendar's and the finished topic's: it is then not added on the home, only inside the subject the child chose (question 462).                                                                                          |
| `test_topic_not_led`            | A recorded test on a topic the Brain offers no activity for in the planner (v4.3 does not lead it). The adapter asks the Brain about every test topic and keeps only its holds there, so a hold is always honoured. Test practice is then offered as today, and this is recorded for review. |
| `brain_priority_not_comparable` | A later Brain gave ranks that do not compare (only some ranked, different scopes, or not a finite number). Its own list order is kept.                                                                                                                                                       |

No new threshold, time window or educational rule was added. The test-soon window is the existing
`RULES.testSoonDays` of Today's Mission.

## The next topic after a finished one (FD-0064, behaviour 4; 26 December 2026)

Built behind `INTELLIGENT_HOME`, for the home, the subject page, the end of a session and the phone.

- Only the Brain's own "done" moves on. "Nothing due today", a rest, or a finished lesson do not.
- The order of the Brain's own steps never changes. Teaching, memory checks, open work, a recorded
  test and the Brain's first check-up in another topic all come before the next topic. It leads only
  when nothing else can; otherwise it is one more choice, so it can never keep a check-up waiting.
- It is the next topic of the same subject and grade in the teaching plan's order that the child may
  see and practise. A topic that is done, or held, is passed over. Past a topic that has a step of
  its own, or where the Brain only has nothing due today, no next topic is added.
- The parent's class topic leads while it has something to offer, and is never changed by the app.
  Once it is done, the child goes on from there. With no class topic, the next topic is the first
  gap after the first finished topic in the plan. An earlier topic that is not done does not stop
  this. On a day such a topic has a step, that step leads and no next topic is added, so the next
  topic does not move with a check-up that is due.
- After a round or a test on the next topic, it still waits behind whatever the Brain has due.
- A next topic in a later term than both the calendar's and the finished topic's is added only
  inside the subject the child chose, not on the home. The Brain's own steps are not limited by term.
- It is an ordinary practice invitation in the existing words. At the end of the year's sequence no
  next topic is added.
- What FD-0064 leaves open is question 462.

## Help on a hard topic, and looking back (FD-0098, #146; 26 December 2026)

The planner now reads the evidence that the app already has (`src/learning/planner/difficulty.ts`) and
answers with a change in the teaching, in that topic, before an unrelated one. It is the same planner
on every surface, only behind `INTELLIGENT_HOME`, and nothing about marking, evidence, thresholds or
the Brain's switches changed.

**What counts as hard** (existing constants only)

| Kind       | Rule                                                                                                                                                                         | Where the numbers live                                    |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Persistent | the child's own answers on an objective, or on the topic together: 6 answers, 2 sessions, under half of the last 10 right                                                    | `WEAK`, `RECENT_WINDOW` (`practice/mastery.ts`)           |
|            | Grade 6 fractions: the Brain's own flag instead                                                                                                                              | `needsTeaching` (`practice/brain-states.ts`)              |
| Once hard  | the topic's last round in the past 7 days had fewer than half right, or one mix-up came back twice in two sessions. It says nothing about the child and tells adults nothing | `underHalf`, `RULES.memory.daysAgo`, `MIX_UP_MIN`, `WEAK` |

Every answer is read by the one evidence reader of WP01 (`src/evidence/child.ts`); the planner has no
reading of its own. A difficulty is persistent when that reader calls it established (`difficultyIn`),
on an objective or on the topic's answers together:

- one bad round after good ones is never persistent, whatever is stored, and a stored "needs practice"
  mark alone is not either;
- an answer whose question was corrected later says nothing (`src/evidence/corrections.ts`);
- right answers with help, straight after teaching or on easier work do not end it. For the topic as a
  whole that includes a round that opened with a lesson (question 571), and right answers on a part
  of the topic where nothing went wrong (question 572);
- in Grade 6 fractions "not enough evidence yet" from the Brain does not end it (question 570).

"Show me first" that the child chose is help too. The parent's page uses the same reader before it says
"needs more teaching" (question 549). Which way a lesson was really explained comes from the round's own
record (`src/practice/way-that-failed.ts`, WP02): when the child turned to the other way, both count as
tried, and adults are told only of the one on the screen.

**What is offered in the topic**

1. The Brain's own step there, if it has one that is not a first look (teaching, hints, a memory check).
2. Else, on another day after help that went well, an ordinary round without the lesson first. Only
   that round decides whether the difficulty is over; if it goes badly, another way comes next
   (draft, a teacher still reviews this: question 533). Otherwise a short "Show me first" round (5 questions, on the parts that were hard) that opens the lesson.
   A kind of sum with no written lesson yet opens with an example and its steps instead.
3. The next time the lesson's second way, about the same kind of sum or question that was explained
   last. Where that kind may not be asked that day, the round begins with what there is.
4. The topic's own check-up where it has one, which leads to the guided teaching; else a smaller step
   (the easiest level), for a child who works above it. The check-up leads as help once: when it goes
   badly after the last help, another one stays a choice behind everything else, and adults are told
   (how many are right is a teacher's call: question 568).
5. Nothing left: the child reads, on the topic's page and at
   the end of that round, "Let's do this one with a grown-up next." The parent's page says that Wraggies has shown it in more than one
   way only when both ways of the lesson were really opened and the child's own answers after them went
   wrong; the smaller step repeats the first lesson, so it does not count as another way. After 14 days without help
   (`RULES.rounds.pauseDays`) the ways begin again.

A way is passed over once it did not help: in that round, under half of at least 2 answers without a
hint or example right (`EARLY_HELP`). With fewer such answers it is "not shown alone yet": another way
comes next and nobody is told that it failed. While a topic is hard, an ordinary round on it is never the invitation, also when it is
the class topic or a test topic. "Start practice" on the topic's own page stays as it was.

**The order**

0. Rests, stops and other holds always win. A hold on any skill of a topic also stops this help there.
1. Open work, also today's unfinished help round.
2. A recorded test today or tomorrow (`REHEARSAL_DAYS_BEFORE`, the study plan's own last days).
3. A persistent difficulty, unless there was a help or teaching sitting today.
4. The class topic.
5. A memory check the Brain says is due, then a topic that was hard once. After a round on a class topic
   today: the class topic of another subject first, then this step, then looking back, and only then a
   second round on a class topic.
6. The Brain's own order, first check-ups included.
7. The next topic after a finished one, and looking back at older work.

After one help or teaching sitting (a check-up in a persistently hard topic counts too) the planner moves on for the day, also from other hard topics, and
the topic helped comes last. Several hard topics take turns: the one helped longest ago comes first.

**Looking back** is the existing memory challenge (`RULES.memory`: 3 objectives not practised for 7
days). It is offered once a day, when nothing above waits, or in place of a second round on the class
topic or a second check-up on one day. It is ordinary practice: its purpose is "explore", never
"retention_check", and it says nothing about remembering. A subject with a teaching journey still open
is left out, because practice in between would spoil that journey's own memory checks (#106).

`src/learning/planner/week.db.test.ts` plays ten days with and without all this, and
`fortnight.db.test.ts` keeps a table of fourteen days for thirteen made-up children (two of them with every answer really given).

## Review fixes (24 December 2026)

Both reviews were read-only, and `git status` was clean after each. The assessment-specialist gave
FAIL with seven findings; the software-architect gave PASS as a shadow foundation, with two
medium-high findings. Fixed:

- **The planner follows the tutor's own topic order.** The started topic comes first, as the
  founder's day-one rule requires. `tutorTopicOrder` in `tutor.ts` is now the single source:
  `tutorNextStep` takes its first topic, and the planner reads the whole list.
- **Memory checks keep their place.** The planner no longer puts retention checks after other work.
  Only a class topic or open work goes before them.
- **"Nothing due today" is not a safeguard.** A v4.3 `rest: today` holds nothing and blocks no
  test preparation. Only a grown-up rest is a hold.
- **Two kinds of memory check are kept apart.** The weekly filler check-up is `diagnose`. Only
  the fixed milestone check on a journey is `retention_check`.
- **Skill-level holds.** Skills resting after grown-up help are carried as skill holds, read with
  the tutor's own `grownUpPause`. A skill hold blocks that skill only; a topic hold blocks the
  whole topic. Limit: They are read before any early step, so the record is complete.
- **No restart.** Open work on a skill also blocks a new topic-level check-up on that topic.
- **Launch detail.** The Brain's own step is carried untouched (`detail`), so a screen never has
  to ask the tutor a second time.
- **Test coverage.** The "writes nothing" test covers more tables. The translation test covers
  every step kind.

## Founder decisions (24 December 2026)

The founder approved ChatGPT's recommendations on both questions (#38, comment 8035155922).

1. **Exam preparation and holds.** A test date never bypasses a hold. Practice for a recorded test
   is withheld on any topic the Brain holds, whether the hold is on one skill or the whole topic,
   because the test covers the whole topic and the Brain has not said it is allowed. Eligible
   alternatives stay offered. It runs on a held topic only when the Brain itself offers it. The
   planner never infers permission from urgency. The revised #51 policy, which would separate a
   failed-method restriction from a whole skill or topic lock, has its place in the contract
   (`method_restricted`) but is activated only with #51.
2. **The neutral Brain contract** now has optional, typed room for a later Brain. Absent always
   means "not said", never allowed, zero or certain. The v4.3 adapter fills none of these fields,
   because v4.3 cannot establish them.

   | Field                                | Meaning                                              | What the planner does                                                                                                                                              |
   | ------------------------------------ | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
   | `evidence` / `insufficient_evidence` | the Brain's own "we don't know yet"                  | carries it and lists it in `uncertain`; draws no conclusion                                                                                                        |
   | `priority` (rank, scope, reason)     | the Brain's own priority                             | orders the Brain's activities only when every one is ranked in one comparable scope; otherwise keeps the Brain's order and records `brain_priority_not_comparable` |
   | `intervention` (id, version)         | versioned teaching intervention                      | carries it                                                                                                                                                         |
   | `eligibility`                        | allowed, restricted or unknown                       | restricted and unknown are withheld, never assumed allowed                                                                                                         |
   | hold `method_restricted`             | one failed method only                               | blocks that method; with no method named it blocks the skill                                                                                                       |
   | `human_support`                      | a qualified parent or teacher support recommendation | adults only (`forAdults`), never the child's invitation                                                                                                            |
   | `parent_update`                      | information for the parent                           | adults only, kept separate from support                                                                                                                            |
   | `provenance` (rule, basis)           | the approved rule and kind of evidence               | carried so shadow differences trace to approved rules; never raw answers or record ids                                                                             |

   Each plan also says which approved rule chose the invitation (`chosenBy`: open work, class topic,
   Brain priority or Brain order). Where open work or a class topic goes before an activity the
   Brain ranked higher, that is recorded in `conflicts`, not silently overridden. Launch `detail`
   stays opaque, and a screen revalidates it on the server before it starts anything.

   No threshold, referral criterion, ranking weight or policy was added. These capabilities are
   shown working with a synthetic later-Brain adapter in tests (`future-brain.test.ts`). They do
   not pretend such a Brain exists.

"Nothing due today" (v4.3 `rest: today`) is not a stop. In v4.3 it means journeys are waiting for
their next day, and v4.3 itself allows practice then (`practice: until`). Within-sitting stopping
rules stay inside the Brain's sittings. Holds, drafts, unavailable content and eligibility
restrictions are all still enforced at skill, method or topic level.

**Class topic and started topics (founder approval, 24 December 2026).** The current class topic
takes priority over a topic the child started before, when that topic has no unfinished work.
Unfinished learning, outstanding difficulties, scheduled retention checks and historical evidence
are all kept. Continuing is offered, and the child is never forced to resume.

## Second review round (24 December 2026)

The assessment review gave FAIL and the architecture review gave PASS as a shadow foundation.
Both had findings, and `git status` was clean after each. Resolved:

- **A rested skill keeps the approved rest.** The reviews disagreed. The assessment review
  wanted the planner to let through what v4.3 still offers on a resting skill. The architecture
  review asked for a decision. The record settles it: v4.3 offering practice and a second open
  journey during the rest is a confirmed #51 release blocker ("the skill rests 14 days, whatever
  the journey type"). The founder's 24 December decision keeps the current #51 restrictions. So
  the planner withholds them, and the shadow reports the difference with its reason. A due
  memory check during a rest is not held back: open question 323 was approved on 24 December
  2026 ("a memory check that falls due stays voluntarily available during any rest when
  valid"). The planner offers it like any invitation, never pushed. (Corrected in the third
  round: the second round had wrongly treated 323 as still open.)
- **Conflicts** are recorded only against the Brain's own first choice by comparable priority,
  including when the class topic is one the Brain does not lead.
- **Test topics are asked of the Brain**, so no hold is missed. "No advice" is recorded, never
  read as permission.
- **Child and adult views** (`view.ts`). Screens receive only `childView`: kind, purpose,
  subject, topic, whether it continues, and the test day. Exclusions, conflicts, pending items,
  uncertainty, provenance, reasons and launch detail stay on the server. Parents see only what
  the Brain addressed to adults.
- **Two different methods** for one skill are no longer merged as duplicates.
- **Ranks** must be finite numbers, and lower comes first. Priority exists only on activities.
- **The subject surface** needs the chosen subject.
- **Adult recommendations** keep their rule and evidence kind.
- **The shadow** reads the stored mission the child sees (read only), compares activity kind with
  the tutor, and gives a reason for every difference from the tutor.

Open questions, recorded and not decided:

1. Until #51 is approved, should a `method_restricted` hold act as a full skill hold? v4.3 never
   produces one, and a test guards that.
2. When the tutor's first topic has nothing due today, the planner moves on to the next topic in
   the tutor's own order, while the phone's tutor button shows nothing. Is that intended? The
   shadow labels it.
3. Before a non-v4.3 Brain is plugged in: a Zod check of its advice at the adapter.

Carried into A-PLN-2 (third round, 24 December 2026):

- The child view carries the situation (for example "difficulty"). It is for choosing wording,
  and is never shown as a label. Each situation's child wording needs a language review, plus a
  test that no situation value appears as visible text (the "never struggling" rule).
- The query-count measurement includes a family with several recorded tests on topics the tutor
  does not lead (each one asks the Brain once).

## Shadow comparison

`shadowCompare` (`shadow.ts`) runs the planner beside:

- `tutorNextStep` (the phone's next-step button; the web home's hero is compared in A-PLN-2);
- the step of Today's Mission the child sees next: the first step not yet done in the stored row
  for today when there is one (read only), otherwise the first step the pure `makeMission`
  would build. `todaysMission` itself is never called,
  because it stores a mission.

It reports agreement on topic and on activity kind with the tutor, the mission's source, and for
every difference the approved rule that chose the invitation and why the tutor's own step was
left out. A test checks that it writes nothing. `surfacesAgree` is a determinism check: one plan
serves every surface until the screens are wired.

## #38 verification scenarios

| Scenario                                                                                                                                                                                                   | Where                                                        |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| rapid progress through a term, and the next topic after a finished one                                                                                                                                     | `scenarios.test.ts`, `plan.test.ts`, `next-topic.db.test.ts` |
| a school covering earlier-term content                                                                                                                                                                     | `planner.db.test.ts`                                         |
| a school covering later-term content                                                                                                                                                                       | `planner.db.test.ts`                                         |
| different pacing between subjects                                                                                                                                                                          | `planner.db.test.ts`                                         |
| transitions between terms (selection kept)                                                                                                                                                                 | `planner.db.test.ts`                                         |
| returning to automatic                                                                                                                                                                                     | both                                                         |
| learning ahead (within the grade only)                                                                                                                                                                     | `planner.db.test.ts`                                         |
| missing prerequisite within the topic, as #38 scopes it (a real v4.3 look-back step)                                                                                                                       | `scenarios.test.ts`                                          |
| several overdue retention checks                                                                                                                                                                           | `scenarios.test.ts`                                          |
| parent changes the class topic                                                                                                                                                                             | `planner.db.test.ts`                                         |
| child chooses another subject                                                                                                                                                                              | both                                                         |
| older mastery values never change the plan (the planner reads no mastery); a child with newer independent evidence that contradicts mastery still needs a fixture, and Today's Mission still reads mastery | `planner.db.test.ts`                                         |
| return after a long absence                                                                                                                                                                                | `planner.db.test.ts`                                         |
| drafts off                                                                                                                                                                                                 | `planner.db.test.ts`                                         |
| another family refused                                                                                                                                                                                     | `planner.db.test.ts`                                         |
| determinism: one plan for every surface. FD-0064 behaviour 8 is proved only per screen, once wired                                                                                                         | both                                                         |

All families are made up. Scenarios that are the Brain's own behaviour use synthetic advice,
because the planner adds no rule to them.

## Not yet covered

- A topic the Brain does not lead is never called done, so after it the child stays with practice
  on that topic until the class topic changes or the child chooses something else.
- Wiring to any screen (A-PLN-2 and later).
- Today's Mission moving to the independent-evidence record (it still reads mastery in
  `missionFacts`).
- Query count and time for a Grade 7 child with many topics, which must be measured before
  activation.

Each of these is a separate step, and none is activated here.
