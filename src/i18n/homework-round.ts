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
      ? `Times ${ten}: every digit is worth 10 times as much. So it moves 1 place left.`
      : `To multiply by ${ten}, multiply by 10 ${zeros === 2 ? "twice" : "three times"}. So every digit moves ${zeros} places left.`,
  fill: (zeros: number): S =>
    zeros === 1 ? "A 0 fills the empty place." : "Zeros fill the empty places.",
  product: (a: S, b: S, all: S) => `So ${a} × ${b} = ${all}`,
  shareInTwo: (ten: S, digit: S) => `Divide by ${ten} first, and then by ${digit}.`,
  thenShare: (ten: S, zeros: number) =>
    zeros === 1
      ? `Divided by ${ten}: every digit is worth a tenth of what it was. So it moves 1 place right.`
      : `To divide by ${ten}, divide by 10 ${zeros === 2 ? "twice" : "three times"}. So every digit moves ${zeros} places right.`,
  nowShare: (digit: S) => `Now divide that by ${digit}.`,
  /** 7 200 is 72 hundreds. */
  isMany: (n: S, many: S, count: number, zeros: number) => {
    const names = ["ten", "hundred", "thousand"][zeros - 1];
    return `${many} ${names}${count === 1 ? "" : "s"} is ${n}.`;
  },
  /** Why the steps of an example work (src/homework/help-more.ts). */
  why: {
    biggerParts: (by: S) =>
      `Put every ${by} parts together. There are fewer parts, but the same amount is coloured.`,
    layer: (sum: S) => `Think of blocks of 1 by 1 by 1. One layer has ${sum} blocks.`,
    layers: (n: S, sum: S) => `The box is ${n} layers high: ${sum}.`,
    factor: "A factor divides a number with nothing left over.",
    multiple: "Multiples are the numbers you land on when you count in that number.",
    soMany: (n: S, one: S) =>
      `${n} × ${one} is ${one} taken ${n} times. The size of the parts stays.`,
  },
  shareMany: (d: S, zeros: number) =>
    `Divide the ${["tens", "hundreds", "thousands"][zeros - 1]} by ${d}. The answer is also ${["tens", "hundreds", "thousands"][zeros - 1]}.`,
};
export type RoundWords = typeof en;

const af: RoundWords = {
  places: "Kyk na die plekke. Elke plek is 10 keer soveel werd as die plek regs daarvan.",
  takeOut: "Haal eers die tiene, honderde of duisende uit.",
  smallFirst: "Maal nou die klein getalle.",
  thenTimes: (ten, zeros) =>
    zeros === 1
      ? `Maal ${ten}: elke syfer is 10 keer soveel werd. Dit skuif dus 1 plek na links.`
      : `Om met ${ten} te maal, is om ${zeros === 2 ? "twee" : "drie"} keer met 10 te maal. Elke syfer skuif dus ${zeros} plekke na links.`,
  fill: (zeros) => (zeros === 1 ? "'n 0 vul die leë plek." : "Nulle vul die leë plekke."),
  product: (a, b, all) => `Dus: ${a} × ${b} = ${all}`,
  shareInTwo: (ten, digit) => `Deel eers deur ${ten}, en dan deur ${digit}.`,
  thenShare: (ten, zeros) =>
    zeros === 1
      ? `Gedeel deur ${ten}: elke syfer is 'n tiende werd van wat dit was. Dit skuif dus 1 plek na regs.`
      : `Om deur ${ten} te deel, is om ${zeros === 2 ? "twee" : "drie"} keer deur 10 te deel. Elke syfer skuif dus ${zeros} plekke na regs.`,
  nowShare: (digit) => `Deel dit nou deur ${digit}.`,
  isMany: (n, many, count, zeros) =>
    `${many} ${(count === 1 ? ["tien", "honderd", "duisend"] : ["tiene", "honderde", "duisende"])[zeros - 1]} is ${n}.`,
  why: {
    biggerParts: (by) =>
      `Sit elke ${by} dele saam. Daar is minder dele, maar ewe veel is ingekleur.`,
    layer: (sum) => `Dink aan blokkies van 1 by 1 by 1. Een laag het ${sum} blokkies.`,
    layers: (n, sum) => `Die boks is ${n} lae hoog: ${sum}.`,
    factor: "'n Faktor deel 'n getal sonder dat iets oorbly.",
    multiple: "Veelvoude is die getalle waarop jy land as jy in daardie getal tel.",
    soMany: (n, one) =>
      `${n} × ${one} is ${n} keer ${one}. Die grootte van die dele bly dieselfde.`,
  },
  shareMany: (d, zeros) => {
    const names = ["tiene", "honderde", "duisende"][zeros - 1];
    return `Deel die ${names} deur ${d}. Die antwoord is ook ${names}.`;
  },
};

export const roundWordsFor = (language: string): RoundWords => (language === "af" ? af : en);
