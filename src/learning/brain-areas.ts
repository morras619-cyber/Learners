/**
 * The areas of the curriculum the Learning Brain speaks about (#6, UEI2). Data only: a new area is
 * a new line here, for any grade and subject, and brain-scope.ts reads them all the same way.
 * Which objectives a skill covers is NOT written here: that comes from the stored skill links.
 */
export type BrainArea = {
  grade: number;
  topicCode: string;
  /** Curriculum versions this was checked against. Left out: whichever version is active. */
  versions?: readonly string[];
  /** May a mix-up be named here? Only where a teacher can trace it. If not: the reason is not known. */
  mixUps: boolean;
  /** True: only for made-up children, while the switch UEI_PILOT is on. */
  needsSwitch: boolean;
} & (
  | { coverage: "whole_topic" }
  /** Its skills are only a part of the topic, so the Brain may add to what practice shows, never end it. */
  | { coverage: "named_objectives"; skills: readonly string[] }
);

export const BRAIN_AREAS: readonly BrainArea[] = [
  // Grade 6 fractions, connected since 8 December 2026 (founder), on whichever version is active.
  {
    grade: 6,
    topicCode: "G6-T2-05",
    coverage: "whole_topic",
    mixUps: true,
    needsSwitch: false,
  },
  // Pilot A (FD-0124): Grade 6, comparing decimals. Rounding and the other parts are not covered.
  {
    grade: 6,
    topicCode: "G6-T2-06",
    versions: ["2026 ATP"],
    coverage: "named_objectives",
    skills: ["DEC6-COMPARE"],
    mixUps: false,
    needsSwitch: true,
  },
];
