/**
 * A tile of the home page whose screen is not there yet (second walk of 26 December 2026): said
 * calmly, with something that does work now. `le2` words are reviewed as they are, so these stand
 * apart. The Afrikaans still needs a language reviewer.
 */
const en = {
  world: "The games are not here yet. You can learn and practise now.",
  other: "This is not here yet. You can learn and practise now.",
};
const af: typeof en = {
  world: "Die speletjies is nog nie hier nie. Jy kan nou leer en oefen.",
  other: "Dit is nog nie hier nie. Jy kan nou leer en oefen.",
};
export const notOpenYet = (language: string) => (language.startsWith("af") ? af : en);
