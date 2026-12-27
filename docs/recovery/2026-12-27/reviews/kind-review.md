Agent: Assessment and Diagnostic Specialist
  Task: independent check of the repeated-kind rule (question 452), commit fd78323 against c844d41. All evidence is **simulated**, never real children. No repository file changed.
  
  ## Verdict: ACCEPT WITH CHANGES
  Merge only with the switch off, after findings 1 to 3. I approve no activation.
  
  ## My tests
  I wrote my own children and driver on the real engine: 22 profiles, 14 draft journeys, Grade 6 fractions (skill gaps and 6 mix-ups).
  
  **1. Switch off: PASS.** 11,022 journeys (582,467 questions) on five rules versions gave identical requests, answers, decisions and outcomes on both commits.
  
  **2. Author's main table: reproduced** (draft journeys / Grade 6, wrongly called able).
  
  | Child | Mine off | Mine on | Author off | Author on |
  |---|---|---|---|---|
  | Always wrong on one kind | 74.1 / 57.1% | 1.2 / 3.0% | 74.1 / 51.0% | 1.2 / 3.6% |
  | Wrong 4 of 5 | 91.8 / 78.3% | 64.2 / 54.3% | 90.9 / 72.0% | 63.0 / 51.9% |
  | Same, asked twice | - | 31.5 / 22.8% | - | 32.1 / 25.5% |
  
  - My Grade 6 mix of journeys differs, which probably explains the gap there.
  - **Missing from his table:** children who slip 1 in 5, and guessers.
  - With about 7% extra slips, "always wrong" falls from 61.5% to 0.5%.
  - "Stops midway" falls from 29.6% to 5.5%.
  - **No change:** "understands", "only with help" and "earlier idea unavailable".
  - **"Earlier idea, taught later":** 5.2% of children who had learnt it are held back.
  - **"Bad days":** 1.1% held back.
  - **Story questions fail:** wrongly able 10.2% → 7.2%.
  
  **3. Evidence rules: PASS, except finding 3.**
  - No "able" rested on helped answers or on one day.
  - 60 of 60 repeat runs were identical, and every journey ended.
  - The order of answers matters sensibly: a right check after the last miss clears the kind.
  
  **4. Production refusal: PASS.** The 21 unit and config tests pass. No new marking or stored evidence. I read the stop and rest database tests but did not run them.
  
  ## Findings
  
  **HIGH 1. A kind with no new questions left traps the child.**
  - `policy.ts:1005, 1239` starts a new block, but the kind can never clear.
  - In a capped-pool test, a child who missed twice and then got everything right went from 10 visits and 32 questions (off) to 46 visits and 180 questions. That child was never called able.
  - It happens with real Grade 6 kinds: `compare-unit`, `compare-related`, `biggest-of-three`, `equiv-choose`.
  - In app-reachable journeys, 2 of 168 children slipping 1 in 10 hit it. Both did 46 visits and were never called able.
  - The author's page mentions only that "able" is not said, not this cost.
  - **Outcome: fix.** End promptly with "we don't know yet". **Test:** kind limited to 3 questions, wrong, wrong, then right; expect no "able", no request and no six-week run.
  
  **HIGH 2. Untrue parent sentence.**
  - `parent-update-words.ts:206, 250`: "we haven't yet seen it go right alone".
  - For children slipping 1 in 5, all 36 journeys ending on this note (draft and Grade 6, once and twice) had already shown that kind right alone.
  - Line 204, "We practise that kind first, then ask it again", also appears when the journey has ended.
  - **Outcome: fix.** For example: "it is not steady yet". **Test:** wrong, right alone, wrong, then window end.
  
  **MEDIUM 3. Up to four questions alone in one day.**
  - The existing limit is two (`checks.perDay`). `policy.ts:996` adds two more after the normal two.
  - This happens at least once in about 25% of journeys of children slipping 13%.
  - The author's page says "no more than two of these", which hides the total.
  - **Outcome: fix** (ask the next day) or founder decision.
  
  **MEDIUM 4. "One kind" when two are wrong.**
  - `parent-update-words.ts:95, 300`: all 104 such requests for the two-kinds child said one kind.
  - In 38 of them, half or fewer of the latest six answers alone were right, although the text says "most".
  - **Outcome: fix and test.**
  
  **MEDIUM 5. A useful explanation is recorded as failed.**
  - A one-kind request makes every explanation given so far "failed" for the whole skill (`history.ts` failure points, `delivery.ts` `failedStrategies`). This is from reading the code.
  - In 51 of 64 such requests in mix-up journeys, an explanation had been recorded as working.
  - **Outcome: open question.**
  
  **LOW 6. Teaching is only partly different.**
  - The order is a worked example of the kind, the unused explanation, then the same type of worked example again with new numbers.
  - If both explanations were already used, only the worked example remains before a request.
  - The comment "each way once" (`policy.ts:1018`) is inaccurate.
  - **Outcome: teacher review.**
  
  **LOW 7. "What Wraggies plans next" contradicts the decision.** It says "questions without help" while the next step is teaching (`parent-update.ts:106`, from code). **Outcome: fix.**
  
  **LOW 8. Memory checks do not use the rule.** A child wrong 4 times in 5 who gets through is still told "remembered". **Outcome: open question.**
  
  Otherwise the wording is calm, with no blame or labels, in both languages. Afrikaans still needs a first-language reader.
  
  ## Ask once or twice?
  
  | Child (draft journeys / Grade 6) | Off | Once | Twice |
  |---|---|---|---|
  | Wrong 4 of 5, wrongly able | 92 / 78% | 64 / 54% | 32 / 23% |
  | Guesses that kind, wrongly able | 78 / 69% | 21 / 42% | 12 / 27% |
  | Slips 1 in 10, held back | - | 0 / 0.5% | 0.3 / 0.8% |
  | Same, extra questions | - | 0.4 / 0.4 | 1.7 / 2.1 |
  | Slips 1 in 5, held back | - | 4.5 / 4.1% | 13.6 / 14.4% |
  | Same, extra questions | - | 6 / 7 | 21 / 20 |
  
  **I recommend twice, as the proposal for the teacher to judge,** and only after findings 1 to 3.
  - **Why:** many kinds are taps with 2 to 4 choices, so one lucky tap can clear a kind missed on two days. That is a conclusion from one answer, which our standards forbid.
  - **For the founder:** a wrong "can do it" is silent and moves the child on. A wrong "not yet" is visible.
  - **For the teacher:** the price falls on the child who is right about 8 times in 10. About one in seven is held back, with about 20 more questions. Is that child "able"? If yes, choose once.
  - Three missed days plus twice is weaker: always-wrong rises to 18.5% wrongly able (draft journeys).
  
  ## Limits
  - Under these rules the app starts only Grade 6 mix-up journeys (`store.ts:657`). There, "always wrong" goes from 53.6% to 6.5%. The 14 draft journeys and Grade 6 skill gaps are unreachable, so question 452 stays open for them. The author's "Grade 6" figure is therefore wider than what the app can reach.
  - 168 to 648 journeys per cell: allow a few points either way.
  - Not run: database tests, browser screens, and the rule combined with the transfer check.
  
  Scripts and output: `/tmp/claude-0/-home-user-Learners/4ceb8e36-1c19-5c54-878d-a2a88984774a/scratchpad/night3/kind-test/` (`ident.ts`, `main.ts`, `repro.ts`, `extra.ts`, `few.ts`; `gap.txt`, `mix.txt`, `repro.txt`).
