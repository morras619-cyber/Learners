/**
 * "Use your clue" (DRAFT), for the content subjects. An example about penguins does not help a
 * child who lacks a fact about the Moon; the question's own hint often does. So this lesson is made
 * only of what the child already has: the question, the answers and the hint. The child holds the
 * clue next to each answer and decides. Wraggies never says which answer is right, not even in the
 * way he replies: the replies follow from what the child chose, and the right answer is not used
 * for anything except leaving the lesson out when the hint gives it away.
 */
import type { Ask } from "./kinds";
import type { Judge, WordLesson, WordStep } from "./lesson";

const FORMATS = [
  "true_false",
  "choose_all",
  "match",
  "choose_one",
  "best_explanation",
  "word_bank",
];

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
  if (q.format === "true_false")
    return share(q.prompt, hint) >= 0.75 || /\b(true|false|waar is|onwaar)\b/i.test(q.hint);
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

/** Why there is no clue lesson for this question, or "ok". */
export function clueState(q: Ask): "ok" | "other" | "short" | "gives" | "long" {
  if (!FORMATS.includes(q.format)) return "other";
  if (q.format === "match" && (q.targets ?? []).length < 2) return "other";
  if (wordsOf(q.hint).length <= 3) return "short";
  if (givesAnswer(q)) return "gives";
  return tooTall(q) ? "long" : "ok";
}

const EN = {
  title: "Use your clue",
  about: "What is this about? Find the most important word.",
  sentence: "Think about the clue. Can the sentence be right?",
  each: "Read the question and the clue. Could this be an answer?",
  yes: "Yes",
  no: "No",
  unsure: "Not sure",
  agree: "You say it can be right. Now read the sentence once more, slowly.",
  against: "You say it cannot be right. Which word is the problem?",
  open: "That is fine. Choose, then read why. That is how you learn it.",
  keep: "Keep it. Now the next one.",
  aside: "Put it aside. Now the next one.",
  leave: "That is fine. Leave it, and look at the next one.",
  kept: "You kept:",
  none: "You kept none. That is fine. Which one fits the question best?",
  one: "Does this one answer the question? Not sure? Choose, then read why.",
  many: "Which one answers the question best? Not sure? Choose, then read why.",
  allKept: "Can you give a reason for each one? Not sure? Choose, then read why.",
  first: "Which one does the clue help you with first?",
  start: "Start there. Which one goes with it?",
  pair: "Say the pair with the clue. Does it make sense? Then do the others.",
  cover: "Another way: do not look at the answers yet. What would you say?",
  have: "I have an answer",
  notYet: "Not yet",
  look: "When you go back, look at the answers. Which one is closest to yours?",
  think: "Read the clue again. What does it make you think of?",
};
const AF: typeof EN = {
  title: "Gebruik jou leidraad",
  about: "Waaroor gaan dit? Soek die belangrikste woord.",
  sentence: "Dink aan die leidraad. Kan die sin reg wees?",
  each: "Lees die vraag en die leidraad. Kan dit 'n antwoord wees?",
  yes: "Ja",
  no: "Nee",
  unsure: "Nie seker nie",
  agree: "Jy sê dit kan reg wees. Lees die sin nog een keer, stadig.",
  against: "Jy sê dit kan nie reg wees nie. Watter woord is die probleem?",
  open: "Dis reg so. Kies, en lees dan hoekom. So leer jy dit.",
  keep: "Hou dit. Kyk nou na die volgende een.",
  aside: "Sit dit eenkant. Kyk nou na die volgende een.",
  leave: "Dis reg so. Los dit, en kyk na die volgende een.",
  kept: "Jy het gehou:",
  none: "Jy het niks gehou nie. Dis reg so. Watter een pas die beste by die vraag?",
  one: "Pas hierdie een by die vraag? Nie seker nie? Kies, en lees dan hoekom.",
  many: "Watter een pas die beste? Nie seker nie? Kies, en lees dan hoekom.",
  allKept: "Kan jy vir elkeen 'n rede gee? Nie seker nie? Kies, en lees dan hoekom.",
  first: "Met watter een help die leidraad jou eerste?",
  start: "Begin daar. Watter een pas daarby?",
  pair: "Sê die paar saam met die leidraad. Maak dit sin? Doen dan die ander.",
  cover: "Nog 'n manier: moenie nou al na die antwoorde kyk nie. Wat sou jy sê?",
  have: "Ek het 'n antwoord",
  notYet: "Nog nie",
  look: "Kyk na die antwoorde wanneer jy teruggaan. Watter een is die naaste aan joune?",
  think: "Lees weer die leidraad. Waaraan laat dit jou dink?",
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
const ROOM = 325;
function tooTall(q: Ask): boolean {
  const clue = 25 * lines(q.hint, 30) + 24;
  const button = (text: string) => Math.max(56, 25 * lines(text, 32) + 20);
  const big = (text: string) => 28 * lines(text, 27);
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
  const most = (list: number[]) => Math.max(0, ...list);
  if (q.format === "match") {
    const targets = q.targets ?? [];
    return (
      clue + sum(q.options.map(button)) > ROOM ||
      clue + most(q.options.map(big)) + 20 + sum(targets.map(button)) > ROOM
    );
  }
  const about = q.format === "true_false" ? 0 : 25 * lines(q.prompt, 32) + 8;
  const items = q.format === "true_false" ? [q.prompt] : q.options;
  const picture = q.pictures?.some(Boolean) ? 60 : 0;
  // The last screen also has the button for the other way.
  const kept =
    (ONE_ANSWER.includes(q.format) ? 113 : 57) + sum(items.map((o) => 29 * lines(o, 30)));
  // At the end the clue makes room for the answers the child kept (all of them, at the most).
  return about + Math.max(clue + most(items.map(big)) + 32 + picture + 70, kept) > ROOM;
}

export function clueLesson(q: Ask): WordLesson | null {
  if (clueState(q) !== "ok") return null;
  const t = q.language === "af" ? AF : EN;
  const items = q.options.map((text, i) => ({
    text,
    ...(q.pictures?.[i] && { emoji: q.pictures[i] }),
    ...(q.pictures?.[i] && q.hideWords && { hideText: true }),
  }));
  const base = { kind: "judge" as const, clue: q.hint, kept: t.kept };
  const buttons = (yes: string, no: string, unsure: string) => [
    { text: t.yes, reply: yes, keep: true },
    { text: t.no, reply: no },
    { text: t.unsure, reply: unsure },
  ];
  let judge: Judge;
  if (q.format === "true_false")
    judge = {
      ...base,
      items: [{ text: q.prompt }],
      buttons: buttons(t.agree, t.against, t.open),
    };
  else if (q.format === "match")
    judge = {
      ...base,
      items,
      partners: q.targets!,
      buttons: [],
      start: t.start,
      end: { one: t.pair },
    };
  else
    judge = {
      ...base,
      about: q.prompt,
      items,
      buttons: buttons(t.keep, t.aside, t.leave),
      end:
        q.format === "choose_all"
          ? { none: t.none, one: t.allKept, many: t.allKept }
          : { none: t.none, one: t.one, many: t.many },
    };
  const ask = q.format === "true_false" ? t.sentence : q.format === "match" ? t.first : t.each;
  // The last step is the one with something to do: no screen holds only a sentence.
  const steps: WordStep[] = [
    { say: t.about, show: [q.prompt], ...(q.picture && { emoji: q.picture }) },
    { say: ask, act: judge },
  ];
  const answerFirst: Judge = {
    ...base,
    items: [{ text: q.prompt }],
    buttons: [
      { text: t.have, reply: t.look },
      { text: t.notYet, reply: t.think },
    ],
  };
  return {
    kind: "clue",
    band: q.grade <= 3 ? "1-3" : "4-7",
    prompt: t.title,
    steps,
    // Answering first, before the choices can pull: only where one answer is wanted.
    ...(ONE_ANSWER.includes(q.format) && { another: [{ say: t.cover, act: answerFirst }] }),
  };
}
