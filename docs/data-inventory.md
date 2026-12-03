# Data inventory

Every piece of personal data the app stores, and why. Updated with every schema change.
Retention periods are **not decided** and need a POPIA-experienced lawyer (open question 2).

## Parent / admin (`app.users`)

| Field                 | Why we need it                                              |
| --------------------- | ----------------------------------------------------------- |
| email                 | Sign-in, email verification, account notices                |
| emailVerifiedAt       | Proves the parent controls the address (needed for consent) |
| role                  | parent or admin, to decide what they may do                 |
| createdAt / updatedAt | Account history, support                                    |

Passwords are handled by the login library (Stage 2) and stored only as a one-way hash.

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

## Not personal data

Everything in the `curriculum` area (topics, objectives, questions, documents) is curriculum
content. The only personal link is the reviewer's user ID on reviewed content.
