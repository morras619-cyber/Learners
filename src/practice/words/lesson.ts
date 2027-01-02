/**
 * The shape of a DRAFT strategy lesson for a hand-written question ("Show me how" outside maths).
 * One worked example that is never the child's question: Wraggies thinks aloud, the child tries it
 * by tapping, and the last step goes back to the child's own question and says how to start.
 * Nothing tapped in a lesson is marked or stored.
 */
import { PICTURES, pictureName, type PictureWord } from "@/questions/pictures";
import type { Ask, WordKind } from "./kinds";

export type Card = {
  text: string;
  emoji?: string;
  /** Right for this example. In `order`, a card that is used. */
  fits: boolean;
  /** Said when the card is tapped: why it fits or does not. */
  reply: string;
  /** In `order` only: said when the card is tapped too soon. */
  early?: string;
  /** Shown as a tick or a cross once tapped: is this part true, does this one fit the sentence? */
  mark?: "yes" | "no";
};

/** The one small thing to do in a step. */
export type Act = {
  /** Cards to try one by one; sentences of a small text to tap; or cards to put in order. */
  kind: "try" | "text" | "order";
  /** "try": the tapped word is put in the gap ("___") of this sentence. */
  frame?: string;
  cards: Card[];
};

/**
 * "Use your clue": the child decides about each answer. Nothing here says which one is right, and
 * no reply may depend on it.
 */
export type Judge = {
  kind: "judge";
  clue: string;
  /** The question the answers belong to. */
  about?: string;
  items: { text: string; emoji?: string; hideText?: boolean }[];
  buttons: { text: string; reply: string; keep?: boolean }[];
  /** Said in front of the ones the child kept. */
  kept: string;
  /** Matching: tap one, then its partner. */
  partners?: string[];
  start?: string;
  /** Said after the last answer: by how many the child kept. */
  end?: { none?: string; one: string; many?: string };
};

export type WordStep = {
  say: string;
  /** Lines on the board; [square brackets] light up a part. */
  show?: string[];
  emoji?: string;
  /** The question's own hint, on the board. */
  clue?: string;
  act?: Act | Judge;
};

export type WordLesson = {
  kind: WordKind;
  /** Which grades it is written for. */
  band: "1-3" | "4-7";
  /** The example's question, in the lesson's language. */
  prompt: string;
  /** The sound, letter or word the example is about: never the child's own. */
  about?: string;
  /** Only for questions like this one (for example a sound of two letters). */
  when?: (q: Ask) => boolean;
  steps: WordStep[];
  /** The same example in a really different way. Left out where there is none worth showing. */
  another?: WordStep[];
};

export const card = (text: string, fits: boolean, reply: string, early?: string): Card => ({
  text,
  fits,
  reply,
  ...(early && { early }),
});
/** A picture with its name in the lesson's language. */
export const pic = (word: PictureWord, lang: "en" | "af", fits: boolean, reply: string): Card => ({
  text: pictureName(word, lang)!,
  emoji: PICTURES[word],
  fits,
  reply,
});
export const emoji = (word: PictureWord) => PICTURES[word];

export const tryOut = (say: string, cards: Card[], frame?: string): WordStep => ({
  say,
  act: { kind: "try", cards, ...(frame && { frame }) },
});
/** The sentences of a small text: tap the one that helps. */
export const inTheText = (say: string, cards: Card[]): WordStep => ({
  say,
  act: { kind: "text", cards },
});
/** Cards in their right order; the screen shuffles them. */
export const inOrder = (say: string, cards: Card[], frame?: string): WordStep => ({
  say,
  act: { kind: "order", cards, ...(frame && { frame }) },
});
/** Something to try, with the sentence it is about still in sight. */
export const keep = (line: string, say: string, cards: Card[]): WordStep => ({
  ...tryOut(say, cards),
  show: [line],
});
/** Written with the one that fits first, shown in another place each time: never "always the top one". */
export const mixed = (lessons: WordLesson[]): WordLesson[] => {
  let turn = 0;
  const mix = (steps: WordStep[]) =>
    steps.map((step) => {
      if (step.act?.kind !== "try") return step;
      const { cards } = step.act;
      const by = ++turn % cards.length;
      return { ...step, act: { ...step.act, cards: [...cards.slice(by), ...cards.slice(0, by)] } };
    });
  return lessons.map((l) => ({
    ...l,
    steps: mix(l.steps),
    ...(l.another && { another: mix(l.another) }),
  }));
};
/** Second ways kept in a file of their own, found by the question of the example they belong to. */
export const withSecondWays = (
  ways: Record<string, WordStep[]>,
  lessons: WordLesson[],
): WordLesson[] =>
  lessons.map((l) => (ways[l.prompt] && !l.another ? { ...l, another: ways[l.prompt] } : l));
/** The same, with the small text still on the board. */
export const atText = (text: string, say: string, cards: Card[]): WordStep => ({
  ...inOrder(say, cards),
  show: sentences(text),
});
/** One sentence on each line: a child can point at them. */
export const sentences = (text: string) => text.split(/(?<=\.) /);
export const tell = (say: string, ...show: string[]): WordStep => ({
  say,
  ...(show.length > 0 && { show }),
});

/** The letters a sound question is about ("Which word starts with sh?" gives "sh"). */
export const soundOf = (q: Ask): string =>
  (
    /(?:with|met(?: die)?|jy|klank) -?(\p{L}{1,3})\?$/iu.exec(q.prompt)?.[1] ??
    /(?:die|the) (\p{L}{1,3})[- ](?:klank|sound)/iu.exec(q.prompt)?.[1] ??
    q.right[0] ??
    ""
  ).toLowerCase();

/** "How does Ben feel?" and "Why does Ben run?" are both worked out from clues, but not alike. */
export const asksFeeling = (q: Ask): boolean =>
  /^(how|hoe)\b.*\b(feel|feels|feeling|felt|voel)\b/i.test(q.prompt);
