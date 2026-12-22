# Project status and handover

**Read this first** at the start of any session, after `CLAUDE.md` and
`docs/learners-philosophy.md`. It records what exists, what is authoritative, what is
experimental, and what is waiting for the founder. Last updated: 22 December 2026.

## Standing rules (founder; do not break without explicit approval)

- **Do not activate experimental functionality.** Nothing under "Experimental" below may change
  what a child or a parent sees or what is stored about them.
- **The live Learning Brain stays authoritative** (`src/learning/brain.ts`, the 80% rule in
  `src/diagnosis/evidence.ts`). Do not change its rules or thresholds.
- **No database or schema changes, no parent-facing diagnostic claims** without approval. (The
  local `content_approval` migration of 22 December 2026 was asked for by the founder's decision
  of that day; it is not applied to any hosted database.)
- **Protected baselines stay untouched:** the frozen S1 simulation, the frozen DX system
  (`npx tsx --tsconfig tsconfig.json scripts/review/dx-freeze.ts --check` must say "Frozen
  system intact"), and the
  sealed hidden test sets (`data/simulation/hidden/`, byte-exact; never reformat or edit).
- **Behaviour locks:** `src/diagnosis/quality.lock.test.ts` and
  `src/learning/next/outcomes.lock.test.ts`. An intended change to the question-quality check
  or the improvement tracker needs a founder decision, then a deliberate snapshot update.
- No external AI, APIs or API keys in the product or the simulations.
- Commit only on the development branch; no merge, deploy or production change without approval.
- The three known browser-test failures are not to be fixed in this milestone (founder).
- **Deployment and database safety** (12 December 2026, `docs/deployment-safety.md`): no build
  ever resets a database; a published question id's marking never changes (marking lock); a
  correction gets a new id and a `superseded` entry; only `integration` and `main` may change
  the shared preview database.

## Current milestone

**One application (founder directive, 22 December 2026).** "The private test environment must
represent the application we intend to release." `src/lib/config.ts` now switches on
`TEACHING_ENGINE`, `EARLY_HELP`, `PIZZA_SHOP`, `RETEACH_V44` and `TEACHING_V45` by default in every environment,
production included (each is only a kill switch now; the production refusals are gone; v4.4 is no
longer tied to draft content or `TEST_ENVIRONMENT`). Teaching scenes run wherever the engine runs
(approved scenes everywhere, drafts only where drafts are allowed); the phone API no longer
answers 404 in production; the Pizza Shop is in every EAS build profile. The test-environment
workflow sets no feature switches. Genuine safeguards kept: drafts refused in production, the
next-engine shadow refused in production, test utilities (`TEST_ENVIRONMENT`, day shift, demo
data) refused in production and on Vercel, in-memory email refused in production. Launch steps
and the four migrations not yet on any hosted database: `docs/release/production-readiness.md`.
`TEACHING_V45` (engine v4.5, built on `rc/brain`, still under review) is in config the same way; on merge, rc/brain's preview-only line and production refusal must give way to this one. Still in
other builders' files: `newJourneyRules` (`src/learning/engine/store.ts`) still asks for draft
content before using v4.4 (fixed on `rc/brain`, b18e226); engine tests in `src/learning/engine/`
that expect v4.3 by default must set `RETEACH_V44=false` (owner: engine builder). Nothing deployed, no hosted database touched, no real families.

**Founder approval of the existing content (founder decision, 22 December 2026; local and the
temporary test environment only so far).** "I approve the existing curriculum content and question
bank for integration into Wraggies and preparation for release across Grades 1-7 ... Founder
approval, AI review and teacher review remain distinct." This replaces the earlier rule that teacher
review is mandatory before release: **teacher review remains a recorded, separate, ongoing
validation; founder approval authorises release-candidate integration.** Built: the approval kind
is recorded apart from status (`ContentApproval`, basis `founder` or `teacher`; local migration
`20270525090000_content_approval`, rehearsed fresh and as an upgrade on local databases only); one
batch (`/admin/founder-approval`, admin with two-step login, type "I APPROVE AS FOUNDER"; or
`scripts/content/founder-approve.ts` on a local database) approves every draft or in-review item of
the active version except the hold list (`data/approval/hold-list.json`: now 8 entries, 10 items:
the seven Grade 6 simplifying and conversion check-up items and lessons (I3 review A2, A3) and
three Life Skills questions with a safety or contested key; the five D1-D3 journey skills were
taken off it on 22 December 2026, see below). Fix candidates are
listed there too. On a full local copy: 33,610 items approved, 62 held, in about 12 seconds. The
temporary test environment now runs as the private release candidate by default
(`ALLOW_DRAFT_CONTENT=false`, founder approval applied; "drafts" keeps the development preview).
Not applied to any hosted database; no production migration; nothing called teacher-reviewed.

**D1-D3 in the private release candidate (founder decision, 22 December 2026):** "I approve D1–D3
for integration and activation in the private release candidate. I approve the teaching quality,
but the previously requested day-one intervention and adaptive question-volume improvements must
still be completed. Correct the curriculum source labels using the verified source documents. Do
not unnecessarily withhold otherwise eligible journeys because of a labelling issue." Done: the
five D1-D3 skills (PV2-TENS, CNT2-COUNT, DEC6-COMPARE, DEC6-TENTHS, OPS7-ORDER) are off the hold
list, so the founder batch approves them, their check-up items and both lessons (basis `founder`,
never teacher). **Engine v4.4 is approved for the private release candidate only:**
(superseded the same day by the one-application directive above: `RETEACH_V44` is now on by
default everywhere, production included). With drafts off, a made-up Grade 2, 6 or 7 child is offered and can
start the D1-D3 check-ups and reads lessons A and B with their pictures and no prototype banner
(`src/curriculum/release-candidate-d1-d3.db.test.ts`). **Still open:** the engine itself
(`src/learning/engine/store.ts` `newJourneyRules`) still also asks for draft content before it
uses v4.4, and journey sittings always show the prototype banner (`sitting.ts`, `showsDraft:
true`); both are in files owned by another builder, so in release-candidate mode a D1-D3 gap does
not yet start a teaching journey, and the made-up journey children are still added only in the
drafts preview. The source-label correction (open question 278), the day-one intervention and the
adaptive question volume continue separately. No real families, no hosted database, no cost.

**20 December 2026 (founder): the Grade 6 fractions pilot is complete in the synthetic testing
environment.** Record: `docs/specs/grade6-fractions-pilot-completion.md`. Not released; all
content draft. Before release: website teaching-scene parity; human teacher review (Grade 6 and
Afrikaans) stays recorded and ongoing but, by the founder decision of 22 December 2026, no longer
blocks release-candidate integration. No further refinement cycle on the pilot.

**Mathematics Intelligence Framework (founder, 20 December 2026).** Grades 1 to 7, reusing the
pilot's architecture: MIF1 consolidate skills and prerequisites; MIF2 common difficulties and
diagnostic mappings; MIF3 reusable conceptual teaching methods; MIF4 learner guidance across all
grades; MIF5 statistical knowledge tracing in shadow mode; MIF6 curriculum pacing and
personalised recommendations. **MIF1 is accepted (20 December 2026); MIF1.1 and MIF2 are approved to build.**

**MIF1 (accepted by the founder, 20 December 2026):** the permanent Wraggies Pedagogical Framework
(`docs/standards/wraggies-pedagogical-framework.md`: fourteen principles, grade teaching profiles from
CAPS with pages, evidence bases, validation rules, research register to verify); the maths skill
and prerequisite map (`data/curriculum/skill-map/`, built from existing data, all 1,037 ATP
objectives); the difficulty-ID registry seeded only with FR-001 to FR-011
(`data/curriculum/difficulties/`); the intervention-record rules
(`src/teaching/intervention-record.ts`). Data and tests only: nothing is read by the app, imported
into a database or activated; every link and profile is AI-checked, not teacher-reviewed. Five adversarial AI review passes (maths, pedagogy, developmental, curriculum, EN/AF) and their outcomes: `docs/review/mif1-review-passes.md`; teacher review is still outstanding.

**MIF1.1 (built, waiting for founder review):** four new principles (11-14), and principle 2
reworded so that understanding and procedure develop together; presentation profiles for Grades 1-7 (`src/teaching/presentation-profiles.ts`:
reading lengths are defaults, not limits); the Grade 1-3 ATP PREVIOUS KNOWLEDGE rows imported word for
word, with explicit curriculum links kept apart from prerequisites inferred from CAPS guidance; the
CAPS/ATP differences given a proposed resolution one by one, for the founder to decide (`data/curriculum/caps-atp-discrepancies.json`, framework
section 9); the Grade 1-3 fraction-symbol rule AI-checked against every objective and kept for
learner-facing content; checks split into guided, immediate, later independent, retention and transfer
(an immediate check never counts as mastery); the 20 research references checked by AI against publisher records, abstracts or full text where reachable (`docs/research/reference-check.md`;
not verified by a person); the MTL terminology change request (`docs/review/mtl-change-requests/`),
awaiting the founder as MTL decision-maker. Still data and tests only; nothing activated. Three separate AI reviewers (language, assessment, curriculum) checked it; every finding and its outcome is in `docs/review/mif11-review-passes.md`. AI review only: no teacher has reviewed it.

**MIF1.2 Teaching and Evidence Integrity (committed 20 December 2026, direction approved by the founder):** the parent check-up report and the learning page use the same Brain classification of every answer. The Brain now
relates teaching to later answers across sessions and devices (founder approval to change the
frozen `src/learning/brain.ts`, 20 December 2026; re-frozen as DX v2.2 with identical simulation
results). A first try inside the teaching window (the rest of that South African day and 6 hours, a
configurable Wraggies policy) after a lesson (opened, finished or not), hints practice or a
journey sitting that taught the same skill, or after help earlier in the same session, is
immediate recall: "Getting it" at most, never "Can do it alone" or "Remembers it". Patterns read it
but are never cleared by it; mix-ups read only its wrong answers, so supported success never
resolves a mix-up or a pattern (three independent AI review passes; open points in
`docs/open-questions.md` row 190). Lessons are recorded when opened (web and phone). Five kinds
of evidence are read out of the Brain's result without a second engine
(`src/learning/evidence-kinds.ts`). Retention rules, levels and thresholds unchanged. Rule and
research basis: framework section 6.5; review findings and outcomes:
`docs/review/mif12-review-passes.md`. AI review only: no teacher has reviewed it. Nothing new is
switched on in production.

**MIF2 difficulty reader (committed 20 December 2026; inactive, simulation only, waiting for founder review):**
a draft taxonomy of 10 maths difficulties with 35 diagnostic questions (34 in use, 1 quarantined; an
initial implementation, not Grades 1-7 coverage) in `data/curriculum/difficulties/maths-difficulty-taxonomy.json`; a reader
(`src/teaching/difficulty/`) giving no conclusion, possible, likely, persistent, resolved or not supported,
never a confirmed cause or a condition; an inactive language contrast module (`contrast.ts`, no validated
contrast sets yet); the permanent diagnostic question validation standard
(`docs/standards/diagnostic-question-validation.md`; no question has passed all five checks yet, so all
are provisional). The reader is frozen (freeze r1) and was run once on a fresh, independently written
set 4: 27/34 against the literal policy, 20/34 against the author's teacher judgement. **No provisional
target (precision 95%, recall 85%, false positives 5%, uncertainty 95%) is met.** All held-out results and
adjudications are permanent and checksummed (`data/simulation/difficulty/`); later scores are development
results. An independent AI review found logic defects in the frozen reader, recorded with failing inputs
and proposed as freeze r2 (`docs/review/mif2-review-passes.md`, open question 194). Framework section 10;
open questions 191-194. AI-checked on synthetic cases only: no teacher review, no real learners, nothing
read by the app.

**MIF2 r2 (built 20-21 December 2026; inactive, simulation only, waiting for founder review):** a
revised reader in `src/teaching/difficulty/r2/` (r1 kept unchanged) fixes the review's logic
defects; it adds prerequisite reasoning using the MIF1 skill map (current concept, prerequisite gap,
both present or undetermined, never a confirmed cause, with the most informative next question), a
taxonomy hierarchy (underlying difficulty, manifestation, error pattern, question, intervention;
`data/curriculum/difficulties/r2/`) and controlled, equivalence-checked language contrast sets. Live
mode reads nothing, because no question has passed teacher review. Set 4 scores were reconciled
(`results/set4-reconciliation.md`). Freeze r2 (`freeze-r2.sha256`) came before held-out set 5, which
was run once: 47/47 readings match the written policy (precision, recall, false-positive rate,
uncertainty, origin and language all met; the efficiency test was invalid by design). This shows the
code follows the written policy, not that the policy diagnoses children well. Assessment and MIF3
recommendation: `docs/review/mif2-r2-architectural-assessment.md`. Open questions 195-197.

**MIF2 continuation: diagnostic knowledge and validation (founder, 21 December 2026; drafts only,
nothing read by the app).** The founder's principles are binding in framework section 10.14 (the
evidence decides how many difficulties a concept has; thresholds such as "two fitting answers on two
days" are provisional until shown to be reliable; following our own rules is not diagnostic
accuracy; universal and South African, English and Afrikaans kept apart; teacher disagreement is
evidence). Built: teacher review packs for the Foundation Phase and Grade 6 (`docs/review/teacher-packs/`,
from `data/review/teacher-packs/` and `scripts/review/teacher-packs.ts`), in three parts so that
teachers read anonymised learner answers before seeing anything of ours; difficulty catalogues
D1 Grade 2 place value (5 difficulties) and D2 Grade 6 decimals (7, of which 3 are research-supported or curriculum-guided and 4 experimental) in
`data/curriculum/difficulties/catalogues/`, each marked research-supported, curriculum-guided or
experimental, with competing explanations, separating questions, teaching and its checks, sources
and limitations. Checked by `scripts/review/catalogues.test.ts` and `teacher-packs.test.ts`. AI
review is preparation, not teacher validation; no teacher has seen anything. MIF2 r2 is unchanged
and frozen. Open questions 254-263; review record `docs/review/mif2-k-review-passes.md`. Founder, 21 December 2026: K0-K3 approved as draft research, not teacher-validated; decisions on 259-263 applied (curriculum authority governs, unresolved items withheld in `catalogues/curriculum-holds.json`; no response-time data; comma or point accepted; teacher recruitment deferred; the two r2 shortcomings stay unresolved). PV-003 is now experimental (only its two-digit form is within the Grade 2 bound). **K4.1 external evidence feasibility:** `docs/review/k4-1-external-evidence-feasibility.md` and `data/review/external-evidence/k4-1-evidence-register.json` (83 sources). No published source meets r2's evidence requirements, so no external r2 score is possible; real-learner cases exist mainly for DEC-001 to DEC-003 and PV-002. Stopped for founder review before K4.2 and D3. Open questions 264-267. Founder, 21 December 2026: K4.1 approved; decisions 264-267 recorded (approved research hosts added; no paid library; restricted datasets and children's scans excluded; limited K4.2 approved). **K4.2 external case-reading:** `docs/review/k4-2-external-case-reading.md` and `data/review/external-evidence/k4-2-case-manifest.json` (88 published cases; answers and published interpretations kept out of the public repository). Two blind AI readers; no accuracy score, r2 untouched. Catalogue entries are recognisable in a few holdout cases, but the evidence is far too thin to validate them; 16 findings, mostly about the diagnostic questions, proposed as draft fixes awaiting approval. **Teaching without a label:** `docs/review/teaching-without-a-label.md`; decisions 268-270 approved (general skill-gap journeys, one authoritative reteach policy, simulated transfer checks), design not started. Open questions 271-272. Founder, 22 December 2026: K4.2 approved; catalogue findings 1-6, 9-12 and 14 applied (7, 13 and 16 kept for teacher review); 271 and 272 approved in principle; **K4 research phase closed** (no K4.3-K4.6). Next: decisions 268-270 and the D1-D3 teaching experiences.

**Engine v4.4 and teaching without a label (22 December 2026; local and preview only, behind `RETEACH_V44`, refused in production until the one-application directive above; founder, 22 December 2026: also approved for the private release candidate, see "D1-D3 in the private release candidate" above):** one authoritative reteach policy (`docs/specs/reteach-policy.md`): explanation A, then a genuinely different B (early when clearly lost), an evidence-gated step back to the weakest earlier skill (at most twice; 2 of 3 there means only "ready to resume", decision 273), parent told as soon as A and B have not worked and no earlier gap is shown, never the same method a third time, and a separate transfer check on pack-tagged new applications ("not available yet" where none exist). Skill-gap journeys (decision 268) store what was observed apart from any inferred cause; no invented mix-up codes. Local migration `20270522090000_journey_basis` (rehearsed fresh and as an upgrade on local databases only; recovery review recorded). v4.3 journeys unchanged. Synthetic tests only: nothing here shows that children learn. Open questions 273-274. **D3 Grade 7 operations:** draft catalogue `catalogues/d3-grade7-operations.json` and nine draft review lessons (`mif3/d3-operations.cjs`, review player `?d3=1`) for WN-004, WN-001 and WN-003; teacher-review lines in the lesson file header. **Decision 271, check-up reasons (draft):** web check-ups may ask "How did you choose your answer?" on one flagged Grade 6 fractions question (compare-unit), only when no later question tests the same skill, at most twice, with "I guessed", "I'm not sure" and Skip; stored in the session plan as fixed codes, observation only (changes no mark, evidence or level), in the data download and deleted with the child. Open question 275. **D2 Grade 6 decimals journey (draft, local and preview only, needs `TEACHING_ENGINE`, `RETEACH_V44` and draft content):** `data/diagnostics/grade6_decimals.json`, generators in `src/diagnosis/generators-d.ts` (frozen fraction generators untouched, joined through `src/diagnosis/registry.ts`), skill-gap pack `src/learning/packs/grade6-decimals.ts` on a shared `skill-gap-pack.ts`. A decimals check-up gap on DEC6-COMPARE starts a skill-gap journey (no mix-up code). Lesson A uses decimal bars, lesson B writes both as hundredths on the place-value chart; a number-line lesson B is a later graphics item. No step back and no transfer form yet (the engine records "transfer not available"). Teacher review: all Afrikaans, story wording, the step-back skill. Phone app not yet updated.

**D3 Grade 7 calculations journey (draft, local and preview only, same switches as D2):** `data/diagnostics/grade7_operations.json` (topic G7-T1-01, objective G7-T1-01-01, ATP p.1), generators in `src/diagnosis/generators-d3.ts`, skill-gap pack `src/learning/packs/grade7-operations.ts`. A gap on OPS7-ORDER (× and ÷ first, then + and − left to right; numbers below 100) starts a skill-gap journey (no mix-up code). Lesson A is the money story with packets drawn as rows of dots, lesson B splits the calculation into terms; no step back (no earlier skill with two lessons) and no transfer form. Not used yet: lesson G, WN-001 and WN-003. Teacher review (open, in the file's note): calculations without brackets, whether the money stories count as transfer, the word "terms", all Afrikaans. Phone app not yet updated.

**D1 Grade 2 tens and ones journey (draft, local and preview only, same switches as D2):** `data/diagnostics/grade2_place_value.json` (topic G2-T2-06, ATP p.4; earlier skill counting, G2-T2-03), generators in `src/diagnosis/generators-d1.ts` (every number a child sees is 50 or less), skill-gap pack `src/learning/packs/grade2-place-value.ts`. A gap on PV2-TENS starts a skill-gap journey (no mix-up code); a Grade 2 child sees and starts the check-up (tested). Lesson A makes bundles of ten sticks, lesson B uses big jumps of ten on the number line; the counting lesson has no second lesson, so no step back yet, and no transfer form. Later graphics item: big and small jumps in one number-line picture. Teacher review (open): number lines for place value, reading aloud for Grade 2, all Afrikaans. Phone app not yet updated.

**How teaching journeys are checked (founder, 23 December 2026): Build, Challenge, Correct, Verify, Integrate, Expand.** Each new journey is challenged by the existing reviewer agents, with no new framework: CAPS/ATP verification (curriculum-researcher), recomputed maths over thousands of generated questions (content-auditor), adversarial assessment review that tries to produce wrong diagnoses, wrong teaching choices, false "can do it alone" results and untrue parent messages (assessment-specialist, driving the real engine with simulated children), and English/Afrikaans review (language-accessibility). Blocking defects (wrong maths, wrong teaching, false claims to a child or parent) are fixed before commit, with a test; other uncertainties go to `docs/open-questions.md` or the file's teacher-review note and do not block unrelated work. Teacher review stays recorded for later validation but is not a gate on development; nothing unapproved is activated for real families. AI reviews and simulated children are never presented as human validation. D1-D3 first round: 3 blocking defects found and fixed (D3 lessons not showing their calculations; guessing could reach "can do it alone" in D2, now 0 in 3,000 simulated runs per journey because every check includes a typed answer; an untrue parent status after an early pause). Open questions 276-278.

**D1-D3 preview (22 December 2026):** the temporary test environment now runs v4.4 (`RETEACH_V44`) and adds made-up children parked at explanation A, at B, and ready to show improvement for each journey, plus a preview-only "pretend a day has passed" control (`TEST_ENVIRONMENT=temporary`, refused in production; `docs/test-environment.md`).

**MIF3.1 (proposed 21 December 2026; experimental, inactive, nothing read by the app):** the
intelligent teaching architecture, a library of 25 proposed teaching strategies across Grades 1-7
(`data/curriculum/teaching/mif3-strategy-library-1.json`, checked by `src/teaching/mif3/`) and a
plan for three demonstrations (D1 Grade 2 place value, D2 Grade 6 decimals, D3 Grade 7 operations):
`docs/standards/mif3-teaching-architecture.md`. The MTL stays the teaching authority and the Brain
the assessment authority. No strategy is approved; all citations are unverified. MIF2 r2 stays
frozen and inactive. Open questions 199-204.

**MIF3.2 (21 December 2026; experimental, inactive, review preview only):** demonstration D1,
Grade 2 Term 2 place value ("what does the 4 in 46 stand for?"), curriculum placement checked
first. Three draft lessons (build 46 with tens; jumps of ten as the genuinely different way; a
counting step back), English and Afrikaans, where the child works the board; the proposed Wraggies
reteach default; four scripted journeys. Draft renderer copies only: the approved renderer and the
phone copy are unchanged. Not teacher-reviewed: `docs/standards/mif3-d1-place-value.md`. Open
questions 205-213.

**MIF3.2R (21 December 2026; experimental, inactive, review preview only):** the founder did not
approve the first D1 as the teaching benchmark (too complicated for a struggling Grade 2 child).
New permanent requirements: `docs/standards/child-centred-teaching.md`. D1 redesigned from the
child's point of view: one idea, one short sentence and one picture per screen; "I show you, we
do it together, you try"; Wraggies shows ten blocks becoming one ten, four tens making 40, six
more, then links the 4 and the 6 to the digits. A checker refuses lessons that break the
checkable rules and computes every answer. Brain, reteach default, journeys and question keys are
unchanged. The MIF3.2 draft renderer copies were deleted. D2 waits for founder approval of the
redesigned D1. Open questions 214-218.

**D1 refinements (d1-child-2, 21 December 2026; still inactive):** the founder approved the
redesigned D1 as the provisional benchmark with refinements, now built: six words is a guideline,
not a rule; Wraggies offers help after a pause and never acts by itself (shown actions are never
evidence); a second miss explains why, with "watch again"; a back arrow; the number line to scale
with a separate magnified view; Afrikaans "staan vir" and "Tel saam met my in tiene"; later
questions mix forms and include typed answers, and reteach v3 needs right answers in at least 2
forms. Read-aloud architecture: `docs/standards/read-aloud-audio.md` (cost still open, 214).
Astra's G2 package (7781c54) is in the candidate; five other v3-mobile commits wait for an
approved integration before G5 (220). Permanent benchmark approval follows G5 and device review.

**D2 Grade 6 decimals (d2-child-2, 21 December 2026; draft, inactive):** "which is bigger, 0,25
or 0,5?" built on the D1 principles in a voice for 11 to 12 year olds
(`docs/standards/mif3-d2-decimals.md`). Three lessons: a hundredths grid (the child shades), a
number line drawn to scale with a magnified tenth (the child places a dot), and a step back to
tenths and hundredths filed under PV-001 (INT-PV-001-C). Later questions are built so neither
"pick the longer" nor "pick the shorter" passes. Draft records in `d2-records.json`; four scripted
journeys route as the default requires. Reviewed by the content auditor and the language agent;
their fixes are in. Open questions 221-225.

**G4.1 base-ten manipulatives (21 December 2026; visual direction and colour standard approved by
the founder, not yet used by the app):** the unit cube (turquoise), tens rod (golden yellow) and
hundreds flat (lavender), all built from the approved G2 cube on one 26-unit pitch
(`docs/design/intelligent-teaching/manipulatives/`): masters in four states, review previews and the
specification. After a separate adversarial review (maths, screens and touch, Afrikaans words) the
layout rules were tightened: 48 px tap areas wherever there is room (44 px floor), no overlaps and no
holes between tap areas, rings inside tap areas, reading order kept, empty slots for zero places,
one ten-frame rule for ones, and a 6 px smallest cube below which a phone shows one place at a time.
`scripts/review/g4-base-ten.test.ts` checks all of it for every number 0-999 in the five G2 formats.
Afrikaans formal terms still need a teacher. Open questions 227-228.

**G5.1 integrated D1 experience (21 December 2026; review player only, D1 still draft):** the D1
review player (`review/teaching/`, `?d1=1`) now runs D1 in Astra's G2 scene with all five
responsive formats measured from her CSS (`review/teaching/g2-scene.json`), the child's chosen G3
mascot as the teacher, G4.1 blocks and G4.2 number lines on the chalkboard. Every D1 scene names a
teacher pose (welcoming, pointing, thinking, explaining, encouraging, celebrating) and
`mif3/teacher-poses.cjs` checks the rules; right, help and reveal answers have fixed poses. In the
later independent questions the teacher stays neutral, pictures are still and every answer gets the
same "Thank you", so nothing shows the answer. No new teaching engine or marking: the same D1
content, MTL boundary and Brain. Two small additions to the design modules, each tested: G4.1
`arrange` can drop tap spacing for look-only pictures, and G4.2 lines take `labelEvery` (D1 labels
tens). `scripts/review/g5-d1.test.ts` checks poses, no cues in later questions, the 60 pose pictures
and that every D1 picture, answer card and number pad fits in each format. Reviewed by the UX and assessment reviewers (no answer cue found in the later questions; their fixes made and tested: 48 px back button, cream Next button, room for the frame leaf, keypad 1-9 then 0, the teacher pose from one tested function, still pictures in both player paths, one-answer wording in the reviewer panel). Open questions 231-241.

**A1 Living Mascot integration (21 December 2026; review player only, nothing activated):**
Astra's A1.12 library is copied unchanged into `docs/design/intelligent-teaching/A1.12/`
(checksums and her verify script pass; no films or masters). Her controller and rigs run in one
shared component, `mobile/LivingMascot.js` (`mobile/livingMascot/`): ten teachers, six poses,
any subject, grade or language. D1 is the benchmark host. Each authored frame gives one short
gesture (welcoming, pointing, thinking, encouraging, explaining, celebrating). The mouth follows
real narration only. In independent questions and with reduced motion nothing is mounted.
Native apps show the still poses until a native renderer is approved. The home screen and
non-teaching mascots are untouched. TeachingScene.js, MTL, Brain and marking are unchanged.
Details, performance, limitations and the obsolete "Tamagotchi" list:
`docs/design/living-mascot-integration.md`. Tests: `scripts/review/a1-living-mascot.test.ts`.
Open questions 248-253. Founder review the same day: the scene fills the screen, pictures are
centred, the teacher stands behind the desk, and counted numbers count as narration. Then, after
seeing Astra's rigs paint a flat mouth over her artwork, the founder chose **still poses only**
until Astra revises the mouths (`LIVING_LAYER_ON = false`; brief in the integration doc).
**G5.1A child interaction refinement (21 December 2026; review player only, D1 still draft, MIF2
frozen and inactive):** audited D1 against the founder's nine requirements, then changed only what
was missing. Lessons A and B are now child-led: the child taps to count (blocks or jumps light one
by one, faint until counted), taps the tens and ones digits to see what each stands for, and builds
35 or 24 with +10, +1 and undo keys. A has 10 screens (was 16), B 10 (was 15), C 8; no A or B screen
is watch-only. Phase signs show "I show you", "Together", "Your turn" and, in the later questions,
"On your own". Founder decisions made: ones-digit meaning questions added; answer cards shuffled per
attempt with the shown order recorded (marking unchanged); "Tap the blocks." without the hand; no
tick in independent questions (the pad's OK key is an arrow); neutral teacher drawn at pose size;
review bar hidden on child screens. Astra's motion assets plug in through
`review/teaching/presentation-events.cjs` (registry empty; never in independent questions unless
marked assessment-safe; never with reduced motion). The frozen `TeachingScene.js` was not touched:
the hook lives in the D1 G2 player. The Brain and marking stay the only assessment authorities.
`scripts/review/g51a-d1.test.ts` checks the audit points. Open questions 231-247.
**G4.2 number lines (21 December 2026; draft design standard, not yet used by the app):** one
reusable number line for every grade (`docs/design/intelligent-teaching/number-lines/`): exact
values on a fixed grid (equal differences always equal lengths, off-grid values refused), ticks and
labels that never collide, jumps in the G4.1 colours with chalk size labels and arrowheads, a dot
that rides each arc, a magnified view whenever a jump is too small to see or label, highlighting,
counting, placement by tap, slide or magnified line, reduced-motion stills and screen-reader words
in English and Afrikaans. Nothing is specific to D1. A mathematics review and a screens review
tried to break it; every finding is fixed with a test or listed. `scripts/review/g4-number-line.test.ts`
checks it in the five G2 formats. Open questions 229-230.

**G3 Master Mascot Library integrated (21 December 2026):** Astra's complete approved library (10
mascots, 60 poses, G3.11 manifest) is in `docs/design/intelligent-teaching/teachers/`, checksums and
placement checks passing. Astra's app-code commits on her branch (responsive Home and mobile
screens) were not brought in. Open question 220.

### Earlier (pilot history)

**Priority from 18 December 2026 (founder):** one exceptional guided Grade 6 fractions learning
experience behind one primary button on the approved Home screen (a personal tutor: discover,
understand, interact, practise, verify, remember, progress), reusing the existing Brain. As built
and waiting for review: `docs/specs/stage-49-learning-brain.md` sections 21 (one button) and 22
(the new child's welcome; what the child says is never evidence). **Frozen meanwhile:**
STB expansion to more families (STB-2 not started), new educational games, more illustrations,
advanced Homework Helper, unnecessary graphical redesigns, competing engines. Preview access,
hosting preparation and release-critical safety work continue.

Grade 6 fractions: diagnosis, teaching and learning brought together in one experience. The
founder's aim: "prove that one experience genuinely helps a child overcome a mathematical
difficulty" rather than expand diagnostic rules. All work so far is simulation only, with
made-up learners.

Smart Teaching Board (founder brief, 17 December 2026): STB1 mascot grounding built; STB2 onwards
planned in `docs/specs/wraggies-smart-teaching-board.md`, waiting for founder decisions (section 8).

## What is authoritative (live in the app)

| Component                                                     | Where                                               | Status                             |
| ------------------------------------------------------------- | --------------------------------------------------- | ---------------------------------- |
| Learning Brain (activity, evidence, understanding, next step) | `src/learning/brain.ts`                             | Live, authoritative                |
| Evidence rules and the 80% rule                               | `src/diagnosis/evidence.ts`                         | Live, authoritative                |
| Question generators and mix-up predictions                    | `src/diagnosis/generators.ts`                       | Live                               |
| Help, then try again (49a)                                    | `src/learning/independence.ts` and practice screens | Live                               |
| Ideas I1–I8 with explanations A and B                         | `data/diagnostics/grade6_fractions_ideas.json`      | **Draft**, awaiting teacher review |

## What is integrated but inactive (in the codebase, off for children and parents)

| Component                                                                         | Where                                                       | State                                                                                                            |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Question-quality assessment (8 criteria, practice vs diagnostic)                  | `src/diagnosis/quality.ts`                                  | Approved to keep; locked; not used by any screen. To become a mandatory gate for new diagnostic questions later. |
| Improvement tracker (improvement, independent, retention as separate conclusions) | `src/learning/next/outcomes.ts`                             | Approved to keep, **experimental**; locked; tracks only mix-ups already established as likely                    |
| Error-pattern reader                                                              | `src/learning/next/patterns.ts`                             | Inactive                                                                                                         |
| Capability switches                                                               | `src/learning/next/capabilities.ts`                         | Unvalidated capabilities "off, no switch"                                                                        |
| Shadow comparison (next engine vs live Brain)                                     | `src/learning/next/shadow.ts`, setting `NEXT_ENGINE_SHADOW` | On outside production since 10 Dec 2026 (Test view only); **refused in production**                              |

A guard test (`src/learning/next/shadow.test.ts`) fails if any app file outside
`src/learning/next` or the simulation imports these.

## What is experimental (simulation only, never used by the app)

| Component                                                                                                                                      | Where                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| S1 and DX simulations (frozen)                                                                                                                 | `src/simulation/` (frozen manifest `data/simulation/frozen/`) |
| T1 teachable learner (7 response types)                                                                                                        | `src/simulation/teach/learner.ts`                             |
| T2 teaching engine (A, then B, fading practice, copying check, verify, later check, referral)                                                  | `src/simulation/teach/engine.ts`                              |
| Not approved for the app: teaching decisions, automatic referrals, new diagnostic conclusions, mastery or retention claims from the new engine | —                                                             |

## Tests

- Run before saying any stage is done: `npm run ci` (format, lint, typecheck, unit, build, e2e).
- Last checkpoint (10 December 2026): format, lint, typecheck, build pass; **2,023 unit tests
  pass** (56 files); frozen system check passes (51 files).
- **Not run** in the cloud container: database tests and browser (e2e) tests (no Postgres or
  Docker there). Three browser-test failures are known and deliberately not fixed yet.

## Simulation results (made-up learners; not evidence about real children)

- **Question quality against every modelled mix-up** (`docs/review/simulation/phase3/q4-every-mixup.md`):
  only 6 of 18 mix-ups can be modelled; clashes are rare; some wrong answers are not linked to
  any mix-up (subtracting tops and bottoms; "no" on true claims).
- **Teaching engine, one run on sealed hidden set teach-1**
  (`docs/review/simulation/phase3/t2-teaching.md`, `t2-hidden-results.md`): truly understands a
  week after teaching 68% (baseline 48%); explanation B, forgetting and never-improving learners
  handled much better; wrong "can do it alone" 3 of 92. **Weakness:** refers too readily (30 of
  78 referrals while the learner could do it alone); worse than daily practice for learners who
  need a lot of guided practice (63% vs 96%).
- **Teaching engine version 2 (more patient), one run on sealed hidden set teach-2**
  (`t2-hidden-teach-2-results.md`): unneeded referrals down (30%), but wrong "can do it alone"
  **up to 10 of 66 (15%)**, three times the 1-in-20 target, mostly slow learners. **Version 2 is
  not acceptable as it stands**; see open question 105.
- **Teaching engine version 3 (practise first, check separately, "not yet confirmed"),
  investigation only, one run on sealed hidden set teach-3** (`t2-teaching.md` section 'Version 3',
  `t2-hidden-teach-3-results.md`; code `src/simulation/teach/engine-v3.ts`, **not active**): wrong
  "can do it alone" 1 of 78 (1%); guided-practice learners 96% a week later (version 2: 67%); no
  gradual improver referred early; all 18 never-improving runs referred, all fitting. **Weak
  points:** forgetting found for only 11 of 27 forgetters; a third of learners end "not yet
  confirmed" at three weeks, most of whom could in fact do it alone. See open question 106.
- **Teaching engine version 4 (teach-4 stage), investigation only, one run on sealed hidden set
  teach-4** (`t2-teaching.md` section 'Version 4', `t4-hidden-teach-4-results.md`; code
  `src/simulation/teach/engine-v4.ts`, **not active, not committed**): 0 of 184 wrong 'can do it
  alone' decisions (every decision counted); every forgetter found (36 of 36); 'not yet
  confirmed' down from 56 to 25; B credited correctly 17 of 18 (found for 17 of 24); 62 questions
  per learner. Version 3 is preserved and locked. Comparison reconciled: earlier reports counted
  final states, which undercounted version 2's (and once version 3's) wrong decisions. Open
  questions 107-108.
- **Hidden sets:** set-1 (diagnosis), teach-1, teach-2, teach-3 and teach-4 (teaching) have each been **run once and
  are now used**. Judging any changed engine needs a **new** independently written hidden set. Do
  not reread a used set to tune against it.

## Decisions approved by the founder (10 December 2026)

Keep the question-quality assessment; keep the improvement tracker experimentally; keep the new
engine switched off; T1 and T2 (simulation only); budget a targeted teacher review (T3);
independent behaviour-lock tests for the quality check and the tracker; commit and push this
checkpoint to the development branch (no merge, no deployment, production behaviour unchanged).

**Not approved:** production activation bars for the new engine; changes to the live Brain,
database or parent reporting.

## Decisions approved by the founder after the I3-0 review (10 December 2026)

The shared teaching engine (rules v4.3, **not independently validated**) is connected to the
database and, from stage I3, to the child screens for Grade 6 fractions, behind the
`TEACHING_ENGINE` switch: on by default everywhere, production included, since the one-application
directive of 22 December 2026 (before that: off in production).

1. Practice history stays skill-specific: practice in a journey on one skill is never shared with
   journeys on another skill.
2. After a second failed memory check while practising, the revision includes a lesson only when
   the mix-up is still demonstrated; otherwise revision is practice with less help.
3. Practice before a follow-up check counts as recent practice for that skill.
4. Six mix-ups are temporarily blocked from teaching journeys (too few question forms or
   questions): STOPS_AFTER_FIRST_STEP, ANSWERS_A_DIFFERENT_QUESTION, PART_TO_PART,
   FRACTION_UPSIDE_DOWN, EQUIV_CHANGES_ONE_PART, MIXED_CONVERSION. They keep the existing practice
   and stay on the roadmap for question-bank improvement (priority 3 below).

I3 (child screens) approved; I4 (parent experience) waits for the founder's review of I3.

**I3 follow-up (I3-6, 10 December 2026, uncommitted).** The founder's four decisions are built
(extra practice that is never evidence, a home-screen journey card, reusing practice questions
only after 28 days and never for checks, and positive lesson-check wording). Details: section 10
of `docs/review/integration/i3-report.md`.

**I3 built (10 December 2026, uncommitted, waiting for the founder's review).** A Grade 6 child
whose check-ups rate a mix-up "likely" on a fractions skill sees one "Let's learn this together"
card on the topic page instead of that skill's old steps. A sitting is a lesson, a few questions,
help or a check, as the engine asks. There is one sitting per journey per day, so "come back
tomorrow" is always true. A finished journey shows its honest result word. Skills without the
engine and the six blocked mix-ups keep the existing experience. Home, "Today's session" and
missions are unchanged. Parents see nothing new yet (I4). Code: `src/learning/engine/sitting.ts`
and `sitting-rules.ts`, `src/app/kids/journey/`. Tests: `sitting.db.test.ts`,
`sitting-rules.test.ts`, `e2e/teaching-journey.spec.ts`. Report: `docs/review/integration/i3-report.md`.

## Founder decisions of 10 December 2026 (evening): diagnosis engine on for testing, I4 built

"Switch the diagnosis engine on because I need to test it on the app. The app is not yet
released. And yes also do I4."

- **Next diagnosis engine: on in development, test and preview** (`NEXT_ENGINE_SHADOW` now
  defaults to on outside production; the app still refuses to start with it on in production).
  It runs on the same answers as the Learning Brain and shows its results only in a labelled
  **"Test view: new diagnosis engine (not in the real app)"** box under each skill on the parent's
  "What Learners knows" page. It changes no conclusion, no child screen and nothing stored. Only
  that one file may call it (guard: `src/learning/next/shadow.test.ts`). The follow-up questions
  (dx3) stay simulation-only: they need teacher-reviewed questions and a schema change.
- **I4 built (draft wording, needs the founder's approval of every sentence).** Each teaching
  journey appears on "What Learners knows" under its skill: what is being taught, where it is
  (Learning, Practising, Checking, Waiting, Going over it, Finished), what happens next, practice
  history, the dated conclusions with their evidence, and "Please help with this" only when the
  engine suggested a parent or teacher. Wording: `src/learning/engine/parent-words.ts`; honesty
  tests: `parent-words.test.ts`; browser test: `e2e/teaching-journey.spec.ts` (parent part).
  The Brain's levels stay as they are next to the journey (the engine replacing them for journey
  skills is a later decision).
- **Bug fixed:** between midnight and 02:00 in South Africa a journey refused the child's answers
  with a server error (the start date was compared in UTC). Fixed with `saDayStart`; test in
  `store.db.test.ts`. The missions browser test now chooses every study day, so it no longer
  depends on the weekday.
- **Preview builds take in changed draft content (founder, 10 December 2026).** Every Vercel
  preview build since 17:19 failed: the seed refused 39 changed draft maths settings and fraction
  lessons already in the preview database. Now, outside production only, the seed passes
  `updateDrafts` and the maths-settings and check-up importers update a changed row **that is
  still draft** in place, listing each one in the build log. Production keeps the refusal, and
  reviewed (non-draft) content is never changed by an import anywhere. Tested on a copy of the
  stuck preview database (exactly the 39 rows updated; a second run changes nothing) and in
  `src/diagnosis/checkup.db.test.ts`.
- **Children's pages crashed on the preview (11 December 2026, fixed).** Test journeys started
  under question pool g6-pool-2 could not continue after the pool became g6-pool-3 (a journey
  keeps the pool it started with), and the child home page crashed on them. The children's
  pages also show a server error's message on the preview (`src/components/PreviewError.tsx`),
  never in production. **Founder decision (11 December 2026): option 2, built.** Every deploy's
  seed (production too) closes an unfinished journey whose question pool or rules are out of date
  (`closeOutdatedJourneys`): it is kept with `closedReason` "questions_changed", the parent sees
  "Stopped early" and a plain note ("Nothing {name} did is lost"), no conclusion is claimed, and
  the child starts afresh with the new questions on the same check-up evidence (no new check-up
  needed). Nothing is removed. Finished journeys are history and are never changed. Tests:
  `src/learning/engine/store.db.test.ts`, `src/learning/engine/parent-words.test.ts`.

## Waiting for the founder

See `docs/open-questions.md`, especially:

- 180-186 and the approval list in `docs/deployment-safety.md`: deployment safety, the hosted
  read-only preflight, the Grade 6 replacement and the evidence-integrity proposal;

- 107: version 4: refer after 'forgotten twice', or plan spaced revision first;
- 108: approve committing the teach-4 stage; recount teach-3 or leave it (106 answered by the
  founder on 10 December 2026: Option 3, teach-4);
- 100: keep or change the tracker's "latest 3 answers on 2 different days" rule;
- 101: better check questions for six mix-ups;
- 102: the T3 teacher review (`docs/review/t3-teacher-brief.md`), to be commissioned;
- 103: may the hidden-set author agent write its one sealed file into the project;
- 96–98: teacher questions from the question-quality work; 94: activation criteria per capability.

## Next development priorities (once the founder decides)

1. T3: a qualified Grade 6 teacher reviews the 16 explanations (correctness, CAPS, mix-up,
   Grade 6 fit, whether B really teaches differently).
2. Teaching engine versions 3 and 4 done as investigations (10 December 2026). The founder's
   next step: prove the actual learning experience, including real learners in a properly
   designed pilot (approval needed), rather than more engine versions.
3. Better check questions for the six weakly checked mix-ups (draft, teacher-reviewed), and
   enough questions and question forms to unblock the six mix-ups blocked from teaching journeys
   (founder decision 4 above; plus the two percentage mix-ups, which need a Grade 6 story question).
4. Only after that, and with approval: shadow mode, then a small consented pilot on South
   African hosting (T4).
