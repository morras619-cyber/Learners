# The learning experience: direction and stages (founder decisions, 6 December 2026)

**Status: direction approved by the founder (6 December 2026). Each stage below gets its own
detailed plan, which the founder reviews and approves before any building starts.**

## The goal

Learners should be an app that children genuinely enjoy coming back to, while giving parents
evidence that their children are learning and improving. We aim for voluntary return,
meaningful learning and better mastery, **not** the most screen time: a child who learns well
in 12 minutes has done as well as one who spends 40.

The founder's research notes (motivation, learning science, game design) are the starting
point. They name three needs to design for: **competence** (I can do this), **autonomy** (I have
choices) and **relatedness** (I feel supported). The studies they cite have not yet been
checked against the original papers; they are not quoted as fact in these documents until they
are (see "Open").

## Decisions

1. **Hybrid experience:** an adventure map with lessons and challenges, and later educational
   mini-games where they really teach something.
2. **All three reward types, in one system:** dressing up the child's animal, building and
   decorating the child's own world, and a collection of achievements that stand for things
   the child has learned.
3. **One personal companion:** the animal the child picked during set-up goes with them
   everywhere and reacts to what they actually did (mistakes, improvement, mastery).

## Rules for every stage (on top of CLAUDE.md)

- **The game never locks the curriculum.** A child can always practise what their class is
  doing, whatever their progress on the map. The map unlocks scenery, areas and decorations,
  never topics.
- **Grades 1-7:** playful for the youngest, never childish for Grades 6-7.
- **The 12 animals** (lion, giraffe, elephant, zebra, rhino, hippo, leopard, penguin, turtle,
  owl, butterfly, dolphin) are the only characters. No new characters without approval.
- **Rewards are cosmetic or stand for real learning.** No gambling-style or random rewards, no
  time pressure in normal learning, no streaks to lose, no leaderboards, no purchases, no
  rewards for time spent. Effort counts too: a child who needs more practice still earns.
- **New content** follows draft -> review -> teacher approval, with the prototype banner until
  approved.
- **Privacy first:** no outside analytics or trackers, nothing collected that is not needed,
  every new stored field in `docs/data-inventory.md`.
- **Nothing breaks:** new features work with the parent dashboard, calendar, study plans,
  practice tests and the check-ups.
- **Built for a phone app later** (open question 73): mobile-first, big touch targets, light
  pages.

## Stages (in this order; each: plan, approval, build, check, report, stop)

**Founder decision, 6 December 2026 (open question 74): content and game stages alternate,
with a coverage target before launch.** After Stage 32, measured coverage was 413 of 1,060
topics (39%) with practice questions: Grades 1-3 Maths only; Grades 4-7 Maths, Natural
Sciences, Technology and Social Sciences complete; English half (the other half is listening and
longer writing, classroom only); Afrikaans Home Language half in Grades 4-5 and none in Grades
6-7; Afrikaans First Additional Language, Life Skills, Life Orientation, EMS and Creative Arts
none. So game work does not run ahead of the content children need.

**After Stage 33** (re-measured 7 December 2026, the same way: topics with at least one
practice question): **461 of 1,060 topics (43%)**. Afrikaans Home Language and Afrikaans First
Additional Language Grades 4-7 now match English: practice for every reading and language topic
(32 topics each), with listening, speaking and longer writing classroom only. Still none: Grades
1-3 English and Afrikaans, Life Skills, Life Orientation, EMS and Creative Arts.

| Stage | Kind    | Work                                                                                                                                                                                                                                                                                                                                                                   |
| ----- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 32    | Game    | **Daily missions:** "Today's adventure" - **done**                                                                                                                                                                                                                                                                                                                     |
| 33    | Content | **Afrikaans Home Language Grades 6-7 and Afrikaans First Additional Language Grades 4-7** (the paused 30c onwards) - **done**                                                                                                                                                                                                                                          |
| 34    | Game    | **Different activity types:** quick challenge, memory challenge, mastery challenge, puzzles - **done**                                                                                                                                                                                                                                                                 |
| 35    | Content | **Grades 1-3 English Home Language** (founder decision, 7 December 2026: moved forward; plan in `stage-35-grade1-3-english-hl.md`) - **done**                                                                                                                                                                                                                          |
| 36    | Content | **Grades 1-2 English First Additional Language** (founder decision, 7 December 2026: moved forward; plan in `stage-36-grade1-2-english-fal.md`; no Grade 3 ATP published) - **done**                                                                                                                                                                                   |
| 37    | Game    | **Character artwork and companion reactions** (the artwork refresh; 12 animals, expressions; our own code drawings for now, real artwork files swap in later; plan in `stage-37-character-artwork.md`) - **done**                                                                                                                                                      |
| 38    | Content | **Life Skills Grades 4-6; Grade 7 Life Orientation, EMS and Creative Arts theory** (founder decision, 7 December 2026: next, before 37; plan in `stage-38-life-skills-lo-ems-creative-arts.md`); then Grades 1-3 Afrikaans and Life Skills - **done**                                                                                                                  |
| 39    | Content | **Grades 1-3 Life Skills** (plan in `stage-39-40-grade1-3-life-skills-and-afrikaans.md`) - **done**                                                                                                                                                                                                                                                                    |
| 40    | Content | **Grades 1-3 Afrikaans Huistaal (1-2) and Eerste Addisionele Taal (1-3)** (same plan) - **done**                                                                                                                                                                                                                                                                       |
| 41    | Product | **Children's own phones:** a parent links a child's phone with a one-time code or QR code; two home-screen apps, Learners and Learners Kids (founder request, 7 December 2026; plan in `stage-41-child-phone-linking.md`) - **done**                                                                                                                                   |
| 42    | Game    | **Learning world map:** a region per subject; areas open as the child learns (never locking topics; plan in `stage-42-learning-world-map.md`, waiting for approval)                                                                                                                                                                                                    |
| 43    | Game    | **Collections and the animal's home:** achievements for things learned; decorating, cosmetic only                                                                                                                                                                                                                                                                      |
| 44    | Game    | **Age-adapted look:** Grades 1-3 (discovery), 4-5 (adventure), 6-7 (mastery), same parts underneath                                                                                                                                                                                                                                                                    |
| 45    | Game    | **In-house measurement:** return rates, finished sessions, built from our own data, after the lawyer review                                                                                                                                                                                                                                                            |
| 46    | Product | **Written answers in practice tests:** typed answers the app marks only when certain; a grown-up marks the rest with a memo; no AI (founder request, 7 December 2026; plan in `stage-46-written-answers-in-practice-tests.md`) - **done**                                                                                                                              |
| 47    | Product | **Ready for the test:** the parent's "Ready for Friday?" card, a "Where are we?" check and a dress rehearsal, "Help tonight" notes, notifications on the phone (no paid email) (founder order, 8 December 2026: 47, then 48, then 42; plan in `stage-47-ready-for-the-test.md`, approved 8 December 2026; **done**, approved 8 December 2026)                          |
| 48    | Content | **Written answers for Grades 7, 4 and 5** in that order, as Stage 46 did for Grade 6; Grades 1-3 get none (still learning to write); plan in `stage-48-written-answers-grades-7-4-5.md`, approved 8 December 2026; 48a (Grade 7) **done**, approved 8 December 2026; 48b and 48c paused for Stage 49                                                                   |
| 49    | Product | **The Learning Brain, proven on Grade 6 fractions:** help, then try again after every wrong answer; four levels of learning from evidence; other ways of teaching; transfer; weekly rhythm and report; no AI marking (founder direction, 8 December 2026; plan in `stage-49-learning-brain.md`; 49a built; plan revised after the second review, waiting for approval) |

Content stages follow the content plan of Stage 25 (`docs/specs/stage-25-questions-for-every-subject.md`):
drafts, the prototype banner, nothing invented about CAPS, and only what the app can mark for
certain. Each still gets its plan approved before it starts. The order of 42-45 (39-42 before
7 December 2026, when the Grades 1-3 content stages 39-40 and the phone stage 41 were added) may be revisited
once 33-37 are done.

## Coverage target before launch (founder decision, 6 December 2026)

No real families use Learners until:

1. **Grades 4-7:** every subject has practice questions for every topic the app can mark (topics
   that are classroom-only by nature, such as listening, speaking and longer writing, are
   listed as such instead), in the child's Home Language and First Additional Language; and
2. **a teacher has reviewed a first batch** of the content (approved, with the prototype banner
   gone for it); which batch and how much is to be planned (below).

Grades 1-3 coverage is the next target after that; until it is met, the app says plainly to
parents of Grades 1-3 children which subjects have practice so far. The coverage numbers are
re-measured at the end of every content stage and reported.

## Open

- Check the cited studies against the original papers before quoting them (offered to the
  founder).
- ~~Grades 1-3 read-aloud~~ decided 7 December 2026: recordings later; start without sound,
  with a hidden "Read to me" button (Stage 35).
- A costed plan for teacher review: written 7 December 2026, `docs/review/teacher-review-plan.md`
  (open question 78; waiting for the founder's decisions).
- The artwork: source, right to use it, separate files (open question 72).
- Measurement and watching children test the app: lawyer and privacy notice (Stage 38).
