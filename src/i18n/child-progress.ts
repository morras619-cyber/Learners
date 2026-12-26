/**
 * The child's My Progress page (LE7, #67 gap 10). A separate module because en.ts and af.ts are
 * frozen. No score, no percentage, no comparison, no word for a weakness, and an honest "we don't
 * know yet". The Afrikaans still needs a language reviewer.
 */
const en = {
  title: "My Progress",
  alone: "I can do this on my own",
  learning: "I'm still learning this",
  unknown: "We don't know yet",
  unknownWhy: "New questions will help us see.",
  none: "Nothing to show yet. Choose something to try.",
  choose: "Choose a subject",
  /** In place of an invitation while the Brain rests the topic. Never why. */
  resting: "This one is resting. You can choose something else.",
  /** Under the My Progress note on the home page. */
  note: "What I can do",
};
export type ChildProgressMessages = typeof en;
const af: ChildProgressMessages = {
  title: "My vordering",
  alone: "Ek kan dit op my eie doen",
  learning: "Ek leer dit nog",
  unknown: "Ons weet nog nie",
  unknownWhy: "Nuwe vrae sal ons help om te sien.",
  none: "Nog niks om te wys nie. Kies iets om te probeer.",
  choose: "Kies ’n vak",
  resting: "Hierdie een rus nou. Jy kan iets anders kies.",
  note: "Wat ek kan doen",
};
export const childProgressMessagesFor = (language: unknown): ChildProgressMessages =>
  language === "af" ? af : en;
