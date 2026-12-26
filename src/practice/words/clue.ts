/**
 * "Use your clue" (DRAFT), for the content subjects. An example about penguins does not help a
 * child who lacks a fact about the Moon; the question's own hint often does. So this lesson is made
 * only of what the child already has: the question, the answers and the hint. The child holds the
 * clue next to each answer and decides. Wraggies never says which answer is right, not even in the
 * way he replies: the replies follow from what the child chose, and the right answer is not used
 * for anything except leaving the lesson out when the hint gives it away.
 *
 * It is given only where the hint STATES something to hold an answer against ("Needs are things
 * people cannot live without"). "Think about the magnet" gives nothing to test, and for true or
 * false the test would be the question again: those keep the ordinary hint, and no lesson.
 */
import type { Ask } from "./kinds";
import type { Judge, WordLesson } from "./lesson";

const FORMATS = ["choose_all", "match", "choose_one", "best_explanation", "word_bank"];

const wordsOf = (t: string) => t.toLocaleLowerCase("en").match(/[\p{L}\p{N}]+/gu) ?? [];
const SMALL = new Set(
  `the and for are was were with that this from have has had not they them their can its you your
   which what when where who how why will than then into out about because does did one ones all
   die van het met vir nie dat dit hulle hul kan was wat wie waar hoe hoekom sal uit oor omdat een
   word jou jy ons sy hy haar hom als dan nog ook wees`.split(/\s+/),
);
const meaning = (t: string) => wordsOf(t).filter((w) => w.length > 2 && !SMALL.has(w));
/** "seed" and "seeds", "smelt" and "gesmelt": near enough to give an answer away. */
const same = (a: string, b: string) =>
  a === b || (Math.min(a.length, b.length) >= 4 && (a.includes(b) || b.includes(a)));
function share(of: string, within: string[]): number {
  const words = meaning(of);
  return words.length === 0
    ? 0
    : words.filter((w) => within.some((x) => same(w, x))).length / words.length;
}

/** Does the hint nearly say the answer? Then a lesson built on it would only point at it. */
function givesAnswer(q: Ask): boolean {
  const hint = meaning(q.hint);
  if (q.format === "match")
    return (
      q.options.some((o) => share(o, hint) > 0) && (q.targets ?? []).some((t) => share(t, hint) > 0)
    );
  const wrong = Math.max(
    0,
    ...q.options.filter((o) => !q.right.includes(o)).map((o) => share(o, hint)),
  );
  return q.right.some((r) => share(r, hint) >= 0.5 && share(r, hint) > wrong);
}

/** A sentence that tells the child to do something ("Think about ..."), not what is so. */
const TELLS_TO =
  /^(first|for each|think|look|compare|picture|find|ask|follow|count|use|check|work out|read|recall|remember|match|say|imagine|start|break|watch|be|keep|add|never|try|test|tap|choose|sort|start|list|name|touch|listen|put|point|dink|kyk|soek|vergelyk|tel|vra|stel|volg|gebruik|sien|vind|onthou|lees|werk|kry|pas|toets|hou|sê|wees|trek|spaar|bly|moet|moenie|begin|sorteer|draai|verbeel|wys|raak|luister|noem|kies|tik|eers|vir elke)\b/i;
/** Without one of these it is a list of words, not a statement. */
const VERB =
  /\b(is|are|was|were|means?|has|have|had|can|cannot|must|may|will|needs?|makes?|made|gives?|helps?|lives?|grows?|turns?|eats?|moves?|comes?|goes|keeps?|uses?|carr(y|ies)|shows?|takes?|forms?|falls?|stays?|pulls?|burns?|wants?|loses?|changes?|works?|happens?|lets?|looks?|tells?|protects?|spreads?|flows?|includes?|contains?|consists?|rests?|fly|flies|swims?|rusts?|carry|goes?|bestaan|bevat|lewe|vlieg|swem|rus|roes|haal|kry|beteken|het|kan|moet|mag|sal|word|gee|maak|help|leef|bly|groei|eet|beweeg|kom|gaan|hou|gebruik|dra|wys|neem|vorm|val|trek|brand|wil|verloor|verander|werk|gebeur|laat|lyk|sê|beskerm|versprei|vloei|sluit)\b/i;
/** "Four of them help an animal move": how many, not which. */
const HOW_MANY =
  /^(two|three|four|five|twee|drie|vier|vyf)\b.*\b(of them|named|right|true|van hulle|genoem|reg|waar)\b/i;
/** Does the hint state a fact or a rule an answer can be held against? */
export function states(hint: string): boolean {
  return hint
    .split(/(?<=[.?!:])\s+/)
    .some(
      (s) =>
        !/[?:]\s*$/.test(s) &&
        wordsOf(s).length >= 5 &&
        !TELLS_TO.test(s.trim()) &&
        !HOW_MANY.test(s) &&
        VERB.test(s),
    );
}
/** "Which one is NOT an insect?": there the clue describes the answers the child must leave. */
export function asksNot(prompt: string): boolean {
  const p = prompt.replace(/,\s*(not|nie)\b[^,.?]*?(\bnie\b(?!-)|(?=[,.?]))/gi, "");
  return /\bNOT\b|\bNIE\b|\b(which|what|who)\b[^.?]*(\bnot\b|n't\b|\bcannot\b)[^.?]*\?|\b(watter|wat|wie)\b[^.?]*\bnie\b(?!-)[^.?]*\?/.test(
    p.replace(/^(Which|What|Who|Watter|Wat|Wie)/, (w) => w.toLowerCase()),
  );
}

export type ClueState = "ok" | "other" | "not" | "short" | "vague" | "gives" | "long";
/** Why there is no clue lesson for this question, or "ok". */
export function clueState(q: Ask): ClueState {
  if (!FORMATS.includes(q.format)) return "other";
  if (q.format === "match" && (q.targets ?? []).length < 2) return "other";
  if (asksNot(q.prompt)) return "not";
  if (wordsOf(q.hint).length <= 3) return "short";
  if (!states(q.hint)) return "vague";
  if (givesAnswer(q)) return "gives";
  return tooTall(q) ? "long" : "ok";
}

const EN = {
  title: "Use your clue",
  each: "What does the clue tell you to look for? Do you see it in this answer?",
  yes: "Yes",
  no: "No",
  unsure: "Not sure",
  next: "Which words in the clue helped you decide? Now the next one.",
  leave: "That is fine. Leave it, and look at the next one.",
  kept: "You kept:",
  none: "You kept none. That is fine. Which one fits the question best?",
  one: "Does this one answer the question? Not sure? Choose, then read why.",
  many: "Compare two of them. What is different? Which one fits the clue better?",
  allKept: "Can you give a reason for each one? Not sure? Choose, then read why.",
  first: "Which one does the clue help you with first?",
  start: "Start there. Which one goes with it?",
  pair: "Take that pair away. Fewer partners are left. Which one is easiest now?",
  pairs: "Your pairs:",
  allPaired: "Say each pair with the clue. Not sure? Choose, then read why.",
  cover:
    "Another way: cover the answers. Use the clue to say your own answer. Then find the closest one.",
};
const AF: typeof EN = {
  title: "Gebruik jou leidraad",
  each: "Wat sê die leidraad moet jy soek? Sien jy dit in hierdie antwoord?",
  yes: "Ja",
  no: "Nee",
  unsure: "Nie seker nie",
  next: "Watter woorde in die leidraad het jou gehelp? Kyk nou na die volgende een.",
  leave: "Dis reg so. Los dit, en kyk na die volgende een.",
  kept: "Jy het gehou:",
  none: "Jy het niks gehou nie. Dis reg so. Watter een pas die beste by die vraag?",
  one: "Pas hierdie een by die vraag? Nie seker nie? Kies, en lees dan hoekom.",
  many: "Vergelyk twee van hulle. Wat is anders? Watter een pas beter by die leidraad?",
  allKept: "Kan jy vir elkeen 'n rede gee? Nie seker nie? Kies, en lees dan hoekom.",
  first: "Met watter een help die leidraad jou eerste?",
  start: "Begin daar. Watter een pas daarby?",
  pair: "Haal daardie paar weg. Nou is daar minder oor. Watter een is nou die maklikste?",
  pairs: "Jou pare:",
  allPaired: "Sê elke paar saam met die leidraad. Nie seker nie? Kies, en lees dan hoekom.",
  cover:
    "Nog 'n manier: maak die antwoorde toe. Gebruik die leidraad en sê jou eie antwoord. Soek dan die naaste een.",
};
/** One answer is wanted: the child can answer before looking at the choices. */
const ONE_ANSWER: Ask["format"][] = ["choose_one", "best_explanation", "word_bank"];

/** How many lines a text takes when a line holds so many letters. */
function lines(text: string, room: number) {
  let count = 1;
  let used = 0;
  for (const word of text.split(/\s+/)) {
    if (used > 0 && used + 1 + word.length > room) {
      count++;
      used = 0;
    }
    used += (used > 0 ? 1 : 0) + word.length;
  }
  return count;
}

/**
 * Would the fullest step need scrolling on a small phone (390 x 664)? Measured from the real
 * screens: the room left under Wraggies' words, and the height of a line in each box.
 */
const ROOM = 305; // 325 before the prototype notice stood at the foot
function tooTall(q: Ask): boolean {
  const clue = 25 * lines(q.hint, 30) + 24;
  const button = (text: string) => Math.max(56, 25 * lines(text, 32) + 20);
  const big = (text: string) => 28 * lines(text, 27);
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
  const most = (list: number[]) => Math.max(0, ...list);
  if (q.format === "match") {
    const targets = q.targets ?? [];
    const pairs = q.options.map((o, i) => 29 * lines(`${o} – ${targets[i] ?? ""}`, 28));
    return (
      clue + sum(q.options.map(button)) > ROOM ||
      clue + most(q.options.map(big)) + 20 + sum(targets.map(button)) > ROOM ||
      clue + sum(pairs) + most(targets.map((t) => 25 * lines(t, 28))) + 49 > ROOM
    );
  }
  const about = 25 * lines(q.prompt, 32) + 8;
  const picture = q.pictures?.some(Boolean) ? 60 : 0;
  const other = ONE_ANSWER.includes(q.format) ? 56 : 0; // the button for the other way
  const kept = (list: string[]) => 57 + other + sum(list.map((o) => 29 * lines(o, 30)));
  const longest = q.options.reduce((a, b) => (b.length > a.length ? b : a), "");
  return (
    about + clue + most(q.options.map(big)) + 32 + picture + 70 > ROOM ||
    about + clue + kept([longest]) > ROOM ||
    // Two or more kept: they stand beside the clue, without the question.
    clue + kept(q.options) > ROOM
  );
}

export function clueLesson(q: Ask): WordLesson | null {
  if (clueState(q) !== "ok") return null;
  const t = q.language === "af" ? AF : EN;
  const items = q.options.map((text, i) => ({
    text,
    ...(q.pictures?.[i] && { emoji: q.pictures[i] }),
    ...(q.pictures?.[i] && q.hideWords && { hideText: true }),
  }));
  const base = { kind: "judge" as const, clue: q.hint, items };
  const judge: Judge =
    q.format === "match"
      ? {
          ...base,
          kept: t.pairs,
          partners: q.targets!,
          buttons: [],
          start: t.start,
          end: { one: t.pair, many: t.allPaired },
        }
      : {
          ...base,
          kept: t.kept,
          about: q.prompt,
          buttons: [
            { text: t.yes, reply: t.next, keep: true },
            { text: t.no, reply: t.next },
            { text: t.unsure, reply: t.leave },
          ],
          end:
            q.format === "choose_all"
              ? { none: t.none, one: t.allKept, many: t.allKept }
              : { none: t.none, one: t.one, many: t.many },
        };
  return {
    kind: "clue",
    band: q.grade <= 3 ? "1-3" : "4-7",
    prompt: t.title,
    steps: [{ say: q.format === "match" ? t.first : t.each, act: judge }],
    // Answering first, before the choices can pull: only where one answer is wanted.
    ...(ONE_ANSWER.includes(q.format) && {
      another: [
        {
          say: t.cover,
          show: [q.prompt],
          clue: q.hint,
          ...(q.picture && { emoji: q.picture }),
        },
      ],
    }),
  };
}
