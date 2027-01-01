/**
 * Finding and checking what stands in a text, Grades 4 to 7 (DRAFT, 1 January 2027): scanning for
 * one detail, holding a statement against the text, comparing two numbers, and the words in
 * brackets of a play. Asked last of all: only for questions that no other rule knows.
 */
import type { Ask, WordKind } from "./kinds";

export const SCAN_KINDS = ["read-compare", "stage-notes"] as const;

const flat = (s: string) =>
  ` ${s
    .toLocaleLowerCase("en")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()} `;

/** The words an actor does not say. */
const BRACKETS =
  /\b(tussen hakies|in brackets|stage directions?|toneelaanwysings?|verhoogaanwysings?)\b/i;
/** What those words tell about one person, or a choice between them: to be worked out. */
const ABOUT_SOMEONE = /\bto show\b|\bshows that\b|\boor \p{Lu}/u;
/** What the words are called, where the scene is, or the very thing the lesson would tell. */
const NAME_OR_ANSWER = /\b(called|noem|spoken|aloud|hardop|toneel afspeel)\b/i;
/** A play: lines that start with who speaks. */
const A_PLAY = /^\s*\p{Lu}[\p{L}. ]{1,25}(\([^)]*\))?\s*:/mu;
/** "How should the actor say it?" */
export const SAYS_A_LINE = /\bactor\b.*\bsay\b|\bakteur\b.*\bsê(?!\p{L})/iu;

/** Two numbers, or the biggest one: no single sentence says it. */
const COMPARES =
  /\b(more|fewer|less|times as|twice|same number|half|driest|hottest|meer|minder|helfte|keer soveel|warmste|hoër|laer)\b/i;
/** A sum first, "more than four times as much", or sizes that are not written as numbers. */
const TWO_STEPS =
  /\b(together|altesaam|saam|same number|(more|less|fewer) than \w+ times|meer as \w+ keer)\b/i;
/** The question's hint sends the child to one sentence: that sentence says it. */
const ONE_SENTENCE = /^(scan|lees|read)\b|\bsays\b/i;
/** About sounds, letters, lines, people in general or what the writer wants: not "does it say so?" */
const NOT_SAID =
  /\b(rym|rymskema|rhymes?|strofes|lettergrepe|herhaling|ritme|realistiese?|onrealistiese?|hoofletters|capital|smallest letters|ontwerp|proves|bewys|oortuig|persuade|main character|hoofkarakter|narrator|verteller|vertel self|mood|stemming|boodskap|lesson of|message|aflei|probably|waarskynlik|gepersonifieer|soos 'n mens|n mens is|n mens doen|like a person|teenoor mekaar|carry a|organised|lines? \d|sodat|so that|lank gelede|thought bubble|conflict|turned out|finished before|rekwisiet|sê hoe lank|poem shows)\b/i;

/** About the kind of words, the writer or the whole text, or an answer from more than one place. */
const NOT_ONE_PLACE =
  /\b(reël|reëls|lines?|word|words|woord|woorde|sentence|phrase|sin|rhyme|rym|main|hoof\w*|stereotype?|stereotipe?|opinion|mening|informal|informele|called|noem|moral|sedeles|moraal|refrein|feature|kenmerk|branch|tak|field|heading|opskrif|different|verskillend|waarskynlik|conflict|hoe weet|how do you know|under which|beste|best|longest|langste|minste|meeste|grootste|koelste|highest|fastest|altesaam|altogether|direction|rigting|you walk|walking|mostly|most|symbol|simbool|beteken|daughter|prize|character|karakter|actor|akteur|strofe|advert|selling|advertensie)\b/i;
const LOOK_THERE = /^(scan|read|find|look for|lees|soek|soeklees)\b/i;
const LOOK_TWICE = /\b(compare|vergelyk|biggest|smallest|kleinste|grootste|key)\b/i;

/** A text in numbered steps or points. */
export const inPoints = (q: Ask): boolean =>
  (q.passage?.match(/(^|\n)\s*(?:(?:step|stap|stage) )?\d+[.):]/gi) ?? []).length >= 3;

export function scanAsk(q: Ask): WordKind | null {
  if (!q.passage || q.grade < 4) return null;
  if (q.format !== "true_false" && q.format !== "choose_one") return null;
  // Notes about plays are notes: one of their sentences says it.
  if ((BRACKETS.test(q.prompt) || SAYS_A_LINE.test(q.prompt)) && A_PLAY.test(q.passage))
    return ABOUT_SOMEONE.test(q.prompt) || NAME_OR_ANSWER.test(q.prompt) ? null : "stage-notes";
  if (q.format === "true_false") {
    if (NOT_SAID.test(q.prompt)) return null;
    if (!COMPARES.test(q.prompt) || ONE_SENTENCE.test(q.hint)) return "read-true";
    if (TWO_STEPS.test(q.prompt)) return null;
    return /\d[^]*\d/.test(q.passage) ? "read-compare" : null;
  }
  const right = flat(q.right[0] ?? "").trim();
  if (!right || !flat(q.passage).includes(` ${right} `)) return null;
  return LOOK_THERE.test(q.hint) && !LOOK_TWICE.test(q.hint) && !NOT_ONE_PLACE.test(q.prompt)
    ? "read-find"
    : null;
}
