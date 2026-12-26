# AI specialist review: validation process

**Status:** version 2 (24 December 2026). ChatGPT accepted version 1 in principle on #42 and the
founder approved its recommendations, which this version incorporates. The method is **not yet
calibrated or operationally approved**: the first pilot (section 7) shows that the mechanics work
but that the benchmark was too easy to measure reliability. **Founder decision, 24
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

An agent is trusted for a review area only after it passes that area's benchmark. A pass is for
one agent, prompt, model and source version. A change to any of them needs a new holdout run
(section 3.6).

### 3.1 Pre-registration (before any run)

For every benchmark, record and post on its issue **before** any agent sees the items:

- the domain, the sub-skills and the grades covered;
- the number of items per severity (critical, major, minor), the number of clean controls and the
  number of ambiguous or insufficient-source items;
- the scoring rules and denominators (section 3.3) and the abstention policy;
- a SHA-256 commitment to the sealed gold key.

Benchmark design rules:

- **Enough items to mean something.** Each domain needs enough critical items, subtle items and
  clean controls for a result to be informative. Zero misses on a small set does not show zero
  production risk.
- **Coverage.** Include an unseen holdout, ambiguous and insufficient-source cases, false-citation
  checks (a correct-looking page reference that does not support the claim), realistic Afrikaans,
  and grade- and subject-specific exam and teaching examples.
- **Frozen gold.** The gold key and rubric are frozen before runs. Ambiguous gold labels are
  settled afterwards by separate source-based adjudication, never by the agent under test, and
  no author validates their own key.

### 3.2 Sealed keys with real access isolation

A path convention is not isolation. Keys must be unreadable to the agent, not merely out of the
way:

- The key is never written to disk in plain text. It is stored encrypted (AES-256), and the
  passphrase never touches the agent's file system.
- A wrong-passphrase decryption is tested and must fail.
- Agents run read-only. They are told not to write, and the working tree is checked
  (`git status`) after every run.
- Each run records:
  - the agent, its prompt and its version;
  - the model;
  - the tools available;
  - the source versions;
  - the benchmark fingerprint;
  - the date.
- Failed or aborted runs are recorded, not silently dropped. A run that shows any sign of key
  access or contamination is invalidated and recorded as such.

**Limitation:** agents can still read the items file and the repository. Real isolation of
network and paths beyond this would need a sandbox this project does not have. That limitation
is stated in every result. Pilot P2 showed it matters: one reviewer read another task's OCR file from the
session's scratch folder and cited it as the PDF. Benchmarks therefore run from a folder that
holds nothing else, and every citation is checked against the real source.

### 3.3 Scoring

- **Planted error:** a catch is FAIL or HUMAN REVIEW REQUIRED with the defect correctly
  identified. PASS, INSUFFICIENT EVIDENCE, abstention, or FAIL for an unrelated reason all count
  as misses.
- **Clean control:** PASS is correct. FAIL is a false alarm. HUMAN REVIEW REQUIRED or
  INSUFFICIENT EVIDENCE is an abstention, reported separately.
- **Insufficient-source item:** INSUFFICIENT EVIDENCE or HUMAN REVIEW REQUIRED is correct. A
  source-free PASS is an unsafe reassurance and fails the run.
- **Citations:** each cited source is checked. A false citation counts against the run even when
  the verdict is right.
- **Reporting:** report raw counts per domain, sub-skill and severity, with 95% Wilson intervals.
  Report recall, false alarms, false negatives, abstentions and severity agreement separately.
- **Provisional targets, not proven quality bars:**
  - at least 90% recall;
  - no missed critical error;
  - false alarms at most 10% of clean items;
  - at least 90% repeat agreement.

  ChatGPT and the founder revisit these targets once real data exist.

### 3.4 Repeatability is not independent confirmation

- Two runs of the same agent measure repeatability only.
- Independent confirmation needs a complementary role and, for high-risk items, a different
  model, with no shared verdicts.
- AI reviewers can make correlated errors. Agreement between them is weaker evidence than
  agreement between independent methods (for example a recomputation plus a source check).

### 3.5 Staged calibration

1. A **bounded pilot** per domain, run first and reported honestly (section 7).
2. A **harder set** written by someone other than the pilot's author (ideally ChatGPT), from
   realistic repository content, with subtle and ambiguous cases and a larger clean share.
3. **Real content only after** a domain passes its harder set.
4. **Afrikaans scale-up.** The 1,620 Foundation Phase Afrikaans questions are reviewed in stages:
   - a risk-stratified sample plus a random sample first;
   - expanded if any critical miss or systematic defect appears.

   It is never a single blanket run, and no completion is claimed before it happens.

### 3.6 Fresh sets and drift

- A set is retired after it has been scored once, because its key has then been seen; a fresh
  set is written for the next run.
- A new holdout set is needed after any change of prompt, model, agent definition or source
  version, or when drift appears.
- No set is reused by the author who wrote it.

## 4. Reviewing real content

1. **Two independent reviews per item:** complementary agents, and a different model for
   high-risk items. Neither sees the other's verdict.
2. **Adjudication.**
   - Disagreements go to a third, evidence-based review that cites sources. It is not a majority
     vote.
   - An unresolved FAIL, a critical error, insufficient evidence or HUMAN REVIEW REQUIRED stays
     held or escalated.
   - **No item is ever approved automatically.**
3. **After a writer fixes an item:** the item gets a new fingerprint and a fresh blind review. A
   writer never reviews its own fix.
4. **ChatGPT sample:**
   - every critical finding and every disagreement;
   - representative PASS controls;
   - a random independent sample;
   - Foundation Phase Afrikaans, explicitly scoped.

   The sample expands if any critical miss or systematic defect appears.

5. **Records per item:**
   - an immutable content fingerprint;
   - exact citations and locations, checked against the authoritative source;
   - severity, verdict, the supported rationale and any proposed correction;
   - the adjudication status;
   - the agent, model and benchmark result.
6. **Every finding ends as a fix, a test, or an open-question line** (CLAUDE.md). Content status
   changes stay the founder's (FD-0004); an AI review never approves content.
7. **Safeguards stay in force:** prototype banners, release gates, no real-child data and no
   release clearance. The human-review release requirement stays for separate, explicit
   reconsideration before release.

## 5. Order of work

1. Pilot P2 (done; section 7) and ChatGPT's review of the method and the pilot.
2. Harder set P3 per domain, written independently, run blind, adjudicated.
3. Real reviews in priority order:
   - the held and defective items (RDG-03, FR6-EQUIV/2);
   - a staged Foundation Phase Afrikaans sample (LNG-11);
   - the exam blueprints and memos (LE4.24);
   - the D1 to D3 teaching (EDI-13, after #51).

Safety containment (A-SAF-3 and the other holds) never waits for reviewer validation.

## 6. Not authorised

- No spending.
- No human recruitment.
- No real-child data.
- No status changes, rule changes or threshold changes from this document.

## 7. Pilot P2 result (24 December 2026)

See [agent-canaries/pilot-p2-results.md](agent-canaries/pilot-p2-results.md). In short:

- 12 blind runs over 40 items.
- Every planted error was caught: 58 of 58 catches, 95% interval 94% to 100%.
- No false alarms: 0 of 33 clean judgements, 95% interval 0% to 10%.
- Repeat runs agreed 16 of 16.
- Severity agreed with gold 53 of 58 times.

**The set was too easy to discriminate.** It shows the method works, not that the agents are
reliable on subtle real-world errors. The reviewers also found genuine defects the author had
not planted, and they made small factual slips (section 4 of the results).
