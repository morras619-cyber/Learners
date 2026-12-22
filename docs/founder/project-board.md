# Project board register (22 December 2026)

GitHub is the central project management system (founder, 22 December 2026). All work is tracked
as an issue in this repository, on the private project **Wraggies Product Development** (your
GitHub profile → Projects). Issues are added to the board automatically.

Claude cannot set the board's own fields: GitHub refuses project changes from Claude's
environment. Set each item's fields from the table below (Owner, Workstream and Priority once;
Status as it changes). Claude keeps this table and the issues current.

Rules:

- **Integrated** means verified and available in the unified application through normal
  navigation, not merely merged.
- **Founder Approval** items are decisions only you can make. **Blocked** says what it waits for in
  the issue.
- No prices, contracts, quotes or other confidential business information in issues: the
  repository is public. Keep those as private draft items on the board.
- One issue per meaningful piece of work; sub-issues under the parent. No duplicate issues.

| #   | Item                                                                                                       | Status           | Owner   | Workstream                  | Priority      | Parent |
| --- | ---------------------------------------------------------------------------------------------------------- | ---------------- | ------- | --------------------------- | ------------- | ------ |
| #2  | Unify Wraggies into one verified application on integration, with the permanent preview (existing, parent) | In Progress      | Claude  | Application Development     | P1 — Critical | —      |
| #3  | Integration preview anchor, draft pull request (existing)                                                  | Blocked          | Claude  | Repository and Governance   | P7 — Deferred | —      |
| #4  | Permanent design standard: phone, tablet and web parity (existing, parent)                                 | In Progress      | Astra   | Design and Graphics         | P2 — Urgent   | —      |
| #5  | Repository consolidation: one repository structure, one process (ORG1–ORG8)                                | In Progress      | Claude  | Repository and Governance   | P2 — Urgent   | —      |
| #6  | Educational intelligence: identify and teach on the same day                                               | In Progress      | Claude  | Educational Intelligence    | P2 — Urgent   | —      |
| #7  | Curriculum and content quality                                                                             | In Progress      | Claude  | Curriculum and Content      | P3 — High     | —      |
| #8  | Release requirements before any real family (production on main)                                           | Backlog          | Founder | Infrastructure and Security | P4 — Medium   | —      |
| #9  | Fix the teaching-journey test failures from the data-driven journeys merge                                 | In Progress      | Claude  | Educational Intelligence    | P1 — Critical | #2     |
| #10 | Approved features on by default, each with a kill switch; security review of the opened phone routes       | In Progress      | Claude  | Infrastructure and Security | P1 — Critical | #2     |
| #11 | Full CI on the candidate and the first pull request into integration                                       | Ready            | Claude  | Repository and Governance   | P1 — Critical | #2     |
| #12 | Permanent preview database: read-only preflight, approval record, four migrations                          | Ready            | Claude  | Infrastructure and Security | P1 — Critical | #2     |
| #13 | Founder: require `required-full-ci` in branch protection for integration and main                          | Blocked          | Founder | Repository and Governance   | P1 — Critical | #2     |
| #14 | Founder: make integration the default branch                                                               | Blocked          | Founder | Repository and Governance   | P2 — Urgent   | #2     |
| #15 | Phone app on the permanent preview: connection steps and founder device check                              | Backlog          | Founder | Application Development     | P2 — Urgent   | #2     |
| #16 | Founder phone check of the living mascot, then release it                                                  | Backlog          | Founder | Design and Graphics         | P3 — High     | #2     |
| #17 | Archive finished branches by tag and manifest (no deletion)                                                | Backlog          | Claude  | Repository and Governance   | P3 — High     | #5     |
| #18 | Retire obsolete workflows and apply the approved CI savings                                                | Ready            | Claude  | Repository and Governance   | P3 — High     | #5     |
| #19 | One asset library: bring Astra's approved A1 films and G4.1 reference into the app                         | Ready            | Astra   | Design and Graphics         | P2 — Urgent   | #5     |
| #20 | Academic-calendar branch: two held migrations and the active-version filter                                | Founder Approval | Founder | Curriculum and Content      | P4 — Medium   | #5     |
| #21 | Independent audit handover for ChatGPT                                                                     | Backlog          | Claude  | Repository and Governance   | P3 — High     | #5     |
| #22 | Founder question: does the 18 December freeze list still apply?                                            | Founder Approval | Founder | Repository and Governance   | P3 — High     | #5     |
| #23 | Journeys batch 2: fix review findings (Grade 6 six-digit place names, Grade 7 percentages)                 | In Progress      | Claude  | Educational Intelligence    | P2 — Urgent   | #6     |
| #24 | Journeys batch 3                                                                                           | Backlog          | Claude  | Educational Intelligence    | P3 — High     | #6     |
| #25 | Answer shown in the picture: fix across the whole question bank                                            | In Progress      | Claude  | Curriculum and Content      | P2 — Urgent   | #6     |
| #26 | Teacher review: engine v4.5 numbers, Grade 6 fractions Ideas I1–I8, D1/D2 difficulty catalogues            | Blocked          | Founder | Educational Intelligence    | P3 — High     | #6     |
| #27 | Decision: Afrikaans wording for parents' journey messages                                                  | Founder Approval | Founder | Educational Intelligence    | P4 — Medium   | #6     |
| #28 | D1–D3 curriculum source labels (open question 278)                                                         | Backlog          | Claude  | Curriculum and Content      | P3 — High     | #7     |
| #29 | Afrikaans first-language teacher review of the Life Skills corrections (open question 290)                 | Blocked          | Founder | Curriculum and Content      | P4 — Medium   | #7     |
| #30 | Depth top-up: at least 8 different questions per app-assessable objective                                  | Backlog          | Claude  | Curriculum and Content      | P4 — Medium   | #7     |
| #31 | Final 1024 px app icon (no redesign)                                                                       | Ready            | Astra   | Design and Graphics         | P2 — Urgent   | #4     |
| #32 | Touch targets below 48 px (35–44 px buttons)                                                               | Backlog          | Claude  | Design and Graphics         | P3 — High     | #4     |
| #33 | South African hosting for the live app and database                                                        | Backlog          | Founder | Infrastructure and Security | P5 — Low      | #8     |
| #34 | Legal review: consent, retention and children's privacy (POPIA)                                            | Backlog          | Founder | Infrastructure and Security | P5 — Low      | #8     |
| #35 | Store builds and device tests (iPhone, Android, tablets)                                                   | Backlog          | Claude  | Application Development     | P4 — Medium   | #8     |
| #36 | Homework Helper (typed questions first)                                                                    | Backlog          | Founder | Educational Intelligence    | P6 — Future   | #8     |
