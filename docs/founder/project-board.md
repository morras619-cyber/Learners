# Project board register (22 December 2026)

GitHub is the central project management system (founder, 22 December 2026). All work is one issue
in this repository, on the private project **Wraggies Product Development**.

## How fields are kept

GitHub refuses project changes from Claude's environment, so Claude cannot set the board's own
fields. The four fields are mirrored as **repository labels**, which Claude keeps current:
`status: …`, `owner: …`, `workstream: …`, `priority: …`, with exactly your field values. Each
issue carries one label of each kind. The labels are the source of truth until the fields are
synchronised (below). On the board, add the **Labels** column to any view to see them, or set the
fields once from the table.

Rules:

- **Integrated** means verified and available in the unified app through normal navigation, not
  merely merged. Claude closes an issue only when it is Integrated.
- **Founder Approval** items are decisions only you can make. **Blocked** names what it waits for.
- One parent issue per workstream; sub-issues for real deliverables; no duplicates. Each issue
  states its scope, "done when", verification and dependencies.
- No prices, contracts, quotes or other confidential business information in issues (the
  repository is public). Business details are private draft items on the board, under #37 in name
  only.

## Workstream parents

| Workstream                                                   | Parent |
| ------------------------------------------------------------ | ------ |
| Application Development (one unified app, permanent preview) | #2     |
| Design and Graphics                                          | #4     |
| Repository and Governance                                    | #5     |
| Educational Intelligence                                     | #6     |
| Curriculum and Content                                       | #7     |
| Infrastructure and Security (release before real families)   | #8     |
| Business and Commercial                                      | #37    |

## Register

| Issue                                                        | Item                                                                                                 | Status           | Owner   | Workstream                  | Priority      | Parent                                                                                                                                    | Depends on        |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- | ---------------- | ------- | --------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| [#2](https://github.com/morras619-cyber/Learners/issues/2)   | WUI — Unify Wraggies into one verified integration candidate                                         | In Progress      | Claude  | Application Development     | P1 — Critical | #{"message":"No parent issue found","documentation_url":"https://docs.github.com/rest/issues/sub-issues#get-parent-issue","status":"404"} | —                 |
| [#3](https://github.com/morras619-cyber/Learners/issues/3)   | Integration preview anchor — DO NOT MERGE (draft)                                                    | Blocked          | Claude  | Repository and Governance   | P7 — Deferred | #{"message":"No parent issue found","documentation_url":"https://docs.github.com/rest/issues/sub-issues#get-parent-issue","status":"404"} | —                 |
| [#4](https://github.com/morras619-cyber/Learners/issues/4)   | Permanent Wraggies design standard — phone, tablet and web parity                                    | In Progress      | Astra   | Design and Graphics         | P2 — Urgent   | #{"message":"No parent issue found","documentation_url":"https://docs.github.com/rest/issues/sub-issues#get-parent-issue","status":"404"} | —                 |
| [#5](https://github.com/morras619-cyber/Learners/issues/5)   | Repository consolidation: one repository structure, one process (ORG1–ORG8)                          | In Progress      | Claude  | Repository and Governance   | P2 — Urgent   | #{"message":"No parent issue found","documentation_url":"https://docs.github.com/rest/issues/sub-issues#get-parent-issue","status":"404"} | —                 |
| [#6](https://github.com/morras619-cyber/Learners/issues/6)   | Educational intelligence: identify and teach on the same day                                         | In Progress      | Claude  | Educational Intelligence    | P2 — Urgent   | #{"message":"No parent issue found","documentation_url":"https://docs.github.com/rest/issues/sub-issues#get-parent-issue","status":"404"} | —                 |
| [#7](https://github.com/morras619-cyber/Learners/issues/7)   | Curriculum and content quality                                                                       | In Progress      | Claude  | Curriculum and Content      | P3 — High     | #{"message":"No parent issue found","documentation_url":"https://docs.github.com/rest/issues/sub-issues#get-parent-issue","status":"404"} | —                 |
| [#8](https://github.com/morras619-cyber/Learners/issues/8)   | Infrastructure, security and release requirements before any real family                             | Backlog          | Founder | Infrastructure and Security | P4 — Medium   | #{"message":"No parent issue found","documentation_url":"https://docs.github.com/rest/issues/sub-issues#get-parent-issue","status":"404"} | —                 |
| [#9](https://github.com/morras619-cyber/Learners/issues/9)   | Fix the teaching-journey test failures from the data-driven journeys merge                           | In Progress      | Claude  | Educational Intelligence    | P1 — Critical | #2                                                                                                                                        | —                 |
| [#10](https://github.com/morras619-cyber/Learners/issues/10) | Approved features on by default, each with a kill switch; security review of the opened phone routes | In Progress      | Claude  | Infrastructure and Security | P1 — Critical | #2                                                                                                                                        | —                 |
| [#11](https://github.com/morras619-cyber/Learners/issues/11) | Full CI on the candidate and the first pull request into integration                                 | Ready            | Claude  | Repository and Governance   | P1 — Critical | #2                                                                                                                                        | #9, #10           |
| [#12](https://github.com/morras619-cyber/Learners/issues/12) | Permanent preview database: read-only preflight, approval record, four migrations                    | Ready            | Claude  | Infrastructure and Security | P1 — Critical | #2                                                                                                                                        | #11               |
| [#13](https://github.com/morras619-cyber/Learners/issues/13) | Founder: require `required-full-ci` in branch protection for integration and main                    | Blocked          | Founder | Repository and Governance   | P1 — Critical | #2                                                                                                                                        | #11               |
| [#14](https://github.com/morras619-cyber/Learners/issues/14) | Founder: make integration the default branch                                                         | Blocked          | Founder | Repository and Governance   | P2 — Urgent   | #2                                                                                                                                        | #9, #10, #11, #12 |
| [#15](https://github.com/morras619-cyber/Learners/issues/15) | Phone app on the permanent preview: connection steps and founder device check                        | Backlog          | Founder | Application Development     | P2 — Urgent   | #2                                                                                                                                        | #12               |
| [#16](https://github.com/morras619-cyber/Learners/issues/16) | Founder phone check of the living mascot, then release it                                            | Backlog          | Founder | Design and Graphics         | P3 — High     | #2                                                                                                                                        | #15               |
| [#17](https://github.com/morras619-cyber/Learners/issues/17) | Archive finished branches by tag and manifest (no deletion)                                          | Backlog          | Claude  | Repository and Governance   | P3 — High     | #5                                                                                                                                        | #14               |
| [#18](https://github.com/morras619-cyber/Learners/issues/18) | Retire obsolete workflows and apply the approved CI savings                                          | Ready            | Claude  | Repository and Governance   | P3 — High     | #5                                                                                                                                        | #14               |
| [#19](https://github.com/morras619-cyber/Learners/issues/19) | One asset library: bring Astra's approved A1 films and G4.1 reference into the app                   | Ready            | Astra   | Design and Graphics         | P2 — Urgent   | #5                                                                                                                                        | —                 |
| [#20](https://github.com/morras619-cyber/Learners/issues/20) | Academic-calendar branch: two held migrations and the active-version filter                          | Founder Approval | Founder | Curriculum and Content      | P4 — Medium   | #5                                                                                                                                        | —                 |
| [#21](https://github.com/morras619-cyber/Learners/issues/21) | Independent audit handover for ChatGPT                                                               | Backlog          | Claude  | Repository and Governance   | P3 — High     | #5                                                                                                                                        | #14               |
| [#22](https://github.com/morras619-cyber/Learners/issues/22) | Founder question: does the 18 December freeze list still apply?                                      | Founder Approval | Founder | Repository and Governance   | P3 — High     | #5                                                                                                                                        | —                 |
| [#23](https://github.com/morras619-cyber/Learners/issues/23) | Journeys batch 2: fix review findings (Grade 6 six-digit place names, Grade 7 percentages)           | In Progress      | Claude  | Educational Intelligence    | P2 — Urgent   | #6                                                                                                                                        | —                 |
| [#24](https://github.com/morras619-cyber/Learners/issues/24) | Journeys batch 3                                                                                     | Backlog          | Claude  | Educational Intelligence    | P3 — High     | #6                                                                                                                                        | #23               |
| [#25](https://github.com/morras619-cyber/Learners/issues/25) | Answer shown in the picture: fix across the whole question bank                                      | In Progress      | Claude  | Curriculum and Content      | P2 — Urgent   | #6                                                                                                                                        | —                 |
| [#26](https://github.com/morras619-cyber/Learners/issues/26) | Teacher review: engine v4.5 numbers, Grade 6 fractions Ideas I1–I8, D1/D2 difficulty catalogues      | Blocked          | Founder | Educational Intelligence    | P3 — High     | #6                                                                                                                                        | —                 |
| [#27](https://github.com/morras619-cyber/Learners/issues/27) | Decision: Afrikaans wording for parents' journey messages                                            | Founder Approval | Founder | Educational Intelligence    | P4 — Medium   | #6                                                                                                                                        | —                 |
| [#28](https://github.com/morras619-cyber/Learners/issues/28) | D1–D3 curriculum source labels (open question 278)                                                   | Backlog          | Claude  | Curriculum and Content      | P3 — High     | #7                                                                                                                                        | —                 |
| [#29](https://github.com/morras619-cyber/Learners/issues/29) | Afrikaans first-language teacher review of the Life Skills corrections (open question 290)           | Blocked          | Founder | Curriculum and Content      | P4 — Medium   | #7                                                                                                                                        | —                 |
| [#30](https://github.com/morras619-cyber/Learners/issues/30) | Depth top-up: at least 8 different questions per app-assessable objective                            | Backlog          | Claude  | Curriculum and Content      | P4 — Medium   | #7                                                                                                                                        | —                 |
| [#31](https://github.com/morras619-cyber/Learners/issues/31) | Final 1024 px app icon (no redesign)                                                                 | Ready            | Astra   | Design and Graphics         | P2 — Urgent   | #4                                                                                                                                        | —                 |
| [#32](https://github.com/morras619-cyber/Learners/issues/32) | Touch targets below 48 px (35–44 px buttons)                                                         | Backlog          | Claude  | Design and Graphics         | P3 — High     | #4                                                                                                                                        | —                 |
| [#33](https://github.com/morras619-cyber/Learners/issues/33) | South African hosting for the live app and database                                                  | Backlog          | Founder | Infrastructure and Security | P5 — Low      | #8                                                                                                                                        | —                 |
| [#34](https://github.com/morras619-cyber/Learners/issues/34) | Legal review: consent, retention and children's privacy (POPIA)                                      | Backlog          | Founder | Infrastructure and Security | P5 — Low      | #8                                                                                                                                        | —                 |
| [#35](https://github.com/morras619-cyber/Learners/issues/35) | Store builds and device tests (iPhone, Android, tablets)                                             | Backlog          | Claude  | Application Development     | P4 — Medium   | #8                                                                                                                                        | #31, #16          |
| [#36](https://github.com/morras619-cyber/Learners/issues/36) | Homework Helper (typed questions first)                                                              | Backlog          | Founder | Educational Intelligence    | P6 — Future   | #8                                                                                                                                        | —                 |
| [#37](https://github.com/morras619-cyber/Learners/issues/37) | Business and commercial (details on the private board only)                                          | In Progress      | Founder | Business and Commercial     | P4 — Medium   | #{"message":"No parent issue found","documentation_url":"https://docs.github.com/rest/issues/sub-issues#get-parent-issue","status":"404"} | —                 |

## Synchronising board fields with labels (investigated 22 December 2026)

- **GitHub's built-in board automations cannot do it.** They add items and set Status on add,
  close or merge; none reads labels.
- **A small GitHub Actions workflow can, at no cost.** Actions minutes are free on a public
  repository. When an issue's labels change, it would set the matching board field. A run takes
  seconds and fires only on label changes. No new service or infrastructure is needed.
- **What it needs from you:** the workflow's built-in token cannot reach a personal account's
  project. You would create one GitHub token with access to projects (and nothing else) and save
  it as a repository secret. That is a credential decision, so it is yours. The token never
  appears in code or logs.
- **After going private:** it would use a few minutes a month of the free allowance.
- **Recommendation:** wait until the board has been used for a week or two. If keeping fields in
  step by hand becomes a chore, approve the token and Claude adds the workflow, with a test. Until
  then the labels are authoritative.
