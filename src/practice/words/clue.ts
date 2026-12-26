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
  answerFirst: "The clue is a question. Answer it in your head first.",
  readClue: "Read the clue slowly. What does it tell you?",
  sentence: "Does the clue fit the sentence?",
  each: "Read the question and the clue. Could this be an answer?",
  yes: "Yes",
  no: "No",
  unsure: "Not sure",
  agree: "You say it fits. Now read the sentence once more, slowly.",
  against: "You say it does not fit. Which word in the sentence is the problem?",
  open: "That is fine. Which word in the sentence is the clue about?",
  keep: "Keep it. Now the next one.",
  aside: "Put it aside. Now the next one.",
  leave: "That is fine. Leave it, and look at the next one.",
  kept: "You kept:",
  none: "You kept none. Which one can you not cross out?",
  one: "You kept one. Read it with the question. Does it make sense?",
  many: "You kept more than one. Which one answers the question best?",
  allKept: "Look at what you kept. Can you give a reason for each one?",
  first: "Which one does the clue help you with first?",
  start: "Start there. Which partner goes with it?",
  pair: "Say the pair with the clue. Does it make sense? Then do the others.",
  end: "Still not sure? That is fine. Choose, then read why. That is how you learn it.",
  cover: "Another way: do not look at the answers yet. What would you say?",
  look: "Now look at the answers. Which one is closest to yours?",
};
const AF: typeof EN = {
  title: "Gebruik jou leidraad",
  about: "Waaroor gaan dit? Soek die belangrikste woord.",
  answerFirst: "Die leidraad is 'n vraag. Beantwoord dit eers in jou kop.",
  readClue: "Lees die leidraad stadig. Wat sê dit vir jou?",
  sentence: "Pas die leidraad by die sin?",
  each: "Lees die vraag en die leidraad. Kan dit 'n antwoord wees?",
  yes: "Ja",
  no: "Nee",
  unsure: "Nie seker nie",
  agree: "Jy sê dit pas. Lees die sin nog een keer, stadig.",
  against: "Jy sê dit pas nie. Watter woord in die sin is die probleem?",
  open: "Dis reg so. Oor watter woord in die sin gaan die leidraad?",
  keep: "Hou dit. Kyk nou na die volgende een.",
  aside: "Sit dit eenkant. Kyk nou na die volgende een.",
  leave: "Dis reg so. Los dit, en kyk na die volgende een.",
  kept: "Jy het gehou:",
  none: "Jy het niks gehou nie. Watter een kan jy nie uitskakel nie?",
  one: "Jy het een gehou. Lees dit saam met die vraag. Maak dit sin?",
  many: "Jy het meer as een gehou. Watter een beantwoord die vraag die beste?",
  allKept: "Kyk wat jy gehou het. Kan jy vir elkeen 'n rede gee?",
  first: "Met watter een help die leidraad jou eerste?",
  start: "Begin daar. Watter maat pas daarby?",
  pair: "Sê die paar saam met die leidraad. Maak dit sin? Doen dan die ander.",
  end: "Nog nie seker nie? Dis reg so. Kies, en lees dan hoekom. So leer jy dit.",
  cover: "Nog 'n manier: moenie nou al na die antwoorde kyk nie. Wat sou jy sê?",
  look: "Kyk nou na die antwoorde. Watter een is die naaste aan joune?",
};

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
  const kept = 57 + sum(items.map((o) => 29 * lines(o, 30)));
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
  const sayClue = /\?\s*$/.test(q.hint) ? t.answerFirst : t.readClue;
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
  const ask =
    q.format === "true_false"
      ? `${sayClue} ${t.sentence}`
      : q.format === "match"
        ? t.first
        : t.each;
  const steps: WordStep[] = [
    { say: t.about, show: [q.prompt], ...(q.picture && { emoji: q.picture }) },
    { say: ask, act: judge },
    { say: t.end },
  ];
  return {
    kind: "clue",
    band: q.grade <= 3 ? "1-3" : "4-7",
    prompt: t.title,
    steps,
    // Answering first, before the choices can pull: only where one answer is wanted.
    ...(["choose_one", "best_explanation", "word_bank"].includes(q.format) && {
      another: [{ say: t.cover, show: [q.prompt], clue: q.hint }, { say: t.look }, { say: t.end }],
    }),
  };
}
