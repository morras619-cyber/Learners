# AI specialist review: validation process

**Status:** proposed process for ChatGPT's independent review (#42). **Founder decision, 24
December 2026:**

- No paid human teachers are recruited at this stage.
- The specialist AI agents in `.claude/agents/` are used extensively to review:
  - CAPS and ATP alignment;
  - educational accuracy;
  - question quality and difficulty;
  - examination papers and memoranda;
  - teaching explanations and interventions;
  - Afrikaans grammar, terminology and natural language;
  - age appropriateness;
  - assessment validity and independent-learning evidence.
- The agents must first pass a rigorous validation.
- ChatGPT reviews the method and the findings independently.
- AI specialist review is kept clearly separate from human teacher verification. The human-review
  release requirements are kept, to be reconsidered before release.

## 1. What AI specialist review is, and what it is not

| It is                                                                           | It is not                                                |
| ------------------------------------------------------------------------------- | -------------------------------------------------------- |
| A documented check by a validated specialist AI agent, cross-checked by ChatGPT | Teacher review, educator sign-off or human verification  |
| Evidence that an item passed defined checks against cited sources               | Evidence that children learn from it                     |
| Recorded as `AI specialist review` with agent, set, date and scope              | Recorded or reported as "teacher-reviewed" or "verified" |

- In the CAR1 register and the forthcoming Educational Verification Register, AI specialist review
  is its own evidence kind. It never counts towards human or educational verification.
- Child and parent screens keep the prototype banner, and no wording may imply that a teacher
  reviewed anything. FD-0004 already says founder approval is not teacher review; the same applies
  to AI review.
- The outstanding human-review release requirements stay recorded as release requirements:
  - ASM-29: assessment rules and the question bank;
  - LNG-11: Afrikaans;
  - #26: engine numbers;
  - #29: Life Skills Afrikaans.

  Each is marked "AI specialist review in place; human review to be reconsidered before release".
  None is closed.

## 2. Reviewer roles

Each role uses an agent that already exists; no new agent is created. One agent covers one
discipline, and agents whose canary results overlap may be merged (CLAUDE.md).

| Review area                                          | Agent                                                    |
| ---------------------------------------------------- | -------------------------------------------------------- |
| CAPS and ATP alignment, terms, grade placement       | `curriculum-researcher`                                  |
| Answer keys, accepted answers, pictures, sources     | `content-auditor`                                        |
| Subject correctness and subject marking method       | `subject-specialist` (one discipline per run)            |
| Diagnosis, evidence, independence, retention, papers | `assessment-specialist`                                  |
| English and Afrikaans wording, KABV, reading load    | `language-accessibility` (Afrikaans as a fluent teacher) |
| Teaching explanations and interventions              | `learning-designer`, reviewed by `subject-specialist`    |
| Age appropriateness                                  | `language-accessibility` and `ux-reviewer`               |

Writers never review their own work. Reviewers may not change files: `git status` is checked
after every run, and the run is discarded if anything changed.

## 3. Validation before an agent is trusted

An agent is trusted for a review area only after it passes that area's benchmark. This applies to
every role, not only the three agents that passed canary set 1.

1. **Benchmark sets with planted errors.**
   - Canary set 1 (9 December) proved method only. Its errors were deliberately obvious.
   - New sets are written per area, starting with:
     - set 2 (subtle errors; README and results.md list the planned kinds);
     - an Afrikaans set: near-miss KABV terms, natural but wrong register, anglicisms, and
       grammar that is acceptable in speech but not in a Grade 4 text;
     - an exam-paper and memo set: wrong mark totals, a missing accepted alternative, a
       cognitive-demand mismatch, an out-of-term topic;
     - a teaching set: a correct-looking explanation with a mathematical error, an explanation
       that teaches a misconception, an intervention that cues the answer.
   - Each set has clean controls (at least a quarter of its items) to measure false alarms.
2. **Keys out of sight.**
   - Keys are written by the main session or ChatGPT, never by the agent under test, and are
     stored outside the agents' working paths, as `agent-canary-key-set-1.md` is today.
   - A run that quotes a key does not count.
3. **Blind runs.**
   - The agent sees the items only, not which ones are planted or how many.
   - Item order is shuffled per run.
4. **Pass thresholds,** proposed for ChatGPT to confirm:
   - it catches at least 90% of planted errors;
   - it misses no planted safety or marking error;
   - at most one false alarm per ten clean items;
   - every verdict cites its source (document, page, quote) or says "insufficient evidence".
5. **Repeatability.** Each benchmark is run twice on different days, in a different order. The two
   verdict sets must agree on at least 90% of items; disagreements are listed and explained.
6. **Fresh sets.** A set is retired after three uses, and every new set is authored by someone
   other than the previous set's author, so agents cannot learn the answers.
7. **Results** are recorded in `docs/review/agent-canaries/results.md`: date, set, agent, catches,
   misses, false alarms, the repeat-run agreement, and a pass or fail for each area.

## 4. Reviewing real content

1. **Two independent reviews per item.** Two validated agents (or one agent in two independent
   runs with different item orders) review without seeing each other's verdicts.
2. **Cross-check.**
   - Where the two agree, the verdict stands.
   - Where they disagree, a third run arbitrates, citing sources, and the disagreement is
     recorded.
   - Any FAIL, or any HUMAN REVIEW REQUIRED, is kept as it is and never averaged away.
3. **ChatGPT reviews:**
   - the method;
   - a random sample of verdicts (at least 10% of items, and all FAILs, safety items and
     Afrikaans items in the Foundation Phase);
   - every disagreement.
4. **Every finding ends as a fix, a test, or an open-question line** (CLAUDE.md). A content fix is
   written by a writer agent and reviewed by a different agent.
5. **Records.** Each review records:
   - item ids;
   - content fingerprint;
   - agent and benchmark result;
   - date;
   - verdict;
   - sources;
   - the cross-check outcome.

   Content status changes stay the founder's (FD-0004); an AI review never approves content.

## 5. Order of work

1. ChatGPT reviews this method (#42).
2. Write and seal the benchmark sets, then run the blind validation and record the results.
3. First real reviews, in priority order:
   - the held and defective items (RDG-03, FR6-EQUIV/2);
   - the Afrikaans Foundation Phase bank (about 1,620 questions; LNG-11);
   - the exam blueprints and memos in `data/exams/blueprints.json` (LE4.24);
   - the D1 to D3 teaching (EDI-13, after #51).

No content, status, rule or threshold changes by this document. No cost.
