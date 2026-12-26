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
};

/** The one small thing to do in a step. */
export type Act = {
  /** Cards to try one by one; sentences of a small text to tap; or cards to put in order. */
  kind: "try" | "text" | "order";
  /** "try": the tapped word is put in the gap ("___") of this sentence. */
  frame?: string;
  cards: Card[];
};

export type WordStep = {
  say: string;
  /** Lines on the board; [square brackets] light up a part. */
  show?: string[];
  emoji?: string;
  act?: Act;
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
export const tell = (say: string, ...show: string[]): WordStep => ({
  say,
  ...(show.length > 0 && { show }),
});

/** The letters a sound question is about ("Which word starts with sh?" gives "sh"). */
export const soundOf = (q: Ask): string =>
  (
    /(?:with|met(?: die)?|jy|klank) -?(\p{L}{1,3})\?$/iu.exec(q.prompt)?.[1] ??
    /die (\p{L}{1,3})-klank/iu.exec(q.prompt)?.[1] ??
    q.right[0] ??
    ""
  ).toLowerCase();

/** "How does Ben feel?" and "Why does Ben run?" are both worked out from clues, but not alike. */
export const asksFeeling = (q: Ask): boolean =>
  /\b(feel|feels|feeling|felt|voel)\b/i.test(q.prompt);
