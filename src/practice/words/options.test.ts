/**
 * A lesson may not show an answer option, right or wrong, of a question it stands beside (DRAFT check,
 * 1 January 2027): not in its title, a step, the board, a card or a reply. An option the child met in the
 * example is no longer a choice they have to think about.
 *
 * The limit: one word of fewer than six letters, or a number with its unit, is left out. "iron", "the
 * moon" or "50 km" cannot be kept out of a lesson about that very thing. The right answers of a
 * "choose all" question always count, however short. Small and capital letters, punctuation and
 * quotation marks make no difference. The "clue" lesson is made from the question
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

/** A short word without its article, or a number with its unit: these cannot stay out of every lesson. */
const short = (o: string) =>
  (!o.includes(" ") && o.length < 6) || /^\d+ (km|cm|m|kg|g|ml|l)$/.test(o);

/** The options that stand, word for word, in one of these lines. `always`: whatever their length. */
function shown(lines: string[], options: string[], always: string[] = []): string[] {
  const read = lines.map((l) => ` ${flat(l)} `);
  const long = options.map(bare).filter((o) => !short(o));
  return [...new Set([...long, ...always.map(bare)])].filter((o) =>
    read.some((l) => l.includes(` ${o} `)),
  );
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
    return shown(
      [...words, ...drawn],
      [...q.options, ...q.targets],
      q.format === "choose_all" ? q.right : [],
    ).map((o) => `${q.id} ${q.language}: ${o}`);
  })
  .sort();

/**
 * Found in lessons that were there before this check, each group with its reason (sorted by AI, not by
 * a teacher). Take a number out when its lesson is changed. Never add one for a new lesson: change the
 * lesson.
 */
const KNOWN_OPTIONS: Record<string, Record<string, string>> = {
  // 63 found
  "Gives the answer, or nearly. New wording is proposed; a reader looks at it before it is used.": {
    "af: aangepas": "NS-G7-T1-01-06-Q3",
    "af: agstenoot": "CAMUSIC-G7-T4-01-03-Q7",
    "af: angiosperme": "NS-G7-T1-02-13-Q2",
    "af: battery": "NS-G7-T3-02-01-Q1",
    "af: begeerte": "EMS-G7-T1-03-01-Q5",
    "af: behoefte": "EMS-G7-T1-03-01-Q5",
    "af: blaar": "LS-G3-T2-04-07-Q7",
    "af: eiland": "NST-G4-T4-01-04-Q5 NST-G4-T4-01-04-Q6 NST-G4-T4-01-04-Q8",
    "af: gimnosperme": "NS-G7-T1-02-13-Q2",
    "af: grondstof": "EMS-G7-T3-01-04-Q4",
    "af: halfnoot": "CAMUSIC-G7-T4-01-03-Q7",
    "af: heelnoot": "CAMUSIC-G7-T4-01-03-Q7",
    "af: herwinning": "EMS-G7-T1-04-02-Q2",
    "af: hout": "LS-G3-T4-01-01-Q2",
    "af: inkomste": "EMS-G7-T2-04-02-Q8",
    "af: januarie": "NS-G7-T4-01-08-Q7",
    "af: koppelwerkwoord": "AFRHL-G6-T2-04-02-Q2",
    "af: langer": "NS-G7-T4-01-11-Q3",
    "af: neutraal": "NS-G7-T2-04-03-Q1 NS-G7-T2-04-03-Q4",
    "af: papier": "NST-G4-T2-02-01-Q1",
    "af: soogdiere": "NS-G7-T1-02-08-Q4",
    "af: tussen": "AFRFAL-G5-T1-04-04-Q6",
    "af: vasteland": "NST-G4-T4-01-04-Q5 NST-G4-T4-01-04-Q6 NST-G4-T4-01-04-Q8",
    "af: winter": "NS-G7-T4-01-08-Q7",
    "en: adapted": "NS-G7-T1-01-06-Q3",
    "en: angiosperms": "NS-G7-T1-02-13-Q2",
    "en: animal": "SSG-G4-T3-01-01-Q1",
    "en: battery": "NS-G7-T3-02-01-Q1",
    "en: between": "ENGFAL-G3-T4-07-06-Q5",
    "en: caterpillar": "NST-G4-T3-01-04-Q7",
    "en: continent": "NST-G4-T4-01-04-Q5 NST-G4-T4-01-04-Q6 NST-G4-T4-01-04-Q8",
    "en: expenditure": "EMS-G7-T2-04-02-Q8",
    "en: feathers": "NS-G7-T1-02-08-Q4",
    "en: food": "EMS-G7-T1-03-01-Q1 EMS-G7-T1-03-02-Q1",
    "en: gymnosperms": "NS-G7-T1-02-13-Q2",
    "en: income": "EMS-G7-T2-04-02-Q8",
    "en: island": "NST-G4-T4-01-04-Q5 NST-G4-T4-01-04-Q6 NST-G4-T4-01-04-Q8",
    "en: january": "NS-G7-T4-01-08-Q7",
    "en: leaf": "LS-G3-T2-04-07-Q7",
    "en: leaves": "NST-G4-T3-01-04-Q7",
    "en: longer": "NS-G7-T4-01-11-Q3",
    "en: mammals": "NS-G7-T1-02-08-Q4",
    "en: material": "EMS-G7-T3-01-04-Q4",
    "en: neutral": "NS-G7-T2-04-03-Q1 NS-G7-T2-04-03-Q4",
    "en: quaver": "CAMUSIC-G7-T4-01-03-Q7",
    "en: recycling": "EMS-G7-T1-04-02-Q2",
    "en: semibreve": "CAMUSIC-G7-T4-01-03-Q7",
    "en: semiquaver": "CAMUSIC-G7-T4-01-03-Q7",
    "en: washed": "ENGHL-G2-T3-02-03-Q7",
    "en: washing": "ENGHL-G2-T3-02-03-Q7",
    "en: winter": "NS-G7-T4-01-08-Q7",
    "en: wood": "LS-G3-T4-01-01-Q2",
  },
  // 104 found
  "Seen by a second reader (AI, 1 January 2027): the name of what the lesson teaches, or harmless.":
    {
      "af: bo op":
        "AFRFAL-G3-T4-02-38-Q5 AFRFAL-G3-T4-06-06-Q3 AFRFAL-G3-T4-06-06-Q4 AFRFAL-G3-T4-06-06-Q5 AFRFAL-G3-T4-06-06-Q8",
      "af: dit is": "AFRFAL-G1-T3-02-43-Q8",
      "af: doen dit": "AFRFAL-G3-T3-02-42-Q6",
      "af: driedimensionele vorm": "LS-G6-T1-08-01-Q5",
      "af: gewone asblik": "LS-G3-T2-04-05-Q8",
      "af: gloeilamp brand": "NST-G6-T3-02-02-Q3",
      "af: in die park": "AFRFAL-G2-T3-03-08-Q1 AFRHL-G3-T2-03-03-Q2 AFRHL-G3-T3-03-03-Q5",
      "af: in keëls": "NS-G7-T1-02-14-Q3",
      "af: kommersiële boerdery": "SSG-G4-T3-01-03-Q1 SSG-G4-T3-01-04-Q1",
      "af: meer as 1": "TECH-G7-T1-02-01-Q4 TECH-G7-T1-02-01-Q6",
      "af: onder die grond": "LS-G1-T3-05-02-Q4",
      "af: ongewerwelde dier": "NST-G5-T1-01-05-Q3",
      "af: primêre behoefte": "EMS-G7-T1-03-02-Q7",
      "af: sekondêre behoefte": "EMS-G7-T1-03-02-Q7",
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
      "af: vorm 3d": "LS-G5-T4-04-01-Q5",
      "af: wie se": "AFRFAL-G6-T2-04-04-Q8 AFRFAL-G7-T3-04-05-Q7",
      "en: commercial farming": "SSG-G4-T3-01-03-Q1 SSG-G4-T3-01-04-Q1",
      "en: compost heap": "LS-G3-T2-04-05-Q8",
      "en: dirty water and food": "SSG-G7-T3-01-04-Q1",
      "en: first class": "TECH-G7-T1-02-02-Q1 TECH-G7-T1-02-02-Q4",
      "en: in cones": "NS-G7-T1-02-14-Q3",
      "en: mind map":
        "ENGFAL-G4-T3-04-02-Q6 ENGFAL-G6-T3-04-02-Q6 ENGHL-G4-T3-02-02-Q6 ENGHL-G6-T3-02-02-Q5",
      "en: more than 1": "TECH-G7-T1-02-01-Q4 TECH-G7-T1-02-01-Q6",
      "en: normal bin": "LS-G3-T2-04-05-Q8",
      "en: north east": "SSG-G5-T1-01-02-Q7 SSG-G7-T1-01-02-Q7",
      "en: north west": "SSG-G5-T1-01-02-Q7 SSG-G7-T1-01-02-Q7",
      "en: primary need": "EMS-G7-T1-03-02-Q7",
      "en: re using": "LS-G3-T2-04-02-Q7",
      "en: second class": "TECH-G7-T1-02-02-Q1 TECH-G7-T1-02-02-Q4",
      "en: secondary need": "EMS-G7-T1-03-02-Q7",
      "en: semibreve minim": "CAMUSIC-G7-T3-01-03-Q6",
      "en: sequence chart":
        "ENGFAL-G4-T3-04-02-Q6 ENGFAL-G6-T3-02-02-Q5 ENGFAL-G6-T3-04-02-Q6 ENGHL-G4-T3-02-02-Q6 ENGHL-G6-T3-02-02-Q3 ENGHL-G6-T3-02-02-Q5",
      "en: so that": "ENGHL-G7-T1-02-04-Q8",
      "en: south east": "SSG-G5-T1-01-02-Q7 SSG-G7-T1-01-02-Q7",
      "en: south west": "SSG-G7-T1-01-02-Q7",
      "en: subsistence farming": "SSG-G4-T3-01-03-Q1 SSG-G4-T3-01-04-Q1",
      "en: ten minutes": "ENGHL-G4-T1-02-04-Q9",
      "en: third class": "TECH-G7-T1-02-02-Q1 TECH-G7-T1-02-02-Q4",
      "en: two quavers": "CAMUSIC-G7-T4-01-02-Q3",
      "en: venn diagram":
        "ENGFAL-G4-T3-04-02-Q6 ENGFAL-G5-T3-02-02-Q4 ENGFAL-G6-T3-02-02-Q5 ENGFAL-G6-T3-04-02-Q6 ENGHL-G4-T3-02-02-Q6 ENGHL-G6-T3-02-02-Q3 ENGHL-G6-T3-02-02-Q5",
      "en: venn diagram two circles that overlap": "ENGFAL-G4-T3-02-02-Q5",
    },
  // 210 found
  "Names in language (figures of speech, kinds of sentence, charts): the child finds which one fits.":
    {
      "af: bevelsin":
        "AFRFAL-G4-T1-04-01-Q2 AFRFAL-G6-T1-04-04-Q1 AFRFAL-G6-T4-04-01-Q4 AFRFAL-G7-T3-04-02-Q5 AFRHL-G4-T1-04-01-Q7 AFRHL-G4-T1-04-05-Q4 AFRHL-G6-T1-04-04-Q2 AFRHL-G7-T4-04-01-Q3",
      "af: breinkaart": "AFRHL-G4-T3-02-02-Q6 AFRHL-G4-T3-04-02-Q7 AFRHL-G5-T3-02-02-Q6",
      "af: daardie": "AFRHL-G5-T1-04-04-Q1",
      "af: gesegde":
        "AFRFAL-G6-T2-04-03-Q4 AFRFAL-G7-T1-04-03-Q4 AFRHL-G4-T1-04-03-Q1 AFRHL-G6-T2-04-01-Q6",
      "af: gister": "AFRHL-G1-T4-05-03-Q7",
      "af: hierdie": "AFRHL-G5-T1-04-04-Q1",
      "af: metafoor":
        "AFRFAL-G4-T1-04-01-Q5 AFRFAL-G4-T3-02-04-Q2 AFRFAL-G5-T2-02-01-Q2 AFRFAL-G5-T2-04-03-Q4 AFRFAL-G6-T1-02-05-Q7 AFRFAL-G7-T1-02-02-Q2 AFRFAL-G7-T1-02-02-Q6 AFRFAL-G7-T1-02-05-Q3 AFRHL-G4-T1-04-01-Q8 AFRHL-G4-T2-02-01-Q5 AFRHL-G4-T3-02-04-Q2 AFRHL-G4-T4-02-01-Q5 AFRHL-G5-T2-02-01-Q1 AFRHL-G5-T2-02-01-Q5 AFRHL-G5-T2-04-03-Q1 AFRHL-G5-T4-02-01-Q2 AFRHL-G6-T1-02-05-Q1 AFRHL-G6-T1-02-05-Q7 AFRHL-G6-T2-02-03-Q1 AFRHL-G6-T4-02-03-Q4 AFRHL-G7-T1-02-02-Q3 AFRHL-G7-T1-02-03-Q1 AFRHL-G7-T3-02-01-Q7 AFRHL-G7-T4-02-04-Q7",
      "af: onderwerp":
        "AFRFAL-G6-T2-04-03-Q4 AFRFAL-G7-T1-04-03-Q4 AFRHL-G4-T1-04-03-Q1 AFRHL-G6-T2-04-01-Q6",
      "af: ontelbaar": "AFRFAL-G3-T2-06-05-Q7 AFRFAL-G3-T3-06-06-Q7 AFRFAL-G3-T4-06-08-Q8",
      "af: personifikasie":
        "AFRFAL-G4-T1-04-01-Q5 AFRFAL-G4-T2-04-01-Q2 AFRFAL-G4-T3-02-04-Q2 AFRFAL-G5-T2-04-03-Q4 AFRFAL-G6-T1-02-05-Q2 AFRFAL-G6-T1-02-05-Q7 AFRFAL-G7-T1-02-05-Q3 AFRHL-G4-T1-04-01-Q8 AFRHL-G4-T2-02-01-Q2 AFRHL-G4-T3-02-04-Q2 AFRHL-G4-T4-02-01-Q5 AFRHL-G5-T2-02-01-Q5 AFRHL-G5-T2-02-03-Q2 AFRHL-G5-T2-04-03-Q1 AFRHL-G5-T4-02-01-Q2 AFRHL-G6-T1-02-05-Q7 AFRHL-G6-T2-02-03-Q1 AFRHL-G7-T1-02-02-Q3 AFRHL-G7-T3-02-01-Q7",
      "af: stadig": "AFRFAL-G5-T1-04-05-Q8",
      "af: stelsin":
        "AFRFAL-G4-T1-04-01-Q2 AFRFAL-G6-T1-04-04-Q1 AFRFAL-G6-T4-04-01-Q4 AFRFAL-G7-T3-04-02-Q5 AFRHL-G4-T1-04-01-Q7 AFRHL-G4-T1-04-05-Q4 AFRHL-G6-T1-04-04-Q2 AFRHL-G7-T4-04-01-Q3",
      "af: telbaar": "AFRFAL-G3-T2-06-05-Q7 AFRFAL-G3-T3-06-06-Q7 AFRFAL-G3-T4-06-08-Q8",
      "af: uitroepsin":
        "AFRFAL-G4-T1-04-01-Q2 AFRFAL-G6-T4-04-01-Q4 AFRFAL-G7-T3-04-02-Q5 AFRHL-G4-T1-04-01-Q7 AFRHL-G4-T1-04-05-Q4 AFRHL-G7-T4-04-01-Q3",
      "af: vergelyking":
        "AFRFAL-G4-T1-04-01-Q5 AFRFAL-G4-T2-04-01-Q2 AFRFAL-G4-T3-02-04-Q2 AFRFAL-G5-T2-02-01-Q2 AFRFAL-G5-T2-04-03-Q4 AFRFAL-G6-T1-02-05-Q2 AFRFAL-G6-T1-02-05-Q7 AFRFAL-G7-T1-02-02-Q2 AFRFAL-G7-T1-02-02-Q6 AFRFAL-G7-T1-02-05-Q3 AFRHL-G4-T1-04-01-Q8 AFRHL-G4-T2-02-01-Q2 AFRHL-G4-T2-02-01-Q5 AFRHL-G4-T3-02-04-Q2 AFRHL-G4-T4-02-01-Q5 AFRHL-G5-T2-02-01-Q1 AFRHL-G5-T2-02-01-Q5 AFRHL-G5-T2-02-03-Q2 AFRHL-G5-T2-04-03-Q1 AFRHL-G5-T4-02-01-Q2 AFRHL-G6-T1-02-05-Q1 AFRHL-G6-T1-02-05-Q7 AFRHL-G6-T2-02-03-Q1 AFRHL-G6-T4-02-03-Q4 AFRHL-G7-T1-02-02-Q3 AFRHL-G7-T1-02-03-Q1 AFRHL-G7-T3-02-01-Q7 AFRHL-G7-T4-02-04-Q7",
      "af: vloeidiagram": "AFRHL-G5-T3-02-02-Q3 AFRHL-G5-T3-02-02-Q6",
      "af: volgordekaart":
        "AFRFAL-G4-T3-02-02-Q6 AFRHL-G4-T3-02-02-Q3 AFRHL-G4-T3-02-02-Q6 AFRHL-G4-T3-04-02-Q7",
      "af: voorwerp":
        "AFRFAL-G6-T2-04-03-Q4 AFRFAL-G7-T1-04-03-Q4 AFRHL-G4-T1-04-03-Q1 AFRHL-G6-T2-04-01-Q6",
      "af: vraagsin":
        "AFRFAL-G4-T1-04-01-Q2 AFRFAL-G6-T1-04-04-Q1 AFRFAL-G6-T4-04-01-Q4 AFRFAL-G7-T3-04-02-Q5 AFRHL-G4-T1-04-01-Q7 AFRHL-G4-T1-04-05-Q4 AFRHL-G6-T1-04-04-Q2 AFRHL-G7-T4-04-01-Q3",
      "af: wanneer": "AFRFAL-G4-T1-04-05-Q1",
      "en: acronym": "ENGFAL-G7-T2-04-04-Q4 ENGHL-G4-T3-04-04-Q4 ENGHL-G7-T2-04-04-Q4",
      "en: adverb": "ENGFAL-G7-T2-04-04-Q1 ENGHL-G7-T2-04-04-Q2",
      "en: command":
        "ENGFAL-G5-T2-04-03-Q2 ENGFAL-G6-T1-04-05-Q1 ENGHL-G5-T2-04-03-Q5 ENGHL-G6-T1-04-05-Q2 ENGHL-G7-T3-04-02-Q6",
      "en: exclamation": "ENGHL-G7-T3-04-02-Q6",
      "en: finished": "ENGFAL-G6-T1-04-04-Q2",
      "en: formal": "ENGFAL-G7-T3-04-02-Q2 ENGHL-G7-T3-04-02-Q3",
      "en: initialism": "ENGFAL-G7-T2-04-04-Q4 ENGHL-G7-T2-04-04-Q4",
      "en: metaphor":
        "ENGFAL-G4-T1-04-01-Q3 ENGFAL-G5-T2-02-01-Q1 ENGFAL-G6-T2-02-03-Q5 ENGFAL-G6-T2-04-03-Q2 ENGFAL-G7-T1-02-02-Q1 ENGFAL-G7-T1-02-05-Q6 ENGHL-G5-T4-04-01-Q3 ENGHL-G6-T4-02-03-Q1 ENGHL-G7-T1-02-02-Q1 ENGHL-G7-T1-02-02-Q2 ENGHL-G7-T1-04-02-Q7",
      "en: mustn't": "ENGFAL-G4-T2-04-04-Q1",
      "en: negative": "ENGFAL-G7-T3-04-02-Q3 ENGHL-G7-T3-04-02-Q1",
      "en: personification":
        "ENGFAL-G4-T2-04-01-Q3 ENGFAL-G4-T3-04-04-Q1 ENGFAL-G5-T1-04-01-Q2 ENGFAL-G5-T3-04-02-Q3 ENGFAL-G6-T2-04-03-Q2 ENGFAL-G7-T1-02-02-Q2 ENGFAL-G7-T1-02-05-Q6 ENGHL-G4-T3-04-04-Q3 ENGHL-G5-T1-04-01-Q3 ENGHL-G5-T3-04-02-Q3 ENGHL-G6-T2-02-03-Q2 ENGHL-G7-T3-02-01-Q4",
      "en: positive": "ENGFAL-G7-T3-04-02-Q3 ENGHL-G7-T3-04-02-Q1",
      "en: question":
        "ENGFAL-G5-T2-04-03-Q2 ENGFAL-G6-T1-04-05-Q1 ENGFAL-G7-T1-02-02-Q2 ENGFAL-G7-T2-04-04-Q1 ENGFAL-G7-T4-04-01-Q2 ENGHL-G5-T2-04-03-Q5 ENGHL-G6-T1-04-05-Q2 ENGHL-G7-T3-04-02-Q6",
      "en: sandpaper": "ENGHL-G4-T2-04-03-Q7",
      "en: simile":
        "ENGFAL-G4-T1-04-01-Q3 ENGFAL-G4-T3-04-04-Q1 ENGFAL-G5-T3-04-02-Q3 ENGFAL-G6-T2-02-03-Q5 ENGFAL-G6-T2-04-03-Q2 ENGFAL-G7-T1-02-02-Q1 ENGFAL-G7-T1-02-02-Q2 ENGFAL-G7-T1-02-05-Q6 ENGHL-G4-T3-04-04-Q3 ENGHL-G5-T1-04-01-Q3 ENGHL-G5-T3-04-02-Q3 ENGHL-G5-T4-04-01-Q3 ENGHL-G6-T2-02-03-Q2 ENGHL-G6-T4-02-03-Q1 ENGHL-G7-T1-02-02-Q1 ENGHL-G7-T1-02-02-Q2 ENGHL-G7-T1-04-02-Q7 ENGHL-G7-T3-02-01-Q4",
      "en: slowly": "ENGHL-G5-T1-04-05-Q8",
      "en: statement":
        "ENGFAL-G5-T2-04-03-Q2 ENGFAL-G6-T1-04-05-Q1 ENGHL-G5-T2-04-03-Q5 ENGHL-G6-T1-04-05-Q2 ENGHL-G7-T3-04-02-Q6",
    },
  // 36 found
  "The small words that the rule is about (because, daardie, theirs): the child picks by meaning.":
    {
      "af: daardie": "AFRFAL-G7-T2-04-01-Q2 AFRFAL-G7-T4-04-02-Q3 AFRHL-G7-T4-04-02-Q4",
      "af: daarom":
        "AFRFAL-G5-T1-04-02-Q8 AFRFAL-G6-T3-04-03-Q8 AFRFAL-G7-T4-04-01-Q10 AFRHL-G7-T4-04-01-Q9",
      "af: hierdie": "AFRFAL-G7-T2-04-01-Q2 AFRFAL-G7-T4-04-02-Q3 AFRHL-G7-T4-04-02-Q4",
      "af: minder":
        "AFRFAL-G2-T1-02-35-Q6 AFRFAL-G3-T1-02-31-Q5 AFRFAL-G3-T1-02-32-Q5 AFRFAL-G3-T1-02-32-Q8",
      "af: waarmee": "AFRHL-G6-T3-04-04-Q6",
      "af: watter":
        "AFRFAL-G6-T3-04-04-Q7 AFRFAL-G7-T4-04-04-Q2 AFRHL-G6-T3-04-04-Q1 AFRHL-G7-T4-04-04-Q4",
      "en: although": "ENGHL-G4-T3-04-02-Q8 ENGHL-G5-T4-04-02-Q6 ENGHL-G7-T1-02-04-Q8",
      "en: because":
        "ENGFAL-G4-T3-04-04-Q5 ENGFAL-G6-T1-04-03-Q6 ENGHL-G4-T1-04-04-Q7 ENGHL-G4-T3-04-02-Q8 ENGHL-G4-T3-04-02-Q9 ENGHL-G4-T3-04-04-Q2 ENGHL-G4-T3-04-04-Q9 ENGHL-G4-T3-04-05-Q9 ENGHL-G5-T2-04-02-Q6 ENGHL-G5-T4-04-02-Q6 ENGHL-G6-T1-04-03-Q1",
      "en: behind": "ENGHL-G5-T1-04-04-Q6",
      "en: himself": "ENGFAL-G5-T1-04-02-Q5",
      "en: theirs": "ENGHL-G6-T2-04-01-Q6",
    },
  // 82 found
  "Names of groups in science: the child still has to see where the new example belongs.": {
    "af: arthropoda": "NS-G7-T1-02-09-Q2",
    "af: chromatografie": "NS-G7-T2-03-04-Q6",
    "af: distillasie": "NS-G7-T2-03-03-Q2",
    "af: eensaadlobbige": "NS-G7-T1-02-15-Q2",
    "af: elektrisiteit": "NST-G6-T3-04-05-Q2 NST-G6-T3-04-05-Q8",
    "af: fluistering": "NST-G4-T3-04-03-Q2",
    "af: geleiding":
      "NS-G7-T3-03-03-Q2 NS-G7-T3-03-03-Q4 NS-G7-T3-04-01-Q4 NS-G7-T3-04-02-Q4 NS-G7-T3-04-02-Q8",
    "af: generator": "NST-G6-T3-04-05-Q2",
    "af: herbivoor": "NST-G5-T1-04-03-Q4 NST-G5-T1-04-03-Q6",
    "af: konveksie":
      "NS-G7-T3-03-03-Q2 NS-G7-T3-03-03-Q4 NS-G7-T3-04-01-Q4 NS-G7-T3-04-02-Q4 NS-G7-T3-04-02-Q8",
    "af: lewende": "NST-G4-T1-01-04-Q7",
    "af: metaal": "NS-G7-T2-01-03-Q7 NS-G7-T2-01-07-Q3",
    "af: mollusca": "NS-G7-T1-02-09-Q2",
    "af: naakslak": "NST-G5-T1-01-05-Q8",
    "af: omnivoor": "NST-G5-T1-04-03-Q4",
    "af: soogdier": "NS-G7-T1-02-08-Q1",
    "af: soogdiere": "NS-G7-T1-02-08-Q5",
    "af: sprinkaan": "NS-G7-T1-02-11-Q4",
    "af: steenkool": "SSG-G5-T4-01-01-Q6",
    "af: sterre": "NST-G4-T4-01-08-Q5",
    "af: straling":
      "NS-G7-T3-03-03-Q2 NS-G7-T3-03-03-Q4 NS-G7-T3-04-01-Q4 NS-G7-T3-04-02-Q4 NS-G7-T3-04-02-Q8",
    "af: stuifmeel": "NS-G7-T1-03-09-Q8",
    "af: tweesaadlobbige": "NS-G7-T1-02-15-Q2",
    "af: verdamping": "NS-G7-T2-03-04-Q6",
    "af: vloeistof": "NST-G4-T2-01-01-Q3 NST-G4-T2-01-01-Q7",
    "af: werweldier": "NS-G7-T1-02-07-Q1 NST-G5-T1-01-05-Q3",
    "af: winter": "NS-G7-T4-01-09-Q1",
    "en: animal": "NS-G7-T1-01-03-Q4",
    "en: chromatography": "NS-G7-T2-03-04-Q6",
    "en: conduction":
      "NS-G7-T3-03-03-Q2 NS-G7-T3-03-03-Q4 NS-G7-T3-04-01-Q4 NS-G7-T3-04-02-Q4 NS-G7-T3-04-02-Q8",
    "en: convection":
      "NS-G7-T3-03-03-Q2 NS-G7-T3-03-03-Q4 NS-G7-T3-04-01-Q4 NS-G7-T3-04-02-Q4 NS-G7-T3-04-02-Q8",
    "en: dicotyledon": "NS-G7-T1-02-15-Q2",
    "en: electricity": "NST-G6-T3-04-05-Q2 NST-G6-T3-04-05-Q8",
    "en: generator": "NST-G6-T3-04-05-Q2",
    "en: herbivore": "NST-G5-T1-04-03-Q4 NST-G5-T1-04-03-Q6",
    "en: higher": "NST-G4-T3-04-02-Q7",
    "en: invertebrate": "NST-G5-T1-01-05-Q3",
    "en: liquid": "NST-G4-T2-01-01-Q3 NST-G4-T2-01-01-Q7",
    "en: living": "NST-G4-T1-01-04-Q7 NST-G4-T1-01-05-Q3",
    "en: mammal": "NS-G7-T1-02-08-Q1",
    "en: mammals": "NS-G7-T1-02-08-Q5",
    "en: monocotyledon": "NS-G7-T1-02-15-Q2",
    "en: omnivore": "NST-G5-T1-04-03-Q4",
    "en: pollen": "NS-G7-T1-03-09-Q8",
    "en: radiation":
      "NS-G7-T3-03-03-Q2 NS-G7-T3-03-03-Q4 NS-G7-T3-04-01-Q4 NS-G7-T3-04-02-Q4 NS-G7-T3-04-02-Q8",
    "en: vertebrate": "NS-G7-T1-02-07-Q1 NST-G5-T1-01-05-Q3",
    "en: whisper": "NST-G4-T3-04-03-Q2",
    "en: winter": "NS-G7-T4-01-09-Q1",
  },
  // 194 found
  "Names in art, music, Technology, EMS and Life Skills: the child applies them to a new case.": {
    "af: agstenoot": "CAMUSIC-G7-T4-01-03-Q2",
    "af: balans":
      "CAVISUAL-G7-T1-01-02-Q2 CAVISUAL-G7-T1-01-02-Q6 CAVISUAL-G7-T1-04-01-Q1 CAVISUAL-G7-T1-04-01-Q6",
    "af: begeerte": "EMS-G7-T1-03-02-Q7",
    "af: bestaansboerdery": "SSG-G4-T3-01-03-Q1 SSG-G4-T3-01-04-Q1",
    "af: ewenaar": "SSG-G6-T1-01-03-Q2",
    "af: geraas": "LS-G3-T3-02-02-Q1",
    "af: halfnoot": "CAMUSIC-G7-T2-01-01-Q5 CAMUSIC-G7-T4-01-02-Q3 CAMUSIC-G7-T4-01-03-Q2",
    "af: harmonie": "CAVISUAL-G7-T1-09-01-Q2 CAVISUAL-G7-T1-09-01-Q6",
    "af: heelnoot": "CAMUSIC-G7-T4-01-02-Q3",
    "af: hergebruik": "EMS-G7-T1-04-02-Q4 LS-G3-T2-04-02-Q7 LS-G4-T4-01-06-Q7",
    "af: herhaling": "LS-G6-T4-04-02-Q4 LS-G6-T4-04-02-Q5 LS-G6-T4-04-02-Q7 LS-G6-T4-04-02-Q8",
    "af: herstel": "EMS-G7-T1-04-02-Q4",
    "af: herwin": "LS-G3-T2-04-02-Q7 LS-G4-T4-01-06-Q7",
    "af: herwinning": "EMS-G7-T1-04-02-Q4",
    "af: inkomste": "EMS-G7-T2-02-01-Q7 EMS-G7-T2-03-02-Q1 EMS-G7-T2-03-02-Q6",
    "af: klem": "LS-G6-T4-04-02-Q8",
    "af: komposhoop": "LS-G3-T2-04-05-Q8",
    "af: kontras":
      "CAVISUAL-G7-T1-04-01-Q1 CAVISUAL-G7-T1-09-01-Q6 CAVISUAL-G7-T4-01-01-Q2 CAVISUAL-G7-T4-01-01-Q5 LS-G5-T4-04-01-Q2",
    "af: koolhidrate": "LS-G3-T2-01-01-Q1 LS-G3-T2-01-01-Q8",
    "af: kwartnoot":
      "CAMUSIC-G7-T2-01-01-Q5 CAMUSIC-G7-T4-01-02-Q3 CAMUSIC-G7-T4-01-03-Q2 LS-G4-T1-04-03-Q1 LS-G4-T4-11-01-Q2 LS-G5-T1-04-03-Q1",
    "af: oranje": "LS-G6-T1-08-02-Q4",
    "af: patroon": "LS-G4-T1-07-02-Q3",
    "af: proporsie":
      "CAVISUAL-G7-T1-01-02-Q6 CAVISUAL-G7-T1-04-01-Q6 CAVISUAL-G7-T1-09-01-Q2 CAVISUAL-G7-T1-09-01-Q6 CAVISUAL-G7-T4-01-01-Q5 LS-G5-T4-04-01-Q2 LS-G6-T4-04-02-Q7",
    "af: proteïene": "LS-G3-T2-01-01-Q1 LS-G3-T2-01-01-Q7 LS-G3-T2-01-01-Q8",
    "af: ruimte":
      "LS-G4-T1-07-01-Q5 LS-G4-T1-07-01-Q7 LS-G5-T1-07-01-Q4 LS-G5-T1-07-01-Q6 LS-G5-T2-04-01-Q8 LS-G6-T1-08-01-Q5",
    "af: simmetrie": "LS-G6-T4-04-02-Q4 LS-G6-T4-04-02-Q8",
    "af: skakering": "LS-G4-T4-05-01-Q1 LS-G4-T4-05-01-Q2 LS-G6-T1-08-02-Q5",
    "af: solied": "TECH-G7-T2-01-01-Q2",
    "af: suiwel": "LS-G3-T2-01-01-Q1 LS-G3-T2-01-01-Q7",
    "af: tekstuur":
      "CAVISUAL-G7-T4-01-01-Q3 CAVISUAL-G7-T4-04-02-Q6 LS-G4-T1-07-01-Q5 LS-G4-T1-07-01-Q7 LS-G4-T4-05-01-Q5 LS-G5-T1-07-01-Q4 LS-G5-T1-07-01-Q6 LS-G5-T2-04-01-Q6 LS-G5-T2-04-01-Q8 LS-G5-T4-04-01-Q4 LS-G5-T4-04-01-Q5 LS-G6-T1-08-01-Q5",
    "af: toonwaarde":
      "CAVISUAL-G7-T1-01-02-Q8 CAVISUAL-G7-T4-01-01-Q3 CAVISUAL-G7-T4-04-02-Q6 LS-G4-T1-07-01-Q5 LS-G4-T1-07-01-Q7 LS-G5-T1-07-01-Q4 LS-G5-T1-07-01-Q6 LS-G5-T2-04-01-Q8 LS-G5-T4-04-01-Q4",
    "af: triangulering": "TECH-G7-T2-03-02-Q4 TECH-G7-T2-03-02-Q8 TECH-G7-T2-08-01-Q6",
    "af: uitgawe": "EMS-G7-T2-02-01-Q7 EMS-G7-T2-03-02-Q1 EMS-G7-T2-03-02-Q6",
    "af: verminder": "LS-G4-T4-01-06-Q7",
    "af: vitamiene": "LS-G3-T2-01-01-Q1 LS-G3-T2-01-01-Q7 LS-G3-T2-01-01-Q8",
    "en: balance":
      "CAVISUAL-G7-T1-01-02-Q2 CAVISUAL-G7-T1-01-02-Q6 CAVISUAL-G7-T1-04-01-Q1 CAVISUAL-G7-T1-04-01-Q6",
    "en: bicycle": "EMS-G7-T2-03-01-Q2",
    "en: carbohydrates": "LS-G3-T2-01-01-Q1 LS-G3-T2-01-01-Q8",
    "en: colour":
      "CAVISUAL-G7-T4-01-01-Q3 CAVISUAL-G7-T4-04-02-Q6 LS-G4-T1-07-01-Q5 LS-G4-T4-05-01-Q5 LS-G5-T1-07-01-Q5 LS-G5-T2-04-01-Q6 LS-G6-T1-08-01-Q5",
    "en: contrast":
      "CAVISUAL-G7-T1-04-01-Q1 CAVISUAL-G7-T1-09-01-Q6 CAVISUAL-G7-T4-01-01-Q2 CAVISUAL-G7-T4-01-01-Q5 LS-G5-T4-04-01-Q2",
    "en: crotchet":
      "CAMUSIC-G7-T2-01-01-Q5 CAMUSIC-G7-T4-01-02-Q3 CAMUSIC-G7-T4-01-03-Q2 LS-G4-T1-04-03-Q1 LS-G4-T4-11-01-Q2 LS-G5-T1-04-03-Q1",
    "en: emphasis":
      "CAVISUAL-G7-T1-01-02-Q2 CAVISUAL-G7-T1-01-02-Q6 CAVISUAL-G7-T1-04-01-Q6 CAVISUAL-G7-T1-09-01-Q6 LS-G6-T4-04-02-Q8",
    "en: equator": "SSG-G6-T1-01-03-Q2",
    "en: expense": "EMS-G7-T2-02-01-Q7 EMS-G7-T2-03-02-Q1 EMS-G7-T2-03-02-Q6",
    "en: folding": "TECH-G7-T2-03-02-Q4 TECH-G7-T2-03-02-Q8 TECH-G7-T2-08-01-Q6",
    "en: harmony": "CAVISUAL-G7-T1-09-01-Q2 CAVISUAL-G7-T1-09-01-Q6",
    "en: income": "EMS-G7-T2-02-01-Q7 EMS-G7-T2-03-02-Q1 EMS-G7-T2-03-02-Q6",
    "en: liability": "EMS-G7-T2-03-02-Q1 EMS-G7-T2-03-02-Q6",
    "en: orange": "LS-G6-T1-08-02-Q4",
    "en: pattern": "LS-G4-T1-07-02-Q3",
    "en: proportion":
      "CAVISUAL-G7-T1-01-02-Q6 CAVISUAL-G7-T1-04-01-Q6 CAVISUAL-G7-T1-09-01-Q2 CAVISUAL-G7-T1-09-01-Q6 CAVISUAL-G7-T4-01-01-Q5 LS-G5-T4-04-01-Q2 LS-G6-T4-04-02-Q7",
    "en: proteins": "LS-G3-T2-01-01-Q1 LS-G3-T2-01-01-Q7 LS-G3-T2-01-01-Q8",
    "en: quaver": "CAMUSIC-G7-T4-01-03-Q2",
    "en: recycle": "LS-G4-T4-01-06-Q7",
    "en: recycling": "EMS-G7-T1-04-02-Q4 LS-G3-T2-04-02-Q7",
    "en: reduce": "LS-G4-T4-01-06-Q7",
    "en: repetition": "LS-G6-T4-04-02-Q4 LS-G6-T4-04-02-Q5 LS-G6-T4-04-02-Q7 LS-G6-T4-04-02-Q8",
    "en: semibreve": "CAMUSIC-G7-T4-01-02-Q3",
    "en: symmetry": "LS-G6-T4-04-02-Q4 LS-G6-T4-04-02-Q8",
    "en: texture":
      "CAVISUAL-G7-T4-01-01-Q3 CAVISUAL-G7-T4-04-02-Q6 LS-G4-T1-07-01-Q5 LS-G4-T1-07-01-Q7 LS-G4-T4-05-01-Q5 LS-G5-T1-07-01-Q4 LS-G5-T1-07-01-Q6 LS-G5-T2-04-01-Q6 LS-G5-T2-04-01-Q8 LS-G5-T4-04-01-Q4 LS-G5-T4-04-01-Q5 LS-G6-T1-08-01-Q5",
    "en: triangulation": "TECH-G7-T2-03-02-Q4 TECH-G7-T2-03-02-Q8 TECH-G7-T2-08-01-Q6",
    "en: tubing": "TECH-G7-T2-03-02-Q4 TECH-G7-T2-03-02-Q8 TECH-G7-T2-08-01-Q6",
    "en: vitamins": "LS-G3-T2-01-01-Q1 LS-G3-T2-01-01-Q7 LS-G3-T2-01-01-Q8",
    "en: yellow": "LS-G5-T1-08-01-Q1 LS-G5-T1-08-01-Q4 LS-G6-T1-08-02-Q4",
  },
  // 23 found
  "A map or lever that names every block, direction or class: none of them is pointed out.": {
    "af: a3": "SSG-G4-T2-01-04-Q6",
    "af: c3": "SSG-G4-T2-01-04-Q6",
    "af: d3": "SSG-G4-T2-01-04-Q6",
    "af: derdeklas": "TECH-G7-T1-02-02-Q1 TECH-G7-T1-02-02-Q4",
    "af: eersteklas": "TECH-G7-T1-02-02-Q1 TECH-G7-T1-02-02-Q4",
    "af: kliniek": "SSG-G4-T2-01-05-Q6",
    "af: noordoos": "SSG-G5-T1-01-02-Q7 SSG-G7-T1-01-02-Q7",
    "af: noordwes": "SSG-G5-T1-01-02-Q7 SSG-G7-T1-01-02-Q7",
    "af: suidoos": "SSG-G5-T1-01-02-Q7 SSG-G7-T1-01-02-Q7",
    "af: suidwes": "SSG-G7-T1-01-02-Q7",
    "af: tweedeklas": "TECH-G7-T1-02-02-Q1 TECH-G7-T1-02-02-Q4",
    "af: winkel": "SSG-G4-T2-01-05-Q6",
    "en: a3": "SSG-G4-T2-01-04-Q6",
    "en: c3": "SSG-G4-T2-01-04-Q6",
    "en: church": "SSG-G4-T2-01-05-Q6",
    "en: clinic": "SSG-G4-T2-01-05-Q6",
    "en: d3": "SSG-G4-T2-01-04-Q6",
  },
  // 57 found
  "Said in passing, in another sense or about another thing: nothing points to the answer.": {
    "af: bly": "AFRHL-G2-T2-03-11-Q6",
    "af: dan": "AFRFAL-G2-T4-02-28-Q5",
    "af: donker": "LS-G1-T3-04-05-Q8",
    "af: durban": "SSG-G6-T3-01-08-Q2",
    "af: eerste": "AFRFAL-G2-T4-02-35-Q1",
    "af: elektrisiteit":
      "NST-G4-T3-02-03-Q2 NST-G4-T3-02-04-Q2 NST-G4-T3-03-01-Q2 NST-G5-T3-01-04-Q2",
    "af: hartseer":
      "AFRFAL-G4-T1-02-02-Q2 AFRFAL-G4-T2-02-01-Q10 AFRFAL-G4-T4-02-01-Q3 AFRHL-G4-T4-02-02-Q3 AFRHL-G5-T1-02-01-Q3",
    "af: honger": "AFRHL-G2-T1-04-02-Q2",
    "af: krokodil": "AFRHL-G1-T3-04-18-Q8",
    "af: laagwater": "NS-G7-T4-02-10-Q6",
    "af: leerders": "AFRFAL-G5-T1-02-04-Q5",
    "af: lekker": "AFRHL-G3-T2-02-05-Q1",
    "af: motor": "NS-G7-T3-05-01-Q1",
    "af: nog": "AFRHL-G1-T3-03-09-Q6",
    "af: oor": "AFRFAL-G2-T4-02-35-Q5",
    "af: probeer": "AFRFAL-G3-T2-02-43-Q7",
    "af: ruimte": "NST-G4-T4-01-05-Q7",
    "af: sit": "AFRFAL-G2-T4-05-08-Q8",
    "af: vinger": "AFRFAL-G2-T3-02-33-Q2",
    "en: blowing": "NST-G4-T3-03-01-Q1 NST-G4-T3-03-01-Q5",
    "en: durban": "SSG-G6-T3-01-08-Q2",
    "en: electricity":
      "NST-G4-T3-02-03-Q2 NST-G4-T3-02-04-Q2 NST-G4-T3-03-01-Q2 NST-G5-T3-01-04-Q2",
    "en: happen": "ENGFAL-G2-T4-02-34-Q1 ENGFAL-G2-T4-02-34-Q3 ENGFAL-G2-T4-02-34-Q5",
    "en: hungry": "ENGFAL-G1-T4-03-08-Q1 ENGFAL-G1-T4-03-08-Q8",
    "en: letter": "ENGFAL-G2-T2-05-08-Q8",
    "en: library": "ENGFAL-G7-T4-02-01-Q1",
    "en: missing": "ENGFAL-G3-T3-02-33-Q2 ENGFAL-G3-T3-02-33-Q3 ENGFAL-G3-T3-02-33-Q5",
    "en: outside": "ENGFAL-G7-T4-02-02-Q1",
    "en: person": "NST-G5-T3-02-01-Q6",
    "en: saturday": "ENGHL-G2-T1-03-02-Q4",
    "en: scared": "ENGHL-G3-T4-03-06-Q1",
    "en: school": "ENGFAL-G5-T3-04-05-Q3 ENGFAL-G7-T2-04-04-Q2 ENGHL-G5-T2-04-01-Q3",
    "en: sentence": "ENGFAL-G3-T2-02-29-Q5",
    "en: sleepy":
      "ENGFAL-G5-T1-02-02-Q2 ENGHL-G4-T1-02-02-Q1 ENGHL-G4-T4-02-02-Q6 ENGHL-G6-T1-02-02-Q1 ENGHL-G7-T2-02-03-Q1",
    "en: sponge": "NST-G4-T2-02-03-Q1",
  },
};
const KNOWN = Object.values(KNOWN_OPTIONS).flatMap((group) =>
  Object.entries(group).flatMap(([option, ids]) => ids.split(" ").map((id) => `${id} ${option}`)),
);

describe("no lesson shows an answer option of the child's own question", () => {
  it("finds an option in any line, and leaves out short words and numbers", () => {
    const lines = ["A friend says: 'I just do not like it.'", "Tap the red bag.", "4 cups"];
    expect(shown(lines, ["I just do not like it", "The red bag", "bag", "4"])).toEqual([
      "i just do not like it",
      "red bag",
    ]);
    expect(shown(lines, ["red bags", "like it not"])).toEqual([]);
  });

  it("counts one word of six letters or more, and every right answer of a choose-all question", () => {
    const lines = ["The battery is in the drawer.", "A leaf rots."];
    expect(shown(lines, ["a battery", "the leaf"])).toEqual(["battery"]);
    expect(shown(lines, ["a battery", "the leaf"], ["the leaf"])).toEqual(["battery", "leaf"]);
  });

  it("holds for every lesson of every subject, apart from the known older ones", () => {
    expect(hits.filter((h) => !KNOWN.includes(h))).toEqual([]);
  });

  it("the list of known ones has none that is solved already", () => {
    expect(KNOWN.filter((h) => !hits.includes(h))).toEqual([]);
  });
});
