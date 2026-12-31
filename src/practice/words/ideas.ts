/**
 * Which IDEA of the subject is a question about? (DRAFT, 31 December 2026.) A goal of the school plan
 * is about one idea, so the list goes by goal; it was made by reading the questions of each goal. A
 * question of the goal that its lesson does not help is named in `NOT_THESE`.
 *
 * Natural Sciences Grade 7: the goals come from the 2026 ATP, pages 1 to 9
 * (data/curriculum/grade7_ns_2026_atp_topic_map.xlsx has the page of each goal). The examples in the lessons are our own: a teacher must check them.
 */
import type { Ask } from "./kinds";

export const IDEA_KINDS = [
  "idea-classify",
  "idea-pollen",
  "idea-pollinator",
  "idea-species",
  "idea-metal",
  "idea-separate",
  "idea-litmus",
  "idea-renewable",
  "idea-fossil",
  "idea-energy-kind",
  "idea-energy-change",
  "idea-heat-direction",
  "idea-heat-way",
  "idea-insulate",
  "idea-dark-shiny",
  "idea-wasted",
  "idea-seasons",
  "idea-sun-food",
  "idea-gravity",
  "idea-tides",
] as const;
export type IdeaKind = (typeof IDEA_KINDS)[number];

const GOALS: Record<IdeaKind, string[]> = {
  "idea-classify": ["NS-G7-T1-02-02", "NS-G7-T1-02-03", "NS-G7-T1-02-08"],
  "idea-pollen": ["NS-G7-T1-03-03", "NS-G7-T1-03-04", "NS-G7-T1-03-09"],
  "idea-pollinator": ["NS-G7-T1-03-05", "NS-G7-T1-03-06", "NS-G7-T1-03-07"],
  "idea-species": ["NS-G7-T1-04-01", "NS-G7-T1-04-02", "NS-G7-T1-04-04"],
  "idea-metal": ["NS-G7-T2-01-03", "NS-G7-T2-01-05", "NS-G7-T2-01-06", "NS-G7-T2-01-07"],
  "idea-separate": ["NS-G7-T2-03-02", "NS-G7-T2-03-03", "NS-G7-T2-03-04"],
  "idea-litmus": ["NS-G7-T2-04-07", "NS-G7-T2-04-08"],
  "idea-renewable": ["NS-G7-T3-01-02", "NS-G7-T3-01-03", "NS-G7-T4-01-18"],
  "idea-fossil": ["NS-G7-T4-01-15", "NS-G7-T4-01-16", "NS-G7-T4-01-17"],
  "idea-energy-kind": ["NS-G7-T3-02-01", "NS-G7-T3-02-02", "NS-G7-T3-02-03"],
  "idea-energy-change": ["NS-G7-T3-02-05", "NS-G7-T3-02-06", "NS-G7-T3-02-07"],
  "idea-heat-direction": ["NS-G7-T3-03-01", "NS-G7-T3-03-02"],
  "idea-heat-way": [
    "NS-G7-T3-03-03",
    "NS-G7-T3-03-04",
    "NS-G7-T3-03-05",
    "NS-G7-T3-03-09",
    "NS-G7-T3-03-10",
    "NS-G7-T3-03-11",
    "NS-G7-T3-04-01",
  ],
  "idea-insulate": ["NS-G7-T3-03-07", "NS-G7-T3-03-08", "NS-G7-T3-04-03", "NS-G7-T3-04-04"],
  "idea-dark-shiny": ["NS-G7-T3-03-12", "NS-G7-T3-03-13"],
  "idea-wasted": ["NS-G7-T3-05-02", "NS-G7-T3-05-03", "NS-G7-T3-05-04", "NS-G7-T3-05-05"],
  "idea-seasons": [
    "NS-G7-T4-01-06",
    "NS-G7-T4-01-07",
    "NS-G7-T4-01-08",
    "NS-G7-T4-01-09",
    "NS-G7-T4-01-10",
    "NS-G7-T4-01-11",
  ],
  "idea-sun-food": ["NS-G7-T4-01-12", "NS-G7-T4-01-13", "NS-G7-T4-01-14"],
  "idea-gravity": [
    "NS-G7-T4-02-02",
    "NS-G7-T4-02-03",
    "NS-G7-T4-02-04",
    "NS-G7-T4-02-05",
    "NS-G7-T4-02-06",
  ],
  "idea-tides": [
    "NS-G7-T4-02-07",
    "NS-G7-T4-02-08",
    "NS-G7-T4-02-09",
    "NS-G7-T4-02-10",
    "NS-G7-T4-02-11",
  ],
};
const IDEA_OF = new Map(IDEA_KINDS.flatMap((k) => GOALS[k].map((goal) => [goal, k] as const)));

/**
 * Questions of these goals that do not get the lesson, found by reading them all. First those that ask
 * for something else (a name, a number, a unit, another part of the goal); then those whose answer the
 * lesson says nearly word for word.
 */
export const NOT_THESE = new Set([
  "NS-G7-T1-02-03-Q1",
  "NS-G7-T1-02-03-Q3",
  "NS-G7-T1-03-06-Q2",
  "NS-G7-T1-03-09-Q4",
  "NS-G7-T2-01-05-Q2",
  "NS-G7-T2-01-05-Q3",
  "NS-G7-T2-01-05-Q5",
  "NS-G7-T2-01-05-Q7",
  "NS-G7-T2-01-06-Q7",
  "NS-G7-T2-01-06-Q8",
  "NS-G7-T2-01-07-Q2",
  "NS-G7-T3-01-02-Q4",
  "NS-G7-T3-01-03-Q3",
  "NS-G7-T3-01-03-Q5",
  "NS-G7-T3-02-02-Q2",
  "NS-G7-T3-02-02-Q4",
  "NS-G7-T3-02-02-Q6",
  "NS-G7-T3-03-09-Q4",
  "NS-G7-T3-03-09-Q7",
  "NS-G7-T3-03-09-Q8",
  "NS-G7-T3-04-01-Q3",
  "NS-G7-T3-05-05-Q4",
  "NS-G7-T4-01-07-Q2",
  "NS-G7-T4-01-14-Q7",
  "NS-G7-T4-01-15-Q2",
  "NS-G7-T4-01-15-Q5",
  "NS-G7-T4-02-02-Q3",
  "NS-G7-T4-02-04-Q4",
  "NS-G7-T4-02-05-Q4",
  "NS-G7-T4-02-05-Q7",
  "NS-G7-T4-02-07-Q3",
  "NS-G7-T4-02-09-Q7",
  "NS-G7-T4-02-11-Q3",
  // The lesson says the answer.
  "NS-G7-T1-03-03-Q4",
  "NS-G7-T1-03-06-Q5",
  "NS-G7-T1-03-06-Q7",
  "NS-G7-T1-03-09-Q2",
  "NS-G7-T1-03-09-Q5",
  "NS-G7-T2-01-06-Q5",
  "NS-G7-T2-04-07-Q3",
  "NS-G7-T2-04-08-Q2",
  "NS-G7-T2-04-08-Q3",
  "NS-G7-T3-02-05-Q1",
  "NS-G7-T3-03-02-Q2",
  "NS-G7-T3-03-13-Q5",
  "NS-G7-T3-05-04-Q6",
  "NS-G7-T4-01-12-Q2",
  "NS-G7-T4-01-12-Q3",
  "NS-G7-T4-01-14-Q2",
  "NS-G7-T4-01-14-Q3",
  "NS-G7-T4-01-16-Q7",
  "NS-G7-T4-02-02-Q1",
  "NS-G7-T4-02-02-Q2",
  "NS-G7-T4-02-02-Q4",
  "NS-G7-T4-02-03-Q1",
  "NS-G7-T4-02-03-Q2",
  "NS-G7-T4-02-08-Q2",
  "NS-G7-T4-02-09-Q1",
  "NS-G7-T4-02-11-Q5",
]);

/** The other formats have their own lesson: decide about each answer with the question's clue. */
const FORMATS: Ask["format"][] = ["choose_one", "true_false", "word_bank"];

export function ideaKind(q: Ask): IdeaKind | null {
  if (!q.id || !FORMATS.includes(q.format) || NOT_THESE.has(q.id)) return null;
  return IDEA_OF.get(q.id.replace(/-Q\w+$/, "")) ?? null;
}
