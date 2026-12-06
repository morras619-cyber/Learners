/**
 * Which parts of the curriculum have all their practice questions written (Stage 25 onwards).
 * For each, a test checks that every objective has at least QUESTIONS_PER_OBJECTIVE questions
 * or is listed as "classroom only" in its question file, and that every topic uses at least
 * two formats. Add a line here when a stage's questions are finished.
 */
export const FINISHED = [
  { stage: "25b", subject: "NST", grade: 6, term: 1, prefix: "NST-G6-T1-" },
  { stage: "26a", subject: "NST", grade: 6, term: 2, prefix: "NST-G6-T2-" },
  { stage: "26a", subject: "NST", grade: 6, term: 3, prefix: "NST-G6-T3-" },
  { stage: "26a", subject: "NST", grade: 6, term: 4, prefix: "NST-G6-T4-" },
  { stage: "26b", subject: "NST", grade: 4, term: 1, prefix: "NST-G4-T1-" },
  { stage: "26b", subject: "NST", grade: 4, term: 2, prefix: "NST-G4-T2-" },
  { stage: "26b", subject: "NST", grade: 4, term: 3, prefix: "NST-G4-T3-" },
  { stage: "26b", subject: "NST", grade: 4, term: 4, prefix: "NST-G4-T4-" },
  { stage: "26c", subject: "NST", grade: 5, term: 1, prefix: "NST-G5-T1-" },
  { stage: "26c", subject: "NST", grade: 5, term: 2, prefix: "NST-G5-T2-" },
  { stage: "26c", subject: "NST", grade: 5, term: 3, prefix: "NST-G5-T3-" },
  { stage: "26c", subject: "NST", grade: 5, term: 4, prefix: "NST-G5-T4-" },
  { stage: "26d", subject: "NS", grade: 7, term: 1, prefix: "NS-G7-T1-" },
  { stage: "26d", subject: "NS", grade: 7, term: 2, prefix: "NS-G7-T2-" },
  { stage: "26d", subject: "NS", grade: 7, term: 3, prefix: "NS-G7-T3-" },
  { stage: "26d", subject: "NS", grade: 7, term: 4, prefix: "NS-G7-T4-" },
  { stage: "26e", subject: "TECH", grade: 7, term: 1, prefix: "TECH-G7-T1-" },
  { stage: "26e", subject: "TECH", grade: 7, term: 2, prefix: "TECH-G7-T2-" },
  { stage: "26e", subject: "TECH", grade: 7, term: 3, prefix: "TECH-G7-T3-" },
  { stage: "26e", subject: "TECH", grade: 7, term: 4, prefix: "TECH-G7-T4-" },
  { stage: "28a", subject: "ENGHL", grade: 6, term: 1, prefix: "ENGHL-G6-T1-" },
  { stage: "28a", subject: "ENGHL", grade: 6, term: 2, prefix: "ENGHL-G6-T2-" },
  { stage: "28a", subject: "ENGHL", grade: 6, term: 3, prefix: "ENGHL-G6-T3-" },
  { stage: "28a", subject: "ENGHL", grade: 6, term: 4, prefix: "ENGHL-G6-T4-" },
  { stage: "28b", subject: "ENGHL", grade: 4, term: 1, prefix: "ENGHL-G4-T1-" },
  { stage: "28b", subject: "ENGHL", grade: 4, term: 2, prefix: "ENGHL-G4-T2-" },
  { stage: "28b", subject: "ENGHL", grade: 4, term: 3, prefix: "ENGHL-G4-T3-" },
  { stage: "28b", subject: "ENGHL", grade: 4, term: 4, prefix: "ENGHL-G4-T4-" },
  { stage: "28c", subject: "ENGHL", grade: 5, term: 1, prefix: "ENGHL-G5-T1-" },
  { stage: "28c", subject: "ENGHL", grade: 5, term: 2, prefix: "ENGHL-G5-T2-" },
  { stage: "28c", subject: "ENGHL", grade: 5, term: 3, prefix: "ENGHL-G5-T3-" },
  { stage: "28c", subject: "ENGHL", grade: 5, term: 4, prefix: "ENGHL-G5-T4-" },
  { stage: "28d", subject: "ENGHL", grade: 7, term: 1, prefix: "ENGHL-G7-T1-" },
  { stage: "28d", subject: "ENGHL", grade: 7, term: 2, prefix: "ENGHL-G7-T2-" },
  { stage: "28d", subject: "ENGHL", grade: 7, term: 3, prefix: "ENGHL-G7-T3-" },
  { stage: "28d", subject: "ENGHL", grade: 7, term: 4, prefix: "ENGHL-G7-T4-" },
  { stage: "28e", subject: "ENGFAL", grade: 4, term: 1, prefix: "ENGFAL-G4-T1-" },
  { stage: "28e", subject: "ENGFAL", grade: 4, term: 2, prefix: "ENGFAL-G4-T2-" },
  { stage: "28e", subject: "ENGFAL", grade: 4, term: 3, prefix: "ENGFAL-G4-T3-" },
  { stage: "28e", subject: "ENGFAL", grade: 4, term: 4, prefix: "ENGFAL-G4-T4-" },
  { stage: "28f", subject: "ENGFAL", grade: 5, term: 1, prefix: "ENGFAL-G5-T1-" },
  { stage: "28f", subject: "ENGFAL", grade: 5, term: 2, prefix: "ENGFAL-G5-T2-" },
  { stage: "28f", subject: "ENGFAL", grade: 5, term: 3, prefix: "ENGFAL-G5-T3-" },
  { stage: "28f", subject: "ENGFAL", grade: 5, term: 4, prefix: "ENGFAL-G5-T4-" },
] as const;

export const QUESTIONS_PER_OBJECTIVE = 3;
