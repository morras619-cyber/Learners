/**
 * Questions of Natural Sciences and Technology, Natural Sciences and Technology that no idea of
 * ideas.ts or skill of kinds-sub.ts reached yet (DRAFT, 2 January 2027). As there: every question was
 * read in its goal of the school plan and is named by number. A question that only asks for a fact to
 * know is left out on purpose, and so is one in doubt. A teacher must still check the list.
 */
import type { Ask } from "./kinds";

export const SCIENCE_KINDS = [
  "sci-goes-in",
  "sci-circle-inside",
  "sci-word-part",
  "sci-in-the-middle",
  "sci-line-through",
  "sci-lean",
  "sci-still-done",
  "sci-what-decides",
  "sci-seeds-inside",
  "sci-built-to-travel",
  "sci-life-pieces",
  "sci-hard-around-soft",
  "sci-hold-and-let-go",
  "sci-feel-or-see",
  "sci-row-of-names",
  "sci-rot-or-melt",
  "sci-far-from-shop",
] as const;
export type ScienceKind = (typeof SCIENCE_KINDS)[number];

const NAMED: Record<ScienceKind, Record<string, string>> = {
  "sci-goes-in": { "NST-G6-T2-03-04": "1 2 3 4 5 6 7 8" },
  "sci-circle-inside": { "NST-G6-T2-03-01": "1 2 3 5 6 7 8" },
  "sci-word-part": { "NS-G7-T1-01-01": "1 3 4 6 8" },
  "sci-in-the-middle": { "NST-G4-T4-03-01": "2 4 5 6 7", "NST-G6-T4-01-01": "1 4 7" },
  "sci-line-through": { "NS-G7-T4-01-04": "1 2 3 4 5 7 8", "NST-G5-T4-01-03": "4 6 7" },
  "sci-lean": { "NS-G7-T4-01-05": "5 6 7 8" },
  "sci-still-done": { "NST-G6-T3-04-09": "1 2 4 5 6 7" },
  "sci-what-decides": { "NS-G7-T2-02-03": "1 3 4 5 6 7 8" },
  "sci-seeds-inside": { "NS-G7-T1-03-11": "2 4 5 6" },
  "sci-built-to-travel": { "NS-G7-T1-03-12": "1 4 6 7" },
  "sci-life-pieces": {
    "NST-G4-T1-01-02": "1 3 4 7 8",
    "NST-G5-T1-04-02": "1 4 7 8",
    "NS-G7-T1-01-04": "4 5 6 7",
  },
  "sci-hard-around-soft": { "NST-G5-T1-02-03": "1 2 4 5 7" },
  "sci-hold-and-let-go": { "NST-G6-T2-05-04": "2 4 5 6 7 8" },
  "sci-feel-or-see": { "NS-G7-T4-01-02": "1 3 4 6 7 8" },
  "sci-row-of-names": { "NST-G6-T4-01-02": "2 5 6 7" },
  "sci-rot-or-melt": { "NS-G7-T2-03-06": "1 2 4 5 6 7" },
  "sci-far-from-shop": { "TECH-G7-T4-02-01": "1 5 7 8" },
};

const KIND_OF = new Map(
  SCIENCE_KINDS.flatMap((kind) =>
    Object.entries(NAMED[kind]).flatMap(([goal, n]) =>
      n.split(" ").map((x): [string, ScienceKind] => [`${goal}-Q${x}`, kind]),
    ),
  ),
);
/** Every question this file names, for the tests and the reviewer. */
export const SCIENCE_IDS: readonly string[] = [...KIND_OF.keys()];

/** "Q3v2" is a newer version of question 3, with another text: it was not read under number 3. */
export const scienceKind = (q: Ask): ScienceKind | null => (q.id && KIND_OF.get(q.id)) || null;
