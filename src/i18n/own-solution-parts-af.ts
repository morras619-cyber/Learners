/** "Watter deel is verwarrend?" Konsep, KI-geskryf, net deur KI nagegaan. */
import type { OwnSolutionPartsMessages } from "./own-solution-parts-en";

const en = (xs: string[]) =>
  xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} en ${xs.at(-1)}`;

export const ownSolutionPartsAf: OwnSolutionPartsMessages = {
  primes: {
    title: "Watter deel is verwarrend?",
    label: {
      prime: "Wat 'n priemgetal is",
      factors: "Hoe om faktore te vind",
      divide: "Deel, en wat oorbly",
      stop: "Wanneer ons ophou",
      unsure: "Ek is nie seker nie",
    },
    back: (n) => `Terug na ${n}`,

    four: "Nog 'n manier: deel deur 2, 3, 5 en 7. Vir klein getalle soos hierdie is dit genoeg.",
    isPrime: (p) =>
      `Groter groepe pas ook nie, tot by ${p} self. Net 1 en ${p} pas: ${p} is 'n priemgetal.`,
    one: "Is 1 'n priemgetal? Nee. 'n Priemgetal het twee faktore, en 1 het net een.",

    allOf: (n) => `Hoe weet ons dat ons al die faktore van ${n} het?`,
    pairs: (n, sum) => `Ons soek pare wat ${n} maak, van klein na groot. Eerste: ${sum}.`,
    tapPairs: "Tik vir die volgende pare.",
    more: (sums, not) => `Dan ${en(sums)}.${not.length ? ` ${en(not)} pas nie.` : ""}`,
    tapTurned: "Tik om verder te toets.",
    turnsRound: (not, next, sum, old) =>
      `${not.length ? `${en(not)} pas nie. ` : ""}Nou ${next}: ${sum}. Dit is weer ${old}, net omgedraai.`,
    whyStop:
      "'n Groter eerste getal het 'n kleiner maat. Al die klein getalle is getoets, dus hou ons op.",
    altPairs: (n) => `Pare wat ${n} maak, onder mekaar. Die laaste een is 'n ou paar, omgedraai.`,

    square: (s, all, n) =>
      `'n Ander manier: teëls. 'n Vierkant van ${s} rye van ${s} het ${all} teëls nodig. Ons het net ${n}.`,
    fewRows: (s, each, rows) =>
      `Rye van ${s} of langer gee dus minder as ${s} rye. Rye van ${each} gee net ${rows}.`,
    turn: (rows, each) =>
      `Draai die teëls: ${rows} rye van ${each} word ${each} rye van ${rows}. Lang rye word kort rye.`,
    enough: (s) => `Dit is dus genoeg om rye korter as ${s} te toets. By ${s} hou ons op.`,
    altSquare: (s, n) =>
      `'n Vierkant van ${s} rye van ${s}. ${n} plekke het 'n teël; die ander is leeg.`,
    altTiles: (rows, each) => `${rows} rye van ${each} teëls. Elke ry is vol.`,

    backPrime: (n, p) =>
      `So het ons by ${n} geweet dat ${p} 'n priemgetal is: net 1 en ${p} self pas.`,
    backFactors: (n, p, other, sum) =>
      `In ${n} pas ${p} presies: ${sum}. ${p === other ? `${p} is dus 'n faktor` : `${p} en ${other} is dus faktore`} van ${n}.`,
    backFactorsToo: (n, p, sum, pair) =>
      `In ${n} pas ${p} presies: ${sum}. ${p} is dus 'n faktor. Jy kan ook met ${pair} begin.`,
    backLeft: (n, division, over, p, x) =>
      `By ${n} het ons ${division} getoets: ${over}. Dus pas ${p} nie in ${x} nie.`,
    backExact: (n, sum, p) =>
      `By ${n} het ons gereken: ${sum}. Niks bly oor nie, dus pas ${p} in ${n}.`,
    backStop: (n, x, next, square) =>
      `By ${n} het ons by ${next} opgehou: ${square} is meer as ${x}. Daar kom geen nuwe pare nie.`,
    backStopSmall: (n, x, square) =>
      `By ${n} het ons by ${x} opgehou: ${square} is reeds meer as ${x}. Daar kom geen nuwe pare nie.`,
  },
};
