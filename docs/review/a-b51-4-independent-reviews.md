# A-B51-4: independent reviews of the v4.3-b51 slice (25 December 2026)

Two fresh AI reviewers that did not write the code read commit dc11411 (read-only; no files
changed). Neither is ChatGPT, Astra or a teacher. All children in the evidence are simulated.

| Review      | Verdict                 |
| ----------- | ----------------------- |
| Technical   | ACCEPT WITH FIXES       |
| Educational | **REJECT as it stands** |

**A-B51-3 and A-B51-4 are therefore not accepted. `B51_SLICE1` stays off.**

What the reviews found sound: with the switch off nothing changes; data safety, marking and answer
keys; and no claim of understanding from thin evidence.

## Still open: these block acceptance (the Brain's decisions; not built yet)

1. **Critical. A child with a used-up teaching window gets no practice at all.** A new journey counts
   on the learning days of earlier ones (`firstWindow`, policy.ts). From about 15 to 21 used days,
   practice and checks alone run too few times or never, and a request for a grown-up can be
   recorded on the very day an explanation worked. The approved D6 says "a checkpoint is not a
   referral deadline". Direction: used days bring the _review_ forward and never remove teaching or
   checking; never a request when no check alone was asked in this journey. How long practice then
   runs is a founder decision (question 347).
   Tests to add: 15 and 25 used days, wrong until explanation B then right: no request, more than 0
   checks alone, B not failed; 25 used days and everything right: independent confirmed.
2. **High. Explanation B is chosen at the window end but not given in that journey.** The review
   records outcome (a) with B chosen, the journey ends, and the next one can start with the
   explanation that worked before instead. The day-12 review already shows the right pattern.
   Test: right everywhere except 1 check in 3: B is given.
3. **High. After two failed memory checks (question 107) a request can come with B never tried**: the
   review there is told that nothing remains. Direction: tell it what remains, and teach it first.
   Whether B suits forgetting is a teacher question (question 348).
   Test: right except at later checks: B delivered before any request.

After these: all v4.3-b51 suites and the demonstration again, then a targeted re-review.

## Fixed after the reviews, with tests

- After consent is withdrawn, a finished journey showed the older request, which asks the parent to
  teach. It now shows no request.
- After a child stopped for the day, "practise more" on the same skill was still offered. It is now
  refused on the card, on the server and by the tutor.
- An answer saved at the moment a request closed its journey could show an error page. It is now
  handled as a change, also when the database ends one of two crossing saves.
- The request said the child "has not yet shown it without help" of a child who had. Now worded
  truthfully in English and Afrikaans (the Afrikaans needs a human reviewer).
- "Planned next" kept naming an explanation already given.
- A journey closed by a request on the same skill could tell the parent there was nothing to do.

The technical reviewer re-checked these fixes (623a091): **ACCEPT WITH FIXES**. Its two code points
are fixed: the phone's card now also says that the child stopped, and "done this before" also counts
earlier times on the same difficulty (no test covers the earlier-time case yet). Still open: status and history lines after consent is
withdrawn (question 353); the phone app must hide "Practise more" when `stopped` is set; and the
test that extra practice is refused after a stop has no control showing it would otherwise start
(question 336). The educational reviewer has not re-checked anything yet.

## Newer-engine suite for v4.3-b51 (run locally: GitHub CI does not run it)

78 checks: 71 pass, 7 fail, on 3 question orders and both tie orders. The 7 failures are two checks:

- "no grown-up is called in before the earlier idea is taught, checked, and the original skill
  reassessed" (4 of 6 runs);
- "the bad-day stop holds: never practice again straight after one with nothing right" (3 of 6).

Both are known #51 blockers of v4.3. v4.3-b51 does not fix them, and they stay release blockers.

## Second reviews (b926322, 25 December 2026)

| Review      | Verdict on b926322                                         |
| ----------- | ---------------------------------------------------------- |
| Technical   | ACCEPT WITH FIXES (six findings)                           |
| Educational | **REJECT**, much narrower: four blocking, five to fix next |

Every finding was reproduced with a failing test before it was corrected
(`b51/policy-second-review.test.ts`, `b51/stop.db.test.ts`, `b51/earlier-first.db.test.ts`,
`mobile/tests/tutorFlow.test.cjs`).

Blocking, corrected: the engine went back to explanation A after B had cured a returned mix-up; a
request could rest on work with help only; coming back after 50 days away could bring a request;
one answer was enough to say "the same mix-up came back".

Also corrected: "still improving" said of a child steady at half right; days used before still
counting after "can do it alone"; another mix-up at a memory check called forgetting (now "we don't
know yet why", question 358); a second journey on the same skill offered after a stop; an earlier
idea whose explanations all failed made a journey wait for ever; the switch going off left a waiting
journey stuck; the phone failed on a sitting stopped elsewhere; a hidden lesson could be answered as
read; the practice stop read the whole history of every child. Recorded journeys must now replay to
the same conclusions (`b51/recorded.test.ts`).

One finding was answered by correcting the specification, not the behaviour: after forgetting, the
other explanation is given only when teaching the same one again also fails at its own review.

Two older assertions changed with this, because they pinned the fault: "the same request as v4.3" at
day 12, and "never a check alone" before a request (the latter was marked "for review").
The v4.3, v4.4 and v4.5 standards did not change.

**Not accepted until these corrections are independently verified.**

## Third reviews (6f0fa8c, 25 December 2026)

| Review      | Verdict on 6f0fa8c                                                            |
| ----------- | ----------------------------------------------------------------------------- |
| Technical   | ACCEPT WITH FIXES (two to fix before acceptance, one test, two small)         |
| Educational | **REJECT**, one blocking finding, brought in by the second round's correction |

Both reviews confirmed the second round's corrections, apart from the points below. Each was
reproduced with a failing test first (11 of the new policy tests fail on 6f0fa8c).

- **N1 (blocking).** A child who gets everything wrong and practises once or twice a week got no
  request, and both explanations then counted as failed, so nothing was left. The checks alone that
  follow a review (c) now run to their end instead of stopping at the teaching's six weeks (they
  have six weeks of their own).
- **N2.** When those checks go well, or are never finished, the review is set aside and no longer
  counts against the explanations.
- **S1.** An earlier idea that shows only while those checks are asked is now taught and checked
  first; no request goes out while it is open.
- **S2.** An old finished card no longer hides the "go back a step" that a waiting journey needs.
- **S3.** The recorded journeys use the rules the app stores (the pack's own), cover the missing
  kinds (20 journeys) and check what the Brain asks next part-way.
- **S4, N3.** Open questions 359 and 358. **N4** joins question 354.
- **S5.** A third older assertion changed in the second round: in `b51/earlier-first.test.ts`,
  "the original goes well" now also answers the later memory checks correctly, because failed memory
  checks can lead to a request of their own.

**Not accepted until these corrections are independently verified.**

## Fourth educational review (a4ce415, 25 December 2026): ACCEPT WITH FIXES

For the bounded Grade 6 fractions slice behind its off switch. AI review, not teacher approval.
N1, N2, S1 and the Afrikaans wording are closed: 0 of 1,500 random children were left without both
teaching and a request over up to 8 journeys (269 on 6f0fa8c).

- **P1 (fix before activation), corrected.** The third round had made "away" longer than the
  child's longest earlier gap, so one holiday switched the protection off for the next: a request
  could go out on the day of return, on old answers. The extra condition is removed; two tests that
  failed before now pass, and N1 stays closed without it.
- **P2, P3.** Children who practise seldom, and the parent's words for them: question 360.
- A break in the middle of the last questions: question 355 item 7.

## Fourth technical review (a4ce415, 25 December 2026): ACCEPT WITH FIXES

S1, S2, S3 and S5 are closed; S4 is question 359. v4.3, v4.4 and v4.5 behaved the same in 6,000
random journeys each. No request while an earlier idea was open (0 of 9,883; 72 on 6f0fa8c).

- **T1 (fix before acceptance), corrected.** The same fault as P1, found independently.
- **T2, corrected.** The recorded journeys now hold two with a review set aside.

## Technical confirmation (57e78de, 25 December 2026): ACCEPT

For the bounded slice, behind its off switch. T1 and T2 are closed. In 20,000 random journeys, 0
requests rested on a last check 7 or more days old (43 on a4ce415), 0 came while an earlier idea was
open, and none ended without an ending. No child was locked out in 3,000 random chains. v4.3, v4.4
and v4.5 behaved the same in 6,000 random journeys each.

- One more change, found by this review and recorded here: the note of a question 107 request now
  says "why is not known yet, and no teaching approved for that is left to try here" when the cause
  is unknown. It changes no decision.
- Children who practise every 9 days or less: question 360, to be answered before activation.

## Two more faults, found by the long simulations on 57e78de (25 December 2026)

Neither was found by the reviews. Both concern the made-up child Lerato-B, who has two journeys
open on one skill.

- **An outdated mix-up in a request (question 300).** The request named a mix-up she had stopped
  showing 18 days earlier. It now says what the newer answers show, or that the reason is not known
  yet (`b51/outdated-mix-up.test.ts`: 4 of 7 failed before; the parent page through real sittings:
  `b51/parent-update.db.test.ts`).
- **The stop after a bad practice came off too easily (question 299).** A right answer alone in one
  journey lifted it; the other journey's sitting then went with nothing right, and practice was
  offered straight after it, on five days in a row. Such a sitting now brings the stop back
  (`b51/practice-stop.db.test.ts`: failed before, with three controls).

## Fifth review (78379d6, 25 December 2026): ACCEPT WITH FIXES

For the bounded slice, behind its off switch; AI review, not teacher approval. No blocking finding.
In 8,000 random children per version, answers, days and decisions did not change for v4.3, v4.4,
v4.5 or v4.3-b51 (only the words of a request). In 20,000 random histories the practice stop was
never looser, stricter in 500, and one later right answer alone always lifted it.

- **A1, corrected.** Afrikaans parents still read only the outdated mix-up.
- **A2, corrected.** One early sighting after the last explanation kept the outdated mix-up in a
  request weeks later. The latest six answers now decide (`progress.recent`, an existing number).
  This replaces an older case of our own test that had pinned the fault.
- **A3, corrected.** The checker believed the app's own word about which mix-up shows now. It now
  needs the stored answers to show it clearly.
- Whether three wrong answers in a memory check should bring the practice stop back, as they do
  now, is added to question 299.

## Two reviews of the whole candidate (25 December 2026)

AI reviews, not teacher approval. Both read the difference with the shared branch and wrote their
own checks.

- **6e12878, every new switch off: safe to integrate after fixes.** 38,000 replayed journeys gave
  no difference for v4, v4.3, v4.4 or v4.5. Four findings were corrected in 295dc85, two of them our
  own mistakes: a frozen file had been edited, and "Ready for the test?" had changed without a
  switch. Left open: the labels on the parent's child page still count repeated questions
  (question 361).
- **295dc85: ACCEPT with the switches off; ACCEPT WITH FIXES with them on.** The Brain's rests,
  question 351 and the curriculum filter were accepted. Four sentences for parents went further than
  the records and were corrected with tests: a test card said "Ready" while the Brain said still
  hard; a week with only a practice test read "did not practise"; an earlier month with teaching
  read "no lessons"; and two hard sessions on one afternoon read "over several days". The rule behind
  "needs more teaching" was not changed: at least two sessions and most answers wrong, so one good
  and one bad session on one day can be enough. A teacher should confirm that.
- **59b3340 (re-check of those corrections): ACCEPT with the switches off; ACCEPT WITH FIXES with
  them on.** All four were closed. The corrections had brought in smaller faults of their own, fixed
  next: a sentence sent parents to the wrong page for test marks; a sitting only opened counted as
  teaching; a journey on an older curriculum version could disappear; "not practised yet" was said
  of a topic with check-up work; and one month could list a lesson but not mention other teaching.
- **e558321 (last re-check): ACCEPT with the switches off, and ACCEPT with them on for made-up
  children in the preview.** All six points were closed. Four small points stay open, to be done with
  the next change to these pages and before real families:
  - with every skill strong, one ordinary practice briefly lowers the test card from "Nearly there"
    to "Too early to tell" (two bring "Ready"); it errs on the careful side;
  - the current week can point to the other page for teaching that is already listed;
  - that pointer can appear for a guided sitting the other page does not tell about;
  - the explanation of "Nearly there" speaks of two practice sessions, also for a child who showed it
    in check-ups.
  - _26 December 2026: all four are corrected on `le-next`. The pointer now shows only when the other
    page tells of a journey this page does not (`week/elsewhere.ts`). One case is left: a guided
    sitting without a journey, for a child who also has another, finished journey._
  - Before a second curriculum version with the same skill codes is loaded: decide which name an
    older journey shows.
