/**
 * The Homework Helper while something the child does alone is still open: what it is, why the help
 * waits, and the button back to it. Draft words: a teacher and a first-language Afrikaans reader
 * should check them.
 */
const en = {
  checkup: "a check-up",
  work: "some questions",
  test: "a test",
  say: (what: string, topic: string) =>
    `You still have ${what} open${topic ? `: ${topic}` : ""}. It shows what you can do by yourself, so I help again when it is done, or tomorrow.`,
  finish: (left: number | null) =>
    left === null
      ? "Finish it now"
      : `Finish it now: ${left} ${left === 1 ? "question" : "questions"} left`,
};
const af: typeof en = {
  checkup: "’n Toets-jouself",
  work: "’n paar vrae",
  test: "’n toets",
  say: (what, topic) =>
    `Jy het nog ${what} oop${topic ? `: ${topic}` : ""}. Dit wys wat jy op jou eie kan doen, so ek help weer as dit klaar is, of môre.`,
  finish: (left) =>
    left === null
      ? "Maak dit nou klaar"
      : `Maak dit nou klaar: nog ${left} ${left === 1 ? "vraag" : "vrae"}`,
};
export const homeworkOpenFor = (language: unknown) => (language === "af" ? af : en);
