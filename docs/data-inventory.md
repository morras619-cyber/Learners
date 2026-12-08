# Data inventory

Every piece of personal data the app stores, and why. Updated with every schema change.
Retention periods are **not decided** and need a POPIA-experienced lawyer (open question 2).

## Parent / admin (`app.users`)

| Field                 | Why we need it                                                                  |
| --------------------- | ------------------------------------------------------------------------------- |
| email                 | Sign-in, email verification, account notices                                    |
| emailVerified         | Proves the parent controls the address (needed for consent)                     |
| role                  | parent or admin, to decide what they may do                                     |
| twoFactorEnabled      | Admins only in practice: whether two-step login is switched on                  |
| createdAt / updatedAt | Account history, support                                                        |
| name, image           | **Always empty.** Required by the login library; the database refuses any value |

## Sign-in records (managed by the login library, Better Auth)

| Table         | Field(s)                                                                                          | Why                                                                                                                                                                                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| accounts      | user, password (argon2 one-way hash only), timestamps                                             | Checking the password at log in                                                                                                                                                                                                                                            |
| sessions      | user, random token, expiry (7 days), timestamps                                                   | Keeping the parent logged in. IP address and browser are **never** stored (database refuses them)                                                                                                                                                                          |
| verifications | email-confirmation token data, expiry (1 hour)                                                    | Confirming the parent's email address                                                                                                                                                                                                                                      |
| rate_limits   | key = visitor IP address + page path, count, last request time                                    | Slowing down password guessing. **Contains IP addresses**; rows not used for 24 hours are deleted automatically (checked at most every 10 minutes, on log-ins and PIN tries). Our own limits use keys `app:pin:<device ID>` and `app:export:<parent ID>` (IDs only, no IP) |
| two_factors   | user, authenticator secret (encrypted), 10 backup codes (encrypted), failed-code count, lock time | Two-step login for admins. Encrypted with the server's secret key, so a copy of the database alone cannot be used to make codes                                                                                                                                            |

Emails sent: email confirmation, and a notice to an existing account holder if someone tries to
sign up with their address. Locally these go to Mailpit; no real email provider is chosen yet.

## Child (`app.learner_profiles`)

| Field                              | Why we need it                                                                                                                                                                                                                                                                                               |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| nickname                           | So the child recognises their profile and the parent can tell children apart                                                                                                                                                                                                                                 |
| gradeNumber                        | To show the right curriculum                                                                                                                                                                                                                                                                                 |
| avatarKey                          | Lets young children pick their profile without reading; built-in pictures only                                                                                                                                                                                                                               |
| pinHash                            | Stops siblings using each other's profile; stored only as a one-way hash                                                                                                                                                                                                                                     |
| pinFailedAttempts / pinLockedUntil | Protection against PIN guessing                                                                                                                                                                                                                                                                              |
| outfitHat / outfitBackground       | Dress-up: the hat and background the child chose for their animal (built-in keys only, unlocked with XP; the database refuses anything else)                                                                                                                                                                 |
| language                           | The language the child learns in ("en" English or "af" Afrikaans), chosen by the parent: child screens, questions and the tutor use it. The database refuses anything else                                                                                                                                   |
| homeLanguage                       | Which language the child takes as Home Language subject at school ("en" or "af"; the other is their First Additional Language), chosen by the parent, so the child only sees their own two language subjects. The database refuses anything else                                                             |
| artForms                           | Grade 7 only: which two of the four Creative Arts subjects (Dance, Drama, Music, Visual Arts) the child takes, chosen by the parent, so the child only sees those two. Empty = not chosen yet (all four shown). The database refuses anything but none or two different art forms, and any for another grade |
| missionsOn                         | Daily missions (Stage 32) on or off for this child, chosen by the parent. Default on. Off hides "Today's adventure" only; nothing else changes                                                                                                                                                               |

Nicknames may contain letters, spaces, `-` and `'` only, so numbers (phone, ID) and email
addresses cannot be typed in.

## Family devices and children's log-ins

| Table                               | Field(s)                                                                    | Why                                                                                                                                                                                               |
| ----------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| family_devices                      | parent, hash of the device token, set-up / last-used / removed time         | Lets children log in with a PIN only on devices their parent set up. No device name, model, IP or browser stored                                                                                  |
| learner_sessions                    | child, device, hash of the session token, start / expiry (2 h) / ended time | Keeps a child logged in for a short time; gives access to that one child only. Database refuses sessions longer than 12 hours                                                                     |
| family_devices.onlyChosen           | yes / no                                                                    | Stage 41: yes for a child's phone linked with a code, which shows only the children chosen for it                                                                                                 |
| family_device_children              | device, child                                                               | Stage 41: which children a phone linked with a code may show. Deleted with the child or the device                                                                                                |
| device_link_codes                   | parent, hash of the one-time code, made / end (10 min) / used time          | Stage 41: links a child's own phone without the parent logging in on it. Works once; deleted a day after it ends. Database refuses codes that last longer than 30 minutes                         |
| device_link_code_children           | code, child                                                                 | Stage 41: the children a link code is for. Deleted with the code, the child or the parent                                                                                                         |
| family_devices.notifyOn, notifyTime | yes / no, a time (14:00-18:30)                                              | Stage 47: the parent switched on one daily "Time for today's adventure!" reminder for this phone, and when. Off unless the parent turns it on; switching off deletes the phone's delivery address |

Cookies: `learners.family_device` (random token, 180 days, HttpOnly) and
`learners.child_session` (random token, 2 hours, HttpOnly). Neither contains personal data.
A phone linked with a code (Stage 41) gets the same `learners.family_device` cookie. The code
is shown as text and as a QR code drawn by our own server; tries to use a code are counted
together for everyone (rate-limit key `app:linkcode:tries`, no IP), and codes made per parent
(`app:linkcode:<parent ID>`). The child's data download lists the linked phones that show the
child (dates only).

## Phone notifications (Stage 47)

Sent with standard web push: the phone's own browser gives us a delivery address at Google,
Apple or Mozilla's push service and two keys; each message is encrypted for that phone. No
email, no SMS, nothing paid. Lawyer question: open question 83.

| Table                 | Field(s)                                                                                                                         | Why                                                                                                                                                                                                                                     |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| push_subscriptions    | delivery address (URL), two keys, the parent **or** the linked child phone it belongs to (never a child), added / last-sent time | So a notification can reach a phone the person allowed. Deleted when the person stops notifications, the phone is removed, the push service says the address is gone, or the account is deleted. Nothing else about the phone is stored |
| notification_settings | parent, four on/off choices (answers to check, coming up, ready for the test, help tonight), a time (07:00-19:30)                | The parent's own choices. Deleted with the account                                                                                                                                                                                      |
| notifications_sent    | parent or linked phone, kind of notification, what it was about (a test's ID or a day), sent time                                | So the same notification is never sent twice. Deleted after 30 days                                                                                                                                                                     |

What a notification shows on the lock screen: no nickname, no event title or anything the
family typed; only the subject name, the kind of event and the day. Nothing is sent between
20:00 and 07:00, and a child's phone never after 19:00.

**Not collected:** surname, photo, date of birth, ID number, address, school, phone, email,
free-text answers outside practice tests (Stage 46 allows short typed answers in practice tests
only, Grades 4-7; see below).

## Relationships and consent

| Table           | Field(s)                                                       | Why                                         |
| --------------- | -------------------------------------------------------------- | ------------------------------------------- |
| guardian_links  | adult, child, relationship                                     | Decides who may see a child's data          |
| consent_records | who, which child, type, document version, given/withdrawn time | Legal proof of parental consent (POPIA s35) |

## Learning activity

| Table                 | Field(s)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Why                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| practice_sessions     | topic, activity type, start/finish time, counts, the session's list of questions (`plan`)                                                                                                                                                                                                                                                                                                                                                                                                                                            | Parent dashboard, progress; marking answers                                                                                                                                                                                                                                                                                                                                                                           |
| attempts              | question number, answer given (numbers/choice only), correct?, time taken                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Feedback, mastery, parent dashboard                                                                                                                                                                                                                                                                                                                                                                                   |
| help_tries            | Stage 49a: a try after help that followed a wrong first answer in practice: which answer it followed, the step (the same question again, or a twin question), the help shown just before (none, the hint, a worked example, the explanation), the twin as shown (question text, choices, right answer, worked step), answer given (numbers or choice keys only, at most 50 characters; empty when the child tapped "Show me the answer"), correct?, "showed the answer" yes/no, the mix-up a wrong tap may show (a fixed code), time | Helping a child understand after a mistake; later (Stage 49c) telling "can do it alone" apart from "getting it with help". Never counted as the child's own answer: mastery, levels, scores and XP use the first try only                                                                                                                                                                                             |
| mastery               | counts, level, needs-practice flag, difficulty level (1-3)                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Progress labels and suggestions; where to start next time ("start small, climb")                                                                                                                                                                                                                                                                                                                                      |
| xp_ledger             | points, reason, the practice round, practice test or daily mission (bonus) it came from, time                                                                                                                                                                                                                                                                                                                                                                                                                                        | Rewards                                                                                                                                                                                                                                                                                                                                                                                                               |
| stickers              | Stage 49b: a "Never gave up" sticker: child, why it was earned (kept going after a "not yet", came back to a hard skill on a later day, or finished a hard no-hints challenge), the fractions skill, the session it was earned in, time                                                                                                                                                                                                                                                                                              | A cosmetic reward for persistence only (never for hints, wrong answers or repeated tries). No XP. Never read by the Learning Brain or the parent report. In the data download (labelled as a reward); deleted with the child                                                                                                                                                                                          |
| class_topics          | child, subject, topic, time last changed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | "In class now": the topic the child's class is busy with (one per subject), chosen by the child or the parent, so it is shown first. Never used to judge the child                                                                                                                                                                                                                                                    |
| calendar_events       | child, kind, title, date, start/end time, repeats-weekly-until date, subject, reminder days, done time, timestamps                                                                                                                                                                                                                                                                                                                                                                                                                   | The family calendar (Stage 31b): tests, exams, projects, homework, sport and school events, so parents and children do not forget them. The parent types the title (at most 60 letters, one line, no email addresses or phone numbers); the child never types anything and can only tick their own homework and projects done                                                                                         |
| calendar_event_topics | event, topic                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Which curriculum topics a test or exam covers (chosen from the list, never typed), so revision can be suggested (Stage 31c)                                                                                                                                                                                                                                                                                           |
| study_availability    | child, study weekdays, session length (10-25 minutes), "no studying on busy days" yes/no, time changed                                                                                                                                                                                                                                                                                                                                                                                                                               | Study plans (Stage 31c): when the child can usually study, set by a parent. Without it the plan uses Monday to Thursday, 20 minutes                                                                                                                                                                                                                                                                                   |
| study_days            | child, day, change (skipped by the parent, extra day added by the parent, or "I did it" tapped by the child on a school-book day), time                                                                                                                                                                                                                                                                                                                                                                                              | The parent's changes to the study plan, and the one tap a child can make there. Deleted 3 months after the day                                                                                                                                                                                                                                                                                                        |
| practice_tests        | child, test on the calendar, subject, school-test pattern used, suggested minutes, the questions asked (kept so the answers can be shown afterwards), number answered, number right, marks (total, awarded so far) and answers waiting for the parent to check (Stage 46), start and finish time                                                                                                                                                                                                                                     | Practice tests (Stage 31d): a test shaped like the school test, so the child can try it and the parent can see the result. Kept apart from everyday practice and never used for progress. Kept until the parent deletes it                                                                                                                                                                                            |
| practice_test_answers | test, question number, topic, question as shown (prompt, choices, right answer, worked step; for written questions the marking guide), answer given (tapped, a typed number, or since Stage 46 a short typed answer of at most 30, 120 or 300 characters, empty for an answer written on paper), right or wrong, marks for the question and marks given, who marked it (app, waiting, parent), the memo points the parent ticked, when the parent checked it, mix-up code, time taken, time                                          | The marks, mistakes and time on a practice test, for the result screen and the parent's report. Typed answers (Grades 4-7, practice tests only) are seen only by the child and their own parent, are in the data download, and are kept until the parent deletes the test or the child (founder decision 7 December 2026; lawyer to confirm, open question 82). No "@", emoji or run of 5 or more digits can be typed |
| daily_missions        | child, day, the steps (kind, topic, size, reason, swaps used, which round or "I did it" ticked each), time made, time finished                                                                                                                                                                                                                                                                                                                                                                                                       | Daily missions (Stage 32): keeps the child's "Today's adventure" the same all day and records which steps are done, so one activity counts once and the bonus is given once. Worked out from data we already keep. Deleted 3 months after its day, with the child, and included in the download                                                                                                                       |

Notes:

- **Help, then try again (Stage 49a).** After a wrong first answer in practice, including
  Grade 6 fractions practice (not in memory or mastery challenges, practice tests, check-ups or
  "show what you learnt"), the session's `plan` briefly holds the
  open help step (which question, which choices are greyed out, and the twin question with its
  answer, on the server only) until the child finishes it. Each try after help is one
  `help_tries` row (at most one per step for each answer), in the data download with the
  answer it followed, and deleted with the child (it is removed with its answer).
- **The Learning Brain (Stage 49b, Grade 6 fractions only).** It stores **nothing new** about
  the child's learning: what Learners concludes (activity, evidence, the provisional level, what
  is still missing, slips or a pattern, the next step) is worked out each time from the
  answers, help tries and sessions already listed here, so it is always in the data download
  (as those rows) and goes when the child is deleted. Nothing is sent outside our server.
  The only new table is `stickers`, a reward.
- `practice_sessions.plan` holds the 10 questions made for that session (the question text,
  choices, correct answer, worked step and the numbers the tutor uses to explain it). It is
  generated from templates and contains no
  personal information; it is kept so answers can be marked on the server and shown to the
  parent later. The correct answers are never sent to the child's browser before they answer.
- `attempts.answerGiven` is a number or the choice tapped. Children cannot type free text
  (a number box only accepts digits; anything else gets "Please type a number." and is not
  stored).
- **Tap questions (Stage 25a).** For the hand-written questions of other subjects,
  `attempts.answerGiven` holds the keys of the options tapped (for example `b`, `a,c`, or
  `a:1,b:3` for matched pairs), never option text. **Spelling** (language subjects only) stores
  the **one word** the child spelled on the app's own letter keyboard: letters only, at most 20,
  in lower case, checked on the server; anything else (spaces, digits, signs, more than 20
  letters) is refused and not stored. It cannot hold a sentence. Purpose: to mark the answer
  and show the parent what was spelled. `attempts.shown` also records the question's id, its
  format and the options as shown. A wrong tap on an option that names a common mix-up stores
  that fixed code in `attempts.misconceptionCode` (as for check-ups; one answer is never enough
  to tell a parent anything). Open for a lawyer: decision 25.3 (a stored spelled word).
- **Make the word (Stage 35).** For letter-tile questions (Grades 1-3), `attempts.answerGiven`
  holds the keys of the tiles tapped, in order (for example `c,a,b`), never letters typed by
  the child. Nothing new about the child is stored.
- Time taken is measured on the device from when the question appears; it is not linked to
  any device or browser details.
- The parent dashboard and the weekly summary only **read** this data; they add no new
  fields or tables. The weekly summary is worked out when needed (nickname, number of sessions,
  minutes, topic titles) and is not stored.
- Each stored answer (`attempts.shown`) also records the difficulty level (1-3) the question
  was asked at.
- **Sounds on/off** for children's screens is remembered only on the phone itself (browser
  storage, key `learners.sounds`). It is not sent to us.
- **Check-ups and their follow-ups (Stage 22).** `practice_sessions.kind` says what the session
  was: ordinary practice, a check-up, a lesson read, practice with hints, practice on their own,
  or a retest. `practice_sessions.skillId` is the skill a lesson/practice/retest was for. Each
  check-up answer also stores `attempts.diagnosticItemId` and `attempts.skillId` (which
  question and skill), `attempts.category` (idea, calculation, word problem or mix-up check),
  `attempts.misconceptionCode` (which common mix-up a wrong answer matches, a fixed code such as
  `ADDS_TOPS_AND_BOTTOMS`, never free text) and `attempts.notSure` (the child tapped "I'm not
  sure yet"; then the answer is stored as `?`). Since Stage 24c, `attempts.laterRecheck` (yes/no)
  marks the few questions mixed in about a week after a skill was learnt, to see whether it
  stuck; the child sees nothing different. Since Stage 24d, `attempts.hintShown` (yes/no) says
  whether the child opened the hint in "practise with hints" before answering (since Stage 49a
  also in everyday practice), and `attempts.exampleShown` (yes/no, Stage 49a) whether they
  watched "Show me how" before answering; either makes the answer "supported", not the child's
  own unaided work, and never changes rewards. While a round is open its `plan` also lists the
  questions where "Show me how" was opened before answering. A lesson's
  `practice_sessions.plan` holds only which explanation was read (1, or 2 for "learn it another
  way"); which step an answer came from is `practice_sessions.kind`. The round a skill is in
  (first, once more, another way, a step back, a break) is not stored: it is worked out from
  these sessions each time. Purpose: to work out, from several answers over
  several days, which part of a topic is hard and why, and to suggest next steps to the child
  and parent. **No label about the child is stored**: "needs help", "strong" and "likely
  misunderstanding" are worked out from these answers each time a page is shown, so deleting the
  answers removes them. Check-up answers do not change the practice progress labels (`mastery`).
- Practice is not written to the audit log (it is ordinary learning activity, not a sensitive
  event).
- **Calendar (Stage 31b).** Each event belongs to one child; "add for my other children too"
  makes a separate copy per child. Only the child's own parents can see, change or delete it;
  the child sees only their own. The database itself refuses a title over 60 characters or on
  more than one line, a badly written time, repeats longer than a year or on school work, a
  subject on sport, and "done" on anything but homework and projects. Events are **deleted
  automatically 3 months after their date** (or after the last week of a repeat), checked
  whenever the parent opens the calendar or the account page. Whether 3 months is right is for
  the lawyer (lawyer checklist). Ordinary calendar edits are not written to the audit log.
  Reminders are shown in the app only (no email, no phone notifications) and nothing is stored
  for them besides `reminderDaysBefore`.
- **Study plans (Stage 31c).** The plan itself is **not stored**: it is worked out each time it
  is shown, from the calendar's tests and their topics, `study_availability`, `study_days` and
  the child's existing progress (`mastery`, which already needs several answers over at least
  two sessions before a topic counts as hard). Whether today's session is done is worked out
  from the practice sessions finished today. Nothing labels the child; the parent sees only
  "extra time: found hard" next to a topic, using the same cautious rule as the progress page.
- **Practice tests (Stage 31d).** `practice_tests` and `practice_test_answers` are separate
  from practice sessions and attempts: a practice test never changes `mastery`, never counts as
  a practice round for the study plan, and never labels the child. The only other record it
  makes is one `xp_ledger` row (the same 10 XP as a practice round, within the daily cap), linked
  by `practiceTestId`. The child sees only "x out of y" and last time's mark; the parent sees the
  marks per topic, kinds of mistakes and time. Tests are kept until the parent deletes one or the
  child; how long they should be kept is a lawyer question (lawyer checklist).
- **Written answers in practice tests (Stage 46).** In a practice test (Grades 4-7 only) a child
  may type a short answer: at most 30 characters for a word, 120 for a short answer and 300 for
  a few sentences. Letters, numbers, spaces and ordinary punctuation only: "@", emoji and any
  run of 5 or more digits are refused before anything is stored, so an email address or phone
  number cannot be typed by accident. Answers written on paper store nothing typed
  (`answerGiven` is empty). The code marks an answer only when it matches an accepted answer;
  everything else waits (`markedBy = waiting`) for the parent, who ticks the memo's points
  (`pointsTicked`, `checkedAt`, `markedBy = parent`). Typed answers are never scanned, never sent
  to another company, and never seen by admins or written to the audit log. Everyday practice
  and missions stay tap-only.
- **Daily missions (Stage 32).** `daily_missions` holds only which steps were suggested to the
  child on a day, why (for example "revision: last practised 8 days ago" or "get ready for the
  Maths test"), and which activity ticked each step. It is worked out from data we already keep
  (the study plan, check-ups, `mastery`, "in class now"), so it is no new kind of information
  about the child. The child's answering pace, used to size the steps, is calculated when needed
  from `attempts.timeTakenMs` and **not stored**. The mission's bonus is one `xp_ledger` row
  linked by `dailyMissionId`, which the database allows only once per mission. Missions are
  deleted 3 months after their day (the same clean-up as calendar events); whether 3 months is
  right goes to the lawyer with the calendar question. `learner_profiles.missionsOn` is the
  parent's switch.
- **Activity types (Stage 34).** `practice_sessions.activity` says which kind of practice a
  session was: an ordinary round, a quick challenge, a memory challenge, a mastery challenge or
  puzzles. It is about how the questions were chosen, not about the child. The session's `plan`
  also notes whether hints were hidden and which topics the questions came from. The mastery
  star ("Mastery challenge done") is **not stored**: it is worked out from the finished mastery
  challenge (at most one wrong). Challenge answers count towards `mastery` like ordinary
  practice; no new field about the child is kept.

## Security records

| Table     | Field(s)                                                      | Why                                   |
| --------- | ------------------------------------------------------------- | ------------------------------------- |
| audit_log | actor ID, action, target ID, small non-personal details, time | Security and accountability; IDs only |

Audit actions so far: sign-up, email confirmed, log in, failed log in (reason only, no email
or password), log out, consent given, consent withdrawn; child added, child details changed
(field names only, never the values), PIN reset, child log in, wrong PIN, profile locked, child
log out; family device set up, family device removed; admin granted / removed, content status changed
(item code, old and new status); child's data downloaded, child deleted, whole account deleted.

## Download and delete (parents' rights)

- **Download**: a parent can download everything stored about their own child as a JSON file:
  profile (nickname, grade, avatar, dates), consent records, every practice session and
  answer, progress, XP, log-in times, the "in class now" topics, calendar events, study times and study-plan changes, practice tests, daily missions, and the audit events about the
  child. The PIN is stored
  only scrambled and is not included.
- **Delete**: removes the child's profile, practice sessions, answers, progress, XP, "in class
  now" topics, calendar events, study times, study-plan changes, practice tests, daily missions, guardian links and log-in sessions from the database (deleted, not hidden). What stays, with nothing
  that names the child: the parent's consent record for that child, marked withdrawn and
  unlinked (proof of consent; how long to keep it is open question 5), and audit log entries,
  which hold only random IDs. Backups, once there are any, will still hold the data until they
  expire (to decide with hosting).
- **Delete the whole account**: the parent types their password and ticks a box. Every child
  only they look after is deleted as above; a child who also has another guardian is kept for
  that guardian. Then the parent's login, sessions, family devices, email-confirmation records,
  two-step login records **and their consent records** are deleted. What stays: audit entries
  with random IDs only (an "account deleted" entry records how many children were deleted, no
  email). Whether proof of consent must be kept after an account is deleted is a question for
  the lawyer (lawyer checklist, question 8).

## Not personal data

Everything in the `curriculum` area (topics, objectives, questions, documents, and the official
names in other languages: `subject_translations`, `topic_translations`, `objective_translations`)
is curriculum content. So are the check-up tables (`diagnostic_skills`,
`diagnostic_skill_objectives`, `diagnostic_skill_earlier`, `diagnostic_skill_order` (which skill to
learn first, Stage 24), `misconceptions`,
`diagnostic_items` (since Stage 24c with `use`: practice, or kept for re-checks), `skill_lessons` (since Stage 24 with a first and a second explanation); since Stage 24e `diagnostic_skills.workOnNext` and `tryTogether`, the parent texts per skill): skills, common mix-ups, question settings and lessons, with
no information about any child. The only personal link is the reviewer's user ID and time on topics and objectives
(who last changed the review status). Admin pages show the reviewer's email to other admins.
