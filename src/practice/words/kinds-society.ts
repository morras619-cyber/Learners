/**
 * Geography, History and Life Skills, Grades 4 to 7: questions that share one way of THINKING
 * (DRAFT, 2 January 2027). It works like kinds-sub.ts: no rule on words finds a question. Each one
 * was read in its goal of the school plan and is named here by number. What is not named gets
 * nothing from this file.
 *
 * Left out on purpose: names, dates and places to recall; people held as slaves, people robbed of
 * their land, and wars about it (a History teacher must help to write those); belief, character and
 * how a child behaves; first aid and safety on the road. A teacher must still check the lists.
 */
import type { Ask, WordKind } from "./kinds";

export const SOC_KINDS = [
  "soc-front-doors",
  "soc-work-needs",
  "soc-in-and-out",
  "soc-stays-there",
  "soc-turn-body",
  "soc-clear-way",
  "soc-four-sides",
  "soc-without-it",
  "soc-from-above",
  "soc-how-food",
  "soc-farm-animals",
  "soc-water-does",
  "soc-dam-to-tap",
  "soc-under-feet",
  "soc-fit-holder",
  "soc-far-from-tap",
  "soc-land-words",
  "soc-walk-inland",
  "soc-wall-in-river",
  "soc-one-tool",
  "soc-wind-from",
  "soc-today-or-years",
  "soc-fit-to-place",
  "soc-land-work",
  "soc-good-spot",
  "soc-how-deep",
  "soc-dust-and-water",
  "soc-guard-body",
  "soc-town-grows",
  "soc-atlas-page",
  "soc-zoom",
  "soc-jump-count",
  "soc-stretch-map",
  "soc-crow-road",
  "soc-over-border",
  "soc-fair-trade",
  "soc-roots-hold",
  "soc-move-to-town",
  "soc-earth-inside",
  "soc-plates-meet",
  "soc-in-minus-out",
  "soc-average-life",
  "soc-fewer-die",
  "soc-visit-nature",
  "soc-why-fence",
  "soc-living-source",
  "soc-share-hunt",
  "soc-lent-land",
  "soc-side-by-side",
  "soc-homestead",
  "soc-river-year",
  "soc-few-at-top",
  "soc-fair-vote",
  "soc-body-learns",
  "soc-too-small-to-see",
  "soc-do-or-have",
  "soc-now-or-one-day",
  "soc-own-label",
  "soc-water-leaves",
  "soc-behind-choice",
] as const;
export type SocKind = (typeof SOC_KINDS)[number];

/** A goal of the school plan, and the numbers of the questions that were read and fit. */
type Named = Record<string, string>;

const SKILLS: Record<SocKind, Named> = {
  "soc-front-doors": { "SSG-G4-T1-01-02": "1 2 3 4 5 6 7 8" },
  "soc-work-needs": { "SSG-G4-T1-01-03": "1 3 4 5 6 7" },
  "soc-in-and-out": { "SSG-G4-T1-01-04": "1 4 5 8" },
  "soc-stays-there": { "SSG-G4-T1-01-05": "3 4 5 7", "SSG-G7-T1-01-04": "5 8" },
  "soc-turn-body": { "SSG-G4-T1-01-06": "1 4 5 6 7" },
  "soc-clear-way": { "SSG-G4-T1-01-06": "2 3 8", "SSG-G7-T1-01-04": "1 6" },
  "soc-four-sides": {
    "SSG-G4-T2-01-05": "2 7",
    "SSG-G5-T1-01-02": "4 5 8",
    "SSG-G7-T1-01-02": "8",
  },
  "soc-without-it": { "SSG-G4-T1-01-07": "1 3 4 5 6", "SSG-G4-T1-01-08": "1 3 5 6 7" },
  "soc-from-above": { "SSG-G4-T2-01-01": "1 3 4 5 6 7 8" },
  "soc-how-food": { "SSG-G4-T3-01-02": "1 2 4 5 6 8" },
  "soc-farm-animals": { "SSG-G4-T3-01-06": "1 3 4 5 8", "SSG-G4-T3-01-07": "2" },
  "soc-water-does": { "SSG-G4-T4-01-01": "7", "SSG-G4-T4-01-02": "1 2 5 7" },
  "soc-dam-to-tap": { "SSG-G4-T4-01-08": "4 5 6 7" },
  "soc-under-feet": {
    "SSG-G4-T4-01-06": "2 4 5 7",
    "SSG-G4-T4-01-05": "1",
    "SSG-G4-T4-01-03": "8",
  },
  "soc-fit-holder": {
    "SSG-G4-T4-01-04": "2 4 5 7",
    "SSG-G4-T4-01-05": "4",
    "SSG-G4-T4-01-07": "3",
  },
  "soc-far-from-tap": { "SSG-G4-T4-01-05": "2 7", "SSG-G4-T4-01-07": "2 4 5 6" },
  "soc-land-words": { "SSG-G5-T1-01-03": "2 4 8", "SSG-G5-T1-01-06": "6" },
  "soc-walk-inland": { "SSG-G5-T2-01-02": "2 6", "SSG-G5-T1-01-04": "2", "SSG-G5-T2-01-03": "1" },
  "soc-wall-in-river": { "SSG-G5-T2-01-08": "1 4 5 7 8" },
  "soc-one-tool": { "SSG-G5-T3-01-02": "1 4 5 8" },
  "soc-wind-from": { "SSG-G5-T3-01-03": "4 5 6" },
  "soc-today-or-years": { "SSG-G5-T3-01-07": "1 4 6 7", "SSG-G6-T3-01-02": "4" },
  "soc-fit-to-place": {
    "SSG-G5-T3-01-08": "5 8",
    "SSG-G6-T3-01-07": "1 4 5 6",
    "SSG-G6-T3-01-05": "5",
  },
  "soc-land-work": { "SSG-G5-T2-01-07": "2 5 8", "SSG-G4-T3-01-05": "7", "SSG-G4-T3-01-07": "1" },
  "soc-good-spot": {
    "SSG-G5-T2-01-07": "3 4 6 7",
    "SSG-G6-T4-01-02": "1 3 4 5 6 8",
    "SSG-G6-T4-01-07": "6 7",
  },
  "soc-how-deep": { "SSG-G5-T4-01-04": "2 3 4 7" },
  "soc-dust-and-water": { "SSG-G5-T4-01-05": "4 5 7", "SSG-G5-T4-01-06": "3 7" },
  "soc-guard-body": { "SSG-G5-T4-01-07": "1 3 5 8" },
  "soc-town-grows": { "SSG-G6-T4-01-03": "3 6 7", "SSG-G5-T4-01-03": "7" },
  "soc-atlas-page": { "SSG-G6-T1-01-02": "1 2 3 5 6 7 8", "SSG-G7-T1-01-03": "5 8" },
  "soc-zoom": { "SSG-G6-T1-01-06": "1 3 4 5 6 7", "SSG-G7-T1-01-06": "1 5 6" },
  "soc-jump-count": {
    "SSG-G6-T1-01-07": "4 6",
    "SSG-G6-T1-01-08": "3 6 8",
    "SSG-G7-T1-01-07": "7",
    "SSG-G7-T1-01-08": "5",
    "SSG-G7-T1-01-09": "3 4 5 7",
  },
  "soc-stretch-map": { "SSG-G6-T1-01-07": "2 5 7", "SSG-G7-T1-01-06": "2" },
  "soc-crow-road": {
    "SSG-G6-T1-01-07": "3",
    "SSG-G6-T1-01-08": "7",
    "SSG-G7-T1-01-07": "8",
    "SSG-G7-T1-01-08": "2 3 8",
    "SSG-G7-T1-01-09": "6",
  },
  "soc-over-border": { "SSG-G6-T2-01-02": "1 2 5 8" },
  "soc-fair-trade": { "SSG-G6-T2-01-07": "1 2 3 4 5 6 7 8", "SSG-G6-T2-01-08": "3 4 5 6" },
  "soc-roots-hold": { "SSG-G6-T3-01-05": "3 7", "SSG-G7-T2-01-06": "4" },
  "soc-move-to-town": { "SSG-G6-T4-01-04": "1 2 3 4 5 6" },
  "soc-earth-inside": { "SSG-G7-T2-01-01": "1 4 5" },
  "soc-plates-meet": {
    "SSG-G7-T2-01-01": "6 8",
    "SSG-G7-T2-01-02": "1 5 6 8",
    "SSG-G7-T2-01-03": "1 2 8",
  },
  "soc-in-minus-out": {
    "SSG-G7-T3-01-01": "1 3 4 5 8",
    "SSG-G7-T3-01-05": "6",
    "SSG-G7-T3-01-06": "4",
  },
  "soc-average-life": { "SSG-G7-T3-01-02": "4 7 8" },
  "soc-fewer-die": {
    "SSG-G7-T3-01-06": "3 7 8",
    "SSG-G7-T3-01-07": "1 3 4 8",
    "SSG-G7-T3-01-08": "1 4",
  },
  "soc-visit-nature": { "SSG-G7-T4-01-04": "2 4 5 6 7 8" },
  "soc-why-fence": { "SSG-G7-T4-01-02": "1 8", "SSG-G7-T4-01-03": "1 8" },
  "soc-living-source": { "SSH-G5-T1-01-03": "1 3 4 5 7" },
  "soc-share-hunt": { "SSH-G5-T1-01-06": "1 4 6 7" },
  "soc-lent-land": { "SSH-G5-T2-01-02": "1 2 6 7" },
  "soc-side-by-side": { "SSH-G5-T2-01-03": "3 5 6", "SSH-G5-T1-01-08": "6" },
  "soc-homestead": { "SSH-G5-T2-01-04": "1 3 4 5 6" },
  "soc-river-year": { "SSH-G5-T3-01-02": "2 5 6 7", "SSH-G5-T3-01-03": "6" },
  "soc-few-at-top": { "SSH-G5-T3-01-03": "1 4 5 8" },
  "soc-fair-vote": { "SSH-G6-T3-01-02": "1 6", "SSH-G6-T3-01-03": "4 6" },
  "soc-body-learns": { "SSH-G6-T4-01-03": "2 3 4", "SSG-G7-T3-01-08": "8", "LS-G5-T4-01-04": "1" },
  "soc-too-small-to-see": {
    "SSH-G6-T4-01-04": "1 4 7",
    "SSH-G6-T4-01-05": "6",
    "SSH-G6-T4-01-06": "3",
    "SSG-G7-T3-01-07": "5 6",
  },
  "soc-do-or-have": { "LS-G4-T1-01-01": "1 2 5 7", "LS-G4-T1-01-02": "4 5 6" },
  "soc-now-or-one-day": { "LS-G6-T1-01-03": "1 3 4 5 7" },
  "soc-own-label": { "LS-G5-T3-02-01": "1 5 6 7" },
  "soc-water-leaves": { "LS-G5-T4-01-02": "3 5 7", "LS-G6-T4-01-04": "6" },
  "soc-behind-choice": { "LS-G5-T3-02-07": "1 4 5 7" },
};

/** Questions that a lesson of another file fits as well. */
const OLDER: Partial<Record<WordKind, Named>> = {
  "sub-then-now": { "SSH-G4-T3-01-04": "4 8", "SSH-G4-T3-01-06": "2", "SSH-G4-T3-01-08": "6" },
  "sub-source-tells": {
    "SSH-G7-T1-01-05": "6",
    "SSH-G7-T1-01-07": "3",
    "SSH-G7-T1-01-03": "7",
    "SSH-G5-T4-01-04": "2",
    "SSH-G5-T4-01-05": "6",
  },
  "sub-change-same": { "SSG-G7-T3-01-05": "3 7" },
  "sub-staff-letters": { "LS-G5-T2-08-01": "4 7" },
  "sub-make-sell-do": { "SSG-G6-T2-01-03": "3 5" },
  "sub-germ-road": { "SSH-G6-T4-01-04": "3" },
  "sub-dirty-what": { "SSG-G5-T4-01-05": "1 8", "SSG-G7-T4-01-01": "5" },
  "sub-use-less": { "SSG-G4-T4-01-01": "5 6" },
  "order-events": {
    "SSG-G6-T2-01-05": "1",
    "SSG-G6-T2-01-06": "1",
    "SSG-G5-T4-01-02": "8",
    "SSG-G7-T1-01-04": "3",
  },
};

const numbered = (named: Named) =>
  Object.entries(named).flatMap(([goal, n]) => n.split(" ").map((x) => `${goal}-Q${x}`));
const NAMED = new Map<string, WordKind>(
  Object.entries({ ...SKILLS, ...OLDER }).flatMap(([kind, named]) =>
    numbered(named).map((id): [string, WordKind] => [id, kind as WordKind]),
  ),
);
/** Every question this file names, for the tests and the reviewer. */
export const SOC_IDS: readonly string[] = [
  ...SOC_KINDS.map((k) => SKILLS[k]),
  ...Object.values(OLDER),
].flatMap(numbered);

/** "Q3v2" is a newer version of question 3, with another text: it was not read under number 3. */
export const societyKind = (q: Ask): WordKind | null => (q.id && NAMED.get(q.id)) || null;
