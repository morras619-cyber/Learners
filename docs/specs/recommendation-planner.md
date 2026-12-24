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

| Pending                         | Why                                                                                                                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `holiday_calendar_inactive`     | The holiday rule (no required invitation) is built and unit-tested, but the school calendar stays inactive on the candidate (`cra-inactive.test.ts`), so the adapter gives "unknown". |
| `assessment_vs_classroom_order` | No approved order between a recorded test and a different class topic. The class topic leads (FD-0064 behaviour 1), and the test stays the first choice.                              |
| `between_class_topics_order`    | No approved order between class topics of different subjects. The Brain's existing order is kept.                                                                                     |
| `b51_policy`                    | What happens while and after the Brain rests a skill is #51 revision 6.3, not yet approved. The planner only honours the hold.                                                        |

No new threshold, time window or educational rule was added. The test-soon window is the existing
`RULES.testSoonDays` of Today's Mission.

## Shadow comparison

`shadowCompare` (`shadow.ts`) runs the planner beside:

- `tutorNextStep`;
- the first step of Today's Mission, built from `missionFacts` with the pure `makeMission`.
  `todaysMission` itself is not called, because it stores a mission.

It reports agreement, and a test checks that it writes nothing.

## Not yet covered

- Every #38 database scenario that needs more than the seeded curriculum offers today (rapid
  progress through a term, missing prerequisite, older mastery against newer evidence, return
  after a long absence).
- Wiring to any screen.
- Today's Mission moving to the independent-evidence record (it still reads mastery at
  `missionFacts`).

Each of these is a separate step, and none is activated here.
