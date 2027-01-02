/**
 * What the child did lately, on My Progress: true facts about trying, never about how well it went.
 * No score, no share of right answers, no word about ability. Draft words: a teacher and a
 * first-language Afrikaans reader should check them.
 */
const en = {
  title: "What I did lately",
  practised: (names: string[]) => `I practised: ${names.join(", ")}.`,
  practisedMany: (n: number) => `I practised ${n} topics.`,
  /** Never how often: that would count the mistakes. */
  triedAgain: "When something was not right, I tried again.",
  showMeHow: "I used “Show me how” to learn.",
  checkup: "I finished a check-up.",
};
const af: typeof en = {
  title: "Wat ek onlangs gedoen het",
  practised: (names) => `Ek het geoefen: ${names.join(", ")}.`,
  practisedMany: (n) => `Ek het ${n} onderwerpe geoefen.`,
  triedAgain: "Toe iets nie reg was nie, het ek weer probeer.",
  showMeHow: "Ek het met “Wys my hoe” geleer.",
  checkup: "Ek het ’n toets-jouself klaargemaak.",
};
export const whatIDidFor = (language: unknown) => (language === "af" ? af : en);
