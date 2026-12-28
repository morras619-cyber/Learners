/**
 * The end of a practice round (LE1.06, LE2.13): what was worked on, and that stopping is fine. A
 * separate module because en.ts and af.ts are frozen. It never says that something was learnt, and
 * going on is only ever "if you want". Founder decision #86: after a round that went well, carrying
 * on and stopping are equally easy; otherwise stopping comes first. The Afrikaans still needs a
 * language reviewer.
 */
const en = {
  workedOn: "You worked on:",
  goodStop: "This is a good place to stop.",
  ifMore: "Want to do more?",
  stop: "Stop for now",
  /** Both buttons look the same: neither is the better answer. */
  choose: "Carry on or stop? You choose.",
  carryOn: "Carry on",
  /** Where no score is shown, "more" has nothing to add to. */
  withHelp: (n: number) => `You worked out ${n} with help.`,
  /** One kind of question (i18n/kind-names.ts): what went well alone, and what a lesson may help. */
  managed: (kind: string) => `You worked this out by yourself: a question about ${kind}.`,
  mayHelp: "This may help next:",
  lookAgain: (kind: string) => `Look again: ${kind}`,
  /**
   * Only where the child's own answers no longer show a difficulty they did show (#117). It says
   * better, on this work: never that it is mastered, finished or remembered.
   */
  better: "Some of this was tricky for you before. You are getting better at it on your own!",
};
export type SessionEndMessages = typeof en;
const af: SessionEndMessages = {
  workedOn: "Jy het gewerk aan:",
  goodStop: "Dit is ’n goeie plek om te stop.",
  ifMore: "Wil jy nog iets doen?",
  stop: "Stop vir eers",
  choose: "Gaan aan of stop? Jy kies.",
  carryOn: "Gaan aan",
  withHelp: (n) => `Jy het ${n} met hulp uitgewerk.`,
  managed: (kind) => `Dit het jy self uitgewerk: ’n vraag oor ${kind}.`,
  mayHelp: "Dit help dalk volgende:",
  lookAgain: (kind) => `Kyk weer: ${kind}`,
  better: "Van hierdie werk was vroeër vir jou moeilik. Jy word op jou eie al beter daarmee!",
};
export const sessionEndMessagesFor = (language: string): SessionEndMessages =>
  language.startsWith("af") ? af : en;
