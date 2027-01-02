# Afrikaans question corrections for the next content version

Summary of the readers' reports for Social Sciences, Life Skills and Life Orientation. The full line lists were lost when the machine was replaced; the most serious ones are here. Nothing is applied yet. Marks given stay as they are; a change inside an option or target follows the marking lock (replacement question where it asks).

## First

- **LO-G7-T4-02-01-W3** memo point 1 (helping someone with epilepsy): "Maak die ruimte skoon" -> "Maak die ruimte oop (skuif voorwerpe weg)"; point 2 "'n volwassene" -> "'n grootmens".

## Meaning

- SSH-G5-T2-01-03-Q7: "heelhartig" for generous -> option c "vrygewig", target 1 "gewillig om te gee en te deel", and the why; together
- SSG-G7-T3-01-08-W1: "babasterftesyfer"; SSH-G7-T1-01-03-Q6 "Waarop dui hierdie bron?"; SSH-G7-T1-01-05-Q6 "Waarop dui hierdie deel van sy boek?"; SSH-G6-T4-01-05-Q3 c "teëspoed"
- Life Skills: G1 T2-01-01-Q3, T3-03-03-Q4 c; G2 T1-02-01-Q7, T2-02-02-Q6, T2-04-03-Q8, T3-02-06-Q5, T4-02-01-Q7 c; G3 T1-02-02-Q3, T1-02-04-Q2, T1-02-04-Q5, T1-05-01-Q6 a, T2-04-04-Q1; G4 T1-01-10-Q7 why, T4-01-06-Q2, T1-07-01-Q1 why; G5 T2-08-01-Q3; G6 T1-01-06-Q6 e, T3-01-09-Q3 hint ("geslag", not "seks")
- LO Gr 7: T3-02-01-W1, T3-01-02-W3 "opgemaakte" -> "versinde" / "denkbeeldige"; T4-03-01-Q1 hint

## Marking (no wrong key found)

- LS-G2-T4-02-02-Q1: both orders are fair; new question, teacher
- Accept lists lacking a natural answer (never marked wrong, only sent to the parent): SSG-G6-T1-01-02-W1 inhoudsbladsy; SSG-G6-T1-01-03-W1 and SSG-G7-T1-01-02-W2 ekwator, die ewenaar; SSG-G6-T1-01-07-W1 staafskaal; SSG-G6-T3-01-04-W2 die Amasone-oerwoud; SSG-G7-T4-01-07-W2 opvanggebiede; SSH-G6-T2-01-02-W1 Renessanse; SSH-G6-T3-01-04-W1 die Parlement, die wetgewer; SSH-G7-T1-01-02-W3 'n karavaan, die karavaan; SSH-G7-T3-01-06-W2 die Hugenote, Franse Hugenote
- Answer inside the word (new question needed): SSG-G4-T3-01-01-Q5 and Q7, SSG-G5-T1-01-08-Q1, SSG-G5-T2-01-04-Q8, LS G5 T1-01-05-Q1 target p

## Mix-up notes

54 Life Skills and LO notes describe the child instead of the answer chosen, in both languages. Nobody sees them: `src/evidence/about-the-person.ts` drops every LS- and LO- label. Reword to "Het 'n antwoord gekies wat ...".

## Patterns

"Watter" without a noun (73); "volwassene" for "grootmens" (about 65); "vir" + length of time; ", so" + normal word order; "hulle" for one person; "om ... te" as subject; English question order; boeregemeenskap -> landbougemeenskap (teacher).

## Science and Technology (q-nst-tech.jsonl, 438 findings)

A child can be marked wrong unfairly; replace or reword first, and add to the doubted list until then:

- **NST-G5-T1-01-05-Q8** (Afrikaans only): "Watter van hierdie diere het bene?" also means legs: an ant has legs, a whale has none. Use "beendere ('n geraamte binne-in hul liggaam)". Checked against the file.
- **NST-G4-T3-04-03-Q2** (English too): a whistle is also loud and a shout can be high, so more than one matching is fair. New sounds needed.
- **TECH-G7-T3-02-01-Q1** (English too): says a simple circuit needs a switch; a Grade 6 note teaches that it does not. Teacher decides.
- "plakkershutte" (Grade 7 Technology, T4-05-01-Q4 and Q7) is hurtful: "informele nedersettings".

## Afrikaans Home Language (q-afrhl.jsonl, 579 lines, 471 questions)

Checked against the files:

- **AFRHL-G4-T1-04-03-Q3 and AFRHL-G7-T2-04-04-Q4:** teach that days and months take no capital (false). Already held (#114); the proposal is in `docs/review/holds/afrikaans-capitals-proposal.json`.
- **AFRHL-G7-T2-04-02-Q1:** asks which sentence is in the passive; two are (a and d). Ask for the one that says exactly the same, in the same tense.
- **AFRHL-G5-T1-04-02-Q8:** "watermeloen" is not Afrikaans; "waatlemoen" has three syllables, so nothing is right. Use "televisie".
- **AFRHL-G2-T2-05-11-Q2:** every option spells "gunstelingdier" wrongly (the marking itself is fair).
  Reported by the reader, still to be checked: AFRHL-G7-T4-04-02-Q1 and Q8 (two right options), and the teacher rows.

## Grade 7 Natural Sciences, EMS and Creative Arts (q-ns7-ems-arts.jsonl, 231 lines)

Reader's report, not yet checked line by line. No wrong answer key and no double right answer reported.

- Answer visible in the question: NS T2-03-07-Q3 ("stortingsterrein"), NS T4-01-02-Q2 ("Son ... ___energie"), NS T4-01-01-Q3 (teacher).
- Hint says five, four options are right: NS T1-01-05-Q1 (English too).
- Danger of a wrong movement: Dance T2-02-01-Q1 "die lug stamp".
- The two patterns that matter most, here and in science: ", so" with normal word order, and "Watter is ...?" for "which are". Rewrite by hand, never find-and-replace.

## Social Sciences, and the official curriculum wording

- Social Sciences: the 10 missing accepted answers and 5 meaning faults are in `society-first-report.md`; "heelhartig" for generous (SSH-G5-T2-01-03-Q7) needs its three changes together.
- Curriculum wording (q-curriculum.jsonl): 13 official Afrikaans lines say something different from the English, the worst NST-G6-T4-01-05 (moons give off their own light). Compare with the printed page: a copying slip is corrected, printed wording is a founder decision.
- Grades 1 to 3 language plans: 321 findings are words broken by the narrow printed columns. Copying fault, one careful scripted pass.

## The 13 official lines: printed that way (checked 2 January 2027)

Compared by script and on the page pictures with the KABV PDFs from www.education.gov.za: all 13 are faithful copies. The faults are in the printed Afrikaans curriculum, not ours. The pages and both wordings: `q-curriculum.jsonl`.

- The questions were searched for the same faults: the Moon, the seven life processes and sepals are taught correctly; the other searched wordings (insect bites, crawling, court hearing, sperm, pattern in liquids) do not occur in them. Lessons: only the Moon, sepals and life processes were searched; nothing wrong found.
- **Open question 634 (founder, to be added to `docs/open-questions.md` at the join):** may the app show a corrected Afrikaans line, with the printed wording kept beside its source? Recommended for the five that state wrong science: NST-G6-T4-01-05, NST-G6-T2-01-02, NS-G7-T1-01-04, NS-G7-T1-03-02, NS-G7-T1-03-22. The corrected wording needs an Afrikaans teacher. Until then nothing changes.

## Afrikaans First Additional Language (q-afrfal.jsonl, 208 findings)

Checked against the files:

- **AFRFAL-G6-T3-04-02-W1:** "toneelspeler" and "toneelspeelster" are marked wrong (the word list is closed). Add them.
- **Names that are not in the text:** AFRFAL-G7-T1-02-02-Q7 and T4-02-04-Q3 (Nadia; the strip has Emma), T3-02-01-Q6 (Ruan; the drama has Jamie), T4-02-04-Q6 (Kevin; the story has Arjun).
