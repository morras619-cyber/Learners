# R0: Independent genre review of the 11 integration-only reading passages

Recorded 17 December 2026 on the founder's instruction.

## Genre approval (recorded)

ChatGPT independently reviewed the 11 Afrikaans FAL Grade 7 passages that integration added
after the RG2C freeze (WUI3R) and accepted every proposed genre and subtype. The registry
(`docs/mobile/reading-genre-audit/rg2/integration-additions.json`, version `RG2-additions-v2`) now
records them as `genre_reviewed_not_runtime_approved` / `targeted_genre_reviewed`, the same status
as the other reviewed passages, with an `independentGenreReview` entry. Script:
`docs/integration/wui4/record-reading-review.cjs`.

Nothing is switched on: `runtimeEligible` stays `false` and `visualReview` stays `not_started` for
all 11. The 15 held questions on older passages also stay held. `rg2/verify.cjs` now fails if any
of these values change without a new record.

**Question count accepted:** the bank links 27 questions to these 11 passages (3+2+3+2+3+2+2+3+3+2+2), with no
written questions. The founder accepted 27 as the authoritative count on 17 December 2026; the earlier report of 28 is
superseded. The visual review hold and the recorded wording corrections below are unchanged.

## Wording corrections (recorded for review, not applied)

Applying them later keeps every question ID and answer key: the marking lock covers answer keys,
option keys and mistake labels, not wording. They would change the RG2 question fingerprint of their
passages, which the reconciliation script re-records. The Afrikaans proposals below are drafts for
the language reviewer.

| Question              | Problem (ChatGPT)                                                                                                                                                                                | Proposed change (draft)                                                                                                                                                                                                                                                                                                                         |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AFRFAL-G7-T1-02-01-Q6 | The correct option (a) and the explanation say the narrator calls the characters "sy", but the passage never uses "sy" in narration. It uses "haar broer", "het hy gekla", "Hulle het … gestry". | Option a: "Omdat die verteller van Ayanda en Lwazi as 'haar', 'hy' en 'hulle' praat". Explanation: "Die verteller is nie een van die karakters nie en praat van hulle as 'haar' ('haar broer'), 'hy' ('het hy gekla') en 'hulle' ('Hulle het so hard gestry'). Die 'ek' staan net in wat die karakters self sê." Answer stays a.                |
| AFRFAL-G7-T3-02-01-Q7 | The explanation claims only people can smile; personification means giving the sun a human characteristic.                                                                                       | Explanation: "Die son kry hier 'n menslike eienskap: hy 'glimlag'. Dit is personifikasie. Die lug en die sinkdak word met 'soos' vergelyk." Claude also noticed that the hint repeats the "net 'n mens" claim. Proposed hint: "Personifikasie gee 'n ding 'n menslike eienskap. Watter ding in die reëls tree soos 'n mens op?" Answer stays c. |
| AFRFAL-G7-T3-02-02-Q8 | The explanation refers to fish in a separate folktale; it should use only this passage.                                                                                                          | Explanation: "Die teks sê hy eet muise, insekte, voëls en vrugte, en soms 'n lam. Vis en gras word nie in die teks genoem nie." Claude also noticed the hint mentions the folktale. Proposed hint: "Soek die sin wat sê wat die rooijakkals eet (soeklees). Gebruik net hierdie teks." Answers stay a, b, e.                                    |

Next step when approved: apply the wording in `data/questions/afrfal/grade7.json`, re-run the
reconciliation script for the RG2 fingerprints, and run the marking lock check (it must stay
unchanged).
