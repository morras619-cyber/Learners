/**
 * The words after a practice test (LE4.16, LE4.17, LE4.23): what went well, what comes next and
 * what the test could not show. A separate module because en.ts and af.ts are frozen. Never a
 * verdict on the child: one test is one day. The Afrikaans still needs a language reviewer.
 */
const en = {
  allRight: "You got everything right on:",
  someRight: "You got some right on:",
  /** Always true of a practice test, whatever the mark: a test never gives hints. */
  finished: "You did the whole test without hints.",
  notYet: (topic: string) =>
    `Not everything was right yet on ${topic}. That is normal. One test does not show everything.`,
  metBefore: (n: number) =>
    n === 1
      ? "You had seen 1 of these questions before."
      : `You had seen ${n} of these questions before.`,
  notAsked: "This test had no questions on:",
  useBook: "Look at it in your school book.",
  /** The answers stay closed until the child opens them: the end of a test is one calm screen. */
  seeAnswers: "Look at my answers",
};
export type AfterTestMessages = typeof en;
const af: AfterTestMessages = {
  allRight: "Al jou antwoorde was reg oor:",
  someRight: "Party van jou antwoorde was reg oor:",
  finished: "Jy het die hele toets sonder wenke gedoen.",
  notYet: (topic) =>
    `Jou antwoorde oor ${topic} was nog nie almal reg nie. Dit is normaal. Een toets wys nie alles nie.`,
  metBefore: (n) =>
    n === 1
      ? "Jy het 1 van hierdie vrae al voorheen gesien."
      : `Jy het ${n} van hierdie vrae al voorheen gesien.`,
  notAsked: "Hieroor was daar geen vrae in die toets nie:",
  useBook: "Kyk daarna in jou skoolboek.",
  seeAnswers: "Kyk na my antwoorde",
};
export const afterTestMessagesFor = (language: string): AfterTestMessages =>
  language.startsWith("af") ? af : en;
