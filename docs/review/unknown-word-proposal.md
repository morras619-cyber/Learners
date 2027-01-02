# An unknown word should wait for the parent, not get 0 (approved 31 December 2026)

**Built** on the branch `unknown-words-wait` as an interim safeguard (#144), for a later content version; not active
anywhere yet. In the audit's 121 invented answers, right answers that got 0 went from 18 to 3 (all three are
language questions). The app gives no mark it did not give before. The proposal as the founder read it:

**Now.** In 57 one-word questions where spelling is not tested, the app gives 0 at once for any single word it does not know, unless it is exactly one letter out. "Fotosinthesis" gets 0. The school memos cited in our Stage 46 spec take no mark off for spelling in content questions.

**Proposal.** In content questions, such a word waits for the parent instead of getting 0. It stays wrong at once in the 26 questions where spelling is tested. Recommended: also leave the 17 language questions among the 57 as they are ("worse" for "worst" really is wrong). So the change covers **40 questions**.

**For the child.** The result says "A grown-up will check this one" and shows the good answer, instead of 0. The mark can still become 0.

**For the parent.** A few more one-tick decisions, beside the model answer. Clearly wrong words ("respiration") would also wait, because the app cannot tell them from a spelling attempt.

**Example.** "What is the process called in which plants make food?" Child: "fotosinthesis". Now: 0 out of 1, unless the parent happens to look and changes it. With B5: waiting, the parent ticks 1 mark.

**Extra answers waiting per 20-question test** (audit's simulation, 300 made-up tests per term and subject). These are the MOST that could be added, if the app recognised none of the child's words. Right words are still marked at once, so the real number is lower.

|                                            | Average | Most in one test |
| ------------------------------------------ | ------- | ---------------- |
| All 57 questions                           | 0.7     | 7                |
| **The 40 content questions (recommended)** | **0.5** | **7**            |
| Grade 7 Natural Sciences, the highest      | 1.8     | 7                |
| Grade 6 Natural Sciences and Technology    | 1.6     | 4                |

Two in three tests would get none. Today a test asks the parent for about 5 answers, plus up to 6 short ones. Tests that could pass 8 waiting answers would go from 11% to at most 25%.

**Risks.**

- More work for parents. If a parent never checks, the mark waits for ever.
- A generous parent may accept a wrong word. Nobody has tested how well parents mark.
- It changes a rule you approved (Stage 46), and the marking file is part of the content version. The preview database would need a new version and your approval.
- Old answers keep their marks. Results before and after the change are then not marked by the same rule.

**Not solved by this.** Right words missing from our lists ("toneelspeler") would wait too, but a teacher should still review the 83 lists (B6).

**Question for the founder.** May an unknown word in these 40 questions wait for the parent instead of getting 0? Recommended: yes, together with the next content version, so that only one new version is needed.
