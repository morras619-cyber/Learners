# Grade 6 fractions pilot: completion record

**Status:** complete in the synthetic testing environment only (founder approval, 20 December
2026).

> **Status correction, 24 December 2026 (A-SAF-6).** Early Help and the teaching engine are now
> on by default everywhere, production included (FD-0040, founder directive 22 December 2026),
> with `EARLY_HELP=false` and `TEACHING_ENGINE=false` as kill switches. Draft content is still
> refused in production. The safeguard statements below describe the pilot as it was completed.

At completion it was **not** released: nothing here is active in production, and all content is draft.
Two release requirements remain mandatory (section 5).

Branch `wraggies-unified-candidate`, verified at commit `cb8f06f` (code at `21e106e`).

## 1. What the pilot set out to prove

Founder, 18 December 2026: one guided Grade 6 fractions experience that helps a child overcome a
real mathematical difficulty. The child discovers the difficulty, is taught it, practises,
proves it alone and remembers it later, behind one button on the approved Home screen, reusing
the existing Learning Brain. Learners works beside teachers, says "we don't know yet" when the
evidence is thin, and calls in a parent or teacher when it cannot help enough
(`docs/learners-philosophy.md`).

## 2. Architecture

One educational engine, one evidence rule, one server boundary.

| Layer                                     | What it does                                                                                                                                                                                                                                         | Where                                                                                                         |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Diagnosis                                 | Check-ups find likely mix-ups (never from one session), with misconception-aware question generators where code computes every answer                                                                                                                | `src/diagnosis/`                                                                                              |
| Learning Brain (authoritative)            | Activity, evidence, understanding, next step; the 80% rule                                                                                                                                                                                           | `src/learning/brain.ts`, `src/diagnosis/evidence.ts`                                                          |
| One independence rule                     | Decides whether an answer was the child's own work; only independent answers can show "can do it alone" or "remembers it"                                                                                                                            | `src/learning/independence.ts`                                                                                |
| Teaching engine                           | A pure policy per mix-up journey: explain (A, then B), practise with fading help, check alone, later checks at 7 and 21 days, re-teach, formal referral after 12 practice days without enough progress                                               | `src/learning/engine/policy.ts`, `rules.ts`, `types.ts`                                                       |
| Journey store and sittings                | Saves journeys and decisions, replays the policy, turns its requests into sittings, chooses questions, protects memory checks                                                                                                                        | `src/learning/engine/store.ts`, `sitting.ts`, `sitting-rules.ts`                                              |
| Teaching scenes (trusted server delivery) | The 11 Master Teaching Library lessons (FR-001 to FR-011), delivered one frame at a time by the server. Answer keys and later frames never reach the phone. The closing line is written by the server from what really comes next                    | `src/teaching/scenes.ts`, `src/teaching/scene-library.json`, built from `docs/specs/master-teaching-library/` |
| Early help (proposal, testing only)       | Another explanation after 3 unsuccessful teaching sittings; a gentle parent heads-up after 5 on at least 2 days; a progress note for improvement with help; withdrawal only on independent improvement or when the engine confirms "can do it alone" | `src/learning/early-help.ts`                                                                                  |
| Parent wording                            | Honest, label-free words for journeys, the heads-up and the progress note; tested against banned words                                                                                                                                               | `src/learning/engine/parent-words.ts`                                                                         |
| Phone app (Expo)                          | Approved Home screen, guided journey screens, TeachingScene renderer (Astra's designs)                                                                                                                                                               | `mobile/`                                                                                                     |
| Phone API                                 | Journey list, start, answer, help, lesson done, scene frames; family-scoped on the server                                                                                                                                                            | `src/app/api/mobile/v1/journeys/`                                                                             |
| Parent website                            | Learning page per child with journeys, the heads-up or progress note, and the evidence behind them                                                                                                                                                   | `src/app/account/children/[childId]/learning/`                                                                |
| Test environment                          | A private, temporary copy with made-up families, opened from GitHub Actions; never touches hosted data                                                                                                                                               | `docs/test-environment.md`, `.github/workflows/test-environment.yml`                                          |

Switches (`src/lib/config.ts`, read only through `getConfig()`):

- `TEACHING_ENGINE`, `ALLOW_DRAFT_CONTENT` and `EARLY_HELP` are off in production.
- Production refuses to start with draft content or early help on.
- Teaching scenes need both the engine and draft content on.

## 3. Verified functionality

All verified with made-up learners only.

1. **Guided journey end to end.** The check-up finds a mix-up, then the journey runs: lesson
   (scene), questions alone, practice with fading help, checks alone, memory checks at 7 and 21
   days, and re-teaching when needed. Walk-through: `src/learning/guided-journey.db.test.ts`,
   with seven made-up children over 30 days.
2. **Independent evidence only.** Hints, worked examples, guided practice, repeated questions
   and teaching in the same sitting never count as doing it alone. Locks:
   `src/diagnosis/quality.lock.test.ts`, `src/learning/next/outcomes.lock.test.ts`.
3. **Memory checks protected.** A memory check that is due is opened before other journeys. It
   is not moved or spoiled by look-backs, weekly check-ups, practice or scenes. Two-journey
   regression test in `src/learning/engine/sitting.db.test.ts`.
4. **Trusted scene delivery.** One frame at a time; nothing private bundled into the phone app
   (MTL isolation guard). The closing line matches what follows, in English and Afrikaans, for
   every lesson and every help level (`src/teaching/scenes.test.ts`).
5. **Earlier help.** Another explanation after 3 unsuccessful sittings. Thando's comparing
   trouble clears after the number-line scene.
6. **Parent heads-up and progress note.**
   - When it shows: after 5 meaningful unsuccessful sittings on at least 2 days, never from one
     session.
   - "Getting better, with help" when sittings improve only with help.
   - Withdrawn only after 2 sittings that went well on enough independent answers, or when the
     engine confirms "can do it alone".
   - Help never resets the count.
   - Only the child's own parent can see it, and it is never sent as a message.
   - Tests: assisted improvement, independent improvement, insufficient evidence and recurrence.
7. **Formal referral unchanged.** A grown-up is called in after 12 practice days without enough
   progress (Marike, day 19), and the heads-up gives way to it.
8. **Afrikaans.** All scene lines and the new app lines were reviewed (AI only) and corrected in
   the library sources.
9. **Production safeguards.** Draft content and early help are refused in production. There is
   no second evidence system. The frozen DX system is intact (51 files, 2026-12-12).

Final checks, 20 December 2026:

- 4,485 unit and database tests; 68 browser tests; 329 mobile tests.
- Format, lint, typecheck and build.
- GitHub CI and candidate mobile verification passed on `cb8f06f`. The Master Teaching Library
  check passed on `0f648a4`, the last commit that changed the library.
- Founder hands-on testing in the test environment (Thando PIN 5823, Sipho PIN 1470; parent
  learning page).

Details and every founder decision: `docs/specs/stage-49-learning-brain.md` sections 21 to 24.7.

## 4. What the pilot taught us (to reuse across Grades 1 to 7)

- One engine per skill, driven by mix-up journeys, scales by adding content (a subject pack, its
  mix-ups and lessons), not code.
- The independence rule must be applied once, from the same facts, everywhere. The review found
  a gap where guided practice was not marked as help, and it was fixed. New surfaces should call
  `independence()` rather than rebuild the facts.
- Server-delivered scenes keep answers private and let the server word the closing line, so the
  child is never told something the app then does not do.
- Synthetic walk-throughs over 30 days find real gaps that unit tests miss; keep one per grade.
- Every parent sentence needs a test against labels and over-claiming.

## 5. Remaining release requirements (mandatory)

1. **Human teacher review.** A qualified Grade 6 teacher reviews the 11 lessons, explanations A
   and B, the mix-ups, the check questions and the parent wording. A human Afrikaans maths
   teacher reviews the Afrikaans, especially:
   - "tellers" for counters next to "teller" for numerator;
   - "boaan"/"onderaan" for the top and bottom of a fraction;
   - two heavy sentences in FR-004 and FR-006;
   - "beker", "kwartmeters" and "kwartliters";
   - the greater-than sign phrasing.

   Until then every item stays `draft`.

2. **Website teaching-scene parity.** The website gets the same trusted scene delivery as the
   phone. Until then a scene left unfinished on the website is offered again on the phone.

Also needed before any real family uses it (standing rules, not new work):

- South African hosting.
- Founder approval to merge, migrate and activate. The two CRA release migrations go only
  through their own path.
- A consented, properly designed pilot.
- The open thresholds stay founder decisions: early-help numbers, "sufficient independent
  answers" (2 answers, half right), and whether to refer earlier.

Nothing in this milestone was merged, deployed or migrated, and no hosted data was changed.
