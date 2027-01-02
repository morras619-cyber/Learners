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
      divide: "Hoe om te deel, en wat oorbly",
      stop: "Wanneer om op te hou toets",
      unsure: "Ek is nie seker nie",
    },
    back: (n) => `Terug na ${n}`,

    bigger:
      "Groter groepe? 4 groepe van 6 is reeds 24. Groepe van 6 of meer gee dus hoogstens 3 groepe.",
    biggerToo:
      "Groter groepe? 4 daarvan is reeds te veel. Groter groepe gee dus hoogstens 3 groepe.",
    turnedGroups: (p) =>
      `2 of 3 gelyke groepe is groepe van 2 of 3, omgedraai. Dié pas nie: ${p} is 'n priemgetal.`,
    only: (sum) => `Net ${sum}`,
    howMany: (p) => `Hoeveel faktore het ${p}?`,
    itself: (p) => `1 pas, en ${p} self pas ook.`,
    noMore: (p) => `Net 1 en ${p} self pas presies.`,
    one: "Is 1 'n priemgetal? Nee. 'n Priemgetal het presies twee faktore, en 1 het net een.",
    allFactors: (n, fs) =>
      `Nog 'n manier: skryf al die faktore neer. ${n} het ${en(fs)}. Dit is ${fs.length > 3 ? "vier" : "drie"}: ${n} is saamgestel.`,
    twoFactors: (p) =>
      `${p} het net 1 en ${p}. Dit is presies twee faktore, dus is ${p} 'n priemgetal.`,

    lookForPairs: (n, sum) => `Ons soek pare wat gemaal ${n} gee. Eers ${sum}. Is daar nog?`,
    allPairs: (not, b, pair) =>
      `${not.length ? `${en(not)} pas nie, en ` : ""}${b} is reeds in ${pair}. Dit is dus al die pare.`,
    inPair: (g, n) => `${g} is in 'n paar, dus is dit 'n faktor van ${n}.`,
    fullRows: (n) => `Nog 'n manier: 'n faktor van ${n} maak vol rye met ${n} tellers.`,

    between: (lo, hi, more, sum, left) =>
      `Dit is dus tussen ${lo} en ${hi}. ${more} is te veel. ${sum}: ${left} bly oor.`,

    allOf: (n) => `Hoe weet ons dat ons al die faktore van ${n} het?`,
    pairs: (n, sum) => `Ons soek pare wat gemaal ${n} gee, van klein na groot. Eers ${sum}.`,
    tapPairs: "Tik vir die volgende pare.",
    more: (sums, not) => `Dan ${en(sums)}.${not.length ? ` Maar ${en(not)} pas nie.` : ""}`,
    tapTurned: "Tik om verder te toets.",
    turnsRound: (not, next, sum, old) =>
      `${not.length ? `${en(not)} pas nie. ` : ""}Nou ${next}: ${sum}. Dit is weer ${old}, net omgedraai.`,
    whyStop:
      "Hoe groter die eerste getal, hoe kleiner die tweede. Al die klein getalle is getoets, dus hou ons op.",
    mustWe: (sum, next) => `Ons is by ${sum}. Moet ons nog ${next} toets?`,
    yes: "Ja",
    no: "Nee",
    hadPair: (sum, old) => `${sum} is weer ${old}. Ons het daardie paar.`,
    altPairs: (n) =>
      `Pare wat gemaal ${n} gee, onder mekaar. Die laaste een is 'n ou paar, omgedraai.`,

    square: (s, all, n) =>
      `'n Ander manier: teëls. 'n Vierkant van ${s} rye van ${s} het ${all} teëls nodig. Ons het net ${n}.`,
    fewRows: (s, each, rows) =>
      `Rye van ${s} of langer gee dus minder as ${s} rye. Rye van ${each} gee net ${rows} rye.`,
    turn: (rows, each) =>
      `Draai die teëls: ${rows} rye van ${each} word ${each} rye van ${rows}. Lang rye word kort rye.`,
    enough: (s) => `Ons hoef dus net rye korter as ${s} te toets. By ${s} hou ons op.`,
    altSquare: (s, n) =>
      `'n Vierkant van ${s} rye van ${s}. ${n} plekke het 'n teël; die ander is leeg.`,
    altTiles: (rows, each) => `${rows} rye van ${each} teëls. Elke ry is vol.`,

    backPrime: (n, p) =>
      `So het ons by ${n} geweet dat ${p} 'n priemgetal is: net 1 en ${p} self pas.`,
    backListed: (n, p) =>
      `By ${n} was ${p} op ons lys van priemgetalle. Dit is daar, want net 1 en ${p} pas.`,
    backFactors: (n, p, other, sum) =>
      `In ${n} pas ${p} presies: ${sum}. ${p === other ? `${p} is dus 'n faktor` : `${p} en ${other} is dus faktore`} van ${n}.`,
    backFactorsToo: (n, p, sum, pair) =>
      `In ${n} pas ${p} presies: ${sum}. ${p} is dus 'n faktor. Jy kan ook met ${pair} begin.`,
    backLeft: (n, division, over, p, x) =>
      `By ${n} het ons ${division} getoets: ${over}. Dus pas ${p} nie in ${x} nie.`,
    backExact: (n, sum, p) =>
      `By ${n} het ons uitgewerk: ${sum}. Niks bly oor nie, dus pas ${p} in ${n}.`,
    backExactRows: (n, p, each, sum) =>
      `By ${n} het ons ${p} vol rye van ${each} gemaak, dus ${sum}. Niks bly oor nie: ${p} pas.`,
    backStop: (n, x, next, square) =>
      `By ${n} het ons by ${next} opgehou: ${square} is meer as ${x}, dus het ${x} geen nuwe pare nie.`,
    backEnds: (n, x) =>
      `By ${n} was elke tak klaar. ${x} is op ons lys: daar was niks meer om te toets nie.`,
    backTried: (n, x, to) =>
      `By ${n} het ons vir ${x} teëls rye van ${to === "2" ? "2" : `2 tot ${to}`} probeer. Daar was geen ander rye nie.`,
    backTwo: (n) =>
      `By ${n} was die laaste getal 2. Tussen 1 en 2 is daar geen ry om te toets nie.`,
  },
};
