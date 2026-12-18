/**
 * Smart Teaching Board wording (docs/specs/wraggies-smart-teaching-board.md), English and
 * Afrikaans. Kept out of maths-en.ts and maths-af.ts on purpose: those files belong to the frozen
 * diagnostic system (its frozen-file guard test) and must not change.
 */
import { mathsAf } from "./maths-af";

type S = string | number;

export const boardEn = {
  items: (n: S) => `${n} pens`,
  oneCost: (cost: S, k: S) => `We divide R${cost} by ${k} to find the cost of one pen.`,
  times: (each: S, want: S) =>
    `One pen costs R${each}. We want ${want} pens, so we multiply by ${want}.`,
  denominator: (d: S, whole: S, one: S) =>
    `The denominator ${d} tells us to share ${whole} into ${d} equal parts. One part is ${one}.`,
  numerator: (n: S, one: S, ans: S) =>
    `The numerator ${n} tells us how many parts to take: ${n} parts of ${one} is ${ans}.`,
  ready: "Tap to work it out",
  notEnough: "Mark the numbers you need.",
  next: "Next step",
};

export type BoardWordList = typeof boardEn;

export const boardAf: BoardWordList = {
  items: (n: S) => `${n} penne`,
  oneCost: (cost: S, k: S) => `Ons deel R${cost} deur ${k} om die prys van een pen te kry.`,
  times: (each: S, want: S) =>
    `Een pen kos R${each}. Ons wil ${want} penne hê, dus maal ons met ${want}.`,
  denominator: (d: S, whole: S, one: S) =>
    `Die noemer ${d} sê ons verdeel ${whole} in ${d} gelyke dele. Een deel is ${one}.`,
  numerator: (n: S, one: S, ans: S) =>
    `Die teller ${n} sê hoeveel dele ons neem: ${n} dele van ${one} is ${ans}.`,
  ready: "Tik om dit uit te werk",
  notEnough: "Merk die getalle wat jy nodig het.",
  next: "Volgende stap",
};

/** The board words that go with a maths catalogue (the same language as the question). */
export function boardWordsFor(mq: object): BoardWordList {
  return mq === mathsAf ? boardAf : boardEn;
}
