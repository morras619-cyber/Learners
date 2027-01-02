# Stage 47: Ready for the test

Status: **approved by the founder with all proposals (8 December 2026); built and approved (8 December 2026).**

Order agreed by the founder (8 December 2026): **Stage 47 (this plan)**, then **Stage 48
(written answers for Grades 7, 4 and 5)**, then **Stage 42 (the learning world map)**.

## 1. Why

Parents pay to know their child will be ready for the next test, and to see that the app is
helping. The app already prepares a child well once a test is on the calendar (study plan,
daily missions, a practice test shaped like the school test), but the parent has to piece the
picture together from several pages, and nothing reaches them unless they open the app.

This stage gives the parent three things they can see and use, and tells them at the right
moment on their phone:

1. **"Ready for Friday?"**: one card per upcoming test: topic by topic, how ready the child is
   and what the app is doing about it.
2. **Two practice tests per test**: a short "Where are we?" check when the test is added, and a
   full "Dress rehearsal" two days before, so the parent sees the progress in between.
3. **"Help tonight"**: a short note for the parent: two questions to ask at supper (with the
   answers) and the mistake to watch for.
4. **Notifications on the phone** from the app itself (founder decision, 8 December 2026: nothing
   that costs money is sent by email).

It works for **every grade, 1 to 7**, for tests and exams on the calendar.

## 2. Rules this stage keeps (CLAUDE.md and earlier decisions)

- **Never "struggling" from one session.** A topic is described only after enough of the
  child's own work (section 3); before that the card says "Not enough practice yet to tell".
- **No new curriculum.** Every question and answer comes from the app's existing questions;
  every "watch out for" comes from the child's own mix-ups or the national ANA reports already
  in `docs/research/exam-blueprints.md`. Nothing is invented. Draft content shows the
  prototype banner as everywhere else.
- **Nothing costs money.** No email, no paid notification service, no third-party scripts.
- **Children's data stays minimal.** The readiness card is worked out from records we already
  keep. New data is only what notifications need (section 6), listed in the data inventory.
- **Authorization on the server for every query**, with a test that a parent cannot see another
  family's card, notes or notification settings.
- **Children never see a readiness rating** and are never compared. They see only their own
  study steps and practice tests, as today.

## 3. "Ready for Friday?" (parent)

**Where:** on the parent's home page (one card per test in the next 14 days, nearest first) and
on the test's page in the calendar.

**What it shows, per topic of the test:**

| Word shown            | When (numbers in `RULES`, for a teacher to check)                                                                                                                                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Ready**             | At least 2 practice sessions on the topic, mastery "strong" or "building confidence", and not flagged for practice; or 70% or more on this topic in the latest practice test (with at least 3 questions on the topic). |
| **Nearly there**      | At least 2 sessions, mastery "building confidence" or "getting started", not flagged.                                                                                                                                  |
| **Needs more work**   | At least 2 sessions, and flagged for practice by the existing mastery rules (never from one session).                                                                                                                  |
| **Not started yet**   | No practice on the topic yet.                                                                                                                                                                                          |
| **Too early to tell** | Only 1 session so far.                                                                                                                                                                                                 |

Under the topics, **one plain sentence** about the plan, worked out from the study plan, for
example: "Fractions needs more work: 2 more short sessions are planned before Friday, and the
dress rehearsal is on Wednesday." When the study plan has fewer days left than the topics need,
it says so kindly and offers "Add a study day".

**Over time:** "Where are we?" mark and "Dress rehearsal" mark side by side once both exist
("Where are we: 6 out of 10. Dress rehearsal: 15 out of 20").

## 4. Two practice tests

- **"Where are we?"** (new): offered as soon as a test is added that is at least 5 days away.
  About 10 questions, 2 or 3 per topic, no clock, no marks shown to the child as a score (the
  child sees "Thanks! Your plan is ready."). The study plan then gives more time to the topics
  that went worst. It is a practice test like today's (same tables, a new kind value), so it is
  in the data download and deleted with the child as before.
- **"Dress rehearsal"**: today's practice test, now placed by the study plan two days before
  the test (one day before for tests added late), shaped like the school test from its blueprint
  (Grades 4-7) or spread evenly over the topics (Grades 1-3). Written answers where the grade has
  them (Grade 6 now; Grades 7, 4 and 5 in Stage 48).
- Children can still take extra practice tests whenever they like, as today.

## 5. "Help tonight" (parent)

A short note on the test's page, and in a notification on study days (section 6). For the
topic that needs the most work (or the next topic in the plan):

- **Ask at supper:** two questions from the app's own question bank for that topic, with the
  answer for the parent. It prefers questions the child got wrong recently, then questions they
  have not seen. Tap questions are shown as plain questions; maths sums come from the templates
  (the code works out the answer).
- **Watch out for:** the child's own most common mix-up on the topic (the existing mix-up
  words, written for parents); if there is none, the national pattern from the ANA reports where
  one exists for that area; otherwise nothing.
- **About 5 minutes**, and a reminder that it is fine to say "let's look it up together".

Not in this stage: lists of key words per topic. They would be new content for every topic in
every grade (thousands of entries) and need a teacher. Flag 3.

## 6. Notifications on the phone

**How:** standard web push, the free way phones receive notifications from web apps. The app
works it out on our own server and encrypts each message; the phone maker's delivery service
(Google, Apple or Mozilla) passes it on but cannot read it. No paid service, no tracking. On
iPhones (iOS 16.4 and later) it works only from the home-screen app, so the parent sees a short
"Add Learners to your home screen" tip there. A free, widely used code library (`web-push`)
does the encryption; the keys are our own, kept in env vars and read through `getConfig()`.

**Parents** (each kind can be switched off; quiet between 20:00 and 07:00):

- A test or exam reminder, on the days the parent chose in the calendar (1, 2 or 7 days before).
- "Ready for Friday?" once, two days before the test: "Science test on Friday: 3 of 4 topics
  ready. See the plan." (no child's nickname on the lock screen; it shows inside the app;
  flag 4).
- "Help tonight" on study days, at most once a day, at a time the parent chooses (default 17:30).
- "Answers to check" after a practice test with written answers (Stage 46).

**Children** (off unless the parent switches it on for that child's phone):

- At most one a day, at the study time the parent chose: "Time for today's adventure!".
- Never during school hours or after 19:00, never on a day with no study, never "you missed"
  or streak messages, never a score.

**Sending at the right time** needs a small job that runs every 15 minutes on the server
(`npm run notify`, started by the host's ordinary scheduler). Plain Node and PostgreSQL, so it
works on any South African host.

**New data** (listed in `docs/data-inventory.md`):

- `push_subscriptions`: for each phone that switched notifications on: the delivery address the
  phone gives us (a long web address), its two encryption keys, the parent account or linked
  child phone it belongs to, created and last-sent times. Removed when notifications are
  switched off, the phone is removed, the address stops working, or the account or child is
  deleted.
- `notification_settings`: per parent: which kinds are on, the "Help tonight" time; per linked
  child phone: on or off.
- Nothing about the phone itself (no model, name, IP or location).
- Audit log: notifications switched on or off.

## 7. Sub-stages

| Part    | Work                                                                                                                                                                 |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **47a** | Readiness rules (pure code, `RULES`), the "Ready for Friday?" card on the parent home page and test page, English and Afrikaans, family-scoping tests                |
| **47b** | "Where are we?" practice test, the study plan placing the dress rehearsal and using the check's results, the two marks side by side                                  |
| **47c** | "Help tonight": question choice, answers, mix-ups and ANA patterns, the note on the test page                                                                        |
| **47d** | Notifications: service worker, switch on/off screens for parents and child phones, the two tables, the 15-minute job, quiet hours, data inventory, export and delete |
| **47e** | Demo family, browser tests (parent and child phones), accessibility, screenshots, docs, full check, report                                                           |

## 7a. As built (8 December 2026)

- **Readiness** (`src/exams/readiness.ts`, `src/exams/ready.ts`): the founder's numbers (at
  least 2 sessions; 70% and at least 3 marks in a practice test). Card on the account page
  under "Coming tests" and a full page per test (`/account/calendar/event/<id>/ready`).
- **Quick check** (`kind = check` on practice tests): 6 questions for Grades 1-3, 10 for
  Grades 4-7, no written answers, no clock, no score for the child; offered until 3 days
  before the test. Topics under half their marks (at least 2 marks) get an extra study day and
  come first. The dress rehearsal is the last free day at least 2 days before the test, when an
  earlier study day exists.
- **Help tonight** (`src/exams/help-tonight.ts`): two questions from our own question bank
  (wrong recently first, then unseen), the answers, and the child's own mix-up (only when it came
  back, by the same rule as the parent's topic page: `src/evidence/mix-up-came-back.ts`) or a
  national pattern from the ANA 2014 report (`data/exams/national-mistakes.json`, language
  subjects Grades 4-6 only).
- **Notifications** (`src/lib/push.ts`, `src/notifications/notify.ts`, `public/sw.js`,
  `/account/notifications`): standard web push with our own keys (`npm run push:keys`),
  `npm run notify` every 15 minutes on the host. Quiet 20:00-07:00, children's phones never
  after 19:00, each notification sent once, no nickname or typed title on the lock screen.
  Without keys the settings page says notifications are not set up; everything else works.
- **Demo:** Lindi has a quick check 4 days ago and a practice test 2 days ago.
- **Tests:** readiness (unit), ready, study plan, demo and notifications (database, including
  another family trying to reach ours), and `e2e/stage47.spec.ts` on two phones.

## 8. Flags (I will not decide these)

1. **The readiness numbers** (section 3: 2 sessions, 70%, at least 3 questions) are my
   proposal; a teacher should check them. They are all in one place so they can change.
2. **Lawyer (open question 83):** encrypted notifications passing through Google's or Apple's
   delivery service; what the privacy notice says; notifications to children's phones.
3. **Key words per topic** (section 5): leave out for now (my proposal), or plan a content stage
   with a teacher.
4. **The child's nickname on the lock screen.** My proposal: never; notifications say "Science
   test on Friday", and the nickname appears only inside the app. A parent with two children
   would see which child only after tapping.
5. **Hosting:** the 15-minute job needs a host where we can run a scheduled command (every
   option in `docs/decisions/hosting-and-email.md` allows it). No cost beyond the hosting.
6. **Grades 1-3 "Where are we?"**: 10 questions may be long for Grade 1. My proposal: 6
   questions for Grades 1-3.

## 9. Your approval

Reply "approve with your proposals", or tell me what to change (for example a different
readiness wording, a different "Help tonight" time, or children's notifications left out).
