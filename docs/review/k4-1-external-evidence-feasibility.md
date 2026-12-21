# K4.1 External evidence feasibility (D1 Grade 2 place value, D2 Grade 6 decimals)

Founder milestone, 21 December 2026. This is a feasibility study only. No benchmark was built,
MIF2 r2 was not run or changed, and nothing is active. Research assistants (AI) searched and read
the sources. A person has not checked their reading. I spot-checked eight claims against the
downloaded documents, and they matched. No learner answer, learner history or expert conclusion
was invented. Where a source could not be read, the register says so.

- Register: `data/review/external-evidence/k4-1-evidence-register.json` (83 sources, 40 refused
  hosts). It records where the cases are, how many there are and what kind they are. It
  deliberately does not copy the learners' answers or the experts' interpretations, so that a
  later evaluator (K4.2) can be kept from seeing them before it gives its own reading. Downloaded
  copies are not kept in the repository, because of copyright.
- Checked by `scripts/review/external-evidence.test.ts`.

## 1. The short answer

**Very little usable published real-learner evidence exists.** None of it meets the frozen r2
evidence requirements for any of the 12 profiles.

| Requirement (r2)                                   | Available in published sources?                                                                                                                      |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| An individual learner's own answers                | Sometimes. Most evidence is percentages for whole groups.                                                                                            |
| The actual wrong answer                            | Sometimes, often only as a scanned script chosen to illustrate a point.                                                                              |
| At least 2 questions on the same difficulty        | Rarely. Usually one item per learner.                                                                                                                |
| Answered without help                              | Rarely stated.                                                                                                                                       |
| Grade                                              | Usually.                                                                                                                                             |
| Fitting answers on 2 different days (for "likely") | **Never** without teaching in between. The two studies that test twice (Yıldız 2011, Mathews 2025) teach between the tests and repeat the questions. |

r2 also reads only its own 35 probe questions. A published item that is not one of those
questions can only be fed to r2 if somebody first decides that it is "the same question". That
decision is itself an interpretation, and it would amount to inventing evidence. **So a fair
external score for r2 is not possible from published material.** At most, r2 could be shown to
withhold a conclusion ("no conclusion" or "possible") on cases it cannot judge. That would be a
coverage limitation, not an accuracy result.

The external evidence is more useful for something else. It can test **what the catalogues
claim**: whether real learners give the answer patterns we describe, whether experts read those
answers the way we do, and whether our rival explanations and distinguishing questions would
have told the cases apart.

## 2. Evidence per difficulty

"Cases" means published individual learners whose actual answer is reproduced. Development
sources are not counted.

| Profile                         | Cases (holdout)                                                                       | Best source                                                                                                         | South African?                            | Verdict                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------- |
| PV-001 face value               | 2 to 4 (US Grade 2, 1976; one SA Grade 6 analogue)                                    | Behr 1976 case studies (ERIC ED144810)                                                                              | Grade 6 only (ANA 2012)                   | Too thin                                                                         |
| PV-002 counting in ones         | about 11 (6 SA Grade 3; 3 SA Grade 2; 2 ANA scripts)                                  | Mathews 2025, SAJCE (6 learners, pre and post); Herholdt & Sapire 2014 (Grade 2 scripts, isiZulu and siSwati items) | Yes                                       | The best D1 evidence, but it shows strategy, which an answer-only app cannot see |
| PV-003 written as said          | 1 (US Grade 1, read by a student teacher) and 1 SA Grade 6 analogue                   | Schorr et al. 2013                                                                                                  | No Grade 2 case                           | Too thin; nothing for the two-digit form we now use                              |
| PV-004 units said first         | 0                                                                                     | none                                                                                                                | No Afrikaans case found                   | Cannot be evaluated externally                                                   |
| PV-005 only the standard split  | 1                                                                                     | Behr 1976 (child B)                                                                                                 | No                                        | Too thin                                                                         |
| DEC-001 longer is larger        | about 21 (one item each)                                                              | MIME dataset (rater-coded explanations); Yıldız 2011                                                                | SA base rate only (Pournara & Bowie 2023) | Usable for case reading                                                          |
| DEC-002 shorter is larger       | about 28                                                                              | MIME; Yıldız 2011                                                                                                   | No                                        | Usable for case reading                                                          |
| DEC-003 zeros                   | about 20                                                                              | MIME; Yıldız 2011                                                                                                   | SA base rate only                         | Usable for case reading                                                          |
| DEC-004 comma as separator      | 3 (spoken statements, not sums)                                                       | Yıldız 2011                                                                                                         | No                                        | Too thin                                                                         |
| DEC-005 lined up from the right | 0                                                                                     | aggregate only (Pournara & Bowie 2023)                                                                              | Aggregate only                            | Cannot be evaluated externally                                                   |
| DEC-006 place names             | about 5                                                                               | MacDonald 2008 (one Year 7 interview with the author's reading)                                                     | No                                        | Too thin                                                                         |
| DEC-007 "add a zero"            | 0 (one ambiguous ANA 2014 script, which the examiner blames on the conversion factor) | none                                                                                                                | Ambiguous only                            | Cannot be evaluated externally                                                   |

A 2023 survey of the field says: "There are very few place value papers emerging from the
Southern African context" (Vale & Westaway, ERIC ED631547).

## 3. The eight questions

**Which difficulties have suitable external evidence?** DEC-001, DEC-002 and DEC-003 have enough
single-item cases (about 20 to 28 each) to check how experts read real answers. PV-002 has a
small set of South African cases. The other eight profiles have too few cases or none.

**Which published cases contain actual individual learner responses?** Mathews 2025 (6 SA Grade 3
learners); Herholdt & Sapire 2014 (SA Grade 2 scripts); the DBE ANA 2012, 2013 and 2014
diagnostic reports (single scanned scripts, chosen by examiners); Behr 1976; Schorr 2013;
Yıldız 2011 (6 Turkish Grade 6 learners, decimal comma); MacDonald 2008; Seah 2012; the MIME
dataset (thousands of real responses to one decimal item; about 64 carry a catalogue code).

**Which have sufficiently detailed expert interpretations?** MIME (trained raters code each
response); Yıldız 2011 (the authors mark the misconception answers); MacDonald 2008 (interview
and author's reading); Mathews 2025 (a level per learner, using another framework); Herholdt &
Sapire 2014 and the ANA reports (one line of interpretation per script). Experts use their own
frameworks, not our PV and DEC labels, so matching them is a judgement in itself.

**Which are compatible with the frozen r2 evidence requirements?** None fully (section 1). The
most any case could reach is r2's "possible" level (two fitting answers in one sitting). Even
that needs a published item to be treated as one of r2's own questions, which we should not do.

**Which sources were already used in development?** Twelve are in the register as development
sources. On the D1 side: Graven 2013, Weitz & Venkat 2013, Byrge 2014, Herzog & Fritz 2022,
Herzog 2017, Hewitt & Alajmi 2023 and Imbo 2014. On the D2 side: Resnick 1989, Steinle 2004,
Moloney & Stacey 1997, Durkin & Rittle-Johnson 2015 and Hiebert & Wearne 1985. None of them can
count as independent evidence. One gain for open question 256: Graven 2013, abstract-only during
development, can now be read in full through ERIC.

**Which could give genuinely independent evidence?** 65 sources are holdout candidates. The best
are Mathews 2025, Herholdt & Sapire 2014, the ANA reports, Yıldız 2011, MacDonald 2008 and
Pournara & Bowie 2023. Six are only partly independent because they share authors or a research
programme with development sources: MIME (the Durkin and Rittle-Johnson group), Stacey 2005 and
Steinle & Stacey 2004 (Melbourne), Young-Loveridge & Bicknell, and Ellemor-Collins & Wright.

**Which evidence may lawfully be reused?** This needs a lawyer; we only flag it.

- Open licence (CC BY): Mathews 2025, Pournara & Bowie 2023, Shalem et al. 2014.
- MIME is CC BY-NC: is internal evaluation for a paid app "commercial"?
- The DBE reports are "© Department of Basic Education" with no open licence, and they reproduce
  children's scanned scripts.
- Most other sources are all-rights-reserved or unknown.

Recording short structured facts with a citation is lower risk than copying, but that is a
judgement for the lawyer.

**Which difficulties cannot be evaluated adequately without people?**

- **PV-004** has no Afrikaans learner data anywhere we could reach.
- **PV-002** shows in how a child works, not in the answer.
- **PV-003** has no published case of the two-digit form we now ask.
- **DEC-004 (in sums), DEC-005 and DEC-007** have no individual cases.
- **Questions across all 12 profiles** need people as well: how common each difficulty is in
  South Africa, any English versus Afrikaans difference, whether our teaching works, retention,
  and transfer. No published evidence about our own questions or lessons exists.

## 4. Source quality, sample sizes and limitations

- **Sample sizes are tiny.** The individual cases total about 100 across 12 profiles. Most come
  from one dataset (MIME), with one item per learner. No statistical claim of reliability can
  be made.
- **Most cases are not South African.** They come from the USA, UK, Australia, Turkey and Hong
  Kong. The South African individual cases are Grade 3 (Mathews) and Grade 2 scripts in isiZulu
  and siSwati (Herholdt & Sapire). The South African decimals evidence is aggregate only.
- **Only Yıldız 2011 uses the decimal comma.** No Afrikaans-medium evidence could be read; the
  one candidate, Bruwer 2005, is on a refused host.
- **The cases are selected, not sampled.** Examiners and authors chose scripts to illustrate a
  point, which inflates how clear they look.
- **A third of the sources could only be partly read.** Many were metadata or abstract only.
  Several key publishers refused automated access even though they are on the allowed list
  (Taylor & Francis, Springer, Wiley, Elsevier, NCTM). So the AJRMSTE papers (Herzog 2017, Fritz
  2020, Larkin 2025), Irwin 2001, Sackur-Grisvard 1985 and Desmet 2010 are metadata only.
- **Synthetic rows:** 27% of the MIME dataset is synthetic and must be filtered out.

## 5. Observable strategies instead of response time (founder decision 2)

No timing data. These are things a child does, not how fast they do it. Each could show strategy
directly. Nothing is built; each needs a privacy review first.

| Profile | Observable action                                                                       | What it could show           |
| ------- | --------------------------------------------------------------------------------------- | ---------------------------- |
| PV-002  | Building 43 with 43 ones rather than 4 tens and 3 ones (the build is itself the answer) | Counting in ones             |
| PV-002  | In an interactive bundle picture, tapping single sticks rather than whole bundles       | Not using a ten as one unit  |
| PV-002  | Jumps of 1 rather than 10 on an interactive number line                                 | Counting in ones             |
| PV-005  | Unbundling a ten when asked for "another way"                                           | Accepts a non-standard split |
| DEC-002 | Shading 0,3 as 3 small squares on a hundredths grid                                     | Tenths read as hundredths    |
| DEC-006 | Shading 0,3 as 3 small squares, or 12 hundredths as 12 tenths                           | Place names confused         |

Support in the sources: the South African studies read counting in ones from what children did,
not from their answers: Mathews 2025 placed each learner at a level, Herholdt & Sapire 2014 used
the counters drawn on scripts, and Weitz & Venkat 2013 interviewed learners.

Cautions:

- **The interface changes the strategy.** This is the "task-format" rival: loose objects invite
  counting.
- **Each signal is new stored data about a child.** It would need a data inventory entry, a
  POPIA check and the privacy-safety review. Storing only a summary (for example "built with
  ones only"), never a raw trace, would keep that small.
- **One strategy is never evidence on its own.** The existing rules still apply.

## 6. Recommended next steps (for the founder to decide)

1. **Do not build the full external benchmark as specified.** It would need r2 to read
   questions it was not built for, and that is the invented evidence the brief forbids. Instead:
   - **K4.2 as a case-reading holdout.** About 60 to 80 sealed single-sitting cases for DEC-001,
     DEC-002, DEC-003 and PV-002, with the published interpretations kept from the evaluator. It
     tests the **catalogues**: do the response patterns, rivals and distinguishing questions fit
     how experts read real answers?
   - **An r2 coverage note.** Report how many published cases r2 could read at all, expected to
     be almost none, as a coverage limitation with no score.
   - K4.3 (the AI panel) and K4.4 (adversarial synthetic cases) can then run on the same sealed
     cases, reported separately from the real-learner evidence.
2. **Allow a small list of hosts** that serve open South African and decimals research:
   - pythagoras.org.za, sajce.co.za and library.aosis.co.za: South African open-access journals.
   - scielo.org.za.
   - wiredspace.wits.ac.za, researchrepository.ru.ac.za, scholar.sun.ac.za and open.uct.ac.za:
     South African theses with learner interviews. These include a Wits Grade 2 Mathematics
     Recovery thesis, Bruwer 2005 (Afrikaans decimals) and Tawodzera 2001.
   - minerva-access.unimelb.edu.au: Steinle's thesis, which may hold per-student data.
   - emis.univie.ac.at: PME proceedings.
   - timssandpirls.bc.edu: TIMSS released items and their terms of use.

   This is the cheapest way to raise the South African share. The full list of 40 refused hosts
   is in the register.

3. **Library access** (cost to be decided): AJRMSTE (Taylor & Francis), MERJ (Springer), Seron &
   Fayol 1994 (Wiley).
4. **A lawyer's view** on reusing CC BY-NC data and DBE scanned scripts for internal evaluation.
5. **Accept that the profiles in section 3 cannot be validated from published evidence**: PV-004,
   PV-002, PV-003 (two-digit form), DEC-004 in sums, DEC-005 and DEC-007. They need teachers or
   a consented pilot, and they stay experimental until then. The teacher review packs are kept,
   unchanged, for that purpose.

Stopped here for founder review, before the external benchmark and before D3.
