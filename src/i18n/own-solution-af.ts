/** Die uitgewerkte oplossing van die kind se eie vraag. Konsep, KI-geskryf, net deur KI nagegaan. */
import type { OwnSolutionMessages } from "./own-solution-en";

const list = (xs: string[], last: string) =>
  xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${last} ${xs.at(-1)}`;
const en = (xs: string[]) => list(xs, "en");
const of = (xs: string[]) => list(xs, "of");

/** "{n} rye" in 'n les, waar daar net een is. */
const EEN: Record<string, string> = {
  rye: "ry",
  groepe: "groep",
  dele: "deel",
  bokse: "boks",
  spronge: "sprong",
  tiene: "tien",
  ene: "een",
  eenhede: "eenheid",
  honderde: "honderd",
  duisende: "duisend",
  kinders: "kind",
  pakke: "pak",
  sakkies: "sakkie",
  rondes: "ronde",
  stukke: "stuk",
  treë: "tree",
};
const BAIE = new RegExp(
  `(?<![\\d,/][ \\u00a0\\u2009]?)1 ((?:gelyke |vol |heel )?)(${Object.keys(EEN).join("|")})(?![\\p{L}])`,
  "gu",
);
const oneOf = (t: string): string =>
  t.replace(BAIE, (_, kind: string, word: string) => `1 ${kind}${EEN[word]}`);

export const ownSolutionAf: OwnSolutionMessages = {
  primes: {
    asked: (n) =>
      `“As 'n produk” beteken: skryf dit met ×. Watter priemgetalle maal jy met mekaar om ${n} te kry?`,
    meaning:
      "'n Priemgetal het presies twee faktore: 1 en homself. Soos 7, maar nie 6 nie: 2 × 3 = 6.",
    firstOnes: (ps) => `Eerste priemgetalle: ${ps} ...`,
    notOne: "Nie 1 nie: dit het net een faktor.",

    firstEven: (n, last) =>
      `Toets priemgetalle van klein na groot, sodat ons niks oorslaan nie. ${n} eindig op ${last}, 'n ewe syfer: 2 pas.`,
    firstSmall: (n, sum) =>
      `Toets priemgetalle van klein na groot, sodat ons niks oorslaan nie. ${n} is ewe, dus pas 2: ${sum}.`,
    firstOdd: (n) =>
      `Toets priemgetalle van klein na groot, sodat ons niks oorslaan nie. ${n} is onewe, dus pas 2 nie.`,
    odd: (n, last) => `${n} eindig op ${last}, dus is dit onewe. 2 pas nie.`,
    nowOdd: (p, n, last) =>
      `${p} is 'n priemgetal: daardie tak is klaar. ${n} eindig op ${last}: dit is onewe, dus pas ${p} nie.`,
    oddThenThree: (n, sum) => `${n} is onewe: 2 pas nie. Probeer 3: ${sum}, dus pas 3.`,
    quick: (sum, total) => [`Vinnige toets: ${sum}.`, `3 pas nie in ${total} nie.`],
    fiveFits: (n, last) =>
      `Probeer 5. 5 pas in getalle wat op 0 of 5 eindig. ${n} eindig op ${last}, dus pas 5.`,
    fiveNot: (n, last) => `Probeer 5. ${n} eindig op ${last}, nie op 0 of 5 nie. Dus pas 5 nie.`,
    tableFits: (p, sum) => `Probeer ${p}. ${sum}, dus pas ${p} presies.`,
    partsFit: (p, a, b, n, sum) =>
      `Probeer ${p}. ${a} en ${b}. Saam is dit ${n}, dus pas ${p}: ${sum}.`,
    over: (sum, rest) => `${sum}, en ${rest} bly oor`,
    oneNot: (p, over) => `Probeer ${p}: ${over}. Dus pas ${p} nie.`,
    twoNot: (p, over, q, over2) =>
      `Probeer ${p}: ${over}. Probeer ${q}: ${over2}. Dus pas ${p} en ${q} nie.`,
    still: (ps, n, sum) =>
      `As ${of(ps)} in ${n} pas, pas dit ook in ${sum}. Ons het gesien dit pas nie.`,

    divide: (sum, a, b) => `${sum}, want ${a} en ${b}.`,
    divideTens: (sum, a, b, p) => `${sum}, want ${a} tiene ÷ ${p} = ${b} tiene.`,
    tapSplit: (n) => `Tik om ${n} in twee faktore te verdeel.`,
    tapDivide: (p) => `Tik om deur ${p} te deel.`,
    evenAgain: (n, sums) => `${n} is ewe, dus pas 2 weer: ${sums}.`,
    evenMany: (n, list) => `${n} is ook ewe. Deel aanhoudend deur 2: ${list}.`,
    again: (p, sums) => `${p} pas weer: ${sums}.`,
    notYet: (pair, n, x, sums) =>
      `${pair} is ook ${n}, maar ${x} is nie 'n priemgetal nie: ${sums}. Ons gaan dus aan.`,
    splitToo: (pair, n, x, parts) =>
      `${pair} is ook ${n}, maar ${x} = ${parts}. ${x} is dus nie 'n priemgetal nie.`,

    listed: (n) => `${n} is op ons lys van priemgetalle: daardie tak is klaar.`,
    isItPrime: (n, ps) =>
      `Is ${n} 'n priemgetal? Ons toets ${en(ps)}. Elke keer bly daar iets oor.`,
    stop: (next, square, n) =>
      `As ${next} of meer pas, is sy maat kleiner as ${next}: ${square} is reeds meer as ${n}.`,
    partners: (n) => `Maats maal jy om ${n} te kry.`,
    covered: (last, n) =>
      `Elke getal van 2 tot ${last} bestaan uit getoetste priemgetalle. Nie een pas nie. ${n} is dus 'n priemgetal.`,
    ifFour: "As 4 pas, sou 2 ook pas.",

    read: (all) =>
      `Elke tak eindig by 'n priemgetal. Ons is klaar. Die getalle in die sirkels is die antwoord: ${all}.`,
    readAll: (all) =>
      `Elke tak eindig by 'n priemgetal. Ons is klaar. Antwoord: ${all}. Elke sirkel tel, ook as 'n getal weer voorkom.`,
    check: (sum) =>
      `Kontroleer: maal die priemfaktore met mekaar. ${sum}. Dit is die getal waarmee ons begin het.`,
    checkOrder: (sum) =>
      `Kontroleer: maal die priemfaktore met mekaar. ${sum}. 'n Ander volgorde van verdeel gee dieselfde priemgetalle.`,

    tiles12: "12 teëls maak 2 vol rye van 6, of 3 rye van 4. 12 is dus nie 'n priemgetal nie.",
    tiles7: "7 teëls maak een vol ry. Rye van 2 tot 6 laat teëls oor. 7 is dus 'n priemgetal.",
    left: (n) => `${n} bly oor`,
    primesLike: (ps) => `Priemgetalle: ${ps} ...`,
    rowsOfOne: "Rye van 1 werk altyd.",
    rowsOf: (rows, n) => `${rows} rye van ${n}`,
    ownRows: (n, rows, each, sum) =>
      `Nou jou getal. ${n} teëls maak ${rows} vol rye van ${each}. Dus ${sum}.`,
    rowsAgain: (x, last) =>
      `${x} teëls maak ook vol rye. Ons gaan aan tot by die laaste getal: ${last}.`,
    fromList: (ps) => `Van ons lys priemgetalle: ${ps}`,
    tryRows: (n, ps) =>
      `Kan ${n} teëls vol rye maak? Probeer rye van ${en(ps)}. Daar bly altyd oor.`,
    tryMore: (ps) => `Probeer ook rye van ${en(ps)}. Daar bly weer teëls oor.`,
    cut: (x) => `Sny vol rye van ${x}, en jy kry vol rye van 2. Maar 2 werk nie, dus ${x} ook nie.`,
    sameFor: "Dieselfde geld vir hierdie getalle.",
    longRows: (next, square, n) =>
      `${next} rye van ${next} het ${square} teëls nodig. Ons het ${n}: sulke lang rye gee minder as ${next} rye.`,
    turned: (next) =>
      `Draai die teëls: minder as ${next} rye word rye korter as ${next}. Daar het net rye van 1 gewerk.`,
    oneRow: (n, all) =>
      `Net rye van 1 en een ry van ${n} werk. ${n} is dus 'n priemgetal. Die antwoord: ${all}.`,
    lastSmall: (n, rows, all) =>
      `${n} teëls: rye van ${of(rows)} laat teëls oor. ${n} is 'n priemgetal. Die antwoord: ${all}.`,
    together:
      "Nog nie duidelik nie? Kyk saam met 'n grootmens of jou onderwyser hierna. Twee sien dikwels meer as een.",

    altRows: (rows) => `Op die bord: ${rows}.`,
    altTree: (n) => `'n Faktorboom van ${n}. Verdelings en sirkels tot nou toe: {n}.`,
    altTwelve: "12 teëls as 2 rye van 6, en weer as 3 rye van 4. Elke ry is vol.",
    altSeven: "7 teëls in een ry van 7. In rye van 3 is daar 2 vol rye, en 1 teël bly oor.",
    altTurned: "6 teëls as 2 rye van 3, en dieselfde teëls gedraai: 3 rye van 2.",
    altBars: (rows, n) => `${rows} lang rye met ${n} teëls in elkeen.`,
    isEven: (d) => `${d} is ewe`,
    isOdd: (d) => `${d} is onewe`,
    fitsMeans: "pas = niks bly oor nie",
    endsIn: (d) => `eindig op ${d}`,
    miss: (ps) => `Pas nie: ${ps}`,
  },
  lesson: {
    oneOf,
    filled: (sum) => `Nou staan daar: ${sum}.`,
    sameFirst: (n) => `Albei getalle is ${n}. Begin op een van hulle.`,
    asChoice: (answer) => `By die keuses is dit: ${answer}.`,
    lookAt: (n) => `Kyk na ${n}.`,
    rewrite: (n, unit) => `Ons skryf ${n} in ${unit}.`,
    oneTen: "Kyk net na die bondel. 1 tien maak 10.",
    squarePair: (sum, a) => `${sum}. Dus is ${a} 'n faktor.`,
    so: (sum) => `Dus is ${sum}.`,
    soCheck: (sum, back, first) =>
      `Dus is ${sum}. Toets: ${back}. Dit is die ${first} waarmee ons begin het.`,
    check: (back, first) => `Toets: ${back}. Dit is die ${first} waarmee ons begin het.`,
    simpler: (k, sum) => `Deel die boonste en die onderste getal deur ${k}: ${sum}.`,
    lookAtBoth: "Sit die twee getalle onder mekaar, en vergelyk hulle.",
    sameCount: (n) => `Tel tot ${n}, en tel weer tot ${n}. Jy stop by dieselfde getal.`,
    sameDigits: "Gaan van links na regs. In elke plek is die twee syfers dieselfde.",
    bothWays: (a) =>
      `Albei maniere gee ${a}. Jy kan ook saam met 'n grootmens of jou onderwyser hierna kyk.`,
  },
};
