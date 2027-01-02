/**
 * WHICH OLD ANSWERS MAY NOT BE USED ANY MORE (#117, WP01; founder decision, 26 December 2026).
 * When a question turns out to be wrong, the child's answer and mark stay exactly as they were
 * given, in reports, totals and the export. Only what we CONCLUDE today leaves them out:
 *  - "marking": the answer key, an option, the format or the objective was wrong. Right or wrong
 *    says nothing about the child, and neither does the mix-up the question named.
 *  - "grade": the question may be marked rightly, but asks work of another grade. It says nothing of
 *    this grade's topic, so neither its mark nor its mix-up is used for it.
 *  - "label": only the mix-up a wrong option was taken to show was wrong. The mark still counts.
 *  - "wording": only words changed. Everything still counts.
 *
 * This list is only ever added to. The hold list (held-content.ts) says what may not be ASKED now,
 * and an item comes off it after a review; its old answers must not then count again by themselves.
 * So every held question is written here too, and stays (corrections.test.ts checks both).
 * Code only: no stored row, table or mark is changed.
 */
import type { Db } from "@/db/client";
import { HELD_QUESTIONS } from "@/curriculum/held-content";
import { aboutThePerson } from "./about-the-person";
import { doubted } from "./doubted-questions";

export type CorrectionKind = "marking" | "grade" | "label" | "wording";
/**
 * "superseded": the question file's own list (what replaced it, and why). "also-held":
 * held-content.ts ALSO_HELD. "hold-list": data/approval/hold-list.json. "retired-form":
 * src/diagnosis/retired-forms.ts.
 */
export type CorrectionSource = "superseded" | "also-held" | "hold-list" | "retired-form";
export type Correction = {
  /** The question's authored id, or "SKILL/form" for a check-up question made by the app. */
  key: string;
  kind: CorrectionKind;
  /** Where the reason and the correction itself are written down: tested to be there. */
  source: CorrectionSource;
  /** The day it was put on this list. */
  recorded: string;
  /**
   * Only for an id that was reviewed and is asked again: answers from this moment on count. Older
   * ones never do. A corrected question gets a new id instead, so its entry has none. A second
   * mistake found later in such a question is a second entry, with its own `validFrom` or none:
   * an answer is left out if any entry covers it. An entry is never changed or taken away.
   */
  validFrom?: string;
};
const all = (kind: CorrectionKind, source: CorrectionSource, ...keys: string[]): Correction[] =>
  keys.map((key) => ({ key, kind, source, recorded: "2026-12-27" }));

export const CORRECTIONS: readonly Correction[] = [
  // Replaced by a corrected question (each question file's "superseded" list says by what and why).
  ...all(
    "marking",
    "superseded",
    "LS-G1-T2-04-04-Q3",
    "LS-G1-T4-03-04-Q3",
    "LS-G1-T2-04-04-Q5",
    "LS-G2-T1-04-02-Q1",
    "LS-G2-T1-04-02-Q2",
    "LS-G2-T1-04-02-Q7",
    "LS-G3-T3-01-05-Q3",
    "NST-G5-T4-03-04-Q1",
    "NST-G5-T4-03-04-Q4",
    // Its file says "label", but its Afrikaans words also asked another question ("Waarom draai die
    // Aarde?" with the answer to "Waar draai die Aarde om?"). An English answer is lost with it.
    "NST-G5-T4-01-03-Q2",
  ),
  ...all(
    "label",
    "superseded",
    "NST-G5-T4-01-01-Q2",
    "NST-G6-T2-03-02-Q2",
    "NST-G6-T4-03-01-Q1",
    "NST-G6-T4-03-02-Q2",
    "NST-G6-T4-04-02-Q3",
  ),
  // Held for a known or suspected mistake in what is marked right .
  ...all(
    "marking",
    "hold-list",
    "AFRFAL-G7-T1-02-01-Q6",
    "AFRFAL-G7-T3-02-01-Q7",
    "AFRFAL-G7-T3-02-02-Q8",
  ),
  ...all("marking", "also-held", "AFRHL-G4-T1-04-03-Q3", "AFRHL-G7-T2-04-04-Q4"),
  // Check-up questions that asked Grade 7 work of a Grade 6 child (data/approval/hold-list.json).
  ...all(
    "marking",
    "hold-list",
    "FR6-EQUIV/simplify",
    "FR6-MIXED/mixed-to-improper",
    "FR6-MIXED/improper-to-mixed",
  ),
  // The other check-up questions the founder retired on 10 December 2026: in no Grade 4-6 document.
  ...all(
    "grade",
    "retired-form",
    "FR6-PERCENT/percent-story",
    "FR6-PERCENT/percent-missing-whole",
    "FR6-OF/of-missing-whole",
    "FR5-OF/of-missing-whole",
  ),
  // The plural that was marked right was wrong, and the right one was marked wrong (ouma, kamera).
  ...["AFRFAL-G4-T2-04-01-Q6", "AFRHL-G7-T2-04-01-Q4"].map((key): Correction => ({
    key,
    kind: "marking",
    source: "superseded",
    recorded: "2026-12-31",
  })),
  // Another answer was right too, or could fairly be chosen (FD-0129): a wrong mark may be unfair, and
  // a right one may be a guess between two right words. Each has a replacement on the same objective.
  ...[
    "ENGHL-G3-T1-04-06-Q3",
    "ENGHL-G1-T4-04-05-Q2",
    "ENGHL-G1-T4-04-06-Q7",
    "ENGHL-G7-T1-04-01-Q6",
    "ENGHL-G5-T3-04-02-Q6",
    "ENGHL-G5-T1-04-01-Q1",
    "ENGHL-G6-T1-04-02-Q3",
    "ENGHL-G5-T3-04-02-Q1",
    "ENGFAL-G3-T1-07-02-Q6",
    "ENGFAL-G3-T1-07-02-Q7",
    "ENGHL-G1-T3-04-06-Q1",
    "ENGHL-G1-T3-04-06-Q2",
    "ENGHL-G1-T4-04-02-Q1",
    "ENGHL-G2-T3-04-09-Q1",
    "ENGHL-G2-T3-04-09-Q2",
    "ENGHL-G3-T3-04-04-Q6",
    "ENGFAL-G2-T2-02-38-Q4",
    "ENGFAL-G6-T2-04-01-Q1",
    "ENGHL-G6-T2-04-01-Q2",
    "ENGFAL-G7-T4-04-04-Q1",
    "ENGFAL-G1-T2-02-42-Q1",
    "ENGFAL-G2-T1-02-33-Q2",
    "ENGFAL-G2-T2-02-39-Q8",
    "ENGFAL-G2-T3-02-37-Q7",
    "LS-G2-T1-01-01-Q2",
    "AFRFAL-G3-T1-07-02-Q1",
    "AFRFAL-G3-T1-07-02-Q4",
    "AFRFAL-G3-T1-07-02-Q6",
    "AFRFAL-G3-T4-06-07-Q1",
    "AFRFAL-G3-T4-06-07-Q2",
    "AFRHL-G1-T3-05-06-Q2",
    "AFRHL-G3-T3-04-07-Q3",
    "AFRFAL-G3-T1-07-01-Q2",
    "AFRFAL-G3-T1-07-01-Q3",
    "AFRFAL-G3-T1-07-01-Q6",
    "AFRFAL-G3-T2-02-42-Q6",
    "AFRHL-G6-T2-04-01-Q7",
    "AFRHL-G1-T3-05-07-Q3",
    "AFRHL-G1-T3-05-07-Q6",
    "AFRFAL-G3-T2-06-01-Q3",
    "AFRHL-G2-T3-03-01-Q4",
    "AFRHL-G2-T3-03-05-Q8",
    "AFRHL-G2-T3-03-07-Q7",
    "AFRHL-G2-T3-03-08-Q7",
    "AFRHL-G2-T3-03-09-Q7",
    "AFRHL-G5-T3-04-03-Q4",
    "AFRHL-G5-T3-04-03-Q1",
    "AFRHL-G7-T3-04-02-Q1",
    "AFRFAL-G4-T1-04-05-Q3",
    "AFRHL-G4-T1-04-05-Q3",
    "AFRHL-G2-T4-05-03-Q1",
    "AFRFAL-G3-T1-02-34-Q6",
    "AFRFAL-G1-T2-02-22-Q2",
  ].map((key): Correction => ({
    key,
    kind: "marking",
    source: "superseded",
    recorded: "2027-01-01",
  })),
  // An English word among Afrikaans options: the marks were right and still count.
  { key: "AFRHL-G3-T1-02-07-Q8", kind: "wording", source: "superseded", recorded: "2027-01-01" },
  // It asked about a scenario that was not shown: a child could not know the whole answer.
  { key: "TECH-G7-T4-05-01-Q1", kind: "marking", source: "superseded", recorded: "2027-01-01" },
  // FD-0140 (draft content version): more than one fair match, and "bene" read as "legs".
  { key: "NST-G4-T3-04-03-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "NST-G5-T1-01-05-Q8", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "NST-G5-T1-01-04-Q1", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  // FD-0142 (draft content version), Afrikaans: two right options, a wrong name, or an unclear question.
  { key: "AFRFAL-G7-T1-02-02-Q7", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G7-T3-02-01-Q6", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G7-T4-02-04-Q6", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G7-T4-02-04-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G4-T3-04-04-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G5-T2-04-02-Q1", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G6-T3-04-01-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G6-T3-04-05-Q9", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G7-T2-04-02-Q8", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G7-T2-04-02-Q1", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G7-T4-04-02-Q1", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G7-T4-04-02-Q8", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G4-T4-04-02-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G5-T2-04-02-Q4", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G6-T3-04-04-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G6-T3-04-04-Q9", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G6-T3-04-05-Q7", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G6-T3-04-05-Q9", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G5-T1-04-02-Q8", kind: "wording", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G4-T1-04-04-Q4", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G7-T1-04-04-Q1", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G7-T2-04-03-Q1", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G7-T3-04-02-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G2-T4-05-01-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G2-T4-05-02-Q6", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G2-T4-05-06-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G2-T4-05-09-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G2-T1-04-09-Q1", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G1-T2-04-24-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G1-T3-04-10-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  // FD-0142 (draft content version), Social Sciences: the answer could be read inside an Afrikaans name.
  { key: "SSG-G4-T3-01-01-Q5", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "SSG-G4-T3-01-01-Q7", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "SSG-G5-T1-01-08-Q1", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "SSG-G5-T2-01-04-Q8", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  // FD-0142: a second answer was fair, or an option was open to doubt.
  { key: "SSG-G4-T4-01-08-Q7", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "SSG-G5-T2-01-07-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "SSG-G5-T4-01-05-Q1", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "SSG-G7-T4-01-04-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "SSG-G7-T4-01-04-Q6", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  // FD-0142: the Afrikaans taught another word ("heelhartig") than the English ("generous"); the match was fair.
  { key: "SSH-G5-T2-01-03-Q7", kind: "wording", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G7-T1-02-03-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G1-T1-02-38-Q7", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G4-T4-04-01-Q1", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G6-T3-04-02-Q1", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  // FD-0142, the fair-marking review: correct Afrikaans that was marked wrong.
  { key: "AFRHL-G1-T2-03-04-Q7", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G2-T1-05-03-Q6", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G2-T1-05-04-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G2-T2-03-10-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G2-T2-03-08-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G3-T1-07-01-Q1", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G3-T4-02-34-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G3-T4-06-02-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G4-T3-04-02-Q6", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G5-T2-04-04-Q7", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G5-T2-04-04-Q4", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G6-T4-04-03-Q8", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G6-T4-04-02-Q4", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G5-T2-04-04-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G1-T3-04-06-Q8", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G2-T4-06-07-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G2-T1-05-02-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G2-T2-05-04-Q6", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G2-T2-05-11-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G3-T1-02-30-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G4-T4-04-01-Q1v2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G6-T3-04-02-Q1v2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G3-T4-04-08-Q5", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G4-T1-04-05-Q6", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G4-T1-04-05-Q7", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G5-T3-04-03-Q5", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G4-T2-04-03-Q4", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G4-T2-04-04-Q6", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G1-T2-04-02-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G1-T2-03-11-Q8", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G1-T3-03-01-Q8", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G1-T1-04-07-Q5", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G2-T2-04-11-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G2-T2-05-03-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G2-T4-05-01-Q1", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G3-T1-02-28-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G3-T2-06-03-Q4", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G4-T3-04-02-Q1", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G4-T3-04-01-Q5", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G4-T3-04-03-Q6", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G5-T3-04-02-Q1", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G5-T3-04-02-Q5", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G5-T1-04-05-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G7-T2-04-04-Q5", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G5-T3-04-01-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G5-T4-04-03-Q6", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G7-T4-04-04-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G6-T1-04-05-Q5", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G7-T3-04-04-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G7-T3-04-05-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G1-T3-04-08-Q5", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G2-T1-05-04-Q6", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G3-T2-06-09-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G3-T3-06-07-Q5", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G3-T4-06-08-Q7", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G3-T3-02-05-Q6", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G3-T4-02-03-Q4", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G4-T4-04-03-Q2", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G4-T4-04-03-Q6", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRFAL-G5-T3-04-01-Q6", kind: "marking", source: "superseded", recorded: "2027-01-02" },
  { key: "AFRHL-G6-T3-04-02-Q3", kind: "marking", source: "superseded", recorded: "2027-01-02" },
];

const BY_KEY = Map.groupBy(CORRECTIONS, (c) => c.key);
const covered = (key: string, kind: CorrectionKind, at: Date) =>
  (BY_KEY.get(key) ?? []).some((c) => c.kind === kind && covers(c, at));

/** Does the correction in the list still cover an answer given at this moment? */
export const covers = (c: Pick<Correction, "validFrom"> | undefined, at: Date) =>
  !!c && !(c.validFrom && at >= new Date(c.validFrom));

/**
 * What was asked, by the name a correction uses. The one kept with the answer comes first: it stays
 * where the question itself is gone. `form`: the check-up item's own kind in the bank, for an answer
 * that kept none.
 */
const keyOf = (
  shown: unknown,
  authoredKey?: string | null,
  skillCode?: string | null,
  form?: string | null,
) => {
  const x = (shown ?? {}) as { authoredKey?: unknown; generatorKey?: unknown };
  if (typeof x.authoredKey === "string") return x.authoredKey;
  const kind = typeof x.generatorKey === "string" ? x.generatorKey : form;
  return skillCode && kind ? `${skillCode}/${kind}` : (authoredKey ?? null);
};
/** The authored id of a hand-written question: as kept with the answer, else as in the bank. */
export const questionOf = (
  shown: unknown,
  question: { authoredKey: string | null } | null | undefined,
) => {
  const { authoredKey } = (shown ?? {}) as { authoredKey?: unknown };
  return typeof authoredKey === "string" ? authoredKey : (question?.authoredKey ?? null);
};
/** Can we tell which question it was? The names kept with the answer and in the bank must agree. */
const identified = (
  a: { questionId: string | null; shown: unknown; diagnosticItemId?: string | null },
  question: { authoredKey: string | null } | null | undefined,
) => {
  const x = (a.shown ?? {}) as { authoredKey?: unknown; generatorKey?: unknown };
  if (typeof x.authoredKey === "string") return !question || question.authoredKey === x.authoredKey;
  return !!question || !!a.diagnosticItemId || typeof x.generatorKey === "string";
};

type Key = string | null | undefined;
/** May the mark of this answer say anything about the child? */
export const markCounts = (key: Key, at: Date) => {
  if (!key) return true;
  return !HELD_QUESTIONS.has(key) && !covered(key, "marking", at) && !covered(key, "grade", at);
};
/** May the mix-up this answer was taken to show still be used? Never where the mark may not. */
export const mixUpCounts = (key: Key, at: Date) => {
  return markCounts(key, at) && !(key && covered(key, "label", at));
};

/**
 * THE ONE QUESTION every reader asks of a stored answer: may its mark, and the mix-up it named, be
 * used now? Not where we cannot tell which question it was; else as the list says. `question`: the
 * row it points to in the bank, if that is still there.
 */
export function usable(
  a: {
    questionId: string | null;
    shown: unknown;
    answeredAt: Date;
    diagnosticItemId?: string | null;
    diagnosticItem?: { generatorKey: string } | null;
    /** The mix-up it named: one about the person is never used (about-the-person.ts). */
    misconceptionCode?: string | null;
  },
  question: { authoredKey: string | null } | null | undefined,
  skillCode?: string | null,
) {
  const key = keyOf(a.shown, question?.authoredKey, skillCode, a.diagnosticItem?.generatorKey);
  const known = identified(a, question);
  return {
    mark: known && markCounts(key, a.answeredAt),
    mixUp:
      known &&
      mixUpCounts(key, a.answeredAt) &&
      !aboutThePerson(key, a.misconceptionCode) &&
      // Somebody doubts the question: marked as before, never a reason (doubted-questions.ts).
      !doubted(key),
  };
}

/** Per practice test, the positions of answers whose mark, or named mix-up, may not be used. */
export async function correctedInTests(db: Db, learnerId: string, testIds: readonly string[]) {
  const answers = await db.practiceTestAnswer.findMany({
    where: { practiceTestId: { in: [...testIds] }, practiceTest: { learnerProfileId: learnerId } },
    select: {
      practiceTestId: true,
      questionIndex: true,
      questionId: true,
      shown: true,
      answeredAt: true,
      misconceptionCode: true,
    },
  });
  const rows = await db.question.findMany({
    where: { id: { in: [...new Set(answers.map((a) => a.questionId))] } },
    select: { id: true, authoredKey: true },
  });
  const asked = new Map(rows.map((q) => [q.id, q]));
  const out = new Map(
    testIds.map((id) => [id, { mark: new Set<number>(), mixUp: new Set<number>() }]),
  );
  for (const a of answers) {
    const [may, test] = [usable(a, asked.get(a.questionId)), out.get(a.practiceTestId)!];
    if (!may.mark) test.mark.add(a.questionIndex);
    if (!may.mixUp) test.mixUp.add(a.questionIndex);
  }
  return out;
}
