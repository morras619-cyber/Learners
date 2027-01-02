# LE1–LE9: one row for each approved requirement

Made by `scripts/review/le-trace.ts` from the records; do not edit by hand. The evidence itself (test names) is in `le-register.md`. What waits, and why, is in `le-outstanding.md`.

**What each state means (LE9.04). They are never mixed:**

- **Approved:** all 250 requirements are approved product direction. That is not approval of the finished software.
- **Built** and **Verified:** as the register says, read against commit `d422aa5` and later updates named there. "Verified" is about software and invented children only. It never means that real children learn more.
- **Integrated:** two parts of this work are merged into `integration`: PR #72 (`2ba73a2`, 25 December 2026, 21:07 UTC) and PR #74 (`a89da9c`, the same day, 22:33 UTC). The work after that is on `le-complete` only. Table 2 says, for each row, whether its named **test files** are the same there. It does not compare the app's own code, so "Same" is a sign, not proof, that the whole row is integrated.
- **Released:** **none.** Nothing is released to families.

**Owner:** Claude builds every row. "Waits for" names whose approval is still needed.

## 1. State, and the link to CAR1

**CAR1 link:** 71 of 250 requirements are named by at least one CAR1 item. Part of those links are CAR1's own candidate links. The other 179 were compared by hand; the words after the ids say how they relate, and section 3 says why.

<!-- prettier-ignore-start -->
| Id | Requirement | Built | Verified | Kind of evidence | Needs switch | Group | Waits for | CAR1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LE1.01 | Guide, keep choice | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | LEX-02, EXP-05, EXP-06 (closed) |
| LE1.02 | Welcoming first login | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-07 |
| LE1.03 | Recommendation + six destinations | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | NAV-02 |
| LE1.04 | Homework, Calendar, Exam Centre accessible | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | GFX-11 |
| LE1.05 | Shared intelligence | Partly | The built part | Software, invented children | - | Build now, one part waits | Which test answers count, and the gap in days (361) | EDI-27, ASM-16, ASM-17 (gap) |
| LE1.06 | Meaningful session end | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | LEX-04 |
| LE1.07 | Holidays voluntary, no compulsory mission | Partly | The built part | Software, invented children | - | Build now, one part waits | Founder: let screens read the gazetted 2026 and 2027 dates | CAL-09, EXP-05, EXP-11, NAV-13 |
| LE1.08 | Adapt by grade | Partly | The built part | Software, invented children | `INTELLIGENT_HOME` | Build now, one part waits | Teacher: the final choice of what the youngest see. Founder and listeners: recordings (#63) | LEX-06 |
| LE1.09 | No manipulation | Partly | The built part | Software, invented children | `INTELLIGENT_HOME` | Build now, one part waits | Founder: a new packed game for the phone, which still draws a star counter (402); what happens to stored dress-up choices (320) | SEC-25, EXP-14, EXP-15, MAS-20 (partly) |
| LE1.10 | Safeguards authoritative | Yes | Yes, by a named test | Software, invented children | `B51_SLICE1`, `INTELLIGENT_HOME` | - | - | EDI-19, EDI-20, EDI-21, EDI-22, EDI-23 (gap) |
| LE2.01 | 3D identity | See what waits | No | None | - | Only a decision left | Founder: confirm the Sketchbook replaces the old "3D" wording | GFX-02, GFX-04, GFX-05 (partly) |
| LE2.02 | One primary invitation | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-05, EXP-06 |
| LE2.03 | Six destinations | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | GFX-11, NAV-02 |
| LE2.04 | Study in My Calendar | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | CAL-02, EXP-20 |
| LE2.05 | My Progress | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-15, LEX-05 |
| LE2.06 | Assessments only when grounded | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | CAL-02, CAL-03 |
| LE2.07 | Brain governs recommendations | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-05, EXP-06, LEX-02 |
| LE2.08 | Freedom of choice | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | NAV-04, EXP-22 (partly) |
| LE2.09 | Safeguards override | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EDI-27, LEX-02 |
| LE2.10 | Grade adaptation | Partly | The built part | Software, invented children | `INTELLIGENT_HOME` | Build now, one part waits | As LE1.08 | LEX-06 |
| LE2.11 | Bilingual | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | LNG-02, LNG-03, LNG-04, LNG-11 (gap) |
| LE2.12 | No clutter | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | NAV-02 (closed) |
| LE2.13 | Holiday, session endings | Partly | The built part | Software, invented children | - | Build now, one part waits | As LE1.07 | CAL-09, EXP-05, EXP-11 |
| LE2.14 | Same on phone and web | Partly | The built part | Software, invented children | - | Built, approval left | Founder: change three small things in the approved, pinned home files (434) | EXP-06, EXP-07 |
| LE2.15 | Software + usability tests | Partly | The built part | Software, invented children | - | Built or planned, people must judge | Founder: real learners trying it | NAV-06, RSP-08, GFX-28 (gap) |
| LE2.16 | Prominent, inviting | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | LEX-01, NAV-02 (closed) |
| LE2.17 | Alternatives quiet | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | LEX-01, NAV-02 (closed) |
| LE2.18 | Measure acceptance | See what waits | No | None | - | Waits as a whole | Founder and lawyer: may use be measured at all | LEX-07 |
| LE2.19 | Engagement beside learning | See what waits | No | None | - | Waits as a whole | As LE2.18 | LEX-07 (same) |
| LE2.20 | Validate across ages | See what waits | No | None | - | Built or planned, people must judge | Real children | LEX-07 |
| LE2.21 | Personal mascot invitation | Partly | The built part | Software, invented children | `INTELLIGENT_HOME` | Build now, one part waits | Founder and teacher: read the library before it is switched on (LE2-AC04) | MAS-17, EXP-06, LEX-01 |
| LE2.22 | Focal, no gate | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | NAV-02 |
| LE2.23 | No coercion | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | LEX-01, SEC-25 (partly) |
| LE2.24 | Test voluntary uptake | See what waits | No | None | - | Waits as a whole | Real children, founder, lawyer | LEX-01, LEX-07 |
| LE3.01 | Both routes use the Brain | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EDI-01, EDI-09, EDI-27, EXP-05, EXP-06, EXP-07 |
| LE3.02 | Right subjects | Yes | Yes, by a named test | Software, invented children | - | - | - | NAV-04 |
| LE3.03 | Recommendation inside a subject | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EDI-01 |
| LE3.04 | Class topic, voluntary | Yes | Yes, by a named test | Software, invented children | - | - | - | EDI-27, NAV-04 |
| LE3.05 | Teach, practise, check, challenge | Yes | Yes, by a named test | Software, invented children | - | - | - | EXP-09 |
| LE3.06 | No needless teaching | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: when a child has shown enough in that subject | EDI-01, EDI-02, EDI-14 (same) |
| LE3.07 | Enough evidence first | Yes | Yes, by a named test | Software, invented children | - | - | - | EDI-04, ASM-22 |
| LE3.08 | Never invent a misconception | Yes | Yes, by a named test | Software, invented children | - | - | - | EDI-04, EDI-05 |
| LE3.09 | Interactive teaching | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: each lesson before families see it | ITM-02, ITM-04, ITM-08, ITM-09, GFX-17 |
| LE3.10 | What, why and how | Partly | The built part | Software, invented children | - | Build now, one part waits | As LE3.09 | ITM-11 |
| LE3.11 | Real participation | Partly | The built part | Software, invented children | `B51_SLICE1`, `INTELLIGENT_HOME` | Build now, one part waits | Founder: switching it on; teacher: the content | ITM-12, ITM-13, ITM-14, ITM-15 |
| LE3.12 | Assisted vs independent | Yes | Yes, by a named test | Software, invented children | - | - | - | ASM-15 |
| LE3.13 | Verify, retain, transfer | Partly | The built part | Software, invented children | `B51_TRANSFER` | Build now, one part waits | Teacher: are they good transfer questions, and is 2 of 3 enough (357) | ASM-16, ASM-21 |
| LE3.14 | All CAPS subjects | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: each map and lesson | EDI-01, EDI-15, CUR-15, CUR-16 (same) |
| LE3.15 | Developmental presentation | Partly | The built part | Software, invented children | `INTELLIGENT_HOME` | Build now, one part waits | As LE1.08 | GFX-09 |
| LE3.16 | Purposeful practice | Yes | Yes, by a named test | Software, invented children | `B51_SLICE1`, `INTELLIGENT_HOME` | - | - | ITM-20 |
| LE3.17 | Honest feedback | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | LEX-05, ASM-17 (closed) |
| LE3.18 | Calm endings | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | LEX-04, EXP-14 (same) |
| LE3.19 | Read-aloud, bilingual, parity | Partly | The built part | Software, invented children | - | Build now, one part waits | Founder: voices, cost and people to listen (#63) | ITM-25, LNG-14 |
| LE3.20 | Safeguards, holds | Partly | The built part | Software, invented children | - | Built, approval left | Founder: turning it on | EDI-13, ITM-16, ITM-17, ITM-18 |
| LE3.21 | Real improvement | See what waits | No | None | - | Built or planned, people must judge | Founder, real learners | EDI-36 |
| LE3.22 | CAR1 reconciliation | Partly | The built part | Software, invented children | - | Build now, one part waits | Founder: let the comparison read the research papers, which are in a private repository (#52) | EDI-36 (same) |
| LE4.01 | Exam Centre | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-18 |
| LE4.02 | Topic revision, papers, mocks | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: the patterns (length, marks, thinking levels) | ASM-07, EXP-18 |
| LE4.03 | Brain link | Partly | The built part | Software, invented children | - | Build now, one part waits | As LE1.05 | EDI-27, ASM-11 (partly) |
| LE4.04 | Reviewed blueprints | Partly | The built part | Software, invented children | - | Built, approval left | Teacher: review them | CUR-28, ASM-11 (same) |
| LE4.05 | SA exam analysis | See what waits | No | None | - | Build now, one part waits | Teacher: are the conclusions right | CUR-28, CUR-05 (partly) |
| LE4.06 | Original questions | Yes | No | None | - | Built or planned, people must judge | Teacher: read the questions | CUR-19, CUR-02, CUR-12 (partly) |
| LE4.07 | Formats, difficulty | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: the levels | ASM-01, ASM-05, ASM-29 (partly) |
| LE4.08 | Marks, memo | Yes | Yes, by a named test | Software, invented children | - | - | - | ASM-06 |
| LE4.09 | Fresh papers | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: when two papers are comparable (370) | ASM-22, CUR-16 (partly) |
| LE4.10 | Supported vs independent | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | ASM-07 |
| LE4.11 | Recorded dates and scope | Yes | Yes, by a named test | Software, invented children | - | - | - | CAL-01, CAL-05 |
| LE4.12 | Practise without an event | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | CAL-06 |
| LE4.13 | Adapt preparation | Yes | Yes, by a named test | Software, invented children | - | - | - | CAL-04 |
| LE4.14 | Topic/question analysis | Yes | Yes, by a named test | Software, invented children | - | - | - | ASM-08 |
| LE4.15 | Investigate, do not diagnose | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: each check-up | EDI-04, ASM-13 (gap) |
| LE4.16 | Result leads to teaching | Partly | The built part | Software, invented children | `INTELLIGENT_HOME` | Built, approval left | Founder: the words (376); teacher: the order | ASM-11, EDI-27 (partly) |
| LE4.17 | Fresh proof of improvement | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: which may be compared (370) | ASM-11 |
| LE4.18 | Deterministic/human marking | Yes | Yes, by a named test | Software, invented children | - | - | - | ASM-05, ASM-06 |
| LE4.19 | No hints or answers | Yes | Yes, by a named test | Software, invented children | - | - | - | ASM-04, ASM-10, MAS-14 (same) |
| LE4.20 | Speed is not evidence | Yes | Yes, by a named test | Software, invented children | - | - | - | ASM-28 |
| LE4.21 | Parent reporting | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | NAV-08, NAV-20 (closed) |
| LE4.22 | Developmental | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: the numbers | CUR-28, LEX-06 (gap) |
| LE4.23 | Say coverage gaps | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | CUR-15, CUR-17 (partly) |
| LE4.24 | Teacher quality review | See what waits | No | None | - | Built or planned, people must judge | Teacher | ASM-29 |
| LE4.25 | School effect | See what waits | No | None | - | Built or planned, people must judge | Founder, real learners, schools | - (none) |
| LE4.26 | Safeguards, parity | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | ASM-11, NAV-08 (closed) |
| LE5.01 | My Calendar | Yes | Yes, by a named test | Software, invented children | - | - | - | CAL-02 |
| LE5.02 | Study inside it | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | CAL-02, EXP-19 |
| LE5.03 | Verified SA calendar | See what waits | No | None | - | Built, approval left | Founder: let screens read the dates | CAL-07 |
| LE5.04 | Term vs class vs child | Partly | The built part | Software, invented children | - | Build now, one part waits | As LE5.03 | CAL-08 |
| LE5.05 | Event kinds | Yes | Yes, by a named test | Software, invented children | - | - | - | CAL-01, NAV-09 |
| LE5.06 | Simple for parents | Yes | No | None | - | Built or planned, people must judge | Real parents | CAL-01, NAV-09 |
| LE5.07 | Topic scope | Yes | Yes, by a named test | Software, invented children | - | - | - | CAL-01, CAL-04 (same) |
| LE5.08 | Confirmed vs suggested scope | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | - (none) |
| LE5.09 | Plan through the Brain | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EDI-27, CAL-04, EXP-19 |
| LE5.10 | Available time | Yes | Yes, by a named test | Software, invented children | - | - | - | NAV-09 |
| LE5.11 | Balance subjects | Yes | Yes, by a named test | Software, invented children | - | - | - | CAL-04, EXP-19 (partly) |
| LE5.12 | Adapt to evidence | Yes | Yes, by a named test | Software, invented children | - | - | - | CAL-04, EDI-27 (partly) |
| LE5.13 | Missed sessions | Yes | Yes, by a named test | Software, invented children | - | - | - | CAL-04, EXP-19 |
| LE5.14 | Class-topic control | Yes | Yes, by a named test | Software, invented children | - | - | - | CAL-08 |
| LE5.15 | Carry over terms | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EDI-15 |
| LE5.16 | Grade change by parent | Yes | Yes, by a named test | Software, invented children | - | - | - | CAL-10 |
| LE5.17 | History kept | Yes | Yes, by a named test | Software, invented children | - | - | - | CAL-10 |
| LE5.18 | Holidays, rest | Partly | The built part | Software, invented children | - | Build now, one part waits | As LE5.03 | CAL-09, EXP-05 |
| LE5.19 | LE4 link | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | ASM-12, CAL-05, CAL-06 |
| LE5.20 | Reminders | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | CAL-03, NAV-11 |
| LE5.21 | Parent preparation info | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | ASM-12, CAL-06 |
| LE5.22 | Say too little time | Yes | Yes, by a named test | Software, invented children | - | - | - | CAL-03 |
| LE5.23 | Isolation | Yes | Yes, by a named test | Software, invented children | - | - | - | SEC-04, SEC-07 |
| LE5.24 | Bilingual, parity | Partly | The built part | Software, invented children | - | Build now, one part waits | Afrikaans reader: the words (393) | CAL-02, CAL-04, NAV-09, NAV-20 (closed) |
| LE5.25 | One authority | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: which times to keep | EDI-27, LEX-02 |
| LE5.26 | Validation | See what waits | No | None | - | Built or planned, people must judge | Teacher, real families | EDI-36 |
| LE6.01 | Core destination | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-17 (closed) |
| LE6.02 | Understanding first | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-17 (closed) |
| LE6.03 | Typed, structured, later photo | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: the methods (362). Founder and lawyer: photos | EXP-17 (partly) |
| LE6.04 | Photos processed locally | See what waits | No | None | - | Waits as a whole | Founder, lawyer (FD-0040) | EXP-17 (partly) |
| LE6.05 | Confirm the question first | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-17 (closed) |
| LE6.06 | Say when unsure | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-17 (closed) |
| LE6.07 | Validated question registry | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: the entries (362) | EXP-17 (partly) |
| LE6.08 | Verified / conceptual / unsupported | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-17 (closed) |
| LE6.09 | Exact solvers, reviewed methods | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: the methods (362) | EXP-17 (partly) |
| LE6.10 | Never an unverified answer | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-17 (closed) |
| LE6.11 | Brain link | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-17, EDI-27 (partly) |
| LE6.12 | Reuse teaching | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: the lessons | ITM-06, ITM-08, EXP-17 (partly) |
| LE6.13 | Personal mascot | Yes | Yes, by a named test | Software, invented children | - | - | - | MAS-17, MAS-19 (partly) |
| LE6.14 | Participation | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-17 (closed) |
| LE6.15 | Never do the homework | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-17 (closed) |
| LE6.16 | Assisted is not mastery | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | ASM-15, EDI-02 (partly) |
| LE6.17 | Fresh check after | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-17 (closed) |
| LE6.18 | Recurring difficulties | Partly | The built part | Software, invented children | - | Build now, one part waits | Founder, lawyer: remember it between visits (362c) | EDI-02, EDI-05 (partly) |
| LE6.19 | Protect checks | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | ASM-15, ASM-20, MAS-14 (partly) |
| LE6.20 | More formats and subjects | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher | EXP-17 (partly) |
| LE6.21 | Bilingual recognition | See what waits | No | None | - | Waits as a whole | As LE6.04 | EXP-17 (partly) |
| LE6.22 | No paid outside AI | Yes | Yes, by a named test | Software, invented children | - | - | - | SEC-15, ASM-10 (partly) |
| LE6.23 | Protect inputs | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | SEC-01, EXP-17 (partly) |
| LE6.24 | No AI chat or AI marking | Yes | Yes, by a named test | Software, invented children | - | - | - | ASM-10, SEC-25 (same) |
| LE6.25 | Parent insight | Partly | The built part | Software, invented children | - | Build now, one part waits | As LE6.18 | - (none) |
| LE6.26 | Independent validation | See what waits | No | None | - | Built or planned, people must judge | Teacher, real learners | - (none) |
| LE6.27 | Bilingual, phone and web | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-17 (closed) |
| LE6.28 | Keep restrictions | Yes | Yes, by a named test | Software, invented children | - | - | - | SEC-19, EXP-17 (partly) |
| LE7.01 | World destination | Partly | The built part | Software, invented children | - | Build now, one part waits | Founder: its place in the store app, after a check on a real phone | EXP-01, EXP-02, EXP-13 (same) |
| LE7.02 | Voluntary fun + learning | Yes | No | None | - | Built or planned, people must judge | Real learners | EXP-01, ITM-31 (partly) |
| LE7.03 | Maths in play | Yes | Yes, by a named test | Software, invented children | - | - | - | EXP-01, EXP-03 (partly) |
| LE7.04 | Direct access | Yes | Yes, by a named test | Software, invented children | - | - | - | EXP-01 (same) |
| LE7.05 | Pizza Shop as flagship | Yes | Yes, by a named test | Software, invented children | - | - | - | EXP-01 (same) |
| LE7.06 | Reuse | Yes | Yes, by a named test | Software, invented children | - | - | - | EXP-01, EXP-04 (same) |
| LE7.07 | Curriculum fit | Partly | The built part | Software, invented children | - | Built or planned, people must judge | Teacher: do the orders match what CAPS asks in each term | EXP-03 (same) |
| LE7.08 | Varied experiences | Partly | The built part | Software, invented children | - | Waits as a whole | Founder: lift "no new games" | EXP-13 (same) |
| LE7.09 | Brain link | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-01, EDI-27 (partly) |
| LE7.10 | Choice | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | NAV-02, EXP-01 (partly) |
| LE7.11 | Game is not evidence | Yes | Yes, by a named test | Software, invented children | - | - | - | ASM-26 (same) |
| LE7.12 | Fresh check | Yes | Yes, by a named test | Software, invented children | - | - | - | ASM-26 (same) |
| LE7.13 | Feedback and help | Yes | Yes, by a named test | Software, invented children | - | - | - | ASM-26, EXP-01 (partly) |
| LE7.14 | Grades 1–7 | Partly | The built part | Software, invented children | - | Built, approval left | Teacher: review them | EXP-03 (gap) |
| LE7.15 | Exploratory world | No | No | None | - | Waits as a whole | Founder: lift the freeze (FD-0022) | EXP-12 (same) |
| LE7.16 | Discovery records | See what waits | No | None | - | Waits as a whole | Founder, lawyer | - (none) |
| LE7.17 | No dress-up economy | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | MAS-20, EXP-15, EXP-14 (partly) |
| LE7.18 | Retire decorations | Partly | The built part | Software, invented children | `INTELLIGENT_HOME` | Build now, one part waits | Founder: the stored choices and the phone's Decor button; lawyer: the notice (252, 320, 402) | EXP-03 (same) |
| LE7.19 | No gambling or leaderboards | Yes | Yes, by a named test | Software, invented children | - | - | - | SEC-25 (same) |
| LE7.20 | No streaks or pressure | Yes | Yes, by a named test | Software, invented children | - | - | - | SEC-25 (same) |
| LE7.21 | Game standard | See what waits | No | None | - | Only a decision left | Founder: approve the standard (395) | - (none) |
| LE7.22 | Scenario generation | Yes | Yes, by a named test | Software, invented children | - | - | - | - (none) |
| LE7.23 | Bilingual, parity | Partly | The built part | Software, invented children | - | Build now, one part waits | As LE7.01 | EXP-02, LNG-13, RSP-10 (gap) |
| LE7.24 | Privacy | Yes | Yes, by a named test | Software, invented children | - | - | - | SEC-07 (same) |
| LE7.25 | Evaluation | See what waits | No | None | - | Built or planned, people must judge | Founder, real learners | LEX-07 (partly) |
| LE7.26 | No new games yet | Yes | No | None | - | Rule kept | - | EXP-13 (same) |
| LE7.27 | Safeguards | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | ASM-26, EDI-20 (partly) |
| LE7.28 | Freezes held | Yes | No | None | - | Rule kept | - | EXP-13, ITM-10 (partly) |
| LE7.29 | Maintainable | Partly | The built part | Software, invented children | - | Build now, one part waits | Founder: the limits (395); one real phone | - (none) |
| LE7.30 | No unapproved activation | Yes | Yes, by a named test | Software, invented children | - | - | - | SEC-18, SEC-22 (same) |
| LE8.01 | Parent Centre, both platforms | Partly | The built part | Software, invented children | - | Build now, one part waits | Founder: how a parent signs in on the phone | NAV-06, NAV-17 (gap) |
| LE8.02 | Parent/child separation | Yes | Yes, by a named test | Software, invented children | - | - | - | SEC-07, NAV-05 (partly) |
| LE8.03 | Concise home | Partly | The built part | Software, invented children | `INTELLIGENT_HOME` | Built, approval left | Founder: the pictures | NAV-06, GFX-14 (partly) |
| LE8.04 | Several children | Yes | Yes, by a named test | Software, invented children | - | - | - | NAV-06 (same) |
| LE8.05 | Subject progress | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | NAV-07, ASM-16 (closed) |
| LE8.06 | Coverage vs understanding | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | NAV-07, ASM-16 (closed) |
| LE8.07 | Difficulties explained | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: the check-ups | NAV-07, EDI-01, EDI-05 (gap) |
| LE8.08 | Teaching and outcome | Partly | The built part | Software, invented children | `B51_SLICE1`, `INTELLIGENT_HOME` | Build now, one part waits | As LE3.11 | NAV-07, EDI-29 (gap) |
| LE8.09 | Uncertainty | Yes | Yes, by a named test | Software, invented children | - | - | - | EDI-02, NAV-07 (same) |
| LE8.10 | Assisted vs alone | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | ITM-07, ASM-15 (closed) |
| LE8.11 | Comparable trend | Partly | The built part | Software, invented children | `INTELLIGENT_HOME` | Build now, one part waits | Teacher: which results may be joined by a line (370) | NAV-07, ASM-22 (partly) |
| LE8.12 | School results | See what waits | No | None | - | Waits as a whole | Founder, lawyer: store school marks | - (none) |
| LE8.13 | Kept separate | Yes | Yes, by a named test | Software, invented children | - | - | - | - (none) |
| LE8.14 | Weekly report | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | NAV-06 (closed) |
| LE8.15 | Monthly summary | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | NAV-06 (closed) |
| LE8.16 | Exam readiness | Yes | Yes, by a named test | Software, invented children | - | - | - | CAL-06, ASM-12, NAV-10 (same) |
| LE8.17 | Calendar/study | Yes | Yes, by a named test | Software, invented children | - | - | - | NAV-09, CAL-01, CAL-04 (same) |
| LE8.18 | Homework | Partly | The built part | Software, invented children | `INTELLIGENT_HOME` | Build now, one part waits | As LE6.18 | - (none) |
| LE8.19 | Game value | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | - (none) |
| LE8.20 | Practical help | Yes | Yes, by a named test | Software, invented children | - | - | - | CAL-06, NAV-10 (same) |
| LE8.21 | Info vs request | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EDI-22, EDI-29 (partly) |
| LE8.22 | Stopping, escalation | Yes | Yes, by a named test | Software, invented children | `B51_SLICE1`, `INTELLIGENT_HOME` | - | - | EDI-19, EDI-20, EDI-21, EDI-22 (gap) |
| LE8.23 | Notifications | Yes | Yes, by a named test | Software, invented children | - | - | - | NAV-11 (same) |
| LE8.24 | Family and devices | Yes | Yes, by a named test | Software, invented children | - | - | - | SEC-09, SEC-10, NAV-12, NAV-14 (same) |
| LE8.25 | Bilingual parent | Partly | The built part | Software, invented children | - | Build now, one part waits | Lawyer: consent and delete words; founder: store the language (394); Afrikaans reader (393) | NAV-20, LNG-09, LNG-16 (gap) |
| LE8.26 | Parent's own language | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | - (none) |
| LE8.27 | Onboarding | Yes | Yes, by a named test | Software, invented children | - | - | - | NAV-17, SEC-14 (same) |
| LE8.28 | Subscription | See what waits | No | None | - | Waits as a whole | Founder: price and payment | - (none) |
| LE8.29 | Data rights | Yes | Yes, by a named test | Software, invented children | - | - | - | SEC-03, SEC-04, SEC-05, NAV-15, NAV-16 (same) |
| LE8.30 | Isolation | Yes | Yes, by a named test | Software, invented children | - | - | - | SEC-07 (same) |
| LE8.31 | No false claims | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EDI-29, CUR-29 (partly) |
| LE8.32 | Value study | See what waits | No | None | - | Built or planned, people must judge | Real parents | LEX-07 (partly) |
| LE8.33 | Phone parity | Partly | The built part | Software, invented children | - | Build now, one part waits | As LE8.01 | NAV-06, NAV-07, NAV-08, NAV-09, NAV-10, NAV-12, NAV-13, NAV-14, NAV-15, NAV-16 (gap) |
| LE8.34 | Release safeguards | Yes | Yes, by a named test | Software, invented children | - | - | - | SEC-19, SEC-18 (same) |
| LE8.35 | Visual dashboard | Partly | The built part | Software, invented children | `INTELLIGENT_HOME` | Built, approval left | As LE8.03 | NAV-06, GFX-14 (partly) |
| LE8.36 | Improvement graphs | Partly | The built part | Software, invented children | `INTELLIGENT_HOME` | Build now, one part waits | As LE8.11 | NAV-07, ASM-22 (partly) |
| LE8.37 | Filters | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | - (none) |
| LE8.38 | Visual states | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | ASM-16, NAV-07 (partly) |
| LE8.39 | Concept records | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | NAV-07, EDI-01 (partly) |
| LE8.40 | Before and after teaching | Partly | The built part | Software, invented children | - | Built, approval left | Teacher: the two numbers (371) | NAV-07, ASM-22 (partly) |
| LE8.41 | Disclosure | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | - (none) |
| LE8.42 | Improved / doing / you | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | - (none) |
| LE8.43 | Less text | Yes | No | None | - | Built or planned, people must judge | Real parents | - (none) |
| LE8.44 | Comprehension study | See what waits | No | None | - | Built or planned, people must judge | Real parents | - (none) |
| LE9.01 | One verification framework | Yes | Yes, by a named test | Software, invented children | - | - | - | EDI-36, SEC-23 (partly) |
| LE9.02 | Reconcile with CAR1 | Partly | The built part | Software, invented children | - | Build now | - | EDI-36 (same) |
| LE9.03 | Requirement-level traceability | Yes | Yes, by a named test | Software, invented children | - | - | - | SEC-23 (partly) |
| LE9.04 | Keep states apart | Yes | Yes, by a named test | Software, invented children | - | - | - | SEC-23 (partly) |
| LE9.05 | Educational accuracy | Partly | The built part | Software, invented children | - | Built or planned, people must judge | Teacher | ASM-29, CUR-12, CUR-13 (gap) |
| LE9.06 | Diagnosis and uncertainty | Partly | The built part | Software, invented children | - | Build now, one part waits | Teacher: content | EDI-04, EDI-26, EDI-36 (gap) |
| LE9.07 | Choice of intervention | Partly | The built part | Software, invented children | `B51_SLICE1`, `INTELLIGENT_HOME` | Build now, one part waits | As LE3.11 | EDI-25, EDI-26 (gap) |
| LE9.08 | Teaching quality | Partly | The built part | Software, invented children | - | Built or planned, people must judge | Teacher | ITM-24, EDI-15, CUR-10 (gap) |
| LE9.09 | Participation | Partly | The built part | Software, invented children | `B51_SLICE1`, `INTELLIGENT_HOME` | Build now, one part waits | As LE3.11 | ITM-24, ASM-15 (partly) |
| LE9.10 | Independent understanding | Yes | Yes, by a named test | Software, invented children | - | - | - | ASM-15, ASM-22, EDI-14 (same) |
| LE9.11 | Retention and transfer | Partly | The built part | Software, invented children | - | Build now, one part waits | As LE3.13 | ASM-20, ASM-21 (gap) |
| LE9.12 | Diverse learners | Partly | The built part | Software, invented children | `B51_SLICE1`, `INTELLIGENT_HOME` | Build now, one part waits | As LE9.06 | EDI-35, EDI-24 (partly) |
| LE9.13 | Act, and do not act | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EDI-26, EDI-22 (partly) |
| LE9.14 | Brain safeguards | Yes | Yes, by a named test | Software, invented children | `B51_SLICE1`, `INTELLIGENT_HOME` | - | - | EDI-19, EDI-20, EDI-21, EDI-22, EDI-23 (gap) |
| LE9.15 | Regression across versions | Yes | Yes, by a named test | Software, invented children | - | - | - | EDI-24, ASM-27 (same) |
| LE9.16 | Coverage Grades 1–7 | Partly | The built part | Software, invented children | - | Build now, one part waits | As LE3.14 | CUR-15, CUR-16, CUR-17, EDI-15 (gap) |
| LE9.17 | Subject methods | See what waits | No | None | - | Build now, one part waits | Teacher per subject | EDI-15, CUR-28 (partly) |
| LE9.18 | Bilingual accuracy | See what waits | No | None | - | Built or planned, people must judge | Afrikaans reader | LNG-06, LNG-10, LNG-11 (gap) |
| LE9.19 | Synthetic family journey | Partly | The built part | Software, invented children | `INTELLIGENT_HOME` | Build now | - | - (none) |
| LE9.20 | Child usability | See what waits | No | None | - | Built or planned, people must judge | Real children | RSP-06, RSP-08, MAS-16 (gap) |
| LE9.21 | Parent usability | See what waits | No | None | - | Built or planned, people must judge | Real parents | - (none) |
| LE9.22 | Parent graphs and states | Partly | The built part | Software, invented children | - | Build now, one part waits | As LE8.11 | NAV-07, GFX-14 (partly) |
| LE9.23 | Homework accuracy | Yes | Yes, by a named test | Software, invented children | `INTELLIGENT_HOME` | - | - | EXP-17 (partly) |
| LE9.24 | Game evidence boundary | Yes | Yes, by a named test | Software, invented children | - | - | - | ASM-26 (same) |
| LE9.25 | Exam validity, preparation | Partly | The built part | Software, invented children | - | Build now, one part waits | As those | ASM-11, ASM-12, CUR-28 (partly) |
| LE9.26 | Devices, performance | See what waits | No | None | - | Build now, one part waits | Real phones (#35) | RSP-08, RSP-11, MAS-11 (gap) |
| LE9.27 | Backend, recovery | Yes | Yes, by a named test | Software, invented children | - | - | - | NAV-01, EXP-05 (same) |
| LE9.28 | Audio | See what waits | No | None | - | Build now, one part waits | As LE3.19 | ITM-25, RDG-20, RDG-21, LNG-14 (gap) |
| LE9.29 | Safety, sign-in, isolation | Yes | Yes, by a named test | Software, invented children | - | - | - | SEC-07, SEC-08, SEC-24 (gap) |
| LE9.30 | Consent and law | See what waits | No | None | - | Built or planned, people must judge | Lawyer (#34) | SEC-16, SEC-03 (same) |
| LE9.31 | Kinds of evidence apart | Yes | Yes, by a named test | Software, invented children | - | - | - | - (none) |
| LE9.32 | Evaluation protocols | See what waits | No | None | - | Build now, one part waits | Founder, researcher | LEX-07, EDI-36 (partly) |
| LE9.33 | No unapproved child research | Yes | No | None | - | Rule kept | - | LEX-07, EDI-36 (partly) |
| LE9.34 | Long-term evaluation | See what waits | No | None | - | Built or planned, people must judge | Founder, real learners | LEX-07, EDI-36 (partly) |
| LE9.35 | Outcomes apart | See what waits | No | None | - | Build now, one part waits | Founder: agree to it | LEX-07, EDI-36 (partly) |
| LE9.36 | Permanent verification register | Partly | The built part | Software, invented children | - | Build now | - | SEC-23 (partly) |
| LE9.37 | Evidence against exact builds | Partly | The built part | Software, invented children | - | Build now | - | SEC-23 (partly) |
| LE9.38 | Release-blocking failures | See what waits | No | None | - | Only a decision left | Founder: agree to the list | SEC-18, SEC-23 (partly) |
| LE9.39 | Reuse existing process | Yes | No | None | - | Rule kept | - | - (none) |
| LE9.40 | Founder release approval | See what waits | No | None | - | Only a decision left | Founder | SEC-18, SEC-22 (same) |
<!-- prettier-ignore-end -->

## 2. The evidence for each row: commit, date, settings and limits

**The last finished full run:** GitHub's "Required full CI" on commit `5cfff0f`, run 51872061183, 26 December 2026: success. This is one figure for the whole suite, typed from that run. It ran on pull request #77, before its merge. No newer full run is claimed here.

- **Content in that run:** the files of the same commit, content version `b8f5eab8` (`deploy/database-approval.json`). Some content files changed after it.
- **Settings in that run:** made-up families, a throwaway database, drafts allowed. "Settings" below names a switch that the row needs, as the register marks it; section 3 lists rows where that mark is missing. All switches named are off by default and refused in production.
- **Not in that run:** phone tests (`mobile/tests`; they have their own check, whose result is not recorded here), the engine tests run by hand, and the long family journey.

**Read each date with care.** It is the last commit that changed the test file, read from git at `ae695ca` (2027-01-01, UTC). It is **not** proof that the test passed there. "Yes, all" means that every named test file was in the full run in exactly this form. The app's own code may have changed since, so only a new full run can say that it still passes.

**In short:** 194 rows name a test file. Of the 136 verified rows among them, 35 have every named file in that run, unchanged. The other 101 have at least one file that is newer, new or not part of it, so they still need a finished run. On `integration` the named test files are the same for 28 rows, older for 145, and not there for 21.

**56 rows name no test file:** LE1.05, LE2.01, LE2.10, LE2.13, LE2.15, LE2.18, LE2.19, LE2.20, LE2.24, LE3.10, LE3.14, LE3.19, LE3.21, LE4.06, LE4.24, LE4.25, LE5.06, LE5.26, LE6.04, LE6.21, LE6.26, LE7.02, LE7.08, LE7.14, LE7.15, LE7.16, LE7.21, LE7.23, LE7.25, LE7.26, LE7.28, LE8.12, LE8.18, LE8.28, LE8.32, LE8.43, LE8.44, LE9.01, LE9.05, LE9.08, LE9.11, LE9.16, LE9.17, LE9.18, LE9.20, LE9.21, LE9.22, LE9.28, LE9.30, LE9.32, LE9.33, LE9.34, LE9.35, LE9.38, LE9.39, LE9.40. Verified among them: LE9.01.

<!-- prettier-ignore-start -->
| Id | Test files, with the last commit that changed each | In the last full run? | On integration | Settings | Limits |
| --- | --- | --- | --- | --- | --- |
| LE1.01 | `intelligent-home.spec.ts` 46270c6, 2026-12-28; `home.test.ts` c468f35, 2026-12-25 | Yes: `home.test.ts`. Changed since: `intelligent-home.spec.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE1.02 | `plan.test.ts` 1f910cb, 2026-12-26; `mobile-welcome.db.test.ts` 2addaaa, 2026-12-22 | Yes: `mobile-welcome.db.test.ts`. Changed since: `plan.test.ts` | Newer here | `INTELLIGENT_HOME` on | on the phone (Grades 4-7); website V (switch). On the phone from Grade 4; the website's welcome needs `INTELLIGENT_HOME` |
| LE1.03 | `intelligent-home.spec.ts` 46270c6, 2026-12-28 | Changed since: `intelligent-home.spec.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web. Homework Helper says "Coming soon" where drafts are off, on purpose. Phone: see LE2.14 |
| LE1.04 | `intelligent-home.spec.ts` 46270c6, 2026-12-28 | Changed since: `intelligent-home.spec.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web and phone server. Phone: `src/lib/mobile-same-as-web.db.test.ts` "the Homework Helper on the phone" |
| LE1.05 | Names no test file | - | - | Default | Practice-test answers are compared with the Brain's view by `test-answers-shadow.db.test.ts`, called by no screen. Using them waits for a teacher (361) |
| LE1.06 | `mobile-same-as-web.db.test.ts` 82cdcf1, 2026-12-31; `session-end.db.test.ts` 3cb0f8b, 2026-12-31 | Changed since: `mobile-same-as-web.db.test.ts`, `session-end.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web and phone server. Words await the founder (376) |
| LE1.07 | `holidays.db.test.ts` 911b1a6, 2026-12-25; `notify.db.test.ts` eb37d44, 2027-01-01 | Yes: `holidays.db.test.ts`. Changed since: `notify.db.test.ts` | Newer here | Default | Holiday rule is not switched on: `activeDayKind` always says "unknown". BLOCKED (founder). |
| LE1.08 | `young-readers.spec.ts` 7e1a610, 2026-12-26; `grade-groups.db.test.ts` 3d89b8c, 2026-12-26; `centre.db.test.ts` 8ca76bf, 2026-12-26 | Changed since: `young-readers.spec.ts`, `grade-groups.db.test.ts`, `centre.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch). Question and lesson screens and the phone's own layout are the same for every grade. BLOCKED (teacher: what younger children should see, 401; audio for non-readers, #63) |
| LE1.09 | `after-game.db.test.ts` f432493, 2026-12-26; `decor.test.ts` dc83368, 2026-12-25; `calm-rewards.db.test.ts` 2f6c4e1, 2026-12-26 | Yes: `decor.test.ts`. Changed since: `after-game.db.test.ts`, `calm-rewards.db.test.ts` | Not there yet | `INTELLIGENT_HOME` on | (switch). Lowered from V after independent review. The game packed in the phone app still draws a star counter (now always 0), "+0" after an order, "half a star" with help and "your order stars are doubled" before the check; that needs a new packed game (402). Today's families still see XP, stars and dress-up (switch off) |
| LE1.10 | `earlier-first.db.test.ts` 0071515, 2026-12-30; `practice-stop.db.test.ts` c6d0e92, 2026-12-25; `stop.db.test.ts` 0071515, 2026-12-30 | Yes: `practice-stop.db.test.ts`. Changed since: `earlier-first.db.test.ts`, `stop.db.test.ts` | Newer here | `B51_SLICE1`, `INTELLIGENT_HOME` on | (switch: B51_SLICE1). The default Brain (v4.3) keeps its known, pinned defects until the founder activates the corrected one (A-B51-5). One of them: the default Brain gives the same explanation twice before it tries another |
| LE2.01 | Names no test file | - | - | Default | (founder). Founder to confirm this row is superseded |
| LE2.02 | `intelligent-home.spec.ts` 46270c6, 2026-12-28 | Changed since: `intelligent-home.spec.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE2.03 | `home.test.ts` c468f35, 2026-12-25 | Yes, all | Newer here | `INTELLIGENT_HOME` on | (switch), web. Phone: LE2.14 |
| LE2.04 | `calendar-study.db.test.ts` f3abf1f, 2026-12-31 | Changed since: `calendar-study.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web. Phone: the study plan is inside My Calendar too, no Study plan tile (`mobile/tests/childScreens.test.cjs`) |
| LE2.05 | `intelligent-home.spec.ts` 46270c6, 2026-12-28; `mobile-same-as-web.db.test.ts` 82cdcf1, 2026-12-31; `child-progress.db.test.ts` 7c3c811, 2027-01-01 | Changed since: `intelligent-home.spec.ts`, `mobile-same-as-web.db.test.ts`, `child-progress.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web and phone server. The name on the phone awaits the founder (380) |
| LE2.06 | `plan.test.ts` 1f910cb, 2026-12-26 | Changed since: `plan.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE2.07 | `mobile-calendar.db.test.ts` b53d168, 2026-12-31; `mobile-same-as-web.db.test.ts` 82cdcf1, 2026-12-31 | Changed since: `mobile-calendar.db.test.ts`, `mobile-same-as-web.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web and phone |
| LE2.08 | `intelligent-home.spec.ts` 46270c6, 2026-12-28 | Changed since: `intelligent-home.spec.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE2.09 | `challenge-rests.db.test.ts` 0f3ed02, 2026-12-25; `b51-holds.db.test.ts` 0071515, 2026-12-30; `study-holds.db.test.ts` 0257a32, 2026-12-31; `mobile-challenges.db.test.ts` 97b1766, 2026-12-25 | Yes: `challenge-rests.db.test.ts`, `mobile-challenges.db.test.ts`. Changed since: `b51-holds.db.test.ts`, `study-holds.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch). The Pizza Shop check is closed too (LE7.27) |
| LE2.10 | Names no test file | - | - | `INTELLIGENT_HOME` on | (switch). As LE1.08. BLOCKED (teacher, 401) |
| LE2.11 | `phone-plan-words.test.ts` 9fda941, 2026-12-25; `home.test.ts` c468f35, 2026-12-25 | Yes, all | Newer here | `INTELLIGENT_HOME` on | (switch). First-language review of new words (372, 376) |
| LE2.12 | `intelligent-home.spec.ts` 46270c6, 2026-12-28 | Changed since: `intelligent-home.spec.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE2.13 | Names no test file | - | - | Default | Holiday part BLOCKED (founder, as LE1.07) |
| LE2.14 | `childScreens.test.cjs` f3abf1f, 2026-12-31; `journeyCards.test.cjs` 931bf30, 2026-12-25; `topicSteps.test.cjs` 931bf30, 2026-12-25 | Not part of it: `childScreens.test.cjs`, `journeyCards.test.cjs`, `topicSteps.test.cjs` | Not there yet | Default | The calendar bar on the phone home still says "School calendar not connected yet.", and two buttons are 44 wide or high: in approved, pinned home files (434). Not tried on a real phone. The reminder a child says yes to is on the website only. The teaching board, highlighting and the chalkboard are phone only; the "Never gave up" sticker is website only |
| LE2.15 | Names no test file | - | - | Default | Usability with learners. BLOCKED (founder) |
| LE2.16 | `le-parent.spec.ts` 7511222, 2026-12-31 | Changed since: `le-parent.spec.ts` | Not there yet | `INTELLIGENT_HOME` on | (switch). Whether children find it inviting is untested |
| LE2.17 | `intelligent-home.spec.ts` 46270c6, 2026-12-28 | Changed since: `intelligent-home.spec.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE2.18 | Names no test file | - | - | Default | (founder, lawyer). Privacy decision |
| LE2.19 | Names no test file | - | - | Default | (founder, lawyer). Privacy decision |
| LE2.20 | Names no test file | - | - | Default | (real users) |
| LE2.21 | `grade-groups.db.test.ts` 3d89b8c, 2026-12-26; `library.test.ts` c468f35, 2026-12-25 | Yes: `library.test.ts`. Changed since: `grade-groups.db.test.ts` | Not there yet | `INTELLIGENT_HOME` on | (switch, drafts only). Shown only where draft content may be shown; elsewhere the approved short words stay. The phone shows only the purpose line on its home. BLOCKED (founder and teacher: read the library, LE2-AC04, 400) |
| LE2.22 | `intelligent-home.spec.ts` 46270c6, 2026-12-28 | Changed since: `intelligent-home.spec.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE2.23 | `home.test.ts` c468f35, 2026-12-25 | Yes, all | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE2.24 | Names no test file | - | - | Default | (real users) |
| LE3.01 | `open-invitation.db.test.ts` 9268d75, 2026-12-26; `next-topic.db.test.ts` 09bc1f8, 2026-12-27; `subject-page.db.test.ts` 08fe21a, 2026-12-25; `mobile-same-as-web.db.test.ts` 82cdcf1, 2026-12-31 | Yes: `subject-page.db.test.ts`. Changed since: `open-invitation.db.test.ts`, `mobile-same-as-web.db.test.ts`. New since: `next-topic.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web and phone server. After a finished topic the next one is offered when the Brain has no step of its own (FD-0064, point 4); only a topic the Brain leads can be called finished; open choices: question 462 |
| LE3.02 | `curriculum.spec.ts` 7e1a610, 2026-12-26; `mobile-curriculum.db.test.ts` 42045e4, 2026-12-12 | Yes: `mobile-curriculum.db.test.ts`. Changed since: `curriculum.spec.ts` | Newer here | Default | Software and invented children only |
| LE3.03 | `subject-page.db.test.ts` 08fe21a, 2026-12-25 | Yes, all | Newer here | `INTELLIGENT_HOME` on | (switch), web. Its link opens the topic page, not the activity itself (the home opens the activity) |
| LE3.04 | `next-topic.db.test.ts` 09bc1f8, 2026-12-27; `plan.test.ts` 1f910cb, 2026-12-26; `class-topics.db.test.ts` b58ec80, 2026-12-04 | Yes: `class-topics.db.test.ts`. Changed since: `plan.test.ts`. New since: `next-topic.db.test.ts` | Newer here | Default | After a finished topic the next one is offered when the Brain has no step of its own (FD-0064, point 4); only a topic the Brain leads can be called finished; open choices: question 462 |
| LE3.05 | `activities.spec.ts` 7e1a610, 2026-12-26; `intelligent-home.spec.ts` 46270c6, 2026-12-28; `mobile-challenges.db.test.ts` 97b1766, 2026-12-25 | Yes: `mobile-challenges.db.test.ts`. Changed since: `activities.spec.ts`, `intelligent-home.spec.ts` | Newer here | Default | Software and invented children only |
| LE3.06 | `brain.test.ts` 2d5dd30, 2026-12-08 | Yes, all | Same | Default | Shown for Grade 6 fractions only; other topics follow the ordinary practice rules |
| LE3.07 | `brain.test.ts` 2d5dd30, 2026-12-08 | Yes, all | Same | Default | Software and invented children only |
| LE3.08 | `why.test.ts` 4094825, 2026-12-22 | Yes, all | Same | Default | Tested for the ideas in Grade 6 fractions only |
| LE3.09 | `teaching-journey.spec.ts` 7e1a610, 2026-12-26; `guided-journey.db.test.ts` af81105, 2026-12-22 | Yes: `guided-journey.db.test.ts`. Changed since: `teaching-journey.spec.ts` | Newer here | Default | Only Grade 6 fractions and fourteen draft journeys (four of them new: Grades 3, 4, 5 and 7, Term 2). BLOCKED (teacher approval of content) |
| LE3.10 | Names no test file | - | - | Default | BLOCKED (teacher approval of content) |
| LE3.11 | `history.db.test.ts` c5a0bd6, 2026-12-25; `participation.db.test.ts` b8b0437, 2026-12-25 | Yes, all | Same | `B51_SLICE1`, `INTELLIGENT_HOME` on | (switch: B51_SLICE1). Grade 6 fractions slice only |
| LE3.12 | `brain-after-teaching.test.ts` 21ae877, 2026-12-20; `independence.test.ts` 4f1c52b, 2026-12-08 | Yes, all | Same | Default | Software and invented children only |
| LE3.13 | `transfer.db.test.ts` f7c8eeb, 2026-12-25 | Yes, all | Same | `B51_TRANSFER` on | BLOCKED (teacher, 357: new question kinds kept only for transfer; today most children would get "not available") |
| LE3.14 | Names no test file | - | - | Default | BLOCKED (teacher approval of content) |
| LE3.15 | `young-readers.spec.ts` 7e1a610, 2026-12-26; `grade-groups.db.test.ts` 3d89b8c, 2026-12-26 | Changed since: `young-readers.spec.ts`, `grade-groups.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch). As LE1.08. BLOCKED (teacher, 401; audio #63) |
| LE3.16 | `practice-stop.db.test.ts` c6d0e92, 2026-12-25 | Yes, all | Newer here | `B51_SLICE1`, `INTELLIGENT_HOME` on | (switch). Grade 6 fractions only |
| LE3.17 | `child-progress.db.test.ts` 7c3c811, 2027-01-01 | Changed since: `child-progress.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web |
| LE3.18 | `tutorFlow.test.cjs` 9d7d73d, 2026-12-25; `session-end.db.test.ts` 3cb0f8b, 2026-12-31 | Changed since: `session-end.db.test.ts`. Not part of it: `tutorFlow.test.cjs` | Newer here | `INTELLIGENT_HOME` on | (switch). Switch off: the end screen still shows XP and unlocks |
| LE3.19 | Names no test file | - | - | Default | BLOCKED (#63: recordings, and people to listen and approve) |
| LE3.20 | `check-rests.db.test.ts` 0d3c9f1, 2026-12-25; `b51-holds.db.test.ts` 0071515, 2026-12-30; `mobile-p1.db.test.ts` 7ec473d, 2026-12-25; `ls-holds.db.test.ts` 988ff51, 2026-12-22 | Yes: `check-rests.db.test.ts`, `mobile-p1.db.test.ts`, `ls-holds.db.test.ts`. Changed since: `b51-holds.db.test.ts` | Newer here | Default | Default Brain: LE1.10 |
| LE3.21 | Names no test file | - | - | Default | (founder, real users) |
| LE3.22 | `le-trace.test.ts` a5629bb, 2026-12-26 | Changed since: `le-trace.test.ts` | Not there yet | Default | Our scientific research is not compared: its papers are in a private repository (#52), which was not read. The comparison is not yet read by an independent reviewer |
| LE4.01 | `intelligent-home.spec.ts` 46270c6, 2026-12-28; `centre.db.test.ts` 8ca76bf, 2026-12-26; `mobile-calendar.db.test.ts` b53d168, 2026-12-31 | Changed since: `intelligent-home.spec.ts`, `centre.db.test.ts`, `mobile-calendar.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web and phone server |
| LE4.02 | `practiceExam.test.cjs` bf054d6, 2026-12-31; `practice-exam.db.test.ts` bf054d6, 2026-12-31; `mobile-calendar.db.test.ts` b53d168, 2026-12-31 | Changed since: `practice-exam.db.test.ts`, `mobile-calendar.db.test.ts`. Not part of it: `practiceExam.test.cjs` | Newer here | Default | At most 20 questions, so shorter than a real paper (question 410). The phone screens were not seen on a real device yet (445). Release: teacher review of the patterns; no pattern for Grade 4 Geography (413) |
| LE4.03 | `centre.db.test.ts` 8ca76bf, 2026-12-26 | Changed since: `centre.db.test.ts` | Newer here | Default | Practice-test answers are only compared with the Brain's view (`test-answers-shadow.db.test.ts`), never used. Using them waits for a teacher (361) |
| LE4.04 | `blueprints.test.ts` 5ba0695, 2026-12-06 | Yes, all | Same | Default | BLOCKED (teacher review) |
| LE4.05 | `le4-exam-analysis.test.ts` b332c1d, 2026-12-26; `exam-paper.test.ts` bf054d6, 2026-12-31 | Changed since: `exam-paper.test.ts`. New since: `le4-exam-analysis.test.ts` | Not there yet | Default | (teacher, founder). Teacher: are the patterns and terms right? (412) The analysis found 8 points that do not match the documents (EMS and Technology Grade 7 among them); none is corrected yet. We hold no paper after 2015, and none outside Mathematics and languages |
| LE4.06 | Names no test file | - | - | Default | Teacher review |
| LE4.07 | `exam-paper.test.ts` bf054d6, 2026-12-31; `practice-exam.db.test.ts` bf054d6, 2026-12-31 | Changed since: `exam-paper.test.ts`, `practice-exam.db.test.ts` | Not there yet | Default | Levels not checked by a teacher (411). Most Social Sciences questions and every other subject have no level |
| LE4.08 | `written-answers.db.test.ts` b5170d4, 2026-12-08 | Yes, all | Same | Default | Only three written questions in total for Grades 4 and 5 |
| LE4.09 | `after-test.db.test.ts` c47f0b0, 2026-12-31; `centre.db.test.ts` 8ca76bf, 2026-12-26; `practice-exam.db.test.ts` bf054d6, 2026-12-31 | Changed since: `after-test.db.test.ts`, `centre.db.test.ts`, `practice-exam.db.test.ts` | Newer here | Default | What makes two papers comparable. BLOCKED only for that claim (teacher, close to 370) |
| LE4.10 | `intelligent-home.spec.ts` 46270c6, 2026-12-28 | Changed since: `intelligent-home.spec.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web |
| LE4.11 | `practice-test.db.test.ts` 0f6ad8f, 2026-12-31; `mobile-p1.db.test.ts` 7ec473d, 2026-12-25 | Yes: `mobile-p1.db.test.ts`. Changed since: `practice-test.db.test.ts` | Newer here | Default | Software and invented children only |
| LE4.12 | `centre.db.test.ts` 8ca76bf, 2026-12-26; `mobile-calendar.db.test.ts` b53d168, 2026-12-31 | Changed since: `centre.db.test.ts`, `mobile-calendar.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web and phone server |
| LE4.13 | `own-work.db.test.ts` fa778db, 2027-01-01; `study.db.test.ts` 3900d6f, 2026-12-08 | Yes: `study.db.test.ts`. Changed since: `own-work.db.test.ts` | Newer here | Default | Software and invented children only |
| LE4.14 | `practice-test.db.test.ts` 0f6ad8f, 2026-12-31 | Changed since: `practice-test.db.test.ts` | Newer here | Default | Software and invented children only |
| LE4.15 | `centre.db.test.ts` 8ca76bf, 2026-12-26 | Changed since: `centre.db.test.ts` | Newer here | Default | Check-ups that look for the cause exist for few topics. BLOCKED (teacher approval of content) |
| LE4.16 | `intelligent-home.spec.ts` 46270c6, 2026-12-28; `after-test.db.test.ts` c47f0b0, 2026-12-31; `mobile-same-as-web.db.test.ts` 82cdcf1, 2026-12-31 | Changed since: `intelligent-home.spec.ts`, `after-test.db.test.ts`, `mobile-same-as-web.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web and phone server. Leads to a topic or check-up; the answers do not reach the Brain (LE4.03; 361). Words and the ordering rule await the founder and a teacher (376) |
| LE4.17 | `own-work.db.test.ts` fa778db, 2027-01-01 | Changed since: `own-work.db.test.ts` | Newer here | Default | Comparing two results. BLOCKED (teacher, 370) |
| LE4.18 | `stage46.spec.ts` ed83fb7, 2026-12-26; `marking-lock.test.ts` 5fd6866, 2026-12-12 | Yes: `marking-lock.test.ts`. Changed since: `stage46.spec.ts` | Newer here | Default | The memo and accepted answers of written questions are not under the marking lock |
| LE4.19 | `planView.test.cjs` 9fda941, 2026-12-25; `practice-test.db.test.ts` 0f6ad8f, 2026-12-31 | Changed since: `practice-test.db.test.ts`. Not part of it: `planView.test.cjs` | Newer here | Default | 823 written questions with a picture word are not checked for pictures that give answers away (#25) |
| LE4.20 | `timing-is-not-evidence.db.test.ts` ee3a217, 2026-12-31 | Changed since: `timing-is-not-evidence.db.test.ts` | Newer here | Default | Software and invented children only |
| LE4.21 | `parent-language.db.test.ts` 96b64c0, 2026-12-26; `after-test.db.test.ts` c47f0b0, 2026-12-31; `ready.db.test.ts` ee6c676, 2027-01-01 | Changed since: `parent-language.db.test.ts`, `after-test.db.test.ts`, `ready.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web. The points of a marking guide stay English (394) |
| LE4.22 | `centre.db.test.ts` 8ca76bf, 2026-12-26; `exam-paper.test.ts` bf054d6, 2026-12-31; `practice-exam.db.test.ts` bf054d6, 2026-12-31; `ready.db.test.ts` ee6c676, 2027-01-01 | Changed since: `centre.db.test.ts`, `exam-paper.test.ts`, `practice-exam.db.test.ts`, `ready.db.test.ts` | Newer here | Default | A teacher's yes to the numbers (410) |
| LE4.23 | `after-test.db.test.ts` c47f0b0, 2026-12-31; `mobile-same-as-web.db.test.ts` 82cdcf1, 2026-12-31 | Changed since: `after-test.db.test.ts`, `mobile-same-as-web.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web and phone server |
| LE4.24 | Names no test file | - | - | Default | (teacher) |
| LE4.25 | Names no test file | - | - | Default | (founder, real users) |
| LE4.26 | `mobile-p1.db.test.ts` 7ec473d, 2026-12-25; `mobile-same-as-web.db.test.ts` 82cdcf1, 2026-12-31 | Yes: `mobile-p1.db.test.ts`. Changed since: `mobile-same-as-web.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web and phone server. No phone screen was opened in a test |
| LE5.01 | `calendar.spec.ts` 7e1a610, 2026-12-26; `mobile-calendar.db.test.ts` b53d168, 2026-12-31 | Changed since: `calendar.spec.ts`, `mobile-calendar.db.test.ts` | Newer here | Default | Software and invented children only |
| LE5.02 | `calendar-study.db.test.ts` f3abf1f, 2026-12-31 | Changed since: `calendar-study.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web. Phone the same (`mobile/tests/childScreens.test.cjs`) |
| LE5.03 | `cra-inactive.test.ts` 6d1b0a6, 2026-12-26; `day-kind.test.ts` f3e2599, 2026-12-25 | Yes: `day-kind.test.ts`. Changed since: `cra-inactive.test.ts` | Newer here | Default | (founder, A-CAL-1). Founder approval to let screens read them (375 depends on it) |
| LE5.04 | `parent-language.db.test.ts` 96b64c0, 2026-12-26; `calendar-study.db.test.ts` f3abf1f, 2026-12-31; `planner.db.test.ts` a6169b7, 2026-12-24 | Yes: `planner.db.test.ts`. Changed since: `parent-language.db.test.ts`, `calendar-study.db.test.ts` | Newer here | Default | Built, not switched on: waits for the founder, as 03. The phone's calendar does not show the term |
| LE5.05 | `calendar.db.test.ts` fb54586, 2026-12-06 | Yes, all | Same | Default | Software and invented children only |
| LE5.06 | Names no test file | - | - | Default | Ease of use not tested with parents |
| LE5.07 | `calendar.db.test.ts` fb54586, 2026-12-06 | Yes, all | Same | Default | Software and invented children only |
| LE5.08 | `test-scope.db.test.ts` 5509e6c, 2026-12-25 | Yes, all | Same | `INTELLIGENT_HOME` on | (switch), web. Is it the right suggestion? Teacher (374) |
| LE5.09 | `study-holds.db.test.ts` 0257a32, 2026-12-31; `study-brain.db.test.ts` fa2855e, 2026-12-25 | Yes: `study-brain.db.test.ts`. Changed since: `study-holds.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE5.10 | `study.db.test.ts` 3900d6f, 2026-12-08 | Yes, all | Same | Default | Software and invented children only |
| LE5.11 | `study-plan.test.ts` 7c3c811, 2027-01-01 | Changed since: `study-plan.test.ts` | Newer here | Default | Software and invented children only |
| LE5.12 | `own-work.db.test.ts` fa778db, 2027-01-01 | Changed since: `own-work.db.test.ts` | Newer here | Default | Software and invented children only |
| LE5.13 | `full-journey.spec.ts` de0e3ed, 2027-01-01; `study-plan.test.ts` 7c3c811, 2027-01-01 | Changed since: `study-plan.test.ts`. Not part of it: `full-journey.spec.ts` | Newer here | Default | Software and invented children only |
| LE5.14 | `class-topics.db.test.ts` b58ec80, 2026-12-04 | Yes, all | Same | Default | Software and invented children only |
| LE5.15 | `planner.db.test.ts` a6169b7, 2026-12-24; `terms.db.test.ts` f3e2599, 2026-12-25 | Yes, all | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE5.16 | `grade-year.db.test.ts` b0b3444, 2026-12-24 | Yes, all | Same | Default | Software and invented children only |
| LE5.17 | `grade-year.db.test.ts` b0b3444, 2026-12-24 | Yes, all | Same | Default | Software and invented children only |
| LE5.18 | `calendar-study.db.test.ts` f3abf1f, 2026-12-31; `holidays.db.test.ts` 911b1a6, 2026-12-25 | Yes: `holidays.db.test.ts`. Changed since: `calendar-study.db.test.ts` | Newer here | Default | The holiday on both web calendars is built and tested with dates passed in; not switched on: waits for the founder, as 03 |
| LE5.19 | `calendar-study.db.test.ts` f3abf1f, 2026-12-31; `centre.db.test.ts` 8ca76bf, 2026-12-26 | Changed since: `calendar-study.db.test.ts`, `centre.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE5.20 | `notify.db.test.ts` eb37d44, 2027-01-01 | Changed since: `notify.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web. Words await the founder (392). No test presses the button on a real phone. Phone-app notifications are separate |
| LE5.21 | `parent-language.db.test.ts` 96b64c0, 2026-12-26; `ready.db.test.ts` ee6c676, 2027-01-01 | Changed since: `parent-language.db.test.ts`, `ready.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web. The Afrikaans needs a first-language reader (393) |
| LE5.22 | `readiness.test.ts` eb37d44, 2027-01-01; `study-plan.test.ts` 7c3c811, 2027-01-01 | Changed since: `readiness.test.ts`, `study-plan.test.ts` | Newer here | Default | Software and invented children only |
| LE5.23 | `calendar.db.test.ts` fb54586, 2026-12-06; `test-scope.db.test.ts` 5509e6c, 2026-12-25 | Yes, all | Same | Default | Software and invented children only |
| LE5.24 | `le-parent.spec.ts` 7511222, 2026-12-31; `parent-language.db.test.ts` 96b64c0, 2026-12-26 | Changed since: `le-parent.spec.ts`, `parent-language.db.test.ts` | Newer here | Default | The words wait for an Afrikaans reader (393) |
| LE5.25 | `le5-review-times.test.ts` b41829e, 2026-12-26; `home.db.test.ts` 61d1214, 2026-12-24; `study-holds.db.test.ts` 0257a32, 2026-12-31; `mobile-calendar.db.test.ts` b53d168, 2026-12-31; `mobile-same-as-web.db.test.ts` 82cdcf1, 2026-12-31 | Yes: `home.db.test.ts`. Changed since: `study-holds.db.test.ts`, `mobile-calendar.db.test.ts`, `mobile-same-as-web.db.test.ts`. New since: `le5-review-times.test.ts` | Newer here | Default | Different review clocks (memory challenge 7 days, missions 2/4/14/30, Brain 7/21); the table names 11 overlaps and disagreements, none changed. BLOCKED (teacher) |
| LE5.26 | Names no test file | - | - | Default | (teacher, real users) |
| LE6.01 | `intelligent-home.spec.ts` 46270c6, 2026-12-28 | Changed since: `intelligent-home.spec.ts` | Newer here | `INTELLIGENT_HOME` on | (switch, drafts on), web |
| LE6.02 | `homework.db.test.ts` c15d661, 2026-12-26 | Changed since: `homework.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE6.03 | `kinds.test.ts` 8867c1e, 2026-12-25 | Yes, all | Not there yet | Default | Photos (LE6.04). Methods: teacher (362, 420, 421) |
| LE6.04 | Names no test file | - | - | Default | (founder, lawyer; FD-0040) |
| LE6.05 | `intelligent-home.spec.ts` 46270c6, 2026-12-28 | Changed since: `intelligent-home.spec.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE6.06 | `intelligent-home.spec.ts` 46270c6, 2026-12-28; `homework.test.ts` 14e916a, 2026-12-26 | Changed since: `intelligent-home.spec.ts`, `homework.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch). Typed sums only |
| LE6.07 | `homework.test.ts` 14e916a, 2026-12-26 | Changed since: `homework.test.ts` | Newer here | Default | BLOCKED (teacher, 362) |
| LE6.08 | `homework.db.test.ts` c15d661, 2026-12-26 | Changed since: `homework.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web |
| LE6.09 | `homework.test.ts` 14e916a, 2026-12-26; `kinds.test.ts` 8867c1e, 2026-12-25; `own-answer.test.ts` 75ece13, 2026-12-25 | Yes: `kinds.test.ts`, `own-answer.test.ts`. Changed since: `homework.test.ts` | Newer here | Default | Methods not reviewed. BLOCKED (teacher, 362, 422, 427) |
| LE6.10 | `homework.test.ts` 14e916a, 2026-12-26 | Changed since: `homework.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE6.11 | `homework.db.test.ts` c15d661, 2026-12-26 | Changed since: `homework.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web |
| LE6.12 | `homework.db.test.ts` c15d661, 2026-12-26 | Changed since: `homework.db.test.ts` | Newer here | Default | Lessons are drafts. BLOCKED (teacher approval of content) |
| LE6.13 | `tutor-buddy.test.ts` 5c6ce2a, 2026-12-25 | Yes, all | Not there yet | Default | Whether children enjoy it is untested |
| LE6.14 | `intelligent-home.spec.ts` 46270c6, 2026-12-28 | Changed since: `intelligent-home.spec.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE6.15 | `homework.test.ts` 14e916a, 2026-12-26 | Changed since: `homework.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE6.16 | `homework.db.test.ts` c15d661, 2026-12-26 | Changed since: `homework.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE6.17 | `homework.db.test.ts` c15d661, 2026-12-26; `own-answer.test.ts` 75ece13, 2026-12-25 | Yes: `own-answer.test.ts`. Changed since: `homework.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web. When to offer it: teacher (391) |
| LE6.18 | `kinds.test.ts` 8867c1e, 2026-12-25; `mobile-same-as-web.db.test.ts` 82cdcf1, 2026-12-31 | Yes: `kinds.test.ts`. Changed since: `mobile-same-as-web.db.test.ts` | Newer here | Default | Between visits needs a new stored field (founder, lawyer; 362c) |
| LE6.19 | `homework.db.test.ts` c15d661, 2026-12-26 | Changed since: `homework.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE6.20 | `homework.test.ts` 14e916a, 2026-12-26; `kinds.test.ts` 8867c1e, 2026-12-25 | Yes: `kinds.test.ts`. Changed since: `homework.test.ts` | Newer here | Default | BLOCKED (teacher review; 423). Other subjects: a design only (426) |
| LE6.21 | Names no test file | - | - | Default | (founder, teacher) |
| LE6.22 | `guards.test.ts` f3e2599, 2026-12-25 | Yes, all | Newer here | Default | Packages' own insides are not read by the test |
| LE6.23 | `homework.test.ts` 14e916a, 2026-12-26 | Changed since: `homework.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), typed only. Photos: 04 |
| LE6.24 | `guards.test.ts` f3e2599, 2026-12-25 | Yes, all | Newer here | Default | The check for free-text boxes reads the website's code only |
| LE6.25 | `parent-language.db.test.ts` 96b64c0, 2026-12-26 | Changed since: `parent-language.db.test.ts` | Newer here | Default | Whether help was used is not stored (founder, lawyer; 362c) |
| LE6.26 | Names no test file | - | - | Default | (teacher, real users) |
| LE6.27 | `homework.db.test.ts` c15d661, 2026-12-26; `mobile-same-as-web.db.test.ts` 82cdcf1, 2026-12-31 | Changed since: `homework.db.test.ts`, `mobile-same-as-web.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch), web and phone server. Pictures of the method on the phone (381) |
| LE6.28 | `homework.db.test.ts` c15d661, 2026-12-26 | Changed since: `homework.db.test.ts` | Newer here | Default | Software and invented children only |
| LE7.01 | `full-journey.spec.ts` de0e3ed, 2027-01-01 | Not part of it: `full-journey.spec.ts` | Newer here | Default | Store phone builds leave it out. BLOCKED (founder, after review) |
| LE7.02 | Names no test file | - | - | Default | Not measured |
| LE7.03 | `kitchen.test.ts` 4768d9d, 2026-12-18 | Yes, all | Same | Default | Software and invented children only |
| LE7.04 | `pizza-shop.spec.ts` 7e1a610, 2026-12-26; `pizza-game.test.ts` 24e3e0f, 2026-12-26 | Yes: `pizza-game.test.ts`. Changed since: `pizza-shop.spec.ts` | Newer here | Default | web. Not yet seen on the hosted website; before 26 December it said "not ready here yet" |
| LE7.05 | `pizza-shop.spec.ts` 7e1a610, 2026-12-26; `pizza-game.test.ts` 24e3e0f, 2026-12-26 | Yes: `pizza-game.test.ts`. Changed since: `pizza-shop.spec.ts` | Newer here | Default | web. Not yet seen on the hosted website; before 26 December it said "not ready here yet" |
| LE7.06 | `pizza-bridge.test.cjs` 4768d9d, 2026-12-18; `game.db.test.ts` c6161e1, 2026-12-22 | Yes: `game.db.test.ts`. Not part of it: `pizza-bridge.test.cjs` | Same | Default | Software and invented children only |
| LE7.07 | `orders.test.ts` 6d0c217, 2026-12-18 | Yes, all | Same | Default | The entries exist; no teacher has reviewed them. The test does not show the fit with CAPS |
| LE7.08 | Names no test file | - | - | Default | BLOCKED (founder: no new games) |
| LE7.09 | `after-game.db.test.ts` f432493, 2026-12-26; `check-rests.db.test.ts` 0d3c9f1, 2026-12-25 | Yes: `check-rests.db.test.ts`. Changed since: `after-game.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch, web). Independent review found that a partly held topic could still start, and a second look that a sitting could begin alone and that "Practise again" kept no hold; all fixed and tested, the last two not yet reviewed again. A child's own "Start" on the topic page still opens every skill (founder, 403). On the phone the button still opens ordinary practice, so there a partly held topic gets no offer at all (402) |
| LE7.10 | `intelligent-home.spec.ts` 46270c6, 2026-12-28 | Changed since: `intelligent-home.spec.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE7.11 | `game.db.test.ts` c6161e1, 2026-12-22 | Yes, all | Same | Default | Software and invented children only |
| LE7.12 | `game.db.test.ts` c6161e1, 2026-12-22 | Yes, all | Same | Default | Software and invented children only |
| LE7.13 | `game.db.test.ts` c6161e1, 2026-12-22 | Yes, all | Same | Default | Software and invented children only |
| LE7.14 | Names no test file | - | - | Default | BLOCKED (teacher review) |
| LE7.15 | Names no test file | - | - | Default | BLOCKED (founder freeze, FD-0022). FD-0022 was replaced by FD-0092 on 25 December 2026; new games stay paused |
| LE7.16 | Names no test file | - | - | Default | (founder, lawyer) |
| LE7.17 | `calm-rewards.db.test.ts` 2f6c4e1, 2026-12-26 | Changed since: `calm-rewards.db.test.ts` | Not there yet | `INTELLIGENT_HOME` on | (switch). Still live with the switch off. Retiring it for good: founder and lawyer (320) |
| LE7.18 | `after-game.db.test.ts` f432493, 2026-12-26 | Changed since: `after-game.db.test.ts` | Not there yet | `INTELLIGENT_HOME` on | (switch). The website's copy of the real game was opened by hand in a browser with made-up replies; no browser test does this. The phone's shop still shows its Decor button, now with nothing behind it (402). Founder (252, 320) |
| LE7.19 | `guards.test.ts` f3e2599, 2026-12-25 | Yes, all | Newer here | Default | The rewards themselves (XP, dress-up): founder (320) |
| LE7.20 | `guards.test.ts` f3e2599, 2026-12-25 | Yes, all | Newer here | Default | The rewards themselves (XP, dress-up): founder (320) |
| LE7.21 | Names no test file | - | - | Default | (founder). Approval (395) |
| LE7.22 | `orders.test.ts` 6d0c217, 2026-12-18 | Yes, all | Same | Default | Software and invented children only |
| LE7.23 | Names no test file | - | - | Default | Phone store builds. BLOCKED (founder) |
| LE7.24 | `game.db.test.ts` c6161e1, 2026-12-22 | Yes, all | Same | Default | Software and invented children only |
| LE7.25 | Names no test file | - | - | Default | (founder, real users) |
| LE7.26 | Names no test file | - | - | Default | Software and invented children only |
| LE7.27 | `check-rests.db.test.ts` 0d3c9f1, 2026-12-25; `game.db.test.ts` c6161e1, 2026-12-22 | Yes, all | Newer here | `INTELLIGENT_HOME` on | (switch). FD-0088 does not name the game: founder to confirm (390) |
| LE7.28 | Names no test file | - | - | Default | Software and invented children only |
| LE7.29 | `devices.spec.ts` be768b2, 2027-01-01; `guards.test.ts` f3e2599, 2026-12-25 | Yes: `guards.test.ts`. New since: `devices.spec.ts` | Newer here | Default | File size and question speed are checked against proposed limits (395). A cheap phone was never measured, and the game itself was not measured on slow data. The app's own pages were, in a slowed browser on 26 December 2026 (2 seconds to answer, 400 kbit/s, processor 5 times slower): home about 7 s and 108 kB on a first visit |
| LE7.30 | `guards.test.ts` f3e2599, 2026-12-25 | Yes, all | Newer here | Default | A rule that is kept; it never finishes |
| LE8.01 | `parentArea.test.cjs` eb37d44, 2027-01-01; `mobile-parent.db.test.ts` eb37d44, 2027-01-01 | Changed since: `mobile-parent.db.test.ts`. Not part of it: `parentArea.test.cjs` | Not there yet | Default | Nobody can open the phone's parent area with real data: how a parent signs in there waits for the founder and a security review (430). Reading only (433). Not seen on a real phone |
| LE8.02 | `children.spec.ts` 3d5c1ff, 2026-12-31; `security.spec.ts` 0ef2596, 2026-12-03 | Yes: `security.spec.ts`. Changed since: `children.spec.ts` | Newer here | Default | Software and invented children only |
| LE8.03 | `parent-progress.db.test.ts` 836a035, 2026-12-27 | Changed since: `parent-progress.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch). VISUAL DESIGN GAP: rebuilt as a compact dashboard on branch `le8-parent-dashboard`; waits for the founder's approval of the pictures |
| LE8.04 | `dashboard.spec.ts` c7ac78c, 2026-12-23; `parent-progress.db.test.ts` 836a035, 2026-12-27 | Yes: `dashboard.spec.ts`. Changed since: `parent-progress.db.test.ts` | Newer here | Default | Software and invented children only |
| LE8.05 | `parent-progress.db.test.ts` 836a035, 2026-12-27 | Changed since: `parent-progress.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch). Teacher review: topic names such as "Calculations (context-free)" mean little to a parent and stay English on the Afrikaans page (names come from the content, not the page) |
| LE8.06 | `parent-progress.db.test.ts` 836a035, 2026-12-27 | Changed since: `parent-progress.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE8.07 | `fractions-brain.db.test.ts` 2d5dd30, 2026-12-08 | Yes, all | Same | Default | Causes are known only for Grade 6 fractions. BLOCKED (teacher approval of content) |
| LE8.08 | `parent-progress.db.test.ts` 836a035, 2026-12-27; `parent-update.db.test.ts` 84cd870, 2027-01-01 | Changed since: `parent-progress.db.test.ts`, `parent-update.db.test.ts` | Newer here | `B51_SLICE1`, `INTELLIGENT_HOME` on | (switch; its B51 part also B51_SLICE1). Grade 6 fractions only |
| LE8.09 | `parent-progress.db.test.ts` 836a035, 2026-12-27; `brain.test.ts` 2d5dd30, 2026-12-08 | Yes: `brain.test.ts`. Changed since: `parent-progress.db.test.ts` | Newer here | Default | Software and invented children only |
| LE8.10 | `parent-progress.db.test.ts` 836a035, 2026-12-27 | Changed since: `parent-progress.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE8.11 | `overview.test.ts` 027b413, 2026-12-26 | Changed since: `overview.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch). A line that joins results: which may be compared waits for a teacher (370) |
| LE8.12 | Names no test file | - | - | Default | (founder, lawyer) |
| LE8.13 | `guards.test.ts` f3e2599, 2026-12-25 | Yes, all | Newer here | Default | Software and invented children only |
| LE8.14 | `parent-progress.db.test.ts` 836a035, 2026-12-27 | Changed since: `parent-progress.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE8.15 | `parent-progress.db.test.ts` 836a035, 2026-12-27 | Changed since: `parent-progress.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE8.16 | `stage47.spec.ts` 7e1a610, 2026-12-26 | Changed since: `stage47.spec.ts` | Newer here | Default | web. English only: LE8.25; On the phone a parent can sign in only with `MOBILE_PARENT_AREA` on |
| LE8.17 | `study-plan.spec.ts` 7e1a610, 2026-12-26 | Changed since: `study-plan.spec.ts` | Newer here | Default | web. English only: LE8.25; On the phone a parent can sign in only with `MOBILE_PARENT_AREA` on |
| LE8.18 | Names no test file | - | - | `INTELLIGENT_HOME` on | (switch). What one child did there: nothing is stored until the founder and a lawyer decide (362c) |
| LE8.19 | `parent-progress.db.test.ts` 836a035, 2026-12-27 | Changed since: `parent-progress.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch). Game named as played, never as learning |
| LE8.20 | `ready.db.test.ts` ee6c676, 2027-01-01 | Changed since: `ready.db.test.ts` | Newer here | Default | web. On the phone a parent can sign in only with `MOBILE_PARENT_AREA` on |
| LE8.21 | `parent-progress.test.ts` 2ec64fe, 2026-12-26; `parent-update.test.ts` 623a091, 2026-12-25 | Yes: `parent-update.test.ts`. Changed since: `parent-progress.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE8.22 | `b51-learners.engine-regression.test.ts` 02cfd08, 2026-12-31; `earlier-first.db.test.ts` 0071515, 2026-12-30 | Changed since: `earlier-first.db.test.ts`. Not part of it: `b51-learners.engine-regression.test.ts` | Newer here | `B51_SLICE1`, `INTELLIGENT_HOME` on | (switch: B51_SLICE1). Default Brain: LE1.10 |
| LE8.23 | `notify.db.test.ts` eb37d44, 2027-01-01 | Changed since: `notify.db.test.ts` | Newer here | Default | web. On the phone a parent can sign in only with `MOBILE_PARENT_AREA` on |
| LE8.24 | `stage41.spec.ts` 7e1a610, 2026-12-26; `phone-link.db.test.ts` 890751b, 2026-12-07 | Yes: `phone-link.db.test.ts`. Changed since: `stage41.spec.ts` | Newer here | Default | A linked phone never expires by age; "Forget this phone" does not yet tell the server |
| LE8.25 | `bilingual.db.test.ts` fa9dd1a, 2026-12-25; `parent-language.db.test.ts` 96b64c0, 2026-12-26; `parent-progress.db.test.ts` 836a035, 2026-12-27 | Yes: `bilingual.db.test.ts`. Changed since: `parent-language.db.test.ts`, `parent-progress.db.test.ts` | Newer here | Default | Consent, download and delete words BLOCKED (lawyer, 393); marking-guide points, the national mistakes list and phone notifications still English (394); first-language reader (393, 432); for the same first-language reader: "self gewys" beside "alleen gewys", "Op pad" as a status (perhaps "Kom reg"), "jou" on the Homework Helper page where other pages say "u", and the new short lines in `progress/calm-words.ts` |
| LE8.26 | `parent-language.db.test.ts` 96b64c0, 2026-12-26 | Changed since: `parent-language.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch). On the account itself: BLOCKED (schema change, 394) |
| LE8.27 | `parent-account.spec.ts` 0d3c9f1, 2026-12-25 | Yes, all | Newer here | Default | Software and invented children only |
| LE8.28 | Names no test file | - | - | Default | (founder) |
| LE8.29 | `privacy.spec.ts` 7e1a610, 2026-12-26; `child-data.db.test.ts` a9a4ef1, 2026-12-28 | Changed since: `privacy.spec.ts`, `child-data.db.test.ts` | Newer here | Default | web. What shows after consent is withdrawn: lawyer (353); On the phone a parent can sign in only with `MOBILE_PARENT_AREA` on |
| LE8.30 | `authorization.db.test.ts` 6bd83b0, 2026-12-08; `parent-progress.db.test.ts` 836a035, 2026-12-27 | Yes: `authorization.db.test.ts`. Changed since: `parent-progress.db.test.ts` | Newer here | Default | Software and invented children only |
| LE8.31 | `full-journey.spec.ts` de0e3ed, 2027-01-01; `parent-progress.test.ts` 2ec64fe, 2026-12-26 | Changed since: `parent-progress.test.ts`. Not part of it: `full-journey.spec.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE8.32 | Names no test file | - | - | Default | (real users) |
| LE8.33 | `parentArea.test.cjs` eb37d44, 2027-01-01; `phone-words.test.ts` 042a3a5, 2026-12-26 | Changed since: `phone-words.test.ts`. Not part of it: `parentArea.test.cjs` | Not there yet | Default | BLOCKED (founder, 430) for real use. "What Wraggies knows", marking and changing the calendar are on the website only (433) |
| LE8.34 | `guards.test.ts` f3e2599, 2026-12-25; `config.b51.test.ts` 9ecced6, 2026-12-30; `config.test.ts` 15085ab, 2026-12-31 | Yes: `guards.test.ts`. Changed since: `config.b51.test.ts`, `config.test.ts` | Newer here | Default | Software and invented children only |
| LE8.35 | `overview.test.ts` 027b413, 2026-12-26 | Changed since: `overview.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch). As LE8.03: waits for the founder's approval of the pictures |
| LE8.36 | `overview.test.ts` 027b413, 2026-12-26 | Changed since: `overview.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch). A line over time (370); steps for other topics need their own evidence rules (371) |
| LE8.37 | `parent-progress.db.test.ts` 836a035, 2026-12-27 | Changed since: `parent-progress.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch). "This term": founder (375) |
| LE8.38 | `parent-progress.db.test.ts` 836a035, 2026-12-27 | Changed since: `parent-progress.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch). Afrikaans words: language reviewer (372); Teacher review: "Getting there" (How it is going) and "Getting it" (What Wraggies knows) name nearly the same thing |
| LE8.39 | `le-parent.spec.ts` 7511222, 2026-12-31 | Changed since: `le-parent.spec.ts` | Not there yet | `INTELLIGENT_HOME` on | (switch) |
| LE8.40 | `parent-progress.db.test.ts` 836a035, 2026-12-27 | Changed since: `parent-progress.db.test.ts` | Newer here | Default | BLOCKED (teacher must confirm the two numbers, 371) |
| LE8.41 | `parent-progress.db.test.ts` 836a035, 2026-12-27 | Changed since: `parent-progress.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE8.42 | `intelligent-home.spec.ts` 46270c6, 2026-12-28; `parent-progress.test.ts` 2ec64fe, 2026-12-26 | Changed since: `intelligent-home.spec.ts`, `parent-progress.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE8.43 | Names no test file | - | - | Default | Not tested with parents |
| LE8.44 | Names no test file | - | - | Default | (real users) |
| LE9.01 | Names no test file | - | - | Default | A document, not yet read by an independent reviewer |
| LE9.02 | `le-trace.test.ts` a5629bb, 2026-12-26 | Changed since: `le-trace.test.ts` | Not there yet | Default | Acceptance checks, decisions and issues are linked by hand (`le-trace.md` section 4). The older specifications are linked and read by an independent AI reader (`le9-older-specifications.md`); some long ones only in part, and the 250 links to CAR1 were not redone |
| LE9.03 | `le-trace.test.ts` a5629bb, 2026-12-26 | Changed since: `le-trace.test.ts` | Not there yet | Default | The acceptance check is the evidence named here, not a separate column |
| LE9.04 | `le-trace.test.ts` a5629bb, 2026-12-26 | Changed since: `le-trace.test.ts` | Not there yet | Default | Software and invented children only |
| LE9.05 | Names no test file | - | - | Default | BLOCKED (teacher) |
| LE9.06 | `brain.test.ts` 2d5dd30, 2026-12-08; `b51-learners.engine-regression.test.ts` 02cfd08, 2026-12-31 | Yes: `brain.test.ts`. Not part of it: `b51-learners.engine-regression.test.ts` | Newer here | Default | One slice, invented children. BLOCKED (content, teacher) |
| LE9.07 | `b51-demo.engine-regression.test.ts` 98e3616, 2026-12-30; `choose.test.ts` f5538c1, 2026-12-25 | Yes: `choose.test.ts`. Not part of it: `b51-demo.engine-regression.test.ts` | Newer here | `B51_SLICE1`, `INTELLIGENT_HOME` on | (switch: B51_SLICE1). Grade 6 fractions only |
| LE9.08 | Names no test file | - | - | Default | BLOCKED (teacher) |
| LE9.09 | `delivery.test.ts` 9760ac3, 2026-12-25; `participation.db.test.ts` b8b0437, 2026-12-25 | Yes, all | Same | `B51_SLICE1`, `INTELLIGENT_HOME` on | (switch: B51_SLICE1). Grade 6 fractions only |
| LE9.10 | `own-work.db.test.ts` fa778db, 2027-01-01; `fractions-brain.db.test.ts` 2d5dd30, 2026-12-08 | Yes: `fractions-brain.db.test.ts`. Changed since: `own-work.db.test.ts` | Newer here | Default | One test is Grade 6 fractions only; the other needs `INTELLIGENT_HOME` |
| LE9.11 | Names no test file | - | - | Default | BLOCKED (teacher, 357) |
| LE9.12 | `b51-learners.engine-regression.test.ts` 02cfd08, 2026-12-31 | Not part of it: `b51-learners.engine-regression.test.ts` | Newer here | `B51_SLICE1`, `INTELLIGENT_HOME` on | (switch: B51_SLICE1). Grade 6 fractions only. Must be run by name: not in the pull-request checks |
| LE9.13 | `policy-second-review.test.ts` c5ec63f, 2026-12-30; `b51-holds.db.test.ts` 0071515, 2026-12-30 | Changed since: `policy-second-review.test.ts`, `b51-holds.db.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch) |
| LE9.14 | `earlier-first.db.test.ts` 0071515, 2026-12-30; `practice-stop.db.test.ts` c6d0e92, 2026-12-25; `stop.db.test.ts` 0071515, 2026-12-30 | Yes: `practice-stop.db.test.ts`. Changed since: `earlier-first.db.test.ts`, `stop.db.test.ts` | Newer here | `B51_SLICE1`, `INTELLIGENT_HOME` on | (switch: B51_SLICE1). Open questions 354–360 before activation; default Brain as LE1.10 |
| LE9.15 | `b51-d3-d5.test.ts` b8b0437, 2026-12-25; `b51-demo.engine-regression.test.ts` 98e3616, 2026-12-30; `b51-learners.engine-regression.test.ts` 02cfd08, 2026-12-31; `b51-routes.engine-regression.test.ts` 98e3616, 2026-12-30; `b51-slice1-checks.test.ts` c5a0bd6, 2026-12-25; `b51-slice1.db.test.ts` 98e3616, 2026-12-30; `b51-slice1.engine-regression.test.ts` 996d106, 2026-12-25; `chronology.test.ts` b12f6ea, 2026-12-25; `corrected-checks.test.ts` 0e80d40, 2026-12-25; `default-known-defects.engine-regression.test.ts` 3c17b49, 2026-12-24; `default.db.test.ts` 3c17b49, 2026-12-24; `demo-family.engine-regression.test.ts` e19ece9, 2026-12-25; `known-defects-guard.db.test.ts` c4b1f5a, 2026-12-24; `newer.engine-regression.test.ts` af81105, 2026-12-22; `practice-block-cases.test.ts` 88cfc72, 2026-12-25 | Yes: `b51-d3-d5.test.ts`, `b51-slice1-checks.test.ts`, `chronology.test.ts`, `corrected-checks.test.ts`, `default.db.test.ts`, `known-defects-guard.db.test.ts`, `practice-block-cases.test.ts`. Changed since: `b51-slice1.db.test.ts`. Not part of it: `b51-demo.engine-regression.test.ts`, `b51-learners.engine-regression.test.ts`, `b51-routes.engine-regression.test.ts`, `b51-slice1.engine-regression.test.ts`, `default-known-defects.engine-regression.test.ts`, `demo-family.engine-regression.test.ts`, `newer.engine-regression.test.ts` | Newer here | Default | Checks of the newer engine versions are run by hand, not by GitHub |
| LE9.16 | Names no test file | - | - | Default | BLOCKED (teacher approval of content) |
| LE9.17 | Names no test file | - | - | Default | (teacher) |
| LE9.18 | Names no test file | - | - | Default | (language reviewer) |
| LE9.19 | `full-journey.spec.ts` de0e3ed, 2027-01-01; `le-parent.spec.ts` 7511222, 2026-12-31; `mobile-family-journey.db.test.ts` 3d119b1, 2027-01-01; `mobile-family-languages.db.test.ts` b0c25b9, 2026-12-29; `mobile-family-screens.db.test.ts` 3d119b1, 2027-01-01; `mobile-family-young.db.test.ts` b0c25b9, 2026-12-29 | Changed since: `le-parent.spec.ts`, `mobile-family-journey.db.test.ts`. New since: `mobile-family-languages.db.test.ts`, `mobile-family-screens.db.test.ts`, `mobile-family-young.db.test.ts`. Not part of it: `full-journey.spec.ts` | Newer here | `INTELLIGENT_HOME` on | (switch). Made-up children: no proof of learning. Website journey not in GitHub's checks. Phone screens are drawn by a test, not on a phone (no layout, sound or touch) |
| LE9.20 | Names no test file | - | - | Default | (real users) |
| LE9.21 | Names no test file | - | - | Default | (real users) |
| LE9.22 | Names no test file | - | - | Default | A line over time (370); first-language Afrikaans reader (372) |
| LE9.23 | `homework.db.test.ts` c15d661, 2026-12-26; `homework.test.ts` 14e916a, 2026-12-26 | Changed since: `homework.db.test.ts`, `homework.test.ts` | Newer here | `INTELLIGENT_HOME` on | (switch). Methods: teacher (362) |
| LE9.24 | `game.db.test.ts` c6161e1, 2026-12-22 | Yes, all | Same | Default | Rests: LE7.27 |
| LE9.25 | `after-test.db.test.ts` c47f0b0, 2026-12-31; `centre.db.test.ts` 8ca76bf, 2026-12-26; `practice-exam.db.test.ts` bf054d6, 2026-12-31 | Changed since: `after-test.db.test.ts`, `centre.db.test.ts`, `practice-exam.db.test.ts` | Newer here | Default | Teacher: patterns (412). Whether test answers may count: question 361 |
| LE9.26 | `devices.spec.ts` be768b2, 2027-01-01; `le-parent.spec.ts` 7511222, 2026-12-31 | Changed since: `le-parent.spec.ts`. New since: `devices.spec.ts` | Not there yet | Default | (real phones). Real phones have not been used (#35). Waiting times are measured, not judged: no limit is approved (395). On slow data a practice test question can be read about 6 seconds before a tap on it works (it says "One moment..."). With text twice as large a long home invitation ends in "..." |
| LE9.27 | `api-contract.test.cjs` f3abf1f, 2026-12-31; `mobile-practice.db.test.ts` c307bd8, 2027-01-01 | Changed since: `mobile-practice.db.test.ts`. Not part of it: `api-contract.test.cjs` | Newer here | Default | Switch off: the website's home and the phone still choose with different planners |
| LE9.28 | Names no test file | - | - | Default | (founder, listeners; #63) |
| LE9.29 | `authorization.db.test.ts` 6bd83b0, 2026-12-08 | Yes, all | Same | Default | Software and invented children only |
| LE9.30 | Names no test file | - | - | Default | (lawyer) |
| LE9.31 | `le-trace.test.ts` a5629bb, 2026-12-26 | Changed since: `le-trace.test.ts` | Not there yet | Default | Software and invented children only |
| LE9.32 | Names no test file | - | - | Default | (founder, researcher) |
| LE9.33 | Names no test file | - | - | Default | Software and invented children only |
| LE9.34 | Names no test file | - | - | Default | (founder) |
| LE9.35 | Names no test file | - | - | Default | (founder) |
| LE9.36 | `le-trace.test.ts` a5629bb, 2026-12-26 | Changed since: `le-trace.test.ts` | Not there yet | Default | LE9 section 13 also asks, for each row, for the research source and the device. Not there yet. Rows without a check or issue say "none found" |
| LE9.37 | `le-trace.test.ts` a5629bb, 2026-12-26 | Changed since: `le-trace.test.ts` | Not there yet | Default | Many verified rows name a test that is newer than that run or not part of it (`le-trace.md` gives the count). A finished full run on `le-complete`, and the results of the tests outside it, must be written down |
| LE9.38 | Names no test file | - | - | Default | (founder). The founder has not agreed to the list |
| LE9.39 | Names no test file | - | - | Default | Software and invented children only |
| LE9.40 | Names no test file | - | - | Default | (founder) |
<!-- prettier-ignore-end -->

## 3. Compared with CAR1

Hand-made in `docs/review/le-car1-links.json` by Claude, who also built the software; not yet checked by anyone else. CAR1 was written on 23 December 2026, before most of this work. **same** (42): Same subject. **partly** (65): Partly: it touches the subject, not the whole requirement. **closed** (23): CAR1 found it missing; built since. **gap** (26): CAR1 found a gap that is still open. **none** (23): Nothing in CAR1 near it.

### Where the register says "Verified" and a CAR1 finding is still true

These are findings, not corrections: no row's state was changed because of them. Each needs someone to look at the row again.

<!-- prettier-ignore-start -->
| Requirement | CAR1 | What does not fit | What would settle it | Seen in |
| --- | --- | --- | --- | --- |
| LE3.06 | EDI-01, EDI-14, ASM-16 | The register says Verified, with no limit. The only test named is the Brain's own, and `BRAIN_GRADES` is still Grade 6 only (fractions). The register's own rule of 25 December says that a requirement met only for Grade 6 fractions is 'partly done'. | Lower to 'partly done', or name a test for other work. | `src/learning/brain.test.ts`, `src/learning/fractions-brain.ts` |
| LE3.18 | EXP-14 | The register says Verified, with no switch. The calm end shows only with `INTELLIGENT_HOME` on. With it off, today's end screen shows XP and the next unlock, and the same test file checks that the 'good place to stop' line is not there. | Add '(switch)', as LE1.06 has. | `src/practice/session-end.db.test.ts`, `src/app/kids/practice/[sessionId]/page.tsx` |
| LE9.15 | EDI-24 | The register says Verified and 'permanent'. On GitHub the whole set of checks runs for the default Brain only. The same checks on the newer versions run by hand (`npm run test:engines`): no workflow names them. | Say so in the row, or run them regularly (#18). | `src/learning/engine-regression/newer.engine-regression.test.ts`, `.github/workflows/ci.yml` |
| LE9.27 | EXP-05, EXP-06 | The register says Verified, with no switch. The tests named show safe saving and carrying on. They do not compare the two homes. With the switch off, the website's home still plans a daily mission while the phone asks the tutor, so one child can be told two things. | Add that one plan on both needs the switch. | `src/lib/mobile-tutor.ts`, `src/app/kids/home/page.tsx` |
| LE9.10 | EDI-14, ASM-16 | The register says Verified, with no limit. One test named is for Grade 6 fractions, and the other applies only with `INTELLIGENT_HOME` on. CAR1 also notes that the default lesson steps accept 4 of 5 right in one sitting, which is weaker. | Lower to 'partly done', or add the limits. | `src/learning/fractions-brain.db.test.ts`, `src/exams/own-work.db.test.ts` |
| LE8.24 | SEC-09 | The register says Verified. Still true in the code: a linked phone never expires by age, and 'forget this phone' clears only the phone. The server keeps the link until the parent removes it on the website. | A small security decision: an end date, and unlinking from the phone. | `src/lib/family-device.ts`, `mobile/MobileAccess.js` |
| LE7.04, LE7.05 | EXP-01 | The register says Verified on the web. The browser test builds the game itself first. The website's own build on Vercel does not, and the stored game file is an empty stand-in, so a hosted page would say 'The game is not ready here yet'. The hosted page itself was not opened for this check. | Build the game in the website build, or add the limit to both rows. | `mobile/pizzaShopPreviewPayload.json`, `e2e/pizza-shop.spec.ts`, `scripts/vercel-build.ts` |
| LE7.07 | EXP-03 | The register quotes a test called 'has approved entries for all 28 grade and term cells'. The test only checks that each cell has at least one entry. CAR1 found no teacher review, and LE7.14 is 'partly done' for that reason. | Rename the test, and say that a teacher has not reviewed the fit. | `src/games/pizza/orders.test.ts` |
| LE4.19 | ASM-04, CUR-27 | The register says Verified. The test that no picture gives the answer away covers every maths question made by code. It does not read the 823 written questions that show a picture word (#25 is open). No leak is known. | Extend the test to written questions with a picture (#25). | `src/practice/picture-leaks.test.ts`, `src/questions/formats.ts` |
| LE8.16, LE8.17, LE8.20, LE8.23, LE8.29 | CAL-06, NAV-09, NAV-10, NAV-11, NAV-15, NAV-16, SEC-04, SEC-05 | The register adds 'web' where only the website is covered. These Verified rows do not have it. In the phone app no parent can sign in, so none of this can be used there. | Add 'web' to the five rows. | `mobile/ParentAreaPreview.js`, `e2e/stage47.spec.ts`, `e2e/study-plan.spec.ts`, `e2e/privacy.spec.ts`, `src/notifications/notify.db.test.ts` |
| LE1.02 | EXP-07, EDI-09 | The register says Verified, with no limit. The welcome is on the phone only, from Grade 4. On the website a first login is met by the planner's invitation, and only with `INTELLIGENT_HOME` on. (CAR1 already named this row.) | Add 'phone; web (switch)' and the grades. | `src/lib/mobile-welcome.db.test.ts`, `src/learning/planner/plan.test.ts` |
<!-- prettier-ignore-end -->

### The 179 requirements that CAR1 does not name

<!-- prettier-ignore-start -->
| Id | Nearest CAR1 items | Relation | Why |
| --- | --- | --- | --- |
| LE1.01 | LEX-02, EXP-05, EXP-06 | closed | CAR1 found two different 'next step' engines and no invitation. The home invitation with its equal alternative was built later (switch). |
| LE1.05 | EDI-27, ASM-16, ASM-17 | gap | CAR1: one planner is missing, and Brain levels exist for Grade 6 fractions only. The planner now exists. Test answers still do not reach the Brain. |
| LE1.09 | SEC-25, EXP-14, EXP-15, MAS-20 | partly | CAR1 found no leaderboards, chat or purchases, and lists XP, unlocks and dress-up as built. They still show with the switch off. |
| LE1.10 | EDI-19, EDI-20, EDI-21, EDI-22, EDI-23 | gap | The five #51 release blockers are still open in the default Brain. The register says so too. |
| LE2.01 | GFX-02, GFX-04, GFX-05 | partly | CAR1 records the older approved home look. It is older than the Sketchbook decision. |
| LE2.08 | NAV-04, EXP-22 | partly | CAR1 lists subject and topic choice as built. It has no item on freedom of choice itself. |
| LE2.11 | LNG-02, LNG-03, LNG-04, LNG-11 | gap | Both languages are built. Still true: no first-language reader has checked the words, and most phone words have no completeness test. |
| LE2.12 | NAV-02 | closed | CAR1 found double controls under the website's home. With the switch on, a browser test finds none of the old page. |
| LE2.15 | NAV-06, RSP-08, GFX-28 | gap | CAR1 lists experience, device and design audits that nobody has done. Trying it with learners still waits. |
| LE2.16 | LEX-01, NAV-02 | closed | CAR1: the invitation was not built. It is now on the first screen for every grade (switch). |
| LE2.17 | LEX-01, NAV-02 | closed | As LE2.16: the quiet alternative was built later (switch). |
| LE2.19 | LEX-07 | same | Same subject: approved direction, nothing measured, nothing built. |
| LE2.23 | LEX-01, SEC-25 | partly | CAR1's invitation item asks for an equal 'something else'. It says nothing on being punished for saying no. |
| LE3.06 | EDI-01, EDI-02, EDI-14 | same | Same subject. See the conflict about Grade 6 fractions. |
| LE3.14 | EDI-01, EDI-15, CUR-15, CUR-16 | same | CAR1 and the register agree: skill-level knowledge exists for Grade 6 fractions, and most subjects have no teaching journey. |
| LE3.17 | LEX-05, ASM-17 | closed | CAR1: My Progress was not built. It is now (switch, web). |
| LE3.18 | LEX-04, EXP-14 | same | CAR1: a meaningful end was not built. It is now, with the switch only. See the conflict. |
| LE3.22 | EDI-36 | same | CAR1's EDI-36 names the research programme (#52), whose sources are not in this repository. The CAR1 half is this file. |
| LE4.03 | EDI-27, ASM-11 | partly | CAR1 asks for one planner over all activities. Test answers are only compared with the Brain, never used. |
| LE4.04 | CUR-28, ASM-11 | same | CAR1 and the register agree: the patterns are built and no teacher has reviewed them. |
| LE4.05 | CUR-28, CUR-05 | partly | CAR1 lists where the test patterns differ from the 2027 assessment programme. It has no item on analysing past papers. |
| LE4.06 | CUR-19, CUR-02, CUR-12 | partly | CAR1 counts the bank and notes that no record of originality exists for each question. |
| LE4.07 | ASM-01, ASM-05, ASM-29 | partly | CAR1 covers the question formats. It has nothing on thinking levels. |
| LE4.09 | ASM-22, CUR-16 | partly | CAR1 covers how many different questions each objective has. It has nothing on two comparable papers. |
| LE4.15 | EDI-04, ASM-13 | gap | Still true: check-ups that look for the cause exist for few topics. |
| LE4.16 | ASM-11, EDI-27 | partly | CAR1 asks for one next step from one planner. The step after a test was built later (switch). |
| LE4.19 | ASM-04, ASM-10, MAS-14 | same | CAR1 agrees on hints and marks. See the conflict about pictures. |
| LE4.21 | NAV-08, NAV-20 | closed | CAR1: parent test pages are website only and in English. Afrikaans was added later (switch). |
| LE4.22 | CUR-28, LEX-06 | gap | Still true: Grades 1 to 3 have no exam pattern, and no teacher has set the lengths. |
| LE4.23 | CUR-15, CUR-17 | partly | CAR1 lists topics with no questions. Telling the child and parent was built later (switch). |
| LE4.25 | - | none | Areas searched: ASM, EDI, CUR, LEX. CAR1 has nothing on real school marks. |
| LE4.26 | ASM-11, NAV-08 | closed | CAR1: the phone had no tests. It now has the test and the same result words (switch). |
| LE5.07 | CAL-01, CAL-04 | same | CAR1 lists the family calendar and its topics as built on the website, and missing for a parent on the phone. |
| LE5.08 | - | none | Areas searched: CAL, NAV, CUR. CAR1 does not separate the school's scope from a suggested one. |
| LE5.11 | CAL-04, EXP-19 | partly | CAR1 lists the study plan as built on the website. It does not look at balance between subjects. |
| LE5.12 | CAL-04, EDI-27 | partly | CAR1 lists the study plan and the wish for one planner. It does not look at how the plan changes. |
| LE5.24 | CAL-02, CAL-04, NAV-09, NAV-20 | closed | CAR1: no calendar or plan on the phone, and English parent pages. The child's side and the Afrikaans pages came later. A parent still changes the calendar on the website only. |
| LE6.01 | EXP-17 | closed | CAR1 has one Homework Helper item, and says it is not built. It was built later (switch, drafts on). |
| LE6.02 | EXP-17 | closed | CAR1 has one Homework Helper item, and says it is not built. It was built later (switch, drafts on). |
| LE6.03 | EXP-17 | partly | CAR1 only says: typed first, no made-up answers. It has nothing on question kinds, solvers or methods. |
| LE6.04 | EXP-17 | partly | CAR1 only says that reading photographs comes later, after a legal and cost decision. |
| LE6.05 | EXP-17 | closed | CAR1 has one Homework Helper item, and says it is not built. It was built later (switch, drafts on). |
| LE6.06 | EXP-17 | closed | CAR1 has one Homework Helper item, and says it is not built. It was built later (switch, drafts on). |
| LE6.07 | EXP-17 | partly | CAR1 only says: typed first, no made-up answers. It has nothing on question kinds, solvers or methods. |
| LE6.08 | EXP-17 | closed | CAR1 has one Homework Helper item, and says it is not built. It was built later (switch, drafts on). |
| LE6.09 | EXP-17 | partly | CAR1 only says: typed first, no made-up answers. It has nothing on question kinds, solvers or methods. |
| LE6.10 | EXP-17 | closed | CAR1 has one Homework Helper item, and says it is not built. It was built later (switch, drafts on). |
| LE6.11 | EXP-17, EDI-27 | partly | CAR1 has the helper as not built, and separately asks for one planner. The link between them came later (switch). |
| LE6.12 | ITM-06, ITM-08, EXP-17 | partly | CAR1 lists the lessons and worked examples that the helper now uses again. They are still drafts. |
| LE6.13 | MAS-17, MAS-19 | partly | The helper shows the child's own buddy. Still true elsewhere: the website's lessons, tests and check-ups can show the lion as guide. |
| LE6.14 | EXP-17 | closed | CAR1 has one Homework Helper item, and says it is not built. It was built later (switch, drafts on). |
| LE6.15 | EXP-17 | closed | CAR1 has one Homework Helper item, and says it is not built. It was built later (switch, drafts on). |
| LE6.16 | ASM-15, EDI-02 | partly | CAR1 records the general rule that helped work is not independent. The helper follows it by storing nothing. |
| LE6.17 | EXP-17 | closed | CAR1 has one Homework Helper item, and says it is not built. It was built later (switch, drafts on). |
| LE6.18 | EDI-02, EDI-05 | partly | CAR1 covers when a repeated mistake counts in check-ups and practice. It has nothing on homework. |
| LE6.19 | ASM-15, ASM-20, MAS-14 | partly | CAR1 covers protected memory checks and independent work. It has nothing on homework. |
| LE6.20 | EXP-17 | partly | CAR1 only says: typed first, no made-up answers. It has nothing on question kinds, solvers or methods. |
| LE6.21 | EXP-17 | partly | CAR1 only says that reading photographs comes later, after a legal and cost decision. |
| LE6.22 | SEC-15, ASM-10 | partly | The website now has a test for new packages. The phone app's own package list still has no such test for trackers. |
| LE6.23 | SEC-01, EXP-17 | partly | CAR1 covers what may be stored about a child. Homework stores nothing. |
| LE6.24 | ASM-10, SEC-25 | same | CAR1 found no AI marking and no child chat. A test now keeps it so, on the website and the phone. |
| LE6.25 | - | none | Areas searched: NAV, EXP, ASM. CAR1 has nothing on telling parents about homework. |
| LE6.26 | - | none | Areas searched: EXP, EDI, GFX, RSP. CAR1's review items do not cover homework. |
| LE6.27 | EXP-17 | closed | CAR1 has one Homework Helper item, and says it is not built. It was built later (switch, drafts on). |
| LE6.28 | SEC-19, EXP-17 | partly | CAR1 covers the settings refused in production. The helper has its own test for that. |
| LE7.01 | EXP-01, EXP-02, EXP-13 | same | CAR1 and the register agree: one game, not in the phone's store build. |
| LE7.02 | EXP-01, ITM-31 | partly | CAR1 lists the game. It does not measure fun or learning. |
| LE7.03 | EXP-01, EXP-03 | partly | CAR1 lists the game as built. It does not look at the maths inside the play. |
| LE7.04 | EXP-01 | same | Same subject. See the conflict about the hosted website. |
| LE7.05 | EXP-01 | same | Same subject. See the conflict about the hosted website. |
| LE7.06 | EXP-01, EXP-04 | same | CAR1 records the same game on the website and the phone preview. |
| LE7.07 | EXP-03 | same | Same subject. See the conflict about the word 'approved'. |
| LE7.08 | EXP-13 | same | CAR1 and the register agree: only one game exists. |
| LE7.09 | EXP-01, EDI-27 | partly | CAR1 has no item on the game asking the Brain. It was built later (switch, web). |
| LE7.10 | NAV-02, EXP-01 | partly | CAR1 lists the way into the game. It has no item on choice. |
| LE7.11 | ASM-26 | same | CAR1 says the same: play never counts, only the separate check does. |
| LE7.12 | ASM-26 | same | CAR1 says the same: play never counts, only the separate check does. |
| LE7.13 | ASM-26, EXP-01 | partly | CAR1 lists the game's check. It does not look at hints inside the game. |
| LE7.14 | EXP-03 | gap | CAR1: no teacher review of the game is recorded. Still true. |
| LE7.15 | EXP-12 | same | CAR1 and the register agree: the world map is not built. |
| LE7.16 | - | none | Areas searched: EXP, MAS, SEC. CAR1's sticker items (ASM-25, EXP-16) are about check-ups, not discoveries. |
| LE7.17 | MAS-20, EXP-15, EXP-14 | partly | CAR1 lists dress-up as built on the website and notes the founder's decision to retire it. It is hidden with the switch on only. |
| LE7.18 | EXP-03 | same | CAR1 lists the star decorations as built and asks whether to retire them. The register says the same is half done. |
| LE7.19 | SEC-25 | same | CAR1 found none of these. A test now looks for them in the code. |
| LE7.20 | SEC-25 | same | CAR1 found none of these. A test now looks for them in the code. |
| LE7.21 | - | none | Areas searched: EXP, GFX, RSP. CAR1 has no standard for games. |
| LE7.22 | - | none | Areas searched: EXP, ASM, CUR. CAR1 does not look at how game orders are made. |
| LE7.23 | EXP-02, LNG-13, RSP-10 | gap | Still true: the store build has no game, and nobody has read its Afrikaans or tried it on a real phone. |
| LE7.24 | SEC-07 | same | CAR1 covers one family never seeing another's data, for the game's routes too. |
| LE7.25 | LEX-07 | partly | CAR1 only has measuring in general: approved direction, nothing built. |
| LE7.26 | EXP-13 | same | CAR1 agrees: no second game. |
| LE7.27 | ASM-26, EDI-20 | partly | CAR1 has the game's check and the bad-day stop as separate items. The game now asks the Brain first (switch). |
| LE7.28 | EXP-13, ITM-10 | partly | CAR1 names the freeze (#22) as the reason some work waits. |
| LE7.29 | - | none | Areas searched: EXP, RSP, MAS. CAR1's size item (MAS-24) is about pictures in the app, not the game. |
| LE7.30 | SEC-18, SEC-22 | same | CAR1 agrees: nothing is approved for production. |
| LE8.01 | NAV-06, NAV-17 | gap | CAR1: no parent area on the phone. One is now built, but for a made-up family only. Nobody can sign in to it. |
| LE8.02 | SEC-07, NAV-05 | partly | CAR1 covers the server checks. It has no item on the wall between child and parent screens. |
| LE8.03 | NAV-06, GFX-14 | partly | CAR1: a plain parent page with no Wraggies look. A new dashboard was built later and waits for the founder. |
| LE8.04 | NAV-06 | same | CAR1 lists the family page with every child as built on the website. |
| LE8.05 | NAV-07, ASM-16 | closed | CAR1: only Grade 6 fractions had a report by level. A dashboard for every subject came later (switch). |
| LE8.06 | NAV-07, ASM-16 | closed | CAR1: only Grade 6 fractions had a report by level. A dashboard for every subject came later (switch). |
| LE8.07 | NAV-07, EDI-01, EDI-05 | gap | Still true: causes are known for Grade 6 fractions only. |
| LE8.08 | NAV-07, EDI-29 | gap | Still true: teaching and its outcome are told for Grade 6 fractions only. |
| LE8.09 | EDI-02, NAV-07 | same | CAR1 records the same rule: 'not enough evidence' until there is enough. |
| LE8.10 | ITM-07, ASM-15 | closed | CAR1: parents did not see 'practised with help' apart. They do now (switch). |
| LE8.11 | NAV-07, ASM-22 | partly | CAR1 covers the reports and how much evidence is needed. It has nothing on graphs or before and after. |
| LE8.12 | - | none | Areas searched: NAV, ASM, SEC, LEX. CAR1 has nothing on school marks. |
| LE8.13 | - | none | Areas searched: NAV, ASM, SEC, LEX. CAR1 has nothing on school marks. |
| LE8.14 | NAV-06 | closed | CAR1: a few numbers for the week, and no monthly report anywhere. Both were built later (switch). |
| LE8.15 | NAV-06 | closed | CAR1: a few numbers for the week, and no monthly report anywhere. Both were built later (switch). |
| LE8.16 | CAL-06, ASM-12, NAV-10 | same | CAR1 lists it as built on the website and missing on the phone. |
| LE8.17 | NAV-09, CAL-01, CAL-04 | same | CAR1 lists it as built on the website and missing on the phone. |
| LE8.18 | - | none | Areas searched: NAV, EXP, ASM. CAR1 has the helper as not built and nothing for parents about it. |
| LE8.19 | - | none | Areas searched: NAV, EXP, ASM. CAR1 has nothing on telling parents about games. |
| LE8.20 | CAL-06, NAV-10 | same | CAR1 lists 'Help tonight' as built on the website and missing on the phone. |
| LE8.21 | EDI-22, EDI-29 | partly | CAR1 found the heads-up missing before some requests. That is still so in the default Brain. |
| LE8.22 | EDI-19, EDI-20, EDI-21, EDI-22 | gap | The #51 blockers are still open in the default Brain. The register says so too. |
| LE8.23 | NAV-11 | same | CAR1 lists the website's notifications as built, and none in the phone app. |
| LE8.24 | SEC-09, SEC-10, NAV-12, NAV-14 | same | Same subject. See the conflict about linked phones. |
| LE8.25 | NAV-20, LNG-09, LNG-16 | gap | CAR1: parent pages in English only. Most are in Afrikaans now. Legal words and emails still are not. |
| LE8.26 | - | none | Areas searched: LNG, NAV. CAR1 has the child's language and the parent's pages, not a choice of the parent's own. |
| LE8.27 | NAV-17, SEC-14 | same | CAR1 lists sign-up as built on the website. No real email service is chosen, so a hosted site cannot send the confirming email. |
| LE8.28 | - | none | Areas searched: NAV, SEC. CAR1 has nothing on subscription or payment. |
| LE8.29 | SEC-03, SEC-04, SEC-05, NAV-15, NAV-16 | same | CAR1 lists consent, download and delete as built on the website and missing on the phone. |
| LE8.30 | SEC-07 | same | Same tests. CAR1 adds: no trusted independent security review is recorded. Still true. |
| LE8.31 | EDI-29, CUR-29 | partly | CAR1 covers the parent's words. It also warns that parents may read 'no banner' as 'a teacher checked this'. That still waits. |
| LE8.32 | LEX-07 | partly | CAR1 only has measuring in general: approved direction, nothing built. |
| LE8.33 | NAV-06, NAV-07, NAV-08, NAV-09, NAV-10, NAV-12, NAV-13, NAV-14, NAV-15, NAV-16 | gap | CAR1 lists ten parent areas missing on the phone. Reading is now built for a made-up family. Real use is still missing. |
| LE8.34 | SEC-19, SEC-18 | same | CAR1 agrees: unsafe settings are refused in production. |
| LE8.35 | NAV-06, GFX-14 | partly | CAR1: a plain parent page with no Wraggies look. A new dashboard was built later and waits for the founder. |
| LE8.36 | NAV-07, ASM-22 | partly | CAR1 covers the reports and how much evidence is needed. It has nothing on graphs or before and after. |
| LE8.37 | - | none | Areas searched: NAV, ASM, EDI. CAR1 has nothing on choosing a subject or period. |
| LE8.38 | ASM-16, NAV-07 | partly | CAR1 covers the levels in words. It has nothing on showing them as groups. |
| LE8.39 | NAV-07, EDI-01 | partly | CAR1 covers the Grade 6 fractions report by skill. Records from the dashboard came later (switch). |
| LE8.40 | NAV-07, ASM-22 | partly | CAR1 covers the reports and how much evidence is needed. It has nothing on graphs or before and after. |
| LE8.41 | - | none | Areas searched: NAV, GFX, EDI. CAR1 does not judge how much a parent page says or in what order. |
| LE8.42 | - | none | Areas searched: NAV, GFX, EDI. CAR1 does not judge how much a parent page says or in what order. |
| LE8.43 | - | none | Areas searched: NAV, GFX, EDI. CAR1 does not judge how much a parent page says or in what order. |
| LE8.44 | - | none | Areas searched: NAV, GFX, LEX. CAR1's audit issue (#46) is named, but no item covers parents reading graphs. |
| LE9.01 | EDI-36, SEC-23 | partly | CAR1 has the independent review of the Brain and the release papers. It has no single way of checking. |
| LE9.02 | EDI-36 | same | CAR1's own links are candidate links, not a full comparison. This file adds the missing 179 rows. |
| LE9.03 | SEC-23 | partly | CAR1 found release papers with old statuses. It has no item on one row for each requirement. |
| LE9.04 | SEC-23 | partly | CAR1 found release papers with old statuses. It has no item on one row for each requirement. |
| LE9.05 | ASM-29, CUR-12, CUR-13 | gap | Still true: no teacher review of rules, questions or answers is recorded. |
| LE9.06 | EDI-04, EDI-26, EDI-36 | gap | Still true: independent evaluation of the diagnosis has not been recorded. |
| LE9.07 | EDI-25, EDI-26 | gap | Still true for the default Brain. The better choice exists behind a switch, for Grade 6 fractions. |
| LE9.08 | ITM-24, EDI-15, CUR-10 | gap | CAR1: live lessons were never checked against the teaching rules, and all journeys are drafts. |
| LE9.09 | ITM-24, ASM-15 | partly | CAR1: live lessons have no 'you try' part. Taking part is recorded behind a switch, for Grade 6 fractions. |
| LE9.10 | ASM-15, ASM-22, EDI-14 | same | Same subject. See the conflict about the default lesson steps. |
| LE9.11 | ASM-20, ASM-21 | gap | Still true: later checks work, and the transfer check is off. |
| LE9.12 | EDI-35, EDI-24 | partly | CAR1 covers simulated children. It has nothing on a range of learning needs. |
| LE9.13 | EDI-26, EDI-22 | partly | CAR1 records requests made too early in the default Brain. Those are fixed behind a switch only. |
| LE9.14 | EDI-19, EDI-20, EDI-21, EDI-22, EDI-23 | gap | The five #51 blockers are still open in the default Brain. The register says so too. |
| LE9.15 | EDI-24, ASM-27 | same | Same subject. See the conflict about running by hand. |
| LE9.16 | CUR-15, CUR-16, CUR-17, EDI-15 | gap | CAR1 lists the gaps by grade and subject. They are still uneven. |
| LE9.17 | EDI-15, CUR-28 | partly | CAR1 covers journeys and test patterns. It has nothing on a method for each subject. |
| LE9.18 | LNG-06, LNG-10, LNG-11 | gap | Still true: no first-language Afrikaans reader has checked the content. |
| LE9.19 | - | none | Areas searched: NAV, SEC, EDI, RSP. CAR1's audit issue (#46) is named, but no item covers a made-up family's whole journey. |
| LE9.20 | RSP-06, RSP-08, MAS-16 | gap | Still true: no real device or screen-reader check by a person is recorded. |
| LE9.21 | - | none | Areas searched: NAV, GFX, RSP. CAR1 has nothing on parents trying the app. |
| LE9.22 | NAV-07, GFX-14 | partly | CAR1 covers the reports and the plain look. It has nothing on graphs. |
| LE9.23 | EXP-17 | partly | CAR1 has the helper as not built, so it checked no answers. |
| LE9.24 | ASM-26 | same | CAR1 says the same: play never counts, only the separate check does. |
| LE9.25 | ASM-11, ASM-12, CUR-28 | partly | CAR1 covers the tests and patterns. It does not judge whether a mark may be trusted. |
| LE9.26 | RSP-08, RSP-11, MAS-11 | gap | Still true: no real phone or tablet check is recorded. |
| LE9.27 | NAV-01, EXP-05 | same | Same subject. See the conflict about two home pages. |
| LE9.28 | ITM-25, RDG-20, RDG-21, LNG-14 | gap | Still true: no recordings exist, and the phone has no player. |
| LE9.29 | SEC-07, SEC-08, SEC-24 | gap | The tests exist. Still true: no trusted independent security review, and nothing technical on record that keeps a real family off the preview. |
| LE9.30 | SEC-16, SEC-03 | same | CAR1 and the register agree: a lawyer has not checked it. |
| LE9.31 | - | none | Areas searched: EDI, SEC, ASM. CAR1 keeps 'built' and 'verified' apart but has no item on kinds of evidence. |
| LE9.32 | LEX-07, EDI-36 | partly | CAR1 only has measuring and the research programme in general. Nothing is built or approved for real children. |
| LE9.33 | LEX-07, EDI-36 | partly | CAR1 only has measuring and the research programme in general. Nothing is built or approved for real children. |
| LE9.34 | LEX-07, EDI-36 | partly | CAR1 only has measuring and the research programme in general. Nothing is built or approved for real children. |
| LE9.35 | LEX-07, EDI-36 | partly | CAR1 only has measuring and the research programme in general. Nothing is built or approved for real children. |
| LE9.36 | SEC-23 | partly | CAR1 found old statuses in the release papers. It has no item on a commit and date for each row. |
| LE9.37 | SEC-23 | partly | CAR1 found old statuses in the release papers. It has no item on a commit and date for each row. |
| LE9.38 | SEC-18, SEC-23 | partly | CAR1 lists what must be ready before a real family. It has no classes of failure. |
| LE9.39 | - | none | Areas searched: SEC, EDI. CAR1 follows the same rule (it links issues) but has no item on it. |
| LE9.40 | SEC-18, SEC-22 | same | CAR1 agrees: production is approved for nothing. |
<!-- prettier-ignore-end -->

## 4. Acceptance checks, founder decisions and issues for each row

Hand-made in `docs/review/le-row-links.json` by Claude, who also built the software; not yet checked by anyone else. A link means "about the same subject". It does **not** mean that the check has passed, that the decision approves the finished work, or that the issue is done.

- **Acceptance checks** are the numbered checks in the LE documents (100: 84 in LE2 to LE8 and 16 in LE9). They are proposed checks. LE1 has no numbers, so LE1-1 to LE1-7 are our own numbers for its points, in the order they stand.
- **Decisions** are in `docs/decisions/register.md`. All requirements also rest on the founder's approval of LE1 to LE9 themselves, which has no FD number.
- **Issues:** #67 follows all 250 requirements together. It is named in a row only where it speaks about that requirement itself.
- **"none found"** means that we read the lists and found nothing that clearly fits. It is a gap to look at, not a mistake in the row.
- **Still missing for LE9.36:** the research source of each row (private research, #52, was not read) and the device each check was done on.

<!-- prettier-ignore-start -->
| Kind of link | Rows with one or more | Rows with "none found" | Links |
| --- | --- | --- | --- |
| Acceptance checks | 246 | 4 | 288 |
| Founder decisions | 116 | 134 | 146 |
| GitHub issues | 126 | 124 | 150 |
| Any of the three | 249 | 1 | 584 |
<!-- prettier-ignore-end -->

**Acceptance checks that no row points to:** none.

<!-- prettier-ignore-start -->
| Id | Requirement | Acceptance checks | Founder decisions | Issues |
| --- | --- | --- | --- | --- |
| LE1.01 | Guide, keep choice | LE1-2 | FD-0064 | #38 |
| LE1.02 | Welcoming first login | LE1-1 | none found | none found |
| LE1.03 | Recommendation + six destinations | LE1-2 | FD-0064, FD-0079 | #38 |
| LE1.04 | Homework, Calendar, Exam Centre accessible | LE1-3 | none found | none found |
| LE1.05 | Shared intelligence | LE1-4 | FD-0064 | #38 |
| LE1.06 | Meaningful session end | LE1-5 | none found | none found |
| LE1.07 | Holidays voluntary, no compulsory mission | LE1-5, LE1-6 | FD-0079 | #70 |
| LE1.08 | Adapt by grade | LE1-7 | FD-0026 | #63 |
| LE1.09 | No manipulation | LE1-5 | FD-0011, FD-0012 | #70 |
| LE1.10 | Safeguards authoritative | LE1-4 | FD-0067, FD-0069 | #51 |
| LE2.01 | 3D identity | LE2-AC06 | FD-0077, FD-0079, FD-0080 | #66, #70 |
| LE2.02 | One primary invitation | LE2-AC01, LE2-AC03 | FD-0079 | #38 |
| LE2.03 | Six destinations | LE2-AC03 | FD-0079 | none found |
| LE2.04 | Study in My Calendar | none found | FD-0079 | #67 |
| LE2.05 | My Progress | LE2-AC03 | none found | none found |
| LE2.06 | Assessments only when grounded | LE2-AC01, LE2-AC03 | none found | none found |
| LE2.07 | Brain governs recommendations | LE2-AC02, LE2-AC05 | FD-0064 | #38 |
| LE2.08 | Freedom of choice | LE2-AC03, LE2-AC07 | FD-0064 | #38 |
| LE2.09 | Safeguards override | LE2-AC02 | FD-0079, FD-0087, FD-0088 | #51 |
| LE2.10 | Grade adaptation | LE2-AC04, LE2-AC06 | none found | #63 |
| LE2.11 | Bilingual | LE2-AC06 | FD-0016 | none found |
| LE2.12 | No clutter | LE2-AC03 | FD-0079 | none found |
| LE2.13 | Holiday, session endings | LE2-AC01, LE2-AC03 | FD-0079 | #70 |
| LE2.14 | Same on phone and web | LE2-AC05 | FD-0016 | #4, #70 |
| LE2.15 | Software + usability tests | LE2-AC09 | none found | none found |
| LE2.16 | Prominent, inviting | LE2-AC03 | none found | none found |
| LE2.17 | Alternatives quiet | LE2-AC03 | none found | none found |
| LE2.18 | Measure acceptance | LE2-AC08 | none found | none found |
| LE2.19 | Engagement beside learning | LE2-AC08, LE2-AC09 | none found | none found |
| LE2.20 | Validate across ages | LE2-AC09 | none found | none found |
| LE2.21 | Personal mascot invitation | LE2-AC01, LE2-AC04 | none found | none found |
| LE2.22 | Focal, no gate | LE2-AC03 | none found | none found |
| LE2.23 | No coercion | LE2-AC03 | FD-0012 | none found |
| LE2.24 | Test voluntary uptake | LE2-AC09 | none found | none found |
| LE3.01 | Both routes use the Brain | LE3-AC01 | FD-0064 | #38 |
| LE3.02 | Right subjects | LE3-AC01 | FD-0005 | none found |
| LE3.03 | Recommendation inside a subject | LE3-AC01 | FD-0064 | #38 |
| LE3.04 | Class topic, voluntary | LE3-AC02 | FD-0064 | #38 |
| LE3.05 | Teach, practise, check, challenge | LE3-AC04, LE3-AC05 | none found | #6 |
| LE3.06 | No needless teaching | LE9-AC03 | FD-0064 | #38 |
| LE3.07 | Enough evidence first | LE3-AC03 | FD-0032, FD-0033 | #43 |
| LE3.08 | Never invent a misconception | LE3-AC03 | FD-0032 | none found |
| LE3.09 | Interactive teaching | LE3-AC04 | FD-0028 | #67 |
| LE3.10 | What, why and how | LE3-AC04 | FD-0028 | #67 |
| LE3.11 | Real participation | LE3-AC04 | FD-0078, FD-0085 | #51, #67 |
| LE3.12 | Assisted vs independent | LE3-AC04, LE3-AC05 | FD-0077, FD-0085 | none found |
| LE3.13 | Verify, retain, transfer | LE3-AC05 | FD-0032 | #43 |
| LE3.14 | All CAPS subjects | LE3-AC07 | FD-0068 | #52 |
| LE3.15 | Developmental presentation | LE3-AC08 | FD-0026 | #63, #67 |
| LE3.16 | Purposeful practice | none found | FD-0035 | none found |
| LE3.17 | Honest feedback | LE3-AC09 | none found | none found |
| LE3.18 | Calm endings | LE3-AC09 | none found | none found |
| LE3.19 | Read-aloud, bilingual, parity | LE3-AC08 | FD-0016, FD-0026 | #4, #63 |
| LE3.20 | Safeguards, holds | LE3-AC06 | FD-0037, FD-0069, FD-0087, FD-0088 | #51, #70 |
| LE3.21 | Real improvement | LE3-AC10 | FD-0068 | #52 |
| LE3.22 | CAR1 reconciliation | LE9-AC01 | FD-0068 | #52, #60 |
| LE4.01 | Exam Centre | LE4-AC01 | none found | none found |
| LE4.02 | Topic revision, papers, mocks | LE4-AC01 | none found | #70 |
| LE4.03 | Brain link | LE4-AC08 | FD-0064 | #38 |
| LE4.04 | Reviewed blueprints | LE4-AC02 | FD-0005 | none found |
| LE4.05 | SA exam analysis | LE4-AC02 | none found | #70 |
| LE4.06 | Original questions | none found | none found | none found |
| LE4.07 | Formats, difficulty | LE4-AC02 | none found | none found |
| LE4.08 | Marks, memo | LE4-AC02, LE4-AC06 | none found | none found |
| LE4.09 | Fresh papers | LE4-AC04 | none found | #70 |
| LE4.10 | Supported vs independent | LE4-AC05 | FD-0077 | none found |
| LE4.11 | Recorded dates and scope | LE4-AC01, LE4-AC08 | none found | none found |
| LE4.12 | Practise without an event | LE4-AC01 | none found | #67 |
| LE4.13 | Adapt preparation | LE4-AC08 | FD-0064 | #38 |
| LE4.14 | Topic/question analysis | LE4-AC09 | none found | none found |
| LE4.15 | Investigate, do not diagnose | LE4-AC09 | FD-0032 | none found |
| LE4.16 | Result leads to teaching | LE4-AC09 | none found | #70 |
| LE4.17 | Fresh proof of improvement | LE4-AC09 | none found | none found |
| LE4.18 | Deterministic/human marking | LE4-AC06 | FD-0002 | none found |
| LE4.19 | No hints or answers | LE4-AC05 | FD-0077 | #25 |
| LE4.20 | Speed is not evidence | LE4-AC05 | FD-0031 | none found |
| LE4.21 | Parent reporting | LE4-AC10 | none found | #67 |
| LE4.22 | Developmental | LE4-AC11 | none found | #70 |
| LE4.23 | Say coverage gaps | LE4-AC03, LE4-AC10 | none found | none found |
| LE4.24 | Teacher quality review | LE4-AC02, LE4-AC11 | FD-0004 | none found |
| LE4.25 | School effect | LE4-AC12 | FD-0068 | #52 |
| LE4.26 | Safeguards, parity | LE4-AC03, LE4-AC07, LE4-AC11 | FD-0016 | #4, #67 |
| LE5.01 | My Calendar | LE2-AC07 | none found | none found |
| LE5.02 | Study inside it | none found | FD-0079 | #67 |
| LE5.03 | Verified SA calendar | LE5-AC01 | none found | #20, #70 |
| LE5.04 | Term vs class vs child | LE5-AC01, LE5-AC05 | FD-0064 | #38, #70 |
| LE5.05 | Event kinds | LE5-AC02 | none found | none found |
| LE5.06 | Simple for parents | LE5-AC02 | none found | none found |
| LE5.07 | Topic scope | LE5-AC02 | none found | none found |
| LE5.08 | Confirmed vs suggested scope | LE5-AC02 | none found | none found |
| LE5.09 | Plan through the Brain | LE5-AC03 | FD-0064 | #38 |
| LE5.10 | Available time | LE5-AC04 | none found | none found |
| LE5.11 | Balance subjects | LE5-AC04 | none found | none found |
| LE5.12 | Adapt to evidence | LE5-AC04 | FD-0064 | #38 |
| LE5.13 | Missed sessions | LE5-AC04 | none found | #67 |
| LE5.14 | Class-topic control | LE5-AC05 | FD-0064 | #38 |
| LE5.15 | Carry over terms | LE5-AC05 | FD-0064 | #38 |
| LE5.16 | Grade change by parent | LE5-AC06 | none found | none found |
| LE5.17 | History kept | LE5-AC06 | none found | none found |
| LE5.18 | Holidays, rest | LE5-AC07 | none found | #67, #70 |
| LE5.19 | LE4 link | LE5-AC08 | none found | none found |
| LE5.20 | Reminders | LE5-AC09 | none found | #70 |
| LE5.21 | Parent preparation info | LE5-AC08 | none found | #67 |
| LE5.22 | Say too little time | LE5-AC04 | none found | none found |
| LE5.23 | Isolation | LE5-AC10 | FD-0003 | #34 |
| LE5.24 | Bilingual, parity | LE5-AC11 | FD-0016 | #4, #67 |
| LE5.25 | One authority | LE5-AC03 | FD-0064, FD-0079 | #38 |
| LE5.26 | Validation | LE5-AC12 | none found | none found |
| LE6.01 | Core destination | LE6-AC01 | FD-0041 | #36 |
| LE6.02 | Understanding first | LE6-AC06 | none found | none found |
| LE6.03 | Typed, structured, later photo | LE6-AC01 | FD-0040, FD-0092 | #36 |
| LE6.04 | Photos processed locally | LE6-AC10 | FD-0040 | #36 |
| LE6.05 | Confirm the question first | LE6-AC02 | none found | none found |
| LE6.06 | Say when unsure | LE6-AC02 | none found | none found |
| LE6.07 | Validated question registry | LE6-AC03 | none found | none found |
| LE6.08 | Verified / conceptual / unsupported | LE6-AC05 | none found | none found |
| LE6.09 | Exact solvers, reviewed methods | LE6-AC04 | none found | none found |
| LE6.10 | Never an unverified answer | LE6-AC04 | none found | none found |
| LE6.11 | Brain link | LE6-AC08 | FD-0064 | #38 |
| LE6.12 | Reuse teaching | LE6-AC06 | none found | none found |
| LE6.13 | Personal mascot | LE6-AC06 | none found | none found |
| LE6.14 | Participation | LE6-AC06 | none found | none found |
| LE6.15 | Never do the homework | LE6-AC06 | none found | none found |
| LE6.16 | Assisted is not mastery | LE6-AC07 | none found | none found |
| LE6.17 | Fresh check after | LE6-AC07 | none found | none found |
| LE6.18 | Recurring difficulties | LE6-AC07 | none found | none found |
| LE6.19 | Protect checks | LE6-AC07 | none found | none found |
| LE6.20 | More formats and subjects | LE6-AC03 | none found | #70 |
| LE6.21 | Bilingual recognition | LE6-AC02, LE6-AC11 | FD-0040 | none found |
| LE6.22 | No paid outside AI | LE6-AC09 | FD-0002 | none found |
| LE6.23 | Protect inputs | LE6-AC10 | FD-0003, FD-0040 | #34, #36 |
| LE6.24 | No AI chat or AI marking | LE6-AC09 | FD-0002 | none found |
| LE6.25 | Parent insight | LE6-AC12 | none found | #70 |
| LE6.26 | Independent validation | LE6-AC11, LE6-AC13 | none found | none found |
| LE6.27 | Bilingual, phone and web | LE6-AC12 | FD-0016 | #4 |
| LE6.28 | Keep restrictions | LE6-AC09, LE6-AC13 | FD-0040, FD-0092 | #36 |
| LE7.01 | World destination | LE7-AC01 | none found | #41 |
| LE7.02 | Voluntary fun + learning | LE7-AC04 | none found | none found |
| LE7.03 | Maths in play | LE7-AC04 | none found | none found |
| LE7.04 | Direct access | LE7-AC01 | none found | none found |
| LE7.05 | Pizza Shop as flagship | LE7-AC02 | FD-0021, FD-0092 | #41 |
| LE7.06 | Reuse | LE7-AC02 | none found | #41 |
| LE7.07 | Curriculum fit | LE7-AC03 | none found | none found |
| LE7.08 | Varied experiences | LE7-AC11 | none found | none found |
| LE7.09 | Brain link | LE7-AC06 | FD-0064 | #38, #70 |
| LE7.10 | Choice | LE7-AC01 | none found | none found |
| LE7.11 | Game is not evidence | LE7-AC05, LE7-AC06 | none found | none found |
| LE7.12 | Fresh check | LE7-AC06 | none found | none found |
| LE7.13 | Feedback and help | LE7-AC04 | none found | none found |
| LE7.14 | Grades 1–7 | LE7-AC04 | none found | none found |
| LE7.15 | Exploratory world | LE7-AC01 | FD-0022 (replaced), FD-0092 | #22 |
| LE7.16 | Discovery records | LE7-AC08 | none found | none found |
| LE7.17 | No dress-up economy | LE7-AC07 | FD-0011 | #70 |
| LE7.18 | Retire decorations | LE7-AC07 | FD-0011 | #70 |
| LE7.19 | No gambling or leaderboards | LE7-AC08 | FD-0012 | none found |
| LE7.20 | No streaks or pressure | LE7-AC08 | FD-0012 | none found |
| LE7.21 | Game standard | LE7-AC11 | none found | #70 |
| LE7.22 | Scenario generation | LE7-AC03 | none found | none found |
| LE7.23 | Bilingual, parity | LE7-AC04, LE7-AC10 | FD-0016 | #4, #41 |
| LE7.24 | Privacy | LE7-AC09 | FD-0003 | none found |
| LE7.25 | Evaluation | LE7-AC12 | none found | none found |
| LE7.26 | No new games yet | LE7-AC11 | FD-0092 | #22 |
| LE7.27 | Safeguards | LE7-AC05, LE7-AC06 | none found | none found |
| LE7.28 | Freezes held | LE7-AC11 | FD-0022 (replaced), FD-0092 | #22 |
| LE7.29 | Maintainable | LE7-AC10, LE7-AC11 | none found | none found |
| LE7.30 | No unapproved activation | LE7-AC09, LE7-AC11 | FD-0009, FD-0092 | none found |
| LE8.01 | Parent Centre, both platforms | LE8-AC01 | none found | #70 |
| LE8.02 | Parent/child separation | LE8-AC01, LE8-AC12 | none found | none found |
| LE8.03 | Concise home | LE8-AC02 | none found | #67, #70 |
| LE8.04 | Several children | LE8-AC02, LE8-AC12 | none found | none found |
| LE8.05 | Subject progress | LE8-AC04 | none found | none found |
| LE8.06 | Coverage vs understanding | LE8-AC04 | none found | none found |
| LE8.07 | Difficulties explained | LE8-AC04, LE8-AC10 | FD-0032, FD-0033 | none found |
| LE8.08 | Teaching and outcome | LE8-AC06 | FD-0078 | none found |
| LE8.09 | Uncertainty | LE8-AC03, LE8-AC04 | FD-0001, FD-0089 | none found |
| LE8.10 | Assisted vs alone | LE8-AC04 | FD-0085 | none found |
| LE8.11 | Comparable trend | LE8-AC05 | none found | #67 |
| LE8.12 | School results | LE8-AC11 | none found | none found |
| LE8.13 | Kept separate | LE8-AC11 | none found | none found |
| LE8.14 | Weekly report | LE8-AC08 | none found | none found |
| LE8.15 | Monthly summary | LE8-AC08 | none found | none found |
| LE8.16 | Exam readiness | LE8-AC09 | none found | none found |
| LE8.17 | Calendar/study | LE8-AC09 | none found | none found |
| LE8.18 | Homework | LE8-AC11 | none found | none found |
| LE8.19 | Game value | LE8-AC11 | none found | none found |
| LE8.20 | Practical help | LE8-AC10 | FD-0078 | #68 |
| LE8.21 | Info vs request | LE8-AC10 | FD-0078 | none found |
| LE8.22 | Stopping, escalation | LE8-AC10 | FD-0071, FD-0084 | #51 |
| LE8.23 | Notifications | LE8-AC08 | none found | none found |
| LE8.24 | Family and devices | LE8-AC12 | none found | none found |
| LE8.25 | Bilingual parent | LE8-AC13 | none found | #27, #70 |
| LE8.26 | Parent's own language | LE8-AC13 | none found | #27 |
| LE8.27 | Onboarding | LE8-AC14 | none found | #46 |
| LE8.28 | Subscription | LE8-AC14 | none found | #37 |
| LE8.29 | Data rights | LE8-AC12 | FD-0003 | #34 |
| LE8.30 | Isolation | LE8-AC01, LE8-AC12 | FD-0003 | none found |
| LE8.31 | No false claims | LE8-AC05, LE8-AC10 | FD-0068 | none found |
| LE8.32 | Value study | LE8-AC16 | none found | none found |
| LE8.33 | Phone parity | LE8-AC01, LE8-AC13 | FD-0016 | #4, #70 |
| LE8.34 | Release safeguards | LE8-AC16 | FD-0009 | #8 |
| LE8.35 | Visual dashboard | LE8-AC02 | none found | #67, #70 |
| LE8.36 | Improvement graphs | LE8-AC02, LE8-AC05 | none found | #67 |
| LE8.37 | Filters | LE8-AC03 | none found | #67 |
| LE8.38 | Visual states | LE8-AC04 | FD-0089 | #67 |
| LE8.39 | Concept records | LE8-AC06 | none found | #67 |
| LE8.40 | Before and after teaching | LE8-AC05 | none found | #67 |
| LE8.41 | Disclosure | LE8-AC07 | none found | #67 |
| LE8.42 | Improved / doing / you | LE8-AC07 | none found | #67 |
| LE8.43 | Less text | LE8-AC02 | none found | #67 |
| LE8.44 | Comprehension study | LE8-AC15 | none found | #67 |
| LE9.01 | One verification framework | LE9-AC01, LE9-AC15 | none found | #67 |
| LE9.02 | Reconcile with CAR1 | LE9-AC01 | none found | #60, #67 |
| LE9.03 | Requirement-level traceability | LE9-AC01, LE9-AC15 | none found | #67 |
| LE9.04 | Keep states apart | LE9-AC15 | FD-0090 | none found |
| LE9.05 | Educational accuracy | LE9-AC03, LE9-AC16 | none found | #7 |
| LE9.06 | Diagnosis and uncertainty | LE9-AC02 | FD-0032, FD-0033 | #43 |
| LE9.07 | Choice of intervention | LE9-AC02 | none found | none found |
| LE9.08 | Teaching quality | LE9-AC03 | FD-0028 | none found |
| LE9.09 | Participation | LE9-AC03 | FD-0085 | none found |
| LE9.10 | Independent understanding | LE9-AC04 | FD-0081 | #43 |
| LE9.11 | Retention and transfer | LE9-AC04 | FD-0032, FD-0086 | #43 |
| LE9.12 | Diverse learners | LE1-6, LE9-AC02 | FD-0086 | none found |
| LE9.13 | Act, and do not act | LE9-AC03 | FD-0064 | #38 |
| LE9.14 | Brain safeguards | LE9-AC05 | FD-0070, FD-0072 | #51 |
| LE9.15 | Regression across versions | LE9-AC05 | FD-0069 | #51 |
| LE9.16 | Coverage Grades 1–7 | LE9-AC06 | FD-0005, FD-0006 | #7, #30 |
| LE9.17 | Subject methods | LE9-AC06, LE3-AC07 | FD-0068 | #52 |
| LE9.18 | Bilingual accuracy | LE9-AC06 | FD-0016 | #29 |
| LE9.19 | Synthetic family journey | LE9-AC07 | none found | #46 |
| LE9.20 | Child usability | LE9-AC10 | none found | #32 |
| LE9.21 | Parent usability | LE9-AC09 | none found | none found |
| LE9.22 | Parent graphs and states | LE9-AC09 | none found | #67 |
| LE9.23 | Homework accuracy | LE9-AC08 | none found | #36 |
| LE9.24 | Game evidence boundary | LE9-AC08 | none found | #41 |
| LE9.25 | Exam validity, preparation | LE9-AC07 | none found | none found |
| LE9.26 | Devices, performance | LE9-AC10 | none found | #35 |
| LE9.27 | Backend, recovery | LE9-AC10 | none found | none found |
| LE9.28 | Audio | LE9-AC06, LE9-AC10 | FD-0026 | #63 |
| LE9.29 | Safety, sign-in, isolation | LE9-AC11 | FD-0003 | none found |
| LE9.30 | Consent and law | LE9-AC11 | FD-0003, FD-0013 | #33, #34 |
| LE9.31 | Kinds of evidence apart | LE9-AC12 | FD-0004 | none found |
| LE9.32 | Evaluation protocols | LE9-AC12, LE9-AC13 | FD-0068 | #52 |
| LE9.33 | No unapproved child research | LE9-AC13 | FD-0068 | none found |
| LE9.34 | Long-term evaluation | LE9-AC13 | FD-0068 | #52 |
| LE9.35 | Outcomes apart | LE9-AC14 | none found | none found |
| LE9.36 | Permanent verification register | LE9-AC15 | none found | #67 |
| LE9.37 | Evidence against exact builds | LE9-AC15 | none found | none found |
| LE9.38 | Release-blocking failures | LE9-AC16 | FD-0071 | #48, #51 |
| LE9.39 | Reuse existing process | LE9-AC01, LE9-AC15 | FD-0063 | none found |
| LE9.40 | Founder release approval | LE9-AC16 | FD-0009 | #8, #48 |
<!-- prettier-ignore-end -->

### The issues named above

Titles and states as on GitHub on 26 December 2026. They are not updated by the script.

<!-- prettier-ignore-start -->
| Issue | Title | State then |
| --- | --- | --- |
| #4 | Permanent Wraggies design standard — phone, tablet and web parity | open |
| #6 | Educational intelligence: identify and teach on the same day | open |
| #7 | Curriculum and content quality | open |
| #8 | Infrastructure, security and release requirements before any real family | open |
| #20 | Academic-calendar branch: two held migrations and the active-version filter | open |
| #22 | Founder question: does the 18 December freeze list still apply? | closed |
| #25 | Answer shown in the picture: fix across the whole question bank | open |
| #27 | Decision: Afrikaans wording for parents' journey messages | open |
| #29 | Afrikaans first-language teacher review of the Life Skills corrections (open question 290) | open |
| #30 | Depth top-up: at least 8 different questions per app-assessable objective | open |
| #32 | Touch targets below 48 px (35–44 px buttons) | open |
| #33 | South African hosting for the live app and database | open |
| #34 | Legal review: consent, retention and children's privacy (POPIA) | open |
| #35 | Store builds and device tests (iPhone, Android, tablets) | open |
| #36 | Homework Helper (typed questions first) | open |
| #37 | Business and commercial (details on the private board only) | open |
| #38 | Adaptive topic progression: one topic planner for tutor, welcome, Today's Mission and recommendations (FD-0064) | open |
| #41 | Pizza Shop on the phone app: packaging, game data, normal navigation and device check (release requirement) | open |
| #43 | Independent Educational Brain evaluation (ChatGPT) | open |
| #46 | Customer experience audit (ChatGPT) | open |
| #48 | Commercial release readiness audit (ChatGPT) | open |
| #51 | Engines v4.4 and v4.5: correct the teaching safeguards before either is on by default (FD-0067, FD-0069) | open |
| #52 | Learning Science Research Programme (ChatGPT, permanent) | open |
| #60 | CAR1 — Comprehensive App Reconciliation: inventory and gap analysis | open |
| #63 | Teaching audio and read-aloud (FD-0026): one tracked item, planning only | open |
| #66 | Sketchbook learner-facing rollout (SK-1 to SK-5) | open |
| #67 | LE1–LE9 and LEC1: functional requirements traceability and queued follow-ups | open |
| #68 | Optional parent-child reinforcement activity (FD-0078; future, not in A-B51-3) | open |
| #70 | Founder decisions — learner experience safeguards and parent progress wording | open |
<!-- prettier-ignore-end -->
