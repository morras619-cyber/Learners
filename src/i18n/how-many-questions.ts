/**
 * "A few questions" on the home board, said truly when a check-up starts with only one or two
 * (second walk of 26 December 2026). `topic` is left out where the youngest would read too much. A
 * separate module because the libraries of invitations are reviewed as they are. The Afrikaans still
 * needs a language reviewer.
 */
const en = {
  1: { on: (topic: string) => `One question first: ${topic}`, alone: "One question first." },
  2: { on: (topic: string) => `Two questions first: ${topic}`, alone: "Two questions first." },
};
const af: typeof en = {
  1: { on: (topic) => `Eers een vraag: ${topic}`, alone: "Eers een vraag." },
  2: { on: (topic) => `Eers twee vrae: ${topic}`, alone: "Eers twee vrae." },
};

/** The line for so many questions, or null where "a few questions" is true already. */
export function howManyFirst(language: string, count: number | null, topic: string | null) {
  if (count !== 1 && count !== 2) return null;
  const words = (language.startsWith("af") ? af : en)[count];
  return topic ? words.on(topic) : words.alone;
}
