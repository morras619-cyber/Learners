/**
 * Words of the "Read to me" button (#109). A separate module because en.ts and af.ts are frozen.
 * The Afrikaans still needs a language reviewer.
 */
const en = {
  read: "Read to me",
  stop: "Stop",
  /** Grades 1 to 3, only where the words themselves are needed and no recording exists. */
  ask: "Ask someone to read with you.",
};
const af: typeof en = {
  read: "Lees vir my",
  stop: "Stop",
  ask: "Vra iemand om saam met jou te lees.",
};
export const readToMeMessagesFor = (language: unknown): typeof en => (language === "af" ? af : en);
