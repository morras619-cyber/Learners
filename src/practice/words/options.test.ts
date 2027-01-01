/**
 * A lesson may not show an answer option, right or wrong, of a question it stands beside (DRAFT check,
 * 1 January 2027): not in its title, a step, the board, a card or a reply. An option the child met in the
 * example is no longer a choice they have to think about.
 *
 * The limit: an option of one word or one number (without its article, with its unit) is left out. "iron",
 * "the moon" or "50 km" cannot be kept out of a lesson about that very thing. Small and capital letters,
 * punctuation and quotation marks make no difference. The "clue" lesson is made from the question
 * itself, so it always shows the options.
 */
import { describe, expect, it } from "vitest";
import { subjectLessons } from "../subjects";
import { sceneLines } from "../subjects/in-words";
import { askedQuestions } from "./bank";
import { cardsOf, lessonsFor } from "./choose";
import type { WordLesson } from "./lesson";

const flat = (s: string) =>
  s
    .toLocaleLowerCase("en")
    .replace(/[^\p{L}\p{N}' ]/gu, " ")
    .replace(/(^| )'+|'+(?= |$)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
const bare = (s: string) => flat(s).replace(/^(a|an|the|n|die) /, "");

/** The options that stand, word for word, in one of these lines. */
function shown(lines: string[], options: string[]): string[] {
  const read = lines.map((l) => ` ${flat(l)} `);
  return [...new Set(options.map(bare))]
    .filter((o) => o.includes(" ") && !/^\d+ (km|cm|m|kg|g|ml|l)$/.test(o))
    .filter((o) => read.some((l) => l.includes(` ${o} `)));
}

const linesOf = (l: WordLesson) => [
  l.prompt,
  ...[...l.steps, ...(l.another ?? [])].flatMap((s) => [s.say, ...(s.show ?? [])]),
  ...cardsOf(l).flatMap((c) => [c.text, c.reply, c.early ?? ""]),
];
/** Every string in a drawn lesson: what is asked, tapped and said. */
const strings = (x: unknown): string[] =>
  typeof x === "string" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(strings) : [];

const hits = askedQuestions(process.cwd())
  .flatMap((q) => {
    const words = lessonsFor(q)
      .filter((l) => l.kind !== "clue")
      .flatMap(linesOf);
    const drawn = subjectLessons(q).flatMap((l) => [
      l.prompt,
      ...[...l.steps, ...(l.another ?? [])].flatMap((s) => [
        ...strings(s),
        ...[s.scene, s.after].flatMap((x) => (x ? sceneLines(x, q.language) : [])),
      ]),
    ]);
    return shown([...words, ...drawn], [...q.options, ...q.targets]).map(
      (o) => `${q.id} ${q.language}: ${o}`,
    );
  })
  .sort();

/**
 * Found in lessons that were there before this check. Each one is waiting to be looked at: some are
 * the name of a group that the lesson has to teach ("verlede tyd"), some need another example. Take a
 * number out when its lesson is changed. Never add one for a new lesson: change the lesson.
 */
const KNOWN_OPTIONS: Record<string, string> = {
  "af: altyd onder water": "NS-G7-T4-02-12-Q7",
  "af: bietjie wit": "CAVISUAL-G7-T2-02-07-Q5",
  "af: bo op":
    "AFRFAL-G3-T4-02-38-Q5 AFRFAL-G3-T4-06-06-Q3 AFRFAL-G3-T4-06-06-Q4 AFRFAL-G3-T4-06-06-Q5 AFRFAL-G3-T4-06-06-Q8",
  "af: dit is": "AFRFAL-G1-T3-02-43-Q8",
  "af: dit verdwyn": "NS-G7-T3-02-06-Q2",
  "af: doen dit": "AFRFAL-G3-T3-02-42-Q6",
  "af: driedimensionele vorm": "LS-G6-T1-08-01-Q5",
  "af: geld wat inkom": "EMS-G7-T2-04-01-Q4",
  "af: gewone asblik": "LS-G3-T2-04-05-Q8",
  "af: gloeilamp brand": "NST-G6-T3-02-02-Q3",
  "af: hou die plant regop": "NST-G4-T1-02-01-Q1",
  "af: in die park": "AFRFAL-G2-T3-03-08-Q1 AFRHL-G3-T2-03-03-Q2 AFRHL-G3-T3-03-03-Q5",
  "af: in keëls": "NS-G7-T1-02-14-Q3",
  "af: kommersiële boerdery": "SSG-G4-T3-01-03-Q1 SSG-G4-T3-01-04-Q1",
  "af: lug druk dit af": "NS-G7-T4-02-02-Q5",
  "af: meer as 1": "TECH-G7-T1-02-01-Q4 TECH-G7-T1-02-01-Q6",
  "af: nie hernubaar": "NST-G6-T3-04-06-Q6",
  "af: onder die grond": "LS-G1-T3-05-02-Q4",
  "af: ongewerwelde dier": "NST-G5-T1-01-05-Q3",
  "af: primêre behoefte": "EMS-G7-T1-03-02-Q7",
  "af: sekondêre behoefte": "EMS-G7-T1-03-02-Q7",
  "af: soet nektar": "NS-G7-T1-03-07-Q8",
  "af: teenwoordige tyd":
    "AFRFAL-G3-T1-07-04-Q6 AFRFAL-G3-T2-06-01-Q6 AFRFAL-G5-T1-04-01-Q8 AFRFAL-G6-T2-04-02-Q3 AFRHL-G2-T1-05-04-Q8 AFRHL-G2-T3-05-04-Q7 AFRHL-G4-T2-04-02-Q6 AFRHL-G6-T2-04-02-Q3",
  "af: toekomende tyd":
    "AFRFAL-G3-T1-07-04-Q6 AFRFAL-G4-T2-04-02-Q2 AFRFAL-G5-T1-04-01-Q8 AFRFAL-G6-T2-04-02-Q3 AFRHL-G2-T3-05-04-Q7 AFRHL-G4-T2-04-02-Q6 AFRHL-G6-T2-04-02-Q3",
  "af: twee agstenote": "CAMUSIC-G7-T4-01-02-Q3",
  "af: vaste stof": "NST-G4-T2-01-01-Q3 NST-G4-T2-01-01-Q7",
  "af: venn diagram":
    "AFRFAL-G4-T3-02-02-Q6 AFRHL-G4-T3-02-02-Q3 AFRHL-G4-T3-02-02-Q6 AFRHL-G4-T3-04-02-Q7 AFRHL-G5-T3-02-02-Q3",
  "af: verlede tyd":
    "AFRFAL-G3-T2-06-01-Q6 AFRFAL-G4-T2-04-02-Q2 AFRFAL-G5-T1-04-01-Q8 AFRFAL-G6-T2-04-02-Q3 AFRHL-G2-T1-05-04-Q8 AFRHL-G2-T3-05-04-Q7 AFRHL-G4-T2-04-02-Q6 AFRHL-G6-T2-04-02-Q3",
  "af: versigtige gebruik": "SSG-G7-T4-01-01-Q8",
  "af: vorm 3d": "LS-G5-T4-04-01-Q5",
  "af: wie se": "AFRFAL-G6-T2-04-04-Q8 AFRFAL-G7-T3-04-05-Q7",
  "en: air pushes it down": "NS-G7-T4-02-02-Q5",
  "en: always under water": "NS-G7-T4-02-12-Q7",
  "en: at the beach":
    "ENGFAL-G3-T1-04-01-Q4 ENGHL-G2-T2-03-05-Q6 ENGHL-G2-T3-03-01-Q1 ENGHL-G2-T4-03-02-Q6",
  "en: careful use": "SSG-G7-T4-01-01-Q8",
  "en: commercial farming": "SSG-G4-T3-01-03-Q1 SSG-G4-T3-01-04-Q1",
  "en: compost heap": "LS-G3-T2-04-05-Q8",
  "en: dirty water and food": "SSG-G7-T3-01-04-Q1",
  "en: dog kennel": "NST-G4-T1-05-01-Q8",
  "en: first class": "TECH-G7-T1-02-02-Q1 TECH-G7-T1-02-02-Q4 TECH-G7-T1-02-02-Q5",
  "en: from the soil": "NS-G7-T4-01-13-Q4",
  "en: holds the plant up": "NST-G4-T1-02-01-Q1",
  "en: human made": "NST-G4-T1-05-01-Q7",
  "en: in cones": "NS-G7-T1-02-14-Q3",
  "en: last week": "ENGHL-G3-T1-04-06-Q3v2",
  "en: little white": "CAVISUAL-G7-T2-02-07-Q5",
  "en: mind map":
    "ENGFAL-G4-T3-04-02-Q6 ENGFAL-G6-T3-04-02-Q6 ENGHL-G4-T3-02-02-Q6 ENGHL-G6-T3-02-02-Q5",
  "en: money that comes in": "EMS-G7-T2-04-01-Q4",
  "en: more than 1": "TECH-G7-T1-02-01-Q4 TECH-G7-T1-02-01-Q6",
  "en: non renewable": "NST-G6-T3-04-06-Q6",
  "en: normal bin": "LS-G3-T2-04-05-Q8",
  "en: north east": "SSG-G5-T1-01-02-Q7 SSG-G7-T1-01-02-Q7",
  "en: north west": "SSG-G5-T1-01-02-Q7 SSG-G7-T1-01-02-Q7",
  "en: ox wagon": "SSH-G4-T3-01-03-Q1",
  "en: primary need": "EMS-G7-T1-03-02-Q7",
  "en: re using": "LS-G3-T2-04-02-Q7",
  "en: second class": "TECH-G7-T1-02-02-Q1 TECH-G7-T1-02-02-Q4 TECH-G7-T1-02-02-Q5",
  "en: secondary need": "EMS-G7-T1-03-02-Q7",
  "en: semibreve minim": "CAMUSIC-G7-T3-01-03-Q6",
  "en: sequence chart":
    "ENGFAL-G4-T3-04-02-Q6 ENGFAL-G6-T3-02-02-Q5 ENGFAL-G6-T3-04-02-Q6 ENGHL-G4-T3-02-02-Q6 ENGHL-G6-T3-02-02-Q3 ENGHL-G6-T3-02-02-Q5",
  "en: so that": "ENGHL-G7-T1-02-04-Q8",
  "en: south east": "SSG-G5-T1-01-02-Q7 SSG-G7-T1-01-02-Q7",
  "en: south west": "SSG-G7-T1-01-02-Q7",
  "en: steam train": "SSH-G4-T3-01-03-Q1",
  "en: subsistence farming": "SSG-G4-T3-01-03-Q1 SSG-G4-T3-01-04-Q1",
  "en: sweet nectar": "NS-G7-T1-03-07-Q8",
  "en: ten minutes": "ENGHL-G4-T1-02-04-Q9",
  "en: third class": "TECH-G7-T1-02-02-Q1 TECH-G7-T1-02-02-Q4 TECH-G7-T1-02-02-Q5",
  "en: two quavers": "CAMUSIC-G7-T4-01-02-Q3",
  "en: venn diagram":
    "ENGFAL-G4-T3-04-02-Q6 ENGFAL-G5-T3-02-02-Q4 ENGFAL-G6-T3-02-02-Q5 ENGFAL-G6-T3-04-02-Q6 ENGHL-G4-T3-02-02-Q6 ENGHL-G6-T3-02-02-Q3 ENGHL-G6-T3-02-02-Q5",
  "en: venn diagram two circles that overlap": "ENGFAL-G4-T3-02-02-Q5",
  "en: water pollution": "LS-G4-T4-01-04-Q1",
};
const KNOWN = Object.entries(KNOWN_OPTIONS).flatMap(([option, ids]) =>
  ids.split(" ").map((id) => `${id} ${option}`),
);

describe("no lesson shows an answer option of the child's own question", () => {
  it("finds an option in any line, and leaves out single words and numbers", () => {
    const lines = ["A friend says: 'I just do not like it.'", "Tap the red bag.", "4 cups"];
    expect(shown(lines, ["I just do not like it", "The red bag", "bag", "4"])).toEqual([
      "i just do not like it",
      "red bag",
    ]);
    expect(shown(lines, ["red bags", "like it not"])).toEqual([]);
  });

  it("holds for every lesson of every subject, apart from the known older ones", () => {
    expect(hits.filter((h) => !KNOWN.includes(h))).toEqual([]);
  });

  it("the list of known ones has none that is solved already", () => {
    expect(KNOWN.filter((h) => !hits.includes(h))).toEqual([]);
  });
});
