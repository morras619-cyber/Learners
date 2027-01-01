# What each version of the Brain can do

Issues #90 and #51 (WP05, part 05A). One line goes forward: `v4.3-b51`. Every version stays, so a journey always
replays with the rules it started with. `src/learning/engine/b51/joined.test.ts` checks this table against the rules.

| Version             | Issue #51 slice | Transfer check | Repeated kind (proposed) | v4.4 reteaching | Same-day teaching |
| ------------------- | --------------- | -------------- | ------------------------ | --------------- | ----------------- |
| `v4.3`              | No              | No             | No                       | No              | No                |
| `v4.4`              | No              | Yes            | No                       | Yes             | No                |
| `v4.5`              | No              | Yes            | No                       | Yes             | Yes               |
| `v4.3-b51`          | Yes             | No             | No                       | No              | No                |
| `v4.3-b51-transfer` | Yes             | Yes            | No                       | No              | No                |
| `v4.3-b51-kind`     | Yes             | No             | Yes                      | No              | No                |
| `v4.3-b51-joined`   | Yes             | Yes            | Yes                      | No              | No                |

The joined line alone also has two corrections approved for the new Brain (issue #91, questions 334 and 339): "can do
it alone" reads every check answer since the current block of checks began, and only a right answer shows a second day
or a second kind of question. (With today's numbers the second day is always shown by right answers already; that half
is a safeguard.) Practice answers still never count, for or against (question 575). The older versions keep their own behaviour, so their journeys replay exactly.

## Who can meet each one

| Version             | Setting                           | Today                                                             |
| ------------------- | --------------------------------- | ----------------------------------------------------------------- |
| `v4.3`              | none (the default)                | the only one in use                                               |
| `v4.4`, `v4.5`      | `RETEACH_V44`, `TEACHING_V45`     | off everywhere                                                    |
| `v4.3-b51`          | `B51_SLICE1`                      | off everywhere; refused in production and with `RETEACH_V44`      |
| `v4.3-b51-transfer` | the same with `B51_TRANSFER`      | off everywhere; refused in production                             |
| `v4.3-b51-kind`     | the same with `B51_REPEATED_KIND` | off everywhere; refused in production and with `B51_TRANSFER`     |
| `v4.3-b51-joined`   | the same with `B51_JOINED`        | off everywhere; refused in production and with either single step |

## Prepared, and nobody can meet it: `v4.3-b51-sooner` (issue #168)

The joined line plus one change, approved in principle on 31 December 2026 "subject to educational testing and teacher
validation". No subject lists it and no setting chooses it; `b51/sooner.test.ts` holds that.

- **When:** a memory check is missed by a child who practised in the week before, and the known mix-up did not show. As
  now, practice comes first. If under half of the last 6 answers alone are right, and the child is not gaining (overall,
  or from the first of these days to the latest), the next sitting teaches.
- **What:** the explanation that helped before, once more; if it was already given a second time, the one not given yet.
  After its own 6 answers alone, if that did not work either, the explanation not given yet. If none is left, nothing
  changes.
- **Numbers:** none new. They are v4.3's own review measures.
- **Requests to a grown-up:** every review stays. An explanation given early still takes its place in the reviews, so the
  early lesson does not use up the steps before a request. One exception: when one kind of question stays wrong, a
  request can come that the joined line does not make. It never comes before the practice weeks end.
- **Unchanged:** one practice a day, the memory checks, every older journey.
- **Made-up children, days after the missed check** (what the software does, never that children learn):

| The child                                  | The joined line                     | With this change                                           |
| ------------------------------------------ | ----------------------------------- | ---------------------------------------------------------- |
| Every answer wrong                         | first lesson day 13; request day 21 | lessons on days 4 and 8; request day 21                    |
| Needs the same lesson again                | able on day 20                      | able on day 8                                              |
| Needs a different explanation              | able on day 20                      | able on day 13                                             |
| One bad day; better quickly; better slowly | no lesson                           | exactly the same                                           |
| Half right                                 | first lesson day 22                 | exactly the same                                           |
| Right on every third answer, every day     | lesson day 22; request day 25       | lessons on days 4 and 8; request day 24                    |
| The same child, on fewer days              | no request                          | no request                                                 |
| One kind of question stays wrong           | no request; "we don't know yet"     | request on day 21 or later, or none, depending on the kind |

- **2,000 mixed made-up children:** 921 exactly the same; 478 able sooner; 265 able only with the change, 10 only without
  it; 94 later (at most 17 days). 210 reach a request sooner: 201 were able again first and then missed three later
  checks (question 107, unchanged), and 9 had worse answers than without the lesson, as chance has it.
- **Not solved:** a child for whom both explanations were already used gets no new teaching. Help with an earlier idea
  still comes only where a check-up showed that gap. Other subjects, on `v4.3`, keep the long wait.
- **For a teacher:** is that extra request for one kind of question right; is under half of 6 answers over three days enough for a lesson; the same explanation once more first,
  or the other at once; and does a lesson suit a child who forgot with no mix-up showing (question 348)?

## Held, and not counted as passed

The joined line does not have these. Each needs its own review and approval first.

- **A journey on a skill with no named mix-up.** Needs `reteach`, whose other parts (a fixed step back, a third
  explanation) the issue #51 decisions replaced. Not switched on just to get this one part.
- **Teaching again on the same day.** Built on v4.4 only. The slice keeps one practice a day.
- **The draft journeys** (other grades and topics). They run on v4.4 and v4.5 only.
- **Reach.** The slice, and so each step on it, teaches only Grade 6 fractions journeys that start from a known mix-up.

## What only the joined line does (WP05 05B and 05D)

- **An old mix-up that comes back** after "can do it alone" (question 341). The child's own answers after it, in
  checks without help (never practice), are read again, and the parent's update says it was seen again. It decides nothing: no new number, lesson or
  request. A newer check passed alone settles an older sign. `b51/came-back.ts`.
- **No new question left.** The journey ends with "we don't know yet". Nothing unrelated is asked instead, nobody is
  asked to help because of it, and what the child showed before is still told, the later checks included. If only one
  kind missed before is used up, that is said. If only the unfamiliar questions of
  the transfer check are used up, there is no transfer result and the later checks still follow.

- **Remembering is said only after a real break** (issue #106). Ordinary practice, check-ups, practice tests and
  lessons on the same skill now count as practice in between, with help or not, and also while the check is open. Then
  the parent reads "still there with practice", never "remembered". The approved 7 days without practice, and the checks
  after one and three weeks, are unchanged. Another skill never counts. `b51/exposure.ts`.
- **A new kind of question is new only if it was met nowhere** (question 357): not in a check-up, practice or a practice
  test, nor in a break during the transfer check itself. If we cannot tell what kind an earlier question was, the kind is
  not called new. Then nothing is said about using the idea in a new situation.

- **Practice that never happened is not told, and "explanation B helped" needs B to stand alone.** An extra practice
  with no question left counts for nothing. Practice elsewhere during explanation B's round means B is not credited.
- **No new story question left:** kinds the child missed on two days are asked again first. Then it ends with "we don't
  know yet", and the parent reads that reason, with what the child showed before. That holds even when only one
  other kind of question is left; otherwise a child who is always right would be asked for weeks. "Can do it alone" still needs a story question.
  If the right answers were all one kind of question, the parent is told so (question 578).

The same safety tests (requests, breaks, failed explanations, the earlier idea first) run on this line and on the first
slice: `b51/policy-corrections`, `b51/policy-second-review` and `b51/earlier-first`.

Homework done on paper is not known to the app, so it cannot count for either.

**What the app gives this line** (`b51/joined-app.db.test.ts`, real sittings in a test database): with each visit and
answer, the work done elsewhere since; when no question is left, that fact, instead of an error; and to the parent's
page, a mix-up that came back. A named kind of question is never replaced by another kind. Every other version keeps
what it did. A mix-up shown in other work (a check-up, a test) is not yet read for "came back". A kind
of question whose records were withdrawn counts as having none left, also while one waits for an answer, so the child
goes on or the sitting ends; in every other version such a sitting cannot go on. Extra practice is the one exception
here: with a withdrawn question waiting, that extra practice still cannot go on, as in every version.
Practice elsewhere counts up to the last answer of a check, also when the check was opened on an earlier day. So does
work in the journey's own sittings, when one was opened on one day and worked through on a later one (not the memory
check's own answers, and not a transfer check's). (`v4.3` and the
other lines still date such practice by the day the sitting was opened: open question 579.)

Practice elsewhere only changes what is said. It never decides whether the child is taught again: after a memory check
that was not passed, the line teaches again exactly when the slice would (found and corrected in the safety simulation,
31 December 2026).

**Still off.** `B51_JOINED` (with `B51_SLICE1`) chooses it for new journeys; a journey under way keeps the rules it started
with. Before it is switched on, on the preview too, it needs ChatGPT's independent review and the founder's own approval.
The new English and Afrikaans sentences also still need a language check.

The repeated-kind numbers (two days, one question more) are a proposal for a teacher and the founder to judge
(question 452). Tests here use made-up children: they show what the software does, never that children learn.
