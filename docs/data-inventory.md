# Data inventory

Every piece of personal data the app stores, and why. Updated with every schema change.
Retention periods are **not decided** and need a POPIA-experienced lawyer (open question 2).

## Parent / admin (`app.users`)

| Field                 | Why we need it                                                                  |
| --------------------- | ------------------------------------------------------------------------------- |
| email                 | Sign-in, email verification, account notices                                    |
| emailVerified         | Proves the parent controls the address (needed for consent)                     |
| role                  | parent or admin, to decide what they may do                                     |
| createdAt / updatedAt | Account history, support                                                        |
| name, image           | **Always empty.** Required by the login library; the database refuses any value |

## Sign-in records (managed by the login library, Better Auth)

| Table         | Field(s)                                                       | Why                                                                                                                                   |
| ------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| accounts      | user, password (argon2 one-way hash only), timestamps          | Checking the password at log in                                                                                                       |
| sessions      | user, random token, expiry (7 days), timestamps                | Keeping the parent logged in. IP address and browser are **never** stored (database refuses them)                                     |
| verifications | email-confirmation token data, expiry (1 hour)                 | Confirming the parent's email address                                                                                                 |
| rate_limits   | key = visitor IP address + page path, count, last request time | Slowing down password guessing. **Contains IP addresses**; old rows are not yet cleaned up automatically (retention: open question 2) |

Emails sent: email confirmation, and a notice to an existing account holder if someone tries to
sign up with their address. Locally these go to Mailpit; no real email provider is chosen yet.

## Child (`app.learner_profiles`)

| Field                              | Why we need it                                                                 |
| ---------------------------------- | ------------------------------------------------------------------------------ |
| nickname                           | So the child recognises their profile and the parent can tell children apart   |
| gradeNumber                        | To show the right curriculum                                                   |
| avatarKey                          | Lets young children pick their profile without reading; built-in pictures only |
| pinHash                            | Stops siblings using each other's profile; stored only as a one-way hash       |
| pinFailedAttempts / pinLockedUntil | Protection against PIN guessing                                                |

**Not collected:** surname, photo, date of birth, ID number, address, school, phone, email,
free-text answers.

## Relationships and consent

| Table           | Field(s)                                                       | Why                                         |
| --------------- | -------------------------------------------------------------- | ------------------------------------------- |
| guardian_links  | adult, child, relationship                                     | Decides who may see a child's data          |
| consent_records | who, which child, type, document version, given/withdrawn time | Legal proof of parental consent (POPIA s35) |

## Learning activity

| Table             | Field(s)                                                                 | Why                                 |
| ----------------- | ------------------------------------------------------------------------ | ----------------------------------- |
| practice_sessions | topic, start/finish time, counts                                         | Parent dashboard, progress          |
| attempts          | question shown, answer given (numbers/choice only), correct?, time taken | Feedback, mastery, parent dashboard |
| mastery           | counts, level, needs-practice flag                                       | Progress labels and suggestions     |
| xp_ledger         | points, reason, time                                                     | Rewards                             |

## Security records

| Table     | Field(s)                                                      | Why                                   |
| --------- | ------------------------------------------------------------- | ------------------------------------- |
| audit_log | actor ID, action, target ID, small non-personal details, time | Security and accountability; IDs only |

Audit actions so far: sign-up, email confirmed, log in, failed log in (reason only, no email
or password), log out, consent given, consent withdrawn.

## Not personal data

Everything in the `curriculum` area (topics, objectives, questions, documents) is curriculum
content. The only personal link is the reviewer's user ID on reviewed content.
