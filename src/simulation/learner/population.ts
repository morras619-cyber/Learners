/**
 * The simulated population: a pairwise-covering set of learners plus the deliberately difficult
 * combinations in data/simulation/hard-combinations.json. Deterministic: same input, same people.
 */
import hard from "../../../data/simulation/hard-combinations.json";
import { pairwiseRows, type Factor, type Row } from "./pairwise";
import { BELIEFS, DIMENSIONS, LEVELS, profileSchema, type Profile } from "./profile";

/** The factors combined pairwise. Grades 5-7: learners who meet Grade 6 fractions (the pilot). */
export const FACTORS: Factor[] = [
  ...DIMENSIONS.map((d) => ({ name: d, values: LEVELS })),
  { name: "grade", values: ["5", "6", "7"] },
  { name: "belief", values: ["none", ...BELIEFS] },
  { name: "notTaught", values: ["none", "FR6-PERCENT", "FR6-MIXED"] },
  { name: "memoriser", values: ["no", "yes"] },
  { name: "guesser", values: ["no", "yes"] },
  { name: "altForms", values: ["no", "yes"] },
  { name: "careless", values: ["no", "yes"] },
  { name: "forgets", values: ["no", "5"] },
  { name: "learnsFromHelp", values: ["no", "yes"] },
];

export function rowToProfile(row: Row, id: string): Profile {
  return profileSchema.parse({
    id,
    note: "pairwise",
    grade: Number(row.grade),
    dims: Object.fromEntries(DIMENSIONS.map((d) => [d, row[d]])),
    beliefs: row.belief === "none" ? [] : [row.belief],
    notTaught: row.notTaught === "none" ? [] : [row.notTaught],
    memoriser: row.memoriser === "yes",
    guesser: row.guesser === "yes",
    altForms: row.altForms === "yes",
    careless: row.careless === "yes",
    forgetsAfterDays: row.forgets === "no" ? null : Number(row.forgets),
    learnsFromHelp: row.learnsFromHelp === "yes",
  });
}

export function pairwisePopulation(): Profile[] {
  return pairwiseRows(FACTORS).map((r, i) => rowToProfile(r, `P${String(i + 1).padStart(3, "0")}`));
}

type HardEntry = (typeof hard.learners)[number];

export function hardCombinations(): Profile[] {
  return hard.learners.map((h: HardEntry & Record<string, unknown>) =>
    profileSchema.parse({
      ...h,
      grade: h.grade ?? 6,
      dims: { ...Object.fromEntries(DIMENSIONS.map((d) => [d, "mid"])), ...(h.dims ?? {}) },
    }),
  );
}

/** A typical learner of each grade (every level mid, no special behaviour): grade is the ONLY
 * difference, so their results show what the grade contexts do. */
export const TYPICAL_GRADES = [4, 5, 6, 7] as const;
export function typicalLearners(): Profile[] {
  return TYPICAL_GRADES.map((grade) =>
    profileSchema.parse({
      id: `T-grade${grade}-typical`,
      note: "typical",
      grade,
      dims: Object.fromEntries(DIMENSIONS.map((d) => [d, "mid"])),
    }),
  );
}

export function population(): Profile[] {
  return [...hardCombinations(), ...typicalLearners(), ...pairwisePopulation()];
}
