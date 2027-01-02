/**
 * The lesson for one question, or null. A lesson is given only when its kind, grade band, language
 * and own condition fit, and when nothing in it gives the child's question away.
 */
import { pick, type Rng } from "../numbers";
import { clueLesson } from "./clue";
import { wordKind, type Ask, type WordKind } from "./kinds";
import { afrAsk } from "./kinds-afr";
import { IDEA_KINDS } from "./ideas";
import { LANGUAGE_KINDS } from "./kinds-language";
import { SOC_KINDS } from "./kinds-society";
import { SUB_KINDS } from "./kinds-sub";
import { soundOf, type Card, type WordLesson } from "./lesson";
import { LESSONS_AF } from "./lessons-af";
import { LESSONS_EN } from "./lessons-en";

const flat = (s: string) =>
  s
    .toLocaleLowerCase("en")
    .replace(/[^\p{L}\p{N}' ]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Every card a child can tap in the lesson. */
export const cardsOf = (l: WordLesson): Card[] =>
  [...l.steps, ...(l.another ?? [])].flatMap((s) => (s.act && "cards" in s.act ? s.act.cards : []));
/** Every word a child can read in it. */
export const textOf = (l: WordLesson): string =>
  [
    l.prompt,
    ...[...l.steps, ...(l.another ?? [])].flatMap((s) => [s.say, ...(s.show ?? [])]),
    ...cardsOf(l).flatMap((c) => [c.text, c.reply, c.early ?? ""]),
  ].join(" ");

/** The word a question is about: "rhymes with cat?", "Find this word: am". */
const lastWord = (prompt: string) => flat(prompt).split(" ").pop() ?? "";
/** Kinds that name the word or sound they are about at the end of the question. */
const ABOUT_LAST: WordKind[] = ["same-letters", "sound-in", "rhyme", "syllables", "opposite"];

/**
 * Language concepts where the answer is one of a few names or small words ("simile", "?", "will",
 * "the subject"): the lesson has to name them all, but its own example has another answer.
 */
const FEW_ANSWERS: WordKind[] = [
  "gap-who",
  "gap-when",
  "syllables",
  "figure",
  "sentence-job",
  "time-verb",
  "joining",
  "clauses",
  "who-does",
  "split-word",
  "a-an",
  "self-word",
  "helper-verb",
  "swap-word",
  "count-noun",
  "place-word",
  "own-word",
  "point-word",
  "who-which",
  "sounds-alike",
  "who-word",
  "ask-word",
  "time-helper",
  "picture-plan",
  "before-noun",
  "sound-box",
  "stand-in",
  "more-less",
  "the-one",
  "be-ing",
  "step-word",
  "sound-count",
  "noun-kind",
  "pronoun-kind",
  "speaker-trick",
  // The name of the group follows from the clue in the question, not from the lesson alone.
  "idea-seed-leaves",
  "idea-seed-place",
  "idea-alkali",
  "idea-adapted",
  // Names of groups: the lesson has to say what each one is called.
  "sub-need-want",
  "sub-made-stage",
  "sub-money-way",
  "sub-farm-kind",
  "sub-stiff-shape",
  "sub-reuse",
  "sub-which-bin",
  "sub-eye-art",
  "sub-art-element",
  "sub-note-beats",
  "sub-where-from",
  "sub-dirty-what",
  "sub-food-job",
  "sub-colour-mix",
  "sub-heritage",
  "sub-magnet-pick",
  "sub-make-use",
  "sub-in-out-make",
  "sub-profit-left",
  "sub-change-same",
  "sub-listen-for",
  "sub-structure",
  "sub-colour-wheel",
  "sub-design-stage",
  "sub-push-pipe",
  // Left or right, above or beside: the lesson is about those very words.
  "soc-turn-body",
  "soc-from-above",
];

/**
 * Does the lesson show the child's answer, or work with the child's own word? The answer to
 * "is or are", "true or false" and "how many claps" is one of very few words, so there only the
 * lesson's own right answer must differ (for true or false nothing can: the statement is another).
 */
export function givesAway(l: WordLesson, q: Ask, kind: WordKind): boolean {
  // "Put the words in order" is the task, not the question: there the cards decide.
  if (kind !== "sentence-order" && !kind.startsWith("order-") && flat(q.prompt) === flat(l.prompt))
    return true;
  if (q.format === "true_false" && afrAsk(q)?.kind === kind && ownWordOnCard(l, q)) return true;
  if (kind === "true-parts" || kind === "true-all" || kind === "read-true") return false;
  const right = q.right.map(flat).filter(Boolean);
  const theirs = [
    ...right,
    ...(ABOUT_LAST.includes(kind) ? [lastWord(q.prompt)] : []),
    ...(kind === "sound-first" || kind === "sound-last" || kind === "sound-in" ? [soundOf(q)] : []),
  ];
  if (l.about && theirs.includes(flat(l.about))) return true;
  const cards = cardsOf(l);
  // "True" is not an answer that a lesson can show: its statement is another one.
  if (
    q.format === "true_false" &&
    ([...LANGUAGE_KINDS, ...IDEA_KINDS, ...SUB_KINDS, ...SOC_KINDS] as readonly string[]).includes(
      kind,
    )
  )
    return false;
  if (FEW_ANSWERS.includes(kind)) return cards.some((c) => c.fits && right.includes(flat(c.text)));
  // Letters to build with are the same few letters in every word: only the word itself counts.
  if (kind !== "make-word" && cards.some((c) => right.includes(flat(c.text)))) return true;
  // Order and match have no single right option: the lesson must not be about the same cards.
  if (right.length === 0) {
    const own = q.options.map(flat);
    return cards.filter((c) => own.includes(flat(c.text))).length >= 2;
  }
  // "What is 'flu'?": the marks around a word are not part of it.
  const unquoted = (s: string) => s.replace(/(^| )'+|'+(?= |$)/g, "$1");
  const text = ` ${unquoted(flat(textOf(l)))} `;
  return right.map(unquoted).some((r) => r.length >= 4 && text.includes(` ${r} `));
}

/** Small words of the statement itself: "Duif het die klank ui." is about duif. */
const SMALL = new Set(
  "'n die dit is het sal en in met op van ons hoor ek jy sy hy ja nee al een twee drie vier vyf".split(
    " ",
  ),
);
/** "Duif het die klank ui.": a card with duif on it would tell the child that it is so. */
export function ownWordOnCard(l: WordLesson, q: Ask): boolean {
  const own = new Set(
    flat(q.prompt)
      .split(" ")
      .filter((w) => w.length > 2 && !SMALL.has(w)),
  );
  return cardsOf(l).some((c) =>
    flat(c.text)
      .split(" ")
      .some((w) => own.has(w)),
  );
}

/** The second way of the seasons lesson is the experiment that this question asks about. */
const ownExperiment = (q: Ask, kind: WordKind) =>
  kind === "idea-seasons" && /\btorch|\bflits/i.test(q.prompt);

/** Every lesson that may be shown with this question. */
export function lessonsFor(q: Ask): WordLesson[] {
  const kind = wordKind(q);
  if (!kind) return [];
  // Made from the question itself: it only has to be there, not to be different from it.
  if (kind === "clue") return [clueLesson(q)].filter((l) => l !== null);
  const band = q.grade <= 3 ? "1-3" : "4-7";
  return (q.language === "af" ? LESSONS_AF : LESSONS_EN)
    .filter((l) => l.kind === kind && l.band === band && (l.when?.(q) ?? true))
    .flatMap((l) => {
      if (!givesAway(l, q, kind) && !(l.another && ownExperiment(q, kind))) return [l];
      // Only the second way shows this child's answer: the first is still good help.
      const first = { ...l, another: undefined };
      return l.another && !givesAway(first, q, kind) ? [first] : [];
    });
}

export function wordLesson(q: Ask, rng: Rng): WordLesson | null {
  const found = lessonsFor(q);
  return found.length > 0 ? pick(rng, found) : null;
}
