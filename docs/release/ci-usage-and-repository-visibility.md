# GitHub Actions usage and making the repository private (22 December 2026)

Founder decision FD-0054: the repository stays public **for now** because going private could cost
money. This is not the permanent strategy. The plan below lowers check usage first, then
re-assesses. No setting has been changed and nothing has been bought.

## 1. Measured usage (job time, not workflow time)

Source: the GitHub Actions API, every job of the latest 300 workflow runs (17–22 December 2026,
5.2 days). Billable minutes are counted the way GitHub bills private repositories: each job's
time, rounded up to the next minute.

| Workflow                      | Billable job minutes | Share |
| ----------------------------- | -------------------: | ----: |
| CI (on pushes)                |                3,702 |   74% |
| Wraggies test environment     |                  868 |   17% |
| Candidate mobile verification |                  168 |    3% |
| Wraggies V3 mobile preview    |                  124 |    2% |
| CI (pull requests)            |                   34 |    1% |
| All others                    |                   80 |    2% |
| **Total**                     |            **4,976** |       |

- That is about **960 minutes a day, roughly 29,000 a month** at this pace. The pace is high
  because many builders are active in parallel; a quieter month would use less.
- 3,400 of the CI minutes came from pushes to `wraggies-unified-candidate`: 134 pushes, each
  verified once, about 28 minutes each. The largest jobs are the five database shards and the
  browser tests.
- **No duplicates of the same kind:** no workflow ran twice for the same commit.
- **Wasted time:**
  - 985 minutes were in runs that failed (some from flaky tests, some from real defects);
  - 417 minutes were in runs cancelled because a newer push replaced them, which is the
    intended saving behaviour but still billed.

## 2. Reductions that keep every check (approved, being done)

The founder approved these on 22 December 2026, provided no educational, security or technical
verification requirement is weakened (FD-0058). They are being done now; none removes a check.

| Change                                                                                                              | Expected saving                       | Verification kept?                                                                |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | --------------------------------------------------------------------------------- |
| Permanent `integration` preview replaces the temporary test environment for founder testing                         | most of 868 (≈17%)                    | Yes: the temporary environment stays for engineering only                         |
| Retire the separate Astra V3 mobile preview once Astra uses the unified preview                                     | ≈124 (≈2%)                            | Yes: candidate and integration mobile checks cover the same app                   |
| Push the candidate in batches (after each merge group) rather than after every small commit                         | large share of 3,400; estimate 40–60% | Yes: each pushed commit still gets full CI, and every integration PR runs in full |
| Fix the known flaky test (`g4-base-ten` time-out under load) so runs stop failing and being re-run                  | part of 985                           | Yes: the test is fixed, not skipped                                               |
| Stop the research-branch workflows (EI, FD, MTL5B) that still run on old branches, once those branches are archived | small                                 | Yes: their frozen results stay in the archive                                     |

Estimated total after these changes: **about 10,000–14,000 minutes a month** at today's level of
activity. This is an estimate; it will be re-measured two weeks after the permanent preview runs.

## 3. What going private would mean

Prices and plan limits below are from GitHub's published plans as Claude understands them. **Confirm
on GitHub's pricing and billing pages before deciding.** Prices change.

| Item                                                                                           | Public (today)                      | Private on GitHub Free                                                                                  | Private on GitHub Pro (about US$4/month)       |
| ---------------------------------------------------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Actions minutes                                                                                | Free, unlimited on standard runners | 2,000 included a month, then paid per minute (Linux roughly US$0.006–0.008)                             | 3,000 included, then the same per-minute price |
| Our usage now (≈29,000/month)                                                                  | US$0                                | roughly US$160–220/month                                                                                | roughly US$150–210/month                       |
| After reductions (10–14k)                                                                      | US$0                                | roughly US$50–100/month                                                                                 | roughly US$45–90/month                         |
| Branch protection                                                                              | Free                                | **Not available** on private repositories                                                               | Available                                      |
| Deployment environments and environment secrets (our `preflight` and test-environment secrets) | Free                                | **Not available** on private repositories: the database preflight's protected secret would stop working | Available (check the reviewer rules)           |
| Vercel (Hobby)                                                                                 | Works                               | Works with a private repository in a personal account                                                   | Same                                           |
| Claude, Astra, ChatGPT access                                                                  | Works                               | Each needs its GitHub app or connector granted to the private repository                                | Same                                           |
| Old shared links                                                                               | Work                                | Stop working for anyone not signed in with access                                                       | Same                                           |

Conclusion: going private on the free plan would **remove** branch protection and the protected
database-preflight secret. Both are safeguards we rely on. Realistically, private means GitHub Pro
plus paid Actions minutes, unless check usage drops below the included minutes. The founder has
excluded a self-hosted runner and any additional paid infrastructure (FD-0059).

**Decision for the founder, later:** when the reductions have been measured, choose between
staying public for longer or GitHub Pro with a monthly Actions budget. Nothing changes until
then.
