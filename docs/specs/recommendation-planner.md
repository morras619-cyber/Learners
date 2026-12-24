# Unified Recommendation Planner (A-PLN-1, #38): shadow foundation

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

| Pending                       | Why                                                                                                                                                                                                                           |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `holiday_calendar_inactive`   | The holiday rule (no required invitation) is built and unit-tested, but the school calendar stays inactive on the candidate (`cra-inactive.test.ts`), so the adapter gives "unknown".                                         |
| `assessment_vs_other_order`   | No approved order between a recorded test and any other learning. A class topic or open work still leads (FD-0064). Otherwise the Brain's order stands, and the test stays a direct choice.                                   |
| `between_class_topics_order`  | No approved order between class topics of different subjects. The Brain's existing order is kept.                                                                                                                             |
| `b51_policy`                  | What happens while and after the Brain rests a skill is #51 revision 6.3, not yet approved. The planner only honours the hold. Until this is decided, test preparation is also blocked on a topic the Brain rests as a whole. |
| `next_topic_after_completion` | FD-0064 behaviour 4 (move on to the next topic in sequence once a topic is done) is not built yet. A finished topic only ends in "completed".                                                                                 |

No new threshold, time window or educational rule was added. The test-soon window is the existing
`RULES.testSoonDays` of Today's Mission.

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

One question is still open: a marked class topic leads over a started topic that has no open
work. This balances FD-0064 behaviour 1 with the day-one rule. Open work is never interrupted and
never forced.

## Shadow comparison

`shadowCompare` (`shadow.ts`) runs the planner beside:

- `tutorNextStep`;
- the first step of Today's Mission, built from `missionFacts` with the pure `makeMission`.
  `todaysMission` itself is not called, because it stores a mission.

It reports agreement, and a test checks that it writes nothing. `surfacesAgree` is true by
construction today, because the surfaces share one plan. Agreement across the real screens
(FD-0064 behaviour 8) still has to be proved when each screen is wired.

## #38 verification scenarios

| Scenario                                                                          | Where                |
| --------------------------------------------------------------------------------- | -------------------- |
| rapid progress through a term                                                     | `scenarios.test.ts`  |
| a school covering earlier-term content                                            | `planner.db.test.ts` |
| a school covering later-term content                                              | `planner.db.test.ts` |
| different pacing between subjects                                                 | `planner.db.test.ts` |
| transitions between terms (selection kept)                                        | `planner.db.test.ts` |
| returning to automatic                                                            | both                 |
| learning ahead (within the grade only)                                            | `planner.db.test.ts` |
| missing prerequisite (within the topic, as #38 scopes it)                         | `scenarios.test.ts`  |
| several overdue retention checks                                                  | `scenarios.test.ts`  |
| parent changes the class topic                                                    | `planner.db.test.ts` |
| child chooses another subject                                                     | both                 |
| older mastery against newer independent evidence (mastery never changes the plan) | `planner.db.test.ts` |
| return after a long absence                                                       | `planner.db.test.ts` |
| drafts off                                                                        | `planner.db.test.ts` |
| another family refused                                                            | `planner.db.test.ts` |
| the four surfaces agree (one plan; screens not wired yet)                         | both                 |

All families are made up. Scenarios that are the Brain's own behaviour use synthetic advice,
because the planner adds no rule to them.

## Not yet covered

- The next topic after completion (see `pending`).
- Wiring to any screen (A-PLN-2 and later).
- Today's Mission moving to the independent-evidence record (it still reads mastery in
  `missionFacts`).
- Query count and time for a Grade 7 child with many topics, which must be measured before
  activation.

Each of these is a separate step, and none is activated here.
