/**
 * QUESTIONS SOMEBODY DOUBTS (docs/review/uei1/content-findings.md): another answer may also be
 * right, the answer hangs on something else than the work, or a wrong option carries a label that
 * does not fit it. Nobody has decided about them yet, so they are asked and marked as before. Only
 * one thing may not be done with such an answer: taking it as a reason WHY a child finds work hard.
 *
 * 93 entries: 89 questions, and 4 objectives of which every question is doubted (24 questions; the
 * objective AFRHL-G1-T1-04-10 has none yet). Together 113 questions, 2 of them written, and 65 that
 * name a mix-up (contract.test.ts counts them). Three objectives became their 24 questions on
 * 1 January 2027, when sound questions were added to them (FD-0129).
 *
 * Read in one place, `usable` in corrections.ts, and apart from the list of corrections there: in
 * those the mistake is settled. A question comes off this list when a teacher or a first-language
 * reader has looked at it and the finding is closed.
 */
const LIST = `
AFRHL-G6-T2-04-01-Q2
AFRFAL-G7-T3-04-04-Q3 AFRFAL-G3-T2-06-09-Q3
AFRFAL-G3-T3-04-09-Q3 AFRFAL-G7-T2-04-04-Q4 AFRFAL-G5-T1-04-05-Q4 AFRFAL-G3-T3-06-04-Q7
AFRHL-G3-T2-02-03-Q1 AFRHL-G3-T2-02-03-Q2 AFRHL-G3-T2-02-03-Q3 AFRHL-G3-T2-02-03-Q4 AFRHL-G3-T2-02-03-Q5 AFRHL-G3-T2-02-03-Q6 AFRHL-G3-T2-02-03-Q7 AFRHL-G3-T2-02-03-Q8 AFRHL-G1-T1-04-10 AFRFAL-G4-T2-04-02 AFRHL-G6-T2-04-02-W2
AFRFAL-G7-T1-02-01-Q6 AFRFAL-G7-T3-02-01-Q7 AFRFAL-G7-T3-02-02-Q8

ENGFAL-G3-T1-02-36-Q3 ENGFAL-G3-T2-02-28-Q3 ENGFAL-G2-T3-02-38-Q1 ENGFAL-G2-T2-02-31-Q1
ENGHL-G4-T3-04-05-Q2 ENGFAL-G7-T4-04-03-Q2 ENGHL-G3-T1-04-02-Q1
ENGHL-G7-T4-04-02-Q4 ENGFAL-G6-T3-04-05-Q1 ENGHL-G7-T3-04-01-Q8

ENGFAL-G3-T4-07-03-Q1 ENGFAL-G3-T4-07-03-Q2 ENGFAL-G3-T4-07-07-Q5 ENGFAL-G4-T4-04-01-Q7
ENGFAL-G4-T3-04-01-Q3 ENGHL-G4-T3-04-03-Q8
ENGHL-G7-T3-02-01-Q4 ENGFAL-G4-T2-04-01-Q3 ENGFAL-G4-T3-04-04-Q1 ENGFAL-G5-T1-04-01-Q2
ENGFAL-G5-T2-02-01-Q1 ENGFAL-G7-T1-02-02-Q2 ENGHL-G6-T2-02-03-Q1 ENGFAL-G5-T3-04-02-Q3
ENGHL-G4-T4-02-01-Q2 ENGFAL-G2-T4-02-33-Q4 ENGFAL-G2-T3-02-36-Q4 ENGFAL-G2-T2-02-49-Q4
ENGFAL-G2-T4-02-31-Q8 ENGFAL-G2-T3-02-34-Q3 ENGHL-G2-T3-04-08-Q3 ENGFAL-G5-T1-02-01-Q7
ENGHL-G5-T2-04-01-Q2 ENGFAL-G3-T3-07-03-Q4

LS-G1-T4-04-01-Q3 SSG-G6-T3-01-02-Q1 NS-G7-T1-01-04-Q1 NS-G7-T4-01-12-Q1 NS-G7-T4-01-12-Q2 NS-G7-T4-01-12-Q3 NS-G7-T4-01-12-Q4 NS-G7-T4-01-12-Q5 NS-G7-T4-01-12-Q6 NS-G7-T4-01-12-Q7 NS-G7-T4-01-12-Q8 NST-G5-T2-01-04-Q3
NST-G5-T3-01-05-Q2 NS-G7-T2-04-01 NS-G7-T1-02-06 NS-G7-T3-05-03-Q1 NS-G7-T3-05-03-Q2 NS-G7-T3-05-03-Q3 NS-G7-T3-05-03-Q4 NS-G7-T3-05-03-Q5 NS-G7-T3-05-03-Q6 NS-G7-T3-05-03-Q7 NS-G7-T3-05-03-Q8 LS-G3-T4-02-02-Q3
EMS-G7-T2-03-02-Q2 EMS-G7-T2-02-01-Q3 SSG-G6-T1-01-04-Q2 LS-G1-T1-03-05-Q1 LS-G3-T1-02-04-Q2
SSH-G7-T1-01-02-W1
NS-G7-T4-01-07-Q1 NS-G7-T4-01-03-Q3 NS-G7-T3-03-11-Q2 NST-G6-T2-03-03-Q3 NST-G6-T3-01-04-Q1
NST-G6-T3-01-05-Q3 SSH-G5-T3-01-02-Q1 CAVISUAL-G7-T4-02-01-Q8
`;
/** Question ids, and objective ids where every question on the objective is doubted. */
export const DOUBTED: ReadonlySet<string> = new Set(LIST.trim().split(/\s+/));

/** `question`: its authored id. */
export const doubted = (question: string | null | undefined) =>
  !!question && (DOUBTED.has(question) || DOUBTED.has(question.replace(/-[QW]\d+$/, "")));
