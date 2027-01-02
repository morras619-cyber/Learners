/**
 * How many questions a practice test really has, said before its first answer: some topics have few
 * different questions, and then the test is short. A separate module because en.ts and af.ts are
 * frozen. The Afrikaans still needs a language reviewer.
 */
export const testLengthLine = (language: string, n: number): string =>
  language.startsWith("af")
    ? `Hierdie toets het ${n} ${n === 1 ? "vraag" : "vrae"}.`
    : `This test has ${n} ${n === 1 ? "question" : "questions"}.`;
