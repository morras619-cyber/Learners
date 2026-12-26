/**
 * The Homework Helper's words for sums with 10, 20, 300 or 1 000 in them (src/homework/
 * round-numbers.ts). DRAFT: AI-written, AI-checked only.
 */
type S = string;

const en = {
  places: "Look at the places. Each place is worth 10 times the place to its right.",
  takeOut: "Take the tens, hundreds or thousands out first.",
  smallFirst: "Now multiply the small numbers.",
  /** Times 10, 100 or 1 000: `zeros` places. */
  thenTimes: (ten: S, zeros: number) =>
    zeros === 1
      ? `Times ${ten}: every digit is worth 10 times as much. So it moves 1 place left, and a 0 fills the empty place.`
      : `Times ${ten} is times 10, done ${zeros} times. So every digit moves ${zeros} places left. Zeros fill the empty places.`,
  product: (a: S, b: S, all: S) => `So ${a} × ${b} = ${all}`,
  shareInTwo: (ten: S, digit: S) => `Divide by ${ten} first, and then by ${digit}.`,
  thenShare: (ten: S, zeros: number) =>
    zeros === 1
      ? `Divided by ${ten}: every digit is worth 10 times less. So it moves 1 place right.`
      : `Dividing by ${ten} is dividing by 10, done ${zeros} times. So every digit moves ${zeros} places right.`,
  nowShare: (digit: S) => `Now divide that by ${digit}.`,
  /** 7 200 is 72 hundreds. */
  isMany: (n: S, many: S, count: number, zeros: number) => {
    const names = ["ten", "hundred", "thousand"][zeros - 1];
    return `${many} ${names}${count === 1 ? "" : "s"} is ${n}.`;
  },
  shareMany: (d: S, zeros: number) =>
    `Share the ${["tens", "hundreds", "thousands"][zeros - 1]} by ${d}. The answer is also ${["tens", "hundreds", "thousands"][zeros - 1]}.`,
};
export type RoundWords = typeof en;

const af: RoundWords = {
  places: "Kyk na die plekke. Elke plek is 10 keer soveel werd as die plek regs van hom.",
  takeOut: "Haal eers die tiene, honderde of duisende uit.",
  smallFirst: "Maal nou die klein getalle.",
  thenTimes: (ten, zeros) =>
    zeros === 1
      ? `Maal ${ten}: elke syfer is 10 keer soveel werd. Dit skuif dus 1 plek na links, en 'n 0 vul die leë plek.`
      : `Maal ${ten} is maal 10, ${zeros} keer. Elke syfer skuif dus ${zeros} plekke na links. Nulle vul die leë plekke.`,
  product: (a, b, all) => `Dus: ${a} × ${b} = ${all}`,
  shareInTwo: (ten, digit) => `Deel eers deur ${ten}, en dan deur ${digit}.`,
  thenShare: (ten, zeros) =>
    zeros === 1
      ? `Gedeel deur ${ten}: elke syfer is 10 keer minder werd. Dit skuif dus 1 plek na regs.`
      : `Deel deur ${ten} is deel deur 10, ${zeros} keer. Elke syfer skuif dus ${zeros} plekke na regs.`,
  nowShare: (digit) => `Deel dit nou deur ${digit}.`,
  isMany: (n, many, count, zeros) =>
    `${many} ${(count === 1 ? ["tien", "honderd", "duisend"] : ["tiene", "honderde", "duisende"])[zeros - 1]} is ${n}.`,
  shareMany: (d, zeros) => {
    const names = ["tiene", "honderde", "duisende"][zeros - 1];
    return `Deel die ${names} deur ${d}. Die antwoord is ook ${names}.`;
  },
};

export const roundWordsFor = (language: string): RoundWords => (language === "af" ? af : en);
