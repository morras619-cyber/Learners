/**
 * Questions of the other subjects that share one way of THINKING (DRAFT, 1 January 2027): Geography,
 * History, Economic and Management Sciences, Technology, Life Skills, the arts, and the formats the
 * ideas of Natural Sciences did not reach yet. A kind is a skill ("what is money doing?", "follow the
 * water down"), used by several subjects and grades.
 *
 * No rule on words finds such a question: every question here was read, in its goal of the school
 * plan, and named by number. A question that is not named gets nothing from this file. Names, dates
 * and other facts to recall are left out on purpose; so are personal, social and religious topics,
 * and questions in doubt (docs/review/uei1/content-findings.md). A teacher must still check the lists.
 */
import { ideaKind, type IdeaKind } from "./ideas";
import type { Ask, WordKind } from "./kinds";

export const SUB_KINDS = [
  "sub-need-want",
  "sub-made-stage",
  "sub-money-way",
  "sub-farm-kind",
  "sub-before-after",
  "sub-place-numbers",
  "sub-read-key",
  "sub-read-graph",
  "sub-per-share",
  "sub-water-down",
  "sub-source-tells",
  "sub-stiff-shape",
  "sub-germ-road",
  "sub-careful-use",
  "sub-reuse",
  "sub-which-bin",
  "sub-eye-art",
  "sub-art-element",
  "sub-note-beats",
  "sub-where-from",
  "sub-water-care",
  "sub-safe-water",
  "sub-plant-doctor",
  "sub-dirty-what",
  "sub-food-job",
  "sub-climate-place",
  "sub-map-height",
  "sub-colour-mix",
  "sub-part-job",
] as const;
export type SubKind = (typeof SUB_KINDS)[number];

/** A goal of the school plan, and the numbers of the questions that were read and fit. */
type Named = Record<string, string>;

const SKILLS: Record<SubKind, Named> = {
  "sub-need-want": { "EMS-G7-T1-03-01": "1 3 4 5 6 7", "EMS-G7-T1-03-02": "1 3 4 5 7 8" },
  "sub-made-stage": {
    "SSG-G6-T2-01-03": "1 4 6 7",
    "SSG-G6-T2-01-04": "2 3 4 6 8",
    "SSG-G6-T2-01-05": "5",
    "SSG-G6-T2-01-06": "2 6 8",
    "EMS-G7-T3-01-04": "1 4 5",
    "EMS-G7-T4-01-01": "7",
  },
  "sub-money-way": {
    "EMS-G7-T2-02-01": "5 7",
    "EMS-G7-T2-02-02": "2 6",
    "EMS-G7-T2-03-01": "2 3 4 6 7",
    "EMS-G7-T2-03-02": "1 3 4 5 6 7",
    "EMS-G7-T2-04-01": "4 6",
    "EMS-G7-T2-04-02": "2 4 8",
  },
  "sub-farm-kind": { "SSG-G4-T3-01-03": "1 2 4 5", "SSG-G4-T3-01-04": "1 3 4 6 8" },
  "sub-before-after": {
    "SSG-G7-T2-01-04": "1 6",
    "SSG-G7-T2-01-05": "1 3 6",
    "SSG-G7-T2-01-06": "1 3 7",
    "SSG-G7-T2-01-07": "1 5 6 7",
    "SSG-G7-T2-01-08": "1 4 5 8",
  },
  "sub-place-numbers": {
    "SSG-G6-T1-01-03": "2",
    "SSG-G6-T1-01-04": "1 3 4 5 6 8",
    "SSG-G6-T1-01-05": "1 2 4 5 6",
    "SSG-G7-T1-01-02": "1 4 5",
  },
  "sub-read-key": {
    "SSG-G4-T2-01-02": "4 5 6 7 8",
    "SSG-G4-T2-01-03": "1 3 4 5 7 8",
    "SSG-G4-T3-01-08": "1 3 5 7 8",
    "SSG-G5-T1-01-04": "3",
    "SSG-G6-T3-01-02": "6",
    "SSG-G6-T3-01-03": "2 6",
    "SSG-G6-T4-01-05": "3 5",
  },
  "sub-read-graph": {
    "SSG-G5-T3-01-06": "5",
    "SSG-G6-T3-01-04": "5 7",
    "SSG-G6-T4-01-06": "1 4 7 8",
    "SSG-G7-T3-01-03": "1 4 5 6 8",
    "SSG-G7-T4-01-05": "2 4 5 6",
  },
  "sub-per-share": {
    "SSG-G6-T4-01-05": "1 2 6 8",
    "SSG-G6-T4-01-06": "2 5",
    "SSG-G7-T3-01-01": "7",
    "SSG-G7-T3-01-02": "5",
  },
  "sub-water-down": {
    "SSG-G5-T2-01-05": "1 3 4 6 7 8",
    "SSG-G5-T2-01-06": "8",
    "SSG-G7-T4-01-07": "4 5",
  },
  "sub-source-tells": {
    "SSH-G4-T1-01-02": "1 2 4 5 6",
    "SSH-G4-T1-01-03": "3 5 6 7",
    "SSH-G4-T1-01-05": "1 4 5 7",
    "SSH-G5-T1-01-02": "8",
    "SSH-G5-T3-01-08": "5 7",
    "SSH-G5-T4-01-03": "6",
    "SSH-G6-T1-01-03": "3 8",
    "SSH-G6-T1-01-05": "6",
    "SSH-G7-T1-01-03": "6",
    "SSH-G7-T1-01-05": "4",
    "SSH-G7-T2-01-05": "7",
  },
  "sub-stiff-shape": {
    "TECH-G7-T2-02-01": "2 4 5 7 8",
    "TECH-G7-T2-03-02": "1 4 7 8",
    "TECH-G7-T2-04-01": "1",
    "TECH-G7-T2-08-01": "1 6 8",
    "TECH-G7-T3-04-01": "8",
    "TECH-G7-T3-06-01": "6",
  },
  "sub-germ-road": {
    "LS-G1-T1-03-03": "3 6",
    "LS-G1-T1-03-04": "1 2 3 5 6 8",
    "LS-G1-T2-04-04": "1 2 4 6 7 8",
    "LS-G2-T1-04-01": "1 6",
    "LS-G2-T1-04-04": "8",
    "LS-G3-T2-02-05": "2",
    "LS-G4-T4-01-02": "1 2 3 5 6",
    "LS-G5-T4-01-01": "1 6 8",
    "LS-G5-T4-01-02": "1 4",
    "LS-G5-T4-01-03": "1 2 7 8",
    "LS-G5-T4-01-04": "3",
    "LS-G6-T4-01-02": "1 4 7",
    "LS-G6-T4-01-04": "3 5 8",
    "LS-G6-T4-01-05": "5 6 7",
    "LS-G6-T4-01-07": "1 5",
    "SSG-G7-T3-01-04": "1 4 7",
  },
  "sub-careful-use": {
    "SSG-G7-T4-01-01": "2 4 6 8",
    "SSG-G7-T4-01-02": "2 4 6 7",
    "SSG-G7-T4-01-06": "3 7",
    "SSG-G7-T4-01-07": "7",
    "EMS-G7-T1-05-02": "2 5 6",
    "EMS-G7-T4-01-02": "3 6 8",
  },
  "sub-reuse": {
    "LS-G3-T2-04-02": "1 2 3 4 5 6 7",
    "LS-G3-T2-04-03": "3 4 5 7",
    "LS-G4-T4-01-06": "7",
    "EMS-G7-T1-04-02": "2 4 6 7",
  },
  "sub-which-bin": {
    "LS-G3-T2-04-05": "1 2 3 4 5 6 8",
    "LS-G3-T2-04-06": "1 2 4 5 8",
    "LS-G3-T2-04-07": "1 3 5 7",
  },
  "sub-eye-art": {
    "CAVISUAL-G7-T1-01-02": "2 3 6",
    "CAVISUAL-G7-T1-04-01": "1 2 3 4 6 7 8",
    "CAVISUAL-G7-T1-09-01": "2 3 6",
    "CAVISUAL-G7-T2-02-03": "2 8",
    "CAVISUAL-G7-T2-02-07": "8",
    "CAVISUAL-G7-T4-01-01": "2 5 8",
    "LS-G4-T1-07-02": "3 4 5 7",
    "LS-G4-T4-05-01": "7",
    "LS-G5-T2-04-01": "2 5",
    "LS-G5-T4-04-01": "2 3 6 7",
    "LS-G6-T1-08-02": "2 3 7",
    "LS-G6-T4-04-02": "1 2 3 4 5 6 7 8",
  },
  "sub-art-element": {
    "CAVISUAL-G7-T1-01-02": "8",

    "CAVISUAL-G7-T4-01-01": "3",
    "CAVISUAL-G7-T4-04-02": "6",
    "LS-G4-T1-07-01": "3 5 7 8",
    "LS-G4-T4-05-01": "5",
    "LS-G5-T1-07-01": "3 4 5 6 7",
    "LS-G5-T2-04-01": "6 8",
    "LS-G5-T4-04-01": "4 5",
    "LS-G6-T1-08-01": "3 5 7 8",
  },
  "sub-note-beats": {
    "CAMUSIC-G7-T1-01-01": "1 2 6",
    "CAMUSIC-G7-T2-01-01": "2 3 4 5 6 7 8",
    "CAMUSIC-G7-T3-01-03": "4 6",
    "CAMUSIC-G7-T4-01-02": "1 2 3 8",
    "CAMUSIC-G7-T4-01-03": "1 2 5 7",
    "LS-G4-T4-11-01": "2",
  },
  "sub-where-from": {
    "LS-G1-T3-04-01": "3 5",
    "LS-G1-T3-05-02": "1 3 4 5",
    "LS-G2-T2-02-01": "2 3 5 7 8",
    "LS-G3-T4-01-01": "2 3 4 5 6 8",
    "LS-G3-T4-01-02": "2 3 4 6 7",
    "LS-G3-T4-03-01": "1 2 3 4 5 6",
    "SSG-G4-T3-01-01": "1 2 3 4 6 7 8",
  },
  "sub-water-care": {
    "LS-G1-T4-03-02": "1 2 3 4 5 6 7 8",
    "LS-G1-T4-03-03": "1 2 3 4 5 6 7 8",
    "LS-G3-T2-04-04": "1",
    "LS-G3-T2-04-08": "1 2 4 6",
  },
  "sub-safe-water": {
    "LS-G1-T4-03-04": "1 4 6 7",
    "LS-G1-T4-03-05": "1 2 3 5 6 7",
    "LS-G2-T1-01-02": "5",
    "LS-G2-T1-04-02": "5 6",
  },
  "sub-plant-doctor": {
    "LS-G1-T3-04-03": "5",
    "LS-G1-T3-04-05": "1 2 3 5 6 7 8",
    "LS-G1-T3-04-06": "2 4 6",
    "LS-G2-T1-01-02": "7",
    "LS-G2-T2-01-03": "7",
    "LS-G2-T3-01-03": "4 6",
  },
  "sub-dirty-what": {
    "LS-G3-T3-02-01": "2 3 4 7",
    "LS-G3-T3-02-02": "1 3 4 5 6 7 8",
    "LS-G4-T4-01-04": "1 3 4 5",
  },
  "sub-food-job": {
    "LS-G2-T1-01-01": "1 2v2 4 5 6 7 8",
    "LS-G3-T2-01-01": "1 2 3 4 5 6 7 8",
    "LS-G3-T2-01-02": "1 2 4 5 6 8",
  },
  "sub-climate-place": {
    "SSG-G6-T3-01-02": "2 3",
    "SSG-G6-T3-01-04": "2 3",
    "SSG-G6-T3-01-06": "1 4",
    "SSG-G6-T3-01-08": "1 2 6 7 8",
  },
  "sub-map-height": { "SSG-G5-T1-01-04": "1 5 6 7 8" },
  "sub-colour-mix": {
    "CAVISUAL-G7-T2-02-07": "2 3 5 6",
    "CAVISUAL-G7-T4-01-01": "6",
    "LS-G4-T4-05-01": "1 2 3 6 8",
    "LS-G5-T1-07-01": "8",
    "LS-G6-T1-08-02": "4 5 6",
  },
  "sub-part-job": { "NST-G6-T3-04-05": "6" },
};

/**
 * The ideas of Natural Sciences (ideas.ts) already have lessons, but only for three formats. These
 * questions of the same goals have another format, and were read next to the lesson of their goal.
 */
const MORE_FORMATS: Named = {
  "NS-G7-T1-01-02": "1",
  "NS-G7-T1-01-03": "1 4",
  "NS-G7-T1-01-06": "1 2 7 8",
  "NS-G7-T1-02-01": "6 7",
  "NS-G7-T1-02-07": "1",
  "NS-G7-T1-02-08": "1 4 8",
  "NS-G7-T1-02-09": "2 5",
  "NS-G7-T1-02-11": "4",
  "NS-G7-T1-02-13": "8",
  "NS-G7-T1-02-14": "3 7 8",
  "NS-G7-T1-02-15": "6",
  "NS-G7-T1-03-03": "7",
  "NS-G7-T1-03-05": "4",
  "NS-G7-T1-03-07": "7 8",
  "NS-G7-T1-03-09": "7",
  "NS-G7-T1-04-02": "4",
  "NS-G7-T1-04-04": "2 6 8",
  "NS-G7-T1-04-05": "1 4 6",
  "NS-G7-T2-01-01": "6",
  "NS-G7-T2-01-07": "8",
  "NS-G7-T2-03-01": "3 6 8",
  "NS-G7-T2-03-03": "1 5",
  "NS-G7-T2-04-02": "3 5",
  "NS-G7-T2-04-03": "1 4",
  "NS-G7-T2-04-04": "1 7",
  "NS-G7-T2-04-05": "1",
  "NS-G7-T2-04-06": "1",
  "NS-G7-T2-04-08": "7",
  "NS-G7-T3-02-01": "1 6",
  "NS-G7-T3-02-03": "1 8",
  "NS-G7-T3-02-04": "1 5",
  "NS-G7-T3-02-05": "2 8",
  "NS-G7-T3-02-07": "2 7",
  "NS-G7-T3-03-03": "2 4 7",
  "NS-G7-T3-03-04": "8",
  "NS-G7-T3-03-07": "4",
  "NS-G7-T3-03-08": "7",
  "NS-G7-T3-03-10": "6 8",
  "NS-G7-T3-03-11": "7",
  "NS-G7-T3-03-12": "7",
  "NS-G7-T3-03-13": "8",
  "NS-G7-T3-04-01": "4",
  "NS-G7-T3-04-03": "2 4",
  "NS-G7-T3-04-04": "1 8",
  "NS-G7-T3-05-01": "1 2 5",
  "NS-G7-T3-05-02": "6",
  "NS-G7-T3-05-04": "7 8",
  "NS-G7-T3-05-05": "7",
  "NS-G7-T4-01-06": "8",
  "NS-G7-T4-01-07": "7",
  "NS-G7-T4-01-08": "1 6 7",
  "NS-G7-T4-01-10": "7",
  "NS-G7-T4-01-12": "5 6 8",
  "NS-G7-T4-01-13": "1 8",
  "NS-G7-T4-01-14": "4",
  "NS-G7-T4-01-17": "6",
  "NS-G7-T4-01-18": "8",
  "NS-G7-T4-02-02": "7 8",
  "NS-G7-T4-02-03": "5 6",
  "NS-G7-T4-02-04": "5",
  "NS-G7-T4-02-06": "6",
  "NS-G7-T4-02-07": "5",
  "NS-G7-T4-02-08": "5",
  "NS-G7-T4-02-09": "8",
  "NS-G7-T4-02-10": "8",
  "NS-G7-T4-02-12": "6 7",
  "NST-G4-T1-01-03": "2 8",
  "NST-G4-T1-01-04": "4",
  "NST-G4-T1-01-05": "3 4 6",
  "NST-G4-T1-02-01": "1",
  "NST-G4-T1-02-02": "8",
  "NST-G4-T1-03-01": "6",
  "NST-G4-T1-04-01": "6",
  "NST-G4-T1-04-02": "1 4 8",
  "NST-G4-T1-04-03": "1 3 4 8",
  "NST-G4-T1-05-01": "4 8",
  "NST-G4-T1-05-02": "2 7",
  "NST-G4-T2-01-01": "3 7",
  "NST-G4-T2-01-04": "3 6",
  "NST-G4-T2-02-03": "1",
  "NST-G4-T3-01-01": "6",
  "NST-G4-T3-01-02": "6",
  "NST-G4-T3-01-03": "6",
  "NST-G4-T3-01-04": "4 7",
  "NST-G4-T3-02-02": "7",
  "NST-G4-T3-02-03": "2 6 7",
  "NST-G4-T3-02-04": "1 6 7",
  "NST-G4-T3-03-01": "1 5 7",
  "NST-G4-T3-03-02": "4",
  "NST-G4-T3-03-03": "6 7",
  "NST-G4-T3-04-01": "2 3",
  "NST-G4-T3-04-03": "2 6",
  "NST-G4-T3-04-04": "1 8",
  "NST-G4-T4-01-01": "6 7",
  "NST-G4-T4-01-04": "5",
  "NST-G4-T4-01-05": "6 7",
  "NST-G4-T4-01-07": "6",
  "NST-G4-T4-02-01": "2 6",
  "NST-G4-T4-02-02": "3 6",
  "NST-G4-T4-03-02": "7",
  "NST-G4-T4-04-01": "1 7",
  "NST-G4-T4-04-02": "8",
  "NST-G4-T4-05-03": "1 8",
  "NST-G5-T1-01-02": "2 4 8",
  "NST-G5-T1-01-05": "2 3 8",
  "NST-G5-T1-02-04": "3 7",
  "NST-G5-T1-02-05": "7",
  "NST-G5-T1-03-01": "2 4 8",
  "NST-G5-T1-03-02": "3 4 8",
  "NST-G5-T1-04-03": "5",
  "NST-G5-T1-05-01": "4 6",
  "NST-G5-T1-05-04": "4 7",
  "NST-G5-T2-01-02": "1 8",
  "NST-G5-T2-01-03": "4",
  "NST-G5-T2-01-05": "1",
  "NST-G5-T2-03-02": "8",
  "NST-G5-T3-01-01": "4 6",
  "NST-G5-T3-01-02": "5",
  "NST-G5-T3-01-06": "1",
  "NST-G5-T3-02-04": "5",
  "NST-G5-T3-02-06": "1 8",
  "NST-G5-T3-03-01": "1 4 7",
  "NST-G5-T3-03-02": "6 8",
  "NST-G5-T3-03-03": "6",
  "NST-G5-T4-01-01": "6",
  "NST-G5-T4-01-02": "7",
  "NST-G5-T4-01-04": "8",
  "NST-G5-T4-02-03": "1 6",
  "NST-G5-T4-03-02": "5",
  "NST-G5-T4-03-03": "1",
  "NST-G5-T4-04-02": "3",
  "NST-G5-T4-04-03": "1 7",
  "NST-G5-T4-04-04": "1",
  "NST-G5-T4-04-05": "3 5 8",
  "NST-G6-T1-01-01": "6 8",
  "NST-G6-T1-01-02": "4 6",
  "NST-G6-T1-01-04": "6",
  "NST-G6-T1-01-05": "8",
  "NST-G6-T1-02-02": "2 6 8",
  "NST-G6-T1-03-01": "6 8",
  "NST-G6-T1-04-01": "4",
  "NST-G6-T1-04-06": "7",
  "NST-G6-T2-01-01": "6 8",
  "NST-G6-T2-01-02": "6",
  "NST-G6-T2-01-03": "7",
  "NST-G6-T2-03-02": "1 6 7",
  "NST-G6-T2-03-03": "3 6",
  "NST-G6-T2-03-05": "4 7",
  "NST-G6-T2-03-06": "6",
  "NST-G6-T2-03-07": "1 8",
  "NST-G6-T2-03-08": "6",
  "NST-G6-T2-03-09": "1",
  "NST-G6-T2-04-01": "1 7",
  "NST-G6-T2-04-02": "3 5 8",
  "NST-G6-T3-04-08": "6",
  "NST-G6-T4-01-05": "4",
  "NST-G6-T4-01-06": "7 8",
  "NST-G6-T4-02-03": "8",
  "NST-G6-T4-03-01": "5 6",
  "NST-G6-T4-03-02": "5",
  "NST-G6-T4-03-03": "2 3 6",
};
/** Goals without an idea of their own, where the lesson of another goal helps these questions. */
const OTHER_GOALS: Partial<Record<IdeaKind, Named>> = {
  "idea-species": { "NS-G7-T1-04-03": "4 5 7" },
  "idea-right-material": {
    "NS-G7-T2-02-01": "1 3 6 8",
    "NST-G5-T2-01-01": "1 4 6",
    "NST-G5-T2-01-04": "1 5 6 7",
    "NST-G5-T2-02-02": "1 6 8",
    "NST-G5-T2-04-01": "1 4 5",
    "NST-G5-T2-04-02": "1 4 5",
  },
  "idea-pollinator": { "NS-G7-T1-03-08": "4 5" },
  "idea-heat-way": { "NS-G7-T3-04-02": "4 5 7 8", "NS-G7-T3-04-05": "4" },
  "idea-insulate": { "NS-G7-T3-04-05": "1 2 8", "NS-G7-T3-04-06": "4 6 7" },
  "idea-dark-shiny": { "NS-G7-T3-04-05": "6" },
  "idea-spin-orbit": { "NS-G7-T4-01-03": "1 2 4 6 8 9 10 11 12 13 14" },
  "idea-moon-orbit": { "NS-G7-T4-02-01": "1 2 7 8" },
  "idea-habitat": {
    "NST-G4-T4-01-06": "1 3 4",
    "NST-G5-T1-01-01": "3 5",
    "NST-G5-T1-01-03": "3 4 6 8",
    "NST-G6-T1-04-02": "2 4 5",
  },
  "idea-trace-back": { "NST-G4-T2-02-01": "1 2 3 5 6 7" },
  "idea-bones-inside": { "NST-G5-T1-02-01": "2 5" },
  "idea-stored-energy": {
    "NST-G5-T3-01-03": "3 6 7",
    "NST-G5-T3-02-01": "1 4 5 6",
    "NST-G4-T3-02-01": "7",
  },
  "idea-in-out": {
    "NST-G4-T3-02-01": "3 6",
    "NST-G5-T3-01-04": "2 3 4 5",
    "NST-G6-T3-01-02": "4 7",
    "NST-G6-T3-03-01": "6",
  },
  "idea-plant-needs": { "NST-G5-T4-02-02": "4 5" },
  "idea-mixture": {
    "NST-G6-T2-02-01": "1 2 3 4 6 7 8",
    "NST-G6-T2-02-02": "1 2 3 4 5 7 8",
    "NST-G6-T2-02-03": "1 4 6",
  },
  "idea-soluble": { "NST-G6-T2-05-01": "4 6", "NST-G6-T2-05-02": "1 2 4 5" },
  "idea-circuit-loop": {
    "NST-G6-T3-01-03": "1 5 6 8",
    "NST-G6-T3-01-04": "2 3 7",
    "TECH-G7-T3-02-01": "2 7",
    "TECH-G7-T3-07-01": "6",
  },
  "idea-fossil": { "NST-G6-T3-04-01": "3 5", "NST-G6-T3-04-04": "4 6 8" },
  "idea-renewable": {
    "NST-G6-T3-04-06": "1 5 6 8",
    "NST-G6-T3-04-10": "5",
    "NST-G6-T3-04-02": "5",
    "SSG-G5-T4-01-01": "5 6",
    "SSG-G5-T4-01-02": "3",
  },
  "idea-biodiversity": { "NST-G6-T1-04-03": "3 6" },
};

const numbered = (named: Named) =>
  Object.entries(named).flatMap(([goal, n]) => n.split(" ").map((x) => `${goal}-Q${x}`));
const NAMED = new Map<string, WordKind>([
  ...SUB_KINDS.flatMap((kind) =>
    numbered(SKILLS[kind]).map((id): [string, WordKind] => [id, kind]),
  ),
  ...Object.entries(OTHER_GOALS).flatMap(([kind, named]) =>
    numbered(named).map((id): [string, WordKind] => [id, kind as IdeaKind]),
  ),
]);
const SAME_GOAL = new Set(numbered(MORE_FORMATS));
/** Every question this file names, for the tests and the reviewer. */
export const SUB_IDS: readonly string[] = [...NAMED.keys(), ...SAME_GOAL];

/** "Q3v2" is a newer version of question 3, with another text: it was not read under number 3. */
export function subjectKind(q: Ask): WordKind | null {
  if (!q.id) return null;
  if (!SAME_GOAL.has(q.id)) return NAMED.get(q.id) ?? null;
  return ideaKind({ ...q, id: q.id.replace(/-Q\w+$/, "-Q0"), format: "choose_one" });
}

/**
 * A kind can have clearly different sides: a child who was shown one should not be checked on the
 * other. Only the questions named here have a side.
 */
export const SUB_SIDES: Partial<Record<SubKind, Record<string, Named>>> = {
  "sub-need-want": {
    "need or want": { "EMS-G7-T1-03-01": "1 3 4 5 6 7", "EMS-G7-T1-03-02": "8" },
    "how wants behave": { "EMS-G7-T1-03-02": "3 5" },
    "first or second need": { "EMS-G7-T1-03-02": "1 4 7" },
  },
  "sub-made-stage": {
    "raw or made": {
      "SSG-G6-T2-01-03": "1 4 6 7",
      "SSG-G6-T2-01-06": "6",
      "EMS-G7-T3-01-04": "1 4 5",
      "EMS-G7-T4-01-01": "7",
    },
    "value added": {
      "SSG-G6-T2-01-04": "2 3 4 6 8",
      "SSG-G6-T2-01-05": "5",
      "SSG-G6-T2-01-06": "2 8",
    },
  },
  "sub-money-way": {
    "in or out": {
      "EMS-G7-T2-02-01": "7",
      "EMS-G7-T2-02-02": "2 6",
      "EMS-G7-T2-03-02": "3 4 5 6 7",
      "EMS-G7-T2-04-01": "4 6",
      "EMS-G7-T2-04-02": "2 4 8",
    },
    "own or owe": { "EMS-G7-T2-02-01": "5", "EMS-G7-T2-03-01": "2 3 4 6 7" },
  },
  "sub-before-after": {
    "cause or effect": {
      "SSG-G7-T2-01-04": "1 6",
      "SSG-G7-T2-01-06": "1 3 7",
      "SSG-G7-T2-01-07": "1 5 6 7",
    },
    "prepare or respond": { "SSG-G7-T2-01-05": "1 3 6", "SSG-G7-T2-01-08": "1 4 5 8" },
  },
  "sub-place-numbers": {
    "which half": { "SSG-G6-T1-01-03": "2", "SSG-G6-T1-01-04": "1 3 4 5 6 8" },
    degrees: { "SSG-G6-T1-01-05": "1 2 4 5 6", "SSG-G7-T1-01-02": "1 4 5" },
  },
  "sub-read-key": {
    "about symbols": {
      "SSG-G4-T2-01-02": "4 5 6 7",
      "SSG-G4-T2-01-03": "3 7",
      "SSG-G4-T3-01-08": "7",
    },
    "reading the map": {
      "SSG-G4-T2-01-02": "8",
      "SSG-G4-T2-01-03": "1 4 5 8",
      "SSG-G4-T3-01-08": "1 3 5 8",
      "SSG-G5-T1-01-04": "3",
      "SSG-G6-T3-01-02": "6",
      "SSG-G6-T3-01-03": "2 6",
      "SSG-G6-T4-01-05": "3 5",
    },
  },
  "sub-read-graph": {
    bars: { "SSG-G5-T3-01-06": "5", "SSG-G6-T3-01-04": "5 7", "SSG-G6-T4-01-06": "1 4 7 8" },
    line: { "SSG-G7-T3-01-03": "1 4 5 6 8" },
    circle: { "SSG-G7-T4-01-05": "2 4 5 6" },
  },
  "sub-water-down": {
    "names of the parts": { "SSG-G5-T2-01-05": "1 3 4", "SSG-G7-T4-01-07": "4" },
    "which way it flows": {
      "SSG-G5-T2-01-05": "6 7 8",
      "SSG-G5-T2-01-06": "8",
      "SSG-G7-T4-01-07": "5",
    },
  },
  "sub-stiff-shape": {
    "does it fall over": { "TECH-G7-T2-02-01": "2 5", "TECH-G7-T3-06-01": "6" },
    "does it lean": {
      "TECH-G7-T2-02-01": "4",
      "TECH-G7-T2-03-02": "7",
      "TECH-G7-T2-04-01": "1",
      "TECH-G7-T2-08-01": "1 6",
      "TECH-G7-T3-04-01": "8",
    },
    "does it bend": { "TECH-G7-T2-03-02": "8", "TECH-G7-T2-08-01": "8" },
  },
  "sub-which-bin": {
    "recycle or bin": { "LS-G3-T2-04-05": "1 2 3 4 5 6", "LS-G3-T2-04-06": "1 2 4 5 8" },
    "does it rot": { "LS-G3-T2-04-07": "1 3 5 7" },
  },
  "sub-eye-art": {
    balance: {
      "CAVISUAL-G7-T1-04-01": "1 2 7",
      "CAVISUAL-G7-T4-01-01": "8",
      "LS-G6-T1-08-02": "2 3 7",
      "LS-G6-T4-04-02": "2 6",
    },
    "what stands out": {
      "CAVISUAL-G7-T1-01-02": "2 3 6",
      "CAVISUAL-G7-T1-04-01": "3 4 6 8",
      "CAVISUAL-G7-T2-02-03": "2 8",
      "CAVISUAL-G7-T4-01-01": "5",
      "LS-G4-T1-07-02": "3 7",
      "LS-G4-T4-05-01": "7",
      "LS-G5-T2-04-01": "2 5",
      "LS-G5-T4-04-01": "2 6 7",
      "LS-G6-T4-04-02": "3 4",
    },
    "sizes that fit": {
      "CAVISUAL-G7-T1-09-01": "2",
      "LS-G4-T1-07-02": "4 5",
      "LS-G5-T4-04-01": "3",
      "LS-G6-T4-04-02": "7",
    },
    "parts that belong together": {
      "CAVISUAL-G7-T1-09-01": "6",
      "CAVISUAL-G7-T2-02-07": "8",
    },
    "what comes back": {
      "CAVISUAL-G7-T1-09-01": "3",
      "LS-G6-T4-04-02": "1",
    },
  },
  "sub-note-beats": {
    "which is longer": {
      "CAMUSIC-G7-T1-01-01": "1 2",
      "CAMUSIC-G7-T4-01-02": "8",
      "LS-G4-T4-11-01": "2",
    },
    "with a dot": { "CAMUSIC-G7-T2-01-01": "2 3 4 5 6 7 8", "CAMUSIC-G7-T4-01-02": "2" },
    "without a dot": {
      "CAMUSIC-G7-T1-01-01": "6",
      "CAMUSIC-G7-T3-01-03": "4",
      "CAMUSIC-G7-T4-01-02": "1",
      "CAMUSIC-G7-T4-01-03": "1 2 5",
    },
  },
  "sub-safe-water": {
    "may we drink it": {
      "LS-G1-T4-03-04": "1 4 6 7",
      "LS-G2-T1-01-02": "5",
      "LS-G2-T1-04-02": "5",
    },
    "how we keep it": { "LS-G1-T4-03-05": "1 2 3 5 6 7", "LS-G2-T1-04-02": "6" },
  },
  "sub-germ-road": { "what washes": { "LS-G1-T1-03-04": "2" } },
  "sub-climate-place": {
    "summer or winter": { "SSG-G6-T3-01-02": "2 3", "SSG-G6-T3-01-08": "8" },
    "what grows there": {
      "SSG-G6-T3-01-04": "2 3",
      "SSG-G6-T3-01-06": "1",
      "SSG-G6-T3-01-08": "1 2 6 7",
    },
  },
  "sub-food-job": {
    "one food": { "LS-G2-T1-01-01": "1 2v2 4 5 6 8", "LS-G3-T2-01-01": "1 2 3 4 5 6 7 8" },
    "a whole plate": { "LS-G2-T1-01-01": "7", "LS-G3-T2-01-02": "1 2 4 5 6 8" },
  },
};
const SIDE_OF = new Map(
  Object.values(SUB_SIDES).flatMap((sides) =>
    Object.entries(sides).flatMap(([side, named]) =>
      numbered(named).map((id): [string, string] => [id, side]),
    ),
  ),
);

/** The side of its kind a question is about, or null: then any question of the kind is fair. */
export const subjectSide = (q: Ask): string | null => (q.id && SIDE_OF.get(q.id)) || null;

/**
 * Sound questions that the usual lesson of their kind does not fit, mostly because it shows their
 * answer: they have a lesson of their own (lessons-sub-more-en.ts and -af.ts).
 */
const OWN_LESSON = {
  "note names": [
    "CAMUSIC-G7-T1-01-01-Q1",
    "CAMUSIC-G7-T1-01-01-Q2",
    "CAMUSIC-G7-T4-01-02-Q8",
    "LS-G4-T4-11-01-Q2",
  ],
  "stiff test": ["TECH-G7-T2-03-02-Q1"],
  "how wants behave": ["EMS-G7-T1-03-02-Q3", "EMS-G7-T1-03-02-Q5"],
  "what washes": ["LS-G1-T1-03-04-Q2"],
};
/** For `when` of such a lesson. */
export const ownLesson = (name: keyof typeof OWN_LESSON) => (q: Ask) =>
  OWN_LESSON[name].includes(q.id ?? "");
/** For `when` of the usual lesson of the same kind. */
export const usualLesson = (q: Ask) =>
  !Object.values(OWN_LESSON)
    .flat()
    .includes(q.id ?? "");
