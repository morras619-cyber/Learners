# Review checklist: POPIA-experienced lawyer

**For: a South African lawyer who knows POPIA and children's data.** Written by the developer
(Claude Code) to describe what the app does today. It is not legal advice, and none of the
answers below have been decided. Please mark each item "OK", "change" (with what), or
"discuss".

## What to send the lawyer

- This checklist.
- `docs/data-inventory.md`: every field we store and why.
- The draft Privacy Notice and Terms (the `/privacy` and `/terms` pages, also in
  `src/app/privacy/page.tsx` and `src/app/terms/page.tsx`).
- `docs/open-questions.md`, items marked "Legal".
- `docs/decisions/hosting-and-email.md` and `docs/decisions/leaked-password-check.md`.

## How the app works today (short)

- A **parent** (adult) creates the account with an email and password, confirms their email,
  and agrees to the Terms and Privacy Notice. We record who agreed, when, and which version.
- The parent adds **children**: nickname, grade, an animal picture and a 4-digit PIN. No
  surname, photo, ID number, school, address or phone. Before adding each child the parent
  confirms they are the parent or legal guardian and agrees on that child's behalf; this is
  recorded per child.
- Children practise maths on a phone the parent has set up. We store their answers, time spent
  and progress, and show these only to that child's parent.
- Parents can download a child's data, delete a child, withdraw consent, and delete their
  whole account. Deleting really deletes (details in the data inventory).
- No adverts, no outside analytics or trackers, no public profiles, no messaging between
  children.

## Questions

### Consent and children (POPIA sections 34 and 35)

1. Is a parent's on-screen confirmation that they are the parent or legal guardian enough, or
   do we need stronger checks? (We do not verify identity.)
2. Is consent per child, recorded with the notice version, sufficient? Is the wording on the
   "Add a child" and consent pages right?
3. When a parent withdraws consent, they are logged out, their children can no longer log in,
   and the data is kept until the parent agrees again or deletes the child or the whole
   account. Should withdrawal delete data automatically, or after a set time?
4. Is a nickname (which might be a real first name) plus grade personal information about a
   child? We treat it as such.

### Privacy Notice and Terms

5. Please rewrite or approve the draft Privacy Notice and Terms. When the text changes, every
   parent is asked to agree again; we only need the new text and a new version label.
6. Is a separate, simpler notice for children needed (for example one sentence on the child
   home screen)?

### Keeping and deleting data (open questions 2, 5, 12)

7. How long should we keep: parent accounts not used for a long time; consent records after
   withdrawal or deletion (we keep them, unlinked, as proof); audit-log entries (IDs only, no
   names or emails); backups?
8. After a child is deleted we keep the parent's withdrawn consent record for that child (no
   name) and audit entries with IDs. But when a parent deletes their **whole account**, their
   consent records are deleted too, and only audit entries with IDs remain. Should we keep
   some proof of consent after an account is deleted, and for how long?
9. Login rate-limit records hold IP addresses. We now delete them after 24 hours. Acceptable?

### Where data is processed (section 72, cross-border transfers)

10. All live data will be hosted in South Africa (decision pack). If email goes through a
    service outside South Africa, parents' email addresses and email contents leave the
    country. Is that acceptable with a mention in the Privacy Notice, or must email stay
    in South Africa?
11. The optional leaked-password check sends 5 characters of a scrambled password to a
    service outside South Africa (nothing personal). Does this need mentioning?
12. What must our contracts with the hosting and email providers contain (they are
    "operators", section 21)?

### Running the business

13. Who should be the Information Officer, and do we need to register with the Information
    Regulator before launch?
14. Do we need a PAIA manual, and what goes in it?
15. What should our process be if there is a data breach (section 22): who do we tell, and how
    fast? We can show the audit log of logins, consent changes, exports and deletions.
16. Can we email parents a weekly progress summary by default, or must they opt in? Does it
    count as direct marketing (it would contain no adverts)?
17. Second guardians are not built yet. When they are, can either guardian delete the child
    (open question 14)?
18. Anything else that must be in place before the first real family signs up?
19. The family calendar (Stage 31b): parents type short titles ("Project A", "Rugby") and add
    dates and times of tests, homework and sport for a child. Events are deleted 3 months after
    their date. Is that period right, and do children's activity schedules need extra care?
    Steps 5 and 6 of exam preparation (#176, not on any hosted database yet) add which parts of a
    topic are in a test and the titles of prescribed books. May parents type those titles under the
    notice as it is, or must it name them and parents agree again (open question 589)?
20. Practice tests (Stage 31d): each test keeps the questions, the child's answers, right or
    wrong, the kind of mistake and the time taken. They are kept until the parent deletes the
    test or the child. Should they be deleted automatically after a time (for example at the
    end of the school year)?
21. Paid teacher reviewers (`docs/review/teacher-review-plan.md`): what should their contract
    say about who owns their corrections (they should become ours), confidentiality, working as
    a contractor rather than an employee, and never seeing learner data? Does a teacher at a
    public school need anything from their employer before doing paid review work?
